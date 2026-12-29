#define UNICODE
#define _UNICODE

#include "service_manager.h"
#include "database.h"

#include <windows.h>
#include <bcrypt.h>
#include <winsvc.h>
#include <algorithm>
#include <cstdint>
#include <cwchar>
#include <iterator>
#include <sstream>
#include <string>
#include <vector>

namespace aureon {
namespace {
    constexpr wchar_t kBackupRoot[] = L"Software\\AUREON\\ServiceBackups";

    struct ServiceConfig {
        std::wstring name;
        std::wstring displayName;
        std::wstring description;
        std::wstring binaryPath;
        std::wstring account;
        std::wstring startType;
        std::wstring state;
        std::wstring dependencies;
        DWORD startValue = SERVICE_DEMAND_START;
        DWORD stateValue = SERVICE_STOPPED;
        DWORD processId = 0;
        bool delayed = false;
        bool protectedService = false;
    };

    std::wstring JsonEscape(const std::wstring& value) {
        std::wostringstream out;
        for (const wchar_t ch : value) {
            switch (ch) {
            case L'"': out << L"\\\""; break;
            case L'\\': out << L"\\\\"; break;
            case L'\b': out << L"\\b"; break;
            case L'\f': out << L"\\f"; break;
            case L'\n': out << L"\\n"; break;
            case L'\r': out << L"\\r"; break;
            case L'\t': out << L"\\t"; break;
            default:
                if (ch < 0x20) {
                    const wchar_t hex[] = L"0123456789abcdef";
                    out << L"\\u00" << hex[(ch >> 4) & 0xf] << hex[ch & 0xf];
                } else out << ch;
            }
        }
        return out.str();
    }

