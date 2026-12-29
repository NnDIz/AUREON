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
- Clipboard timeout and clipboard ownership behavior are tested.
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

## Recovery and encrypted backup design (implementation in progress)

Recovery support is now partially implemented in the native Vault core and UI. Encrypted backup/restore remains unimplemented. Do not treat recovery as release-ready until Windows CI and the full release tests pass.

### Recovery key

- Implemented: generate 32 random bytes with BCryptGenRandom and display as a 64-character hexadecimal recovery code. This is a 256-bit random secret, not a user-chosen password. A grouped/checksummed Base32 presentation is not implemented yet. The UI now requires the user to re-enter the full code before dismissing the one-time display.
- The recovery code is a high-entropy secret, not a short PIN. Explain that anyone holding it can recover the vault. It must be shown once, with explicit acknowledgement and a confirmation re-entry before setup is committed.
- Implemented: derive the recovery wrapping key with HKDF-SHA-256, a per-wrapper random 16-byte salt, and the versioned context `AUREON Vault DEK recovery v1`. Backup encryption must use a separate context.
- Implemented: wrap the existing 256-bit DEK with AES-256-GCM and a fresh 96-bit nonce. The versioned recovery-purpose string is authenticated as AAD. Persist a version byte, salt, nonce, tag, and wrapped DEK in `vault_meta`; never persist the recovery code or derived key.
- Implemented: recovery unlock decrypts the wrapped DEK, then re-wraps it with DPAPI for the current Windows user in a single SQLite transaction. The recovery wrapper remains intact. Wrong codes and modified wrappers fail authentication.
- Not implemented: recovery-key rotation. It must require an already-unlocked vault, explicit confirmation, a newly generated code, and successful confirmation re-entry. Commit atomically and warn about old backups.

### Encrypted backup container v1

- Snapshot SQLite using the SQLite online backup API into an in-memory database or the serialize API. Never write a plaintext temporary database, WAL, or export file to disk.
- Place a strict upper bound on serialized database size (initial target 256 MiB) and reject malformed or oversized inputs before allocation.
- Encrypt the serialized snapshot with AES-256-GCM. Derive a backup-specific key from the recovery code with HKDF-SHA-256, using a fresh random salt and a distinct context string. Use a fresh 96-bit nonce for every backup.
- Container fields: fixed magic bytes, format version, KDF/context identifier, salt, nonce, ciphertext length, authentication tag, ciphertext. Authenticate the complete fixed header as AAD. Reject unknown versions, trailing data, truncation, invalid lengths, and authentication failures.
- Save directly to a user-selected destination through a restrictive, newly created file. Never create plaintext staging files. Use write-then-flush and atomic rename where supported; do not overwrite an existing backup without explicit confirmation.
- Restore must decrypt and validate completely before touching the live vault. Deserialize into an isolated in-memory SQLite connection, validate required schema and metadata, and verify that the recovery wrapper decrypts to a 32-byte DEK. Only then close the live connection and atomically replace the database files, re-wrap the DEK with DPAPI for the current user, reopen, and run integrity checks. Preserve the previous database until the replacement passes validation; provide rollback on failure.
- Backup creation and restore must lock the Vault, clear in-memory secret buffers on every exit path, and never log recovery codes, key material, ciphertext contents, or record payloads.
- Backup UI must show destination, timestamp, file size, format version, and a restore verification result. A successful backup is not a successful restore: provide a verify-only operation and automated round-trip tests.

### Release tests required for this phase

- Correct recovery code restores access after DPAPI wrapper loss; incorrect code and modified recovery metadata fail closed.
- Recovery setup/rotation survives injected transaction failures without losing the previous working wrapper.
- Backup round-trip restores entries on a fresh Windows user profile and preserves the encrypted-at-rest invariant.
- Wrong recovery code, bit flips, truncation, appended bytes, unsupported versions, oversized lengths, and malformed SQLite all fail before replacing the live vault.
- Verify that no plaintext snapshot or recovery code is written to disk, logs, or WebView storage.
- Exercise interrupted writes and failed restore rollback. Test on a clean Windows 11 profile before release.


### Current implementation status

- Native recovery primitives and bridge actions are implemented: create recovery code and recover/unlock with code.
- The UI displays the code once, provides copy, and lets the user dismiss it. The code is not persisted in WebView storage.
- The native database stores only the versioned recovery wrapper. Recovery also re-wraps the DEK under the current Windows user's DPAPI.
- Regression tests cover recovery round-trip, rejection of a wrong code, and tampered recovery wrapper.
- Pending: run and pass the current Windows CI after the final recovery commits; add Base32/checksum presentation, rotation, backup/restore, and broader fault-injection tests.
