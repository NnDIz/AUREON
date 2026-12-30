#define UNICODE
#define _UNICODE
#define NOMINMAX

#include "maintenance_manager.h"

#include <winsock2.h>
#include <ws2tcpip.h>
#include <windows.h>
#include <iphlpapi.h>
#include <icmpapi.h>
#include <bcrypt.h>
#include <shellapi.h>
#include <shlobj.h>
#include <KnownFolders.h>
#include <algorithm>
#include <array>
#include <unordered_map>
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


namespace {
    std::wstring SocketAddressText(const SOCKADDR* address) {
        if (!address) return {};
        wchar_t buffer[128]{};
        if (!InetNtopW(address->sa_family,
            address->sa_family == AF_INET
                ? reinterpret_cast<void*>(const_cast<IN_ADDR*>(&reinterpret_cast<const SOCKADDR_IN*>(address)->sin_addr))
                : reinterpret_cast<void*>(const_cast<IN6_ADDR*>(&reinterpret_cast<const SOCKADDR_IN6*>(address)->sin6_addr)),
            buffer, static_cast<DWORD>(std::size(buffer)))) return {};
        return buffer;
    }

    bool Sha256File(const fs::path& path, std::wstring& digest) {
        digest.clear();
        BCRYPT_ALG_HANDLE algorithm = nullptr;
        BCRYPT_HASH_HANDLE hash = nullptr;
        std::vector<UCHAR> hashObject;
        std::vector<UCHAR> hashBytes;
        HANDLE file = INVALID_HANDLE_VALUE;
        bool ok = false;
        if (BCryptOpenAlgorithmProvider(&algorithm, BCRYPT_SHA256_ALGORITHM, nullptr, 0) < 0) return false;
        DWORD objectLength = 0, hashLength = 0, returned = 0;
        if (BCryptGetProperty(algorithm, BCRYPT_OBJECT_LENGTH, reinterpret_cast<PUCHAR>(&objectLength), sizeof(objectLength), &returned, 0) < 0 ||
            BCryptGetProperty(algorithm, BCRYPT_HASH_LENGTH, reinterpret_cast<PUCHAR>(&hashLength), sizeof(hashLength), &returned, 0) < 0) goto cleanup;
        hashObject.resize(objectLength);
        hashBytes.resize(hashLength);
        if (BCryptCreateHash(algorithm, &hash, hashObject.data(), objectLength, nullptr, 0, 0) < 0) goto cleanup;
        file = CreateFileW(path.c_str(), GENERIC_READ, FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE,
            nullptr, OPEN_EXISTING, FILE_FLAG_SEQUENTIAL_SCAN, nullptr);
        if (file == INVALID_HANDLE_VALUE) goto cleanup;
        {
            std::array<UCHAR, 1024 * 1024> buffer{};
            DWORD read = 0;
            for (;;) {
                if (!ReadFile(file, buffer.data(), static_cast<DWORD>(buffer.size()), &read, nullptr)) goto cleanup;
                if (read == 0) break;
                if (BCryptHashData(hash, buffer.data(), read, 0) < 0) goto cleanup;
            }
        }
        if (BCryptFinishHash(hash, hashBytes.data(), hashLength, 0) < 0) goto cleanup;
        {
            static constexpr wchar_t hex[] = L"0123456789abcdef";
            digest.reserve(hashBytes.size() * 2);
            for (UCHAR byte : hashBytes) { digest += hex[byte >> 4]; digest += hex[byte & 15]; }
        }
        ok = true;
    cleanup:
        if (file != INVALID_HANDLE_VALUE) CloseHandle(file);
        if (hash) BCryptDestroyHash(hash);
        if (algorithm) BCryptCloseAlgorithmProvider(algorithm, 0);
        return ok;
    }
}