    std::string WideToUtf8(const std::wstring& value) {
        if (value.empty()) return {};
        const int size = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), nullptr, 0, nullptr, nullptr);
        if (size <= 0) return {};
        std::string result(static_cast<size_t>(size), '\0');
        WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), result.data(), size, nullptr, nullptr);
        return result;
    }

    std::wstring StartTypeName(DWORD value) {
        switch (value) {
        case SERVICE_AUTO_START: return L"Автоматически";
        case SERVICE_DEMAND_START: return L"Вручную";
        case SERVICE_DISABLED: return L"Отключена";
        case SERVICE_BOOT_START: return L"Загрузка системы";
        case SERVICE_SYSTEM_START: return L"Запуск ядра";
        default: return L"Неизвестно";
        }
    }

    std::wstring StateName(DWORD value) {
        switch (value) {
        case SERVICE_STOPPED: return L"Остановлена";
        case SERVICE_START_PENDING: return L"Запускается";
        case SERVICE_STOP_PENDING: return L"Останавливается";
        case SERVICE_RUNNING: return L"Работает";
        case SERVICE_CONTINUE_PENDING: return L"Возобновляется";
        case SERVICE_PAUSE_PENDING: return L"Приостанавливается";
        case SERVICE_PAUSED: return L"Приостановлена";
        default: return L"Неизвестно";
        }
    }

    bool IsProtected(const std::wstring& name) {
        static const wchar_t* const names[] = {
            L"RpcSs", L"DcomLaunch", L"RpcEptMapper", L"PlugPlay",
            L"EventLog", L"SamSs", L"LSM", L"ProfSvc", L"Schedule",
            L"WinDefend", L"WdNisSvc", L"BFE", L"MpsSvc", L"Power",
            L"CryptSvc", L"TrustedInstaller", L"CoreMessagingRegistrar",
            L"BrokerInfrastructure", L"SystemEventsBroker", L"gpsvc",
            L"nsi", L"Dhcp", L"NSI", L"LanmanWorkstation"
        };
        return std::any_of(std::begin(names), std::end(names),
            [&name](const wchar_t* item) { return _wcsicmp(name.c_str(), item) == 0; });
    }

    std::wstring TokenFor(const std::wstring& name) {
        BCRYPT_ALG_HANDLE algorithm = nullptr;
        BCRYPT_HASH_HANDLE hash = nullptr;
        if (BCryptOpenAlgorithmProvider(&algorithm, BCRYPT_SHA256_ALGORITHM, nullptr, 0) < 0)
            return {};
        DWORD objectLength = 0, hashLength = 0, returned = 0;
        bool ok = BCryptGetProperty(algorithm, BCRYPT_OBJECT_LENGTH,
            reinterpret_cast<PUCHAR>(&objectLength), sizeof(objectLength), &returned, 0) >= 0 &&
            BCryptGetProperty(algorithm, BCRYPT_HASH_LENGTH,
            reinterpret_cast<PUCHAR>(&hashLength), sizeof(hashLength), &returned, 0) >= 0 &&
            hashLength == 32;
        std::vector<BYTE> object(objectLength);
        std::vector<BYTE> digest(hashLength);
        if (ok) ok = BCryptCreateHash(algorithm, &hash, object.data(), objectLength, nullptr, 0, 0) >= 0;
        if (ok) ok = BCryptHashData(hash,
            reinterpret_cast<PUCHAR>(const_cast<wchar_t*>(name.data())),
            static_cast<ULONG>(name.size() * sizeof(wchar_t)), 0) >= 0;
        if (ok) ok = BCryptFinishHash(hash, digest.data(), hashLength, 0) >= 0;
        if (hash) BCryptDestroyHash(hash);
        BCryptCloseAlgorithmProvider(algorithm, 0);
        if (!ok) return {};
        const wchar_t hex[] = L"0123456789abcdef";
        std::wstring token = L"svc-";
        token.reserve(68);
        for (const BYTE byte : digest) {
            token.push_back(hex[(byte >> 4) & 0xf]);
            token.push_back(hex[byte & 0xf]);
        }
        return token;
    }

    bool ReadConfig(SC_HANDLE service, ServiceConfig& item) {
        DWORD needed = 0;
        QueryServiceConfigW(service, nullptr, 0, &needed);
        if (GetLastError() != ERROR_INSUFFICIENT_BUFFER || needed < sizeof(QUERY_SERVICE_CONFIGW))
            return false;
        std::vector<BYTE> buffer(needed);
        auto* config = reinterpret_cast<QUERY_SERVICE_CONFIGW*>(buffer.data());
        if (!QueryServiceConfigW(service, config, needed, &needed)) return false;
        item.startValue = config->dwStartType;
        item.startType = StartTypeName(config->dwStartType);
        item.binaryPath = config->lpBinaryPathName ? config->lpBinaryPathName : L"";
        item.account = config->lpServiceStartName ? config->lpServiceStartName : L"";
        if (config->lpDependencies) {
            const wchar_t* p = config->lpDependencies;
            while (*p) {
                if (!item.dependencies.empty()) item.dependencies += L", ";
                item.dependencies += p;
                p += wcslen(p) + 1;
            }
        }
        DWORD descBytes = 0;
        QueryServiceConfig2W(service, SERVICE_CONFIG_DESCRIPTION, nullptr, 0, &descBytes);
        if (descBytes && GetLastError() == ERROR_INSUFFICIENT_BUFFER) {
            std::vector<BYTE> descBuffer(descBytes);
            if (QueryServiceConfig2W(service, SERVICE_CONFIG_DESCRIPTION, descBuffer.data(), descBytes, &descBytes)) {
                auto* description = reinterpret_cast<SERVICE_DESCRIPTIONW*>(descBuffer.data());
                if (description->lpDescription) item.description = description->lpDescription;
            }
        }
        SERVICE_DELAYED_AUTO_START_INFO delayed{};
        DWORD returned = 0;
        if (QueryServiceConfig2W(service, SERVICE_CONFIG_DELAYED_AUTO_START_INFO,
            reinterpret_cast<LPBYTE>(&delayed), sizeof(delayed), &returned))
            item.delayed = delayed.fDelayedAutostart != FALSE;
        return true;
    }

    bool ReadStatus(SC_HANDLE service, ServiceConfig& item) {
        SERVICE_STATUS_PROCESS status{};
        DWORD needed = 0;
        if (!QueryServiceStatusEx(service, SC_STATUS_PROCESS_INFO,
            reinterpret_cast<LPBYTE>(&status), sizeof(status), &needed)) return false;
        item.stateValue = status.dwCurrentState;
        item.state = StateName(status.dwCurrentState);
        item.processId = status.dwProcessId;
        return true;
    }

    bool OpenServiceForQuery(SC_HANDLE manager, const std::wstring& name,
        SC_HANDLE& service, ServiceConfig& item) {
        service = OpenServiceW(manager, name.c_str(),
            SERVICE_QUERY_CONFIG | SERVICE_QUERY_STATUS);
        if (!service) return false;
        item.name = name;
        item.protectedService = IsProtected(name);
        if (!ReadConfig(service, item) || !ReadStatus(service, item)) {
            CloseServiceHandle(service);
            service = nullptr;
            return false;
        }
        return true;
    }

    bool ReadBackupValue(HKEY key, const wchar_t* name, DWORD& value) {
        DWORD type = 0, bytes = sizeof(value);
        return RegQueryValueExW(key, name, nullptr, &type,
            reinterpret_cast<BYTE*>(&value), &bytes) == ERROR_SUCCESS &&
            type == REG_DWORD && bytes == sizeof(value);
    }

    bool ReadBackupString(HKEY key, const wchar_t* name, std::wstring& value) {
        DWORD type = 0, bytes = 0;
        if (RegQueryValueExW(key, name, nullptr, &type, nullptr, &bytes) != ERROR_SUCCESS ||
            type != REG_SZ || bytes < sizeof(wchar_t) || bytes > 65536) return false;
        std::vector<wchar_t> buffer(bytes / sizeof(wchar_t) + 1, L'\0');
        if (RegQueryValueExW(key, name, nullptr, &type,
            reinterpret_cast<BYTE*>(buffer.data()), &bytes) != ERROR_SUCCESS) return false;
        value.assign(buffer.data());
        return true;
    }

    bool WriteDword(HKEY key, const wchar_t* name, DWORD value) {
        return RegSetValueExW(key, name, 0, REG_DWORD,
            reinterpret_cast<const BYTE*>(&value), sizeof(value)) == ERROR_SUCCESS;
    }

    bool WriteString(HKEY key, const wchar_t* name, const std::wstring& value) {
        return RegSetValueExW(key, name, 0, REG_SZ,
            reinterpret_cast<const BYTE*>(value.c_str()),
            static_cast<DWORD>((value.size() + 1) * sizeof(wchar_t))) == ERROR_SUCCESS;
    }

    bool ReadBackup(const std::wstring& token, const std::wstring& expectedName,
        HKEY& key, DWORD& originalStart, DWORD& originalDelayed,
        DWORD& targetStart, DWORD& targetDelayed) {
        const std::wstring path = std::wstring(kBackupRoot) + L"\\" + token;
        if (RegOpenKeyExW(HKEY_CURRENT_USER, path.c_str(), 0, KEY_QUERY_VALUE, &key) != ERROR_SUCCESS)
            return false;
        std::wstring savedName;
        const bool ok = ReadBackupString(key, L"ServiceName", savedName) &&
            _wcsicmp(savedName.c_str(), expectedName.c_str()) == 0 &&
            ReadBackupValue(key, L"OriginalStart", originalStart) &&
            ReadBackupValue(key, L"OriginalDelayed", originalDelayed) &&
            ReadBackupValue(key, L"TargetStart", targetStart) &&
            ReadBackupValue(key, L"TargetDelayed", targetDelayed);
        if (!ok) {
            RegCloseKey(key);
            key = nullptr;
        }
        return ok;
    }

    bool SaveBackup(const ServiceConfig& item, DWORD targetStart, DWORD targetDelayed) {
        const std::wstring token = TokenFor(item.name);
        HKEY root = nullptr;
        if (RegCreateKeyExW(HKEY_CURRENT_USER, kBackupRoot, 0, nullptr, 0,
            KEY_CREATE_SUB_KEY, nullptr, &root, nullptr) != ERROR_SUCCESS) return false;
        RegCloseKey(root);
        const std::wstring path = std::wstring(kBackupRoot) + L"\\" + token;
        HKEY key = nullptr;
        DWORD disposition = 0;
        if (RegCreateKeyExW(HKEY_CURRENT_USER, path.c_str(), 0, nullptr, 0,
            KEY_SET_VALUE | KEY_QUERY_VALUE, nullptr, &key, &disposition) != ERROR_SUCCESS)
            return false;
        if (disposition != REG_CREATED_NEW_KEY) {
            RegCloseKey(key);
            return false;
        }
        const bool saved = WriteString(key, L"ServiceName", item.name) &&
            WriteString(key, L"DisplayName", item.displayName) &&
            WriteDword(key, L"OriginalStart", item.startValue) &&
            WriteDword(key, L"OriginalDelayed", item.delayed ? 1u : 0u) &&
            WriteDword(key, L"TargetStart", targetStart) &&
            WriteDword(key, L"TargetDelayed", targetDelayed) &&
            RegFlushKey(key) == ERROR_SUCCESS;
        RegCloseKey(key);
        if (!saved) RegDeleteKeyW(HKEY_CURRENT_USER, path.c_str());
        return saved;
    }

    bool BackupExists(const std::wstring& name) {
        const std::wstring token = TokenFor(name);
        const std::wstring path = std::wstring(kBackupRoot) + L"\\" + token;
        HKEY key = nullptr;
        if (RegOpenKeyExW(HKEY_CURRENT_USER, path.c_str(), 0, KEY_QUERY_VALUE, &key) != ERROR_SUCCESS)
            return false;
        std::wstring savedName;
        const bool valid = ReadBackupString(key, L"ServiceName", savedName) &&
            _wcsicmp(savedName.c_str(), name.c_str()) == 0;
        RegCloseKey(key);
        return valid;
    }

    bool DeleteBackup(const std::wstring& token) {
        const std::wstring path = std::wstring(kBackupRoot) + L"\\" + token;
        return RegDeleteKeyW(HKEY_CURRENT_USER, path.c_str()) == ERROR_SUCCESS;
    }

    bool ApplyStartConfig(SC_HANDLE service, DWORD startType, DWORD delayed) {
        if (!ChangeServiceConfigW(service, SERVICE_NO_CHANGE, startType,
            SERVICE_NO_CHANGE, nullptr, nullptr, nullptr, nullptr, nullptr, nullptr, nullptr))
            return false;
        if (startType != SERVICE_AUTO_START) return true;
        SERVICE_DELAYED_AUTO_START_INFO info{};
        info.fDelayedAutostart = delayed != 0 ? TRUE : FALSE;
        return ChangeServiceConfig2W(service, SERVICE_CONFIG_DELAYED_AUTO_START_INFO, &info) != FALSE;
    }

    bool WaitForState(SC_HANDLE service, DWORD wanted, DWORD timeoutMs) {
        const ULONGLONG deadline = GetTickCount64() + timeoutMs;
        do {
            SERVICE_STATUS_PROCESS status{};
            DWORD needed = 0;
            if (!QueryServiceStatusEx(service, SC_STATUS_PROCESS_INFO,
                reinterpret_cast<LPBYTE>(&status), sizeof(status), &needed)) return false;
            if (status.dwCurrentState == wanted) return true;
            if (status.dwCurrentState != SERVICE_START_PENDING &&
                status.dwCurrentState != SERVICE_STOP_PENDING &&
                status.dwCurrentState != SERVICE_CONTINUE_PENDING &&
                status.dwCurrentState != SERVICE_PAUSE_PENDING) return false;
            Sleep(200);
        } while (GetTickCount64() < deadline);
        return false;
    }

    std::wstring ActiveDependents(SC_HANDLE service) {
        DWORD needed = 0, count = 0;
        EnumDependentServicesW(service, SERVICE_ACTIVE, nullptr, 0, &needed, &count);
        if (GetLastError() != ERROR_MORE_DATA || needed == 0) return {};
        std::vector<BYTE> buffer(needed);
        if (!EnumDependentServicesW(service, SERVICE_ACTIVE,
            reinterpret_cast<LPENUM_SERVICE_STATUSW>(buffer.data()), needed, &needed, &count))
            return {};
        std::wstring names;
        auto* entries = reinterpret_cast<LPENUM_SERVICE_STATUSW>(buffer.data());
        for (DWORD i = 0; i < count; ++i) {
            if (!names.empty()) names += L", ";
            names += entries[i].lpDisplayName ? entries[i].lpDisplayName : entries[i].lpServiceName;
        }
        return names;
    }

    std::wstring StatusJson(const wchar_t* status, const std::wstring& detail = {}) {
        std::wostringstream out;
        out << L"{\"status\":\"" << status << L"\",\"detail\":\"" << JsonEscape(detail) << L"\"}";
        return out.str();
    }

    std::string ResultUtf8(const std::wstring& value) { return WideToUtf8(value); }

    bool ReadServiceByToken(SC_HANDLE manager, const std::wstring& token,
        std::wstring& name, SC_HANDLE& service, ServiceConfig& item) {
        if (token.size() != 68 || token.compare(0, 4, L"svc-") != 0) return false;
        for (size_t i = 4; i < token.size(); ++i)
            if (!((token[i] >= L'0' && token[i] <= L'9') ||
                  (token[i] >= L'a' && token[i] <= L'f'))) return false;
        // The token is an opaque hash. Resolve it only against the live SCM inventory.
        DWORD needed = 0, count = 0, resume = 0;
        EnumServicesStatusExW(manager, SC_ENUM_PROCESS_INFO,
            SERVICE_WIN32, SERVICE_STATE_ALL, nullptr, 0, &needed, &count, &resume, nullptr);
        if (GetLastError() != ERROR_MORE_DATA || needed == 0) return false;
        std::vector<BYTE> buffer(needed);
        if (!EnumServicesStatusExW(manager, SC_ENUM_PROCESS_INFO,
            SERVICE_WIN32, SERVICE_STATE_ALL, buffer.data(), needed, &needed, &count, &resume, nullptr))
            return false;
        auto* entries = reinterpret_cast<ENUM_SERVICE_STATUS_PROCESSW*>(buffer.data());
        for (DWORD i = 0; i < count; ++i) {
            const std::wstring candidate = entries[i].lpServiceName ? entries[i].lpServiceName : L"";
            if (TokenFor(candidate) != token) continue;
            name = candidate;
            if (OpenServiceForQuery(manager, name, service, item)) {
                item.displayName = entries[i].lpDisplayName ? entries[i].lpDisplayName : name;
                return true;
            }
            return false;
        }
        return false;
    }

    std::wstring BackupListJson() {
        HKEY root = nullptr;
        if (RegOpenKeyExW(HKEY_CURRENT_USER, kBackupRoot, 0, KEY_ENUMERATE_SUB_KEYS, &root) != ERROR_SUCCESS)
            return L"[]";
        std::wostringstream out;
        out << L"[";
        bool first = true;
        DWORD index = 0;
        wchar_t tokenBuffer[256];
        DWORD tokenLength = 256;
        while (RegEnumKeyExW(root, index++, tokenBuffer, &tokenLength, nullptr, nullptr, nullptr, nullptr) == ERROR_SUCCESS) {
            tokenLength = 256;
            const std::wstring token(tokenBuffer);
            HKEY key = nullptr;
            const std::wstring keyPath = std::wstring(kBackupRoot) + L"\\" + token;
            if (RegOpenKeyExW(HKEY_CURRENT_USER, keyPath.c_str(), 0, KEY_QUERY_VALUE, &key) != ERROR_SUCCESS) continue;
            std::wstring name, display;
            DWORD original = 0, target = 0;
            const bool valid = ReadBackupString(key, L"ServiceName", name) &&
                ReadBackupString(key, L"DisplayName", display) &&
                ReadBackupValue(key, L"OriginalStart", original) &&
                ReadBackupValue(key, L"TargetStart", target);
            RegCloseKey(key);
            if (!valid || TokenFor(name) != token) continue;
            if (!first) out << L",";
            first = false;
            out << L"{\"id\":\"" << JsonEscape(token) << L"\",\"name\":\""
                << JsonEscape(display.empty() ? name : display) << L"\",\"serviceName\":\""
                << JsonEscape(name) << L"\",\"source\":\"Резервная настройка службы\","
                << L"\"original\":\"" << JsonEscape(StartTypeName(original)) << L"\","
                << L"\"target\":\"" << JsonEscape(StartTypeName(target)) << L"\"}";
        }
        out << L"]";
        RegCloseKey(root);
        return out.str();
    }
}

