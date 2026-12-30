# AUREON

**AUREON — Universal Windows Control Center**

A modular, local-first Windows desktop application for system management, personalization, maintenance, automation, diagnostics, data recovery and a local AI assistant.

> **First public release: v0.19.0 Alpha.** AUREON is an experimental Windows 10/11 x64 desktop control center. This alpha includes real native modules for system inventory, a local SQLite event journal, process monitoring and guarded termination, Startup Manager with reversible controls, Task Scheduler and Windows Services management, Application Control (hung-window detection and single-file Restart Manager diagnostics), a partial File Manager (drive/folder browsing and single-file Recycle Bin deletion), desktop wallpaper controls, local application settings, a Hotkeys workspace with a Windows shortcut reference catalogue and persistent custom in-app and global Windows shortcuts with scope changes and an emergency disable switch, and a Personalization workspace with native desktop wallpaper selection and application. The Power workspace lists installed Windows power plans, supports confirmed switching, and provides confirmed lock, sleep, hibernate, shutdown and restart actions, and reads battery level, charging state and AC connection when Windows reports them. The Windows x64 CI build, JavaScript syntax check and portable packaging are automated. **Important:** this release has not completed end-to-end runtime testing on a representative Windows desktop. Treat system-changing features as experimental, review every confirmation carefully, and keep backups of important data.

## Current alpha release — 0.19.0

**Platform:** Windows 10/11 x64  
**Package:** portable ZIP. This first release does not include an installer.

### Install and launch

1. Download `AUREON-windows-x64.zip` from the [latest GitHub Release](https://github.com/NnDIz/AUREON/releases/latest).
2. Extract the complete archive to a normal folder. Do not run the executable from inside the ZIP.
3. Ensure the Microsoft Edge WebView2 Runtime is installed.
4. Run `aureon.exe`. Keep the adjacent `ui` folder in place; the application loads its interface from that folder.

The local database is stored at `%LOCALAPPDATA%\\AUREON\\aureon.db`. The portable package includes `AUREON-Updater.ps1` beside `aureon.exe`. In the **Обновления AUREON** workspace, choose **Запустить помощник установки**; AUREON opens the separate PowerShell helper, which downloads the latest stable Windows x64 release and its matching `.sha256` asset directly from the official repository. The helper verifies SHA-256 again, checks archive paths and required files, targets the folder containing the running AUREON copy, asks before closing AUREON, backs up the executable, UI, updater helper and local SQLite database files, applies the update, and starts the new version. If the new process exits during the startup check, it attempts to restore the previous files and database. Keep the backup until you have confirmed the app works. This is an in-app launch of a separate helper, not yet a silent or fully native one-click installer. The helper is not digitally signed, and a matching checksum does not prove publisher identity. You can also launch the script manually from PowerShell if needed.

### Included capabilities

- OS, CPU, RAM and logical-drive inventory.
- Process inventory and guarded termination with process-identity checks.
- Startup entries and scheduled startup tasks with reversible disable/restore.
- Windows Services inventory and guarded service controls.
- Hung-window detection and individual-file lock diagnostics.
- File browsing and moving one selected file to the Recycle Bin.
- Local event history and persistent application preferences.
- Searchable Windows shortcut reference and custom in-app navigation bindings.
- Offline unit converter for 12 measurement categories, including affine temperature conversion and separate SI/IEC data units.
- Local event center with search and severity filters over the latest 20 SQLite journal entries.
- GitHub Releases update checker with version comparison, release notes and official ZIP links; a separate PowerShell helper verifies the package, stages it, backs up app files and SQLite data, and attempts rollback if startup fails.
- Local AUREON workspace profiles with saved start pages.
- Developer diagnostics snapshot with JSON copy and export.

### Known limitations

- This is an **alpha preview**, not a stable Windows administration suite.
- End-to-end tests of service, startup, process, file and WebView2 UI operations on physical Windows systems are still pending.
- Some navigation workspaces are prototypes or planned; see the roadmap and module specifications.
- The File Manager is not a full Explorer replacement: recursive folder deletion and bulk copy/move are not implemented.
- Restart Manager results are not exhaustive and cannot prove that a file has no open handles.
- Hotkeys currently provide a reference catalogue and in-app bindings; global hotkey registration is not part of this release.
- No conventional installer, signed executable, silent native updater, or Windows-on-ARM build is included. The in-app update action launches a separate PowerShell helper; the complete download, apply and rollback workflow still needs end-to-end testing on a representative Windows desktop.
- Administrative permissions are not bypassed; some operations require appropriate Windows permissions.

Read [the 0.12.0 Alpha release notes](docs/RELEASE_NOTES_0.12.0.md) before using system-changing features.

## Local Settings

See [docs/SETTINGS.md](docs/SETTINGS.md) for the SQLite-backed application preferences and their validation boundaries.

## Hotkeys Manager

See [docs/HOTKEYS.md](docs/HOTKEYS.md) for the shortcut catalogue, custom in-app bindings and the current global-registration limitations.

## Windows Personalization

See [docs/PERSONALIZATION.md](docs/PERSONALIZATION.md) for the first native wallpaper controls and their current boundaries.

## Windows Power Manager

See [docs/POWER.md](docs/POWER.md) for the native power-plan inventory, confirmed switching behavior and current limitations.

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
