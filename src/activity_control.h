#pragma once

#include <string>

namespace aureon {
    bool InitializeActivityControl();
    void ShutdownActivityControl();
    void ActivityControlTick();
    std::string GetActivityOverviewJson();
    bool SetActivityTrackingEnabled(bool enabled);
    bool ClearActivityHistory();
}
