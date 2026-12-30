#define UNICODE
#define _UNICODE
#define NOMINMAX

#include "maintenance_manager.h"

#include <windows.h>
#include <shellapi.h>
#include <shlobj.h>
#include <KnownFolders.h>
#include <algorithm>
#include <cstdint>
#include <cwchar>
#include <cwctype>
#include <filesystem>
#include <iterator>
#include <map>
#include <sstream>
#include <string>
#include <vector>

namespace aureon {
namespace fs = std::filesystem;
namespace {
    constexpr size_t kMaxScanEntries = 50000;
    constexpr size_t kMaxTopFiles = 30;
    constexpr ULONGLONG kMinimumAgeSeconds = 3ull * 24ull * 60ull * 60ull;

    std::wstring JsonEscape(const std::wstring& value) {
        std::wstring out;
        for (wchar_t ch : value) {
            switch (ch) {
            case L'"': out += L"\\\""; break;
            case L'\\': out += L"\\\\"; break;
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

    std::string ToUtf8(const std::wstring& value) {
        if (value.empty()) return {};
        const int size = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), nullptr, 0, nullptr, nullptr);
        if (size <= 0) return {};
        std::string result(static_cast<size_t>(size), '\0');
        WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), result.data(), size, nullptr, nullptr);
        return result;
    }

    std::wstring Lower(std::wstring value) {
        std::transform(value.begin(), value.end(), value.begin(),
            [](wchar_t ch) { return static_cast<wchar_t>(towlower(ch)); });
        return value;
    }

    bool IsWithin(const fs::path& candidate, const fs::path& root) {
        std::error_code ec1, ec2;
        const auto c = Lower(fs::weakly_canonical(candidate, ec1).wstring());
        const auto r = Lower(fs::weakly_canonical(root, ec2).wstring());
        if (ec1 || ec2 || c.size() < r.size() || c.compare(0, r.size(), r) != 0) return false;
        return c.size() == r.size() || c[r.size()] == L'\\' || c[r.size()] == L'/';
    }

    std::vector<fs::path> CleanupRoots() {
        std::vector<fs::path> roots;
        PWSTR rawLocal = nullptr;
        if (SUCCEEDED(SHGetKnownFolderPath(FOLDERID_LocalAppData, KF_FLAG_DEFAULT, nullptr, &rawLocal)) && rawLocal) {
            const fs::path base(rawLocal);
            CoTaskMemFree(rawLocal);
            roots.push_back(base / L"Temp");
            roots.push_back(base / L"D3DSCache");
            roots.push_back(base / L"Microsoft" / L"Windows" / L"INetCache");
        }
        std::vector<fs::path> unique;
        for (const auto& root : roots) {
            std::error_code ec;
            if (!fs::is_directory(root, ec) || ec) continue;
            const auto canonical = fs::weakly_canonical(root, ec);
            if (ec) continue;
            if (std::none_of(unique.begin(), unique.end(), [&](const fs::path& p) {
                return Lower(p.wstring()) == Lower(canonical.wstring());
            })) unique.push_back(canonical);
        }
        return unique;
    }

    bool IsOldFile(const fs::path& path, ULONGLONG nowTicks) {
        WIN32_FILE_ATTRIBUTE_DATA data{};
        if (!GetFileAttributesExW(path.c_str(), GetFileExInfoStandard, &data)) return false;
        if ((data.dwFileAttributes & (FILE_ATTRIBUTE_DIRECTORY | FILE_ATTRIBUTE_REPARSE_POINT | FILE_ATTRIBUTE_SYSTEM)) != 0) return false;
        ULARGE_INTEGER written{};
        written.HighPart = data.ftLastWriteTime.dwHighDateTime;
        written.LowPart = data.ftLastWriteTime.dwLowDateTime;
        const ULONGLONG ageTicks = kMinimumAgeSeconds * 10000000ull;
        return nowTicks > written.QuadPart && nowTicks - written.QuadPart >= ageTicks;
    }

    struct CleanupCandidate { fs::path path; ULONGLONG size = 0; };