std::string BuildServicesJson() {
    SC_HANDLE manager = OpenSCManagerW(nullptr, nullptr, SC_MANAGER_ENUMERATE_SERVICE | SC_MANAGER_CONNECT);
    if (!manager) return "{\"complete\":false,\"error\":\"scm_unavailable\",\"services\":[],\"backups\":[]}";
    DWORD needed = 0, count = 0, resume = 0;
    EnumServicesStatusExW(manager, SC_ENUM_PROCESS_INFO,
        SERVICE_WIN32, SERVICE_STATE_ALL, nullptr, 0, &needed, &count, &resume, nullptr);
    if (GetLastError() != ERROR_MORE_DATA || needed == 0) {
        CloseServiceHandle(manager);
        return "{\"complete\":false,\"error\":\"enumeration_failed\",\"services\":[],\"backups\":[]}";
    }
    std::vector<BYTE> buffer(needed);
    if (!EnumServicesStatusExW(manager, SC_ENUM_PROCESS_INFO,
        SERVICE_WIN32, SERVICE_STATE_ALL, buffer.data(), needed, &needed, &count, &resume, nullptr)) {
        CloseServiceHandle(manager);
        return "{\"complete\":false,\"error\":\"enumeration_failed\",\"services\":[],\"backups\":[]}";
    }
    auto* entries = reinterpret_cast<ENUM_SERVICE_STATUS_PROCESSW*>(buffer.data());
    std::wostringstream out;
    out << L"{\"complete\":true,\"services\":[";
    bool first = true;
    DWORD emitted = 0;
    for (DWORD i = 0; i < count && emitted < 4096; ++i) {
        ServiceConfig item;
        SC_HANDLE service = nullptr;
        const std::wstring name = entries[i].lpServiceName ? entries[i].lpServiceName : L"";
        if (name.empty() || TokenFor(name).empty() || !OpenServiceForQuery(manager, name, service, item)) continue;
        item.displayName = entries[i].lpDisplayName ? entries[i].lpDisplayName : item.name;
        if (!ReadStatus(service, item)) { CloseServiceHandle(service); continue; }
        CloseServiceHandle(service);
        const std::wstring token = TokenFor(item.name);
        const bool canStart = !item.protectedService && item.stateValue == SERVICE_STOPPED &&
            item.startValue != SERVICE_DISABLED;
        const bool canStop = !item.protectedService && (item.stateValue == SERVICE_RUNNING || item.stateValue == SERVICE_PAUSED);
        if (!first) out << L",";
        first = false;
        ++emitted;
        out << L"{\"id\":\"" << token << L"\",\"name\":\"" << JsonEscape(item.displayName)
            << L"\",\"serviceName\":\"" << JsonEscape(item.name)
            << L"\",\"description\":\"" << JsonEscape(item.description)
            << L"\",\"binaryPath\":\"" << JsonEscape(item.binaryPath)
            << L"\",\"account\":\"" << JsonEscape(item.account)
            << L"\",\"dependencies\":\"" << JsonEscape(item.dependencies)
            << L"\",\"startType\":\"" << JsonEscape(item.startType)
            << L"\",\"startValue\":" << item.startValue
            << L",\"delayedAutoStart\":" << (item.delayed ? L"true" : L"false")
            << L",\"state\":\"" << JsonEscape(item.state)
            << L"\",\"stateValue\":" << item.stateValue
            << L",\"processId\":" << item.processId
            << L",\"protected\":" << (item.protectedService ? L"true" : L"false")
            << L",\"canStart\":" << (canStart ? L"true" : L"false")
            << L",\"canStop\":" << (canStop ? L"true" : L"false")
            << L",\"canChangeStartup\":" << ((item.startValue == SERVICE_BOOT_START || item.startValue == SERVICE_SYSTEM_START) ? L"false" : L"true")
            << L",\"hasBackup\":" << (BackupExists(item.name) ? L"true" : L"false")
            << L"}";
    }
    out << L"],\"backups\":" << BackupListJson() << L"}";
    CloseServiceHandle(manager);
    return WideToUtf8(out.str());
}

