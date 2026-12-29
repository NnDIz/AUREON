# Startup Manager

## Implemented inventory

The «Автозагрузка Windows» workspace reads and manages entries from:

- HKCU and HKLM Run / RunOnce registry values, in both 32-bit and 64-bit views.
- Current-user and common Startup folders.
- Windows Task Scheduler folders, including hidden tasks, recursively up to the configured enumeration depth.

Task Scheduler inventory is filtered to tasks with At startup (BOOT) or At logon (LOGON) triggers. For each task the UI displays its path, trigger, current state, executable action and arguments where available. Non-executable task actions are not executed or modified by AUREON. Task author is available in the native data; publisher signature verification is not implemented.

The scan runs asynchronously and is bounded to 3,000 scheduled tasks and 12 nested folder levels. If Task Scheduler COM is unavailable, the rest of the startup inventory still loads and the UI reports the separate limitation.

## Reversible changes

### Registry entries

- The native layer re-reads the value and verifies its identity token immediately before mutation.
- Before deleting the source value, AUREON stores its exact registry value type and raw bytes, original root/key/value name, and registry view under HKCU Software\AUREON\StartupBackups.
- Backup metadata is flushed before the source value is removed.
- Restore refuses to overwrite an existing registry value and preserves the backup if a conflict or access error occurs.
- HKLM changes may require appropriate administrator permissions. No privilege escalation or bypass is attempted.

### Startup-folder entries

- Only regular, non-symlink files with supported startup extensions in the two known Startup folders are eligible.
- Before moving a file, AUREON persists its original path and file identity metadata in its own HKCU backup registry key.
- The file is moved into %LOCALAPPDATA%\AUREON\StartupBackups.
- Restore verifies the original path is still an allowed Startup-folder location, validates the backup path and file metadata, and refuses to overwrite an existing file.

### Task Scheduler

- AUREON uses the documented Task Scheduler COM interfaces; it does not invoke schtasks.exe, PowerShell, or arbitrary shell commands.
- Disabling a task changes only its registered Enabled property. The task definition, triggers, actions, arguments, principal, and schedule are not deleted or rewritten.
- Before disabling, AUREON saves the task path, display metadata, and an identity token derived from the task path and normalized XML definition under HKCU Software\AUREON\TaskSchedulerBackups. The Enabled XML value is normalized in the fingerprint so the token remains stable across the enable/disable transition.
- Before restore, the task is reopened by its registered path and its current definition fingerprint is checked against the backup. If the task definition changed or the task disappeared, restore is refused.
- Restore only sets Enabled=true; it does not overwrite the task definition. If the task was already re-enabled externally, the stale AUREON backup entry is cleared.
- Core tasks under the Microsoft\\Windows Task Scheduler folder are read-only in AUREON and are not offered for disabling. Windows permissions remain authoritative for other tasks; no permission bypass is attempted.
- Disabling a task only suppresses future trigger-based launches. It does not stop an already running instance; it can still affect application updates, maintenance, or backup schedules.

## Safety and limitations

- Every mutation requires explicit UI confirmation and runs off the UI thread.
- Native code validates opaque identifiers and rechecks the task definition before changing its enabled state.
- Successful and failed actions are written to the local event journal without logging task command lines or other sensitive metadata.
- A crash after backup metadata is flushed but before a task state change may leave an unnecessary backup record. The restore path checks current task state and definition before acting.
- Registry and file identity are revalidated before mutation. Windows does not provide an atomic compare-and-delete operation for these registry values, so a narrow race with external software remains possible.
- Task Scheduler task enumeration is not a full inventory of every possible persistence mechanism. Services, Winlogon entries, drivers, WMI event subscriptions, browser extensions, and other autostart mechanisms remain outside this module.
- Publisher signature inspection, executable reputation checks, and task security-descriptor editing are not implemented.
- Windows runtime tests for standard-user/admin permissions, protected tasks, disabled tasks, nested folders, hidden tasks, interrupted backups, and restore conflicts remain required. Successful CI compilation is not equivalent to those tests.
