#define UNICODE
#define _UNICODE

#include "task_scheduler_manager.h"

#include <windows.h>
#include <taskschd.h>
#include <wrl/client.h>
#include <oleauto.h>
#include <algorithm>
#include <cstdint>
#include <cwchar>
#include <iomanip>
#include <iterator>
#include <sstream>
#include <string>
#include <vector>

using Microsoft::WRL::ComPtr;

namespace aureon {
namespace {
constexpr wchar_t kBackupRoot[] = L"Software\\AUREON\\TaskSchedulerBackups";
constexpr size_t kMaxTasks = 3000;

struct ComApartment {
    HRESULT result = CoInitializeEx(nullptr, COINIT_MULTITHREADED);
    ~ComApartment() { if (SUCCEEDED(result)) CoUninitialize(); }
    bool ready() const { return SUCCEEDED(result) || result == RPC_E_CHANGED_MODE; }
};

struct TaskEntry {
    std::wstring path, name, trigger, command, author, state, token;
    bool enabled = false;
    bool protectedTask = false;
};

struct BackupEntry {
    std::wstring token, path, name, trigger, command;
    bool canRestore = false;
};

std::wstring BstrText(BSTR value) {
    if (!value) return {};
    std::wstring result(value, SysStringLen(value));
    SysFreeString(value);
    return result;
}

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

std::wstring Result(const wchar_t* status) {
    return L"{\"status\":\"" + std::wstring(status) + L"\"}";
}

bool ValidTaskToken(const std::wstring& token) {
    if (token.size() != 21 || token.compare(0, 5, L"task-") != 0) return false;
    for (size_t i = 5; i < token.size(); ++i) {
        const wchar_t ch = token[i];
        if (!((ch >= L'0' && ch <= L'9') || (ch >= L'A' && ch <= L'F'))) return false;
    }
    return true;
}

uint64_t HashText(const std::wstring& value) {
    uint64_t hash = 14695981039346656037ULL;
    const auto* bytes = reinterpret_cast<const unsigned char*>(value.data());
    for (size_t i = 0; i < value.size() * sizeof(wchar_t); ++i) {
        hash ^= bytes[i];
        hash *= 1099511628211ULL;
    }
    return hash;
}

size_t FindInsensitive(const std::wstring& text, const std::wstring& needle, size_t start = 0) {
    if (needle.empty() || text.size() < needle.size()) return std::wstring::npos;
    for (size_t i = start; i + needle.size() <= text.size(); ++i)
        if (_wcsnicmp(text.c_str() + i, needle.c_str(), needle.size()) == 0) return i;
    return std::wstring::npos;
}

std::wstring NormalizeTaskXml(std::wstring xml) {
    const auto open = FindInsensitive(xml, L"<Enabled>");
    if (open == std::wstring::npos) return xml;
    const auto valueStart = open + 9;
    const auto close = FindInsensitive(xml, L"</Enabled>", valueStart);
    if (close != std::wstring::npos) xml.replace(valueStart, close - valueStart, L"*");
    return xml;
}

std::wstring TaskToken(const std::wstring& path, const std::wstring& xml) {
    const std::wstring identity = path + L"|" + NormalizeTaskXml(xml);
    std::wstringstream out;
    out << L"task-" << std::hex << std::uppercase << std::setw(16) << std::setfill(L'0') << HashText(identity);
    return out.str();
}

std::wstring TaskStateText(TASK_STATE state) {
    switch (state) {
    case TASK_STATE_DISABLED: return L"Отключена";
    case TASK_STATE_QUEUED: return L"В очереди";
    case TASK_STATE_RUNNING: return L"Выполняется";
    case TASK_STATE_READY: return L"Готова";
    default: return L"Неизвестно";
    }
}

bool ConnectTaskService(ComPtr<ITaskService>& service) {
    HRESULT hr = CoCreateInstance(CLSID_TaskScheduler, nullptr, CLSCTX_INPROC_SERVER,
        IID_ITaskService, reinterpret_cast<void**>(service.GetAddressOf()));
    if (FAILED(hr) || !service) return false;
    VARIANT empty;
    VariantInit(&empty);
    return SUCCEEDED(service->Connect(empty, empty, empty, empty));
}

bool ReadRegisteredTaskXml(IRegisteredTask* task, std::wstring& xml) {
    BSTR raw = nullptr;
    if (FAILED(task->get_Xml(&raw)) || !raw) return false;
    xml = BstrText(raw);
    return !xml.empty();
}

bool IsStartupTask(IRegisteredTask* task, std::wstring& triggerText) {
    triggerText.clear();
    ComPtr<ITaskDefinition> definition;
    if (FAILED(task->get_Definition(definition.GetAddressOf())) || !definition) return false;
    ComPtr<ITriggerCollection> triggers;
    if (FAILED(definition->get_Triggers(triggers.GetAddressOf())) || !triggers) return false;
    LONG count = 0;
    if (FAILED(triggers->get_Count(&count))) return false;
    bool boot = false, logon = false;
    for (LONG i = 1; i <= count; ++i) {
        ComPtr<ITrigger> trigger;
        if (FAILED(triggers->get_Item(i, trigger.GetAddressOf())) || !trigger) continue;
        TASK_TRIGGER_TYPE2 type{};
        if (FAILED(trigger->get_Type(&type))) continue;
        if (type == TASK_TRIGGER_BOOT) boot = true;
        if (type == TASK_TRIGGER_LOGON) logon = true;
    }
    if (boot) triggerText = L"Запуск системы";
    if (logon) {
        if (!triggerText.empty()) triggerText += L" · ";
        triggerText += L"Вход пользователя";
    }
    return boot || logon;
}

std::wstring TaskCommand(IRegisteredTask* task) {
    ComPtr<ITaskDefinition> definition;
    if (FAILED(task->get_Definition(definition.GetAddressOf())) || !definition) return {};
    ComPtr<IActionCollection> actions;
    if (FAILED(definition->get_Actions(actions.GetAddressOf())) || !actions) return {};
    LONG count = 0;
    if (FAILED(actions->get_Count(&count))) return {};
    std::wstring result;
    for (LONG i = 1; i <= count && i <= 16; ++i) {
        ComPtr<IAction> action;
        if (FAILED(actions->get_Item(i, action.GetAddressOf())) || !action) continue;
        TASK_ACTION_TYPE type{};
        if (FAILED(action->get_Type(&type)) || type != TASK_ACTION_EXEC) continue;
        ComPtr<IExecAction> exec;
        if (FAILED(action.As(&exec)) || !exec) continue;
        BSTR rawPath = nullptr, rawArgs = nullptr;
        exec->get_Path(&rawPath);
        exec->get_Arguments(&rawArgs);
        std::wstring path = BstrText(rawPath);
        std::wstring args = BstrText(rawArgs);
        if (!result.empty()) result += L" | ";
        result += path;
        if (!args.empty()) result += L" " + args;
    }
    return result;
}

std::wstring TaskAuthor(IRegisteredTask* task) {
    ComPtr<ITaskDefinition> definition;
    if (FAILED(task->get_Definition(definition.GetAddressOf())) || !definition) return {};
    ComPtr<IRegistrationInfo> info;
    if (FAILED(definition->get_RegistrationInfo(info.GetAddressOf())) || !info) return {};
    BSTR raw = nullptr;
    if (FAILED(info->get_Author(&raw))) return {};
    return BstrText(raw);
}

bool IsProtectedTaskPath(const std::wstring& path) {
    return path.size() >= 19 && _wcsnicmp(path.c_str(), L"\\Microsoft\\Windows\\", 19) == 0;
}

bool BuildTaskEntry(IRegisteredTask* task, TaskEntry& item) {
    BSTR rawPath = nullptr, rawName = nullptr;
    if (FAILED(task->get_Path(&rawPath)) || !rawPath) return false;
    item.path = BstrText(rawPath);
    if (FAILED(task->get_Name(&rawName)) || !rawName) return false;
    item.name = BstrText(rawName);
    std::wstring xml;
    if (item.path.empty() || !ReadRegisteredTaskXml(task, xml) || !IsStartupTask(task, item.trigger)) return false;
    item.token = TaskToken(item.path, xml);
    item.protectedTask = IsProtectedTaskPath(item.path);
    VARIANT_BOOL enabled = VARIANT_FALSE;
    if (SUCCEEDED(task->get_Enabled(&enabled))) item.enabled = enabled == VARIANT_TRUE;
    TASK_STATE state{};
    item.state = SUCCEEDED(task->get_State(&state)) ? TaskStateText(state) :
        (item.enabled ? L"Включена" : L"Отключена");
    item.command = TaskCommand(task);
    item.author = TaskAuthor(task);
    return true;
}

void EnumerateFolder(ITaskFolder* folder, int depth, std::vector<TaskEntry>& items) {
    if (!folder || depth > 12 || items.size() >= kMaxTasks) return;
    ComPtr<IRegisteredTaskCollection> tasks;
    if (SUCCEEDED(folder->GetTasks(TASK_ENUM_HIDDEN, tasks.GetAddressOf())) && tasks) {
        LONG count = 0;
        if (SUCCEEDED(tasks->get_Count(&count))) {
            for (LONG i = 1; i <= count && items.size() < kMaxTasks; ++i) {
                VARIANT index;
                VariantInit(&index);
                index.vt = VT_I4;
                index.lVal = i;
                ComPtr<IRegisteredTask> task;
                if (FAILED(tasks->get_Item(index, task.GetAddressOf())) || !task) continue;
                TaskEntry entry;
                if (BuildTaskEntry(task.Get(), entry)) items.push_back(std::move(entry));
            }
        }
    }

    ComPtr<ITaskFolderCollection> folders;
    if (FAILED(folder->GetFolders(0, folders.GetAddressOf())) || !folders) return;
    LONG count = 0;
    if (FAILED(folders->get_Count(&count))) return;
    for (LONG i = 1; i <= count && items.size() < kMaxTasks; ++i) {
        VARIANT index;
        VariantInit(&index);
        index.vt = VT_I4;
        index.lVal = i;
        ComPtr<ITaskFolder> child;
        if (SUCCEEDED(folders->get_Item(index, child.GetAddressOf())) && child)
            EnumerateFolder(child.Get(), depth + 1, items);
    }
}

bool CollectTasks(ITaskService* service, std::vector<TaskEntry>& items) {
    ComPtr<ITaskFolder> root;
    BSTR path = SysAllocString(L"\\");
    if (!path) return false;
    const HRESULT hr = service->GetFolder(path, root.GetAddressOf());
    SysFreeString(path);
    if (FAILED(hr) || !root) return false;
    EnumerateFolder(root.Get(), 0, items);
    return true;
}

std::wstring TaskParentPath(const std::wstring& path) {
    const auto slash = path.find_last_of(L'\\');
    if (slash == std::wstring::npos || slash == 0) return L"\\";
    return path.substr(0, slash);
}

std::wstring TaskLeafName(const std::wstring& path) {
    const auto slash = path.find_last_of(L'\\');
    return slash == std::wstring::npos ? path : path.substr(slash + 1);
}

bool GetTaskByPath(ITaskService* service, const std::wstring& path, ComPtr<IRegisteredTask>& task) {
    if (path.size() < 3 || path[0] != L'\\') return false;
    const auto parent = TaskParentPath(path);
    const auto leaf = TaskLeafName(path);
    BSTR folderName = SysAllocString(parent.c_str());
    BSTR taskName = SysAllocString(leaf.c_str());
    if (!folderName || !taskName) {
        SysFreeString(folderName); SysFreeString(taskName); return false;
    }
    ComPtr<ITaskFolder> folder;
    HRESULT hr = service->GetFolder(folderName, folder.GetAddressOf());
    if (SUCCEEDED(hr) && folder) hr = folder->GetTask(taskName, task.GetAddressOf());
    SysFreeString(folderName);
    SysFreeString(taskName);
    return SUCCEEDED(hr) && task;
}

bool WriteString(HKEY key, const wchar_t* name, const std::wstring& value) {
    return RegSetValueExW(key, name, 0, REG_SZ,
        reinterpret_cast<const BYTE*>(value.c_str()),
        static_cast<DWORD>((value.size() + 1) * sizeof(wchar_t))) == ERROR_SUCCESS;
}

bool ReadString(HKEY key, const wchar_t* name, std::wstring& value) {
    DWORD type = 0, size = 0;
    if (RegQueryValueExW(key, name, nullptr, &type, nullptr, &size) != ERROR_SUCCESS ||
        type != REG_SZ || size < sizeof(wchar_t) || size > 65536) return false;
    std::vector<wchar_t> buffer(size / sizeof(wchar_t) + 1, L'\0');
    if (RegQueryValueExW(key, name, nullptr, &type, reinterpret_cast<BYTE*>(buffer.data()), &size) != ERROR_SUCCESS) return false;
    value.assign(buffer.data());
    return true;
}

bool BackupExists(const std::wstring& token) {
    if (!ValidTaskToken(token)) return false;
    const std::wstring keyPath = std::wstring(kBackupRoot) + L"\\" + token;
    HKEY key = nullptr;
    const LONG status = RegOpenKeyExW(HKEY_CURRENT_USER, keyPath.c_str(), 0, KEY_QUERY_VALUE, &key);
    if (key) RegCloseKey(key);
    return status == ERROR_SUCCESS;
}

bool CreateBackup(const TaskEntry& item) {
    const std::wstring keyPath = std::wstring(kBackupRoot) + L"\\" + item.token;
    HKEY key = nullptr;
    DWORD disposition = 0;
    if (RegCreateKeyExW(HKEY_CURRENT_USER, keyPath.c_str(), 0, nullptr, 0,
        KEY_SET_VALUE | KEY_QUERY_VALUE, nullptr, &key, &disposition) != ERROR_SUCCESS) return false;
    if (disposition != REG_CREATED_NEW_KEY) {
        RegCloseKey(key);
        return false;
    }
    const bool ok = WriteString(key, L"taskPath", item.path) &&
        WriteString(key, L"name", item.name) &&
        WriteString(key, L"trigger", item.trigger) &&
        WriteString(key, L"command", item.command) &&
        WriteString(key, L"token", item.token);
    const bool flushed = ok && RegFlushKey(key) == ERROR_SUCCESS;
    RegCloseKey(key);
    if (!flushed) {
        RegDeleteTreeW(HKEY_CURRENT_USER, keyPath.c_str());
    }
    return flushed;
}

bool ReadBackup(const std::wstring& token, BackupEntry& item) {
    if (!ValidTaskToken(token)) return false;
    const std::wstring keyPath = std::wstring(kBackupRoot) + L"\\" + token;
    HKEY key = nullptr;
    if (RegOpenKeyExW(HKEY_CURRENT_USER, keyPath.c_str(), 0, KEY_QUERY_VALUE, &key) != ERROR_SUCCESS) return false;
    item.token = token;
    const bool ok = ReadString(key, L"taskPath", item.path) &&
        ReadString(key, L"name", item.name) &&
        ReadString(key, L"trigger", item.trigger) &&
        ReadString(key, L"command", item.command) &&
        ReadString(key, L"token", item.token) && item.token == token;
    RegCloseKey(key);
    return ok && item.path.size() >= 3 && item.path[0] == L'\\';
}

void DeleteBackup(const std::wstring& token) {
    if (!ValidTaskToken(token)) return;
    const std::wstring keyPath = std::wstring(kBackupRoot) + L"\\" + token;
    RegDeleteTreeW(HKEY_CURRENT_USER, keyPath.c_str());
}

void AppendTaskJson(std::wstringstream& json, bool& first, const TaskEntry& item) {
    if (!first) json << L",";
    first = false;
    json << L"{\"id\":\"" << item.token << L"\","
        << L"\"name\":\"" << JsonEscape(item.name) << L"\","
        << L"\"command\":\"" << JsonEscape(item.command) << L"\","
        << L"\"source\":\"Планировщик заданий\","
        << L"\"location\":\"" << JsonEscape(item.path) << L"\","
        << L"\"publisher\":\"Не проверен\","
        << L"\"kind\":\"task\","
        << L"\"trigger\":\"" << JsonEscape(item.trigger) << L"\","
        << L"\"author\":\"" << JsonEscape(item.author) << L"\","
        << L"\"state\":\"" << JsonEscape(item.state) << L"\","
        << L"\"enabled\":" << (item.enabled ? L"true" : L"false") << L","
        << L"\"protected\":" << (item.protectedTask ? L"true" : L"false") << L","
        << L"\"protectionReason\":\"" << (item.protectedTask ? L"Системная задача Windows" : L"") << L"\","
        << L"\"canToggle\":" << (item.enabled && !item.protectedTask ? L"true" : L"false") << L"}";
}

void AppendBackupJson(std::wstringstream& json, bool& first, const BackupEntry& item) {
    if (!first) json << L",";
    first = false;
    json << L"{\"id\":\"" << item.token << L"\","
        << L"\"name\":\"" << JsonEscape(item.name) << L"\","
        << L"\"source\":\"Планировщик заданий · " << JsonEscape(item.trigger) << L"\","
        << L"\"location\":\"" << JsonEscape(item.path) << L"\","
        << L"\"command\":\"" << JsonEscape(item.command) << L"\","
        << L"\"kind\":\"task\","
        << L"\"canRestore\":" << (item.canRestore ? L"true" : L"false") << L"}";
}

std::vector<BackupEntry> CollectBackups(const std::vector<TaskEntry>& tasks) {
    std::vector<BackupEntry> result;
    HKEY root = nullptr;
    if (RegOpenKeyExW(HKEY_CURRENT_USER, kBackupRoot, 0, KEY_ENUMERATE_SUB_KEYS | KEY_QUERY_VALUE, &root) != ERROR_SUCCESS)
        return result;
    for (DWORD i = 0; i < 4096; ++i) {
        wchar_t tokenBuffer[64]{};
        DWORD length = static_cast<DWORD>(std::size(tokenBuffer));
        const LONG status = RegEnumKeyExW(root, i, tokenBuffer, &length, nullptr, nullptr, nullptr, nullptr);
        if (status == ERROR_NO_MORE_ITEMS) break;
        if (status != ERROR_SUCCESS) continue;
        const std::wstring token(tokenBuffer, length);
        BackupEntry backup;
        if (!ReadBackup(token, backup)) continue;
        const auto found = std::find_if(tasks.begin(), tasks.end(),
            [&](const TaskEntry& task) { return task.token == token; });
        backup.canRestore = found != tasks.end();
        result.push_back(std::move(backup));
    }
    RegCloseKey(root);
    return result;
}

bool FindTaskByToken(ITaskService* service, const std::wstring& token, TaskEntry& entry,
    ComPtr<IRegisteredTask>& registeredTask) {
    std::vector<TaskEntry> tasks;
    // Search all task folders once; then reopen the matching task by its registered path.
    if (!CollectTasks(service, tasks)) return false;
    const auto found = std::find_if(tasks.begin(), tasks.end(),
        [&](const TaskEntry& item) { return item.token == token; });
    if (found == tasks.end()) return false;
    entry = *found;
    return GetTaskByPath(service, entry.path, registeredTask);
}

} // namespace

std::string BuildScheduledStartupTasksJson() {
    ComApartment apartment;
    std::vector<TaskEntry> tasks;
    bool collected = false;
    if (apartment.ready()) {
        ComPtr<ITaskService> service;
        if (ConnectTaskService(service)) collected = CollectTasks(service.Get(), tasks);
    }
    const auto backups = CollectBackups(tasks);
    std::wstringstream json;
    json << L"{\"items\":[";
    bool first = true;
    for (const auto& task : tasks) AppendTaskJson(json, first, task);
    json << L"],\"backups\":[";
    first = true;
    for (const auto& backup : backups) AppendBackupJson(json, first, backup);
    json << L"],\"complete\":" << (collected ? L"true" : L"false") << L"}";
    return WideToUtf8(json.str());
}

std::string DisableScheduledTask(const std::wstring& token) {
    if (!ValidTaskToken(token)) return WideToUtf8(Result(L"invalid_item_id"));
    ComApartment apartment;
    if (!apartment.ready()) return WideToUtf8(Result(L"task_com_unavailable"));
    ComPtr<ITaskService> service;
    if (!ConnectTaskService(service)) return WideToUtf8(Result(L"task_scheduler_unavailable"));
    TaskEntry item;
    ComPtr<IRegisteredTask> task;
    if (!FindTaskByToken(service.Get(), token, item, task)) return WideToUtf8(Result(L"item_changed_or_missing"));
    if (item.protectedTask) return WideToUtf8(Result(L"protected_task"));
    if (!item.enabled) return WideToUtf8(Result(L"task_already_disabled"));
    if (BackupExists(token)) return WideToUtf8(Result(L"backup_exists"));
    if (!CreateBackup(item)) return WideToUtf8(Result(L"backup_failed"));

    std::wstring xml;
    if (!ReadRegisteredTaskXml(task.Get(), xml) || TaskToken(item.path, xml) != token) {
        DeleteBackup(token);
        return WideToUtf8(Result(L"item_changed_or_missing"));
    }
    VARIANT_BOOL before = VARIANT_FALSE;
    if (FAILED(task->get_Enabled(&before)) || before != VARIANT_TRUE) {
        DeleteBackup(token);
        return WideToUtf8(Result(L"task_already_disabled"));
    }
    const HRESULT change = task->put_Enabled(VARIANT_FALSE);
    VARIANT_BOOL enabled = VARIANT_TRUE;
    const HRESULT verify = task->get_Enabled(&enabled);
    if (SUCCEEDED(verify) && enabled == VARIANT_FALSE)
        return WideToUtf8(Result(L"disabled"));
    if (FAILED(change)) {
        DeleteBackup(token);
        return WideToUtf8(Result(change == E_ACCESSDENIED ? L"access_denied" : L"task_disable_failed"));
    }
    return WideToUtf8(Result(L"task_state_unconfirmed"));
}

std::string RestoreScheduledTask(const std::wstring& token) {
    BackupEntry backup;
    if (!ReadBackup(token, backup)) return WideToUtf8(Result(L"backup_not_found"));
    ComApartment apartment;
    if (!apartment.ready()) return WideToUtf8(Result(L"task_com_unavailable"));
    ComPtr<ITaskService> service;
    if (!ConnectTaskService(service)) return WideToUtf8(Result(L"task_scheduler_unavailable"));
    ComPtr<IRegisteredTask> task;
    if (!GetTaskByPath(service.Get(), backup.path, task)) return WideToUtf8(Result(L"task_missing"));
    std::wstring xml;
    if (!ReadRegisteredTaskXml(task.Get(), xml) || TaskToken(backup.path, xml) != token)
        return WideToUtf8(Result(L"task_definition_changed"));
    VARIANT_BOOL enabled = VARIANT_FALSE;
    if (FAILED(task->get_Enabled(&enabled))) return WideToUtf8(Result(L"task_state_unavailable"));
    if (enabled == VARIANT_TRUE) {
        DeleteBackup(token);
        return WideToUtf8(Result(L"already_enabled"));
    }
    const HRESULT change = task->put_Enabled(VARIANT_TRUE);
    if (FAILED(change)) return WideToUtf8(Result(change == E_ACCESSDENIED ? L"access_denied" : L"task_restore_failed"));
    VARIANT_BOOL restored = VARIANT_FALSE;
    if (FAILED(task->get_Enabled(&restored)) || restored != VARIANT_TRUE)
        return WideToUtf8(Result(L"task_restore_unconfirmed"));
    DeleteBackup(token);
    return WideToUtf8(Result(L"restored"));
}
} // namespace aureon
