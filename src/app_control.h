#pragma once

#include <string>

namespace aureon {
    // Enumerates visible top-level windows and reports windows that remain unresponsive
    // beyond the persistence threshold. The scan is bounded and does not send blocking messages.
    std::string BuildHungWindowsJson();

    // Uses Windows Restart Manager to identify applications/services registered against one file.
    // Directories are intentionally rejected; callers should select the exact locked file.
    std::string FindResourceUsersJson(const std::wstring& resourcePath);

    // Sends WM_CLOSE to the selected process's top-level windows after revalidating its identity.
    std::string RequestProcessClose(unsigned long pid, unsigned long long expectedCreationTime);
}
