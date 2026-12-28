# AUREON

**AUREON — Universal Windows Control Center**

A modular, local-first Windows desktop application for system management, personalization, maintenance, automation, diagnostics, data recovery and a local AI assistant.

> **Status: pre-alpha foundation.** The repository contains a native WebView2 host and a responsive HTML/CSS/JavaScript interface with grouped workspace navigation, search, a system overview and dedicated module screens. Most Windows integrations are planned, not implemented yet.

## Principles

- Local-first: core functionality runs on the PC.
- Modular: features are separated into independently testable modules.
- Safe by design: read-only inspection is separated from operations that modify Windows.
- Transparent: operations and automation runs are logged.
- Honest: no fabricated telemetry and no guarantees of deleted-data recovery.

## Planned workspaces

Dashboard; System Control; Personalization; Startup Manager; Performance; Disk Analyzer; PC Cleaner; Automation Studio; Network; Applications; **Converter**; **AUREON Vault**; **Hotkeys Manager**; **Additional Features / Application Control**; **Activity Control**; **Weather**; AUREON Assistant; Extensions & Settings; File Manager; Security Center; Power Manager; Organizer / Profiles; Diagnostics; Notifications & Event Center; Backup & Recovery; Developer Tools; Data Recovery.

See [architecture](docs/ARCHITECTURE.md), [AUREON Vault specification](docs/AUREON_VAULT.md), [Hotkeys specification](docs/HOTKEYS.md), [Application Control specification](docs/APP_CONTROL.md), [Converter specification](docs/CONVERTER.md), [Activity Control specification](docs/ACTIVITY_CONTROL.md), [Weather specification](docs/WEATHER.md), [roadmap](docs/ROADMAP.md) and [security policy](SECURITY.md).

## Technology

- C++20 / Win32 for the native host and Windows integrations.
- Microsoft Edge WebView2 for rendering.
- HTML, CSS and JavaScript for the complete UI.
- CMake for builds.
- SQLite for local persistent state (integration pending).

Electron is not used in the initial architecture to avoid bundling a second browser runtime.

## Build on Windows

Requirements:
- Windows 10/11 x64
- Visual Studio 2022 C++ build tools
- CMake 3.24+
- Microsoft Edge WebView2 Runtime
- Microsoft.Web.WebView2 SDK NuGet package

Download/extract the SDK package, then configure with its package directory:

~~~powershell
cmake -S . -B build -DWEBVIEW2_SDK_DIR="C:/path/to/Microsoft.Web.WebView2"
cmake --build build --config Release
~~~

The build copies the local ui folder beside the executable. Run AUREON with that folder present.

## Safety

- The JavaScript bridge must expose only typed, allow-listed operations.
- No arbitrary shell execution from the AI assistant.
- No UAC bypass or silent elevation.
- Recovered files must be written to a different volume from the source.
- SSD TRIM and overwritten data may make recovery impossible.
- Conversion jobs operate on user-selected files and output folders; originals are never overwritten by default.
- Converter quality presets and compression controls are planned per supported codec; optional AI enhancement must be labelled as estimated reconstruction, not recovered original detail.

## License

No license has been selected yet. Public visibility alone does not grant permission to reuse, distribute or modify this code.
