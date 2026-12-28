# AUREON Architecture

## High-level shape

AUREON is a Windows desktop application with a Qt Quick presentation layer and a C++ core. UI pages must not call privileged Windows APIs directly. All system access goes through typed services and platform adapters.

~~~text
Qt Quick UI
   |
Application facade / view models
   |
Use-case services
   |
Permission checks + audit log
   |
Module interfaces
   |
Windows platform adapters / local storage
~~~

Long-running or failure-prone workloads (AI inference, speech processing, deep scans) should run outside the UI process and communicate through a versioned local IPC contract.

## Proposed source layout

~~~text
src/
  main.cpp
  app/                 Application lifecycle and composition
  core/
    permissions/       Capability checks and confirmation policies
    events/            Typed event bus
    logging/           Structured audit and diagnostic logs
    storage/           SQLite repositories and migrations
    ipc/               Local process communication
  platform/
    windows/           Windows API adapters
  modules/
    system/            Processes, services and OS controls
    personalization/   Wallpaper and appearance
    startup/           Startup entries and scheduled tasks
    performance/       Hardware and process telemetry
    disk/              Read-only disk inventory and analysis
    cleaner/           Safe cleanup plans and execution
    network/           Adapters, diagnostics and traffic
    applications/      Installed application inventory
    automation/        Workflow model and runtime
    recovery/          Backup and deleted-data recovery
    diagnostics/       Health checks and reports
  assistant/
    actions/           Allow-listed action catalogue
    inference/         Local model process integration
    speech/            Speech-to-text and text-to-speech
  plugins/
  ui/
    Main.qml
    pages/
    components/
tests/
docs/
~~~

The repository will grow into this structure incrementally. Do not create empty placeholder directories just to make the tree look complete.

## Module contract

Each module should expose:
- stable module identifier and semantic version;
- declared capabilities;
- initialization and shutdown lifecycle;
- health/status reporting;
- typed operations with explicit input and output models;
- cancellation for long-running work where practical;
- structured diagnostics.

Modules must not reach into one another's implementation. Cross-module workflows use public application services or the event bus.

## Execution model

- Keep UI operations non-blocking.
- Use worker threads for bounded CPU/I/O work.
- Use separate processes for AI inference and other workloads that can exhaust memory or crash independently.
- Background automation is hosted by a dedicated service, not by the visible window.
- Do not introduce a permanent Windows service until its lifecycle, installer, permissions and uninstall behavior are defined.

## Storage

SQLite is the durable store for user settings, profiles, automation definitions and run history, module state, notifications and audit events, and recovery scan metadata (not recovered file contents).

JSON is used for portable exports and human-readable workflow definitions. Database schema changes must use explicit migrations.

## Windows integration

All OS-specific behavior belongs behind interfaces. Prefer documented Windows APIs and least-privilege access. Any operation requiring elevation must use the normal Windows UAC consent flow; no UAC bypass or silent elevation.

## Data Recovery boundary

Recovery scans should be read-only against the source volume wherever possible. For unstable media, image the device before repeated scans. Recovered files must be written to a different physical device or volume. SSD TRIM, encryption, overwritten clusters and controller behavior can make recovery impossible; the UI must communicate uncertainty and never guarantee recovery.

## Testing strategy

- Unit tests for policy, parsers, workflow validation and storage.
- Integration tests for each platform adapter.
- UI smoke tests for navigation and startup.
- Safety tests proving destructive actions cannot run without required authorization.
- Hardware-dependent tests must report unsupported/unavailable rather than fabricate telemetry.
