#pragma once

#include <string>
#include <vector>

namespace aureon {
    struct PowerPlan {
        std::wstring id;
        std::wstring name;
        bool active = false;
    };

    std::string BuildPowerPlansJson();
    std::string BuildBatteryStatusJson();
    std::string SetActivePowerPlanJson(const std::wstring& planId);
    bool ExecutePowerAction(const std::wstring& action, std::wstring& error);
}
