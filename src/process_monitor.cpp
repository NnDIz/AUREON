#define UNICODE
#define _UNICODE
#define NOMINMAX

#include "process_monitor.h"

#include <windows.h>
#include <tlhelp32.h>
#include <psapi.h>
#include <algorithm>
#include <chrono>
#include <cstdint>
#include <map>
#include <mutex>
#include <sstream>
#include <string>
#include <cwchar>

namespace aureon {
namespace {
    struct Sample {
        ULONGLONG creation = 0;
        ULONGLONG kernel = 0;
        ULONGLONG user = 0;
        std::chrono::steady_clock::time_point at;
    };
    std::map<DWORD, Sample> g_samples;
    std::mutex g_samplesMutex;

    ULONGLONG ToUll(const FILETIME& value) {
        ULARGE_INTEGER result{};
        result.LowPart = value.dwLowDateTime;
        result.HighPart = value.dwHighDateTime;
        return result.QuadPart;
    }

    std::string Escape(const std::string& value) {
        std::ostringstream out;
        for (const unsigned char ch : value) {
            switch (ch) {
            case '"': out << "\\\""; break;
            case '\\': out << "\\\\"; break;
            case '\n': out << "\\n"; break;
            case '\r': out << "\\r"; break;
            case '\t': out << "\\t"; break;
            default:
                if (ch < 0x20) {
                    const char hex[] = "0123456789abcdef";
                    out << "\\u00" << hex[(ch >> 4) & 15] << hex[ch & 15];
                } else out << static_cast<char>(ch);
            }
        }
        return out.str();
    }

    std::string Utf8(const std::wstring& value) {
        if (value.empty()) return {};
        const int size = WideCharToMultiByte(CP_UTF8, 0, value.data(),
            static_cast<int>(value.size()), nullptr, 0, nullptr, nullptr);
        if (size <= 0) return {};
        std::string result(static_cast<size_t>(size), '\0');
        WideCharToMultiByte(CP_UTF8, 0, value.data(), static_cast<int>(value.size()),
            result.data(), size, nullptr, nullptr);
        return result;
    }

    bool IsProtectedName(const std::wstring& name) {
        static const wchar_t* const protectedNames[] = {
            L"System", L"Registry", L"smss.exe", L"csrss.exe", L"wininit.exe",
            L"winlogon.exe", L"services.exe", L"lsass.exe", L"svchost.exe",
            L"fontdrvhost.exe", L"dwm.exe", L"Memory Compression", L"Secure System",
            L"Idle", L"MsMpEng.exe", L"NisSrv.exe", L"SecurityHealthService.exe",
            L"explorer.exe"
        };
        for (const auto* item : protectedNames) if (_wcsicmp(name.c_str(), item) == 0) return true;
        return false;
    }

    std::string NumberOrNull(bool valid, double value) {
        if (!valid) return "null";
        std::ostringstream out;
        out.precision(1);
        out << std::fixed << std::max(0.0, std::min(100.0, value));
        return out.str();
    }
}

std::string BuildProcessListJson() {
    SYSTEM_INFO system{};
    GetSystemInfo(&system);
    const double logicalCount = std::max<DWORD>(1, system.dwNumberOfProcessors);
    const auto now = std::chrono::steady_clock::now();
    std::map<DWORD, Sample> nextSamples;
    std::ostringstream json;
    json << "{\"logicalProcessors\":" << static_cast<DWORD>(logicalCount) << ",\"processes\":[";
    bool first = true;

    HANDLE snapshot = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
    if (snapshot == INVALID_HANDLE_VALUE) return "{\"logicalProcessors\":1,\"processes\":[],\"error\":\"snapshot_failed\"}";

    PROCESSENTRY32W entry{};
    entry.dwSize = sizeof(entry);
    if (Process32FirstW(snapshot, &entry)) {
        do {
            const DWORD pid = entry.th32ProcessID;
            const std::wstring name(entry.szExeFile);
            if (pid == 0) continue;

            HANDLE process = OpenProcess(PROCESS_QUERY_INFORMATION | PROCESS_VM_READ, FALSE, pid);
            if (!process) process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE, pid);

            bool memoryValid = false;
            SIZE_T workingSet = 0;
            bool cpuValid = false;
            double cpuPercent = 0.0;
            ULONGLONG creation = 0, kernel = 0, user = 0;
            if (process) {
                PROCESS_MEMORY_COUNTERS_EX memory{};
                memory.cb = sizeof(memory);
                if (GetProcessMemoryInfo(process, reinterpret_cast<PROCESS_MEMORY_COUNTERS*>(&memory), sizeof(memory))) {
                    workingSet = memory.WorkingSetSize;
                    memoryValid = true;
                }
                FILETIME created{}, exited{}, kernelTime{}, userTime{};
                if (GetProcessTimes(process, &created, &exited, &kernelTime, &userTime)) {
                    creation = ToUll(created);
                    kernel = ToUll(kernelTime);
                    user = ToUll(userTime);
                    std::lock_guard<std::mutex> lock(g_samplesMutex);
                    const auto previous = g_samples.find(pid);
                    if (previous != g_samples.end() && previous->second.creation == creation) {
                        const double elapsed = std::chrono::duration<double>(now - previous->second.at).count();
                        const ULONGLONG delta = (kernel - previous->second.kernel) + (user - previous->second.user);
                        if (elapsed > 0.15 && delta <= 10000000000ULL) {
                            cpuPercent = (static_cast<double>(delta) / 10000000.0) / elapsed / logicalCount * 100.0;
                            cpuValid = true;
                        }
                    }
                    nextSamples[pid] = Sample{creation, kernel, user, now};
                }
                CloseHandle(process);
            }

            if (!first) json << ",";
            first = false;
            json << "{\"name\":\"" << Escape(Utf8(name))
                 << "\",\"pid\":" << pid
                 << ",\"memoryBytes\":" << (memoryValid ? std::to_string(static_cast<unsigned long long>(workingSet)) : "null")
                 << ",\"cpuPercent\":" << NumberOrNull(cpuValid, cpuPercent)
                 << ",\"creationTime\":" << (creation ? ("\"" + std::to_string(creation) + "\"") : "null")
                 << ",\"protected\":" << ((pid <= 4 || IsProtectedName(name)) ? "true" : "false")
                 << ",\"accessible\":" << (process ? "true" : (memoryValid || cpuValid ? "true" : "false"))
                 << "}";
        } while (Process32NextW(snapshot, &entry));
    }
    CloseHandle(snapshot);
    {
        std::lock_guard<std::mutex> lock(g_samplesMutex);
        g_samples.swap(nextSamples);
    }

