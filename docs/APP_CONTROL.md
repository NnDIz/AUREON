# Application Control — Additional Features

## Purpose

Application Control is an additional AUREON utility for two related jobs:
1. Detect applications that stop responding and help the user close them safely.
2. Explain why a file or folder cannot be deleted, moved, replaced or uninstalled because another process is using it, and offer a guided way to release the resource.

The first native implementation is now connected to the «Контроль приложений» workspace. The current scope and remaining limitations are recorded below; Windows runtime integration tests are still pending.

## Workspace

The «Контроль приложений» workspace currently contains two panels:
- «Зависшие приложения» — visible top-level windows that Windows has continuously marked as unresponsive for at least five seconds.
- «Что мешает работе с файлом» — applications/services registered by Windows Restart Manager as users of one selected existing file. Directory-wide attribution is not implemented yet.

## 1. Hung application detection

### Detection
- Enumerate top-level windows and owning process IDs using documented Win32 APIs.
- Detect an unresponsive window using bounded, non-blocking checks such as IsHungAppWindow; never block the UI while probing.
- Track how long the window remains unresponsive and use a fixed five-second persistence threshold to reduce false positives.
- Distinguish a window that is not responding from a process that is merely busy, waiting, minimized or running a long task.
- Show application name, window title, PID, executable path when available, time since first detected and current status.
- Refresh in the background at a conservative interval; pause or reduce polling when the tool is not visible.
- Do not label a process as hung based only on CPU, memory usage or lack of visible UI.

### Actions
1. «Подождать» — dismiss the warning temporarily and recheck later.
2. «Закрыть окно» — send a graceful close request (WM_CLOSE) and wait for the application to exit.
3. «Завершить принудительно» — terminate the selected process only after clear confirmation that unsaved work may be lost.
4. «Открыть расположение» — open the executable's containing folder when its path is available.
5. «Подробнее» — show PID, path, process owner/integrity where available and detection history.

Never terminate processes automatically by default. Never bulk-kill system processes, security software, shell components or critical Windows processes. Protect AUREON itself and its helper processes. Require elevated permissions only when Windows requires them, with a visible UAC prompt; never bypass UAC.

## 2. File-in-use / deletion blocker diagnosis

### User flow
- When delete, move, replace or uninstall fails because a resource is in use, capture the exact target path and Windows error.
- Offer «Найти, кто использует файл» from the failure result and as a standalone tool where the user can select a path.
- The first implementation uses Windows Restart Manager API (RmStartSession, RmRegisterResources, RmGetList) for one exact existing file.
- Directories are rejected with a clear message; callers must select an individual file.
- No fallback based on undocumented handle enumeration is used. Do not promise every open handle can be attributed.
- Present each result with process/application name, PID, executable path, service name when applicable, user/session where available, and whether it is likely safe to close.
- Explain that a process may hold a file indirectly, such as Explorer preview, editor, sync client, antivirus scanner, terminal working directory or service.

### Suggested actions
- «Закрыть приложение» — request graceful window close.
- «Остановить службу» — only for a stoppable non-critical service, with explicit confirmation and warning; never stop protected or essential Windows services.
- «Завершить процесс» — explicit confirmation, unsaved-work warning and permission check.
- «Повторить удаление» — retry only after the user chooses to do so.
- «Открыть расположение / показать сведения» — inspect the process before acting.

AUREON must not silently close applications, stop services or retry destructive file operations. Never recommend terminating a process solely because its name looks unfamiliar.

### Limitations and honest reporting
- Restart Manager reports applications/services that have registered relevant resources; it is not a universal open-handle oracle.
- Kernel handles, protected processes, remote resources, permission boundaries and races may prevent attribution or closure.
- A process may release a lock between diagnosis and action, or acquire it again before deletion is retried.
- If Windows cannot identify the blocker, report that explicitly and show the original error. Do not invent a process name or claim the file is unlocked.
- Do not use undocumented kernel drivers, invasive global hooks or arbitrary handle-closing techniques in the initial implementation.

## Native architecture

