# AUREON 0.12.0 Alpha

First public preview of AUREON for Windows 10/11 x64.

## Included in this release

- Native C++20 / Win32 host with Microsoft Edge WebView2 UI.
- Typed, allow-listed WebView2 bridge; no arbitrary shell or PowerShell endpoint.
- Windows system inventory for OS, CPU, RAM and logical volumes.
- SQLite database in the current user's Local AppData, with versioned schema and bounded event history.
- Process inventory with CPU/memory data and guarded termination that revalidates PID, process creation time and critical-process status.
- Startup Manager for Run/RunOnce registry entries and Startup folders, with reversible disable/restore.
- Task Scheduler startup-task inventory and reversible enable/disable with identity-checked backups.
- Windows Services inventory and guarded controls with reversible startup-type changes.
- Application Control: persistent hung-window detection, graceful close request, separately confirmed force termination, and Restart Manager diagnostics for one file.
- Partial File Manager: drive and directory browsing, protected-path checks, single-file Recycle Bin deletion, and blocker diagnostics after a failed delete.
- Settings: local persistence of accent color, density, animations, startup workspace and in-app notifications.
- Hotkeys: searchable Windows shortcut reference catalogue and persistent custom in-app navigation bindings.

## Requirements

- Windows 10 or Windows 11, 64-bit.
- Microsoft Edge WebView2 Runtime.
- Standard user account for read-only inspection; some system operations require appropriate Windows permissions.

## Install

Download and extract `AUREON-windows-x64.zip`. Keep `aureon.exe` and the adjacent `ui` directory together, then run `aureon.exe`.

## Important alpha limitations

- The release build must pass automated Windows x64 compilation, JavaScript syntax validation and portable packaging in GitHub Actions. This does **not** prove that every feature works correctly on all Windows configurations.
- The application has not completed end-to-end runtime and integration testing on a representative physical Windows desktop.
- System-changing operations are experimental. Read each confirmation carefully and keep backups.
- The File Manager is not a full Explorer replacement and does not support recursive directory deletion or bulk operations.
- Restart Manager file-use results are not exhaustive.
- Hotkeys in this release do not register global system-wide shortcuts.
- Several planned workspaces remain prototypes or are not implemented. See `docs/ROADMAP.md`.
- No installer, code signing, automatic updater, or Windows-on-ARM build is provided.

## Feedback

Report reproducible bugs through the repository's GitHub Issues. Include Windows version/build, steps to reproduce, and relevant AUREON event details. Do not post passwords, tokens, or other secrets.

## License

No open-source license has been selected for the repository yet. The source code is therefore not granted for reuse or redistribution under an open-source license.
