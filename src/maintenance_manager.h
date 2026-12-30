#pragma once

#include <string>

namespace aureon {
    // Read-only recursive scan. Does not follow reparse points and has a hard entry limit.
    std::string BuildDiskAnalysisJson(const std::wstring& requestedPath);
    // Preview and execute only for aged files inside the current user's approved cache/temp roots.
    std::string BuildCleanupPreviewJson();
    std::string ExecuteSafeCleanupJson();
    // Read-only inventory of installed desktop applications from Windows uninstall registry keys.
    std::string BuildInstalledAppsJson();
}
