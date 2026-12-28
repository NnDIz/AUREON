# Security Policy

AUREON can inspect and modify a Windows system. Safety is a core product requirement.

## Permission levels

1. **Read-only:** inventory, telemetry, logs and analysis. No confirmation normally required.
2. **Routine action:** launching an application or running a user-created non-destructive workflow.
3. **System-changing:** editing startup entries, services, network settings or power configuration. Explain the effect and ask for confirmation.
4. **Destructive / high impact:** deleting data, modifying partitions, registry-wide changes or altering security controls. Require a separate, explicit confirmation and a clear preview; some operations may remain unsupported.

## Mandatory safeguards

- No silent privilege escalation and no UAC bypass.
- No arbitrary shell execution by the AI model.
- AI actions must resolve to a typed, allow-listed capability.
- Validate all paths, arguments and workflow inputs.
- Log system-changing operations and their outcomes.
- Prefer dry-run and preview before applying changes.
- Preserve a rollback snapshot when technically possible.
- Do not disable Windows security protections automatically.
- Never claim an operation succeeded unless the operating system confirms it.

## Data recovery safeguards

- Scan source media read-only wherever possible.
- Do not save recovered data to the source disk/partition.
- Recommend imaging failing media before repeated scans.
- Clearly communicate that SSD TRIM and overwritten data may be unrecoverable.
- Never promise recovery or invent a recovery probability.

## Reporting vulnerabilities

Please report security issues privately to the repository owner rather than publishing exploit details in an issue. A dedicated security contact will be added before a public stable release.
