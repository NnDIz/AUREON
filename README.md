# AUREON

**AUREON — Universal Windows Control Center**

A modular, local-first Windows desktop application for system management, personalization, maintenance, automation, diagnostics, data recovery and a local AI assistant.

> **Status: pre-alpha; Windows runtime validation pending.** The native WebView2 host includes Windows system inventory, a local SQLite event journal, process monitoring and guarded process termination, startup inventory and reversible startup controls, Task Scheduler inventory and reversible task controls, Windows Services inventory and guarded service controls, an Application Control workspace for persistent hung-window detection and Restart Manager file-use diagnostics, a partial native File Manager with drive browsing, single-file Recycle Bin deletion and automatic lock diagnostics, a local Settings workspace with validated SQLite-backed preferences, and a Hotkeys workspace with a categorized Windows/app shortcut reference and persistent custom in-app navigation bindings. These modules are compiled and packaged by Windows x64 CI, but their real-world service and system-operation test matrix has not yet been completed on a Windows desktop. Other management workspaces remain planned or are UI/specification prototypes; this is not yet a tested end-user release.

## Local Settings

See [docs/SETTINGS.md](docs/SETTINGS.md) for the SQLite-backed application preferences and their validation boundaries.

## Hotkeys Manager

See [docs/HOTKEYS.md](docs/HOTKEYS.md) for the shortcut catalogue, custom in-app bindings and the current global-registration limitations.

## Windows Services

See [docs/SERVICE_MANAGER.md](docs/SERVICE_MANAGER.md) for the service inventory, controls, backup and safety boundaries.

## Principles

- Local-first: core functionality runs on the PC.
- Modular: features are separated into independently testable modules.
- Safe by design: read-only inspection is separated from operations that modify Windows.
- Transparent: operations and automation runs are logged.
- Honest: no fabricated telemetry and no guarantees of deleted-data recovery.

## Planned workspaces

Dashboard; System Control; Personalization; Startup Manager; Performance; Disk Analyzer; PC Cleaner; Automation Studio; Network; Applications; **Converter**; **AUREON Vault**; **Application Control (partial)**; **File Manager (partial)**; **Hotkeys Manager (partial)**; **Activity Control**; **Weather**; AUREON Assistant; Extensions & Settings; Security Center; Power Manager; Organizer / Profiles; Diagnostics; Notifications & Event Center; Backup & Recovery; Developer Tools; Data Recovery.

See [architecture](docs/ARCHITECTURE.md), [AUREON Vault specification](docs/AUREON_VAULT.md), [Hotkeys specification](docs/HOTKEYS.md), [Application Control specification](docs/APP_CONTROL.md), [File Manager specification](docs/FILE_MANAGER.md), [Converter specification](docs/CONVERTER.md), [Activity Control specification](docs/ACTIVITY_CONTROL.md), [Weather specification](docs/WEATHER.md), [roadmap](docs/ROADMAP.md) and [security policy](SECURITY.md).

## Technology

- C++20 / Win32 for the native host and Windows integrations.
- Microsoft Edge WebView2 for rendering.
- HTML, CSS and JavaScript for the complete UI.
- CMake for builds.
- SQLite amalgamation embedded into the native host for local persistent state and event history.

## Native integration and bridge

The packaged WebView2 page communicates with a typed, allow-listed C++ bridge. Native operations run on worker threads where appropriate and return structured results to the UI thread. The bridge does not expose arbitrary shell commands, PowerShell, scripts or unrestricted filesystem access.

Implemented native capabilities include Windows system inventory; SQLite event history; process inventory and guarded process termination; reversible startup and Task Scheduler controls; Windows service inventory and guarded controls; hung-window detection; Restart Manager file-use diagnostics; and a partial File Manager. The File Manager can browse logical drives and directories, move one selected file to the Recycle Bin after confirmation, and automatically query Restart Manager if the Shell delete operation fails.

Process termination, service changes, startup changes and file deletion use separate validated operations with safety checks. The File Manager does not recursively delete directories, does not bypass Windows permissions, and does not automatically close blockers or retry deletion. See the module documents for exact limits.

SQLite is stored under the current Windows user's Local AppData; the event journal is capped at 10,000 entries and 90 days. The Windows build workflow compiles x64 and uploads a portable ZIP artifact. CI build success is not a substitute for runtime testing on a Windows desktop.
Electron is not used in the initial architecture to avoid bundling a second browser runtime.

## Build on Windows

Requirements:
- Windows 10/11 x64
- Visual Studio 2022 C++ build tools
- CMake 3.24+
- Microsoft Edge WebView2 Runtime
- Microsoft.Web.WebView2 SDK NuGet package
- Internet access during the first CMake configure to download the pinned SQLite amalgamation (or provide `SQLITE3_AMALGAMATION_DIR` explicitly)

Download/extract the SDK package, then configure with its package directory:

~~~powershell
cmake -S . -B build -DWEBVIEW2_SDK_DIR="C:/path/to/Microsoft.Web.WebView2"
# Optional: point to an already extracted SQLite amalgamation
# -DSQLITE3_AMALGAMATION_DIR="C:/path/to/sqlite-amalgamation-3500400"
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
