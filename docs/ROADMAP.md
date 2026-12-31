# AUREON Roadmap

This roadmap describes intended scope, not completed functionality. A phase is complete only when its acceptance criteria are implemented and tested.

## Phase 0 — Repository and build foundation
- [x] Public repository and initial README
- [x] HTML/CSS/JavaScript application shell prototype
- [x] CMake project entry point
- [x] Initial architecture, security and roadmap documents
- [x] Verify a clean Windows x64 build with WebView2 through GitHub Actions
- [x] Add automated Windows x64 build workflow

**Exit criteria:** a clean checkout configures, builds and launches on a supported Windows development environment.

## Phase 1 — Core foundation
- [x] Read-only Windows inventory service (OS/build, CPU, RAM and logical volumes)
- [x] Typed WebView2 request/response path for system information
- Application lifecycle and module registry
- [ ] Settings service with validated local persistence and UI preferences (implemented; Windows runtime/UI tests pending)
- [x] SQLite storage with versioned schema migration
- [x] Structured local event journal with bounded retention
- Permission/capability service
- [ ] GitHub Releases update checker, release notes and official package links (implemented; update installation and rollback pending)
- [ ] Local workspace profiles with saved start pages (implemented; export/import pending)
- [ ] Read-only developer diagnostics snapshot and JSON export (implemented; deeper module health checks pending)
- Global search and notification infrastructure
- Module health/status contract
- Automated tests and CI

**Exit criteria:** modules can be registered, queried, enabled/disabled and tested without coupling the UI to platform code.

## Phase 2 — Windows control
- System inventory
- [x] Read-only process viewer with PID, working set, sampled CPU, search and sorting
- Process viewer and safe process actions
- [x] Read-only startup inventory (Run/RunOnce registry entries and Startup folders)
- [ ] Startup entry disable/restore with backup and audit (implemented; Windows runtime/integration tests pending)
- [ ] Task Scheduler startup-task inventory (implemented; Windows runtime/integration tests pending)
- [ ] Reversible Task Scheduler enable/disable with identity-checked backup (implemented; Windows runtime/integration tests pending)
- [ ] Windows service inventory (implemented; Windows runtime/integration tests pending)
- [ ] Start, stop and restart services with dependent-service checks (implemented; Windows runtime/integration tests pending)
- [ ] Reversible service startup-type changes with SHA-256 identity and backup (implemented; Windows runtime/integration tests pending)
- [ ] Desktop wallpaper read, native image picker and confirmed apply through Windows API (implemented; Windows runtime validation pending)
- Wallpaper themes, lock screen and multi-monitor personalization (not implemented)
- [ ] Read-only Windows power-plan inventory and active-plan identification (implemented; Windows runtime validation pending)
- [ ] Confirmed switching among installed power plans through PowerSetActiveScheme (implemented; Windows runtime validation pending)
- [ ] Confirmed lock, sleep, hibernate, shutdown and restart actions (implemented; Windows runtime validation pending)
- [ ] Read-only battery and AC-line status through GetSystemPowerStatus (implemented; Windows runtime validation pending)
- Sleep/display timers and battery configuration (not implemented)
- Hardware telemetry with capability detection

**Exit criteria:** supported actions work on Windows 10/11 and are audited.

## Phase 3 — Maintenance and diagnostics
- [ ] Native File Manager: drive inventory and bounded directory browsing (implemented; Windows runtime tests pending)
- [ ] File metadata, local-folder filtering and file selection (implemented; Windows runtime tests pending)
- [ ] Single-file move to Recycle Bin with confirmation and protected-system-path checks (implemented; Windows runtime tests pending)
- [ ] Automatic Restart Manager diagnosis after failed deletion, blocker display and explicit retry (implemented; Windows runtime tests pending)
- [ ] Folder creation, rename, copy/move, recursive search, multi-select and folder deletion (single-folder creation, recursive filename search, and single-file rename/copy/move are implemented; multi-select and folder deletion remain unimplemented; Windows runtime tests pending)
- [ ] Recursive folder analysis with largest-file and extension breakdown (implemented; Windows runtime tests pending; capped at 50,000 entries)
- [ ] Safe cleanup preview and execution for aged user TEMP, DirectX shader cache and Internet Cache files via Recycle Bin (implemented; Windows runtime tests pending)
- Cleanup history (not implemented)
- Disk treemap and top-level folder size aggregation (not implemented)
- Windows diagnostics and reports
- [ ] Installed application inventory from 32/64-bit HKLM/HKCU uninstall registry views (implemented; Windows runtime tests pending; portable apps may be absent)
- Network diagnostics

