#define UNICODE
#define _UNICODE
#include "vault.h"
#include <windows.h>
#include <sqlite3.h>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <iterator>
#include <string>
namespace fs = std::filesystem;
static int failures = 0;
static void Check(bool condition, const char* message) {
    if (!condition) { ++failures; std::cerr << "FAIL: " << message << "\n"; }
}
static fs::path NewRoot(const wchar_t* label) {
    GUID id{}; CoCreateGuid(&id); wchar_t guid[40]{}; StringFromGUID2(id, guid, 40);
    fs::path root = fs::temp_directory_path() / L"AUREON-Vault-Tests" / label / guid;
    fs::create_directories(root); aureon::vault::SetTestRoot(root.wstring()); return root;
}
static fs::path DbPath(const fs::path& root) { return root / L"vault.db"; }
static bool ContainsBytes(const fs::path& path, const std::string& needle) {
    std::ifstream in(path, std::ios::binary); if (!in) return false;
    const std::string bytes((std::istreambuf_iterator<char>(in)), std::istreambuf_iterator<char>());
    return bytes.find(needle) != std::string::npos;
}
static bool Sql(const fs::path& path, const char* sql) {
    sqlite3* db = nullptr; if (sqlite3_open16(path.c_str(), &db) != SQLITE_OK) { if (db) sqlite3_close(db); return false; }
    char* error = nullptr; const int rc = sqlite3_exec(db, sql, nullptr, nullptr, &error);
    if (error) sqlite3_free(error); sqlite3_close(db); return rc == SQLITE_OK;
}
static std::wstring SavedId(const std::wstring& result) {
    const auto at = result.find(L"\"id\":\"");
    return at == std::wstring::npos ? L"" : result.substr(at + 6, 36);
}
static void TestLifecycleAndTransactions() {
    const auto root = NewRoot(L"lifecycle");
    Check(aureon::vault::StatusJson().find(L"\"initialized\":false") != std::wstring::npos, "new vault starts uninitialized");
    Check(aureon::vault::Initialize().find(L"\"ok\":true") != std::wstring::npos, "initialize vault");
    aureon::vault::Lock();
    Check(aureon::vault::Unlock().find(L"\"ok\":true") != std::wstring::npos, "unlock DPAPI-wrapped key");
    const std::wstring payload = L"{\"title\":\"Regression entry\",\"password\":\"vault-test-secret-9f31\"}";
    const auto saved = aureon::vault::Save(L"", payload); const auto id = SavedId(saved);
    Check(saved.find(L"\"ok\":true") != std::wstring::npos, "save encrypted entry");
    Check(id.size() == 36, "save returns UUID record id");
    Check(aureon::vault::GetJson(id).find(L"vault-test-secret-9f31") != std::wstring::npos, "round-trip decrypts record");
    aureon::vault::Lock();
    Check(aureon::vault::GetJson(id).find(L"locked_or_invalid_id") != std::wstring::npos, "locked vault refuses record reads");
    Check(aureon::vault::Unlock().find(L"\"ok\":true") != std::wstring::npos, "re-unlock after lock");
    Check(aureon::vault::Remove(id).find(L"\"ok\":true") != std::wstring::npos, "delete record");
    Check(aureon::vault::Remove(id).find(L"not_found") != std::wstring::npos, "delete missing record fails");
    aureon::vault::Shutdown();
    Check(fs::exists(DbPath(root)), "database created in isolated test profile");
    Check(!ContainsBytes(DbPath(root), "vault-test-secret-9f31"), "database does not contain plaintext secret");
    fs::remove_all(root);
}
static void TestCiphertextTamperingFailsClosed() {
    const auto root = NewRoot(L"tamper-record");
    Check(aureon::vault::Initialize().find(L"\"ok\":true") != std::wstring::npos, "initialize tamper test vault");
    const auto saved = aureon::vault::Save(L"", L"{\"password\":\"ciphertext-tamper-probe\"}");
    const auto id = SavedId(saved); aureon::vault::Shutdown();
    std::string id8; id8.reserve(id.size());
    for (wchar_t ch : id) id8.push_back(static_cast<char>(ch));
    const std::string sql = "UPDATE vault_entries SET ciphertext=zeroblob(length(ciphertext)) WHERE id='" + id8 + "'";
    Check(Sql(DbPath(root), sql.c_str()), "tamper ciphertext in isolated database");
    Check(aureon::vault::Unlock().find(L"\"ok\":true") != std::wstring::npos, "DPAPI key still unlocks after ciphertext tamper");
    Check(aureon::vault::GetJson(id).find(L"authentication_failed") != std::wstring::npos, "AES-GCM rejects modified ciphertext");
    aureon::vault::Shutdown(); fs::remove_all(root);
}
static void TestWrappedKeyTamperingFailsClosed() {
    const auto root = NewRoot(L"tamper-key");
    Check(aureon::vault::Initialize().find(L"\"ok\":true") != std::wstring::npos, "initialize wrapped-key tamper vault");
    aureon::vault::Shutdown();
    Check(Sql(DbPath(root), "UPDATE vault_meta SET meta_value=zeroblob(length(meta_value)) WHERE meta_key='wrapped_dek'"), "tamper wrapped DPAPI key");
    Check(aureon::vault::Unlock().find(L"account_protection_failed") != std::wstring::npos, "tampered wrapped key cannot unlock");
    aureon::vault::Shutdown(); fs::remove_all(root);
}