std::string BuildNetworkDiagnosticsJson() {
    ULONG bytes = 0;
    ULONG status = GetAdaptersAddresses(AF_UNSPEC, GAA_FLAG_INCLUDE_PREFIX | GAA_FLAG_SKIP_ANYCAST | GAA_FLAG_SKIP_MULTICAST,
        nullptr, nullptr, &bytes);
    if (status != ERROR_BUFFER_OVERFLOW || bytes == 0 || bytes > 4 * 1024 * 1024)
        return ToUtf8(L"{\"complete\":false,\"error\":\"adapter_query_failed\"}");
    std::vector<BYTE> storage(bytes);
    auto* first = reinterpret_cast<IP_ADAPTER_ADDRESSES*>(storage.data());
    status = GetAdaptersAddresses(AF_UNSPEC, GAA_FLAG_INCLUDE_PREFIX | GAA_FLAG_SKIP_ANYCAST | GAA_FLAG_SKIP_MULTICAST,
        nullptr, first, &bytes);
    if (status != NO_ERROR) return ToUtf8(L"{\"complete\":false,\"error\":\"adapter_query_failed\"}");

    std::wostringstream out;
    out << L"{\"complete\":true,\"adapters\":[";
    bool firstAdapter = true;
    size_t adapterCount = 0;
    for (auto* adapter = first; adapter && adapterCount < 64; adapter = adapter->Next, ++adapterCount) {
        if (!firstAdapter) out << L",";
        firstAdapter = false;
        out << L"{\"name\":\"" << JsonEscape(adapter->FriendlyName ? adapter->FriendlyName : L"")
            << L"\",\"description\":\"" << JsonEscape(adapter->Description ? adapter->Description : L"")
            << L"\",\"status\":\"" << (adapter->OperStatus == IfOperStatusUp ? L"up" :
                (adapter->OperStatus == IfOperStatusDown ? L"down" : L"other"))
            << L"\",\"type\":" << adapter->IfType << L",\"ipv4\":[";
        bool firstAddress = true;
        for (auto* address = adapter->FirstUnicastAddress; address; address = address->Next) {
            if (!address->Address.lpSockaddr || address->Address.lpSockaddr->sa_family != AF_INET) continue;
            const auto value = SocketAddressText(address->Address.lpSockaddr);
            if (value.empty()) continue;
            if (!firstAddress) out << L",";
            firstAddress = false;
            out << L"\"" << JsonEscape(value) << L"\"";
        }
        out << L"],\"gateways\":[";
        firstAddress = true;
        for (auto* address = adapter->FirstGatewayAddress; address; address = address->Next) {
            const auto value = SocketAddressText(address->Address.lpSockaddr);
            if (value.empty()) continue;
            if (!firstAddress) out << L",";
            firstAddress = false;
            out << L"\"" << JsonEscape(value) << L"\"";
        }
        out << L"],\"dns\":[";
        firstAddress = true;
        for (auto* address = adapter->FirstDnsServerAddress; address; address = address->Next) {
            const auto value = SocketAddressText(address->Address.lpSockaddr);
            if (value.empty()) continue;
            if (!firstAddress) out << L",";
            firstAddress = false;
            out << L"\"" << JsonEscape(value) << L"\"";
        }
        out << L"]}";
    }
    out << L"],\"adapterCount\":" << adapterCount << L"}";
    return ToUtf8(out.str());
}


std::string BuildNetworkProbeJson(const std::wstring& requestedHost) {
    if (requestedHost.empty() || requestedHost.size() > 253 ||
        std::any_of(requestedHost.begin(), requestedHost.end(), [](wchar_t ch) {
            return !((ch >= L'a' && ch <= L'z') || (ch >= L'A' && ch <= L'Z') ||
                (ch >= L'0' && ch <= L'9') || ch == L'.' || ch == L'-');
        })) return ToUtf8(L"{\"complete\":false,\"error\":\"invalid_host\"}");

    WSADATA wsa{};
    if (WSAStartup(MAKEWORD(2, 2), &wsa) != 0)
        return ToUtf8(L"{\"complete\":false,\"error\":\"winsock_unavailable\"}");
    ADDRINFOW hints{};
    hints.ai_family = AF_INET;
    hints.ai_socktype = SOCK_STREAM;
    ADDRINFOW* addresses = nullptr;
    const int resolveStatus = GetAddrInfoW(requestedHost.c_str(), nullptr, &hints, &addresses);
    if (resolveStatus != 0 || !addresses) {
        WSACleanup();
        std::wostringstream failed;
        failed << L"{\"complete\":false,\"error\":\"dns_resolution_failed\",\"dnsCode\":" << resolveStatus << L"}";
        return ToUtf8(failed.str());
    }
    const auto* ipv4 = reinterpret_cast<const SOCKADDR_IN*>(addresses->ai_addr);
    wchar_t addressText[INET_ADDRSTRLEN]{};
    InetNtopW(AF_INET, const_cast<IN_ADDR*>(&ipv4->sin_addr), addressText, static_cast<DWORD>(std::size(addressText)));
    const ULONG destination = ipv4->sin_addr.S_un.S_addr;
    HANDLE icmp = IcmpCreateFile();
    const bool icmpAvailable = icmp != INVALID_HANDLE_VALUE;
    unsigned received = 0;
    unsigned long long totalRtt = 0;
    DWORD lastError = ERROR_SUCCESS;
    if (icmpAvailable) {
        std::array<unsigned char, 32> payload{};
        for (unsigned attempt = 0; attempt < 4; ++attempt) {
            constexpr size_t replyBytes = sizeof(ICMP_ECHO_REPLY) + 32 + 8;
            std::array<ULONG, (replyBytes + sizeof(ULONG) - 1) / sizeof(ULONG)> replyBuffer{};
            const DWORD replies = IcmpSendEcho(icmp, destination, payload.data(),
                static_cast<WORD>(payload.size()), nullptr, replyBuffer.data(),
                static_cast<DWORD>(replyBytes), 1200);
            if (replies > 0) {
                const auto* reply = reinterpret_cast<const ICMP_ECHO_REPLY*>(replyBuffer.data());
                if (reply->Status == IP_SUCCESS) { ++received; totalRtt += reply->RoundTripTime; }
                else lastError = reply->Status;
            } else lastError = GetLastError();
        }
        IcmpCloseHandle(icmp);
    } else lastError = GetLastError();
    FreeAddrInfoW(addresses);
    WSACleanup();
    constexpr unsigned sent = 4;
    const unsigned loss = ((sent - received) * 100) / sent;
    std::wostringstream out;
    out << L"{\"complete\":true,\"host\":\"" << JsonEscape(requestedHost)
        << L"\",\"address\":\"" << JsonEscape(addressText)
        << L"\",\"dnsResolved\":true,\"icmpAvailable\":" << (icmpAvailable ? L"true" : L"false")
        << L",\"sent\":" << sent << L",\"received\":" << received
        << L",\"lossPercent\":" << loss
        << L",\"averageRttMs\":" << (received ? totalRtt / received : 0)
        << L",\"reachable\":" << (received ? L"true" : L"false")
        << L",\"icmpError\":" << lastError << L"}";
    return ToUtf8(out.str());
}

