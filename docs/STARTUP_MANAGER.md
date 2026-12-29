# Startup Manager

## Current implementation

The «Автозагрузка Windows» workspace is connected to the native host and performs an asynchronous, read-only inventory.

### Sources currently enumerated

- `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
- `HKCU\Software\Microsoft\Windows\CurrentVersion\RunOnce`
- `HKLM\Software\Microsoft\Windows\CurrentVersion\Run`
- `HKLM\Software\Microsoft\Windows\CurrentVersion\RunOnce`
- Both 32-bit and 64-bit registry views.
- Current-user Startup folder.
- Common Startup folder.

Each item reports its display name, command or path, source, registry location/folder, and a publisher field explicitly labelled «Не проверен». The UI supports local search across these fields. Registry and folder enumeration runs on a worker thread; WebView2 is updated on the UI thread through a posted window message.

### Safety boundary

- This version does not write to the registry or Startup folders.
- No entry is disabled, deleted, moved, or restored.
- The module does not claim that a registry command is safe or that its publisher is verified.
- Task Scheduler startup tasks, services, Winlogon entries, drivers, and other persistence locations are not yet included.
- Duplicate entries across registry views may be displayed separately because they are distinct views.

## Next implementation stages

1. Add signature-aware publisher inspection and robust executable/argument parsing.
2. Add reversible disable/restore operations. Preserve the exact registry value type and raw data before removal; for Startup-folder files, move the original item into an AUREON-owned backup location and preserve its original path.
3. Require a confirmation for every change, revalidate the entry immediately before mutation, log the result, and expose a restore action.
4. Add Task Scheduler enumeration through the documented Task Scheduler COM API, initially read-only.
5. Add Windows integration tests for permissions, malformed values, duplicate views, backup/restore, missing source entries, and race conditions.

A feature is not considered complete until its Windows behavior and rollback path have been integration-tested.
