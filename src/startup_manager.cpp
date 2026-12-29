#define UNICODE
#define _UNICODE

#include "startup_manager.h"
#include "task_scheduler_manager.h"

#include <windows.h>
#include <shlobj.h>
#include <filesystem>
#include <string>
#include <vector>
#include <sstream>
#include <iomanip>
#include <cwchar>
#include <cwctype>
#include <cstdint>
#include <system_error>
#include <iterator>

namespace aureon {
namespace {
    constexpr wchar_t kBackupRoot[] = L"Software\\AUREON\\StartupBackups";
    constexpr DWORD kMaxRegistryValueBytes = 1024 * 1024;

    struct RegistryLocation {
        HKEY root;
        const wchar_t* rootName;
        const wchar_t* subkey;
        const wchar_t* source;
        REGSAM view;
    };

    const RegistryLocation kRegistryLocations[] = {
        { HKEY_CURRENT_USER, L"HKCU", L"Software\\Microsoft\\Windows\\CurrentVersion\\Run", L"Пользователь · Run", KEY_WOW64_64KEY },
        { HKEY_CURRENT_USER, L"HKCU", L"Software\\Microsoft\\Windows\\CurrentVersion\\Run", L"Пользователь · Run", KEY_WOW64_32KEY },
        { HKEY_CURRENT_USER, L"HKCU", L"Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce", L"Пользователь · RunOnce", KEY_WOW64_64KEY },
        { HKEY_CURRENT_USER, L"HKCU", L"Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce", L"Пользователь · RunOnce", KEY_WOW64_32KEY },
        { HKEY_LOCAL_MACHINE, L"HKLM", L"Software\\Microsoft\\Windows\\CurrentVersion\\Run", L"Все пользователи · Run", KEY_WOW64_64KEY },
        { HKEY_LOCAL_MACHINE, L"HKLM", L"Software\\Microsoft\\Windows\\CurrentVersion\\Run", L"Все пользователи · Run", KEY_WOW64_32KEY },
        { HKEY_LOCAL_MACHINE, L"HKLM", L"Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce", L"Все пользователи · RunOnce", KEY_WOW64_64KEY },
        { HKEY_LOCAL_MACHINE, L"HKLM", L"Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce", L"Все пользователи · RunOnce", KEY_WOW64_32KEY }
    };

    struct RegistryEntry {
        RegistryLocation location{};
        std::wstring valueName;
        DWORD type = 0;
        std::vector<BYTE> data;
        std::wstring displayName;
        std::wstring command;
        std::wstring token;
    };

    struct FolderEntry {
        std::filesystem::path path;
        std::filesystem::path folder;
        std::wstring source;
        std::wstring token;
        uint64_t size = 0;
        long long writeTime = 0;
    };

    std::wstring JsonEscape(const std::wstring& value)
    {
        std::wstring out;
        out.reserve(value.size() + 8);
        for (wchar_t ch : value) {
            switch (ch) {
            case L'"': out += L"\\\""; break;
            case L'\\': out += L"\\\\"; break;
            case L'\b': out += L"\\b"; break;
            case L'\f': out += L"\\f"; break;
            case L'\n': out += L"\\n"; break;
            case L'\r': out += L"\\r"; break;
            case L'\t': out += L"\\t"; break;
            default:
                if (ch < 0x20) {
                    wchar_t buffer[7]{};
                    swprintf_s(buffer, L"\\u%04x", static_cast<unsigned int>(ch));
                    out += buffer;
                } else out += ch;
            }
        }
        return out;
    }

