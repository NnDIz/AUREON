# AUREON Architecture

## Application model

AUREON is a native Windows desktop application. Its interface is built with HTML, CSS and JavaScript and rendered inside Microsoft Edge WebView2. A native C++ host owns the application window and exposes a narrow, typed bridge to Windows capabilities.

~~~text
HTML / CSS / JavaScript UI
          |
    WebView2 runtime
          |
   Allow-listed WebView2 messages
          |
 Typed C++ system-info service
          |
 C++ application services
          |
 Permission checks + audit log
          |
 Windows API adapters / SQLite
~~~

The browser layer is presentation only. It must not receive arbitrary filesystem, process, registry or shell access. JavaScript requests typed actions; C++ validates inputs, checks permissions, performs the operation and returns a structured result.

## Technology

- C++20 and Win32 for the native application host and Windows integrations.
- Microsoft Edge WebView2 for rendering the local web interface.
- HTML5, CSS and modern JavaScript for all UI screens and interactions.
- CMake for reproducible native builds.
- SQLite for durable local state.
- JSON for portable settings and automation definitions.
- Separate processes for AI inference, speech processing and other failure-prone workloads.

Electron is not the default because its bundled Chromium/Node runtime adds memory overhead. WebView2 uses the Windows-installed Edge runtime.

## Source layout

~~~text
src/
  main.cpp              Native Win32 + WebView2 host
  core/                 Permissions, events, logging, storage and IPC
  platform/windows/     Windows API adapters
  modules/              Independently testable feature modules
  security/             Credential protection and policy enforcement
  hotkeys/              Shortcut catalogue, registration and action routing
  modules/app_control/  Hung-window monitoring and resource-lock diagnostics
  modules/converter/    File conversion orchestration and format adapters
    quality/             Codec-aware quality controls and optional enhancement adapters
    background_removal/ Local subject segmentation and alpha-mask refinement
  modules/activity_control/ Foreground app collector, state tracking and analytics
  vault/                Vault domain services and credential models
  assistant/            Local AI, speech and action catalogue
ui/
  index.html
  css/
  js/
  extensions/           Browser extension source (planned)
tests/
docs/
~~~

## JavaScript bridge security

The native bridge accepts a strict allow-list of typed operations from the exact packaged `ui/index.html` origin and validates request identifiers and operation-specific payloads. Read-only operations include system inventory, process/service/startup/task inventories, file browsing, hung-window and Restart Manager diagnostics, event history and local settings retrieval. Explicit mutation operations are narrowly scoped: process termination with identity revalidation, reversible startup/task/service controls, moving a single eligible file to the Recycle Bin, and updating a fixed set of application preferences. No arbitrary shell/PowerShell execution, generic registry writes, unrestricted filesystem writes or generic command endpoint is exposed. Application preferences are stored through parameterized SQLite statements and validated against native allow-lists.

- Expose explicit operations, never a generic command-execution endpoint.
- Validate message schema, types, lengths and paths in C++.
- Apply per-operation capability checks.
- Require confirmation for system-changing and destructive actions.
- Log every operation and its result.
- Treat UI content and model-generated plans as untrusted input.
- Keep local web assets packaged with the application; do not load remote scripts into privileged UI contexts.

## AUREON Vault architecture

Vault is a separate security boundary, not just another UI screen. It stores website credentials locally and brokers access to browser extensions.

~~~text
Browser extension (content script + popup)
          |
  Native Messaging (strict JSON protocol)
          |
AUREON native host / Vault broker (C++)
          |
 Origin policy + user-presence gate + audit
          |
 Credential encryption service
          |
 Encrypted SQLite vault + Windows key protection
~~~

### Login flow: biometric verification plus explicit button

1. A content script detects a likely login form and reads only the page origin and form metadata. It does not read or transmit typed passwords.
2. The extension asks the native host whether an exact-origin credential entry exists.
3. AUREON presents the matching account in its extension popup. The user chooses the account and presses **«Войти»**.
4. The native broker requests fresh Windows Hello user verification. Prefer Windows Hello face when the device supports it; otherwise Windows Hello may offer PIN or another configured method.
5. Only after successful verification does the broker decrypt and return the selected credential to the extension over the authenticated local Native Messaging channel.
6. The extension fills the matching username/password fields and submits only if the user explicitly chose the submit action. The default «Войти» action may fill and submit as one clearly labelled user gesture; no background auto-submit is allowed.
7. The result is recorded in a local audit event without recording the password.

A biometric success alone never triggers a login. The explicit user action is mandatory. A failed, cancelled or timed-out verification returns no credential.

### Vault storage and key protection