std::string BuildHardwareSnapshotJson() {
    FILETIME idle1{}, kernel1{}, user1{}, idle2{}, kernel2{}, user2{};
    GetSystemTimes(&idle1, &kernel1, &user1);
    Sleep(300);
    GetSystemTimes(&idle2, &kernel2, &user2);
    auto ticks = [](const FILETIME& value) {
        ULARGE_INTEGER result{}; result.LowPart = value.dwLowDateTime; result.HighPart = value.dwHighDateTime;
        return result.QuadPart;
    };
    const ULONGLONG idle = ticks(idle2) - ticks(idle1);
    const ULONGLONG total = (ticks(kernel2) - ticks(kernel1)) + (ticks(user2) - ticks(user1));
    const unsigned cpuPercent = total > 0 && total >= idle
        ? static_cast<unsigned>(std::min<ULONGLONG>(100, ((total - idle) * 100) / total)) : 0;

    MEMORYSTATUSEX memory{}; memory.dwLength = sizeof(memory);
    const bool memoryOk = GlobalMemoryStatusEx(&memory) == TRUE;
    std::wostringstream out;
    out << L"{\"complete\":true,\"cpuPercent\":" << cpuPercent
        << L",\"memoryAvailable\":" << (memoryOk ? L"true" : L"false")
        << L",\"memoryTotalBytes\":" << (memoryOk ? memory.ullTotalPhys : 0)
        << L",\"memoryAvailableBytes\":" << (memoryOk ? memory.ullAvailPhys : 0)
        << L",\"memoryUsedPercent\":" << (memoryOk && memory.ullTotalPhys
            ? (100 - (memory.ullAvailPhys * 100 / memory.ullTotalPhys)) : 0)
        << L",\"temperatureAvailable\":false,\"temperatureNote\":\"Windows не предоставила универсальный доступный датчик температуры.\""
        << L",\"volumes\":[";
    bool firstVolume = true;
    const DWORD drives = GetLogicalDrives();
    for (wchar_t letter = L'A'; letter <= L'Z'; ++letter) {
        if (!(drives & (1u << (letter - L'A')))) continue;
        wchar_t root[] = { letter, L':', L'\\', L'\0' };
        if (GetDriveTypeW(root) != DRIVE_FIXED) continue;
        ULARGE_INTEGER available{}, totalBytes{}, freeBytes{};
        if (!GetDiskFreeSpaceExW(root, &available, &totalBytes, &freeBytes)) continue;
        if (!firstVolume) out << L",";
        firstVolume = false;
        out << L"{\"drive\":\"" << letter << L":\",\"totalBytes\":" << totalBytes.QuadPart
            << L",\"freeBytes\":" << freeBytes.QuadPart
            << L",\"usedPercent\":" << (totalBytes.QuadPart
                ? ((totalBytes.QuadPart - freeBytes.QuadPart) * 100 / totalBytes.QuadPart) : 0) << L"}";
    }
    out << L"]}";
    return ToUtf8(out.str());
}

