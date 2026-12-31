#define UNICODE
#define _UNICODE

#include <windows.h>
#include <shellapi.h>
#include <wrl.h>
#include <WebView2.h>
#include <filesystem>
#include <string>
#include <thread>
#include <atomic>
#include <memory>
#include <cwctype>
#include <cwchar>
#include <vector>
#include <algorithm>
#include "system_info.h"
#include "database.h"
#include "process_monitor.h"
#include "startup_manager.h"
#include "task_scheduler_manager.h"
#include "service_manager.h"
#include "app_control.h"
#include "file_manager.h"
#include "maintenance_manager.h"
#include "activity_control.h"
#include "personalization_manager.h"
#include "power_manager.h"

using Microsoft::WRL::Callback;
using Microsoft::WRL::ComPtr;

namespace {
    ComPtr<ICoreWebView2Controller> g_controller;
    ComPtr<ICoreWebView2> g_webView;
    std::wstring g_uiPageUrl;
    bool g_databaseReady = false;
    HWND g_mainWindow = nullptr;
    constexpr UINT WM_APP_PROCESS_RESULT = WM_APP + 0x31;
    constexpr UINT WM_APP_ACTION_RESULT = WM_APP + 0x32;
    constexpr UINT WM_APP_STARTUP_RESULT = WM_APP + 0x33;
    constexpr UINT WM_APP_STARTUP_ACTION_RESULT = WM_APP + 0x34;
    constexpr UINT WM_APP_SERVICE_SCAN_RESULT = WM_APP + 0x35;
    constexpr UINT WM_APP_SERVICE_ACTION_RESULT = WM_APP + 0x36;
    constexpr UINT WM_APP_APP_CONTROL_SCAN_RESULT = WM_APP + 0x37;
    constexpr UINT WM_APP_FILE_SCAN_RESULT = WM_APP + 0x38;
    constexpr UINT WM_APP_FILE_ACTION_RESULT = WM_APP + 0x39;
    constexpr UINT WM_APP_MAINTENANCE_RESULT = WM_APP + 0x3A;
    struct ProcessScanResult { std::wstring requestId; std::wstring data; };
    struct ProcessActionResult { std::wstring requestId; std::wstring data; };
    struct StartupScanResult { std::wstring requestId; std::wstring data; };
    struct StartupActionResult { std::wstring requestId; std::wstring data; };
    struct ServiceScanResult { std::wstring requestId; std::wstring data; };
    struct ServiceActionResult { std::wstring requestId; std::wstring data; };
    struct AppControlScanResult { std::wstring requestId; std::wstring responseType; std::wstring data; };
    struct FileBrowserResult { std::wstring requestId; std::wstring responseType; std::wstring data; };
    struct FileActionResult { std::wstring requestId; std::wstring responseType; std::wstring data; };
    struct MaintenanceResult { std::wstring requestId; std::wstring responseType; std::wstring data; };
    std::thread g_processWorker;
    std::thread g_actionWorker;
    std::thread g_startupWorker;
    std::thread g_startupActionWorker;
    std::thread g_serviceWorker;
    std::thread g_serviceActionWorker;
    std::thread g_hungScanWorker;
    std::thread g_resourceScanWorker;
    std::thread g_fileScanWorker;
    std::thread g_fileActionWorker;
    std::thread g_maintenanceWorker;
    std::atomic<bool> g_shuttingDown{ false };
    struct GlobalHotkey { int id = 0; UINT modifiers = 0; UINT virtualKey = 0; std::wstring combo; std::wstring action; };
    std::vector<GlobalHotkey> g_globalHotkeys;

    std::wstring ToFileUrl(const std::filesystem::path& path)
    {
        std::wstring value = std::filesystem::absolute(path).wstring();
        for (auto& ch : value) if (ch == L'\\') ch = L'/';
        std::wstring url = L"file:///" + value;
        std::wstring escaped;
        escaped.reserve(url.size());
        for (const auto ch : url) {
            if (ch == L' ') escaped += L"%20";
            else escaped += ch;
        }
        return escaped;
    }