- Use an encrypted SQLite database; never store plaintext passwords in SQLite, logs, crash reports, analytics or settings.
- Generate a random vault data-encryption key (DEK). Encrypt credential records with an authenticated encryption scheme such as AES-256-GCM using a unique nonce per record and versioned metadata.
- Protect the DEK with Windows user/device key protection. Evaluate a Windows Hello-backed key using the Microsoft Passport Key Storage Provider / supported Windows cryptographic APIs. DPAPI may be a fallback for protecting key material, but DPAPI alone is not equivalent to biometric verification.
- Require Windows Hello user verification before releasing/unwrapping the DEK for a vault session. Do not treat face detection by an ordinary webcam or a JavaScript camera prompt as authentication.
- Keep decrypted secrets in memory only for the shortest practical period; clear buffers where feasible and lock the vault after inactivity, Windows lock, user switch or explicit lock.
- Recovery/export must be explicit, separately authenticated and protected by a user-controlled recovery method. Do not silently sync secrets to cloud storage.

### Browser integration and origin policy

- Use a browser extension plus a registered Native Messaging host; do not inject privileged browser APIs into arbitrary pages.
- Support browsers that implement the required extension and Native Messaging APIs. Verify compatibility separately for Edge, Chrome, Firefox and Zen Browser before claiming support.
- Match credentials against the exact normalized HTTPS origin (scheme, hostname and effective port), not a substring, page title or visually similar domain.
- Reject lookalike domains, unexpected redirects and insecure HTTP origins by default. Allow an explicit per-entry exception only after a clear warning.
- Do not autofill into cross-origin iframes by default. Treat password-reset, payment and identity-provider flows as separate origins.
- Never expose a general-purpose bridge method that returns all passwords. The extension may request one selected credential for the active tab only.
- Browser extension permissions must be narrow and disclosed. The extension must not collect browsing history or page contents unrelated to login detection.

### Vault threat model and safeguards

- Threats include malicious websites, lookalike domains, compromised extensions, local malware running as the logged-in user, database theft and unattended unlocked sessions.
- Windows Hello verifies user presence; it does not make a compromised Windows session or malware harmless. The design must not claim protection against a fully compromised OS.
- Use strict Native Messaging origin/application allow-lists, message size limits, schema validation, request nonces and timeouts.
- Never log credential values, DEKs, authentication tokens or full form contents.
- Keep a visible vault lock state and provide a global emergency lock action.
- Password generation, password health checks and optional TOTP can be separate features. TOTP autofill is not part of the first Vault milestone.
- Import/export must warn about plaintext files and securely remove temporary exports where possible.

## Execution model

- Keep UI operations non-blocking.
- Use worker threads for bounded CPU/I/O work.
- Use separate processes for AI inference and other workloads that can exhaust memory or crash independently.
- Background automation is hosted by a dedicated service, not by the visible window.
- Do not introduce a permanent Windows service until its lifecycle, installer, permissions and uninstall behavior are defined.

## Data recovery boundary

Recovery scans should be read-only against the source volume wherever possible. For unstable media, image the device before repeated scans. Recovered files must be written to a different physical device or volume. SSD TRIM, encryption, overwritten clusters and controller behavior can make recovery impossible; the UI must communicate uncertainty and never guarantee recovery.

## Testing

- Unit tests for permission policy, parsers, workflow validation and storage.
- Integration tests for each Windows adapter.
- UI smoke tests for navigation and startup.
- Security tests proving the bridge rejects unknown operations and malformed payloads.
- Windows CI configures and compiles the x64 native host against a pinned WebView2 SDK package; the build artifact is a portable folder archive.
- Vault tests for encryption/decryption, key lifecycle, lock timeout, origin matching, malformed Native Messaging input, replay attempts and failed/cancelled Windows Hello prompts.
- Browser tests proving credentials are never sent to a non-matching origin and no autofill occurs without the explicit user action.
- Hardware-dependent tests must report unsupported/unavailable rather than fabricate telemetry.

## Hotkeys architecture

The Hotkeys workspace combines a curated reference catalogue with an actual shortcut manager. These are distinct data sources: a Windows reference entry is not proof that a shortcut is registered or currently available.

~~~text
HTML/CSS/JS Hotkeys workspace
          |
    Typed WebView2 bridge
          |
  C++ Hotkey Manager / SQLite
          |
 Conflict checks + permission policy
          |
 RegisterHotKey / UnregisterHotKey
          |
 WM_HOTKEY -> allow-listed action router
~~~

- Use RegisterHotKey for supported global shortcuts and WM_HOTKEY for dispatch. Use UI key events for AUREON-only shortcuts.
- Do not install a low-level keyboard hook or capture arbitrary user typing.
- The OS does not expose a complete dependable inventory of other applications' global hotkeys. Conflict detection must be labelled partial; successful OS registration is the definitive availability check.
- Protect OS-reserved secure sequences and never claim that every system shortcut can be overridden.
- Custom shortcuts invoke stable, allow-listed action IDs, never arbitrary shell text or scripts.
- Keep a safe mode and a global disable switch; unregister bindings on disable and orderly shutdown.
- Store user-defined shortcuts in SQLite/settings, including registration status and last error. Keep curated Windows reference data separate from active bindings.

