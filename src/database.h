#pragma once

#include <string>

namespace aureon {
    bool InitializeDatabase();
    void CloseDatabase();
    void LogEvent(const std::string& severity,
                  const std::string& category,
                  const std::string& eventKey,
                  const std::string& message);
    std::string ReadRecentEventsJson(int limit = 20);
    std::string ReadSettingsJson();
    bool SetAppSetting(const std::string& key, const std::string& value);
}