    std::vector<CleanupCandidate> FindCleanupCandidates(size_t& visited, bool& truncated) {
        visited = 0;
        truncated = false;
        FILETIME now{};
        GetSystemTimeAsFileTime(&now);
        ULARGE_INTEGER current{};
        current.HighPart = now.dwHighDateTime;
        current.LowPart = now.dwLowDateTime;
        std::vector<CleanupCandidate> candidates;
        for (const auto& root : CleanupRoots()) {
            std::error_code ec;
            fs::recursive_directory_iterator it(root, fs::directory_options::skip_permission_denied, ec), end;
            for (; it != end && visited < kMaxScanEntries; it.increment(ec)) {
                if (ec) { ec.clear(); continue; }
                ++visited;
                const auto status = it->symlink_status(ec);
                if (ec) { ec.clear(); continue; }
                if (fs::is_symlink(status) || status.type() == fs::file_type::not_found) {
                    it.disable_recursion_pending();
                    continue;
                }
                const DWORD attributes = GetFileAttributesW(it->path().c_str());
                if (attributes != INVALID_FILE_ATTRIBUTES && (attributes & FILE_ATTRIBUTE_REPARSE_POINT)) {
                    if (attributes & FILE_ATTRIBUTE_DIRECTORY) it.disable_recursion_pending();
                    continue;
                }
                if (!fs::is_regular_file(status) || !IsWithin(it->path(), root) || !IsOldFile(it->path(), current.QuadPart)) continue;
                const auto size = it->file_size(ec);
                if (ec) { ec.clear(); continue; }
                candidates.push_back({ it->path(), static_cast<ULONGLONG>(size) });
            }
            if (visited >= kMaxScanEntries) break;
        }
        truncated = visited >= kMaxScanEntries;
        return candidates;
    }

    std::wstring CleanupJson(bool execute) {
        size_t scannedEntries = 0;
        bool truncated = false;
        const auto candidates = FindCleanupCandidates(scannedEntries, truncated);
        ULONGLONG totalBytes = 0;
        for (const auto& item : candidates) totalBytes += item.size;
        size_t removed = 0;
        ULONGLONG removedBytes = 0;
        if (execute) {
            for (const auto& item : candidates) {
                // Re-check containment, age and file attributes immediately before deletion.
                bool allowed = false;
                for (const auto& root : CleanupRoots()) {
                    if (IsWithin(item.path, root)) { allowed = true; break; }
                }
                if (!allowed || !IsOldFile(item.path, [] {
                    FILETIME ft{}; GetSystemTimeAsFileTime(&ft);
                    ULARGE_INTEGER value{}; value.HighPart = ft.dwHighDateTime; value.LowPart = ft.dwLowDateTime;
                    return value.QuadPart;
                }())) continue;
                SHFILEOPSTRUCTW op{};
                std::wstring from = item.path.wstring();
                from.push_back(L'\0');
                from.push_back(L'\0');
                op.wFunc = FO_DELETE;
                op.pFrom = from.c_str();
                op.fFlags = FOF_ALLOWUNDO | FOF_NOCONFIRMATION | FOF_NOERRORUI | FOF_SILENT;
                if (SHFileOperationW(&op) == 0 && !op.fAnyOperationsAborted) {
                    ++removed;
                    removedBytes += item.size;
                }
            }
        }
        std::wostringstream out;
        out << L"{\"complete\":true,\"mode\":\"" << (execute ? L"executed" : L"preview")
            << L"\",\"eligibleFiles\":" << candidates.size()
            << L",\"eligibleBytes\":" << totalBytes
            << L",\"removedFiles\":" << removed
            << L",\"removedBytes\":" << removedBytes
            << L",\"minimumAgeDays\":3,\"scannedEntries\":" << scannedEntries
            << L",\"truncated\":" << (truncated ? L"true" : L"false")
            << L",\"scanLimit\":" << kMaxScanEntries << L"}";
        return out.str();
    }
}