std::string BuildDuplicateFinderJson(const std::wstring& requestedPath) {
    if (requestedPath.empty() || requestedPath.size() > 32760)
        return ToUtf8(L"{\"complete\":false,\"error\":\"invalid_path\"}");
    fs::path root(requestedPath);
    if (!root.is_absolute()) return ToUtf8(L"{\"complete\":false,\"error\":\"absolute_path_required\"}");
    std::error_code ec;
    root = fs::weakly_canonical(root, ec);
    if (ec || !fs::is_directory(root, ec) || ec)
        return ToUtf8(L"{\"complete\":false,\"error\":\"directory_unavailable\"}");

    constexpr size_t maxEntries = 30000;
    constexpr ULONGLONG maxHashFileBytes = 1024ull * 1024ull * 1024ull;
    constexpr ULONGLONG maxHashTotalBytes = 4ull * 1024ull * 1024ull * 1024ull;
    std::map<ULONGLONG, std::vector<fs::path>> bySize;
    size_t visited = 0, files = 0, candidates = 0, hashed = 0, inaccessible = 0;
    ULONGLONG hashedBytes = 0;
    bool hashBudgetReached = false;
    fs::recursive_directory_iterator it(root, fs::directory_options::skip_permission_denied, ec), end;
    for (; it != end && visited < maxEntries; it.increment(ec)) {
        if (ec) { ec.clear(); continue; }
        ++visited;
        const auto status = it->symlink_status(ec);
        if (ec) { ec.clear(); ++inaccessible; continue; }
        const DWORD attributes = GetFileAttributesW(it->path().c_str());
        if (fs::is_symlink(status) || (attributes != INVALID_FILE_ATTRIBUTES && (attributes & FILE_ATTRIBUTE_REPARSE_POINT))) {
            it.disable_recursion_pending();
            continue;
        }
        if (!fs::is_regular_file(status)) continue;
        const auto size = it->file_size(ec);
        if (ec) { ec.clear(); ++inaccessible; continue; }
        ++files;
        if (size == 0 || size > maxHashFileBytes) continue;
        bySize[static_cast<ULONGLONG>(size)].push_back(it->path());
    }

    std::map<std::wstring, std::vector<fs::path>> byHash;
    for (const auto& entry : bySize) {
        if (hashBudgetReached) break;
        if (entry.second.size() < 2) continue;
        for (const auto& path : entry.second) {
            if (entry.first > maxHashTotalBytes - hashedBytes) { hashBudgetReached = true; break; }
            ++candidates;
            std::wstring hash;
            if (Sha256File(path, hash)) { byHash[hash].push_back(path); ++hashed; hashedBytes += entry.first; }
            else ++inaccessible;
        }
    }
    std::wostringstream out;
    out << L"{\"complete\":true,\"path\":\"" << JsonEscape(root.wstring())
        << L"\",\"visited\":" << visited << L",\"files\":" << files
        << L",\"candidateFiles\":" << candidates << L",\"hashedFiles\":" << hashed
        << L",\"inaccessibleFiles\":" << inaccessible
        << L",\"truncated\":" << (visited >= maxEntries ? L"true" : L"false")
        << L",\"maxFileBytes\":" << maxHashFileBytes << L",\"maxTotalHashBytes\":" << maxHashTotalBytes
        << L",\"hashedBytes\":" << hashedBytes << L",\"hashBudgetReached\":" << (hashBudgetReached ? L"true" : L"false") << L",\"groups\":[";
    bool firstGroup = true;
    size_t groupCount = 0;
    ULONGLONG reclaimableBytes = 0;
    for (const auto& group : byHash) {
        if (group.second.size() < 2) continue;
        if (groupCount >= 100) break;
        if (!firstGroup) out << L",";
        firstGroup = false;
        ++groupCount;
        std::error_code sizeError;
        const auto size = fs::file_size(group.second.front(), sizeError);
        if (!sizeError) reclaimableBytes += static_cast<ULONGLONG>(size) * (group.second.size() - 1);
        out << L"{\"sha256\":\"" << group.first << L"\",\"sizeBytes\":" << (sizeError ? 0 : size)
            << L",\"copies\":" << group.second.size() << L",\"files\":[";
        for (size_t i = 0; i < group.second.size(); ++i) {
            if (i) out << L",";
            out << L"\"" << JsonEscape(group.second[i].wstring()) << L"\"";
        }
        out << L"]}";
    }
    out << L"],\"groupCount\":" << groupCount << L",\"reclaimableBytes\":" << reclaimableBytes << L"}";
    return ToUtf8(out.str());
}


} // namespace aureon
