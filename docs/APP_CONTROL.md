# Application Control — Additional Features

## Purpose

Application Control is an additional AUREON utility for two related jobs:
1. Detect applications that stop responding and help the user close them safely.
2. Explain why a file or folder cannot be deleted, moved, replaced or uninstalled because another process is using it, and offer a guided way to release the resource.

This is a planned feature specification. It is not implemented by the current UI prototype.

## Workspace

Add an «Доп. функции» area and an «Контроль приложений» tool within it. The tool has two views:
- «Зависшие приложения» — monitored windows/processes and detected non-responsive applications.
- «Что мешает удалению» — processes and services currently using a selected file, folder or application.

## 1. Hung application detection

### Detection
- Enumerate top-level windows and owning process IDs using documented Win32 APIs.
- Detect an unresponsive window using bounded, non-blocking checks such as IsHungAppWindow; never block the UI while probing.
- Track how long the window remains unresponsive and use a configurable persistence threshold to reduce false positives.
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
- Use Windows Restart Manager API (RmStartSession, RmRegisterResources, RmGetList) to identify applications and services registered as using the selected resource.
- Where Restart Manager is insufficient, use a carefully bounded diagnostic fallback based on documented Windows facilities. Do not promise every open handle can always be attributed.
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

- C++ module: src/modules/app_control/.
- Hung-window monitor: Win32 window enumeration, PID mapping and non-blocking responsiveness checks.
- Process actions: graceful close first; force termination through a narrow, permission-checked service.
- Resource blocker resolver: Windows Restart Manager API first, with a separately tested diagnostic fallback only if justified.
- Typed bridge operations: appControl.listHungWindows, appControl.requestWindowClose, appControl.terminateProcess, appControl.findResourceUsers, appControl.retryPendingOperation.
- The bridge accepts structured identifiers and validated paths, not shell commands or arbitrary scripts.
- Every scan and action returns structured status and is written to the local audit log. Never report success until Windows confirms the result.
- UI monitoring runs asynchronously and must not freeze WebView2.

## Safety and privacy
- Read-only discovery is the default.
- Destructive actions always require a separate user gesture and confirmation.
- Show the exact process, PID and target path before acting.
- Protect critical Windows processes and services with explicit deny rules plus capability checks; do not rely on names alone.
- No automatic process killing, no automatic service stopping and no silent elevation.
- Do not collect command-line arguments or unrelated process data unless strictly needed for a user-requested diagnostic.
- Keep diagnostic history local and allow the user to clear it.

## Initial implementation boundary

The first process-control slice is being implemented in the existing «Производительность» process table, separate from the still-planned hung-window and file-lock workspace:

- The process inventory includes the Windows process creation timestamp as an opaque decimal string. The UI sends it back with the PID so a reused PID cannot silently target a different process.
- The native action reopens the process and rechecks its creation timestamp and executable identity before doing anything.
- PID 0/4, AUREON itself, a deny-list of critical Windows/security process names, and processes reported critical by Windows are protected.
- The first action is a non-blocking WM_CLOSE request to the process's top-level windows. A bounded wait follows.
- If the process remains alive, force termination is available only after the user's explicit confirmation. The native operation runs on a worker thread and returns a structured Windows result.
- Results are written to the local event journal without recording command lines or unrelated process data.

This is not yet a full Application Control module: persistent hung-window detection, Windows Restart Manager file-lock attribution, service handling, and Windows integration tests remain outstanding. Access-denied and protected-process behavior depends on the permissions granted by Windows; AUREON does not bypass UAC or protection boundaries.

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