std::string BuildDiskAnalysisJson(const std::wstring& requestedPath) {
    std::wstring error;
    if (requestedPath.empty() || requestedPath.size() > 32760) error = L"invalid_path";
    fs::path root;
    if (error.empty()) {
        root = fs::path(requestedPath);
        if (!root.is_absolute()) error = L"absolute_path_required";
        else {
            std::error_code ec;
            root = fs::weakly_canonical(root, ec);
            if (ec || !fs::is_directory(root, ec) || ec) error = L"directory_unavailable";
        }
    }
    if (!error.empty()) return ToUtf8(L"{\"complete\":false,\"error\":\"" + error + L"\"}");

    ULONGLONG totalBytes = 0;
    size_t files = 0, directories = 0, visited = 0;
    std::vector<std::pair<fs::path, ULONGLONG>> largest;
    std::map<std::wstring, ULONGLONG> extensions;
    std::error_code ec;
    fs::recursive_directory_iterator it(root, fs::directory_options::skip_permission_denied, ec), end;
    for (; it != end && visited < kMaxScanEntries; it.increment(ec)) {
        if (ec) { ec.clear(); continue; }
        ++visited;
        const auto status = it->symlink_status(ec);
        if (ec) { ec.clear(); continue; }
        const DWORD attributes = GetFileAttributesW(it->path().c_str());
        if (fs::is_symlink(status) || (attributes != INVALID_FILE_ATTRIBUTES && (attributes & FILE_ATTRIBUTE_REPARSE_POINT))) {
            it.disable_recursion_pending();
            continue;
        }
        if (fs::is_directory(status)) { ++directories; continue; }
        if (!fs::is_regular_file(status)) continue;
        const auto size = it->file_size(ec);
        if (ec) { ec.clear(); continue; }
        ++files;
        totalBytes += static_cast<ULONGLONG>(size);
        std::wstring ext = it->path().extension().wstring();
        if (ext.empty()) ext = L"(без расширения)";
        else ext = Lower(ext);
        extensions[ext] += static_cast<ULONGLONG>(size);
        largest.emplace_back(it->path(), static_cast<ULONGLONG>(size));
    }
    std::sort(largest.begin(), largest.end(), [](const auto& a, const auto& b) { return a.second > b.second; });
    if (largest.size() > kMaxTopFiles) largest.resize(kMaxTopFiles);
    std::vector<std::pair<std::wstring, ULONGLONG>> extList(extensions.begin(), extensions.end());
    std::sort(extList.begin(), extList.end(), [](const auto& a, const auto& b) { return a.second > b.second; });
    if (extList.size() > 12) extList.resize(12);

    std::wostringstream out;
    out << L"{\"complete\":true,\"path\":\"" << JsonEscape(root.wstring())
        << L"\",\"totalBytes\":" << totalBytes << L",\"files\":" << files
        << L",\"directories\":" << directories << L",\"visited\":" << visited
        << L",\"truncated\":" << (visited >= kMaxScanEntries ? L"true" : L"false") << L",\"largest\":[";
    for (size_t i = 0; i < largest.size(); ++i) {
        if (i) out << L",";
        out << L"{\"name\":\"" << JsonEscape(largest[i].first.filename().wstring())
            << L"\",\"path\":\"" << JsonEscape(largest[i].first.wstring())
            << L"\",\"sizeBytes\":" << largest[i].second << L"}";
    }
    out << L"],\"extensions\":[";
    for (size_t i = 0; i < extList.size(); ++i) {
        if (i) out << L",";
        out << L"{\"name\":\"" << JsonEscape(extList[i].first) << L"\",\"sizeBytes\":" << extList[i].second << L"}";
    }
    out << L"]}";
    return ToUtf8(out.str());
}

std::string BuildCleanupPreviewJson() { return ToUtf8(CleanupJson(false)); }
std::string ExecuteSafeCleanupJson() { return ToUtf8(CleanupJson(true)); }

namespace {
    std::wstring ReadRegistryString(HKEY key, const wchar_t* name) {
        DWORD type = 0, bytes = 0;
        if (RegQueryValueExW(key, name, nullptr, &type, nullptr, &bytes) != ERROR_SUCCESS ||
            (type != REG_SZ && type != REG_EXPAND_SZ) || bytes < sizeof(wchar_t) || bytes > 32768) return {};
        std::wstring value(bytes / sizeof(wchar_t), L'\0');
        if (RegQueryValueExW(key, name, nullptr, &type, reinterpret_cast<LPBYTE>(value.data()), &bytes) != ERROR_SUCCESS) return {};
        while (!value.empty() && value.back() == L'\0') value.pop_back();
        if (type == REG_EXPAND_SZ && !value.empty()) {
            const DWORD needed = ExpandEnvironmentStringsW(value.c_str(), nullptr, 0);
            if (needed && needed <= 32768) {
                std::wstring expanded(needed, L'\0');
                if (ExpandEnvironmentStringsW(value.c_str(), expanded.data(), needed)) {
                    while (!expanded.empty() && expanded.back() == L'\0') expanded.pop_back();
                    return expanded;
                }
            }
        }
        return value;
    }

