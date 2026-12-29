# AUREON Power Manager

## Scope

The Power workspace reads the power schemes currently installed in Windows and identifies the active scheme. It allows the user to switch to one of the enumerated schemes through the Windows Power API. It also exposes explicit lock, sleep, hibernate, shutdown and restart actions.

## Native APIs

- `PowerEnumerate` with `ACCESS_SCHEME` to enumerate installed schemes.
- `PowerGetActiveScheme` to identify the active scheme.
- `PowerReadFriendlyName` to read each scheme's localized display name.
- `PowerSetActiveScheme` to switch to a selected scheme.
- `LockWorkStation` to lock the current interactive session.
- `SetSuspendState` for sleep and hibernation, without force-critical or disable-wake flags.
- `ExitWindowsEx` for shutdown and restart, with `SeShutdownPrivilege` enabled only for the call.
- No `powercfg.exe`, shell command, PowerShell, registry editing or arbitrary command execution is used.

The native host validates the requested GUID and confirms it belongs to the current enumerated set before changing the active plan. The UI requires explicit confirmation. Results are returned with a specific status and generic local audit events; no unrelated system settings are modified.

## Confirmed power actions

Every direct action requires an explicit UI confirmation and a native `confirmed: true` flag. The native action allow-list contains only `lock`, `sleep`, `hibernate`, `shutdown` and `restart`. Shutdown and restart do not use `EWX_FORCE` or `EWX_FORCEIFHUNG`; Windows is allowed to ask applications to close normally and may reject or delay the request when applications have unsaved work. The shutdown privilege is restored after the request.

The UI reports when a command has been accepted by Windows, not that shutdown or restart has necessarily completed. A sleep/hibernation response may arrive only after the computer wakes. Shutdown/restart can close AUREON before a final response is displayed.

## Current limitations

- The workspace only switches among schemes that Windows already exposes.
- It does not create, delete, duplicate or edit power schemes.
- It does not change individual sleep/display timeouts, battery saver thresholds, processor policy, voltage, fan curves or overclock settings.
- Available plans and their effects depend on Windows edition, device firmware, manufacturer utilities and system policy.
- Runtime verification on physical Windows 10/11 devices remains outstanding. CI compilation does not prove that the target device exposes multiple plans or permits switching.


## Confirmed power actions

The workspace also exposes five direct actions:
- Lock the current Windows session with `LockWorkStation`.
- Enter sleep or hibernation with `SetSuspendState`, without force-critical or disable-wake flags.
- Request shutdown or restart with `ExitWindowsEx` and the required `SeShutdownPrivilege` enabled only for the call.

Every action requires a visible UI confirmation and a native `confirmed: true` flag. The native action allow-list contains only `lock`, `sleep`, `hibernate`, `shutdown` and `restart`. Shutdown and restart do not use `EWX_FORCE` or `EWX_FORCEIFHUNG`; Windows is allowed to ask applications to close normally and may reject or delay the request when applications have unsaved work.

The privilege state is restored after the shutdown/restart request. A generic audit event records success or failure without logging document names or other application data.

The UI shows that the request is being sent before the native action runs. On sleep/hibernation, the response may arrive only after the computer wakes. Shutdown/restart can close AUREON before a final response is displayed.

Runtime tests are still required for each action on supported Windows hardware. Hibernation may be disabled by policy or hardware configuration, and sleep behavior depends on the active power model.


## Battery and AC status

The Power workspace reads the current battery and AC-line state with the Windows \`GetSystemPowerStatus\` API. It displays:
- AC power connected / disconnected / unknown.
- Battery present / absent / unknown.
- Reported charge percentage when available.
- Charging state when known.
- Estimated remaining time and estimated full-charge lifetime when Windows provides them.

This is read-only telemetry. It does not estimate battery health, cycle count, design capacity, wear level or per-cell state. Unknown values remain unknown; they are not replaced with zero. Desktop systems without a battery are reported as such.

Battery status refreshes on workspace entry and on explicit refresh. Hardware and firmware may report incomplete values, and the API's remaining-time estimate is not a precise runtime guarantee.
