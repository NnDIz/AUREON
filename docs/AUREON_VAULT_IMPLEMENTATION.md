# AUREON Vault — implementation contract

> Implementation snapshot (2026-12-29): the native baseline includes AES-256-GCM record encryption, DPAPI current-user key wrapping, a dedicated SQLite file, and a WebView2 request bridge. Unlock now requires a Windows user-verification prompt followed by a separate in-app confirmation within 45 seconds. The Windows verification runs on a worker thread and is owned by the desktop window. This is still an early development implementation, not a security-audited release. Windows Hello may use the configured Windows PIN; the API proves user verification, not biometric-only identity.

Status: early implementation in progress. This document describes intended behavior and current implementation; passing CI is not a security audit or release approval.

## Product scope

A local-first credential vault inside AUREON. No cloud sync, telemetry, password export by default, or third-party password service is required. The vault must remain useful offline.

### User flows

1. First launch: explain local-only storage, create a master unlock secret, confirm it, and create a recovery key. Recovery material is shown once and is never transmitted.
2. Unlock: Windows Hello user verification where supported, followed by an explicit in-app confirmation action. If Hello is unavailable, use the configured master secret. Do not silently downgrade.
3. Vault home: search, filter, sort, item count, last unlock time, lock action, and clear locked/unlocked state.
4. Entry types: website login, secure note, identity, and payment-card metadata. Never store CVV.
5. Entry CRUD: create, view, edit, duplicate, delete with confirmation, and copy individual fields. Clipboard contents must be cleared after a short timeout when possible.
6. Password generator: configurable length, character groups, exclusion of ambiguous characters, cryptographic randomness, and strength estimate. Never use Math.random for secrets.
7. Audit: local event log for unlock, lock, create, update, delete, copy, failed authentication, and recovery. Never log secret values.
8. Browser integration: later phase, via a separately signed extension and a narrowly scoped native-messaging host. The extension must verify exact origin, require user confirmation before filling, and never expose the master key to page JavaScript.

## Security architecture

### Cryptography

- Use Windows CNG / BCrypt for cryptographic operations.
- Generate a random 256-bit data-encryption key (DEK) using BCryptGenRandom.
- Encrypt each record independently with AES-256-GCM and a fresh 96-bit nonce.
- Store the GCM authentication tag alongside ciphertext. Bind record ID, schema version, and record type as authenticated additional data (AAD).
- Never reuse a nonce with the same key.
- Keep the DEK wrapped by a key-encryption key protected using Windows DPAPI with user scope. The DPAPI-protected blob is not itself the encryption key.
- The master unlock secret must be processed with a memory-hard KDF (Argon2id via a vetted, pinned dependency) before it can participate in key-unwrapping. If the dependency is not present, do not silently substitute a weak custom KDF; keep this path disabled until dependency and parameters are reviewed.
- Windows user verification is integrated through the desktop interop API. A successful verification creates a one-use, 45-second native authorization ticket; a second explicit UI action consumes it before DPAPI unwrapping. The prompt runs off the WebView UI thread. Windows may accept PIN, face, fingerprint, or another configured credential; do not describe this as biometric-only. This remains a user-verification gate, not a cryptographic primitive.
- Constant-time comparison for authentication verifiers. Zero sensitive buffers with SecureZeroMemory / SecureZeroMemory-compatible routines on every exit path.

### Storage

- Use a dedicated SQLite database file under %LOCALAPPDATA%\\AUREON\\Vault.
- Enable foreign keys, WAL, busy timeout, and restrictive file ACLs for the current user.
- Persist only metadata in plaintext: opaque record ID, type, timestamps, schema version, nonce, authentication tag, and ciphertext. Titles/usernames/URLs are sensitive and must be encrypted too; do not leak them through SQLite indexes or logs.
- Do not use the existing general AUREON settings database for secret payloads.
- Use prepared statements only. Disable SQLite extension loading. Use a transaction for every mutation.
- Backups must be encrypted and include a versioned manifest. Never create plaintext temporary export files.

### Locking and lifecycle