    DWORD ReadRegistryDword(HKEY key, const wchar_t* name) {
        DWORD value = 0, type = 0, bytes = sizeof(value);
        if (RegQueryValueExW(key, name, nullptr, &type, reinterpret_cast<LPBYTE>(&value), &bytes) != ERROR_SUCCESS ||
            type != REG_DWORD || bytes != sizeof(value)) return 0;
        return value;
    }

    struct InstalledApp {
        std::wstring name, version, publisher, installDate;
        ULONGLONG sizeBytes = 0;
    };
}

std::string BuildInstalledAppsJson() {
    const wchar_t* uninstallPath = L"SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall";
    const struct { HKEY root; REGSAM view; } locations[] = {
        { HKEY_LOCAL_MACHINE, KEY_WOW64_64KEY },
        { HKEY_LOCAL_MACHINE, KEY_WOW64_32KEY },
        { HKEY_CURRENT_USER, KEY_WOW64_64KEY },
        { HKEY_CURRENT_USER, KEY_WOW64_32KEY }
    };
    std::vector<InstalledApp> apps;
    std::map<std::wstring, bool> seen;
    bool complete = true;
    for (const auto& location : locations) {
        HKEY uninstallKey = nullptr;
        if (RegOpenKeyExW(location.root, uninstallPath, 0, KEY_READ | location.view, &uninstallKey) != ERROR_SUCCESS) continue;
        for (DWORD index = 0; index < 4096; ++index) {
            wchar_t subkeyName[1024]{};
            DWORD nameLength = static_cast<DWORD>(std::size(subkeyName));
            const LONG enumStatus = RegEnumKeyExW(uninstallKey, index, subkeyName, &nameLength, nullptr, nullptr, nullptr, nullptr);
            if (enumStatus == ERROR_NO_MORE_ITEMS) break;
            if (enumStatus != ERROR_SUCCESS) { complete = false; continue; }
            HKEY appKey = nullptr;
            if (RegOpenKeyExW(uninstallKey, subkeyName, 0, KEY_QUERY_VALUE | location.view, &appKey) != ERROR_SUCCESS) continue;
            InstalledApp app;
            app.name = ReadRegistryString(appKey, L"DisplayName");
            if (!app.name.empty() && ReadRegistryDword(appKey, L"SystemComponent") == 0 &&
                ReadRegistryString(appKey, L"NoDisplay").empty()) {
                app.version = ReadRegistryString(appKey, L"DisplayVersion");
                app.publisher = ReadRegistryString(appKey, L"Publisher");
                app.installDate = ReadRegistryString(appKey, L"InstallDate");
                const DWORD sizeKb = ReadRegistryDword(appKey, L"EstimatedSize");
                app.sizeBytes = static_cast<ULONGLONG>(sizeKb) * 1024ull;
                const std::wstring identity = Lower(app.name + L"|" + app.version + L"|" + app.publisher);
                if (!seen[identity]) {
                    seen[identity] = true;
                    apps.push_back(std::move(app));
                }
            }
            RegCloseKey(appKey);
            if (apps.size() >= 2000) { complete = false; break; }
        }
        RegCloseKey(uninstallKey);
        if (apps.size() >= 2000) break;
    }
    std::sort(apps.begin(), apps.end(), [](const InstalledApp& a, const InstalledApp& b) {
        return Lower(a.name) < Lower(b.name);
    });
    std::wostringstream out;
    out << L"{\"complete\":" << (complete ? L"true" : L"false") << L",\"count\":" << apps.size() << L",\"apps\":[";
    for (size_t i = 0; i < apps.size(); ++i) {
        if (i) out << L",";
        out << L"{\"name\":\"" << JsonEscape(apps[i].name)
            << L"\",\"version\":\"" << JsonEscape(apps[i].version)
            << L"\",\"publisher\":\"" << JsonEscape(apps[i].publisher)
            << L"\",\"installDate\":\"" << JsonEscape(apps[i].installDate)
            << L"\",\"estimatedSizeBytes\":" << apps[i].sizeBytes << L"}";
    }
    out << L"]}";
    return ToUtf8(out.str());
}

} // namespace aureon
