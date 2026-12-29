#define UNICODE
#define _UNICODE
#define NOMINMAX

#include "app_control.h"

#include <windows.h>
#include <RestartManager.h>
#include <algorithm>
#include <chrono>
#include <cwctype>
#include <cstdint>
#include <cwchar>
#include <filesystem>
#include <iterator>
#include <map>
#include <mutex>
#include <sstream>
#include <string>
#include <vector>

#pragma comment(lib, "Rstrtmgr.lib")

namespace aureon {
namespace {
    using Clock = std::chrono::steady_clock;
    constexpr auto kHungPersistence = std::chrono::seconds(5);
    constexpr DWORD kCloseWaitMs = 1800;
    constexpr UINT kMaxResourceProcesses = 512;

    struct HungWindow {
        HWND hwnd = nullptr;
        DWORD pid = 0;
        std::wstring title;
        std::wstring path;
        ULONGLONG creation = 0;
        Clock::time_point firstSeen;
        bool protectedProcess = false;
    };

    std::mutex g_hungMutex;
    std::map<HWND, Clock::time_point> g_hungSince;

    std::wstring JsonEscape(const std::wstring& value) {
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

    std::string ToUtf8(const std::wstring& value) {
        if (value.empty()) return {};
        const int count = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS,
            value.data(), static_cast<int>(value.size()), nullptr, 0, nullptr, nullptr);
        if (count <= 0) return {};
        std::string out(static_cast<size_t>(count), '\0');
        WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), out.data(), count, nullptr, nullptr);
        return out;
    }

    std::wstring FileTimeDecimal(const FILETIME& time) {
        ULARGE_INTEGER value{};
        value.LowPart = time.dwLowDateTime;
        value.HighPart = time.dwHighDateTime;
        return std::to_wstring(value.QuadPart);
    }

    bool ReadProcessIdentity(DWORD pid, ULONGLONG& creation, std::wstring& path) {
        HANDLE process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE, pid);
        if (!process) return false;
        FILETIME created{}, exited{}, kernel{}, user{};
        const bool timeOk = GetProcessTimes(process, &created, &exited, &kernel, &user) != FALSE;
        creation = 0;
        if (timeOk) {
            ULARGE_INTEGER value{};
            value.LowPart = created.dwLowDateTime;
            value.HighPart = created.dwHighDateTime;
            creation = value.QuadPart;
        }
        std::vector<wchar_t> buffer(32768);
        DWORD length = static_cast<DWORD>(buffer.size());
        const bool pathOk = QueryFullProcessImageNameW(process, 0, buffer.data(), &length) != FALSE;
        if (pathOk) path.assign(buffer.data(), length);
        CloseHandle(process);
        return timeOk && pathOk && creation != 0;
    }

    std::wstring BaseName(const std::wstring& path) {
        const auto pos = path.find_last_of(L"\\/");
        return pos == std::wstring::npos ? path : path.substr(pos + 1);
    }

    bool IsDeniedName(const std::wstring& imagePath) {
        static const std::vector<std::wstring> denied = {
            L"system", L"registry", L"smss.exe", L"csrss.exe", L"wininit.exe",
            L"winlogon.exe", L"services.exe", L"lsass.exe", L"svchost.exe",
            L"fontdrvhost.exe", L"dwm.exe", L"memory compression",
            L"secure system", L"idle", L"MsMpEng.exe", L"NisSrv.exe",
            L"SecurityHealthService.exe", L"explorer.exe"
        };
        const auto name = BaseName(imagePath);
        return std::any_of(denied.begin(), denied.end(), [&](const std::wstring& item) {
            return _wcsicmp(name.c_str(), item.c_str()) == 0;
        });
    }

    bool IsCritical(DWORD pid) {
        HANDLE process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE, pid);
        if (!process) return false;
        using IsCriticalFn = BOOL(WINAPI*)(HANDLE, PBOOL);
        auto fn = reinterpret_cast<IsCriticalFn>(
            GetProcAddress(GetModuleHandleW(L"kernel32.dll"), "IsProcessCritical"));
        BOOL critical = FALSE;
        const bool result = fn && fn(process, &critical) && critical;
        CloseHandle(process);
        return result;
    }

    bool IsProtected(DWORD pid, const std::wstring& path) {
        return pid <= 4 || pid == GetCurrentProcessId() || IsDeniedName(path) || IsCritical(pid);
    }

    struct EnumContext {
        std::vector<HungWindow> windows;
        std::map<HWND, Clock::time_point> seen;
    };

    BOOL CALLBACK EnumerateHungWindow(HWND hwnd, LPARAM parameter) {
        auto* context = reinterpret_cast<EnumContext*>(parameter);
        if (!context || !IsWindowVisible(hwnd)) return TRUE;
        DWORD pid = 0;
        GetWindowThreadProcessId(hwnd, &pid);
        if (pid == 0 || pid == GetCurrentProcessId()) return TRUE;

        wchar_t title[1024]{};
        const int titleLength = GetWindowTextW(hwnd, title, static_cast<int>(std::size(title)));
        if (titleLength <= 0 || !IsHungAppWindow(hwnd)) return TRUE;

        const auto now = Clock::now();
        context->seen.emplace(hwnd, now);
        ULONGLONG creation = 0;
        std::wstring path;
        const bool identityAvailable = ReadProcessIdentity(pid, creation, path);
        HungWindow item;
        item.hwnd = hwnd;
        item.pid = pid;
        item.title.assign(title, static_cast<size_t>(titleLength));
        item.path = path;
        item.creation = creation;
        item.firstSeen = now;
        item.protectedProcess = !identityAvailable || IsProtected(pid, path);
        context->windows.push_back(std::move(item));
        return TRUE;
    }

    std::wstring StatusJson(const std::wstring& status) {
        return L"{\"status\":\"" + JsonEscape(status) + L"\"}";
    }

    bool ValidateProcess(DWORD pid, ULONGLONG expectedCreation, std::wstring& path, HANDLE& process) {
        if (pid <= 4 || pid == GetCurrentProcessId() || expectedCreation == 0) return false;
        process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION | SYNCHRONIZE, FALSE, pid);
        if (!process) return false;
        FILETIME created{}, exited{}, kernel{}, user{};
        if (!GetProcessTimes(process, &created, &exited, &kernel, &user)) {
            CloseHandle(process); process = nullptr; return false;
        }
        ULARGE_INTEGER actual{};
        actual.LowPart = created.dwLowDateTime;
        actual.HighPart = created.dwHighDateTime;
        if (actual.QuadPart != expectedCreation) {
            CloseHandle(process); process = nullptr; return false;
        }
        std::vector<wchar_t> buffer(32768);
        DWORD length = static_cast<DWORD>(buffer.size());
        if (!QueryFullProcessImageNameW(process, 0, buffer.data(), &length)) {
            CloseHandle(process); process = nullptr; return false;
        }
        path.assign(buffer.data(), length);
        if (IsDeniedName(path) || IsCritical(pid)) {
            CloseHandle(process); process = nullptr; return false;
        }
        return true;
    }
}

