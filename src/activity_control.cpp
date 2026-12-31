#define UNICODE
#define _UNICODE

#include "activity_control.h"

#include <windows.h>
#include <shlobj.h>
#include <sqlite3.h>
#include <filesystem>
#include <string>
#include <sstream>
#include <mutex>
#include <algorithm>
#include <cstdio>
#include <cwchar>
#include <vector>
#include <utility>

namespace aureon {
namespace {
    sqlite3* g_activityDb = nullptr;
    std::mutex g_activityMutex;
    bool g_trackingEnabled = false;
    ULONGLONG g_lastTick = 0;
    struct PendingSample {
        std::wstring identity, appName, exePath;
        DWORD pid = 0;
        ULONGLONG durationMs = 0;
        std::string startedAt, endedAt;
    };
    std::vector<PendingSample> g_pendingSamples;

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

    std::string JsonEscape(const std::string& value) {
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

    std::string UtcIso8601(FILETIME fileTime) {
        SYSTEMTIME utc{};
        if (!FileTimeToSystemTime(&fileTime, &utc)) return {};
        char buffer[32]{};
        sprintf_s(buffer, "%04u-%02u-%02uT%02u:%02u:%02u.%03uZ",
            utc.wYear, utc.wMonth, utc.wDay, utc.wHour, utc.wMinute,
            utc.wSecond, utc.wMilliseconds);
        return buffer;
    }

    std::filesystem::path ActivityDatabasePath() {
        PWSTR localAppData = nullptr;
        const HRESULT result = SHGetKnownFolderPath(FOLDERID_LocalAppData, 0, nullptr, &localAppData);
        if (FAILED(result) || !localAppData) return {};
        const std::filesystem::path directory = std::filesystem::path(localAppData) / L"AUREON";
        CoTaskMemFree(localAppData);
        std::error_code error;
        std::filesystem::create_directories(directory, error);
        if (error) return {};
        return directory / L"activity.db";
    }

    bool Exec(const char* sql) {
        char* error = nullptr;
        const int result = sqlite3_exec(g_activityDb, sql, nullptr, nullptr, &error);
        if (error) sqlite3_free(error);
        return result == SQLITE_OK;
    }

    bool IsEnabledLocked() {
        sqlite3_stmt* statement = nullptr;
        if (sqlite3_prepare_v2(g_activityDb,
            "SELECT value FROM activity_settings WHERE key='collection.enabled' LIMIT 1",
            -1, &statement, nullptr) != SQLITE_OK) return false;
        bool enabled = false;
        if (sqlite3_step(statement) == SQLITE_ROW) {
            const auto* value = reinterpret_cast<const char*>(sqlite3_column_text(statement, 0));
            enabled = value && std::string(value) == "1";
        }
        sqlite3_finalize(statement);
        return enabled;
    }

    std::wstring ForegroundIdentity(std::wstring& appName, DWORD& pid, std::wstring& exePath,
                                    unsigned long long& creationTime) {
        appName.clear(); exePath.clear(); pid = 0; creationTime = 0;
        HWND foreground = GetForegroundWindow();
        if (!foreground) return {};
        DWORD processId = 0;
        GetWindowThreadProcessId(foreground, &processId);
        if (!processId) return {};
        HANDLE process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE, processId);
        if (!process) return {};
        std::wstring path(32768, L'\0');
        DWORD pathLength = static_cast<DWORD>(path.size());
        const bool pathOk = QueryFullProcessImageNameW(process, 0, path.data(), &pathLength) == TRUE;
        FILETIME created{}, exited{}, kernel{}, user{};
        const bool timeOk = GetProcessTimes(process, &created, &exited, &kernel, &user) == TRUE;
        CloseHandle(process);
        if (!pathOk || !timeOk || pathLength == 0) return {};
        path.resize(pathLength);
        const auto createdValue = (static_cast<unsigned long long>(created.dwHighDateTime) << 32) |
            created.dwLowDateTime;
        creationTime = createdValue;
        pid = processId;
        exePath = path;
        const auto slash = path.find_last_of(L"\\/");
        appName = slash == std::wstring::npos ? path : path.substr(slash + 1);
        if (_wcsicmp(appName.c_str(), L"LockApp.exe") == 0 ||
            _wcsicmp(appName.c_str(), L"LogonUI.exe") == 0 ||
            _wcsicmp(appName.c_str(), L"winlogon.exe") == 0) return {};
        std::wstringstream identity;
        identity << processId << L":" << createdValue << L":" << path;
        return identity.str();
    }