static std::wstring RecoveryCode(const std::wstring& result) {
    const auto key = result.find(L"\"recovery_code\"");
    if (key == std::wstring::npos) return L"";
    const auto colon = result.find(L':', key);
    if (colon == std::wstring::npos) return L"";
    const auto quote = result.find(L'"', colon + 1);
    if (quote == std::wstring::npos) return L"";
    const auto valueStart = quote + 1;
    const auto valueEnd = result.find(L'"', valueStart);
    return valueEnd == std::wstring::npos ? L"" : result.substr(valueStart, valueEnd - valueStart);
}
static void TestRecoveryCodeRoundTrip() {
    const auto root = NewRoot(L"recovery");
    Check(aureon::vault::Initialize().find(L"\"ok\":true") != std::wstring::npos, "initialize recovery test vault");
    const auto saved = aureon::vault::Save(L"", LR"({"title":"Recovery probe","password":"recovery-round-trip-secret"})");
    const auto id = SavedId(saved);
    const auto created = aureon::vault::CreateRecoveryCode();
    const auto code = RecoveryCode(created);
    Check(created.find(L"\"ok\":true") != std::wstring::npos, "create recovery code");
    Check(code.size() == 64, "recovery code is 256-bit hex");
    Check(aureon::vault::CreateRecoveryCode().find(L"recovery_already_configured") != std::wstring::npos, "recovery code cannot be silently replaced");
    aureon::vault::Lock();
    std::wstring wrong = code; if (!wrong.empty()) wrong[0] = wrong[0] == L'0' ? L'1' : L'0';
    Check(aureon::vault::Recover(wrong).find(L"recovery_authentication_failed") != std::wstring::npos, "wrong recovery code fails closed");
    Check(aureon::vault::Recover(code).find(L"\"recovered\":true") != std::wstring::npos, "correct recovery code restores access");
    Check(aureon::vault::GetJson(id).find(L"recovery-round-trip-secret") != std::wstring::npos, "recovered key decrypts existing records");
    aureon::vault::Lock();
    Check(aureon::vault::Unlock().find(L"\"ok\":true") != std::wstring::npos, "recovery re-wraps key with current DPAPI account");
    aureon::vault::Shutdown();
    Check(!ContainsBytes(DbPath(root), "recovery-round-trip-secret"), "recovery test database contains no plaintext record");
    Check(!ContainsBytes(DbPath(root), "recovery_code"), "recovery code is not stored as plaintext metadata");
    fs::remove_all(root);
}
static void TestEncryptedBackupRoundTripAndRotation() {
    const auto root = NewRoot(L"backup-roundtrip");
    Check(aureon::vault::Initialize().find(L"\"ok\":true") != std::wstring::npos, "initialize backup test vault");
    const auto id = SavedId(aureon::vault::Save(L"", LR"({"title":"Backup probe","password":"backup-round-trip-secret"})"));
    const auto oldCode = RecoveryCode(aureon::vault::CreateRecoveryCode());
    Check(oldCode.size() == 64, "create backup recovery code");
    const auto backup = root / L"first.auvault";
    Check(aureon::vault::CreateBackup(backup.wstring(), oldCode).find(L"\"ok\":true") != std::wstring::npos, "create encrypted backup");
    Check(!ContainsBytes(backup, "backup-round-trip-secret"), "backup does not contain plaintext credential");
    const auto originalBackupSize = fs::file_size(backup);
    Check(aureon::vault::CreateBackup(backup.wstring(), oldCode).find(L"backup_write_failed") != std::wstring::npos, "existing backup is never overwritten");
    Check(fs::file_size(backup) == originalBackupSize &&
        aureon::vault::ValidateBackup(backup.wstring(), oldCode).find(L"\"verified\":true") != std::wstring::npos,
        "existing backup remains intact after overwrite refusal");
    const auto interruptedBackup = root / L"interrupted.auvault";
    aureon::vault::SetTestBackupWriteFailure(true);
    Check(aureon::vault::CreateBackup(interruptedBackup.wstring(), oldCode).find(L"backup_write_failed") != std::wstring::npos, "interrupted backup write is reported");
    Check(!fs::exists(interruptedBackup), "partial backup file is removed after write failure");
    const auto verifyResult = aureon::vault::ValidateBackup(backup.wstring(), oldCode);
    if (verifyResult.find(L"\"verified\":true") == std::wstring::npos) std::wcerr << L"Verify result: " << verifyResult << L"\\n";
    Check(verifyResult.find(L"\"verified\":true") != std::wstring::npos, "verify backup without restoring");
    Check(!fs::exists(DbPath(root).wstring() + L".verify.tmp"), "verification does not write plaintext staging database");
    Check(aureon::vault::ValidateBackup(backup.wstring(), L"0000000000000000000000000000000000000000000000000000000000000000").find(L"backup_authentication_failed") != std::wstring::npos, "verification rejects wrong recovery code");

    const auto damaged = root / L"damaged.auvault";
    fs::copy_file(backup, damaged);
    { std::fstream file(damaged, std::ios::in | std::ios::out | std::ios::binary); file.seekg(-1, std::ios::end); char byte = 0; file.read(&byte, 1); byte ^= 0x01; file.seekp(-1, std::ios::end); file.write(&byte, 1); file.flush(); }
    Check(aureon::vault::ValidateBackup(damaged.wstring(), oldCode).find(L"backup_authentication_failed") != std::wstring::npos, "verification detects ciphertext tampering");
    Check(aureon::vault::RestoreBackup(damaged.wstring(), oldCode).find(L"backup_authentication_failed") != std::wstring::npos, "tampered backup cannot be restored");
    Check(aureon::vault::GetJson(id).find(L"backup-round-trip-secret") != std::wstring::npos, "rejected backup leaves live vault untouched");

    const auto truncated = root / L"truncated.auvault";
    fs::copy_file(backup, truncated);
    fs::resize_file(truncated, fs::file_size(truncated) - 1);
    Check(aureon::vault::ValidateBackup(truncated.wstring(), oldCode).find(L"backup_length_invalid") != std::wstring::npos, "verification rejects truncated backup");
    Check(aureon::vault::RestoreBackup(truncated.wstring(), oldCode).find(L"backup_length_invalid") != std::wstring::npos, "restore rejects truncated backup");

    const auto appended = root / L"appended.auvault";
    fs::copy_file(backup, appended);
    { std::ofstream out(appended, std::ios::binary | std::ios::app); out.put('X'); }
    Check(aureon::vault::RestoreBackup(appended.wstring(), oldCode).find(L"backup_length_invalid") != std::wstring::npos, "backup with trailing bytes is rejected");

    const auto unsupported = root / L"unsupported.auvault";
    fs::copy_file(backup, unsupported);
    { std::fstream file(unsupported, std::ios::in | std::ios::out | std::ios::binary); file.seekp(4); const char version = 2; file.write(&version, 1); file.flush(); }
    Check(aureon::vault::RestoreBackup(unsupported.wstring(), oldCode).find(L"backup_format_unsupported") != std::wstring::npos, "unsupported backup version is rejected");
    Check(aureon::vault::GetJson(id).find(L"backup-round-trip-secret") != std::wstring::npos, "malformed backups leave live vault untouched");

    Check(aureon::vault::Remove(id).find(L"\"ok\":true") != std::wstring::npos, "mutate vault after backup");
    const auto restoreResult = aureon::vault::RestoreBackup(backup.wstring(), oldCode);
    if (restoreResult.find(L"\"restored\":true") == std::wstring::npos) std::wcerr << L"Restore result: " << restoreResult << L"\\n";
    Check(restoreResult.find(L"\"restored\":true") != std::wstring::npos, "restore authenticated backup");
    Check(aureon::vault::GetJson(id).find(L"backup-round-trip-secret") != std::wstring::npos, "restored backup decrypts original entry");

    const auto liveOnlyId = SavedId(aureon::vault::Save(L"", LR"({"title":"Live-only probe","password":"preserve-current-state"})"));
    aureon::vault::SetTestRestoreReplaceFailure(true);
    Check(aureon::vault::RestoreBackup(backup.wstring(), oldCode).find(L"backup_replace_failed") != std::wstring::npos, "failed file replacement is reported");
    Check(aureon::vault::GetJson(liveOnlyId).find(L"preserve-current-state") != std::wstring::npos, "failed replacement reopens original vault and preserves live data");
    aureon::vault::SetTestRestoreReopenFailure(true);
    Check(aureon::vault::RestoreBackup(backup.wstring(), oldCode).find(L"backup_reopen_failed_rolled_back") != std::wstring::npos, "failed restored-database reopen triggers rollback");
    Check(aureon::vault::GetJson(liveOnlyId).find(L"preserve-current-state") != std::wstring::npos, "rollback reopens the original vault and preserves live data");

    aureon::vault::Shutdown();
    std::string id8; for (wchar_t ch : id) id8.push_back(static_cast<char>(ch));
    const std::string corruptSql = "UPDATE vault_entries SET ciphertext=zeroblob(length(ciphertext)) WHERE id='" + id8 + "'";
    Check(Sql(DbPath(root), corruptSql.c_str()), "corrupt live record for backup refusal test");
    Check(aureon::vault::Recover(oldCode).find(L"\"recovered\":true") != std::wstring::npos, "recover key after simulated record corruption");
    Check(aureon::vault::CreateBackup((root / L"corrupt-source.auvault").wstring(), oldCode).find(L"backup_source_corrupt") != std::wstring::npos, "backup refuses source with unauthentic record");
    Check(aureon::vault::RestoreBackup(backup.wstring(), oldCode).find(L"\"restored\":true") != std::wstring::npos, "restore known-good backup after source corruption");
    Check(aureon::vault::GetJson(id).find(L"backup-round-trip-secret") != std::wstring::npos, "known-good backup repairs corrupted source");

    const auto rotated = aureon::vault::RotateRecoveryCode();
    const auto newCode = RecoveryCode(rotated);
    Check(rotated.find(L"\"ok\":true") != std::wstring::npos && newCode.size() == 64, "rotate recovery code");
    Check(aureon::vault::CreateBackup((root / L"wrong-code.auvault").wstring(), oldCode).find(L"recovery_code_invalid") != std::wstring::npos, "old recovery code rejected for new backup");
    const auto second = root / L"second.auvault";
    Check(aureon::vault::CreateBackup(second.wstring(), newCode).find(L"\"ok\":true") != std::wstring::npos, "new recovery code creates backup");
    aureon::vault::Shutdown();
    fs::remove_all(root);
}
static void TestRecoveryWrapperTamperingFailsClosed() {
    const auto root = NewRoot(L"tamper-recovery");
    Check(aureon::vault::Initialize().find(L"\"ok\":true") != std::wstring::npos, "initialize recovery tamper vault");
    const auto created = aureon::vault::CreateRecoveryCode();
    const auto code = RecoveryCode(created);
    Check(code.size() == 64, "tamper test recovery code created");
    aureon::vault::Shutdown();
    Check(Sql(DbPath(root), "UPDATE vault_meta SET meta_value=zeroblob(length(meta_value)) WHERE meta_key='recovery_wrapper_v1'"), "tamper recovery wrapper");
    const auto rejected = aureon::vault::Recover(code);
    Check(rejected.find(L"recovery_authentication_failed") != std::wstring::npos || rejected.find(L"unsupported_recovery_format") != std::wstring::npos, "tampered recovery wrapper fails closed");
    aureon::vault::Shutdown(); fs::remove_all(root);
}
int wmain() {
    TestLifecycleAndTransactions(); TestCiphertextTamperingFailsClosed(); TestWrappedKeyTamperingFailsClosed(); TestRecoveryCodeRoundTrip(); TestEncryptedBackupRoundTripAndRotation(); TestRecoveryWrapperTamperingFailsClosed();
    aureon::vault::Shutdown();
    if (failures) { std::cerr << failures << " Vault test(s) failed.\n"; return 1; }
    std::cout << "All AUREON Vault regression tests passed.\n"; return 0;
}
