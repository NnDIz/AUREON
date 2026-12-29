# AUREON File Manager

The File Manager is a first native implementation, not a complete replacement for Windows Explorer.

## Implemented scope

- Enumerate logical drives and display volume labels and drive types.
- Browse one directory at a time; the native listing is capped at 1,500 entries.
- Sort directories before files, then sort names case-insensitively.
- Display file names, extensions, sizes, hidden/system/read-only flags and reparse-point markers.
- Filter the currently displayed directory by name in the UI.
- Select an individual file or folder and inspect its path and basic metadata.
- Move one eligible file to the Windows Recycle Bin after an explicit confirmation.
- If the Shell delete operation fails, automatically call Windows Restart Manager for that exact file and return registered applications/services to the UI.
- Offer a graceful close request or a separately confirmed force-termination action for eligible processes. The user must explicitly retry the delete operation afterward.

## Native implementation

- C++ module: \`src/file_manager.h\` and \`src/file_manager.cpp\`.
- Directory enumeration uses \`std::filesystem::directory_iterator\` and Win32 file attributes.
- Logical drives are enumerated with \`GetLogicalDriveStringsW\`; volume labels and types are read from Windows.
- File deletion uses \`SHFileOperationW(FO_DELETE)\` with \`FOF_ALLOWUNDO\`, so the operation targets the Recycle Bin rather than silently deleting permanently.
- The delete operation is run on a worker thread with COM initialized for the Windows Shell call.
- Failed Shell operations automatically call the existing \`FindResourceUsersJson\` Restart Manager adapter.
- Typed WebView2 operations: \`get-file-browser\` and \`delete-file\`.
- Directory scans and deletion run asynchronously; responses are marshalled back to the UI thread.
- Generic operation outcomes are written to the local SQLite event journal. File paths and process command lines are not written to the event journal.

## Safety boundaries

- AUREON only deletes individual files in this first slice; directory deletion and recursive operations are not exposed.
- Files marked with the Windows System attribute are not deletable through this UI.
- Deletion is blocked inside the Windows directory, Program Files, Program Files (x86), ProgramData, the Recycle Bin and System Volume Information.
- The native layer resolves the containing directory through a Windows handle before evaluating protected locations, so a junction/symlink parent cannot trivially bypass the protected-path check.
- Reparse-point directories are shown but cannot be opened from the browser.
- A file must be selected and the user must confirm the move to the Recycle Bin. No batch deletion is supported.
- The initial Shell-based Recycle Bin operation rejects paths at or beyond MAX_PATH; long-path support is not claimed.
- AUREON does not elevate privileges, bypass ACLs, stop services automatically, or force-close processes as part of deletion.
- If deletion fails, AUREON reports the failure and runs Restart Manager. A Restart Manager result lists registered users only; an empty list does not prove that no handle or lock exists.
- After closing a blocker, the user must click «Повторить удаление». AUREON never retries destructive operations automatically.

## Not implemented yet

- Folder creation, rename, copy, move, drag-and-drop and multi-selection.
- Recursive search, indexing, duplicate detection and file previews.
- Folder deletion and batch operations.
- Shell context menus, file associations and launch/open-with integration.
- Windows runtime tests for drive enumeration, Recycle Bin behavior, protected-path checks, locked files, junctions, network shares, permission failures and the MAX_PATH boundary.

CI compilation and packaging do not substitute for those Windows runtime tests.