    std::wstring Utf8ToWide(const std::string& value)
    {
        if (value.empty()) return {};
        const int size = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS,
            value.data(), static_cast<int>(value.size()), nullptr, 0);
        if (size <= 0) return {};
        std::wstring result(static_cast<size_t>(size), L'\\0');
        MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS,
            value.data(), static_cast<int>(value.size()), result.data(), size);
        return result;
    }

    std::string WideToUtf8(const std::wstring& value)
    {
        if (value.empty()) return {};
        const int size = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), nullptr, 0, nullptr, nullptr);
        if (size <= 0) return {};
        std::string result(static_cast<size_t>(size), '\0');
        WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), result.data(), size, nullptr, nullptr);
        return result;
    }

    std::wstring Result(const wchar_t* status)
    {
        return L"{\"status\":\"" + std::wstring(status) + L"\"}";
    }

    std::wstring MakeToken(const wchar_t* prefix, const std::wstring& identity,
        DWORD type = 0, const std::vector<BYTE>* data = nullptr)
    {
        uint64_t hash = 14695981039346656037ULL;
        const auto add = [&hash](const void* bytes, size_t count) {
            const auto* p = static_cast<const unsigned char*>(bytes);
            for (size_t i = 0; i < count; ++i) {
                hash ^= p[i];
                hash *= 1099511628211ULL;
            }
        };
        add(identity.data(), identity.size() * sizeof(wchar_t));
        add(&type, sizeof(type));
        if (data && !data->empty()) add(data->data(), data->size());
        std::wstringstream token;
        token << prefix << std::hex << std::uppercase << std::setw(16) << std::setfill(L'0') << hash;
        return token.str();
    }

    bool ValidToken(const std::wstring& token)
    {
        if ((token.size() != 20 && token.size() != 21) || (token.compare(0, 4, L"reg-") != 0 && token.compare(0, 5, L"file-") != 0)) return false;
        const size_t start = token[0] == L'r' ? 4 : 5;
        for (size_t i = start; i < token.size(); ++i) {
            const wchar_t ch = token[i];
            if (!((ch >= L'0' && ch <= L'9') || (ch >= L'A' && ch <= L'F'))) return false;
        }
        return true;
    }

    std::wstring RegistryIdentity(const RegistryLocation& location, const std::wstring& valueName)
    {
        return std::wstring(location.rootName) + L"|" +
            (location.view == KEY_WOW64_32KEY ? L"32|" : L"64|") +
            location.subkey + L"|" + valueName;
    }

    std::wstring RegistryToken(const RegistryLocation& location, const std::wstring& valueName,
        DWORD type, const std::vector<BYTE>& data)
    {
        return MakeToken(L"reg-", RegistryIdentity(location, valueName), type, &data);
    }

    std::wstring RegistryCommand(DWORD type, const std::vector<BYTE>& data)
    {
        if ((type != REG_SZ && type != REG_EXPAND_SZ) || data.size() < sizeof(wchar_t) ||
            data.size() % sizeof(wchar_t) != 0) return L"(данные не являются текстовой командой)";
        const auto* text = reinterpret_cast<const wchar_t*>(data.data());
        size_t length = data.size() / sizeof(wchar_t);
        while (length && text[length - 1] == L'\0') --length;
        std::wstring command(text, length);
        if (type == REG_EXPAND_SZ && !command.empty()) {
            const DWORD needed = ExpandEnvironmentStringsW(command.c_str(), nullptr, 0);
            if (needed > 0 && needed < 32768) {
                std::wstring expanded(needed, L'\0');
                if (ExpandEnvironmentStringsW(command.c_str(), expanded.data(), needed) > 0) {
                    while (!expanded.empty() && expanded.back() == L'\0') expanded.pop_back();
                    return expanded;
                }
            }
        }
        return command;
    }

    bool ReadRegistryValue(HKEY key, const std::wstring& name, DWORD& type, std::vector<BYTE>& data)
    {
        DWORD size = 0;
        LONG status = RegQueryValueExW(key, name.c_str(), nullptr, &type, nullptr, &size);
        if (status != ERROR_SUCCESS && status != ERROR_MORE_DATA) return false;
        if (size > kMaxRegistryValueBytes) return false;
        data.assign(size, 0);
        DWORD actual = size;
        status = RegQueryValueExW(key, name.c_str(), nullptr, &type,
            data.empty() ? nullptr : data.data(), &actual);
        if (status != ERROR_SUCCESS || actual > kMaxRegistryValueBytes) return false;
        data.resize(actual);
        return true;
    }

    bool CollectRegistryEntries(std::vector<RegistryEntry>& entries)
    {
        entries.clear();
        for (const auto& location : kRegistryLocations) {
            HKEY key = nullptr;
            if (RegOpenKeyExW(location.root, location.subkey, 0,
                KEY_QUERY_VALUE | location.view, &key) != ERROR_SUCCESS) continue;

            for (DWORD index = 0; index < 4096; ++index) {
                std::vector<wchar_t> name(16385, L'\0');
                DWORD nameLength = static_cast<DWORD>(name.size() - 1);
                DWORD type = 0;
                DWORD dataSize = 0;
                LONG status = RegEnumValueW(key, index, name.data(), &nameLength,
                    nullptr, &type, nullptr, &dataSize);
                if (status == ERROR_NO_MORE_ITEMS) break;
                if (status != ERROR_SUCCESS && status != ERROR_MORE_DATA) continue;
                if (dataSize > kMaxRegistryValueBytes) continue;

                std::wstring valueName(name.data(), nameLength);
                std::vector<BYTE> data;
                if (!ReadRegistryValue(key, valueName, type, data)) continue;

                RegistryEntry item;
                item.location = location;
                item.valueName = valueName;
                item.type = type;
                item.data = std::move(data);
                item.displayName = valueName.empty() ? L"(значение по умолчанию)" : valueName;
                item.command = RegistryCommand(item.type, item.data);
                item.token = RegistryToken(location, item.valueName, item.type, item.data);
                entries.push_back(std::move(item));
            }
            RegCloseKey(key);
        }
        return true;
    }

    bool IsAllowedStartupExtension(const std::filesystem::path& path)
    {
        const auto extension = path.extension().wstring();
        return _wcsicmp(extension.c_str(), L".lnk") == 0 ||
            _wcsicmp(extension.c_str(), L".url") == 0 ||
            _wcsicmp(extension.c_str(), L".exe") == 0 ||
            _wcsicmp(extension.c_str(), L".bat") == 0 ||
            _wcsicmp(extension.c_str(), L".cmd") == 0;
    }

    bool GetKnownFolderPath(REFKNOWNFOLDERID id, std::filesystem::path& path)
    {
        PWSTR raw = nullptr;
        if (FAILED(SHGetKnownFolderPath(id, KF_FLAG_DEFAULT, nullptr, &raw)) || !raw) return false;
        path = std::filesystem::path(raw);
        CoTaskMemFree(raw);
        return true;
    }

    bool CollectFolderEntries(std::vector<FolderEntry>& entries)
    {
        entries.clear();
        struct FolderSource { REFKNOWNFOLDERID id; const wchar_t* source; };
        const FolderSource folders[] = {
            { FOLDERID_Startup, L"Папка автозагрузки пользователя" },
            { FOLDERID_CommonStartup, L"Общая папка автозагрузки" }
        };

        for (const auto& source : folders) {
            std::filesystem::path folder;
            if (!GetKnownFolderPath(source.id, folder)) continue;
            std::error_code ec;
            if (!std::filesystem::exists(folder, ec) || ec) continue;
            for (std::filesystem::directory_iterator it(folder, ec), end; !ec && it != end; it.increment(ec)) {
                const auto status = it->symlink_status(ec);
                if (ec || !std::filesystem::is_regular_file(status)) { ec.clear(); continue; }
                const auto path = it->path();
                if (!IsAllowedStartupExtension(path)) continue;
                const auto size = it->file_size(ec);
                if (ec) { ec.clear(); continue; }
                const auto writeTime = it->last_write_time(ec);
                if (ec) { ec.clear(); continue; }
                const auto ticks = static_cast<long long>(writeTime.time_since_epoch().count());
                const std::wstring identity = path.lexically_normal().wstring() + L"|" +
                    std::to_wstring(size) + L"|" + std::to_wstring(ticks);
                FolderEntry item;
                item.path = path;
                item.folder = folder;
                item.source = source.source;
                item.size = static_cast<uint64_t>(size);
                item.writeTime = ticks;
                item.token = MakeToken(L"file-", identity);
                entries.push_back(std::move(item));
            }
        }
        return true;
    }

    void AppendRegistryJson(std::wstringstream& json, bool& first, const RegistryEntry& item)
    {
        if (!first) json << L",";
        first = false;
        json << L"{"
            << L"\"id\":\"" << item.token << L"\","
            << L"\"name\":\"" << JsonEscape(item.displayName) << L"\","
            << L"\"command\":\"" << JsonEscape(item.command) << L"\","
            << L"\"source\":\"" << JsonEscape(item.location.source) << L"\","
            << L"\"location\":\"" << JsonEscape(std::wstring(item.location.rootName) + L"\\" + item.location.subkey) << L"\","
            << L"\"publisher\":\"Не проверен\","
            << L"\"kind\":\"registry\","
            << L"\"enabled\":true,"
            << L"\"canToggle\":true"
            << L"}";
    }

    void AppendFolderJson(std::wstringstream& json, bool& first, const FolderEntry& item)
    {
        if (!first) json << L",";
        first = false;
        json << L"{"
            << L"\"id\":\"" << item.token << L"\","
            << L"\"name\":\"" << JsonEscape(item.path.stem().wstring()) << L"\","
            << L"\"command\":\"" << JsonEscape(item.path.wstring()) << L"\","
            << L"\"source\":\"" << JsonEscape(item.source) << L"\","
            << L"\"location\":\"" << JsonEscape(item.folder.wstring()) << L"\","
            << L"\"publisher\":\"Не проверен\","
            << L"\"kind\":\"folder\","
            << L"\"enabled\":true,"
            << L"\"canToggle\":true"
            << L"}";
    }

    std::wstring BackupKeyPath(const std::wstring& token)
    {
        return std::wstring(kBackupRoot) + L"\\" + token;
    }

    bool BackupKeyExists(const std::wstring& token)
    {
        HKEY key = nullptr;
        const LONG status = RegOpenKeyExW(HKEY_CURRENT_USER, BackupKeyPath(token).c_str(),
            0, KEY_QUERY_VALUE, &key);
        if (key) RegCloseKey(key);
        return status == ERROR_SUCCESS;
    }

    bool SetBackupString(HKEY key, const wchar_t* name, const std::wstring& value)
    {
        const DWORD bytes = static_cast<DWORD>((value.size() + 1) * sizeof(wchar_t));
        return RegSetValueExW(key, name, 0, REG_SZ,
            reinterpret_cast<const BYTE*>(value.c_str()), bytes) == ERROR_SUCCESS;
    }

    bool SetBackupDword(HKEY key, const wchar_t* name, DWORD value)
    {
        return RegSetValueExW(key, name, 0, REG_DWORD,
            reinterpret_cast<const BYTE*>(&value), sizeof(value)) == ERROR_SUCCESS;
    }

    bool SetBackupBinary(HKEY key, const wchar_t* name, const std::vector<BYTE>& value)
    {
        return RegSetValueExW(key, name, 0, REG_BINARY,
            value.empty() ? nullptr : value.data(), static_cast<DWORD>(value.size())) == ERROR_SUCCESS;
    }

    bool ReadBackupString(HKEY key, const wchar_t* name, std::wstring& value)
    {
        DWORD type = 0, bytes = 0;
        if (RegQueryValueExW(key, name, nullptr, &type, nullptr, &bytes) != ERROR_SUCCESS ||
            type != REG_SZ || bytes < sizeof(wchar_t) || bytes > 65536) return false;
        std::vector<wchar_t> buffer(bytes / sizeof(wchar_t) + 1, L'\0');
        if (RegQueryValueExW(key, name, nullptr, &type,
            reinterpret_cast<BYTE*>(buffer.data()), &bytes) != ERROR_SUCCESS) return false;
        value.assign(buffer.data());
        return true;
    }

    bool ReadBackupDword(HKEY key, const wchar_t* name, DWORD& value)
    {
        DWORD type = 0, bytes = sizeof(value);
        return RegQueryValueExW(key, name, nullptr, &type,
            reinterpret_cast<BYTE*>(&value), &bytes) == ERROR_SUCCESS &&
            type == REG_DWORD && bytes == sizeof(value);
    }

    bool ReadBackupBinary(HKEY key, const wchar_t* name, std::vector<BYTE>& value)
    {
        DWORD type = 0, bytes = 0;
        if (RegQueryValueExW(key, name, nullptr, &type, nullptr, &bytes) != ERROR_SUCCESS ||
            type != REG_BINARY || bytes > kMaxRegistryValueBytes) return false;
        value.assign(bytes, 0);
        DWORD actual = bytes;
        if (RegQueryValueExW(key, name, nullptr, &type,
            value.empty() ? nullptr : value.data(), &actual) != ERROR_SUCCESS) return false;
        value.resize(actual);
        return true;
    }

    bool CreateBackupKey(const std::wstring& token, HKEY& key)
    {
        const LONG status = RegCreateKeyExW(HKEY_CURRENT_USER, BackupKeyPath(token).c_str(),
            0, nullptr, REG_OPTION_NON_VOLATILE, KEY_QUERY_VALUE | KEY_SET_VALUE,
            nullptr, &key, nullptr);
        return status == ERROR_SUCCESS;
    }

    void DeleteBackupKey(const std::wstring& token)
    {
        RegDeleteTreeW(HKEY_CURRENT_USER, BackupKeyPath(token).c_str());
    }

    bool StoreRegistryBackup(const RegistryEntry& item)
    {
        HKEY key = nullptr;
        if (!CreateBackupKey(item.token, key)) return false;
        const bool ok =
            SetBackupString(key, L"kind", L"registry") &&
            SetBackupString(key, L"name", item.displayName) &&
            SetBackupString(key, L"source", item.location.source) &&
            SetBackupString(key, L"root", item.location.rootName) &&
            SetBackupString(key, L"subkey", item.location.subkey) &&
            SetBackupString(key, L"valueName", item.valueName) &&
            SetBackupDword(key, L"view", item.location.view == KEY_WOW64_32KEY ? 32 : 64) &&
            SetBackupDword(key, L"type", item.type) &&
            SetBackupBinary(key, L"rawData", item.data);
        const bool flushed = ok && RegFlushKey(key) == ERROR_SUCCESS;
        RegCloseKey(key);
        if (!flushed) DeleteBackupKey(item.token);
        return flushed;
    }

    bool GetLocalBackupDirectory(const std::wstring& token, std::filesystem::path& directory)
    {
        std::filesystem::path localAppData;
        if (!GetKnownFolderPath(FOLDERID_LocalAppData, localAppData)) return false;
        directory = localAppData / L"AUREON" / L"StartupBackups" / token;
        std::error_code ec;
        std::filesystem::create_directories(directory, ec);
        return !ec;
    }

    bool StoreFolderBackup(const FolderEntry& item, const std::filesystem::path& backupPath)
    {
        HKEY key = nullptr;
        if (!CreateBackupKey(item.token, key)) return false;
        const bool ok =
            SetBackupString(key, L"kind", L"folder") &&
            SetBackupString(key, L"name", item.path.stem().wstring()) &&
            SetBackupString(key, L"source", item.source) &&
            SetBackupString(key, L"originalPath", item.path.wstring()) &&
            SetBackupString(key, L"backupPath", backupPath.wstring()) &&
            SetBackupDword(key, L"fileSizeLow", static_cast<DWORD>(item.size & 0xFFFFFFFFULL)) &&
            SetBackupDword(key, L"fileSizeHigh", static_cast<DWORD>(item.size >> 32)) &&
            SetBackupString(key, L"writeTime", std::to_wstring(item.writeTime));
        const bool flushed = ok && RegFlushKey(key) == ERROR_SUCCESS;
        RegCloseKey(key);
        if (!flushed) DeleteBackupKey(item.token);
        return flushed;
    }

    bool ReadBackupMetadata(const std::wstring& token, HKEY& key)
    {
        return RegOpenKeyExW(HKEY_CURRENT_USER, BackupKeyPath(token).c_str(),
            0, KEY_QUERY_VALUE, &key) == ERROR_SUCCESS;
    }

    HKEY RegistryRootFromName(const std::wstring& name)
    {
        if (name == L"HKCU") return HKEY_CURRENT_USER;
        if (name == L"HKLM") return HKEY_LOCAL_MACHINE;
        return nullptr;
    }

    bool IsAllowedRegistrySubkey(const std::wstring& subkey)
    {
        return subkey == L"Software\\Microsoft\\Windows\\CurrentVersion\\Run" ||
            subkey == L"Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce";
    }

    bool IsAllowedStartupPath(const std::filesystem::path& path)
    {
        if (!IsAllowedStartupExtension(path)) return false;
        std::filesystem::path userFolder, commonFolder;
        if (GetKnownFolderPath(FOLDERID_Startup, userFolder) &&
            _wcsicmp(path.parent_path().lexically_normal().c_str(), userFolder.lexically_normal().c_str()) == 0) return true;
        if (GetKnownFolderPath(FOLDERID_CommonStartup, commonFolder) &&
            _wcsicmp(path.parent_path().lexically_normal().c_str(), commonFolder.lexically_normal().c_str()) == 0) return true;
        return false;
    }

    bool FindFolderEntryByToken(const std::wstring& token, FolderEntry& found)
    {
        std::vector<FolderEntry> entries;
        CollectFolderEntries(entries);
        for (const auto& item : entries) {
            if (item.token == token) { found = item; return true; }
        }
        return false;
    }

    bool FindRegistryEntryByToken(const std::wstring& token, RegistryEntry& found)
    {
        std::vector<RegistryEntry> entries;
        CollectRegistryEntries(entries);
        for (const auto& item : entries) {
            if (item.token == token) { found = item; return true; }
        }
        return false;
    }

    bool ReadBackupKindAndName(HKEY key, std::wstring& kind, std::wstring& name, std::wstring& source)
    {
        return ReadBackupString(key, L"kind", kind) &&
            ReadBackupString(key, L"name", name) &&
            ReadBackupString(key, L"source", source);
    }

    void AppendBackupJson(std::wstringstream& json, bool& first, const std::wstring& token,
        const std::wstring& name, const std::wstring& source, const std::wstring& kind)
    {
        if (!first) json << L",";
        first = false;
        json << L"{\"id\":\"" << token << L"\",\"name\":\"" << JsonEscape(name)
            << L"\",\"source\":\"" << JsonEscape(source) << L"\",\"kind\":\""
            << kind << L"\",\"enabled\":false,\"canRestore\":true}";
    }

    std::wstring BuildBackupsJson()
    {
        std::wstringstream json;
        json << L"[";
        bool first = true;
        HKEY root = nullptr;
        if (RegOpenKeyExW(HKEY_CURRENT_USER, kBackupRoot, 0, KEY_ENUMERATE_SUB_KEYS, &root) == ERROR_SUCCESS) {
            for (DWORD index = 0; index < 4096; ++index) {
                wchar_t tokenBuffer[64]{};
                DWORD tokenLength = static_cast<DWORD>(std::size(tokenBuffer));
                if (RegEnumKeyExW(root, index, tokenBuffer, &tokenLength, nullptr, nullptr, nullptr, nullptr) == ERROR_NO_MORE_ITEMS) break;
                if (tokenLength == 0) continue;
                const std::wstring token(tokenBuffer, tokenLength);
                if (!ValidToken(token)) continue;
                HKEY key = nullptr;
                if (!ReadBackupMetadata(token, key)) continue;
                std::wstring kind, name, source;
                if (ReadBackupKindAndName(key, kind, name, source) && (kind == L"registry" || kind == L"folder")) {
                    if (kind == L"registry") {
                        std::wstring rootName, subkey, valueName;
                        DWORD view = 0, type = 0;
                        std::vector<BYTE> raw;
                        if (ReadBackupString(key, L"root", rootName) &&
                            ReadBackupString(key, L"subkey", subkey) &&
                            ReadBackupString(key, L"valueName", valueName) &&
                            ReadBackupDword(key, L"view", view) &&
                            ReadBackupDword(key, L"type", type) &&
                            ReadBackupBinary(key, L"rawData", raw) &&
                            RegistryRootFromName(rootName) && IsAllowedRegistrySubkey(subkey) &&
                            (view == 32 || view == 64)) {
                            RegistryLocation location{ RegistryRootFromName(rootName), rootName.c_str(), subkey.c_str(), L"", view == 32 ? KEY_WOW64_32KEY : KEY_WOW64_64KEY };
                            if (RegistryToken(location, valueName, type, raw) == token)
                                AppendBackupJson(json, first, token, name, source, kind);
                        }
                    } else {
                        std::wstring originalPath, backupPath, writeTimeText;
                        DWORD sizeLow = 0, sizeHigh = 0;
                        if (ReadBackupString(key, L"originalPath", originalPath) &&
                            ReadBackupString(key, L"backupPath", backupPath) &&
                            ReadBackupString(key, L"writeTime", writeTimeText) &&
                            ReadBackupDword(key, L"fileSizeLow", sizeLow) &&
                            ReadBackupDword(key, L"fileSizeHigh", sizeHigh)) {
                            std::filesystem::path original(originalPath), backup(backupPath), expectedDirectory;
                            long long writeTime = 0;
                            try { writeTime = std::stoll(writeTimeText); } catch (...) { writeTime = 0; }
                            const uint64_t size = (static_cast<uint64_t>(sizeHigh) << 32) | sizeLow;
                            const std::wstring identity = original.lexically_normal().wstring() + L"|" +
                                std::to_wstring(size) + L"|" + std::to_wstring(writeTime);
                            if (MakeToken(L"file-", identity) == token &&
                                IsAllowedStartupPath(original) && GetLocalBackupDirectory(token, expectedDirectory)) {
                                const auto expectedBackup = expectedDirectory / original.filename();
                                std::error_code ec;
                                if (backup.lexically_normal() == expectedBackup.lexically_normal() &&
                                    std::filesystem::is_regular_file(std::filesystem::symlink_status(backup, ec)) && !ec &&
                                    std::filesystem::file_size(backup, ec) == size && !ec &&
                                    static_cast<long long>(std::filesystem::last_write_time(backup, ec).time_since_epoch().count()) == writeTime && !ec) {
                                    AppendBackupJson(json, first, token, name, source, kind);
                                }
                            }
                        }
                    }
                }
                RegCloseKey(key);
            }
            RegCloseKey(root);
        }
        json << L"]";
        return json.str();
    }
}

