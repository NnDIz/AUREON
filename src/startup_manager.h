#pragma once

#include <string>

namespace aureon {
    std::string BuildStartupItemsJson();
    std::string DisableStartupItem(const std::wstring& token);
    std::string RestoreStartupItem(const std::wstring& token);
}
