#pragma once

#include <string>

namespace aureon {
    std::string BuildScheduledStartupTasksJson();
    std::string DisableScheduledTask(const std::wstring& token);
    std::string RestoreScheduledTask(const std::wstring& token);
}