    json << "]}";
    return json.str();
}

namespace {
    struct CloseWindowContext { DWORD pid; };

    BOOL CALLBACK RequestWindowClose(HWND window, LPARAM parameter) {
        auto* context = reinterpret_cast<CloseWindowContext*>(parameter);
        DWORD ownerPid = 0;
        GetWindowThreadProcessId(window, &ownerPid);
        if (ownerPid == context->pid) {
            PostMessageW(window, WM_CLOSE, 0, 0);
        }
        return TRUE;
    }

    bool IsCriticalProcess(HANDLE process) {
        using IsProcessCriticalFn = BOOL (WINAPI*)(HANDLE, PBOOL);
        const HMODULE kernel = GetModuleHandleW(L"kernel32.dll");
        const auto function = kernel
            ? reinterpret_cast<IsProcessCriticalFn>(GetProcAddress(kernel, "IsProcessCritical"))
            : nullptr;
        if (!function) return false;
        BOOL critical = FALSE;
        return function(process, &critical) && critical;
    }

    std::string ActionResult(const char* status) {
        return std::string("{\"status\":\"") + status + "\"}";
    }
}

std::string TerminateProcessSafely(unsigned long requestedPid, unsigned long long expectedCreationTime, bool forceConfirmed) {
    const DWORD pid = static_cast<DWORD>(requestedPid);
    if (pid <= 4 || pid == GetCurrentProcessId() || expectedCreationTime == 0) {
        return ActionResult("protected_process");
    }

    HANDLE process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_TERMINATE | SYNCHRONIZE, FALSE, pid);
    if (!process) return ActionResult("access_denied_or_exited");

    wchar_t imagePath[32768]{};
    DWORD pathLength = 32768;
    if (!QueryFullProcessImageNameW(process, 0, imagePath, &pathLength)) {
        CloseHandle(process);
        return ActionResult("process_identity_unavailable");
    }

    const std::wstring fullPath(imagePath, pathLength);
    const auto separator = fullPath.find_last_of(L"\\/");
    const std::wstring imageName = separator == std::wstring::npos ? fullPath : fullPath.substr(separator + 1);
    if (IsProtectedName(imageName) || IsCriticalProcess(process)) {
        CloseHandle(process);
        return ActionResult("protected_process");
    }

    FILETIME created{}, exited{}, kernel{}, user{};
    if (!GetProcessTimes(process, &created, &exited, &kernel, &user)) {
        CloseHandle(process);
        return ActionResult("process_identity_unavailable");
    }
    if (ToUll(created) != expectedCreationTime) {
        CloseHandle(process);
        return ActionResult("process_identity_changed");
    }

    if (WaitForSingleObject(process, 0) == WAIT_OBJECT_0) {
        CloseHandle(process);
        return ActionResult("already_exited");
    }

    CloseWindowContext context{pid};
    EnumWindows(RequestWindowClose, reinterpret_cast<LPARAM>(&context));
    const DWORD gracefulWait = WaitForSingleObject(process, 1800);
    if (gracefulWait == WAIT_OBJECT_0) {
        CloseHandle(process);
        return ActionResult("graceful_closed");
    }
    if (!forceConfirmed) {
        CloseHandle(process);
        return ActionResult("graceful_timeout");
    }

    if (!TerminateProcess(process, 1)) {
        CloseHandle(process);
        return ActionResult("terminate_failed");
    }
    const DWORD terminatedWait = WaitForSingleObject(process, 1500);
    CloseHandle(process);
    return terminatedWait == WAIT_OBJECT_0
        ? ActionResult("force_terminated")
        : ActionResult("termination_unconfirmed");
}

} // namespace aureon