std::string ControlServiceSafe(const std::wstring& token, const std::wstring& action) {
    SC_HANDLE manager = OpenSCManagerW(nullptr, nullptr, SC_MANAGER_CONNECT | SC_MANAGER_ENUMERATE_SERVICE);
    if (!manager) return ResultUtf8(StatusJson(L"scm_access_denied"));
    std::wstring name;
    SC_HANDLE service = nullptr;
    ServiceConfig item;
    if (!ReadServiceByToken(manager, token, name, service, item)) {
        CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"service_not_found"));
    }
    if (item.protectedService) {
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"protected_service"));
    }
    CloseServiceHandle(service);
    const DWORD actionAccess = SERVICE_QUERY_CONFIG | SERVICE_QUERY_STATUS |
        (action == L"start" ? SERVICE_START :
            (action == L"stop" ? (SERVICE_STOP | SERVICE_ENUMERATE_DEPENDENTS) :
                (SERVICE_START | SERVICE_STOP | SERVICE_ENUMERATE_DEPENDENTS)));
    service = OpenServiceW(manager, name.c_str(), actionAccess);
    if (!service) {
        CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(GetLastError() == ERROR_ACCESS_DENIED ? L"access_denied" : L"service_open_failed"));
    }
    if (action == L"start") {
        if (item.startValue == SERVICE_DISABLED) {
            CloseServiceHandle(service); CloseServiceHandle(manager);
            return ResultUtf8(StatusJson(L"service_disabled"));
        }
        if (item.stateValue == SERVICE_RUNNING) {
            CloseServiceHandle(service); CloseServiceHandle(manager);
            return ResultUtf8(StatusJson(L"already_running"));
        }
        if (item.stateValue != SERVICE_STOPPED) {
            CloseServiceHandle(service); CloseServiceHandle(manager);
            return ResultUtf8(StatusJson(L"service_busy"));
        }
        SERVICE_STATUS_PROCESS status{};
        DWORD needed = 0;
        if (!StartServiceW(service, 0, nullptr) && GetLastError() != ERROR_SERVICE_ALREADY_RUNNING) {
            const DWORD error = GetLastError();
            CloseServiceHandle(service); CloseServiceHandle(manager);
            return ResultUtf8(StatusJson(error == ERROR_ACCESS_DENIED ? L"access_denied" : L"start_failed"));
        }
        const bool ready = WaitForState(service, SERVICE_RUNNING, 15000);
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(ready ? L"started" : L"start_unconfirmed"));
    }
    if (action != L"stop" && action != L"restart") {
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"invalid_action"));
    }
    if (item.stateValue == SERVICE_STOPPED) {
        if (action == L"stop") {
            CloseServiceHandle(service); CloseServiceHandle(manager);
            return ResultUtf8(StatusJson(L"already_stopped"));
        }
    } else if (item.stateValue != SERVICE_RUNNING && item.stateValue != SERVICE_PAUSED) {
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"service_busy"));
    }
    if (item.stateValue == SERVICE_RUNNING) {
        const std::wstring dependents = ActiveDependents(service);
        if (!dependents.empty()) {
            CloseServiceHandle(service); CloseServiceHandle(manager);
            return ResultUtf8(StatusJson(L"active_dependents", dependents));
        }
        SERVICE_STATUS status{};
        if (!ControlService(service, SERVICE_CONTROL_STOP, &status)) {
            const DWORD error = GetLastError();
            CloseServiceHandle(service); CloseServiceHandle(manager);
            return ResultUtf8(StatusJson(error == ERROR_ACCESS_DENIED ? L"access_denied" : L"stop_failed"));
        }
        if (!WaitForState(service, SERVICE_STOPPED, 15000)) {
            CloseServiceHandle(service); CloseServiceHandle(manager);
            return ResultUtf8(StatusJson(L"stop_unconfirmed"));
        }
    }
    if (action == L"restart") {
        if (item.startValue == SERVICE_DISABLED) {
            CloseServiceHandle(service); CloseServiceHandle(manager);
            return ResultUtf8(StatusJson(L"stopped_but_disabled"));
        }
        if (!StartServiceW(service, 0, nullptr) && GetLastError() != ERROR_SERVICE_ALREADY_RUNNING) {
            CloseServiceHandle(service); CloseServiceHandle(manager);
            return ResultUtf8(StatusJson(L"restart_start_failed"));
        }
        const bool ready = WaitForState(service, SERVICE_RUNNING, 15000);
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(ready ? L"restarted" : L"restart_unconfirmed"));
    }
    CloseServiceHandle(service); CloseServiceHandle(manager);
    return ResultUtf8(StatusJson(L"stopped"));
}

