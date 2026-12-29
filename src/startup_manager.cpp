#define UNICODE
#define _UNICODE

#include "startup_manager.h"

#include <windows.h>
#include <shlobj.h>
#include <filesystem>
#include <string>
#include <vector>
#include <sstream>
#include <iomanip>
#include <cwchar>
#include <cwctype>

#pragma comment(lib, "shell32.lib")

namespace aureon {
namespace {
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

    std::wstring RegistryCommand(DWORD type, const std::vector<BYTE>& data)
    {
        if ((type != REG_SZ && type != REG_EXPAND_SZ) || data.size() < sizeof(wchar_t) ||
            data.size() % sizeof(wchar_t) != 0) return L"(тип данных не отображается как текст)";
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

    void AppendRegistryEntries(std::wstringstream& json, bool& first,
        HKEY root, const wchar_t* rootName, const wchar_t* subkey,
        const wchar_t* sourceName, REGSAM view)
    {
        HKEY key = nullptr;
        if (RegOpenKeyExW(root, subkey, 0, KEY_QUERY_VALUE | view, &key) != ERROR_SUCCESS) return;

        for (DWORD index = 0; index < 4096; ++index) {
            DWORD nameLength = 16384;
            std::vector<wchar_t> name(nameLength + 1, L'\0');
            DWORD type = 0;
            DWORD dataSize = 0;
            LONG status = RegEnumValueW(key, index, name.data(), &nameLength, nullptr, &type, nullptr, &dataSize);
            if (status == ERROR_NO_MORE_ITEMS) break;
            if (status != ERROR_SUCCESS && status != ERROR_MORE_DATA) continue;

            std::vector<BYTE> data(dataSize + sizeof(wchar_t), 0);
            nameLength = static_cast<DWORD>(name.size() - 1);
            status = RegEnumValueW(key, index, name.data(), &nameLength, nullptr, &type, data.data(), &dataSize);
            if (status != ERROR_SUCCESS) continue;

            std::wstring valueName(name.data(), nameLength);
            std::wstring command = RegistryCommand(type, data);
            std::wstring displayName = valueName.empty() ? L"(значение по умолчанию)" : valueName;
            std::wstring id = std::wstring(L"registry:") + rootName + L":" +
                (view == KEY_WOW64_32KEY ? L"32:" : L"64:") + subkey + L":" + valueName;

            if (!first) json << L",";
            first = false;
            json << L"{"
                << L"\"id\":\"" << JsonEscape(id) << L"\","
                << L"\"name\":\"" << JsonEscape(displayName) << L"\","
                << L"\"command\":\"" << JsonEscape(command) << L"\","
                << L"\"source\":\"" << JsonEscape(sourceName) << L"\","
                << L"\"location\":\"" << JsonEscape(std::wstring(rootName) + L"\\\\" + subkey) << L"\","
                << L"\"publisher\":\"Не проверен\","
                << L"\"kind\":\"registry\","
                << L"\"enabled\":true,"
                << L"\"canToggle\":false"
                << L"}";
        }
        RegCloseKey(key);
    }

    void AppendStartupFolder(std::wstringstream& json, bool& first, REFKNOWNFOLDERID folderId,
        const wchar_t* sourceName, const wchar_t* kind)
    {
        PWSTR rawPath = nullptr;
        if (FAILED(SHGetKnownFolderPath(folderId, KF_FLAG_DEFAULT, nullptr, &rawPath)) || !rawPath) return;
        const std::filesystem::path folder(rawPath);
        CoTaskMemFree(rawPath);

        std::error_code ec;
        if (!std::filesystem::exists(folder, ec) || ec) return;
        for (std::filesystem::directory_iterator it(folder, ec), end; !ec && it != end; it.increment(ec)) {
            const auto& entry = *it;
            if (!entry.is_regular_file(ec) || ec) { ec.clear(); continue; }
            const auto path = entry.path();
            const auto extension = path.extension().wstring();
            if (_wcsicmp(extension.c_str(), L".lnk") != 0 &&
                _wcsicmp(extension.c_str(), L".url") != 0 &&
                _wcsicmp(extension.c_str(), L".exe") != 0 &&
                _wcsicmp(extension.c_str(), L".bat") != 0 &&
                _wcsicmp(extension.c_str(), L".cmd") != 0) continue;

            if (!first) json << L",";
            first = false;
            const auto fullPath = path.wstring();
            json << L"{"
                << L"\"id\":\"" << JsonEscape(std::wstring(L"folder:") + fullPath) << L"\","
                << L"\"name\":\"" << JsonEscape(path.stem().wstring()) << L"\","
                << L"\"command\":\"" << JsonEscape(fullPath) << L"\","
                << L"\"source\":\"" << JsonEscape(sourceName) << L"\","
                << L"\"location\":\"" << JsonEscape(folder.wstring()) << L"\","
                << L"\"publisher\":\"Не проверен\","
                << L"\"kind\":\"folder\","
                << L"\"enabled\":true,"
                << L"\"canToggle\":false"
                << L"}";
        }
    }
}

std::string BuildStartupItemsJson()
{
    std::wstringstream json;
    bool first = true;
    json << L"{\"items\":[";
    const REGSAM views[] = { KEY_WOW64_64KEY, KEY_WOW64_32KEY };
    for (REGSAM view : views) {
        AppendRegistryEntries(json, first, HKEY_CURRENT_USER, L"HKCU",
            L"Software\\Microsoft\\Windows\\CurrentVersion\\Run", L"Пользователь · Run", view);
        AppendRegistryEntries(json, first, HKEY_CURRENT_USER, L"HKCU",
            L"Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce", L"Пользователь · RunOnce", view);
        AppendRegistryEntries(json, first, HKEY_LOCAL_MACHINE, L"HKLM",
            L"Software\\Microsoft\\Windows\\CurrentVersion\\Run", L"Все пользователи · Run", view);
        AppendRegistryEntries(json, first, HKEY_LOCAL_MACHINE, L"HKLM",
            L"Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce", L"Все пользователи · RunOnce", view);
    }
    AppendStartupFolder(json, first, FOLDERID_Startup, L"Папка автозагрузки пользователя", L"user");
    AppendStartupFolder(json, first, FOLDERID_CommonStartup, L"Общая папка автозагрузки", L"common");
    json << L"],\"complete\":true,\"scope\":\"registry_run_and_startup_folders\"}";
    return WideToUtf8(json.str());
}
}