**Exit criteria:** read-only analysis is separated from destructive operations; file deletion is confirmed and routed to the Recycle Bin; lock attribution is clearly described as incomplete; Windows runtime tests pass.

## Phase 4 — AUREON Vault
- [ ] Vault credential model and encrypted SQLite storage
- [ ] Windows key protection and vault lock lifecycle
- [ ] Windows Hello user-verification adapter
- [ ] Browser Native Messaging host
- [ ] Browser extension with exact-origin matching
- [ ] Explicit «Войти» action after successful biometric verification
- [ ] Security tests for origin spoofing, replay, cancellation and secret handling

**Exit criteria:** credentials remain encrypted at rest; a matching credential is filled only after fresh Windows Hello verification and an explicit user click; no credential is released to a different origin. Browser support is claimed only after end-to-end testing.

## Phase 5 — Hotkeys Manager
- [ ] Curated Windows, Explorer, text-editing, browser and AUREON shortcut catalogue with descriptions and categories (implemented; UI/runtime validation pending)
- [ ] User-defined in-app shortcuts for allow-listed AUREON navigation actions, persisted in SQLite (implemented; UI/runtime validation pending)
- [ ] Native global RegisterHotKey / UnregisterHotKey registration and WM_HOTKEY action routing (implemented; Windows runtime validation pending)
- [ ] In-app and native duplicate/reserved-combination checks; failed registration rollback to previous configuration (implemented; Windows runtime validation pending)
- [ ] OS-wide conflict discovery (not implemented)
- [x] In-app emergency disable for all global bindings by converting them to local bindings; per-binding scope switching
- [ ] Tests for global registration, conflicts, rollback and action allow-list (pending)

**Exit criteria:** users can browse documented shortcuts and manage custom bindings; registrations report real OS outcomes, reserved sequences remain protected, and no arbitrary command execution or keystroke logging is used.

## Phase 6 — Additional Features: Application Control
- [ ] Hung-window scan using IsHungAppWindow with a 5-second persistence threshold (implemented; Windows runtime tests pending)
- [ ] Graceful close request and separately confirmed force termination (implemented; Windows runtime tests pending)
- [ ] File-in-use diagnosis for individual files through Windows Restart Manager (implemented; attribution is intentionally not claimed as exhaustive)
- [ ] Display blocker process, PID, executable path and service details where available (implemented; Windows runtime tests pending)
- [ ] Directory-wide lock attribution and safe service-stop workflow (not implemented); explicit single-file retry is implemented in the File Manager
- [ ] Critical-process protection and local audit events (implemented; Windows integration tests pending)

**Exit criteria:** verify hung-window persistence and Restart Manager attribution on a Windows desktop; force termination and service stopping must never be automatic; file-lock diagnostics must clearly disclose incomplete attribution.

