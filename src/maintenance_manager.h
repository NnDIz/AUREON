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
    // Read-only Windows network adapter, DNS, gateway and connectivity diagnostics.
    std::string BuildNetworkDiagnosticsJson();
    // Resolves a user-entered host and performs four bounded IPv4 ICMP echo attempts.
    std::string BuildNetworkProbeJson(const std::wstring& requestedHost);
    // Read-only CPU, memory and fixed-volume snapshot. Temperature is reported only when a supported sensor API is available.
    std::string BuildHardwareSnapshotJson();
    // Read-only duplicate scan; groups candidates by size then SHA-256, with bounded traversal.
    std::string BuildDuplicateFinderJson(const std::wstring& requestedPath);
}