std::string SetServiceStartupType(const std::wstring& token, const std::wstring& startupType) {
    DWORD target = SERVICE_NO_CHANGE;
    if (startupType == L"automatic" || startupType == L"automatic-delayed") target = SERVICE_AUTO_START;
    else if (startupType == L"manual") target = SERVICE_DEMAND_START;
    else if (startupType == L"disabled") target = SERVICE_DISABLED;
    else return ResultUtf8(StatusJson(L"invalid_start_type"));
    SC_HANDLE manager = OpenSCManagerW(nullptr, nullptr, SC_MANAGER_CONNECT | SC_MANAGER_ENUMERATE_SERVICE);
    if (!manager) return ResultUtf8(StatusJson(L"scm_access_denied"));
    std::wstring name;
    SC_HANDLE service = nullptr;
    ServiceConfig item;
    if (!ReadServiceByToken(manager, token, name, service, item)) {
        CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"service_not_found"));
    }
    if (item.startValue == SERVICE_BOOT_START || item.startValue == SERVICE_SYSTEM_START) {
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"unsupported_start_type"));
    }
    if (item.protectedService && target == SERVICE_DISABLED) {
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"protected_service"));
    }
    CloseServiceHandle(service);
    service = OpenServiceW(manager, name.c_str(), SERVICE_QUERY_CONFIG | SERVICE_CHANGE_CONFIG);
    if (!service) {
        CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(GetLastError() == ERROR_ACCESS_DENIED ? L"access_denied" : L"service_open_failed"));
    }
    const DWORD targetDelayed = startupType == L"automatic-delayed" ? 1u : 0u;
    if (item.startValue == target && item.delayed == (target == SERVICE_AUTO_START && targetDelayed != 0)) {
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"start_type_unchanged"));
    }
    if (BackupExists(name)) {
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"backup_exists"));
    }
    if (!SaveBackup(item, target, targetDelayed)) {
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"backup_failed"));
    }
    const bool changed = ApplyStartConfig(service, target, targetDelayed);
    ServiceConfig verify;
    verify.name = name;
    const bool verified = changed && ReadConfig(service, verify) &&
        verify.startValue == target && verify.delayed == (target == SERVICE_AUTO_START && targetDelayed != 0);
    if (!verified) {
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"startup_change_unconfirmed"));
    }
    CloseServiceHandle(service); CloseServiceHandle(manager);
    LogEvent("info", "services", "service.startup.changed", "Service startup configuration changed");
    return ResultUtf8(StatusJson(L"startup_changed"));
}