std::string BuildHungWindowsJson() {
    EnumContext context;
    EnumWindows(EnumerateHungWindow, reinterpret_cast<LPARAM>(&context));

    const auto now = Clock::now();
    std::map<HWND, Clock::time_point> firstSeenMap;
    {
        std::lock_guard<std::mutex> lock(g_hungMutex);
        for (const auto& pair : context.seen) {
            auto found = g_hungSince.find(pair.first);
            firstSeenMap.emplace(pair.first, found == g_hungSince.end() ? now : found->second);
        }
        g_hungSince = firstSeenMap;
    }

    std::wstringstream json;
    json << L"{\"windows\":[";
    bool first = true;
    for (const auto& item : context.windows) {
        const auto firstSeen = firstSeenMap.find(item.hwnd);
        const auto started = firstSeen == firstSeenMap.end() ? now : firstSeen->second;
        const auto seconds = std::chrono::duration_cast<std::chrono::seconds>(now - started).count();
        if (seconds < kHungPersistence.count()) continue;
        if (!first) json << L',';
        first = false;
        json << L"{\"hwnd\":\"" << reinterpret_cast<std::uintptr_t>(item.hwnd)
            << L"\",\"pid\":" << item.pid
            << L",\"title\":\"" << JsonEscape(item.title)
            << L"\",\"path\":\"" << JsonEscape(item.path)
            << L"\",\"creationTime\":\"" << item.creation
            << L"\",\"secondsHung\":" << seconds
            << L",\"protected\":" << (item.protectedProcess ? L"true" : L"false")
            << L",\"canClose\":" << ((!item.protectedProcess && item.creation != 0) ? L"true" : L"false")
            << L'}';
    }
    json << L"],\"thresholdSeconds\":" << kHungPersistence.count() << L",\"complete\":true}";
    return ToUtf8(json.str());
}

