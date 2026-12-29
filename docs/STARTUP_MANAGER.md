# Startup Manager

## Implemented scope

The «Автозагрузка Windows» workspace reads and manages entries from:

- `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
- `HKCU\Software\Microsoft\Windows\CurrentVersion\RunOnce`
- `HKLM\Software\Microsoft\Windows\CurrentVersion\Run`
- `HKLM\Software\Microsoft\Windows\CurrentVersion\RunOnce`
- 32-bit and 64-bit registry views.
- Current-user Startup folder.
- Common Startup folder.

The interface shows name, command/path, source, location, and publisher status. Publisher verification is not implemented; it is explicitly labelled «Не проверен». Entries have opaque native-generated identity tokens that bind an action to the enumerated source and current value/file fingerprint.

## Disable and restore

Every disable operation requires an explicit UI confirmation and is revalidated by the native layer.

### Registry entries

- The native layer re-reads the value and verifies its identity token immediately before mutation.
- Before deleting the source value, AUREON stores its exact registry value type and raw bytes, original root/key/value name, and registry view under `HKCU\Software\AUREON\StartupBackups\<token>`.
- Backup metadata is flushed before the source value is removed.
- Restore refuses to overwrite an existing registry value and preserves the backup if a conflict or access error occurs.
- HKLM changes may require the application to be run with appropriate administrator permissions. No privilege escalation or bypass is attempted.

### Startup-folder entries

- Only regular, non-symlink files with supported startup extensions in the two known Startup folders are eligible.
- Before moving a file, AUREON persists its original path and file identity metadata in its own HKCU backup registry key.
- The file is moved into `%LOCALAPPDATA%\AUREON\StartupBackups\<token>\`.
- Restore verifies the original path is still an allowed Startup-folder location, validates the backup path and file metadata, and refuses to overwrite an existing file.
- The original file is not deleted as part of disabling.

### Safety and limitations

- Actions run asynchronously; WebView2 is updated on the UI thread.
- Each action requires confirmation and is recorded in the local event journal with a generic, non-sensitive event.
- A failed backup prevents the source entry from being changed.
- Registry and file identity are revalidated before mutation. Windows does not provide a simple atomic compare-and-delete operation for these registry values, so a narrow race with external software remains possible.
- A crash after backup metadata is written but before the source is removed can leave a backup record while the original entry remains; restore then reports a conflict rather than overwriting it.
- Task Scheduler startup tasks, services, Winlogon entries, drivers, and other persistence locations are not included yet.
- Publisher signature inspection and executable/argument parsing are not implemented.
- Windows runtime tests for real-world permissions, interrupted operations, and restore paths remain required; successful CI compilation is not equivalent to those tests.

## Next stages

1. Add Task Scheduler startup-task enumeration through the documented Task Scheduler COM API, initially read-only.
2. Add publisher signature inspection and executable/argument parsing.
3. Add Windows integration tests for registry views, malformed values, permission failures, interrupted backups, restore conflicts, and file move/restore.