    std::string WideToUtf8(const std::wstring& value)
    {
        if (value.empty()) return {};
        const int size = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS,
            value.data(), static_cast<int>(value.size()), nullptr, 0, nullptr, nullptr);
        if (size <= 0) return {};
        std::string result(static_cast<size_t>(size), '\0');
        WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS,
            value.data(), static_cast<int>(value.size()), result.data(), size, nullptr, nullptr);
        return result;
    }

    std::wstring Utf8ToWide(const std::string& value)
    {
        if (value.empty()) return {};
        const int size = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS,
            value.data(), static_cast<int>(value.size()), nullptr, 0);
        if (size <= 0) return {};
        std::wstring result(static_cast<size_t>(size), L'\0');
        MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS,
            value.data(), static_cast<int>(value.size()), result.data(), size);
        return result;
    }

    std::wstring ReadJsonString(const std::wstring& json, const std::wstring& key)
    {
        const std::wstring token = L"\"" + key + L"\"";
        const auto keyPos = json.find(token);
        if (keyPos == std::wstring::npos) return {};
        auto pos = json.find(L':', keyPos + token.size());
        if (pos == std::wstring::npos) return {};
        ++pos;
        while (pos < json.size() && iswspace(json[pos])) ++pos;
        if (pos >= json.size() || json[pos] != L'"') return {};
        ++pos;
        std::wstring value;
        while (pos < json.size()) {
            const wchar_t ch = json[pos++];
            if (ch == L'"') return value;
            if (ch == L'\\') {
                if (pos >= json.size()) return {};
                const wchar_t escaped = json[pos++];
                switch (escaped) {
                case L'"': value += L'"'; break;
                case L'\\': value += L'\\'; break;
                case L'/': value += L'/'; break;
                case L'b': value += L'\b'; break;
                case L'f': value += L'\f'; break;
                case L'n': value += L'\n'; break;
                case L'r': value += L'\r'; break;
                case L't': value += L'\t'; break;
                case L'u': {
                    if (pos + 4 > json.size()) return {};
                    unsigned int code = 0;
                    for (int i = 0; i < 4; ++i) {
                        const wchar_t digit = json[pos++];
                        code <<= 4;
                        if (digit >= L'0' && digit <= L'9') code |= static_cast<unsigned int>(digit - L'0');
                        else if (digit >= L'a' && digit <= L'f') code |= static_cast<unsigned int>(digit - L'a' + 10);
                        else if (digit >= L'A' && digit <= L'F') code |= static_cast<unsigned int>(digit - L'A' + 10);
                        else return {};
                    }
                    value += static_cast<wchar_t>(code);
                    break;
                }
                default: return {};
                }
            } else {
                if (ch < 0x20) return {};
                value += ch;
            }
        }
        return {};
    }

    bool ValidRequestId(const std::wstring& value)
    {
        if (value.empty() || value.size() > 64) return false;
        for (const wchar_t ch : value) {
            if (!((ch >= L'a' && ch <= L'z') || (ch >= L'A' && ch <= L'Z') ||
                  (ch >= L'0' && ch <= L'9') || ch == L'-' || ch == L'_')) return false;
        }
        return true;
    }

    bool ParseUnsignedDecimal(const std::wstring& value, unsigned long long& result)
    {
        if (value.empty()) return false;
        wchar_t* end = nullptr;
        const auto parsed = std::wcstoull(value.c_str(), &end, 10);
        if (end == value.c_str() || !end || *end != L'\0') return false;
        result = parsed;
        return true;
    }

    bool ReadJsonBoolean(const std::wstring& json, const std::wstring& key)
    {
        const std::wstring token = L"\"" + key + L"\"";
        const auto keyPos = json.find(token);
        if (keyPos == std::wstring::npos) return false;
        auto pos = json.find(L':', keyPos + token.size());
        if (pos == std::wstring::npos) return false;
        ++pos;
        while (pos < json.size() && iswspace(json[pos])) ++pos;
        return json.compare(pos, 4, L"true") == 0 &&
            (pos + 4 == json.size() || json[pos + 4] == L',' || json[pos + 4] == L'}');
    }

    unsigned long long ReadJsonUnsigned(const std::wstring& json, const std::wstring& key)
    {
        const std::wstring token = L"\"" + key + L"\"";
        const auto keyPos = json.find(token);
        if (keyPos == std::wstring::npos) return 0;
        auto pos = json.find(L':', keyPos + token.size());
        if (pos == std::wstring::npos) return 0;
        ++pos;
        while (pos < json.size() && iswspace(json[pos])) ++pos;
        if (pos >= json.size() || json[pos] < L'0' || json[pos] > L'9') return 0;
        unsigned long long value = 0;
        while (pos < json.size() && json[pos] >= L'0' && json[pos] <= L'9') {
            const unsigned digit = static_cast<unsigned>(json[pos++] - L'0');
            if (value > (ULLONG_MAX - digit) / 10) return ~0ull;
            value = value * 10 + digit;
        }
        return value;
    }

    std::wstring EscapeJsonString(const std::wstring& value)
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

    bool ParseHotkeyCombination(const std::wstring& combo, UINT& modifiers, UINT& virtualKey)
    {
        modifiers = MOD_NOREPEAT;
        virtualKey = 0;
        if (combo.empty() || combo.size() > 40) return false;
        size_t start = 0;
        bool hasControlOrAlt = false;
        bool hasKey = false;
        int modifierCount = 0;
        while (start < combo.size()) {
            const size_t end = combo.find(L'+', start);
            const std::wstring part = combo.substr(start, end == std::wstring::npos ? std::wstring::npos : end - start);
            if (part.empty()) return false;
            if (part == L"Ctrl" && !(modifiers & MOD_CONTROL)) {
                modifiers |= MOD_CONTROL; hasControlOrAlt = true; ++modifierCount;
            } else if (part == L"Alt" && !(modifiers & MOD_ALT)) {
                modifiers |= MOD_ALT; hasControlOrAlt = true; ++modifierCount;
            } else if (part == L"Shift" && !(modifiers & MOD_SHIFT)) {
                modifiers |= MOD_SHIFT; ++modifierCount;
            } else {
                if (hasKey || end != std::wstring::npos) return false;
                if (part.size() == 1) {
                    const wchar_t ch = part[0];
                    if (ch >= L'A' && ch <= L'Z') virtualKey = static_cast<UINT>(ch);
                    else if (ch >= L'0' && ch <= L'9') virtualKey = static_cast<UINT>(ch);
                    else return false;
                } else if (part.size() >= 2 && part[0] == L'F') {
                    wchar_t* tail = nullptr;
                    const long number = std::wcstol(part.c_str() + 1, &tail, 10);
                    if (!tail || *tail != L'\0' || number < 1 || number > 12) return false;
                    virtualKey = VK_F1 + static_cast<UINT>(number - 1);
                } else return false;                hasKey = true;
            }
            if (end == std::wstring::npos) break;
            start = end + 1;
        }
        return hasKey && hasControlOrAlt && modifierCount <= 3 && virtualKey != 0;
    }

    bool IsReservedGlobalHotkey(const std::wstring& combo)
    {
        static const std::vector<std::wstring> reserved = {
            L"Alt+F4", L"Ctrl+Alt+Delete", L"Ctrl+Shift+Esc", L"Win+L",
            L"Win+D", L"Win+E", L"Win+I", L"Win+R", L"Win+Tab",
            L"Ctrl+K", L"Ctrl+W", L"Ctrl+T", L"Ctrl+Shift+T",
            L"Ctrl+Tab", L"Ctrl+Shift+Tab", L"Ctrl+R", L"Ctrl+L",
            L"Ctrl+F", L"Ctrl+S", L"Ctrl+N", L"Ctrl+O", L"Ctrl+P",
            L"Ctrl+C", L"Ctrl+V", L"Ctrl+X", L"Ctrl+Z", L"Ctrl+Y",
            L"Ctrl+A", L"Ctrl+D", L"Ctrl+H", L"Ctrl+J", L"Ctrl+Shift+S",
            L"Ctrl+Shift+Delete", L"Ctrl+Shift+N"
        };
        return std::find(reserved.begin(), reserved.end(), combo) != reserved.end();
    }

    bool BuildGlobalHotkeyList(const std::wstring& json, std::vector<GlobalHotkey>& output)
    {
        output.clear();
        if (json.size() > 8192 || json.empty() || json.front() != L'[' || json.back() != L']') return false;
        size_t pos = 1;
        std::vector<std::wstring> allCombos;
        while (pos + 1 < json.size()) {
            while (pos < json.size() && (iswspace(json[pos]) || json[pos] == L',')) ++pos;
            if (pos >= json.size() || json[pos] == L']') break;
            if (json[pos] != L'{') return false;
            const size_t objectStart = pos;
            int depth = 0;
            bool inString = false;
            bool escaped = false;
            for (; pos < json.size(); ++pos) {
                const wchar_t ch = json[pos];
                if (inString) {
                    if (escaped) escaped = false;
                    else if (ch == L'\\') escaped = true;
                    else if (ch == L'"') inString = false;
                    continue;
                }
                if (ch == L'"') inString = true;
                else if (ch == L'{') ++depth;
                else if (ch == L'}' && --depth == 0) { ++pos; break; }
            }
            if (depth != 0 || inString) return false;
            const std::wstring item = json.substr(objectStart, pos - objectStart);
            auto scope = ReadJsonString(item, L"scope");
            if (scope.empty()) scope = L"in-app";
            if (scope != L"in-app" && scope != L"global") return false;
            const auto combo = ReadJsonString(item, L"combo");
            const auto action = ReadJsonString(item, L"action");
            static const std::vector<std::wstring> allowedActions = {
                L"open-home", L"open-search", L"open-performance", L"open-startup", L"open-files"
            };
            UINT modifiers = 0, virtualKey = 0;
            if (!ParseHotkeyCombination(combo, modifiers, virtualKey) ||
                (scope == L"global" && IsReservedGlobalHotkey(combo)) ||
                std::find(allowedActions.begin(), allowedActions.end(), action) == allowedActions.end())
                return false;
            if (std::find(allCombos.begin(), allCombos.end(), combo) != allCombos.end()) return false;
            allCombos.push_back(combo);
            if (scope == L"in-app") continue;
            if (output.size() >= 32) return false;
            GlobalHotkey entry;
            entry.id = 0xA400 + static_cast<int>(output.size());
            entry.modifiers = modifiers;
            entry.virtualKey = virtualKey;
            entry.combo = combo;
            entry.action = action;
            output.push_back(std::move(entry));
        }
        return true;
    }

    bool RegisterGlobalHotkeySet(const std::vector<GlobalHotkey>& entries)
    {
        std::vector<int> registered;
        for (const auto& entry : entries) {
            if (!RegisterHotKey(g_mainWindow, entry.id, entry.modifiers, entry.virtualKey)) {
                for (const int id : registered) UnregisterHotKey(g_mainWindow, id);
                return false;
            }
            registered.push_back(entry.id);
        }
        return true;
    }

    bool RestoreGlobalHotkeySet(const std::vector<GlobalHotkey>& previous)
    {
        for (const auto& entry : g_globalHotkeys) UnregisterHotKey(g_mainWindow, entry.id);
        if (!RegisterGlobalHotkeySet(previous)) {
            g_globalHotkeys.clear();
            return false;
        }
        g_globalHotkeys = previous;
        return true;
    }

    bool ApplyGlobalHotkeys(const std::wstring& json, std::wstring& error)
    {
        std::vector<GlobalHotkey> candidate;
        if (!BuildGlobalHotkeyList(json, candidate)) {
            error = L"invalid_hotkey_definition";
            return false;
        }
        const auto previous = g_globalHotkeys;
        for (const auto& entry : previous) UnregisterHotKey(g_mainWindow, entry.id);
        if (!RegisterGlobalHotkeySet(candidate)) {
            if (!RegisterGlobalHotkeySet(previous)) {
                g_globalHotkeys.clear();
                error = L"global_hotkey_rollback_failed";
            } else {
                error = L"global_hotkey_conflict";
            }
            return false;
        }
        g_globalHotkeys = std::move(candidate);
        error.clear();
        return true;
    }

    bool ValidStartupToken(const std::wstring& value)
    {
        const size_t expectedLength = value.rfind(L"reg-", 0) == 0 ? 20 :
            ((value.rfind(L"file-", 0) == 0 || value.rfind(L"task-", 0) == 0) ? 21 : 0);
        if (!expectedLength || value.size() != expectedLength) return false;
        const size_t start = value.rfind(L"reg-", 0) == 0 ? 4 : 5;
        for (size_t i = start; i < value.size(); ++i) {
            const wchar_t ch = value[i];
            if (!((ch >= L'0' && ch <= L'9') || (ch >= L'A' && ch <= L'F'))) return false;
        }
        return true;
    }

    bool ValidServiceToken(const std::wstring& value)
    {
        if (value.size() != 68 || value.rfind(L"svc-", 0) != 0) return false;
        for (size_t i = 4; i < value.size(); ++i) {
            const wchar_t ch = value[i];
            if (!((ch >= L'0' && ch <= L'9') || (ch >= L'a' && ch <= L'f'))) return false;
        }
        return true;
    }

    void SendError(const std::wstring& requestId, const wchar_t* message)
    {
        if (!g_webView || !ValidRequestId(requestId)) return;
        const std::wstring json = L"{\"type\":\"system-info-result\",\"requestId\":\"" +
            requestId + L"\",\"ok\":false,\"error\":\"" + message + L"\"}";
        g_webView->PostWebMessageAsJson(json.c_str());
    }

    HRESULT HandleWebMessage(ICoreWebView2* sender, ICoreWebView2WebMessageReceivedEventArgs* args)
    {
        LPWSTR source = nullptr;
        if (FAILED(args->get_Source(&source)) || !source) return S_OK;
        const bool trustedSource = g_uiPageUrl == source;
        CoTaskMemFree(source);
        if (!trustedSource) return S_OK;

        LPWSTR raw = nullptr;
        if (FAILED(args->get_WebMessageAsJson(&raw)) || !raw) return S_OK;
        const std::wstring message(raw);
        CoTaskMemFree(raw);
        if (message.empty() || message.size() > 65536) return S_OK;

        const auto type = ReadJsonString(message, L"type");
        if (type == L"ui-ready") {
            if (g_databaseReady) {
                const auto stored = Utf8ToWide(aureon::ReadSettingsJson());
                const auto hotkeys = ReadJsonString(stored, L"hotkeys.custom");
                std::wstring hotkeyError;
                if (!hotkeys.empty() && !ApplyGlobalHotkeys(hotkeys, hotkeyError))
                    aureon::LogEvent("warning", "hotkeys", "hotkeys.restore_failed", "One or more saved global shortcuts could not be registered");
            }
            aureon::LogEvent("info", "application", "ui.ready", "User interface connected to native host");
            sender->PostWebMessageAsJson(g_databaseReady
                ? L"{\"type\":\"bridge-status\",\"connected\":true,\"databaseReady\":true}"
                : L"{\"type\":\"bridge-status\",\"connected\":true,\"databaseReady\":false}");
            return S_OK;
        }
        if (type != L"get-system-info" && type != L"get-recent-events" &&
            type != L"get-settings" && type != L"set-setting" &&
            type != L"get-processes" && type != L"terminate-process" &&
            type != L"get-startup-items" && type != L"disable-startup-item" &&
            type != L"restore-startup-item" && type != L"disable-scheduled-task" &&
            type != L"restore-scheduled-task" && type != L"get-services" &&
            type != L"start-service" && type != L"stop-service" &&
            type != L"restart-service" && type != L"set-service-startup" &&
            type != L"restore-service-startup" && type != L"get-hung-windows" &&
            type != L"find-resource-users" && type != L"close-process" &&
            type != L"get-file-browser" && type != L"search-files" && type != L"create-folder" && type != L"copy-file" && type != L"move-file" && type != L"rename-file" && type != L"delete-file" &&
            type != L"get-wallpaper" && type != L"pick-wallpaper" && type != L"set-wallpaper" &&
            type != L"get-power-plans" && type != L"set-power-plan" && type != L"power-action" &&
            type != L"get-battery-status" && type != L"get-activity-overview" && type != L"enable-activity-tracking" && type != L"disable-activity-tracking" && type != L"clear-activity-history" && type != L"launch-updater" &&
            type != L"get-disk-analysis" && type != L"get-cleanup-preview" && type != L"run-safe-cleanup" && type != L"get-installed-apps" && type != L"get-network-diagnostics" && type != L"test-network-host" && type != L"get-hardware-snapshot" && type != L"find-duplicate-files") return S_OK;

        const auto requestId = ReadJsonString(message, L"requestId");
        if (!ValidRequestId(requestId)) {
            SendError(requestId, L"Invalid request identifier");
            return S_OK;
        }

        if (type == L"get-activity-overview") {
            const auto data = Utf8ToWide(aureon::GetActivityOverviewJson());
            const std::wstring response = L"{\"type\":\"activity-overview-result\",\"requestId\":\"" +
                requestId + L"\",\"ok\":true,\"data\":" +
                (data.empty() ? L"{\"complete\":false,\"error\":\"collection_failed\"}" : data) + L"}";
            sender->PostWebMessageAsJson(response.c_str());
            return S_OK;
        }
        if (type == L"enable-activity-tracking" || type == L"disable-activity-tracking") {
            const bool enabled = type == L"enable-activity-tracking";
            const bool success = aureon::SetActivityTrackingEnabled(enabled);
            if (success) aureon::LogEvent("info", "activity", enabled ? "activity.collection.enabled" : "activity.collection.disabled",
                enabled ? "Local application activity collection enabled by user" : "Local application activity collection disabled by user");
            const std::wstring response = L"{\"type\":\"activity-control-result\",\"requestId\":\"" +
                requestId + L"\",\"ok\":true,\"data\":{\"success\":" + (success ? L"true" : L"false") +
                L",\"action\":\"toggle\",\"enabled\":" + (enabled ? L"true" : L"false") + L"}}";
            sender->PostWebMessageAsJson(response.c_str());
            return S_OK;
        }
        if (type == L"clear-activity-history") {
            if (!ReadJsonBoolean(message, L"confirmed")) {
                const std::wstring response = L"{\"type\":\"activity-control-result\",\"requestId\":\"" +
                    requestId + L"\",\"ok\":false,\"error\":\"confirmation_required\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const bool success = aureon::ClearActivityHistory();
            if (success) aureon::LogEvent("info", "activity", "activity.history.cleared", "User cleared local activity history");
            const std::wstring response = L"{\"type\":\"activity-control-result\",\"requestId\":\"" +
                requestId + L"\",\"ok\":true,\"data\":{\"success\":" + (success ? L"true" : L"false") +
                L",\"action\":\"clear\"}}";
            sender->PostWebMessageAsJson(response.c_str());
            return S_OK;
        }

        if (type == L"launch-updater") {
            if (!ReadJsonBoolean(message, L"confirmed")) {
                const std::wstring response = L"{\"type\":\"updater-launch-result\",\"requestId\":\"" + requestId + L"\",\"ok\":false,\"error\":\"confirmation_required\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            wchar_t modulePath[32768]{};
            const DWORD length = GetModuleFileNameW(nullptr, modulePath, static_cast<DWORD>(std::size(modulePath)));
            if (length == 0 || length >= std::size(modulePath)) {
                const std::wstring response = L"{\"type\":\"updater-launch-result\",\"requestId\":\"" + requestId + L"\",\"ok\":false,\"error\":\"application_path_unavailable\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const std::filesystem::path updaterPath = std::filesystem::path(modulePath).parent_path() / L"AUREON-Updater.ps1";
            std::error_code updaterPathError;
            if (!std::filesystem::is_regular_file(updaterPath, updaterPathError) || updaterPathError) {
                const std::wstring response = L"{\"type\":\"updater-launch-result\",\"requestId\":\"" + requestId + L"\",\"ok\":false,\"error\":\"updater_helper_missing\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            std::wstring parameters = L"-NoProfile -ExecutionPolicy Bypass -File \"" + updaterPath.wstring() + L"\" -DownloadLatest";
            SHELLEXECUTEINFOW launch{};
            launch.cbSize = sizeof(launch);
            launch.fMask = SEE_MASK_NOCLOSEPROCESS;
            launch.lpVerb = L"open";
            launch.lpFile = L"powershell.exe";
            launch.lpParameters = parameters.data();
            const std::wstring workingDirectory = updaterPath.parent_path().wstring();
            launch.lpDirectory = workingDirectory.c_str();
            launch.nShow = SW_SHOWNORMAL;
            const bool started = ShellExecuteExW(&launch) == TRUE;
            if (launch.hProcess) CloseHandle(launch.hProcess);
            aureon::LogEvent(started ? "info" : "warning", "updates", "updater.helper_launch", started ? "User launched the verified update helper" : "Failed to launch the update helper");
            const std::wstring response = L"{\"type\":\"updater-launch-result\",\"requestId\":\"" + requestId + L"\",\"ok\":" + (started ? L"true" : L"false") + (started ? L"}" : L",\"error\":\"powershell_launch_failed\"}");
            sender->PostWebMessageAsJson(response.c_str());
            return S_OK;
        }


        if (type == L"test-network-host") {
            const auto requestedHost = ReadJsonString(message, L"host");
            if (requestedHost.empty() || requestedHost.size() > 253) {
                const std::wstring response = L"{\"type\":\"network-probe-result\",\"requestId\":\"" + requestId + L"\",\"ok\":false,\"error\":\"invalid_host\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_maintenanceWorker.joinable()) g_maintenanceWorker.join();
                g_maintenanceWorker = std::thread([targetWindow, requestId, requestedHost]() {
                    auto result = std::make_unique<MaintenanceResult>();
                    result->requestId = requestId;
                    result->responseType = L"network-probe-result";
                    try {
                        result->data = Utf8ToWide(aureon::BuildNetworkProbeJson(requestedHost));
                        if (result->data.empty()) result->data = L"{\"complete\":false,\"error\":\"collection_failed\"}";
                    } catch (...) {
                        result->data = L"{\"complete\":false,\"error\":\"operation_failed\"}";
                    }
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_MAINTENANCE_RESULT, 0, reinterpret_cast<LPARAM>(rawResult)))
                        delete rawResult;
                });
            } catch (...) {
                const std::wstring response = L"{\"type\":\"network-probe-result\",\"requestId\":\"" + requestId + L"\",\"ok\":false,\"error\":\"worker_start_failed\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
            return S_OK;
        }

        if (type == L"start-service" || type == L"stop-service" ||
            type == L"restart-service" || type == L"set-service-startup" ||
            type == L"restore-service-startup") {
            const auto serviceId = ReadJsonString(message, L"itemId");            const auto action = type == L"start-service" ? L"start" :
                (type == L"stop-service" ? L"stop" : L"restart");
            const auto startupType = ReadJsonString(message, L"startupType");
            if (!ValidServiceToken(serviceId) || !ReadJsonBoolean(message, L"confirmed") ||
                (type == L"set-service-startup" &&
                 startupType != L"automatic" && startupType != L"automatic-delayed" && startupType != L"manual" && startupType != L"disabled")) {
                const std::wstring response = L"{\"type\":\"service-action-result\",\"requestId\":\"" +
                    requestId + L"\",\"ok\":false,\"error\":\"invalid_action_request\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_serviceActionWorker.joinable()) g_serviceActionWorker.join();
                g_serviceActionWorker = std::thread([targetWindow, requestId, serviceId, type, action, startupType]() {
                    auto result = std::make_unique<ServiceActionResult>();
                    result->requestId = requestId;
                    try {
                        if (type == L"set-service-startup")
                            result->data = Utf8ToWide(aureon::SetServiceStartupType(serviceId, startupType));
                        else if (type == L"restore-service-startup")
                            result->data = Utf8ToWide(aureon::RestoreServiceStartupType(serviceId));
                        else
                            result->data = Utf8ToWide(aureon::ControlServiceSafe(serviceId, action));
                        if (result->data.empty()) result->data = L"{\"status\":\"operation_failed\"}";
                    } catch (...) {
                        result->data = L"{\"status\":\"operation_failed\"}";
                    }
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_SERVICE_ACTION_RESULT, 0,
                        reinterpret_cast<LPARAM>(rawResult))) delete rawResult;
                });
            } catch (...) {
                const std::wstring response = L"{\"type\":\"service-action-result\",\"requestId\":\"" +
                    requestId + L"\",\"ok\":false,\"error\":\"could_not_start_action\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
            return S_OK;
        }

        if (type == L"get-battery-status") {
            const std::wstring data = Utf8ToWide(aureon::BuildBatteryStatusJson());
            const std::wstring response = L"{\"type\":\"battery-status-result\",\"requestId\":\"" +
                requestId + L"\",\"ok\":true,\"data\":" + data + L"}";
            sender->PostWebMessageAsJson(response.c_str());
            return S_OK;
        }

        if (type == L"get-power-plans") {
            const std::wstring data = Utf8ToWide(aureon::BuildPowerPlansJson());
            const std::wstring response = L"{\"type\":\"power-plans-result\",\"requestId\":\"" +
                requestId + L"\",\"ok\":true,\"data\":" + data + L"}";
            sender->PostWebMessageAsJson(response.c_str());
            return S_OK;
        }

        if (type == L"set-power-plan") {
            const auto planId = ReadJsonString(message, L"planId");
            if (!ReadJsonBoolean(message, L"confirmed")) {
                const std::wstring response = L"{\"type\":\"power-plan-result\",\"requestId\":\"" +
                    requestId + L"\",\"ok\":false,\"error\":\"confirmation_required\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const auto data = Utf8ToWide(aureon::SetActivePowerPlanJson(planId));
            const auto status = ReadJsonString(data, L"status");
            const bool success = status == L"changed" || status == L"already_active";
            aureon::LogEvent(success ? "info" : "warning", "power", "power.plan.change",
                success ? "Windows power plan selection completed" : "Windows power plan selection failed");
            const std::wstring response = L"{\"type\":\"power-plan-result\",\"requestId\":\"" +
                requestId + L"\",\"ok\":true,\"data\":" + data + L"}";
            sender->PostWebMessageAsJson(response.c_str());
            return S_OK;
        }

        if (type == L"power-action") {
            const auto action = ReadJsonString(message, L"action");
            if (!ReadJsonBoolean(message, L"confirmed")) {
                const std::wstring response = L"{\"type\":\"power-action-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"confirmation_required\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            std::wstring error;
            const bool success = aureon::ExecutePowerAction(action, error);
            const bool validAction = action == L"lock" || action == L"sleep" ||
                action == L"hibernate" || action == L"shutdown" || action == L"restart";
            aureon::LogEvent(success ? "info" : "warning", "power", "power.action",
                success ? "User-requested Windows power action accepted" : "User-requested Windows power action failed");
            const std::wstring response = L"{\"type\":\"power-action-result\",\"requestId\":\"" + requestId +
                L"\",\"ok\":" + (success ? L"true" : L"false") +
                (success ? L",\"action\":\"" + EscapeJsonString(action) + L"\"}" :
                    L",\"error\":\"" + EscapeJsonString(validAction ? error : L"unsupported_action") + L"\"}");
            sender->PostWebMessageAsJson(response.c_str());
            return S_OK;
        }

        if (type == L"get-wallpaper") {
            std::wstring path;
            const bool ok = aureon::GetDesktopWallpaperPath(path);
            const std::wstring response = L"{\"type\":\"wallpaper-result\",\"requestId\":\"" + requestId +
                L"\",\"ok\":" + (ok ? L"true" : L"false") +
                (ok ? L",\"path\":\"" + EscapeJsonString(path) + L"\"}" : L",\"error\":\"read_failed\"}");
            sender->PostWebMessageAsJson(response.c_str());
            return S_OK;
        }

        if (type == L"pick-wallpaper") {
            std::wstring path;
            const bool selected = aureon::PickDesktopWallpaperPath(g_mainWindow, path);
            const std::wstring response = L"{\"type\":\"wallpaper-picker-result\",\"requestId\":\"" + requestId +
                L"\",\"ok\":" + (selected ? L"true" : L"false") +
                (selected ? L",\"path\":\"" + EscapeJsonString(path) + L"\"}" : L",\"error\":\"cancelled\"}");
            sender->PostWebMessageAsJson(response.c_str());
            return S_OK;
        }

        if (type == L"set-wallpaper") {
            const auto requestedPath = ReadJsonString(message, L"path");
            if (!ReadJsonBoolean(message, L"confirmed")) {
                const std::wstring response = L"{\"type\":\"wallpaper-set-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"confirmation_required\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            std::wstring error;
            const bool applied = aureon::SetDesktopWallpaperPath(requestedPath, error);
            std::wstring currentPath;
            if (applied) {
                aureon::LogEvent("info", "personalization", "wallpaper.changed", "Desktop wallpaper changed by user");
                aureon::GetDesktopWallpaperPath(currentPath);
            } else {
                aureon::LogEvent("warning", "personalization", "wallpaper.change_failed", "Desktop wallpaper change failed validation or Windows rejected it");
            }
            const std::wstring response = L"{\"type\":\"wallpaper-set-result\",\"requestId\":\"" + requestId +
                L"\",\"ok\":" + (applied ? L"true" : L"false") +
                (applied ? L",\"path\":\"" + EscapeJsonString(currentPath.empty() ? requestedPath : currentPath) + L"\"}" :
                    L",\"error\":\"" + (error.empty() ? L"operation_failed" : error) + L"\"}");
            sender->PostWebMessageAsJson(response.c_str());
            return S_OK;
        }

        if (type == L"get-disk-analysis" || type == L"get-cleanup-preview" || type == L"run-safe-cleanup" ||
            type == L"get-installed-apps" || type == L"get-network-diagnostics" ||
            type == L"get-hardware-snapshot" || type == L"find-duplicate-files") {
            const bool isAnalysis = type == L"get-disk-analysis";
            const bool isCleanup = type == L"run-safe-cleanup";
            const bool isApps = type == L"get-installed-apps";
            const bool isNetwork = type == L"get-network-diagnostics";
            const bool isHardware = type == L"get-hardware-snapshot";
            const bool isDuplicates = type == L"find-duplicate-files";
            const auto requestedPath = ReadJsonString(message, L"path");
            if (((isAnalysis || isDuplicates) && (requestedPath.empty() || requestedPath.size() > 32760 || requestedPath.find(L'\0') != std::wstring::npos)) ||
                (isCleanup && !ReadJsonBoolean(message, L"confirmed"))) {
                const std::wstring responseType = isAnalysis ? L"disk-analysis-result" :
                    (isCleanup ? L"cleanup-result" : (isApps ? L"installed-apps-result" :
                    (isNetwork ? L"network-diagnostics-result" : (isHardware ? L"hardware-snapshot-result" :
                    (isDuplicates ? L"duplicate-files-result" : L"cleanup-preview-result")))));
                const std::wstring response = L"{\"type\":\"" + responseType + L"\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"invalid_request\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_maintenanceWorker.joinable()) g_maintenanceWorker.join();
                g_maintenanceWorker = std::thread([targetWindow, requestId, requestedPath, isAnalysis, isCleanup, isApps, isNetwork, isHardware, isDuplicates]() {
                    auto result = std::make_unique<MaintenanceResult>();
                    result->requestId = requestId;
                    result->responseType = isAnalysis ? L"disk-analysis-result" :
                        (isCleanup ? L"cleanup-result" : (isApps ? L"installed-apps-result" :
                        (isNetwork ? L"network-diagnostics-result" : (isHardware ? L"hardware-snapshot-result" :
                        (isDuplicates ? L"duplicate-files-result" : L"cleanup-preview-result")))));
                    try {
                        const std::string data = isAnalysis ? aureon::BuildDiskAnalysisJson(requestedPath) :
                            (isCleanup ? aureon::ExecuteSafeCleanupJson() : (isApps ? aureon::BuildInstalledAppsJson() :
                            (isNetwork ? aureon::BuildNetworkDiagnosticsJson() : (isHardware ? aureon::BuildHardwareSnapshotJson() :
                            (isDuplicates ? aureon::BuildDuplicateFinderJson(requestedPath) : aureon::BuildCleanupPreviewJson())))));
                        result->data = Utf8ToWide(data);
                        if (result->data.empty()) result->data = L"{\"complete\":false,\"error\":\"collection_failed\"}";
                    } catch (...) {
                        result->data = L"{\"complete\":false,\"error\":\"operation_failed\"}";
                    }
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_MAINTENANCE_RESULT, 0, reinterpret_cast<LPARAM>(rawResult)))
                        delete rawResult;
                });
            } catch (...) {
                const std::wstring responseType = isAnalysis ? L"disk-analysis-result" :
                    (isCleanup ? L"cleanup-result" : (isApps ? L"installed-apps-result" :
                    (isNetwork ? L"network-diagnostics-result" : (isHardware ? L"hardware-snapshot-result" :
                    (isDuplicates ? L"duplicate-files-result" : L"cleanup-preview-result")))));
                const std::wstring response = L"{\"type\":\"" + responseType + L"\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"could_not_start_operation\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
            return S_OK;
        }

        if (type == L"get-file-browser") {
            const auto requestedPath = ReadJsonString(message, L"path");
            if (requestedPath.size() > 32760 || requestedPath.find(L'\0') != std::wstring::npos) {
                const std::wstring response = L"{\"type\":\"file-browser-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":true,\"data\":{\"complete\":false,\"error\":\"invalid_path\",\"entries\":[],\"drives\":[]}}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_fileScanWorker.joinable()) g_fileScanWorker.join();
                g_fileScanWorker = std::thread([targetWindow, requestId, requestedPath]() {
                    auto result = std::make_unique<FileBrowserResult>();
                    result->requestId = requestId;
                    result->responseType = L"file-browser-result";
                    try {
                        result->data = Utf8ToWide(aureon::BuildFileBrowserJson(requestedPath));
                        if (result->data.empty()) result->data = L"{\"complete\":false,\"error\":\"collection_failed\",\"entries\":[],\"drives\":[]}";
                    } catch (...) {
                        result->data = L"{\"complete\":false,\"error\":\"collection_failed\",\"entries\":[],\"drives\":[]}";
                    }
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_FILE_SCAN_RESULT, 0, reinterpret_cast<LPARAM>(rawResult)))
                        delete rawResult;
                });
            } catch (...) {
                const std::wstring response = L"{\"type\":\"file-browser-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"could_not_start_scan\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }

            return S_OK;
        }

        if (type == L"search-files") {
            const auto requestedPath = ReadJsonString(message, L"path");
            const auto query = ReadJsonString(message, L"query");
            if (requestedPath.empty() || requestedPath.size() > 32760 || query.empty() || query.size() > 128) {
                const std::wstring response = L"{\"type\":\"file-search-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"invalid_search_request\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_fileScanWorker.joinable()) g_fileScanWorker.join();
                g_fileScanWorker = std::thread([targetWindow, requestId, requestedPath, query]() {
                    auto result = std::make_unique<FileBrowserResult>();
                    result->requestId = requestId;
                    result->responseType = L"file-search-result";
                    try { result->data = Utf8ToWide(aureon::SearchFilesJson(requestedPath, query)); }
                    catch (...) { result->data = L"{\"complete\":false,\"error\":\"search_failed\",\"results\":[]}"; }
                    if (result->data.empty()) result->data = L"{\"complete\":false,\"error\":\"search_failed\",\"results\":[]}";
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_FILE_SCAN_RESULT, 0, reinterpret_cast<LPARAM>(rawResult))) delete rawResult;
                });
            } catch (...) {
                const std::wstring response = L"{\"type\":\"file-search-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"could_not_start_search\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
            return S_OK;
        }

        if (type == L"create-folder") {
            const auto parentPath = ReadJsonString(message, L"path");
            const auto folderName = ReadJsonString(message, L"name");
            if (parentPath.empty() || parentPath.size() > 32760 || folderName.empty() ||
                folderName.size() > 128 || !ReadJsonBoolean(message, L"confirmed")) {
                const std::wstring response = L"{\"type\":\"file-folder-create-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"invalid_action_request\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_fileActionWorker.joinable()) g_fileActionWorker.join();
                g_fileActionWorker = std::thread([targetWindow, requestId, parentPath, folderName]() {
                    auto result = std::make_unique<FileActionResult>();
                    result->requestId = requestId;
                    result->responseType = L"file-folder-create-result";
                    try { result->data = Utf8ToWide(aureon::CreateFolderJson(parentPath, folderName)); }
                    catch (...) { result->data = L"{\"status\":\"create_failed\",\"win32Error\":0}"; }
                    if (result->data.empty()) result->data = L"{\"status\":\"create_failed\",\"win32Error\":0}";
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_FILE_ACTION_RESULT, 0, reinterpret_cast<LPARAM>(rawResult))) delete rawResult;
                });
            } catch (...) {
                const std::wstring response = L"{\"type\":\"file-folder-create-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"could_not_start_action\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
            return S_OK;
        }

        if (type == L"copy-file" || type == L"move-file" || type == L"rename-file") {
            const auto sourcePath = ReadJsonString(message, L"path");
            const auto destination = ReadJsonString(message, L"destination");
            if (sourcePath.empty() || sourcePath.size() >= MAX_PATH || destination.empty() ||
                destination.size() >= MAX_PATH || !ReadJsonBoolean(message, L"confirmed")) {
                const std::wstring response = L"{\"type\":\"file-operation-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"invalid_action_request\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            const auto operation = type;
            try {
                if (g_fileActionWorker.joinable()) g_fileActionWorker.join();
                g_fileActionWorker = std::thread([targetWindow, requestId, sourcePath, destination, operation]() {
                    auto result = std::make_unique<FileActionResult>();
                    result->requestId = requestId;
                    result->responseType = L"file-operation-result";
                    try {
                        result->data = Utf8ToWide(aureon::FileOperationJson(sourcePath, destination, operation));
                    } catch (...) {
                        result->data = L"{\"status\":\"operation_failed\",\"path\":\"\"}";
                    }
                    if (result->data.empty()) result->data = L"{\"status\":\"operation_failed\",\"path\":\"\"}";
                    if (result->data.find(L"\"status\":\"copied\"") != std::wstring::npos ||
                        result->data.find(L"\"status\":\"moved\"") != std::wstring::npos ||
                        result->data.find(L"\"status\":\"renamed\"") != std::wstring::npos) {
                        aureon::LogEvent("info", "files", "file.operation.completed",
                            operation == L"copy-file" ? "A single file was copied" :
                            (operation == L"move-file" ? "A single file was moved" : "A single file was renamed"));
                    } else {
                        aureon::LogEvent("warning", "files", "file.operation.failed", "A single-file operation was rejected or failed");
                    }
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_FILE_ACTION_RESULT, 0, reinterpret_cast<LPARAM>(rawResult)))
                        delete rawResult;
                });
            } catch (...) {
                const std::wstring response = L"{\"type\":\"file-operation-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"could_not_start_action\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
            return S_OK;
        }

        if (type == L"delete-file") {
            const auto requestedPath = ReadJsonString(message, L"path");
            if (requestedPath.empty() || requestedPath.size() > 32760 ||
                requestedPath.find(L'\0') != std::wstring::npos || !ReadJsonBoolean(message, L"confirmed")) {
                const std::wstring response = L"{\"type\":\"file-delete-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"invalid_action_request\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_fileActionWorker.joinable()) g_fileActionWorker.join();
                g_fileActionWorker = std::thread([targetWindow, requestId, requestedPath]() {
                    auto result = std::make_unique<FileActionResult>();
                    result->requestId = requestId;
                    result->responseType = L"file-delete-result";
                    const HRESULT comResult = CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED);
                    try {
                        result->data = Utf8ToWide(aureon::DeleteFileToRecycleBinJson(requestedPath));
                        if (result->data.empty()) result->data = L"{\"status\":\"operation_failed\",\"win32Error\":0}";
                    } catch (...) {
                        result->data = L"{\"status\":\"operation_failed\",\"win32Error\":0}";
                    }
                    if (SUCCEEDED(comResult)) CoUninitialize();
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_FILE_ACTION_RESULT, 0, reinterpret_cast<LPARAM>(rawResult)))
                        delete rawResult;
                });            } catch (...) {
                const std::wstring response = L"{\"type\":\"file-delete-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"could_not_start_action\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
            return S_OK;
        }

        if (type == L"get-services") {
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_serviceWorker.joinable()) g_serviceWorker.join();
                g_serviceWorker = std::thread([targetWindow, requestId]() {
                    auto result = std::make_unique<ServiceScanResult>();
                    result->requestId = requestId;
                    try {
                        result->data = Utf8ToWide(aureon::BuildServicesJson());
                        if (result->data.empty()) result->data = L"{\"complete\":false,\"error\":\"collection_failed\",\"services\":[],\"backups\":[]}";
                    } catch (...) {
                        result->data = L"{\"complete\":false,\"error\":\"collection_failed\",\"services\":[],\"backups\":[]}";
                    }
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_SERVICE_SCAN_RESULT, 0,
                        reinterpret_cast<LPARAM>(rawResult))) delete rawResult;
                });
            } catch (...) {
                const std::wstring response = L"{\"type\":\"service-list-result\",\"requestId\":\"" +
                    requestId + L"\",\"ok\":false,\"error\":\"could_not_start_scan\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
            return S_OK;
        }

        if (type == L"disable-startup-item" || type == L"restore-startup-item" ||
            type == L"disable-scheduled-task" || type == L"restore-scheduled-task") {
            const auto itemId = ReadJsonString(message, L"itemId");
            if (!ValidStartupToken(itemId) || !ReadJsonBoolean(message, L"confirmed")) {
                const std::wstring response = L"{\"type\":\"startup-action-result\",\"requestId\":\"" +
                    requestId + L"\",\"ok\":false,\"error\":\"invalid_action_request\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_startupActionWorker.joinable()) g_startupActionWorker.join();
            if (g_serviceWorker.joinable()) g_serviceWorker.join();
            if (g_serviceActionWorker.joinable()) g_serviceActionWorker.join();
            if (g_serviceWorker.joinable()) g_serviceWorker.join();
            if (g_serviceActionWorker.joinable()) g_serviceActionWorker.join();
                const bool restore = type == L"restore-startup-item" || type == L"restore-scheduled-task";
                const bool scheduledTask = type == L"disable-scheduled-task" || type == L"restore-scheduled-task";
                g_startupActionWorker = std::thread([targetWindow, requestId, itemId, restore, scheduledTask]() {
                    auto result = std::make_unique<StartupActionResult>();
                    result->requestId = requestId;
                    try {
                        if (scheduledTask) {
                            result->data = Utf8ToWide(restore
                                ? aureon::RestoreScheduledTask(itemId)
                                : aureon::DisableScheduledTask(itemId));
                        } else {
                            result->data = Utf8ToWide(restore
                                ? aureon::RestoreStartupItem(itemId)
                                : aureon::DisableStartupItem(itemId));
                        }
                        if (result->data.empty()) result->data = L"{\"status\":\"operation_failed\"}";
                    } catch (...) {
                        result->data = L"{\"status\":\"operation_failed\"}";
                    }
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_STARTUP_ACTION_RESULT, 0, reinterpret_cast<LPARAM>(rawResult)))
                        delete rawResult;
                });
            } catch (...) {
                const std::wstring response = L"{\"type\":\"startup-action-result\",\"requestId\":\"" +
                    requestId + L"\",\"ok\":false,\"error\":\"Could not start startup action\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
            return S_OK;
        }

        if (type == L"get-startup-items") {
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_startupWorker.joinable()) g_startupWorker.join();
                g_startupWorker = std::thread([targetWindow, requestId]() {
                    auto result = std::make_unique<StartupScanResult>();
                    result->requestId = requestId;
                    try {
                        result->data = Utf8ToWide(aureon::BuildStartupItemsJson());
                        if (result->data.empty()) result->data = L"{\"items\":[],\"complete\":false,\"error\":\"collection_failed\"}";
                    } catch (...) {
                        result->data = L"{\"items\":[],\"complete\":false,\"error\":\"collection_failed\"}";
                    }
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_STARTUP_RESULT, 0, reinterpret_cast<LPARAM>(rawResult))) delete rawResult;
                });
            } catch (...) {
                const std::wstring response = L"{\"type\":\"startup-list-result\",\"requestId\":\"" +
                    requestId + L"\",\"ok\":false,\"error\":\"Could not start startup scan\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
            return S_OK;
        }

        if (type == L"close-process") {
            const auto pidText = ReadJsonString(message, L"pid");
            const auto creationText = ReadJsonString(message, L"creationTime");
            unsigned long long pidValue = 0;
            unsigned long long creationValue = 0;
            if (!ParseUnsignedDecimal(pidText, pidValue) || pidValue > 0xFFFFFFFFULL ||
                !ParseUnsignedDecimal(creationText, creationValue) || !ReadJsonBoolean(message, L"confirmed")) {
                const std::wstring response = L"{\"type\":\"process-action-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"invalid_action_request\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_actionWorker.joinable()) g_actionWorker.join();
                const DWORD targetPid = static_cast<DWORD>(pidValue);
                g_actionWorker = std::thread([targetWindow, requestId, targetPid, creationValue]() {
                    auto result = std::make_unique<ProcessActionResult>();
                    result->requestId = requestId;
                    try {
                        result->data = Utf8ToWide(aureon::RequestProcessClose(targetPid, creationValue));
                    } catch (...) {
                        result->data = L"{\"status\":\"operation_failed\"}";
                    }
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_ACTION_RESULT, 0, reinterpret_cast<LPARAM>(rawResult)))
                        delete rawResult;
                });
            } catch (...) {
                const std::wstring response = L"{\"type\":\"process-action-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"could_not_start_action\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
        } else if (type == L"terminate-process") {
            const auto pidText = ReadJsonString(message, L"pid");
            const auto creationText = ReadJsonString(message, L"creationTime");
            unsigned long long pidValue = 0;
            unsigned long long creationValue = 0;
            const bool forceConfirmed = ReadJsonBoolean(message, L"forceConfirmed");
            if (!ParseUnsignedDecimal(pidText, pidValue) || pidValue > 0xFFFFFFFFULL ||
                !ParseUnsignedDecimal(creationText, creationValue) || !forceConfirmed) {
                std::wstring response = L"{\"type\":\"process-action-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"invalid_action_request\"}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                if (g_actionWorker.joinable()) g_actionWorker.join();
                const DWORD targetPid = static_cast<DWORD>(pidValue);
                g_actionWorker = std::thread([targetWindow, requestId, targetPid, creationValue]() {
                    auto result = std::make_unique<ProcessActionResult>();
                    result->requestId = requestId;
                    try {
                        result->data = Utf8ToWide(aureon::TerminateProcessSafely(targetPid, creationValue, true));
                    } catch (...) {
                        result->data = L"{\"status\":\"operation_failed\"}";
                    }
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_ACTION_RESULT, 0, reinterpret_cast<LPARAM>(rawResult))) {
                        delete rawResult;
                    }
                });
            } catch (...) {
                std::wstring response = L"{\"type\":\"process-action-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"could_not_start_action\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
        } else if (type == L"get-hung-windows" || type == L"find-resource-users") {
            const bool hungScan = type == L"get-hung-windows";
            const auto resourcePath = ReadJsonString(message, L"path");
            if (!hungScan && (resourcePath.empty() || resourcePath.size() > 32760)) {
                const std::wstring response = L"{\"type\":\"resource-users-result\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":true,\"data\":{\"complete\":false,\"error\":\"invalid_path\",\"users\":[]}}";
                sender->PostWebMessageAsJson(response.c_str());
                return S_OK;
            }
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            try {
                std::thread& worker = hungScan ? g_hungScanWorker : g_resourceScanWorker;
                if (worker.joinable()) worker.join();
                const std::wstring capturedRequestId = requestId;
                worker = std::thread([targetWindow, capturedRequestId, resourcePath, hungScan]() {
                    auto result = std::make_unique<AppControlScanResult>();
                    result->requestId = capturedRequestId;
                    result->responseType = hungScan ? L"hung-windows-result" : L"resource-users-result";
                    try {
                        result->data = Utf8ToWide(hungScan
                            ? aureon::BuildHungWindowsJson()
                            : aureon::FindResourceUsersJson(resourcePath));
                    } catch (...) {
                        result->data = hungScan
                            ? L"{\"complete\":false,\"error\":\"scan_failed\",\"windows\":[]}"
                            : L"{\"complete\":false,\"error\":\"scan_failed\",\"users\":[]}";
                    }
                    if (result->data.empty()) result->data = L"{\"complete\":false,\"error\":\"scan_failed\"}";
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_APP_CONTROL_SCAN_RESULT, 0, reinterpret_cast<LPARAM>(rawResult)))
                        delete rawResult;
                });
            } catch (...) {
                const std::wstring responseType = hungScan ? L"hung-windows-result" : L"resource-users-result";
                const std::wstring response = L"{\"type\":\"" + responseType + L"\",\"requestId\":\"" + requestId +
                    L"\",\"ok\":false,\"error\":\"could_not_start_scan\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
        } else if (type == L"get-processes") {
            const HWND targetWindow = g_mainWindow;
            if (!targetWindow || g_shuttingDown.load()) return S_OK;
            const std::wstring capturedRequestId = requestId;
            try {
                if (g_processWorker.joinable()) g_processWorker.join();
                g_processWorker = std::thread([targetWindow, capturedRequestId]() {
                    auto result = std::make_unique<ProcessScanResult>();
                    result->requestId = capturedRequestId;
                    try {
                        result->data = Utf8ToWide(aureon::BuildProcessListJson());
                        if (result->data.empty()) result->data = L"{\"processes\":[],\"error\":\"collection_failed\"}";
                    } catch (...) {
                        result->data = L"{\"processes\":[],\"error\":\"collection_failed\"}";
                    }
                    if (g_shuttingDown.load()) return;
                    auto* rawResult = result.release();
                    if (!PostMessageW(targetWindow, WM_APP_PROCESS_RESULT, 0, reinterpret_cast<LPARAM>(rawResult))) {
                        delete rawResult;
                    }
                });
            } catch (...) {
                const std::wstring response = L"{\"type\":\"process-list-result\",\"requestId\":\"" +
                    requestId + L"\",\"ok\":false,\"error\":\"Could not start process scan\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
        } else if (type == L"get-system-info") {
            aureon::LogEvent("info", "system", "system.info.requested", "System inventory requested");            const std::wstring data = Utf8ToWide(aureon::BuildSystemInfoJson());
            if (data.empty()) {
                SendError(requestId, L"Could not collect system information");
                aureon::LogEvent("error", "system", "system.info.failed", "System inventory collection failed");
                return S_OK;
            }
            const std::wstring response = L"{\"type\":\"system-info-result\",\"requestId\":\"" +
                requestId + L"\",\"ok\":true,\"data\":" + data + L"}";
            sender->PostWebMessageAsJson(response.c_str());
        } else if (type == L"get-recent-events") {
            const std::wstring data = Utf8ToWide(aureon::ReadRecentEventsJson(50));
            const std::wstring response = L"{\"type\":\"recent-events-result\",\"requestId\":\"" +
                requestId + L"\",\"ok\":true,\"data\":" + data + L"}";
            sender->PostWebMessageAsJson(response.c_str());
        } else if (type == L"get-settings") {
            const std::wstring data = Utf8ToWide(aureon::ReadSettingsJson());
            const std::wstring response = L"{\"type\":\"settings-result\",\"requestId\":\"" +
                requestId + L"\",\"ok\":true,\"data\":" + data + L"}";
            sender->PostWebMessageAsJson(response.c_str());
        } else if (type == L"set-setting") {
            const auto key = ReadJsonString(message, L"key");
            const auto value = ReadJsonString(message, L"value");
            const bool isHotkeySetting = key == L"hotkeys.custom";
            std::wstring hotkeyError;
            bool hotkeysApplied = false;
            std::vector<GlobalHotkey> previousRegisteredHotkeys;
            if (isHotkeySetting) {
                if (g_databaseReady) {
                    previousRegisteredHotkeys = g_globalHotkeys;
                    hotkeysApplied = ApplyGlobalHotkeys(value, hotkeyError);
                } else {
                    hotkeyError = L"settings_database_unavailable";
                }
            }
            const bool saved = (!isHotkeySetting || hotkeysApplied) &&
                aureon::SetAppSetting(WideToUtf8(key), WideToUtf8(value));
            if (saved) {
                aureon::LogEvent("info", isHotkeySetting ? "hotkeys" : "settings",
                    isHotkeySetting ? "hotkeys.updated" : "settings.updated",
                    isHotkeySetting ? "Global shortcut configuration updated" : "Application preference updated");
                const std::wstring response = L"{\"type\":\"setting-result\",\"requestId\":\"" +
                    requestId + L"\",\"ok\":true,\"key\":\"" + EscapeJsonString(key) +
                    L"\",\"value\":\"" + EscapeJsonString(value) + L"\"}";
                sender->PostWebMessageAsJson(response.c_str());
            } else {
                if (isHotkeySetting && hotkeysApplied) {
                    if (!RestoreGlobalHotkeySet(previousRegisteredHotkeys)) {
                        hotkeyError = L"global_hotkey_rollback_failed";
                        aureon::LogEvent("error", "hotkeys", "hotkeys.rollback_failed", "Previous global shortcut registrations could not be fully restored");
                    }
                }
                aureon::LogEvent("warning", isHotkeySetting ? "hotkeys" : "settings",
                    isHotkeySetting ? "hotkeys.update_rejected" : "settings.update_rejected",
                    isHotkeySetting ? "Global shortcut configuration rejected" : "Application preference update rejected");
                const wchar_t* error = isHotkeySetting && !hotkeyError.empty()
                    ? hotkeyError.c_str() : L"invalid_or_unavailable_setting";
                const std::wstring response = L"{\"type\":\"setting-result\",\"requestId\":\"" +
                    requestId + L"\",\"ok\":false,\"error\":\"" + error + L"\"}";
                sender->PostWebMessageAsJson(response.c_str());
            }
        }
        return S_OK;
    }

    void ResizeWebView(HWND hwnd)
    {
        if (!g_controller) return;
        RECT bounds{};
        GetClientRect(hwnd, &bounds);
        g_controller->put_Bounds(bounds);
    }

    LRESULT CALLBACK WindowProc(HWND hwnd, UINT message, WPARAM wParam, LPARAM lParam)
    {
        switch (message) {
        case WM_CREATE:
            SetTimer(hwnd, 1, 10000, nullptr);
            return 0;
        case WM_TIMER:
            if (wParam == 1) { aureon::ActivityControlTick(); return 0; }
            return DefWindowProc(hwnd, message, wParam, lParam);
        case WM_SIZE:
            ResizeWebView(hwnd);
            return 0;
        case WM_HOTKEY: {
            const auto found = std::find_if(g_globalHotkeys.begin(), g_globalHotkeys.end(),
                [&](const GlobalHotkey& entry) { return entry.id == static_cast<int>(wParam); });
            if (found != g_globalHotkeys.end() && g_webView && !g_shuttingDown.load()) {
                if (IsIconic(hwnd)) ShowWindow(hwnd, SW_RESTORE);
                SetForegroundWindow(hwnd);
                const std::wstring response = L"{\"type\":\"global-hotkey-action\",\"action\":\"" +
                    found->action + L"\"}";
                g_webView->PostWebMessageAsJson(response.c_str());
            }
            return 0;
        }
        case WM_APP_PROCESS_RESULT: {
            std::unique_ptr<ProcessScanResult> result(reinterpret_cast<ProcessScanResult*>(lParam));
            if (result && g_webView && !g_shuttingDown.load()) {
                const std::wstring response = L"{\"type\":\"process-list-result\",\"requestId\":\"" +
                    result->requestId + L"\",\"ok\":true,\"data\":" + result->data + L"}";
                g_webView->PostWebMessageAsJson(response.c_str());
            }
            return 0;
        }
        case WM_APP_APP_CONTROL_SCAN_RESULT: {
            std::unique_ptr<AppControlScanResult> result(reinterpret_cast<AppControlScanResult*>(lParam));
            if (result && g_webView && !g_shuttingDown.load()) {
                const bool success = result->data.find(L"\"complete\":false") == std::wstring::npos;
                const bool hungPolling = result->responseType == L"hung-windows-result";
                if (!hungPolling || !success) {
                    aureon::LogEvent(success ? "info" : "warning", "app_control", "app_control.scan",
                        success ? "Application Control resource diagnostic completed" : "Application Control diagnostic scan incomplete");
                }
                const std::wstring response = L"{\"type\":\"" + result->responseType + L"\",\"requestId\":\"" +
                    result->requestId + L"\",\"ok\":true,\"data\":" + result->data + L"}";
                g_webView->PostWebMessageAsJson(response.c_str());
            }
            return 0;
        }
        case WM_APP_FILE_SCAN_RESULT: {
            std::unique_ptr<FileBrowserResult> result(reinterpret_cast<FileBrowserResult*>(lParam));
            if (result && g_webView && !g_shuttingDown.load()) {
                const std::wstring response = L"{\"type\":\"" + result->responseType + L"\",\"requestId\":\"" +
                    result->requestId + L"\",\"ok\":true,\"data\":" + result->data + L"}";
                g_webView->PostWebMessageAsJson(response.c_str());
            }
            return 0;
        }
        case WM_APP_MAINTENANCE_RESULT: {
            std::unique_ptr<MaintenanceResult> result(reinterpret_cast<MaintenanceResult*>(lParam));
            if (result && g_webView && !g_shuttingDown.load()) {
                const auto mode = ReadJsonString(result->data, L"mode");
                const bool success = mode == L"executed" || ReadJsonBoolean(result->data, L"complete");
                const char* maintenanceCategory =
                    (result->responseType == L"network-diagnostics-result" || result->responseType == L"network-probe-result") ? "network" :
                    (result->responseType == L"hardware-snapshot-result" ? "hardware" :
                    (result->responseType == L"duplicate-files-result" ? "duplicates" : "maintenance"));
                const char* maintenanceEvent =
                    result->responseType == L"disk-analysis-result" ? "disk.analysis.completed" :
                    (result->responseType == L"cleanup-result" ? "cleanup.completed" :
                    (result->responseType == L"network-probe-result" ? "network.probe.completed" :
                    (result->responseType == L"network-diagnostics-result" ? "network.diagnostics.completed" :
                    (result->responseType == L"hardware-snapshot-result" ? "hardware.snapshot.completed" :
                    (result->responseType == L"duplicate-files-result" ? "duplicates.scan.completed" : "cleanup.preview.completed")))));
                std::string maintenanceMessage = "Maintenance operation completed";
                if (result->responseType == L"cleanup-result") {
                    if (mode == L"executed") {
                        maintenanceMessage = "Очистка: в Корзину перемещено " +
                            std::to_string(ReadJsonUnsigned(result->data, L"removedFiles")) + " файлов, " +
                            std::to_string(ReadJsonUnsigned(result->data, L"removedBytes")) + " байт";
                    } else {
                        maintenanceMessage = "Предпросмотр очистки: доступно " +
                            std::to_string(ReadJsonUnsigned(result->data, L"eligibleFiles")) + " файлов, " +
                            std::to_string(ReadJsonUnsigned(result->data, L"eligibleBytes")) + " байт";
                    }
                } else if (result->responseType == L"disk-analysis-result") {
                    maintenanceMessage = "Анализ папки: " +
                        std::to_string(ReadJsonUnsigned(result->data, L"files")) + " файлов, " +
                        std::to_string(ReadJsonUnsigned(result->data, L"directories")) + " папок, " +
                        std::to_string(ReadJsonUnsigned(result->data, L"totalBytes")) + " байт";
                }
                aureon::LogEvent(success ? "info" : "warning", maintenanceCategory, maintenanceEvent,
                    maintenanceMessage);
                const std::wstring response = L"{\"type\":\"" + result->responseType + L"\",\"requestId\":\"" +
                    result->requestId + L"\",\"ok\":true,\"data\":" + result->data + L"}";
                g_webView->PostWebMessageAsJson(response.c_str());
            }
            return 0;
        }
        case WM_APP_FILE_ACTION_RESULT: {
            std::unique_ptr<FileActionResult> result(reinterpret_cast<FileActionResult*>(lParam));
            if (result && g_webView && !g_shuttingDown.load()) {
                const auto status = ReadJsonString(result->data, L"status");
                const bool deleted = status == L"deleted_to_recycle_bin";
                const bool created = status == L"created_folder";
                const bool success = deleted || created;
                aureon::LogEvent(success ? "info" : "warning", "files",
                    created ? "file.folder.created" : "file.delete.result",
                    created ? "Folder created" : (deleted ? "File moved to Recycle Bin" : "File operation did not complete"));
                const std::wstring response = L"{\"type\":\"" + result->responseType + L"\",\"requestId\":\"" +
                    result->requestId + L"\",\"ok\":true,\"data\":" + result->data + L"}";
                g_webView->PostWebMessageAsJson(response.c_str());
            }
            return 0;
        }
        case WM_APP_STARTUP_ACTION_RESULT: {
            std::unique_ptr<StartupActionResult> result(reinterpret_cast<StartupActionResult*>(lParam));
            if (result && g_webView && !g_shuttingDown.load()) {
                const auto actionStatus = ReadJsonString(result->data, L"status");
                const bool success = actionStatus == L"disabled" || actionStatus == L"restored";
                aureon::LogEvent(success ? "info" : "warning", "startup", "startup.action.result",
                    success ? "Startup entry change completed" : "Startup entry change did not complete");
                const std::wstring response = L"{\"type\":\"startup-action-result\",\"requestId\":\"" +
                    result->requestId + L"\",\"ok\":true,\"data\":" + result->data + L"}";
                g_webView->PostWebMessageAsJson(response.c_str());
            }
            return 0;
        }
        case WM_APP_STARTUP_RESULT: {
            std::unique_ptr<StartupScanResult> result(reinterpret_cast<StartupScanResult*>(lParam));
            if (result && g_webView && !g_shuttingDown.load()) {
                const std::wstring response = L"{\"type\":\"startup-list-result\",\"requestId\":\"" +
                    result->requestId + L"\",\"ok\":true,\"data\":" + result->data + L"}";
                g_webView->PostWebMessageAsJson(response.c_str());
            }
            return 0;
        }
        case WM_APP_ACTION_RESULT: {
            std::unique_ptr<ProcessActionResult> result(reinterpret_cast<ProcessActionResult*>(lParam));
            if (result && g_webView && !g_shuttingDown.load()) {
                const auto actionStatus = ReadJsonString(result->data, L"status");
                const bool actionSucceeded = actionStatus == L"graceful_closed" || actionStatus == L"force_terminated";
                aureon::LogEvent(actionSucceeded ? "info" : "warning", "process", "process.action.result",
                    actionSucceeded ? "Process close action succeeded" : "Process close action did not complete successfully");
                const std::wstring response = L"{\"type\":\"process-action-result\",\"requestId\":\"" +
                    result->requestId + L"\",\"ok\":true,\"data\":" + result->data + L"}";
                g_webView->PostWebMessageAsJson(response.c_str());
            }
            return 0;
        }
        case WM_APP_SERVICE_SCAN_RESULT: {
            std::unique_ptr<ServiceScanResult> result(reinterpret_cast<ServiceScanResult*>(lParam));
            if (result && g_webView && !g_shuttingDown.load()) {
                const std::wstring response = L"{\"type\":\"service-list-result\",\"requestId\":\"" +
                    result->requestId + L"\",\"ok\":true,\"data\":" + result->data + L"}";
                g_webView->PostWebMessageAsJson(response.c_str());
            }
            return 0;
        }
        case WM_APP_SERVICE_ACTION_RESULT: {
            std::unique_ptr<ServiceActionResult> result(reinterpret_cast<ServiceActionResult*>(lParam));
            if (result && g_webView && !g_shuttingDown.load()) {
                const auto actionStatus = ReadJsonString(result->data, L"status");
                const bool success = actionStatus == L"started" || actionStatus == L"stopped" ||
                    actionStatus == L"restarted" || actionStatus == L"startup_changed" ||
                    actionStatus == L"startup_restored" || actionStatus == L"already_running" ||
                    actionStatus == L"already_stopped" || actionStatus == L"start_type_unchanged";
                aureon::LogEvent(success ? "info" : "warning", "services", "service.action.result",
                    success ? "Windows service action completed" : "Windows service action did not complete");
                const std::wstring response = L"{\"type\":\"service-action-result\",\"requestId\":\"" +
                    result->requestId + L"\",\"ok\":true,\"data\":" + result->data + L"}";
                g_webView->PostWebMessageAsJson(response.c_str());
            }
            return 0;
        }
        case WM_DESTROY:
            KillTimer(hwnd, 1);
            aureon::ShutdownActivityControl();
            g_shuttingDown.store(true);
            for (const auto& entry : g_globalHotkeys) UnregisterHotKey(hwnd, entry.id);
            g_globalHotkeys.clear();
            if (g_processWorker.joinable()) g_processWorker.join();
            if (g_actionWorker.joinable()) g_actionWorker.join();
            if (g_startupWorker.joinable()) g_startupWorker.join();
            if (g_startupActionWorker.joinable()) g_startupActionWorker.join();
            if (g_serviceWorker.joinable()) g_serviceWorker.join();
            if (g_serviceActionWorker.joinable()) g_serviceActionWorker.join();
            if (g_hungScanWorker.joinable()) g_hungScanWorker.join();
            if (g_resourceScanWorker.joinable()) g_resourceScanWorker.join();
            if (g_fileScanWorker.joinable()) g_fileScanWorker.join();
            if (g_fileActionWorker.joinable()) g_fileActionWorker.join();
            if (g_maintenanceWorker.joinable()) g_maintenanceWorker.join();
            {
                MSG pending{};
                while (PeekMessageW(&pending, hwnd, WM_APP_PROCESS_RESULT, WM_APP_MAINTENANCE_RESULT, PM_REMOVE)) {
                    if (pending.message == WM_APP_PROCESS_RESULT)
                        delete reinterpret_cast<ProcessScanResult*>(pending.lParam);
                    else if (pending.message == WM_APP_ACTION_RESULT)
                        delete reinterpret_cast<ProcessActionResult*>(pending.lParam);
                    else if (pending.message == WM_APP_STARTUP_RESULT)
                        delete reinterpret_cast<StartupScanResult*>(pending.lParam);
                    else if (pending.message == WM_APP_STARTUP_ACTION_RESULT)
                        delete reinterpret_cast<StartupActionResult*>(pending.lParam);
                    else if (pending.message == WM_APP_SERVICE_SCAN_RESULT)
                        delete reinterpret_cast<ServiceScanResult*>(pending.lParam);
                    else if (pending.message == WM_APP_SERVICE_ACTION_RESULT)
                        delete reinterpret_cast<ServiceActionResult*>(pending.lParam);
                    else if (pending.message == WM_APP_APP_CONTROL_SCAN_RESULT)
                        delete reinterpret_cast<AppControlScanResult*>(pending.lParam);
                    else if (pending.message == WM_APP_FILE_SCAN_RESULT)
                        delete reinterpret_cast<FileBrowserResult*>(pending.lParam);
                    else if (pending.message == WM_APP_FILE_ACTION_RESULT)
                        delete reinterpret_cast<FileActionResult*>(pending.lParam);
                    else if (pending.message == WM_APP_MAINTENANCE_RESULT)
                        delete reinterpret_cast<MaintenanceResult*>(pending.lParam);
                }            }
            aureon::LogEvent("info", "application", "application.closed", "AUREON window closed");
            g_webView.Reset();
            g_controller.Reset();
            aureon::CloseDatabase();
            PostQuitMessage(0);
            return 0;
        default:
            return DefWindowProc(hwnd, message, wParam, lParam);
        }
    }

    void InitializeWebView(HWND hwnd)
    {
        const HRESULT result = CreateCoreWebView2EnvironmentWithOptions(
            nullptr, nullptr, nullptr,
            Callback<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler>(
                [hwnd](HRESULT envResult, ICoreWebView2Environment* environment) -> HRESULT {
                    if (FAILED(envResult) || !environment) return envResult;
                    return environment->CreateCoreWebView2Controller(
                        hwnd,
                        Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(
                            [hwnd](HRESULT controllerResult, ICoreWebView2Controller* controller) -> HRESULT {
                                if (FAILED(controllerResult) || !controller) return controllerResult;
                                g_controller = controller;
                                g_controller->get_CoreWebView2(&g_webView);
                                ResizeWebView(hwnd);
                                wchar_t executablePath[MAX_PATH]{};
                                GetModuleFileNameW(nullptr, executablePath, MAX_PATH);
                                const auto appDirectory = std::filesystem::path(executablePath).parent_path();
                                g_uiPageUrl = ToFileUrl(appDirectory / L"ui" / L"index.html");
                                EventRegistrationToken messageToken{};
                                const HRESULT handlerResult = g_webView->add_WebMessageReceived(
                                    Callback<ICoreWebView2WebMessageReceivedEventHandler>(
                                        [](ICoreWebView2* sender, ICoreWebView2WebMessageReceivedEventArgs* args) -> HRESULT {
                                            return HandleWebMessage(sender, args);
                                        }).Get(), &messageToken);
                                if (FAILED(handlerResult)) return handlerResult;
                                return g_webView->Navigate(g_uiPageUrl.c_str());
                            }).Get());
                }).Get());

        if (FAILED(result)) {
            MessageBoxW(hwnd,
                L"WebView2 could not be initialized. Install the Microsoft Edge WebView2 Runtime and restart AUREON.",
                L"AUREON — startup error", MB_ICONERROR | MB_OK);
        }
    }
}