std::string FindResourceUsersJson(const std::wstring& resourcePath) {
    if (resourcePath.empty() || resourcePath.size() > 32760 || resourcePath.find(L'\0') != std::wstring::npos)
        return ToUtf8(L"{\"complete\":false,\"error\":\"invalid_path\",\"users\":[]}");
    std::filesystem::path input(resourcePath);
    if (!input.is_absolute())
        return ToUtf8(L"{\"complete\":false,\"error\":\"absolute_path_required\",\"users\":[]}");
    DWORD attributes = GetFileAttributesW(input.c_str());
    if (attributes == INVALID_FILE_ATTRIBUTES)
        return ToUtf8(L"{\"complete\":false,\"error\":\"path_not_found\",\"users\":[]}");
    if ((attributes & FILE_ATTRIBUTE_DIRECTORY) != 0)
        return ToUtf8(L"{\"complete\":false,\"error\":\"directory_not_supported\",\"users\":[]}");
    const std::wstring normalized = input.lexically_normal().wstring();

    DWORD session = 0;
    WCHAR sessionKey[CCH_RM_SESSION_KEY + 1]{};
    DWORD result = RmStartSession(&session, 0, sessionKey);
    if (result != ERROR_SUCCESS)
        return ToUtf8(L"{\"complete\":false,\"error\":\"restart_manager_unavailable\",\"users\":[]}");

    LPCWSTR files[] = { normalized.c_str() };
    result = RmRegisterResources(session, 1, files, 0, nullptr, 0, nullptr);
    if (result != ERROR_SUCCESS) {
        RmEndSession(session);
        return ToUtf8(L"{\"complete\":false,\"error\":\"resource_registration_failed\",\"users\":[]}");
    }

    UINT needed = 0, count = 0;
    DWORD rebootReasons = RmRebootReasonNone;
    result = RmGetList(session, &needed, &count, nullptr, &rebootReasons);
    if (result == ERROR_SUCCESS && needed == 0) {
        RmEndSession(session);
        return ToUtf8(L"{\"complete\":true,\"resource\":\"" + JsonEscape(normalized) + L"\",\"users\":[],\"note\":\"Restart Manager не обнаружил зарегистрированных пользователей ресурса. Это не доказывает отсутствие всех открытых дескрипторов.\"}");
    }
    if (result != ERROR_MORE_DATA || needed == 0 || needed > kMaxResourceProcesses) {
        RmEndSession(session);
        return ToUtf8(L"{\"complete\":false,\"error\":\"restart_manager_list_failed\",\"users\":[]}");
    }

    std::vector<RM_PROCESS_INFO> processes(needed);
    count = needed;
    result = RmGetList(session, &needed, &count, processes.data(), &rebootReasons);
    RmEndSession(session);
    if (result != ERROR_SUCCESS)
        return ToUtf8(L"{\"complete\":false,\"error\":\"restart_manager_list_failed\",\"users\":[]}");

    std::wstringstream json;
    json << L"{\"complete\":true,\"resource\":\"" << JsonEscape(normalized) << L"\",\"users\":[";
    bool first = true;
    for (UINT i = 0; i < count; ++i) {
        const DWORD pid = processes[i].Process.dwProcessId;
        ULONGLONG creation = 0;
        std::wstring path;
        const bool identityAvailable = ReadProcessIdentity(pid, creation, path);
        const bool protectedProcess = !identityAvailable || IsProtected(pid, path);
        if (!first) json << L',';
        first = false;
        json << L"{\"pid\":" << pid
            << L",\"appName\":\"" << JsonEscape(processes[i].strAppName)
            << L"\",\"serviceName\":\"" << JsonEscape(processes[i].strServiceShortName)
            << L"\",\"path\":\"" << JsonEscape(path)
            << L"\",\"creationTime\":\"" << creation
            << L"\",\"sessionId\":" << processes[i].Process.dwProcessId
            << L",\"identityAvailable\":" << (identityAvailable ? L"true" : L"false")
            << L",\"protected\":" << (protectedProcess ? L"true" : L"false")
            << L",\"canClose\":" << ((!protectedProcess && identityAvailable) ? L"true" : L"false")
            << L'}';
    }
    json << L"],\"count\":" << count
        << L",\"note\":\"Restart Manager показывает только зарегистрированные приложения и службы; результат не является полным списком открытых дескрипторов.\"}";
    return ToUtf8(json.str());
}

std::string RequestProcessClose(unsigned long pidValue, unsigned long long expectedCreationTime) {
    const DWORD pid = static_cast<DWORD>(pidValue);
    std::wstring path;
    HANDLE process = nullptr;
    if (!ValidateProcess(pid, expectedCreationTime, path, process))
        return ToUtf8(StatusJson(L"identity_unavailable_or_protected"));
    if (WaitForSingleObject(process, 0) == WAIT_OBJECT_0) {
        CloseHandle(process);
        return ToUtf8(StatusJson(L"already_exited"));
    }

    struct WindowContext { DWORD pid; unsigned int sent = 0; } context{ pid, 0 };
    EnumWindows([](HWND hwnd, LPARAM parameter) -> BOOL {
        auto* context = reinterpret_cast<WindowContext*>(parameter);
        DWORD windowPid = 0;
        GetWindowThreadProcessId(hwnd, &windowPid);
        if (windowPid == context->pid && IsWindow(hwnd)) {
            if (PostMessageW(hwnd, WM_CLOSE, 0, 0)) ++context->sent;
        }
        return TRUE;
    }, reinterpret_cast<LPARAM>(&context));

    const DWORD wait = WaitForSingleObject(process, kCloseWaitMs);
    CloseHandle(process);
    if (wait == WAIT_OBJECT_0) return ToUtf8(StatusJson(L"graceful_closed"));
    if (context.sent == 0) return ToUtf8(StatusJson(L"no_window_to_close"));
    return ToUtf8(StatusJson(L"close_requested"));
}

} // namespace aureon
