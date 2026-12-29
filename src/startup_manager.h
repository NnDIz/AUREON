#pragma once

#include <string>

namespace aureon {
    // Enumerates Run/RunOnce registry entries and Startup-folder shortcuts without modifying them.
    std::string BuildStartupItemsJson();
}