std::string BuildStartupItemsJson()
{
    std::vector<RegistryEntry> registryItems;
    std::vector<FolderEntry> folderItems;
    CollectRegistryEntries(registryItems);
    CollectFolderEntries(folderItems);

    std::wstringstream json;
    json << L"{\"items\":[";
    bool first = true;
    for (const auto& item : registryItems) AppendRegistryJson(json, first, item);
    for (const auto& item : folderItems) AppendFolderJson(json, first, item);
    json << L"],\"backups\":" << BuildBackupsJson()
         << L",\"scheduledTasks\":" << Utf8ToWide(BuildScheduledStartupTasksJson())
         << L",\"complete\":true,\"scope\":\"registry_run_startup_folders_and_task_scheduler\"}";
    return WideToUtf8(json.str());
}

std::string DisableStartupItem(const std::wstring& token)
{
    if (!ValidToken(token)) return WideToUtf8(Result(L"invalid_item_id"));
    if (BackupKeyExists(token)) return WideToUtf8(Result(L"already_disabled"));

    if (token.rfind(L"reg-", 0) == 0) {
        RegistryEntry item;
        if (!FindRegistryEntryByToken(token, item)) return WideToUtf8(Result(L"item_changed_or_missing"));
        HKEY key = nullptr;
        const LONG openStatus = RegOpenKeyExW(item.location.root, item.location.subkey, 0,
            KEY_QUERY_VALUE | KEY_SET_VALUE | item.location.view, &key);
        if (openStatus != ERROR_SUCCESS) return WideToUtf8(Result(openStatus == ERROR_ACCESS_DENIED ? L"access_denied" : L"registry_open_failed"));
        DWORD currentType = 0;
        std::vector<BYTE> currentData;
        const bool unchanged = ReadRegistryValue(key, item.valueName, currentType, currentData) &&
            RegistryToken(item.location, item.valueName, currentType, currentData) == token;
        if (!unchanged) {
            RegCloseKey(key);
            return WideToUtf8(Result(L"item_changed_or_missing"));
        }
        if (!StoreRegistryBackup(item)) {
            RegCloseKey(key);
            return WideToUtf8(Result(L"backup_failed"));
        }
        DWORD verifyType = 0;
        std::vector<BYTE> verifyData;
        const bool stillSame = ReadRegistryValue(key, item.valueName, verifyType, verifyData) &&
            RegistryToken(item.location, item.valueName, verifyType, verifyData) == token;
        if (!stillSame) {
            RegCloseKey(key);
            DeleteBackupKey(token);
            return WideToUtf8(Result(L"item_changed_or_missing"));
        }
        const LONG deleteStatus = RegDeleteValueW(key, item.valueName.c_str());
        RegCloseKey(key);
        if (deleteStatus != ERROR_SUCCESS) {
            DeleteBackupKey(token);
            return WideToUtf8(Result(deleteStatus == ERROR_ACCESS_DENIED ? L"access_denied" : L"disable_failed"));
        }
        return WideToUtf8(Result(L"disabled"));
    }

    FolderEntry item;
    if (!FindFolderEntryByToken(token, item)) return WideToUtf8(Result(L"item_changed_or_missing"));
    std::filesystem::path backupDirectory;
    if (!GetLocalBackupDirectory(token, backupDirectory)) return WideToUtf8(Result(L"backup_directory_failed"));
    const auto backupPath = backupDirectory / item.path.filename();
    if (!StoreFolderBackup(item, backupPath)) return WideToUtf8(Result(L"backup_failed"));
    std::error_code verifyError;
    const auto currentStatus = std::filesystem::symlink_status(item.path, verifyError);
    const bool currentRegular = !verifyError && std::filesystem::is_regular_file(currentStatus);
    const auto currentSize = currentRegular ? std::filesystem::file_size(item.path, verifyError) : 0;
    const auto currentWriteTime = currentRegular && !verifyError
        ? std::filesystem::last_write_time(item.path, verifyError) : std::filesystem::file_time_type{};
    const std::wstring currentIdentity = item.path.lexically_normal().wstring() + L"|" +
        std::to_wstring(currentSize) + L"|" +
        std::to_wstring(static_cast<long long>(currentWriteTime.time_since_epoch().count()));
    if (verifyError || !currentRegular || MakeToken(L"file-", currentIdentity) != token) {
        DeleteBackupKey(token);
        std::error_code cleanupError;
        std::filesystem::remove(backupDirectory, cleanupError);
        return WideToUtf8(Result(L"item_changed_or_missing"));
    }
    if (!MoveFileExW(item.path.c_str(), backupPath.c_str(), MOVEFILE_COPY_ALLOWED | MOVEFILE_WRITE_THROUGH)) {
        const DWORD moveError = GetLastError();
        DeleteBackupKey(token);
        std::error_code cleanupError;
        std::filesystem::remove(backupPath, cleanupError);
        std::filesystem::remove(backupDirectory, cleanupError);
        return WideToUtf8(Result(moveError == ERROR_ACCESS_DENIED ? L"access_denied" : L"file_move_failed"));
    }
    return WideToUtf8(Result(L"disabled"));
}

