# AUREON Hotkeys — Product and Technical Specification

**Status:** partial implementation. The curated reference catalogue and persistent custom in-app navigation bindings are implemented; global hotkey registration is implemented; Windows runtime validation, safe mode and full profile management remain pending.

## Goal
A central catalogue and manager for keyboard shortcuts from Windows, AUREON and registered applications, with clear descriptions and safe creation/editing of user-defined combinations.

## Main screen
- Search by key combination, action, application or description.
- Filters: All, Windows, AUREON, Applications, Custom, Conflicts, Disabled.
- Each entry shows its combination, action, scope, source and whether it can be edited.
- Detail panel explains what the shortcut does, where it works and whether Windows or another application owns it.
- Create, edit, enable, disable and remove user-defined shortcuts.
- Export/import user shortcut profiles as versioned JSON.
- Display unavailable or unsupported shortcuts honestly; do not imply that AUREON can enumerate every shortcut registered by every third-party application.

## Shortcut categories
1. Windows reference catalogue: curated, documented Windows shortcuts grouped by desktop/window management, text editing, accessibility, File Explorer, virtual desktops and system controls. These are reference entries, not necessarily discoverable registrations.
2. AUREON shortcuts: commands exposed by AUREON modules, such as opening Vault, locking Vault, starting a diagnostic or launching a selected wallpaper.
3. Application shortcuts: optional entries supplied by registered application integrations or user-created links. Availability depends on integration support.
4. Custom global shortcuts: user-defined key combinations bound to allow-listed AUREON actions or application launch actions.
5. In-app shortcuts: shortcuts active only while the AUREON window is focused.

## Creating a shortcut
1. User chooses an action from the approved action catalogue.
2. User records a combination using a capture control.
3. The manager validates the combination and checks known conflicts.
4. It explains scope and any conflict, then asks the user to confirm saving.
5. The native hotkey service registers the shortcut and reports success or a specific failure.
6. The entry becomes editable and can be disabled or removed.

A shortcut is not shown as active until Windows registration succeeds. Failed registration must preserve the previous working configuration.

## Native implementation
- The current implementation registers global combinations with RegisterHotKey / UnregisterHotKey against the AUREON main window and handles WM_HOTKEY in the host window message loop.
- Use WM_HOTKEY to dispatch a stable action ID to the internal action router.
- In-app shortcuts use the UI event layer and must not register globally.
- Do not use low-level keyboard hooks or record arbitrary keystrokes for ordinary shortcut handling.
- The browser UI sends typed requests to the native host; it never invokes arbitrary shell commands.
- Persist user bindings in SQLite or versioned settings with a stable action ID, normalized key chord, scope, enabled state and timestamps.

## Conflict and safety policy
- Detect conflicts with AUREON-managed bindings before registration.
- Windows does not provide a complete reliable API to enumerate all global hotkeys owned by other processes. Report conflict checks as partial; use RegisterHotKey's actual success/failure as the final registration result.
- Treat common OS-reserved combinations (for example Ctrl+Alt+Delete and Win+L) as unavailable/protected; do not attempt to override secure system sequences.
- Avoid swallowing keys. RegisterHotKey receives a notification and does not replace the OS shortcut's behavior when registration fails.
- Require explicit confirmation before replacing an existing AUREON binding.
- Never assign destructive or security-sensitive actions to a shortcut without an additional confirmation or a deliberate user-configured policy.
- Provide a global emergency disable switch and a safe mode that starts AUREON with custom global shortcuts disabled.
- If AUREON exits or a binding is disabled, unregister it cleanly.
- Do not silently change a shortcut after an OS or third-party conflict; show the error and keep the previous state.

## Action catalogue
Custom shortcuts may target only typed, allow-listed actions exposed by AUREON modules, for example:
- Open a workspace.
- Launch an installed application using a validated application identifier/path.
- Start a safe diagnostic.
- Start a cleanup preview (not immediate deletion).
- Lock AUREON or Vault.
- Apply a named user profile.
- Control a supported wallpaper action.

No arbitrary command-line strings, scripts, PowerShell snippets or unrestricted URLs as shortcut actions.

