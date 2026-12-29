# AUREON Vault — Product and Technical Specification

**Status:** early implementation on `feature/aureon-vault-foundation`; not yet release-approved. Windows CI and security validation remain mandatory.

## Goal

A local-first password manager integrated into AUREON. It stores website credentials locally and offers browser autofill only after both fresh Windows Hello user verification and an explicit user click on **«Войти»**.

## User experience

### Main Vault screen
- Searchable list of saved website accounts with site icon, display name, username and last-used date.
- Categories, favorites and tags.
- Add, edit, duplicate and delete credential entries.
- Password reveal requires fresh Windows Hello verification.
- Password generator with configurable length and character sets.
- Security overview: weak/reused passwords and entries with outdated passwords. Checks run locally.
- Import/export is a later milestone and must clearly warn about plaintext export risk.

### Browser sign-in
1. User opens a website.
2. The extension detects a login form and checks for a credential matching the exact origin.
3. The extension displays the matching account(s); it does not fill anything automatically.
4. User chooses an account and presses **«Войти»**.
5. AUREON requests Windows Hello verification. Face is used when supported; Windows Hello may fall back to PIN or another configured method.
6. After successful verification, the extension fills the selected form and performs the explicitly requested submit action. No background login, no biometric-only login.
7. If verification fails, is cancelled or expires, no secret is returned and nothing is filled.

## Credential record

Suggested logical fields:
- id — random stable identifier.
- origin — canonical scheme, hostname and effective port.
- display_name — user-editable label.
- username_ciphertext and password_ciphertext — authenticated encrypted values.
- nonce / encryption metadata — unique per encrypted record.
- created_at, updated_at, last_used_at.
- notes_ciphertext — optional encrypted notes.
- favorite, tags, autofill_enabled.

Do not store plaintext secrets, decrypted form contents or authentication tokens in logs or analytics.

## Security requirements

- Encrypted SQLite database; authenticated encryption such as AES-256-GCM with unique nonce per record and versioned metadata.
- Random DEK protected by Windows user/device cryptographic facilities; evaluate a Windows Hello-backed key via supported Windows cryptographic APIs. DPAPI can protect key material as a fallback but is not itself biometric authentication.
- Fresh Windows Hello user verification before key release or credential decryption.
- No JavaScript access to the database or encryption keys.
- C++ Vault broker exposes narrow operations such as vault.listMatchingAccounts(origin), vault.authorizeAndGetCredential(entryId, origin, requestNonce) and vault.lock(). It must not expose arbitrary SQL, file access or a get-all-passwords endpoint.
- Bind every credential request to the active tab's exact origin and a short-lived request nonce.
- Native Messaging host accepts requests only from the registered extension ID(s), validates strict schemas and limits message sizes.
- No credentials for lookalike domains, insecure HTTP or unexpected cross-origin frames by default.
- Secrets are returned only for the selected account and active tab, after verification; keep them in memory briefly.
- Lock on timeout, Windows lock, user switch, explicit lock and application shutdown.
- Audit metadata only: timestamp, origin, selected entry ID and outcome. Never log the username/password or form values.

## Browser support

Implement the extension against standard WebExtensions APIs and Native Messaging. Validate each browser independently. Initial target order: Edge and Chrome, then Firefox and Zen Browser after compatibility tests. Do not claim a browser is supported until the full install, native-host registration, Windows Hello prompt and autofill flow pass.

## Out of scope for first release

- Cloud password synchronization.
- Automatic login without a user click.
- Password capture by monitoring arbitrary keystrokes or reading all page fields.
- TOTP storage/autofill.
- Passkey replacement or passkey synchronization.
- Remote access to the vault.

## Acceptance criteria

- Vault database contains no plaintext credentials.
- No secret is released after a failed, cancelled or expired Windows Hello prompt.
- No credential is offered for a non-matching origin.
- No form is filled until the user presses **«Войти»**.
- Native host rejects malformed, oversized, replayed and untrusted requests.
- Locking the vault invalidates outstanding requests and clears active decrypted session material as far as practical.
- Browser integration is tested independently for each claimed browser.
- Security review documents the limits of protection against malware running as the current Windows user.

## Current native implementation snapshot

The feature branch currently contains:
- AES-256-GCM encrypted records in a dedicated SQLite database.
- A random 256-bit DEK wrapped with current-user Windows DPAPI.
- Windows user verification followed by a separate in-app confirmation before DPAPI unlock. Windows may accept PIN; this is not biometric-only authentication.
- One-time 256-bit recovery code display, recovery unlock, and recovery-key rotation.
- Encrypted `.auvault` backup export using a backup-specific HKDF-SHA-256 context and AES-256-GCM.
- Restore validation: authenticated container, SQLite integrity check, required-table check, recovery-wrapper validation, DPAPI re-wrap for the current Windows user, and rollback-preserving replacement.
- Automated regression tests for record tampering, wrapped-key tampering, recovery round-trip, wrong recovery code, backup round-trip, tampered backup, and recovery rotation.

Not yet implemented or release-approved:
- Argon2id master-password unlock.
- Automatic/scheduled backups and backup history metadata.
- Verify-only backup UI.
- Secure notes, identity and payment-card entry workflows, entry editing/duplicate, tags/favorites, audit log and password health analysis.
- Browser extension/native messaging host.
- Full fuzzing, fault-injection, independent security review and clean-machine Windows validation.

The backup format is versioned and uses the `AUVB` magic, version byte, random salt, nonce, ciphertext length, authentication tag and ciphertext. The fixed header is authenticated as AES-GCM AAD. The native implementation currently caps the database image at 256 MiB and refuses to overwrite an existing backup file. Recovery rotation does not re-encrypt old backups: each older backup must be kept with the recovery code that created it.

## Delivery phases

1. **Vault foundation:** data model, encrypted storage, key lifecycle, lock/unlock, audit events and UI.
2. **Windows Hello:** native user-verification adapter, cancellation/timeout behavior and fallback handling.
3. **Browser bridge:** Native Messaging host, extension popup/content script, exact-origin policy and explicit fill/submit.
4. **Hardening:** threat tests, browser compatibility, import/export review and user documentation.