std::string RestoreServiceStartupType(const std::wstring& token) {
    SC_HANDLE manager = OpenSCManagerW(nullptr, nullptr, SC_MANAGER_CONNECT | SC_MANAGER_ENUMERATE_SERVICE);
    if (!manager) return ResultUtf8(StatusJson(L"scm_access_denied"));
    std::wstring name;
    SC_HANDLE service = nullptr;
    ServiceConfig item;
    if (!ReadServiceByToken(manager, token, name, service, item)) {
        CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"service_not_found"));
    }
    CloseServiceHandle(service);
    service = OpenServiceW(manager, name.c_str(), SERVICE_QUERY_CONFIG | SERVICE_CHANGE_CONFIG);
    if (!service) {
        CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(GetLastError() == ERROR_ACCESS_DENIED ? L"access_denied" : L"service_open_failed"));
    }
    HKEY backup = nullptr;
    DWORD originalStart = 0, originalDelayed = 0, targetStart = 0, targetDelayed = 0;
    if (!ReadBackup(token, name, backup, originalStart, originalDelayed, targetStart, targetDelayed)) {
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"backup_not_found"));
    }
    if (item.startValue != targetStart ||
        (targetStart == SERVICE_AUTO_START && item.delayed != (targetDelayed != 0))) {
        RegCloseKey(backup);
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"startup_config_changed"));
    }
    RegCloseKey(backup);
    if (!ApplyStartConfig(service, originalStart, originalDelayed)) {
        CloseServiceHandle(service); CloseServiceHandle(manager);
        return ResultUtf8(StatusJson(L"startup_restore_failed"));
    }
    ServiceConfig verify;
    verify.name = name;
    const bool verified = ReadConfig(service, verify) &&
        verify.startValue == originalStart &&
        verify.delayed == (originalStart == SERVICE_AUTO_START && originalDelayed != 0);
    CloseServiceHandle(service); CloseServiceHandle(manager);
    if (!verified) return ResultUtf8(StatusJson(L"startup_restore_unconfirmed"));
    if (!DeleteBackup(token)) return ResultUtf8(StatusJson(L"restored_backup_cleanup_failed"));
    LogEvent("info", "services", "service.startup.restored", "Service startup configuration restored");
    return ResultUtf8(StatusJson(L"startup_restored"));
}
}