- C++ module: src/app_control.h and src/app_control.cpp.
- Hung-window monitor: EnumWindows, IsHungAppWindow, process identity lookup and a five-second persistence threshold. Scans run on a worker thread.
- Process actions: graceful WM_CLOSE request with PID/creation-time revalidation; confirmed force termination reuses the guarded process-control implementation.
- Resource blocker resolver: Windows Restart Manager API. The result includes process/application name, PID, executable path, service short name, Terminal Services session ID and whether AUREON can safely offer a close action.
- Typed bridge operations: get-hung-windows, close-process, existing terminate-process, and find-resource-users.
- The bridge accepts a request ID, a process PID plus creation timestamp, or an absolute existing file path. It does not accept shell commands or arbitrary scripts.
- Scans and actions run asynchronously. Explicit file-diagnostic outcomes and process actions are written to the local event journal without recording the target path or unrelated process details. Periodic empty hung-window polls are intentionally not logged, to avoid filling the journal.
- A successful Restart Manager response means only that the API completed; an empty result is not proof that no open handles exist.

## Safety and privacy
- Read-only discovery is the default.
- Destructive actions always require a separate user gesture and confirmation.
- Show the exact process, PID and target path before acting.
- Protect critical Windows processes and services with explicit deny rules plus capability checks; do not rely on names alone.
- No automatic process killing, no automatic service stopping and no silent elevation.
- Do not collect command-line arguments or unrelated process data unless strictly needed for a user-requested diagnostic.
- Keep diagnostic history local and allow the user to clear it.

## Initial implementation boundary

The first process-control slice remains available in «Производительность». The new Application Control workspace adds these capabilities:

- The process inventory includes the Windows process creation timestamp as an opaque decimal string. The UI sends it back with the PID so a reused PID cannot silently target a different process.
- The native action reopens the process and rechecks its creation timestamp and executable identity before doing anything.
- PID 0/4, AUREON itself, a deny-list of critical Windows/security process names, and processes reported critical by Windows are protected.
- The first action is a non-blocking WM_CLOSE request to the process's top-level windows. A bounded wait follows.
- If the process remains alive, force termination is available only after the user's explicit confirmation. The native operation runs on a worker thread and returns a structured Windows result.
- Results are written to the local event journal without recording command lines or unrelated process data.

Current implementation boundaries:
- Hung-window detection is limited to visible top-level windows Windows marks as unresponsive; it is not a general health detector for background processes.
- The first scan reports a window only after it has remained unresponsive across the five-second persistence threshold. UI polling runs every six seconds while the workspace is open.
- «Попросить закрыться» sends WM_CLOSE to the selected process's top-level windows and waits up to 1.8 seconds. A timeout is reported as a close request, not as a successful exit.
- «Завершить принудительно» is a separate, explicit confirmation and uses PID plus creation-time revalidation, critical-process checks and Windows access controls.
- Restart Manager diagnosis currently supports one existing file, not whole-directory scans. It lists registered applications/services only; it is not a universal open-handle oracle.
- The UI can request graceful close or confirmed force termination for returned process identities. It does not stop services or retry a delete operation.
- The Windows runtime test matrix (hung test window, responsive busy application, protected processes, Restart Manager file locks, access-denied and race conditions) remains outstanding. CI compilation is not equivalent to exercising these operations on a Windows desktop.
Access-denied and protected-process behavior depends on the permissions granted by Windows; AUREON does not bypass UAC or protection boundaries.

## Acceptance criteria
- A test application with a deliberately unresponsive window is detected without freezing AUREON.
- A responsive application performing a long task is not automatically classified as hung.
- Graceful close is attempted before force termination.
- Force termination requires confirmation and reports the actual Windows result.
- A test file held open by a known process is diagnosed through Restart Manager where supported.
- Results show the correct process/PID and do not claim complete coverage when Windows returns incomplete information.
- The user can close the blocker and retry the pending operation explicitly.
- Access-denied, protected-process, service and race-condition cases produce honest, actionable error messages.
- Unit and Windows integration tests cover detection thresholds, cancellation, permissions, critical-process protection and Restart Manager failure modes.