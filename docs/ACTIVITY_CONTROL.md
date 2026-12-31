# AUREON Activity Control — Specification

## Purpose

Activity Control is a native AUREON workspace for understanding how the PC is being used over time. It records application usage and user-presence states locally, then presents timelines, statistics and configurable goals. It is an activity analytics tool, not a keylogger or employee-surveillance system.

## Main workspace sections

- **Overview:** today's active time, idle time, locked/sleep time, number of applications used, average session length and most-used applications.
- **Timeline:** chronological segments for active applications and state transitions, with start/end time and duration.
- **Applications:** usage totals, last used time, executable identity and user-defined categories.
- **Analytics:** usage by hour, day, week and month; category breakdowns; activity heatmap; comparison between periods.
- **Goals:** optional user-defined limits or targets for applications/categories and daily active-time goals. Goals are informational by default; no app is blocked automatically.
- **Reports:** export selected date ranges to CSV. Other export formats may be added after implementation.
- **Settings:** collection toggle, idle threshold, category rules, retention period, privacy controls and pause/resume.

## Collection model

- Detect the foreground application using supported Win32 APIs and process/window metadata.
- Attribute time to the foreground application only while the user is considered active. Use input-idle state and configurable idle threshold; do not capture actual keystrokes or mouse content.
- Record transitions between active, idle, locked, sleeping, paused and resumed states using Windows session/power notifications where available.
- Measure durations using a monotonic clock and close/reconcile open segments after shutdown or restart. Never double-count overlapping intervals.
- Store executable path, stable process identity where available, application display name, category, timestamps and duration.
- Window titles are optional and disabled by default. When enabled, explain that titles can contain private information; provide exclusion rules and a clear-data action.
- Do not record keystrokes, clipboard contents, screenshots, typed text, passwords or document contents.
- Website-level tracking is not part of the initial scope. Application usage may show the browser as an application, but must not claim to know which sites were visited.

## Categorization

- Provide built-in broad categories such as Work, Study, Communication, Media, Games, Utilities and Other.
- Allow users to create, rename and recolor categories and assign applications manually.
- Allow explicit per-application rules; avoid guessing category based on executable names when confidence is low.
- Provide an uncategorized state and make rule precedence visible.
- Category changes should recalculate reports without rewriting the underlying raw activity segments.

## Privacy and control

- All collection and storage are local by default. No cloud upload or telemetry.
- Show a persistent visible collection status and the current pause state.
- Provide one-click pause/resume and a global collection-off switch.
- Do not start collecting until the user has enabled it in settings.
- Let users inspect, export and delete their activity history, including a full clear-history action.
- Configure a retention period; do not silently keep unlimited detailed history.
- Protect the local database with normal Windows user-profile access controls. Do not claim protection from malware running as the same user.
- Do not run hidden background collection. If background collection is enabled, disclose its startup behavior and provide a tray/status control.
- Collection must stop or mark state transitions correctly during Windows lock, sleep, user switch and shutdown.

## Storage and architecture

- Use SQLite with versioned migrations and indexed time/application/category fields.
- Keep raw activity segments separate from derived aggregates so reports can be recalculated.
- Use a dedicated C++ Win32 collector service/component; send typed events to the application storage layer.
- Keep the collector lightweight: event-driven state transitions where possible, bounded polling only for foreground-window changes, and no high-frequency busy loops.
- Handle PID reuse by combining process ID with process start time or another stable process-instance identity.
- Use monotonic time for durations and wall-clock timestamps for display and calendar grouping.
- If collection was interrupted, mark incomplete intervals rather than inventing precise durations.

## Acceptance criteria

1. Collection is opt-in and visibly indicated.
2. Foreground application durations are accurate within documented sampling/event limits and never overlap.
3. Idle, locked, sleep and paused intervals are distinguished from active use.
4. Users can pause, resume, disable, inspect, export and delete their data.
5. Window-title collection is off by default and has explicit privacy warnings.
6. No keystrokes, clipboard contents, screenshots or document contents are collected.
7. Reports and heatmaps use stored real events only; empty data is shown as empty, not fabricated.
8. Collection remains lightweight and does not block the UI.
9. Website-level tracking is not advertised until a separately permissioned browser integration exists and is tested.


## Initial implementation status — connected native module

The first working slice is connected to the Windows host and local SQLite storage:

- Collection is **off by default** and can be enabled or paused from the Activity Control workspace.
- The collector samples the foreground process every 10 seconds while AUREON is running. It records the executable name/path, PID, process creation identity, state and measured duration. Process identity includes the creation timestamp to avoid confusing a reused PID with the earlier process.
- Active time is attributed to the foreground application. After five minutes without user input, samples are recorded as idle time. Samples are buffered during this five-minute grace period and are committed as active if input resumes, or reclassified as idle when the threshold is reached; this can delay the newest visible totals by up to five minutes.
- Durations use GetTickCount64 (monotonic elapsed time); intervals after a gap longer than 15 seconds are discarded rather than guessed. This prevents a long application suspension or sleep interval from being added as foreground usage.
- The UI displays today's active/idle totals, up to 20 applications and the latest 100 timeline segments. The sidebar displays whether collection is enabled.
- Activity data is stored in a separate local SQLite database at %LOCALAPPDATA%\AUREON\activity.db. It is not uploaded or copied into the general event journal.
- Retention is bounded to 30 days and 20,000 segments. A user can clear the activity history from the module after confirmation.
- The collector does not capture window titles, websites, keystrokes, mouse events, clipboard, screenshots, document contents or file contents. AUREON itself may appear as a foreground application in the report.

### Current limitations and test requirements

- Collection runs only while the AUREON desktop application is running. It is not a Windows service or hidden background agent.
- Sampling is approximate at 10-second intervals. Short application switches between samples may not appear as separate entries.
- Windows lock state is not yet identified as a separate state. The idle threshold may classify a locked session as idle after five minutes, but the module does not claim exact lock/unlock timing.
- Sleep/resume transitions are not yet represented as a dedicated state. Long gaps over 15 seconds are omitted.
- Categories, user rules, hourly/weekly/monthly analytics, heatmaps, goals and CSV export are not implemented yet.
- Windows runtime tests remain required for idle transitions, process exit/PID reuse, lock/unlock, sleep/resume, app switching, retention, clear-history behavior and database recovery. CI compilation alone does not validate these behaviors.