## Phase 7 — Converter
- [ ] Local conversion job manager, queue, progress, cancellation and history
- [ ] Image adapters: PNG, JPEG, WEBP, BMP, ICO
- [ ] Audio adapters: MP3, WAV, FLAC, OGG (subject to codec and licensing review)
- [ ] Video adapters: MP4, MKV, MOV, WEBM (subject to codec and licensing review)
- [ ] Document adapters: PDF, TXT, DOCX, HTML, Markdown
- [ ] Archive adapters: ZIP, 7Z, TAR, GZIP
- [ ] Structured data adapters: JSON, XML, CSV, YAML
- [x] Precision-aware unit and data-size conversion tools (implemented in the local Converter workspace; Windows runtime/UI validation pending)
- [ ] Batch conversion, presets, output collision handling and safe defaults
- [ ] Codec-aware quality presets: Maximum quality, Balanced and Smallest size
- [ ] Manual quality/bitrate/resolution/frame-rate/sample-rate controls where supported
- [ ] Image resizing, compression and optional denoise/deblur/sharpen filters
- [ ] Video compression and optional enhancement filters with explicit trade-offs
- [ ] Audio bitrate/sample-rate controls, normalization and optional noise reduction
- [ ] PDF optimization with warnings for readability, forms, searchability and accessibility trade-offs
- [ ] Optional AI image super-resolution/restoration adapter, opt-in and labelled as estimated reconstruction
- [ ] Structured processing reports showing applied settings, output properties, skipped controls and lossy operations
- [ ] Format/dependency capability detection and tests

**Exit criteria:** supported conversions run locally with visible progress, cancellation and clear failure messages; source files are preserved by default; no format is advertised as supported until its adapter and required dependencies are present and tested.

## Phase 8 — Activity Control
**Initial implementation:** opt-in foreground application tracking, local SQLite segments, active/idle totals, application ranking, recent timeline, pause/resume and clear-history controls are connected. See [Activity Control implementation status](ACTIVITY_CONTROL.md). Windows runtime validation remains pending.

- [ ] Opt-in Win32 foreground application collector
- [ ] Active, idle, locked, sleep and paused state tracking
- [ ] SQLite activity segments with monotonic duration accounting
- [ ] Overview, timeline and application usage views
- [ ] User-defined application categories and rules
- [ ] Hourly/daily/weekly/monthly analytics and activity heatmap
- [ ] Optional goals, CSV reports and history retention controls
- [ ] Pause/resume, collection-off, inspect/export/delete privacy controls
- [ ] Tests for PID reuse, idle transitions, sleep/resume, overlapping segments and interrupted sessions

**Exit criteria:** activity collection is opt-in, visible, local and lightweight; users can pause and delete it; no keystrokes, clipboard, screenshots or document contents are captured; all statistics derive from real recorded events.

## Cross-cutting module — Weather
- [ ] Global city search with country/region disambiguation and local timezone
- [ ] Real provider-backed current conditions and hourly/daily forecasts
- [ ] Precipitation probability and amounts, rain/snow, sustained wind and gusts
- [ ] Sunrise, sunset and daylight duration for the selected location
- [ ] Humidity, pressure, cloud cover, visibility and UV where available
- [ ] Saved cities, unit preferences, cache and offline/stale-data states
- [ ] Provider attribution, terms/rate-limit review, schema validation and tests

**Exit criteria:** all displayed values come from validated provider responses; missing data is never replaced with zero; local timezone, units, stale cache and provider limitations are explicit. See [Weather specification](WEATHER.md).

## Phase 9 — Automation Studio
- Workflow data model
- Trigger, condition and action catalogue
- Visual editor
- Validation and dry-run mode
- Background runner
- Cancellation, retries and audit history

**Exit criteria:** workflows execute through allow-listed module actions and survive the UI closing.

## Phase 10 — Data Recovery and backup
- Read-only scan engine integration
- Supported file-system and media capability matrix
- Image-first workflow for unstable drives
- Recoverable-file preview and filtering
- Restore to a different volume
- Recovery report and scan history
- Backup configuration and restore

**Exit criteria:** no source-volume writes during scanning, no restore to the source volume, and honest handling of SSD TRIM and unrecoverable data.

## Phase 11 — Local AI assistant
- Local inference process and model management
- Speech-to-text and text-to-speech adapters
- Intent and plan representation
- Allow-listed action execution
- Permission prompts for changes
- Plan preview, cancellation and result summary

**Exit criteria:** the model cannot directly execute arbitrary shell commands or bypass permission checks.

## Phase 12 — Release hardening
- Installer and clean uninstall
- Signed release artifacts where feasible
- Update channel and rollback strategy
- Localization and accessibility
- Performance and memory profiling
- Security review and user documentation

**Exit criteria:** reproducible release build, tested upgrade path and documented limitations.