- Lock on explicit request, application exit, WebView visibility loss, and five minutes of inactivity while the Vault workspace is active. Native Windows session-lock notifications and user-switch handling remain a release requirement.
- On lock: zero in-memory DEK and decrypted record buffers, clear sensitive UI, cancel pending clipboard timers, and stop browser/native-messaging sessions.
- Do not persist decrypted secrets in WebView localStorage, sessionStorage, IndexedDB, cache, or diagnostic logs.
- Avoid passing secret values in URLs, command-line arguments, process environment, or window titles.
- Clipboard copy must be opt-in per field and show a visible confirmation. Clear clipboard only if it still contains the value copied by AUREON.

## Native bridge contract

Use request IDs and typed responses, matching the existing WebView2 bridge convention. Proposed request types:

- vault-status
- vault-initialize
- vault-unlock
- vault-lock
- vault-list
- vault-get
- vault-create
- vault-update
- vault-delete
- vault-generate-password
- vault-recovery-rotate

All mutating requests must validate payload sizes, types, record IDs, and current unlocked state in native code. UI state is never an authorization boundary. Require an explicit confirmation flag for delete and recovery rotation. Never accept arbitrary SQL, file paths, or cryptographic parameters from the WebView.

The native bridge must return only the minimum fields needed by the UI. Secret values should be returned only for an explicitly requested record while unlocked. Responses must not be cached by WebView.

## Browser extension phase (separate deliverable)

- Chromium/Firefox extension with a native-messaging host installed by the AUREON installer.
- Host accepts a strict versioned JSON schema and rejects oversized or unknown messages.
- Extension requests candidate credentials only for the active tab's exact origin; no wildcard subdomain matching by default.
- Filling requires an explicit user gesture and a confirmation panel. No automatic submit.
- Content scripts must not receive the vault master key or DEK. Only the selected credential fields are sent to the isolated content-script channel after confirmation.
- No remote scripts, analytics, or external network requests.

## UI acceptance criteria

- Locked screen clearly explains why the vault is locked and offers unlock/setup actions.
- Unlocked view has search, type filters, empty state, add-entry flow, and visible lock control.
- Secret fields are masked by default. Reveal is temporary and resets when navigating away or locking.
- Add/edit forms validate required fields and display errors without discarding entered non-secret metadata.
- Delete and recovery actions require a second explicit confirmation.
- Every action has loading, success, and failure states. Never display success until native response confirms it.
- Keyboard navigation, screen-reader labels, and responsive layout are required.

## Release gates

Vault must not be marked complete until all of these are true:

- AES-GCM known-answer tests pass and tamper/wrong-key tests fail closed.
- DPAPI wrap/unwrap tests pass for current-user scope and fail for another user.
- KDF parameters and dependency version are documented and pinned.
- Database inspection confirms no plaintext secrets or identifying metadata.
- Crash/exit/session-lock paths clear sensitive buffers and lock the vault.
- Fuzz tests cover native bridge JSON validation and record IDs.
- Credential and recovery-code clipboard copies use a conditional 30-second cleanup: the clipboard is cleared only if it still contains the value copied by AUREON. Automated UI/Windows clipboard-provider testing remains a release task.
- Browser extension is not advertised as available until the native host and extension are separately implemented, packaged, signed, and tested.
- Windows build, install, upgrade, and uninstall are tested on a clean Windows 11 machine.

## Delivery sequence

1. Native cryptographic/storage core and automated tests.
2. Native bridge and lifecycle locking.
3. Full Vault UI and CRUD flows.
4. Recovery and encrypted backup/restore.
5. Browser extension and native messaging host.
6. Security review and Windows release validation.

The module is complete only after the release gates pass.

## Recovery and encrypted backup/restore

This feature is implemented on the feature branch but is not release-approved. The pull request must remain unmerged until the release gates below pass.

### Recovery code