## Application Control architecture

Application Control lives under «Доп. функции». It uses non-blocking Win32 window responsiveness checks to identify persistently hung windows, tries graceful WM_CLOSE before any confirmed force termination, and uses the Windows Restart Manager API to identify applications/services using a file before deletion or replacement. Discovery is read-only by default; process termination, service stopping and retrying destructive operations require separate user confirmation and permission checks. Restart Manager is not a universal handle inventory, so incomplete attribution must be reported honestly. See [Application Control specification](APP_CONTROL.md).


## Activity Control architecture

Activity Control uses an opt-in, local collector. It records foreground application transitions and user-presence state changes, then stores normalized segments in SQLite for reporting.

~~~text
Win32 foreground/session/power events
               |
       Activity collector (C++)
               |
      Idle/state classifier
               |
       Typed event pipeline
               |
        SQLite segments
               |
   Aggregates / reports / heatmap
               |
       Activity Control UI
~~~

- Prefer event-driven Win32 notifications and bounded foreground-window polling; avoid high-frequency polling loops.
- Track process instance identity, not PID alone, to avoid PID-reuse attribution errors.
- Use monotonic time for durations and wall-clock time for display. Reconcile interrupted sessions conservatively.
- Window-title collection is optional, off by default, and subject to exclusions and explicit user consent.
- Never capture keystrokes, clipboard data, screenshots or document contents. Website-level tracking is outside the initial scope.
- Provide visible collection state, pause/resume, retention controls, export and deletion.
- See [Activity Control specification](ACTIVITY_CONTROL.md).

## Converter architecture

The Converter is a local-first workspace for transforming user-selected files and structured data. It is an orchestrator over isolated format adapters, not one monolithic conversion routine.

~~~text
Converter UI (queue, presets, preview)
             |
      Typed C++ bridge
             |
   Job manager / validation
             |
   Format adapter registry
   /       |       |       \
Image    Audio    Video   Documents / Data / Archives
   \       |       |       /
       Local output writer
             |
       Job history / logs
~~~

- Keep conversion work off the UI thread; support cancellation, progress and bounded parallelism.
- Never overwrite the source by default. Validate output paths and detect collisions before execution.
- Each adapter declares supported input/output formats, dependencies, limits, metadata behavior and quality controls.
- Implement quality/compression as adapter capabilities, not generic UI promises. Each adapter declares supported quality knobs, their valid ranges, defaults, estimated-size support and whether an operation is lossy.
- Keep optional enhancement backends (including AI super-resolution/restoration) isolated from ordinary conversion adapters, opt-in, resource-bounded and clearly labelled as reconstruction rather than recovery of true detail.
- Return a structured processing report containing requested settings, settings actually applied, output properties, warnings, skipped controls and whether the operation was lossy. Never silently ignore unsupported controls.
- Preserve source media and offer before/after preview only through a non-destructive preview path.
- Use established libraries or maintained command-line backends only when their licenses, redistribution terms and security posture are reviewed. Do not bundle FFmpeg, LibreOffice or archive utilities without checking licensing and packaging obligations.
- Parse untrusted files defensively, enforce size/time limits, and avoid shell-string construction. External tools must be invoked with structured argument arrays and restricted working directories.
- Keep conversion local by default. No upload to a remote service.
- Preserve metadata only when the user requests it and the target format supports it; warn when conversion is lossy or metadata will be discarded.
- Provide format capability detection so unavailable codecs or adapters are clearly marked instead of appearing functional.
- Structured data conversion must validate schemas/encodings and report lossy type coercions.
- Unit conversion is a separate precision-aware tool: show source and target units, rounding and the conversion formula where useful.
- See [Converter specification](CONVERTER.md).


## Weather architecture

Weather is a network-backed module and an explicit exception to AUREON's local-first default. It remains isolated behind a provider adapter.

~~~text
Weather workspace UI
        |
 Typed WeatherService interface
        |
 Geocoding + Forecast provider adapter
        |
 Validated HTTPS responses
        |
 Local cache + favorites/settings
        |
 Current / hourly / daily presentation
~~~

- Search city names through a global geocoding endpoint and disambiguate by country and administrative region before requesting a forecast.
- Resolve and display the selected location's timezone. Hourly labels, sunrise and sunset must use that timezone.
- Validate response schemas, units, timestamps and array lengths. Missing values remain unavailable; never substitute zero.
- Separate precipitation probability from amount, and sustained wind from gusts.
- Cache provider responses with retrieval time and expiry. Mark stale cached data clearly and provide a manual refresh.
- Keep provider-specific code out of UI components. Review attribution, terms, rate limits and commercial-use permissions before release.
- Do not request precise device location by default. City search is the default; automatic location requires explicit opt-in.
- See [Weather specification](WEATHER.md).
