#pragma once

#include <string>

namespace aureon {
    // Enumerates a directory or the available logical drives. Does not recurse.
    std::string BuildFileBrowserJson(const std::wstring& requestedPath);

    // Moves one eligible file to the Recycle Bin. If Windows refuses, automatically
    // queries Restart Manager and returns the registered users with the failure.
    std::string DeleteFileToRecycleBinJson(const std::wstring& requestedPath);
}
