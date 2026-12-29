#pragma once

#include <string>

namespace aureon {
    // Read-only process inventory. CPU is sampled between calls and normalized to total logical CPU capacity.
    std::string BuildProcessListJson();
    std::string TerminateProcessSafely(unsigned long pid, unsigned long long expectedCreationTime, bool forceConfirmed);
}
