# AUREON Settings

The Settings workspace manages application preferences only. It does not change Windows system settings.

## Persisted preferences

| Key | Allowed values | Effect |
|---|---|---|
| \`appearance.accent\` | \`violet\`, \`cyan\`, \`blue\`, \`green\` | Changes the UI accent palette |
| \`appearance.density\` | \`comfortable\`, \`compact\` | Changes navigation and card spacing |
| \`appearance.animations\` | \`on\`, \`off\` | Enables or reduces interface animations |
| \`general.startPage\` | \`Главная\`, \`Производительность\`, \`Автозагрузка\`, \`Файловый менеджер\` | Selects the first workspace after the native bridge loads preferences |
| \`notifications.enabled\` | \`on\`, \`off\` | Enables or suppresses AUREON toast notifications |

## Storage and validation

- Preferences use the existing \`app_settings\` table in \`%LOCALAPPDATA%\\AUREON\\aureon.db\`.
- Reads return known keys with safe defaults if no saved value exists, including `hotkeys.custom` as an empty JSON array string.
- Custom in-app shortcut definitions are stored as a bounded JSON string (maximum 8 KiB) and parsed defensively by the UI.
- Writes use parameterized SQLite statements and an explicit native allow-list of keys and values.
- Unknown keys, unsupported values, empty values and oversized values are rejected by the native layer.
- No setting is applied until the native layer confirms that it was saved.
- Settings updates create generic local audit events; no preference values are copied into the event message.

## Boundaries

- The current theme remains dark; the accent palette changes only highlight colors.
- Startup workspace means the first AUREON page, not Windows autostart registration.
- Notifications are in-app toast messages, not Windows push notifications.
- Language switching, user profiles, cloud sync, extension management and automatic updates are not implemented by this module.
- CI compilation and JavaScript syntax validation do not replace runtime testing on Windows.
