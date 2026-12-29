#pragma once

#include <string>

namespace aureon {
    std::string BuildServicesJson();
    std::string ControlServiceSafe(const std::wstring& token, const std::wstring& action);
    std::string SetServiceStartupType(const std::wstring& token, const std::wstring& startupType);
    std::string RestoreServiceStartupType(const std::wstring& token);
}
