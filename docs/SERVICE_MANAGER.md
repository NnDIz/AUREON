# Windows Services Manager

## Inventory

The native Service Control Manager adapter enumerates Win32 services and returns:

- Display name and service name.
- Description, executable command line, and service account.
- Current state, process ID, start type, and delayed automatic start.
- Declared service dependencies.
- Whether AUREON considers the service protected and which operations are available.

The inventory is read-only. It requests query rights and does not attempt to open or change service configuration during enumeration. The current implementation is bounded to the Windows Win32 service inventory and is not a driver inventory.

## Controls

- Start, stop, and restart are explicit user-confirmed actions.
- Operations run on a worker thread and wait up to 15 seconds for the requested state.
- Stop and restart inspect active dependent services first and refuse the stop when active dependents are found.
- Disabled services cannot be started until their startup configuration is changed.
- A small denylist of core Windows services is protected from start/stop/restart actions. A protected service cannot be changed to Disabled from AUREON.
- Windows service ACLs remain authoritative. The app does not elevate itself or bypass access denied.

## Startup type changes and recovery

Supported startup types are Automatic, Delayed Automatic, Manual, and Disabled. Boot-start and system-start service types are displayed but not modified; the native host rejects direct requests to change them as well.

Before changing a service's startup type, AUREON writes a backup under HKCU\Software\AUREON\ServiceBackups. The backup stores the exact service name, display name, original start type, original delayed-auto-start flag, and intended target values. The registry key is flushed before the service configuration is changed.

The opaque service identifier is a SHA-256 digest of the service name. The native host resolves the identifier against the live SCM inventory before acting; it never accepts an arbitrary service name from the UI.

Restore checks that the current configuration still matches the saved target configuration. If another program or administrator changed it after the backup, restore is refused rather than overwriting the external change. A successful restore is verified before the backup is removed.

## Safety and known limitations

- Service control may interrupt Windows features or third-party applications.
- Active dependent services are checked before stop/restart. Dependencies are not recursively stopped.
- Some services require administrator privileges or special service ACL rights.
- The protected-service denylist is conservative but is not a substitute for Windows service protection or service ACLs.
- Service start/stop actions are not transactional. A restart can stop a service and then fail to start it again; AUREON reports this state explicitly.
- Publisher signature verification, service binary reputation checks, recovery-action configuration, driver services, and remote service control are not implemented.
- The Windows runtime test matrix (standard user/admin, protected services, active dependents, disabled services, service transitions, delayed-auto-start restore, external configuration conflicts) remains outstanding. CI compilation is not equivalent to exercising service controls on a Windows machine.