## Data model
- id: stable random identifier.
- label and description: user-facing text.
- key_chord: normalized modifier/key representation.
- scope: global or in-app.
- action_id: allow-listed action identifier.
- source: windows_catalogue, aureon, application or custom.
- enabled, registration_state, last_error.
- created_at, updated_at.

## Acceptance criteria
- The catalogue clearly distinguishes reference shortcuts from registered/active shortcuts.
- User can create, edit, disable and delete custom bindings.
- Global registrations succeed or fail with a visible result; failed changes do not discard the prior working binding.
- Reserved keys are protected and conflicts are explained without claiming exhaustive OS-wide discovery.
- No low-level keylogger or arbitrary command execution is introduced.
- AUREON can start in safe mode with custom global shortcuts disabled.
- Tests cover normalization, duplicate detection, conflict handling, registration failure, unregister-on-exit and action allow-list enforcement.


## Current implementation (AUREON 0.13.0)

The current UI includes a searchable, category-filtered reference list for Windows, File Explorer, text editing, browsers and AUREON. It is a curated reference, not a complete enumeration of all application shortcuts.

Custom in-app and global bindings can be added and removed. The current action allow-list is limited to opening the AUREON home, focusing navigation search, and opening Performance, Startup Manager or File Manager. Bindings are persisted as a bounded JSON string in the existing `app_settings` table under `hotkeys.custom`.

The current combination capture accepts Ctrl or Alt plus an alphanumeric key or F1–F12, optionally with Shift. Common browser/system shortcuts and the built-in Ctrl+K search shortcut are reserved. Duplicate custom combinations are rejected. In-app bindings run while the AUREON window is active. Global bindings use Windows `RegisterHotKey`, remain active while AUREON is running, and bring the AUREON window to the foreground before dispatching one of the allow-listed navigation actions. The native host caps global bindings at 32 and attempts to restore the previous set if registration or persistence fails.

Not yet implemented: OS-wide conflict enumeration, editable action catalogue, launch-time safe mode independent of the UI, profiles and import/export. CI compilation is not a substitute for testing shortcut capture and dispatch in a running WebView2 window.


## Native global registration (AUREON 0.13.0)

The native host now registers entries with `scope: "global"` through the Windows `RegisterHotKey` API and receives notifications through `WM_HOTKEY`. Only the fixed action IDs listed above are accepted. Global combinations are active while AUREON is running, including when its window is not focused; they are not registered as a Windows startup/background service.

The host validates the complete bounded shortcut definition before applying it, rejects duplicate combinations and protected/common system or browser shortcuts, and caps global registrations at 32. It does not use keyboard hooks or capture arbitrary keystrokes.

Registration is transactional at the application level: current registrations are removed, the candidate set is registered, and a failed candidate causes an attempt to restore the previous set. The setting is persisted only after registration succeeds. If the OS or another process owns a combination, the UI reports a conflict and keeps the previous saved configuration. At application shutdown, all AUREON-owned hotkeys are unregistered.

At startup, saved global shortcuts are re-registered after the trusted WebView UI connects. A shortcut that cannot be registered is skipped with a generic local warning event; no arbitrary action is executed.

Windows runtime tests are still required for actual cross-application delivery, conflicts, minimizing/restore behavior, and rollback under a real competing registration. The CI build alone does not establish those runtime behaviors.

Not yet implemented: launch-time safe mode independent of the UI, profile import/export, global shortcuts for arbitrary applications, and a reliable OS-wide inventory of shortcuts owned by other processes.


## Emergency disable and per-binding scope controls

The workspace provides a per-binding switch between in-app and global scope. Promoting a binding to global scope requires confirmation; the native host remains authoritative for validation and registration conflicts.

When at least one global binding exists, the workspace exposes **Disable all global shortcuts**. This changes every binding's scope to \`in-app\` and persists the new definition through the normal native settings transaction. The native host unregisters the previous global set before confirming the save. The shortcut definitions and their actions are retained, so users can later promote selected entries again.

This is an application-level emergency control; it requires the AUREON UI and native bridge to be responsive. It is not a Windows-wide kill switch and does not work if the application is not running.
