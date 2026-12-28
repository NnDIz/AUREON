# AUREON

**AUREON — Universal Windows Control Center**

A modular, local-first desktop application for managing Windows: system controls, personalization, startup, performance, storage analysis, maintenance, automation, diagnostics, data recovery and a local AI assistant.

> **Project status:** early foundation / pre-alpha. The repository currently contains the initial application shell and technical direction. Most Windows integrations are planned, not implemented yet.

## Product principles

- **Local-first:** core functionality runs on the user's PC. Network access is reserved for explicitly requested updates, downloads and optional model acquisition.
- **Modular:** features are separated into independently testable modules.
- **Safe by design:** read-only inspection is separated from operations that modify the system. Destructive actions require clear user confirmation.
- **Transparent:** actions, errors and automation runs are logged.
- **No false promises:** hardware telemetry, recovery success and system capabilities are reported only when actually available.

## Planned workspaces

1. Dashboard
2. System Control
3. Personalization
4. Startup Manager
5. Performance
6. Disk Analyzer
7. PC Cleaner
8. Automation Studio
9. Network
10. Applications
11. AUREON Assistant
12. Extensions & Settings
13. File Manager
14. Security Center
15. Power Manager
16. Organizer / Profiles
17. Diagnostics
18. Notifications & Event Center
19. Backup & Recovery
20. Developer Tools
21. Data Recovery

See [the roadmap](docs/ROADMAP.md) and [architecture overview](docs/ARCHITECTURE.md).

## Initial technology direction

- C++20 and Qt 6 / Qt Quick (QML)
- CMake
- Windows APIs behind isolated platform adapters
- SQLite for durable local state
- JSON for portable configuration and automation definitions
- Separate processes for expensive or failure-prone AI and background workloads

Exact minimum Windows and Qt versions will be fixed after the first build and compatibility pass.

## Build

Requirements:
- Windows 10/11 x64 (target platform)
- CMake 3.24+
- A C++20 compiler supported by Qt 6
- Qt 6 with Qt Quick and Qt Quick Controls

~~~powershell
cmake -S . -B build -DCMAKE_PREFIX_PATH="C:/Qt/6.x.x/msvc2022_64"
cmake --build build --config Release
~~~

The Qt path is an example; use the path for the Qt kit installed on your machine.

## Safety notes

- Do not write recovered files back to the source drive or partition.
- For failing drives, image the device before repeated scans where possible.
- SSD TRIM may make deleted data unrecoverable.
- AUREON must not bypass UAC, silently elevate privileges, or execute arbitrary AI-generated shell commands.
- System-changing operations must be previewed, permission-checked and logged.

## License

No license has been selected yet. Until one is added, public visibility does not grant permission to reuse, distribute or modify this code.
