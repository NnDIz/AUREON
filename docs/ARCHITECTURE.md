# AUREON Architecture

## Application model

AUREON is a native Windows desktop application. Its interface is built with HTML, CSS and JavaScript and rendered inside Microsoft Edge WebView2. A native C++ host owns the application window and exposes a narrow, typed bridge to Windows capabilities.

~~~text
HTML / CSS / JavaScript UI
          |
    WebView2 runtime
          |
   Restricted JS bridge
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
  assistant/            Local AI, speech and action catalogue
ui/
  index.html
  css/
  js/
tests/
docs/
~~~

## JavaScript bridge security

- Expose explicit operations, never a generic command-execution endpoint.
- Validate message schema, types, lengths and paths in C++.
- Apply per-operation capability checks.
- Require confirmation for system-changing and destructive actions.
- Log every operation and its result.
- Treat UI content and model-generated plans as untrusted input.
- Keep local web assets packaged with the application; do not load remote scripts into privileged UI contexts.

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
- Hardware-dependent tests must report unsupported/unavailable rather than fabricate telemetry.