    void RecordSegmentLocked(const std::wstring& state, const std::wstring& identity,
                             const std::wstring& appName, const std::wstring& exePath,
                             DWORD pid, unsigned long long durationMs,
                             const std::string& startedAt, const std::string& endedAt) {
        if (!g_activityDb || durationMs == 0 || durationMs > 15000) return;
        sqlite3_stmt* statement = nullptr;
        const char* sql =
            "INSERT INTO activity_segments(started_at,ended_at,state,app_name,exe_path,process_id,identity,duration_ms) "
            "VALUES(?,?,?,?,?,?,?,?)";
        if (sqlite3_prepare_v2(g_activityDb, sql, -1, &statement, nullptr) != SQLITE_OK) return;
        const std::string stateUtf8 = ToUtf8(state);
        const std::string identityUtf8 = ToUtf8(identity);
        const std::string appUtf8 = ToUtf8(appName);
        const std::string pathUtf8 = ToUtf8(exePath);
        sqlite3_bind_text(statement, 1, startedAt.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(statement, 2, endedAt.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(statement, 3, stateUtf8.c_str(), -1, SQLITE_TRANSIENT);
        if (appUtf8.empty()) sqlite3_bind_null(statement, 4);
        else sqlite3_bind_text(statement, 4, appUtf8.c_str(), -1, SQLITE_TRANSIENT);
        if (pathUtf8.empty()) sqlite3_bind_null(statement, 5);
        else sqlite3_bind_text(statement, 5, pathUtf8.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_int64(statement, 6, static_cast<sqlite3_int64>(pid));
        if (identityUtf8.empty()) sqlite3_bind_null(statement, 7);
        else sqlite3_bind_text(statement, 7, identityUtf8.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_int64(statement, 8, static_cast<sqlite3_int64>(durationMs));
        sqlite3_step(statement);
        sqlite3_finalize(statement);
        Exec("DELETE FROM activity_segments WHERE id NOT IN (SELECT id FROM activity_segments ORDER BY id DESC LIMIT 20000);");
        Exec("DELETE FROM activity_segments WHERE ended_at < strftime('%Y-%m-%dT%H:%M:%fZ','now','-30 days');");
    }

    void AppendOrExtendSegmentLocked(const std::wstring& state, const std::wstring& identity,
                                     const std::wstring& appName, const std::wstring& exePath,
                                     DWORD pid, unsigned long long durationMs,
                                     const std::string& startedAt, const std::string& endedAt) {
        sqlite3_stmt* update = nullptr;
        const char* updateSql =
            "UPDATE activity_segments SET ended_at=?,duration_ms=duration_ms+? "
            "WHERE id=(SELECT id FROM activity_segments ORDER BY id DESC LIMIT 1) "
            "AND state=? AND COALESCE(identity,'')=? "
            "AND julianday(?) - julianday(ended_at) < (20.0/86400.0)";
        const std::string stateUtf8 = ToUtf8(state);
        const std::string identityUtf8 = ToUtf8(identity);
        bool extended = false;
        if (sqlite3_prepare_v2(g_activityDb, updateSql, -1, &update, nullptr) == SQLITE_OK) {
            sqlite3_bind_text(update, 1, endedAt.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_int64(update, 2, static_cast<sqlite3_int64>(durationMs));
            sqlite3_bind_text(update, 3, stateUtf8.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_text(update, 4, identityUtf8.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_text(update, 5, endedAt.c_str(), -1, SQLITE_TRANSIENT);
            extended = sqlite3_step(update) == SQLITE_DONE && sqlite3_changes(g_activityDb) > 0;
        }
        if (update) sqlite3_finalize(update);
        if (!extended)
            RecordSegmentLocked(state, identity, appName, exePath, pid, durationMs, startedAt, endedAt);
    }

    void FlushPendingAsActiveLocked() {
        for (const auto& sample : g_pendingSamples) {
            AppendOrExtendSegmentLocked(L"active", sample.identity, sample.appName, sample.exePath,
                sample.pid, sample.durationMs, sample.startedAt, sample.endedAt);
        }
        g_pendingSamples.clear();
    }

    void FlushPendingAsIdleLocked() {
        if (g_pendingSamples.empty()) return;
        ULONGLONG duration = 0;
        for (const auto& sample : g_pendingSamples) duration += sample.durationMs;
        AppendOrExtendSegmentLocked(L"idle", L"", L"", L"", 0, duration,
            g_pendingSamples.front().startedAt, g_pendingSamples.back().endedAt);
        g_pendingSamples.clear();
    }

}

bool InitializeActivityControl() {
    std::lock_guard<std::mutex> lock(g_activityMutex);
    if (g_activityDb) return true;
    const auto path = ActivityDatabasePath();
    if (path.empty()) return false;
    if (sqlite3_open16(path.c_str(), &g_activityDb) != SQLITE_OK) {
        if (g_activityDb) sqlite3_close(g_activityDb);
        g_activityDb = nullptr;
        return false;
    }
    sqlite3_busy_timeout(g_activityDb, 1500);
    if (!Exec("PRAGMA journal_mode=WAL;") ||
        !Exec("CREATE TABLE IF NOT EXISTS activity_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);") ||
        !Exec("CREATE TABLE IF NOT EXISTS activity_segments("
              "id INTEGER PRIMARY KEY AUTOINCREMENT,"
              "started_at TEXT NOT NULL,ended_at TEXT NOT NULL,"
              "state TEXT NOT NULL CHECK(state IN ('active','idle')),"
              "app_name TEXT,exe_path TEXT,process_id INTEGER NOT NULL DEFAULT 0,"
              "identity TEXT,duration_ms INTEGER NOT NULL CHECK(duration_ms>0));") ||
        !Exec("CREATE INDEX IF NOT EXISTS idx_activity_ended ON activity_segments(ended_at DESC);") ||
        !Exec("CREATE INDEX IF NOT EXISTS idx_activity_app ON activity_segments(exe_path,ended_at DESC);")) {
        sqlite3_close(g_activityDb);
        g_activityDb = nullptr;
        return false;
    }
    g_trackingEnabled = IsEnabledLocked();
    g_lastTick = 0;
    g_pendingSamples.clear();
    return true;
}

void ShutdownActivityControl() {
    std::lock_guard<std::mutex> lock(g_activityMutex);
    if (g_activityDb && g_trackingEnabled) FlushPendingAsActiveLocked();
    g_lastTick = 0;

    if (g_activityDb) {
        sqlite3_wal_checkpoint_v2(g_activityDb, nullptr, SQLITE_CHECKPOINT_PASSIVE, nullptr, nullptr);
        sqlite3_close(g_activityDb);
        g_activityDb = nullptr;
    }
}

void ActivityControlTick() {
    std::lock_guard<std::mutex> lock(g_activityMutex);
    if (!g_activityDb || !g_trackingEnabled) {
        g_lastTick = 0;
        g_pendingSamples.clear();
        return;
    }
    const ULONGLONG nowTick = GetTickCount64();
    if (g_lastTick == 0) {
        g_lastTick = nowTick;
        return;
    }
    const ULONGLONG elapsed = nowTick - g_lastTick;
    g_lastTick = nowTick;
    if (elapsed < 1000 || elapsed > 15000) {
        FlushPendingAsActiveLocked();
        return;
    }

    LASTINPUTINFO input{};
    input.cbSize = sizeof(input);
    const bool inputAvailable = GetLastInputInfo(&input) == TRUE;
    const ULONGLONG idleMs = inputAvailable
        ? static_cast<DWORD>(GetTickCount() - input.dwTime) : 0;
    const bool idle = inputAvailable && idleMs >= 5ULL * 60ULL * 1000ULL;

    FILETIME nowFileTime{};
    GetSystemTimeAsFileTime(&nowFileTime);
    ULARGE_INTEGER nowValue{};
    nowValue.LowPart = nowFileTime.dwLowDateTime;
    nowValue.HighPart = nowFileTime.dwHighDateTime;
    ULARGE_INTEGER startValue{};
    startValue.QuadPart = nowValue.QuadPart - elapsed * 10000ULL;
    FILETIME startFileTime{startValue.LowPart, startValue.HighPart};
    const auto startedAt = UtcIso8601(startFileTime);
    const auto endedAt = UtcIso8601(nowFileTime);

    if (idle) {
        FlushPendingAsIdleLocked();
        AppendOrExtendSegmentLocked(L"idle", L"", L"", L"", 0, elapsed, startedAt, endedAt);
        return;
    }

    std::wstring appName, exePath;
    DWORD pid = 0;
    unsigned long long creationTime = 0;
    const std::wstring identity = ForegroundIdentity(appName, pid, exePath, creationTime);
    if (identity.empty()) {
        FlushPendingAsActiveLocked();
        return;
    }

    if (inputAvailable && idleMs < 10000ULL) FlushPendingAsActiveLocked();
    PendingSample sample;
    sample.identity = identity;
    sample.appName = appName;
    sample.exePath = exePath;
    sample.pid = pid;
    sample.durationMs = elapsed;
    sample.startedAt = startedAt;
    sample.endedAt = endedAt;
    g_pendingSamples.push_back(std::move(sample));
    if (g_pendingSamples.size() > 32) FlushPendingAsActiveLocked();
}

std::string GetActivityOverviewJson() {
    std::lock_guard<std::mutex> lock(g_activityMutex);
    if (!g_activityDb) return "{\"complete\":false,\"error\":\"database_unavailable\"}";
    g_trackingEnabled = IsEnabledLocked();
    sqlite3_stmt* summary = nullptr;
    long long activeMs = 0, idleMs = 0;
    if (sqlite3_prepare_v2(g_activityDb,
        "SELECT COALESCE(SUM(CASE WHEN state='active' THEN duration_ms ELSE 0 END),0),"
        "COALESCE(SUM(CASE WHEN state='idle' THEN duration_ms ELSE 0 END),0) "
        "FROM activity_segments WHERE date(ended_at,'localtime')=date('now','localtime')",
        -1, &summary, nullptr) == SQLITE_OK && sqlite3_step(summary) == SQLITE_ROW) {
        activeMs = sqlite3_column_int64(summary, 0);
        idleMs = sqlite3_column_int64(summary, 1);
    }
    if (summary) sqlite3_finalize(summary);

    sqlite3_stmt* count = nullptr;
    int appCount = 0;
    if (sqlite3_prepare_v2(g_activityDb,
        "SELECT COUNT(DISTINCT exe_path) FROM activity_segments "
        "WHERE state='active' AND date(ended_at,'localtime')=date('now','localtime')",
        -1, &count, nullptr) == SQLITE_OK && sqlite3_step(count) == SQLITE_ROW)
        appCount = sqlite3_column_int(count, 0);
    if (count) sqlite3_finalize(count);

    std::ostringstream json;
    json << "{\"complete\":true,\"enabled\":" << (g_trackingEnabled ? "true" : "false")
         << ",\"activeMs\":" << activeMs << ",\"idleMs\":" << idleMs
         << ",\"appCount\":" << appCount << ",\"retentionDays\":30,\"apps\":[";
    sqlite3_stmt* apps = nullptr;
    if (sqlite3_prepare_v2(g_activityDb,
        "SELECT app_name,exe_path,SUM(duration_ms),MAX(ended_at) "
        "FROM activity_segments WHERE state='active' "
        "AND date(ended_at,'localtime')=date('now','localtime') "
        "GROUP BY exe_path ORDER BY SUM(duration_ms) DESC LIMIT 20",
        -1, &apps, nullptr) == SQLITE_OK) {
        bool first = true;
        while (sqlite3_step(apps) == SQLITE_ROW) {
            const auto textCol = [apps](int col) {
                const auto* raw = reinterpret_cast<const char*>(sqlite3_column_text(apps, col));
                return raw ? std::string(raw) : std::string();
            };
            if (!first) json << ",";
            first = false;
            json << "{\"name\":\"" << JsonEscape(textCol(0))
                 << "\",\"path\":\"" << JsonEscape(textCol(1))
                 << "\",\"durationMs\":" << sqlite3_column_int64(apps, 2)
                 << ",\"lastUsed\":\"" << JsonEscape(textCol(3)) << "\"}";
        }
    }
    if (apps) sqlite3_finalize(apps);
    json << "],\"timeline\":[";
    sqlite3_stmt* timeline = nullptr;
    if (sqlite3_prepare_v2(g_activityDb,
        "SELECT started_at,ended_at,state,app_name,duration_ms FROM activity_segments "
        "ORDER BY id DESC LIMIT 100", -1, &timeline, nullptr) == SQLITE_OK) {
        bool first = true;
        while (sqlite3_step(timeline) == SQLITE_ROW) {
            const auto textCol = [timeline](int col) {
                const auto* raw = reinterpret_cast<const char*>(sqlite3_column_text(timeline, col));
                return raw ? std::string(raw) : std::string();
            };
            if (!first) json << ",";
            first = false;
            json << "{\"startedAt\":\"" << JsonEscape(textCol(0))
                 << "\",\"endedAt\":\"" << JsonEscape(textCol(1))
                 << "\",\"state\":\"" << JsonEscape(textCol(2))
                 << "\",\"app\":\"" << JsonEscape(textCol(3))
                 << "\",\"durationMs\":" << sqlite3_column_int64(timeline, 4) << "}";
        }
    }
    if (timeline) sqlite3_finalize(timeline);
    json << "]}";
    return json.str();
}

bool SetActivityTrackingEnabled(bool enabled) {
    std::lock_guard<std::mutex> lock(g_activityMutex);
    if (!g_activityDb) return false;
    sqlite3_stmt* statement = nullptr;
    if (sqlite3_prepare_v2(g_activityDb,
        "INSERT INTO activity_settings(key,value) VALUES('collection.enabled',?) "
        "ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        -1, &statement, nullptr) != SQLITE_OK) return false;
    sqlite3_bind_text(statement, 1, enabled ? "1" : "0", -1, SQLITE_STATIC);
    const bool success = sqlite3_step(statement) == SQLITE_DONE;
    sqlite3_finalize(statement);
    if (success) {
        if (!enabled) FlushPendingAsActiveLocked();
        g_trackingEnabled = enabled;
        g_lastTick = 0;
        if (enabled) g_pendingSamples.clear();
    }
    return success;
}

bool ClearActivityHistory() {
    std::lock_guard<std::mutex> lock(g_activityMutex);
    if (!g_activityDb) return false;
    g_lastTick = 0;
    g_pendingSamples.clear();
    return Exec("BEGIN IMMEDIATE; DELETE FROM activity_segments; COMMIT;");
}

} // namespace aureon