- Generate 32 bytes with the Windows system RNG and display as 64 hexadecimal characters.
- Derive a recovery wrapping key using HKDF-SHA-256 with a random 16-byte salt and the domain string `AUREON Vault DEK recovery v1`.
- Wrap the 32-byte data-encryption key with AES-256-GCM and a fresh 96-bit nonce. Authenticate the versioned purpose string as AAD.
- Store only the version, salt, nonce, tag, and wrapped key in `vault_meta`. Never store the recovery code or derived key.
- Recovery validates the GCM tag, unwraps the data key, and re-wraps it with DPAPI for the current Windows account.
- Recovery-key rotation is implemented as an atomic metadata upsert and returns a newly generated code once. Existing backup files remain dependent on the previous code; users must retain old codes for old backups.

### Backup container v1

- Format: magic `AUVB`, version byte, 16-byte salt, 12-byte nonce, 8-byte little-endian ciphertext length, 16-byte GCM tag, ciphertext.
- The 41-byte fixed header is authenticated as AES-GCM AAD.
- Backup key derivation uses HKDF-SHA-256 with a distinct context, `AUREON Vault encrypted backup v1`, so it is not interchangeable with the recovery wrapping key.
- A consistent snapshot is created with SQLite's online backup API into an in-memory database, including committed WAL content. The serialized image is encrypted in memory; export creates no plaintext staging file. Restore stages a temporary SQLite database image whose credential records remain AES-GCM-encrypted and whose data key is re-wrapped with the current Windows account's DPAPI.
- The file is created with `CREATE_NEW`, write-through semantics, and is never silently overwritten.
- Backup creation and verify-only validation authenticate every encrypted record. Restore validates the container bounds, format version, exact length, GCM authentication, SQLite integrity, required tables, recovery wrapper, and every record tag before replacing the live database. The previous database is retained as a rollback file until the restored database reopens successfully. The recovered data key is re-wrapped with the current Windows account's DPAPI.
- The Windows bridge uses native file dialogs. The UI exposes separate create, verify-only, and restore actions. Verification decrypts only into process memory, checks SQLite integrity, validates the recovery wrapper, and authenticates each record without replacing the live database. The UI requires explicit confirmation for export/restore and asks for the recovery code; the native layer independently enforces confirmation and validates the code.

### Current implementation status

Implemented on the feature branch:
- One-time recovery-code creation and recovery unlock.
- Recovery-code rotation.
- Encrypted backup export and restore.
- Verify-only backup validation deserializes a private SQLite-owned buffer into an in-memory connection in read-only, defensive mode with trusted schema disabled and memory-only temp storage. The standalone snapshot header is normalized away from WAL mode before inspection. Every encrypted record is authenticated; verification never replaces the live database.
- Native save/open dialogs and no-overwrite backup creation.
- Regression coverage for recovery round-trip, wrong recovery code, malformed recovery metadata, backup round-trip, verify-only validation, wrong backup code, modified backup ciphertext, truncation, appended bytes, unsupported backup versions, corrupted-source backup refusal, and preservation of the live vault after rejected restore. Fault injection covers interrupted backup writes, failed database replacement, and failure to reopen the new database followed by rollback to the original database. Rollback-reopen failure and low-level transaction fault injection remain pending.

Not yet release-complete:
- Backup inventory/history is intentionally out of scope: each operation uses a native file picker, and AUREON does not persist backup paths or maintain a plaintext catalog. This avoids stale path records and unnecessary filesystem metadata in the vault.
- Automated fault injection for rollback-reopen failures and low-level transaction failures.
- Fresh Windows-user-profile restore test and independent security review.
- Full release testing for install, upgrade, uninstall, lock/session transitions, and clipboard behavior on supported Windows configurations.
- A grouped/checksummed recovery-code presentation; the current 64-character hexadecimal form remains intentional until a separately tested encoding is implemented.

### Release gates

Do not merge or advertise Vault as release-ready until:
- The latest Windows CI build and all Vault tests pass.
- Backup/restore corruption and rollback tests pass on Windows.
- Restore is verified on a clean Windows profile.
- No plaintext credentials, recovery codes, or decrypted credential payloads are written to disk, logs, or WebView storage. Restore may stage a SQLite image containing only encrypted record payloads and DPAPI-wrapped key metadata.
- Backup inventory/history is intentionally excluded from release scope; the native file picker is the source of truth for user-selected backup files.
- A security review confirms the crypto, key lifecycle, database snapshot, file replacement, and error paths.
