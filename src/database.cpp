#define UNICODE
#define _UNICODE

#include "database.h"

#include <windows.h>
#include <shlobj.h>
#include <sqlite3.h>
#include <filesystem>
#include <algorithm>
#include <iterator>
#include <mutex>
#include <sstream>
#include <string>

namespace aureon {
namespace {
    sqlite3* g_database = nullptr;
    std::mutex g_databaseMutex;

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

    bool Execute(const char* sql)
    {
        char* error = nullptr;
        const int result = sqlite3_exec(g_database, sql, nullptr, nullptr, &error);
        if (error) sqlite3_free(error);
        return result == SQLITE_OK;
    }

    std::filesystem::path DatabasePath()
    {
        PWSTR localAppData = nullptr;
        const HRESULT result = SHGetKnownFolderPath(FOLDERID_LocalAppData, 0, nullptr, &localAppData);
        if (FAILED(result) || !localAppData) return {};
        const std::filesystem::path directory = std::filesystem::path(localAppData) / L"AUREON";
        CoTaskMemFree(localAppData);
        std::error_code error;
        std::filesystem::create_directories(directory, error);
        if (error) return {};
        return directory / L"aureon.db";
    }
}

bool InitializeDatabase()
{
    std::lock_guard<std::mutex> lock(g_databaseMutex);
    if (g_database) return true;
    const auto path = DatabasePath();
    if (path.empty()) return false;
    const int openResult = sqlite3_open16(path.c_str(), &g_database);
    if (openResult != SQLITE_OK) {
        if (g_database) sqlite3_close(g_database);
        g_database = nullptr;
        return false;
    }
    sqlite3_busy_timeout(g_database, 2500);
    int schemaVersion = 0;
    sqlite3_stmt* versionStatement = nullptr;
    if (sqlite3_prepare_v2(g_database, "PRAGMA user_version;", -1, &versionStatement, nullptr) == SQLITE_OK &&
        sqlite3_step(versionStatement) == SQLITE_ROW) {
        schemaVersion = sqlite3_column_int(versionStatement, 0);
    }
    if (versionStatement) sqlite3_finalize(versionStatement);
    if (schemaVersion > 1) {
        sqlite3_close(g_database);
        g_database = nullptr;
        return false;
    }

    if (!Execute("PRAGMA journal_mode=WAL;") ||
        !Execute("PRAGMA foreign_keys=ON;") ||
        (schemaVersion < 1 && (
            !Execute("BEGIN IMMEDIATE;") ||
            !Execute("CREATE TABLE IF NOT EXISTS app_events ("
                     "id INTEGER PRIMARY KEY AUTOINCREMENT,"
                     "occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),"
                     "severity TEXT NOT NULL CHECK(severity IN ('info','warning','error')),"
                     "category TEXT NOT NULL,"
                     "event_key TEXT NOT NULL,"
                     "message TEXT NOT NULL);") ||
            !Execute("CREATE INDEX IF NOT EXISTS idx_app_events_time ON app_events(id DESC);") ||
            !Execute("CREATE TABLE IF NOT EXISTS app_settings ("
                     "setting_key TEXT PRIMARY KEY,"
                     "setting_value TEXT NOT NULL,"
                     "updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));") ||
            !Execute("PRAGMA user_version=1;") ||
            !Execute("COMMIT;")))) {
        Execute("ROLLBACK;");
        sqlite3_close(g_database);
        g_database = nullptr;
        return false;
    }
    return true;
}

void CloseDatabase()
{
    std::lock_guard<std::mutex> lock(g_databaseMutex);
    if (g_database) {
        sqlite3_wal_checkpoint_v2(g_database, nullptr, SQLITE_CHECKPOINT_TRUNCATE, nullptr, nullptr);
        sqlite3_close(g_database);
        g_database = nullptr;
    }
}

void LogEvent(const std::string& severity,
              const std::string& category,
              const std::string& eventKey,
              const std::string& message)
{
    std::lock_guard<std::mutex> lock(g_databaseMutex);
    if (!g_database) return;
    sqlite3_stmt* statement = nullptr;
    const char* sql = "INSERT INTO app_events(severity,category,event_key,message) VALUES(?,?,?,?)";
    if (sqlite3_prepare_v2(g_database, sql, -1, &statement, nullptr) != SQLITE_OK) return;
    sqlite3_bind_text(statement, 1, severity.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(statement, 2, category.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(statement, 3, eventKey.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(statement, 4, message.c_str(), -1, SQLITE_TRANSIENT);
    const int insertResult = sqlite3_step(statement);
    sqlite3_finalize(statement);
    if (insertResult == SQLITE_DONE) {
        // Keep the journal bounded: at most 10,000 recent events and no records older than 90 days.
        Execute("DELETE FROM app_events WHERE occurred_at < strftime('%Y-%m-%dT%H:%M:%fZ','now','-90 days');");
        Execute("DELETE FROM app_events WHERE id NOT IN (SELECT id FROM app_events ORDER BY id DESC LIMIT 10000);");
    }
}

std::string ReadRecentEventsJson(int limit)
{
    std::lock_guard<std::mutex> lock(g_databaseMutex);
    if (!g_database) return "[]";
    if (limit < 1) limit = 1;
    if (limit > 50) limit = 50;
    sqlite3_stmt* statement = nullptr;
    const char* sql = "SELECT id,occurred_at,severity,category,event_key,message "
                      "FROM app_events ORDER BY id DESC LIMIT ?";
    if (sqlite3_prepare_v2(g_database, sql, -1, &statement, nullptr) != SQLITE_OK) return "[]";
    sqlite3_bind_int(statement, 1, limit);
    std::ostringstream json;
    json << "[";
    bool first = true;
    while (sqlite3_step(statement) == SQLITE_ROW) {
        if (!first) json << ",";
        first = false;
        const auto textColumn = [statement](int column) {
            const auto* value = reinterpret_cast<const char*>(sqlite3_column_text(statement, column));
            return value ? std::string(value) : std::string();
        };
        json << "{\"id\":" << sqlite3_column_int64(statement, 0)
             << ",\"occurredAt\":\"" << JsonEscape(textColumn(1))
             << "\",\"severity\":\"" << JsonEscape(textColumn(2))
             << "\",\"category\":\"" << JsonEscape(textColumn(3))
             << "\",\"eventKey\":\"" << JsonEscape(textColumn(4))
             << "\",\"message\":\"" << JsonEscape(textColumn(5)) << "\"}";
    }
    json << "]";
    sqlite3_finalize(statement);
    return json.str();
}
}

namespace aureon {

std::string ReadSettingsJson()
{
    std::lock_guard<std::mutex> lock(g_databaseMutex);
    if (!g_database) return "{}";
    struct Setting { const char* key; const char* fallback; };
    static constexpr Setting defaults[] = {
        {"appearance.accent", "violet"},
        {"appearance.density", "comfortable"},
        {"appearance.animations", "on"},
        {"general.startPage", "Главная"},
        {"notifications.enabled", "on"},
        {"hotkeys.custom", "[]"}
    };
    sqlite3_stmt* statement = nullptr;
    if (sqlite3_prepare_v2(g_database,
        "SELECT setting_value FROM app_settings WHERE setting_key=? LIMIT 1",
        -1, &statement, nullptr) != SQLITE_OK) return "{}";
    std::ostringstream json;
    json << "{";
    for (size_t i = 0; i < std::size(defaults); ++i) {
        if (i) json << ",";
        json << "\"" << defaults[i].key << "\":";
        sqlite3_reset(statement);
        sqlite3_clear_bindings(statement);
        sqlite3_bind_text(statement, 1, defaults[i].key, -1, SQLITE_STATIC);
        if (sqlite3_step(statement) == SQLITE_ROW) {
            const auto* raw = reinterpret_cast<const char*>(sqlite3_column_text(statement, 0));
            json << "\"" << JsonEscape(raw ? raw : defaults[i].fallback) << "\"";
        } else {
            json << "\"" << JsonEscape(defaults[i].fallback) << "\"";
        }
    }
    sqlite3_finalize(statement);
    json << "}";
    return json.str();
}

bool SetAppSetting(const std::string& key, const std::string& value)
{
    static constexpr const char* allowed[] = {
        "appearance.accent", "appearance.density", "appearance.animations",
        "general.startPage", "notifications.enabled", "hotkeys.custom"
    };
    const bool keyAllowed = std::any_of(std::begin(allowed), std::end(allowed),
        [&](const char* candidate) { return key == candidate; });
    const bool customHotkeys = key == "hotkeys.custom";
    if (!keyAllowed || value.empty() || value.size() > (customHotkeys ? 8192u : 64u)) return false;

    bool valueAllowed = false;
    if (key == "appearance.accent")
        valueAllowed = value == "violet" || value == "cyan" || value == "blue" || value == "green";
    else if (key == "appearance.density")
        valueAllowed = value == "comfortable" || value == "compact";
    else if (key == "appearance.animations" || key == "notifications.enabled")
        valueAllowed = value == "on" || value == "off";
    else if (key == "general.startPage")
        valueAllowed = value == "Главная" || value == "Производительность" ||
            value == "Автозагрузка" || value == "Файловый менеджер";
    else if (customHotkeys)
        valueAllowed = value.size() >= 2 && value.front() == '[' && value.back() == ']';

    if (!valueAllowed) return false;
    std::lock_guard<std::mutex> lock(g_databaseMutex);
    if (!g_database) return false;
    sqlite3_stmt* statement = nullptr;
    const char* sql =
        "INSERT INTO app_settings(setting_key,setting_value,updated_at) "
        "VALUES(?,?,strftime('%Y-%m-%dT%H:%M:%fZ','now')) "
        "ON CONFLICT(setting_key) DO UPDATE SET "
        "setting_value=excluded.setting_value,updated_at=excluded.updated_at";
    if (sqlite3_prepare_v2(g_database, sql, -1, &statement, nullptr) != SQLITE_OK) return false;
    sqlite3_bind_text(statement, 1, key.c_str(), static_cast<int>(key.size()), SQLITE_TRANSIENT);
    sqlite3_bind_text(statement, 2, value.c_str(), static_cast<int>(value.size()), SQLITE_TRANSIENT);
    const bool success = sqlite3_step(statement) == SQLITE_DONE;
    sqlite3_finalize(statement);
    return success;
}

} // namespace aureon