int WINAPI wWinMain(HINSTANCE instance, HINSTANCE, PWSTR, int showCommand)
{
    const HRESULT comResult = CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED);
    if (FAILED(comResult)) return 1;

    const wchar_t CLASS_NAME[] = L"AUREON_MainWindow";
    WNDCLASSEXW wc{};
    wc.cbSize = sizeof(wc);
    wc.hInstance = instance;
    wc.lpfnWndProc = WindowProc;
    wc.lpszClassName = CLASS_NAME;
    wc.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wc.hIcon = LoadIcon(nullptr, IDI_APPLICATION);
    wc.hbrBackground = reinterpret_cast<HBRUSH>(COLOR_WINDOW + 1);

    if (!RegisterClassExW(&wc)) {
        CoUninitialize();
        return 1;
    }

    const bool activityStoreReady = aureon::InitializeActivityControl();
    g_databaseReady = aureon::InitializeDatabase();
    if (!g_databaseReady) {
        MessageBoxW(nullptr, L"Не удалось открыть локальную базу данных AUREON. Журнал событий будет недоступен.",
            L"AUREON — предупреждение", MB_ICONWARNING | MB_OK);
    } else {
        aureon::LogEvent("info", "application", "application.started", "AUREON native host started");
        if (!activityStoreReady) aureon::LogEvent("warning", "activity", "activity.store.unavailable", "Activity tracking storage could not be opened");
    }

    HWND hwnd = CreateWindowExW(
        0, CLASS_NAME, L"AUREON — Universal Windows Control Center",
        WS_OVERLAPPEDWINDOW, CW_USEDEFAULT, CW_USEDEFAULT, 1440, 900,
        nullptr, nullptr, instance, nullptr);
    if (!hwnd) {
        aureon::ShutdownActivityControl();
        aureon::CloseDatabase();
        CoUninitialize();
        return 1;
    }

    g_mainWindow = hwnd;
    ShowWindow(hwnd, showCommand);
    UpdateWindow(hwnd);
    InitializeWebView(hwnd);

    MSG message{};
    while (GetMessageW(&message, nullptr, 0, 0) > 0) {
        TranslateMessage(&message);
        DispatchMessageW(&message);
    }

    CoUninitialize();
    return static_cast<int>(message.wParam);
}