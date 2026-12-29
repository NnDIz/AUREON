# AUREON Power Manager

## Scope

The Power workspace reads the power schemes currently installed in Windows and identifies the active scheme. It allows the user to switch to one of the enumerated schemes through the Windows Power API.

## Native APIs

- \`PowerEnumerate\` with \`ACCESS_SCHEME\` to enumerate installed schemes.
- \`PowerGetActiveScheme\` to identify the active scheme.
- \`PowerReadFriendlyName\` to read each scheme's localized display name.
- \`PowerSetActiveScheme\` to switch to a selected scheme.
- No \`powercfg.exe\`, shell command, PowerShell, registry editing or arbitrary command execution is used.

The native host validates the requested GUID and confirms it belongs to the current enumerated set before changing the active plan. The UI requires explicit confirmation. Results are returned with a specific status and generic local audit events; no unrelated system settings are modified.

## Current limitations

- The workspace only switches among schemes that Windows already exposes.
- It does not create, delete, duplicate or edit power schemes.
- It does not change individual sleep/display timeouts, battery saver thresholds, processor policy, voltage, fan curves or overclock settings.
- Available plans and their effects depend on Windows edition, device firmware, manufacturer utilities and system policy.
- Runtime verification on physical Windows 10/11 devices remains outstanding. CI compilation does not prove that the target device exposes multiple plans or permits switching.
