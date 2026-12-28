#define UNICODE
#define _UNICODE

#include "system_info.h"

#include <windows.h>
#include <winternl.h>
#include <algorithm>
#include <cstdint>
#include <sstream>
#include <string>

namespace aureon {
namespace {
    std::string ToUtf8(const std::wstring& value)
    {
        if (value.empty()) return {};
        const int size = WideCharToMultiByte(CP_UTF8, 0, value.data(),
            static_cast<int>(value.size()), nullptr, 0, nullptr, nullptr);
        if (size <= 0) return {};
        std::string result(static_cast<size_t>(size), '\0');
        WideCharToMultiByte(CP_UTF8, 0, value.data(), static_cast<int>(value.size()),
            result.data(), size, nullptr, nullptr);
        return result;
    }

    std::string JsonEscape(const std::string& value)
    {
        std::ostringstream out;
        for (const unsigned char ch : value) {
            switch (ch) {
            case '"': out << "\\\""; break;
            case '\\': out << "\\\\"; break;
            case '\b': out << "\\b"; break;
            case '\f': out << "\\f"; break;
            case '\n': out << "\\n"; break;
            case '\r': out << "\\r"; break;
            case '\t': out << "\\t"; break;
            default:
                if (ch < 0x20) {
                    const char hex[] = "0123456789abcdef";
                    out << "\\u00" << hex[(ch >> 4) & 0x0f] << hex[ch & 0x0f];
                } else out << static_cast<char>(ch);
            }
        }
        return out.str();
    }

    std::wstring ReadCpuName()
    {
        HKEY key{};
        if (RegOpenKeyExW(HKEY_LOCAL_MACHINE,
            L"HARDWARE\\DESCRIPTION\\System\\CentralProcessor\\0",
            0, KEY_QUERY_VALUE | KEY_WOW64_64KEY, &key) != ERROR_SUCCESS) return L"Не определён";
        wchar_t value[512]{};
        DWORD bytes = sizeof(value);
        const auto status = RegQueryValueExW(key, L"ProcessorNameString", nullptr,
            nullptr, reinterpret_cast<LPBYTE>(value), &bytes);
        RegCloseKey(key);
        if (status != ERROR_SUCCESS) return L"Не определён";
        std::wstring result(value);
        while (!result.empty() && (result.front() == L' ' || result.front() == L'\t')) result.erase(result.begin());
        while (!result.empty() && (result.back() == L' ' || result.back() == L'\t')) result.pop_back();
        return result.empty() ? L"Не определён" : result;
    }

    std::wstring ReadWindowsName()
    {
        wchar_t productName[256]{};
        DWORD bytes = sizeof(productName);
        HKEY key{};
        if (RegOpenKeyExW(HKEY_LOCAL_MACHINE,
            L"SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion",
            0, KEY_QUERY_VALUE | KEY_WOW64_64KEY, &key) == ERROR_SUCCESS) {
            RegQueryValueExW(key, L"ProductName", nullptr, nullptr,
                reinterpret_cast<LPBYTE>(productName), &bytes);
            RegCloseKey(key);
        }
        return productName[0] ? productName : L"Windows";
    }

    std::string UnsignedJson(ULONGLONG value)
    {
        return std::to_string(static_cast<unsigned long long>(value));
    }
}

std::string BuildSystemInfoJson()
{
    SYSTEM_INFO system{};
    GetSystemInfo(&system);

    MEMORYSTATUSEX memory{};
    memory.dwLength = sizeof(memory);
    const bool memoryAvailable = GlobalMemoryStatusEx(&memory) == TRUE;

    RTL_OSVERSIONINFOW version{};
    version.dwOSVersionInfoSize = sizeof(version);
    using RtlGetVersionFn = LONG(WINAPI*)(PRTL_OSVERSIONINFOW);
    const auto ntdll = GetModuleHandleW(L"ntdll.dll");
    const auto rtlGetVersion = ntdll
        ? reinterpret_cast<RtlGetVersionFn>(GetProcAddress(ntdll, "RtlGetVersion"))
        : nullptr;
    if (rtlGetVersion) rtlGetVersion(&version);

    std::ostringstream drives;
    drives << "[";
    bool first = true;
    const DWORD mask = GetLogicalDrives();
    for (unsigned index = 0; index < 26; ++index) {
        if ((mask & (1u << index)) == 0) continue;
        wchar_t root[] = L"A:\\";
        root[0] = static_cast<wchar_t>(L'A' + index);
        // Skip removable and network volumes so inventory never waits on disconnected media.
        if (GetDriveTypeW(root) != DRIVE_FIXED) continue;
        ULARGE_INTEGER available{}, total{}, free{};
        if (!GetDiskFreeSpaceExW(root, &available, &total, &free)) continue;
        if (!first) drives << ",";
        first = false;
        const std::wstring label{root[0], L':'};
        drives << "{\"name\":\"" << JsonEscape(ToUtf8(label))
               << "\",\"totalBytes\":" << UnsignedJson(total.QuadPart)
               << ",\"freeBytes\":" << UnsignedJson(free.QuadPart) << "}";
    }
    drives << "]";

    std::wstring osName = ReadWindowsName();
    if (version.dwBuildNumber >= 22000 && osName.rfind(L"Windows 10", 0) == 0) {
        osName.replace(0, 10, L"Windows 11");
    }

    std::ostringstream json;
    json << "{"
         << "\"osName\":\"" << JsonEscape(ToUtf8(osName)) << "\","
         << "\"osVersion\":\"" << version.dwMajorVersion << "." << version.dwMinorVersion << "\","
         << "\"build\":" << version.dwBuildNumber << ","
         << "\"cpu\":\"" << JsonEscape(ToUtf8(ReadCpuName())) << "\","
         << "\"logicalCores\":" << system.dwNumberOfProcessors << ","
         << "\"physicalMemoryBytes\":" << (memoryAvailable ? UnsignedJson(memory.ullTotalPhys) : "null") << ","
         << "\"availableMemoryBytes\":" << (memoryAvailable ? UnsignedJson(memory.ullAvailPhys) : "null") << ","
         << "\"drives\":" << drives.str()
         << "}";
    return json.str();
}

} // namespace aureon
