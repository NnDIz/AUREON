#include "power_manager.h"

#include <windows.h>
#include <powrprof.h>
#include <objbase.h>
#include <vector>
#include <string>
#include <algorithm>

namespace aureon {
namespace {
    std::wstring EscapeJson(const std::wstring& value)
    {
        std::wstring result;
        result.reserve(value.size() + 16);
        for (const wchar_t ch : value) {
            switch (ch) {
            case L'"': result += L"\\\""; break;
            case L'\\': result += L"\\\\"; break;
            case L'\b': result += L"\\b"; break;
            case L'\f': result += L"\\f"; break;
            case L'\n': result += L"\\n"; break;
            case L'\r': result += L"\\r"; break;
            case L'\t': result += L"\\t"; break;
            default:
                if (ch < 0x20) {
                    wchar_t buffer[7]{};
                    swprintf_s(buffer, L"\\u%04x", static_cast<unsigned int>(ch));
                    result += buffer;
                } else result += ch;
            }
        }
        return result;
    }

    std::string WideToUtf8(const std::wstring& value)
    {
        if (value.empty()) return {};
        const int length = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS,
            value.data(), static_cast<int>(value.size()), nullptr, 0, nullptr, nullptr);
        if (length <= 0) return {};
        std::string output(static_cast<size_t>(length), '\0');
        WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS,
            value.data(), static_cast<int>(value.size()), output.data(), length, nullptr, nullptr);
        return output;
    }

    std::wstring GuidToString(const GUID& guid)
    {
        wchar_t buffer[40]{};
        if (!StringFromGUID2(guid, buffer, 40)) return {};
        return buffer;
    }

    std::wstring ReadPlanName(const GUID& guid)
    {
        DWORD size = 0;
        DWORD status = PowerReadFriendlyName(nullptr, &guid, nullptr, nullptr, nullptr, &size);
        if (status != ERROR_MORE_DATA && status != ERROR_SUCCESS) return L"План питания";
        if (size < sizeof(wchar_t) || size > 65536) return L"План питания";
        std::vector<UCHAR> buffer(size + sizeof(wchar_t), 0);
        status = PowerReadFriendlyName(nullptr, &guid, nullptr, nullptr, buffer.data(), &size);
        if (status != ERROR_SUCCESS) return L"План питания";
        return std::wstring(reinterpret_cast<const wchar_t*>(buffer.data()));
    }

    bool EnumeratePlans(std::vector<PowerPlan>& plans, std::wstring& error)
    {
        plans.clear();
        error.clear();
        GUID active{};
        GUID* activePointer = nullptr;
        if (PowerGetActiveScheme(nullptr, &activePointer) == ERROR_SUCCESS && activePointer) {
            active = *activePointer;
            LocalFree(activePointer);
            activePointer = nullptr;
        } else {
            error = L"active_plan_unavailable";
        }

        for (ULONG index = 0; index < 64; ++index) {
            GUID guid{};
            DWORD size = sizeof(guid);
            const DWORD status = PowerEnumerate(nullptr, nullptr, nullptr, ACCESS_SCHEME,
                index, reinterpret_cast<UCHAR*>(&guid), &size);
            if (status == ERROR_NO_MORE_ITEMS) break;
            if (status != ERROR_SUCCESS || size != sizeof(guid)) {
                if (plans.empty()) error = L"enumeration_failed";
                break;
            }
            PowerPlan plan;
            plan.id = GuidToString(guid);
            plan.name = ReadPlanName(guid);
            plan.active = IsEqualGUID(guid, active) != 0;
            plans.push_back(std::move(plan));
        }
        if (plans.empty() && error.empty()) error = L"no_power_plans";
        return !plans.empty();
    }
}

std::string BuildBatteryStatusJson()
{
    SYSTEM_POWER_STATUS status{};
    if (!GetSystemPowerStatus(&status))
        return "{\"available\":false,\"error\":\"battery_status_unavailable\"}";

    const bool knownBatteryFlag = status.BatteryFlag != 255;
    const bool batteryPresent = knownBatteryFlag && (status.BatteryFlag & BATTERY_FLAG_NO_BATTERY) == 0;
    const bool charging = batteryPresent && (status.BatteryFlag & BATTERY_FLAG_CHARGING) != 0;
    const std::string batteryPresentJson = knownBatteryFlag ? (batteryPresent ? "true" : "false") : "null";
    const std::string chargingJson = knownBatteryFlag ? (charging ? "true" : "false") : "null";
    const std::string acLine = status.ACLineStatus == 255 ? "null" :
        (status.ACLineStatus == 1 ? "true" : "false");
    const std::string batteryPercent = status.BatteryLifePercent == 255
        ? "null" : std::to_string(status.BatteryLifePercent);
    const std::string remaining = status.BatteryLifeTime == 0xFFFFFFFF
        ? "null" : std::to_string(status.BatteryLifeTime);
    const std::string fullCharge = status.BatteryFullLifeTime == 0xFFFFFFFF
        ? "null" : std::to_string(status.BatteryFullLifeTime);

    return "{\"available\":true,\"acOnline\":" + acLine +
        ",\"batteryPresent\":" + batteryPresentJson +
        ",\"charging\":" + chargingJson +
        ",\"batteryPercent\":" + batteryPercent +
        ",\"remainingSeconds\":" + remaining +
        ",\"fullChargeSeconds\":" + fullCharge + "}";
}