std::string RestoreStartupItem(const std::wstring& token)
{
    if (!ValidToken(token) || !BackupKeyExists(token)) return WideToUtf8(Result(L"backup_not_found"));
    HKEY key = nullptr;
    if (!ReadBackupMetadata(token, key)) return WideToUtf8(Result(L"backup_not_found"));
    std::wstring kind, name, source;
    if (!ReadBackupKindAndName(key, kind, name, source)) {
        RegCloseKey(key);
        return WideToUtf8(Result(L"backup_corrupt"));
    }

    if (kind == L"registry") {
        std::wstring rootName, subkey, valueName;
        DWORD view = 0, type = 0;
        std::vector<BYTE> raw;
        const bool valid = ReadBackupString(key, L"root", rootName) &&
            ReadBackupString(key, L"subkey", subkey) &&
            ReadBackupString(key, L"valueName", valueName) &&
            ReadBackupDword(key, L"view", view) &&
            ReadBackupDword(key, L"type", type) &&
            ReadBackupBinary(key, L"rawData", raw) &&
            RegistryRootFromName(rootName) && IsAllowedRegistrySubkey(subkey) &&
            (view == 32 || view == 64);
        RegCloseKey(key);
        if (!valid) return WideToUtf8(Result(L"backup_corrupt"));

        RegistryLocation location{ RegistryRootFromName(rootName), rootName.c_str(), subkey.c_str(), L"", view == 32 ? KEY_WOW64_32KEY : KEY_WOW64_64KEY };
        if (RegistryToken(location, valueName, type, raw) != token) return WideToUtf8(Result(L"backup_identity_mismatch"));
        HKEY target = nullptr;
        const LONG openStatus = RegOpenKeyExW(location.root, location.subkey, 0,
            KEY_QUERY_VALUE | KEY_SET_VALUE | location.view, &target);
        if (openStatus != ERROR_SUCCESS) return WideToUtf8(Result(openStatus == ERROR_ACCESS_DENIED ? L"access_denied" : L"registry_open_failed"));
        DWORD existingType = 0, existingSize = 0;
        const LONG existenceStatus = RegQueryValueExW(target, valueName.c_str(), nullptr,
            &existingType, nullptr, &existingSize);
        if (existenceStatus != ERROR_FILE_NOT_FOUND) {
            RegCloseKey(target);
            return WideToUtf8(Result(existenceStatus == ERROR_SUCCESS || existenceStatus == ERROR_MORE_DATA
                ? L"restore_conflict" : L"restore_failed"));
        }
        const LONG setStatus = RegSetValueExW(target, valueName.c_str(), 0, type,
            raw.empty() ? nullptr : raw.data(), static_cast<DWORD>(raw.size()));
        const LONG flushStatus = setStatus == ERROR_SUCCESS ? RegFlushKey(target) : ERROR_SUCCESS;
        RegCloseKey(target);
        if (setStatus != ERROR_SUCCESS) return WideToUtf8(Result(setStatus == ERROR_ACCESS_DENIED ? L"access_denied" : L"restore_failed"));
        if (flushStatus != ERROR_SUCCESS) return WideToUtf8(Result(L"restore_flush_failed"));
        DeleteBackupKey(token);
        return WideToUtf8(Result(L"restored"));
    }

    if (kind == L"folder") {
        std::wstring originalPathText, backupPathText, writeTimeText;
        DWORD sizeLow = 0, sizeHigh = 0;
        const bool valid = ReadBackupString(key, L"originalPath", originalPathText) &&
            ReadBackupString(key, L"backupPath", backupPathText) &&
            ReadBackupString(key, L"writeTime", writeTimeText) &&
            ReadBackupDword(key, L"fileSizeLow", sizeLow) &&
            ReadBackupDword(key, L"fileSizeHigh", sizeHigh);
        RegCloseKey(key);
        if (!valid) return WideToUtf8(Result(L"backup_corrupt"));

        const std::filesystem::path original(originalPathText), backup(backupPathText);
        long long identityWriteTime = 0;
        try { identityWriteTime = std::stoll(writeTimeText); } catch (...) { return WideToUtf8(Result(L"backup_corrupt")); }
        const uint64_t identitySize = (static_cast<uint64_t>(sizeHigh) << 32) | sizeLow;
        const std::wstring identity = original.lexically_normal().wstring() + L"|" +
            std::to_wstring(identitySize) + L"|" + std::to_wstring(identityWriteTime);
        if (MakeToken(L"file-", identity) != token || !IsAllowedStartupPath(original))
            return WideToUtf8(Result(L"backup_identity_mismatch"));
        std::filesystem::path expectedDirectory;
        if (!GetLocalBackupDirectory(token, expectedDirectory) ||
            backup.lexically_normal() != (expectedDirectory / original.filename()).lexically_normal()) {
            return WideToUtf8(Result(L"backup_identity_mismatch"));
        }
        std::error_code ec;
        if (std::filesystem::exists(original, ec)) return WideToUtf8(Result(L"restore_conflict"));
        if (ec) return WideToUtf8(Result(L"restore_failed"));
        const auto status = std::filesystem::symlink_status(backup, ec);
        if (ec || !std::filesystem::is_regular_file(status)) return WideToUtf8(Result(L"backup_file_missing"));
        const uint64_t expectedSize = (static_cast<uint64_t>(sizeHigh) << 32) | sizeLow;
        if (std::filesystem::file_size(backup, ec) != expectedSize || ec) return WideToUtf8(Result(L"backup_file_changed"));
        long long expectedWriteTime = 0;
        try { expectedWriteTime = std::stoll(writeTimeText); } catch (...) { return WideToUtf8(Result(L"backup_corrupt")); }
        if (static_cast<long long>(std::filesystem::last_write_time(backup, ec).time_since_epoch().count()) != expectedWriteTime || ec)
            return WideToUtf8(Result(L"backup_file_changed"));
        if (!MoveFileExW(backup.c_str(), original.c_str(), MOVEFILE_COPY_ALLOWED | MOVEFILE_WRITE_THROUGH))
            return WideToUtf8(Result(GetLastError() == ERROR_ACCESS_DENIED ? L"access_denied" : L"restore_failed"));
        DeleteBackupKey(token);
        std::filesystem::remove(expectedDirectory, ec);
        return WideToUtf8(Result(L"restored"));
    }

    RegCloseKey(key);
    return WideToUtf8(Result(L"backup_corrupt"));
}
}