std::string BuildPowerPlansJson()
{
    std::vector<PowerPlan> plans;
    std::wstring error;
    const bool ok = EnumeratePlans(plans, error);
    std::wstring json = L"{\"complete\":" + std::wstring(ok ? L"true" : L"false") +
        L",\"error\":\"" + EscapeJson(error) + L"\",\"plans\":[";
    for (size_t i = 0; i < plans.size(); ++i) {
        if (i) json += L",";
        json += L"{\"id\":\"" + EscapeJson(plans[i].id) +
            L"\",\"name\":\"" + EscapeJson(plans[i].name) +
            L"\",\"active\":" + (plans[i].active ? L"true" : L"false") + L"}";
    }
    json += L"]}";
    return WideToUtf8(json);
}

std::string SetActivePowerPlanJson(const std::wstring& planId)
{
    if (planId.size() != 38 || planId.front() != L'{' || planId.back() != L'}')
        return "{\"status\":\"invalid_plan_id\"}";

    GUID requested{};
    if (FAILED(CLSIDFromString(planId.c_str(), &requested)))
        return "{\"status\":\"invalid_plan_id\"}";

    std::vector<PowerPlan> plans;
    std::wstring error;
    if (!EnumeratePlans(plans, error)) return "{\"status\":\"enumeration_failed\"}";
    const auto found = std::find_if(plans.begin(), plans.end(),
        [&](const PowerPlan& plan) { return plan.id == planId; });
    if (found == plans.end()) return "{\"status\":\"plan_not_found\"}";
    if (found->active) return "{\"status\":\"already_active\"}";

    const DWORD status = PowerSetActiveScheme(nullptr, &requested);
    if (status != ERROR_SUCCESS) return "{\"status\":\"access_denied_or_failed\"}";
    return "{\"status\":\"changed\"}";
}


namespace {
    bool EnableShutdownPrivilege(HANDLE token, TOKEN_PRIVILEGES& previous, DWORD& previousSize)
    {
        LUID luid{};
        if (!LookupPrivilegeValueW(nullptr, L"SeShutdownPrivilege", &luid)) return false;

        TOKEN_PRIVILEGES requested{};
        requested.PrivilegeCount = 1;
        requested.Privileges[0].Luid = luid;
        requested.Privileges[0].Attributes = SE_PRIVILEGE_ENABLED;
        previousSize = sizeof(previous);
        SetLastError(ERROR_SUCCESS);
        if (!AdjustTokenPrivileges(token, FALSE, &requested, sizeof(previous), &previous, &previousSize))
            return false;
        return GetLastError() != ERROR_NOT_ALL_ASSIGNED;
    }
}

bool ExecutePowerAction(const std::wstring& action, std::wstring& error)
{
    error.clear();
    if (action == L"lock") {
        if (LockWorkStation()) return true;
        error = L"lock_rejected";
        return false;
    }

    if (action == L"sleep" || action == L"hibernate") {
        const BOOLEAN hibernate = action == L"hibernate" ? TRUE : FALSE;
        if (SetSuspendState(hibernate, FALSE, FALSE)) return true;
        error = L"suspend_rejected";
        return false;
    }

    if (action != L"shutdown" && action != L"restart") {
        error = L"unsupported_action";
        return false;
    }

    HANDLE token = nullptr;
    if (!OpenProcessToken(GetCurrentProcess(), TOKEN_ADJUST_PRIVILEGES | TOKEN_QUERY, &token)) {
        error = L"shutdown_privilege_unavailable";
        return false;
    }

    TOKEN_PRIVILEGES previous{};
    DWORD previousSize = 0;
    if (!EnableShutdownPrivilege(token, previous, previousSize)) {
        CloseHandle(token);
        error = L"shutdown_privilege_unavailable";
        return false;
    }

    const UINT flags = action == L"restart" ? EWX_REBOOT : EWX_POWEROFF;
    const BOOL accepted = ExitWindowsEx(flags,
        SHTDN_REASON_FLAG_PLANNED | SHTDN_REASON_MAJOR_OTHER | SHTDN_REASON_MINOR_OTHER);
    const DWORD actionError = accepted ? ERROR_SUCCESS : GetLastError();

    AdjustTokenPrivileges(token, FALSE, &previous, 0, nullptr, nullptr);
    CloseHandle(token);

    if (!accepted) {
        (void)actionError;
        error = L"system_rejected";
        return false;
    }
    return true;
}
}
