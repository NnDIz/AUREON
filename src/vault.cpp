#define UNICODE
#define _UNICODE

#include "vault.h"

#include <windows.h>
#include <bcrypt.h>
#include <wincrypt.h>
#include <shlobj.h>
#include <sqlite3.h>
#include <filesystem>
#include <array>
#include <vector>
#include <mutex>
#include <sstream>
#include <algorithm>
#include <memory>
#include <cstring>
#include <cwctype>
#include <fstream>
#include <cstdio>
#include <limits>
#include <cstdint>

#pragma comment(lib, "bcrypt.lib")
#pragma comment(lib, "crypt32.lib")

namespace aureon::vault {
namespace {
    constexpr ULONG kKeyBytes = 32;
    constexpr ULONG kNonceBytes = 12;
    constexpr ULONG kTagBytes = 16;
    constexpr size_t kMaxPayloadBytes = 128 * 1024;
    constexpr size_t kMaxBackupBytes = 256ull * 1024ull * 1024ull;
    constexpr size_t kBackupHeaderBytes = 41;
    sqlite3* g_db = nullptr;
    std::mutex g_mutex;
#ifdef AUREON_VAULT_TESTING
    std::filesystem::path g_testRoot;
    bool g_testFailRestoreReplace = false;
    bool g_testFailRestoreReopen = false;
    bool g_testFailBackupWrite = false;
#endif
    std::array<BYTE, kKeyBytes> g_key{};
    bool g_unlocked = false;

    void Wipe(void* data, size_t size) {
        if (data && size) SecureZeroMemory(data, size);
    }

    std::string ToUtf8(const std::wstring& value) {
        if (value.empty()) return {};
        const int n = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), nullptr, 0, nullptr, nullptr);
        if (n <= 0) return {};
        std::string out(static_cast<size_t>(n), '\0');
        if (!WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), out.data(), n, nullptr, nullptr)) return {};
        return out;
    }

    std::wstring ToWide(const std::string& value) {
        if (value.empty()) return {};
        const int n = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), nullptr, 0);
        if (n <= 0) return {};
        std::wstring out(static_cast<size_t>(n), L'\0');
        if (!MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), out.data(), n)) return {};
        return out;
    }

    std::wstring Escape(const std::wstring& value) {
        std::wstring out;
        for (wchar_t ch : value) {
            switch (ch) {
            case L'"': out += L"\\\""; break;
            case L'\\': out += L"\\\\"; break;
            case L'\b': out += L"\\b"; break;
            case L'\f': out += L"\\f"; break;
            case L'\n': out += L"\\n"; break;
            case L'\r': out += L"\\r"; break;
            case L'\t': out += L"\\t"; break;
            default:
                if (ch < 0x20) {
                    wchar_t buffer[7]{};
                    swprintf_s(buffer, L"\\u%04x", static_cast<unsigned int>(ch));
                    out += buffer;
                } else out += ch;
            }
        }
        return out;
    }

    std::filesystem::path VaultPath() {
#ifdef AUREON_VAULT_TESTING
        if (!g_testRoot.empty()) {
            std::error_code testEc;
            std::filesystem::create_directories(g_testRoot, testEc);
            if (testEc) return {};
            return g_testRoot / L"vault.db";
        }
#endif
        PWSTR local = nullptr;
        if (FAILED(SHGetKnownFolderPath(FOLDERID_LocalAppData, KF_FLAG_CREATE, nullptr, &local)) || !local)
            return {};
        std::filesystem::path dir = std::filesystem::path(local) / L"AUREON" / L"Vault";
        CoTaskMemFree(local);
        std::error_code ec;
        std::filesystem::create_directories(dir, ec);
        if (ec) return {};
        return dir / L"vault.db";
    }

    bool OpenDb() {
        if (g_db) return true;
        const auto path = VaultPath();
        if (path.empty()) return false;
        if (sqlite3_open16(path.c_str(), &g_db) != SQLITE_OK) {
            if (g_db) sqlite3_close(g_db);
            g_db = nullptr;
            return false;
        }
        sqlite3_busy_timeout(g_db, 3000);
        char* error = nullptr;
        const char* schema =
            "PRAGMA journal_mode=WAL;"
            "PRAGMA foreign_keys=ON;"
            "PRAGMA secure_delete=ON;"
            "CREATE TABLE IF NOT EXISTS vault_meta("
            "meta_key TEXT PRIMARY KEY, meta_value BLOB NOT NULL);"
            "CREATE TABLE IF NOT EXISTS vault_entries("
            "id TEXT PRIMARY KEY, nonce BLOB NOT NULL, tag BLOB NOT NULL,"
            "ciphertext BLOB NOT NULL, created_at TEXT NOT NULL,"
            "updated_at TEXT NOT NULL);"
            "CREATE INDEX IF NOT EXISTS idx_vault_entries_updated ON vault_entries(updated_at DESC);";
        const int rc = sqlite3_exec(g_db, schema, nullptr, nullptr, &error);
        if (error) sqlite3_free(error);
        if (rc != SQLITE_OK) {
            sqlite3_close(g_db);
            g_db = nullptr;
            return false;
        }
        return true;
    }

    bool ReadWrappedKey(std::vector<BYTE>& wrapped) {
        sqlite3_stmt* st = nullptr;
        if (sqlite3_prepare_v2(g_db, "SELECT meta_value FROM vault_meta WHERE meta_key='wrapped_dek'", -1, &st, nullptr) != SQLITE_OK)
            return false;
        const bool found = sqlite3_step(st) == SQLITE_ROW;
        if (found) {
            const auto* p = static_cast<const BYTE*>(sqlite3_column_blob(st, 0));
            const int n = sqlite3_column_bytes(st, 0);
            if (p && n > 0 && n <= 4096) wrapped.assign(p, p + n);
        }
        sqlite3_finalize(st);
        return found && !wrapped.empty();
    }

    bool ProtectKey(const BYTE* key, std::vector<BYTE>& wrapped) {
        DATA_BLOB input{ kKeyBytes, const_cast<BYTE*>(key) }, output{};
        if (!CryptProtectData(&input, L"AUREON Vault data key", nullptr, nullptr, nullptr,
            CRYPTPROTECT_UI_FORBIDDEN, &output)) return false;
        wrapped.assign(output.pbData, output.pbData + output.cbData);
        LocalFree(output.pbData);
        return true;
    }

    bool UnprotectKey(const std::vector<BYTE>& wrapped, BYTE* key) {
        DATA_BLOB input{ static_cast<DWORD>(wrapped.size()), const_cast<BYTE*>(wrapped.data()) }, output{};
        if (!CryptUnprotectData(&input, nullptr, nullptr, nullptr, nullptr,
            CRYPTPROTECT_UI_FORBIDDEN, &output)) return false;
        const bool valid = output.cbData == kKeyBytes;
        if (valid) memcpy(key, output.pbData, kKeyBytes);
        Wipe(output.pbData, output.cbData);
        LocalFree(output.pbData);
        return valid;
    }

    bool ExecuteSql(const char* sql) {
        char* error = nullptr;
        const int rc = sqlite3_exec(g_db, sql, nullptr, nullptr, &error);
        if (error) sqlite3_free(error);
        return rc == SQLITE_OK;
    }

    bool StoreWrappedKey(const std::vector<BYTE>& wrapped) {
        if (!ExecuteSql("BEGIN IMMEDIATE")) return false;
        sqlite3_stmt* st = nullptr;
        const char* sql = "INSERT INTO vault_meta(meta_key,meta_value) VALUES('wrapped_dek',?)";
        if (sqlite3_prepare_v2(g_db, sql, -1, &st, nullptr) != SQLITE_OK) {
            ExecuteSql("ROLLBACK"); return false;
        }
        sqlite3_bind_blob(st, 1, wrapped.data(), static_cast<int>(wrapped.size()), SQLITE_TRANSIENT);
        const bool inserted = sqlite3_step(st) == SQLITE_DONE;
        sqlite3_finalize(st);
        if (!inserted || !ExecuteSql("COMMIT")) { ExecuteSql("ROLLBACK"); return false; }
        return true;
    }

    bool HmacSha256(const BYTE* keyBytes, ULONG keySize, const BYTE* data, ULONG dataSize, BYTE* output) {
        BCRYPT_ALG_HANDLE alg = nullptr; BCRYPT_HASH_HANDLE hash = nullptr;
        DWORD objectSize = 0, got = 0; std::vector<BYTE> object;
        bool ok = false;
        if (BCryptOpenAlgorithmProvider(&alg, BCRYPT_SHA256_ALGORITHM, nullptr, BCRYPT_ALG_HANDLE_HMAC_FLAG) < 0) return false;
        if (BCryptGetProperty(alg, BCRYPT_OBJECT_LENGTH, reinterpret_cast<PUCHAR>(&objectSize), sizeof(objectSize), &got, 0) < 0) goto done;
        object.resize(objectSize);
        if (BCryptCreateHash(alg, &hash, object.data(), objectSize, const_cast<PUCHAR>(keyBytes), keySize, 0) < 0) goto done;
        if (dataSize && BCryptHashData(hash, const_cast<PUCHAR>(data), dataSize, 0) < 0) goto done;
        if (BCryptFinishHash(hash, output, 32, 0) < 0) goto done;
        ok = true;
    done:
        if (hash) BCryptDestroyHash(hash);
        if (alg) BCryptCloseAlgorithmProvider(alg, 0);
        Wipe(object.data(), object.size());
        return ok;
    }

    bool DeriveRecoveryKey(const BYTE* recovery, const BYTE* salt, BYTE* output) {
        BYTE prk[32]{};
        static constexpr BYTE info[] = "AUREON Vault DEK recovery v1";
        BYTE expand[sizeof(info)]; memcpy(expand, info, sizeof(info) - 1); expand[sizeof(info) - 1] = 1;
        const bool extracted = HmacSha256(salt, 16, recovery, 32, prk);
        const bool expanded = extracted && HmacSha256(prk, 32, expand, static_cast<ULONG>(sizeof(expand)), output);
        Wipe(prk, sizeof(prk)); Wipe(expand, sizeof(expand));
        return expanded;
    }

    bool AesGcmEncrypt(const BYTE* keyBytes, const BYTE* plain, ULONG plainSize, const BYTE* aad, ULONG aadSize,
        std::vector<BYTE>& nonce, std::vector<BYTE>& tag, std::vector<BYTE>& cipher, const BYTE* fixedNonce = nullptr) {
        BCRYPT_ALG_HANDLE alg = nullptr; BCRYPT_KEY_HANDLE key = nullptr;
        DWORD objectSize = 0, got = 0; std::vector<BYTE> object; ULONG written = 0; bool ok = false;
        if (BCryptOpenAlgorithmProvider(&alg, BCRYPT_AES_ALGORITHM, nullptr, 0) < 0) return false;
        if (BCryptSetProperty(alg, BCRYPT_CHAINING_MODE, reinterpret_cast<PUCHAR>(const_cast<wchar_t*>(BCRYPT_CHAIN_MODE_GCM)), sizeof(BCRYPT_CHAIN_MODE_GCM), 0) < 0) goto done;
        if (BCryptGetProperty(alg, BCRYPT_OBJECT_LENGTH, reinterpret_cast<PUCHAR>(&objectSize), sizeof(objectSize), &got, 0) < 0) goto done;
        object.resize(objectSize);
        if (BCryptGenerateSymmetricKey(alg, &key, object.data(), objectSize, const_cast<PUCHAR>(keyBytes), 32, 0) < 0) goto done;
        nonce.resize(12); tag.resize(16); cipher.resize(plainSize + 16);
        if (fixedNonce) memcpy(nonce.data(), fixedNonce, 12);
        else if (BCryptGenRandom(nullptr, nonce.data(), 12, BCRYPT_USE_SYSTEM_PREFERRED_RNG) < 0) goto done;
        {
            BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO auth; BCRYPT_INIT_AUTH_MODE_INFO(auth);
            auth.pbNonce = nonce.data(); auth.cbNonce = 12; auth.pbAuthData = const_cast<PUCHAR>(aad); auth.cbAuthData = aadSize;
            auth.pbTag = tag.data(); auth.cbTag = 16;
            if (BCryptEncrypt(key, const_cast<PUCHAR>(plain), plainSize, &auth, nullptr, 0, cipher.data(), static_cast<ULONG>(cipher.size()), &written, 0) < 0) goto done;
            cipher.resize(written); ok = true;
        }
    done:
        if (key) BCryptDestroyKey(key); if (alg) BCryptCloseAlgorithmProvider(alg, 0);
        Wipe(object.data(), object.size()); return ok;
    }

    bool AesGcmDecrypt(const BYTE* keyBytes, const BYTE* nonce, const BYTE* tag, const BYTE* cipher, ULONG cipherSize,
        const BYTE* aad, ULONG aadSize, BYTE* plain, ULONG& plainSize) {
        BCRYPT_ALG_HANDLE alg = nullptr; BCRYPT_KEY_HANDLE key = nullptr;
        DWORD objectSize = 0, got = 0; std::vector<BYTE> object; bool ok = false;
        if (BCryptOpenAlgorithmProvider(&alg, BCRYPT_AES_ALGORITHM, nullptr, 0) < 0) return false;
        if (BCryptSetProperty(alg, BCRYPT_CHAINING_MODE, reinterpret_cast<PUCHAR>(const_cast<wchar_t*>(BCRYPT_CHAIN_MODE_GCM)), sizeof(BCRYPT_CHAIN_MODE_GCM), 0) < 0) goto done;
        if (BCryptGetProperty(alg, BCRYPT_OBJECT_LENGTH, reinterpret_cast<PUCHAR>(&objectSize), sizeof(objectSize), &got, 0) < 0) goto done;
        object.resize(objectSize);
        if (BCryptGenerateSymmetricKey(alg, &key, object.data(), objectSize, const_cast<PUCHAR>(keyBytes), 32, 0) < 0) goto done;
        {
            BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO auth; BCRYPT_INIT_AUTH_MODE_INFO(auth);
            auth.pbNonce = const_cast<PUCHAR>(nonce); auth.cbNonce = 12; auth.pbAuthData = const_cast<PUCHAR>(aad); auth.cbAuthData = aadSize;
            auth.pbTag = const_cast<PUCHAR>(tag); auth.cbTag = 16;
            if (BCryptDecrypt(key, const_cast<PUCHAR>(cipher), cipherSize, &auth, nullptr, 0, plain, plainSize, &plainSize, 0) < 0) goto done;
            ok = true;
        }
    done:
        if (key) BCryptDestroyKey(key); if (alg) BCryptCloseAlgorithmProvider(alg, 0);
        Wipe(object.data(), object.size()); return ok;
    }

    bool RecoveryWrapperExists() {
        sqlite3_stmt* st = nullptr;
        if (sqlite3_prepare_v2(g_db, "SELECT 1 FROM vault_meta WHERE meta_key='recovery_wrapper_v1' LIMIT 1", -1, &st, nullptr) != SQLITE_OK) return false;
        const bool found = sqlite3_step(st) == SQLITE_ROW;
        sqlite3_finalize(st);
        return found;
    }

    bool ReadRecoveryWrapper(std::vector<BYTE>& blob) {
        sqlite3_stmt* st = nullptr;
        if (sqlite3_prepare_v2(g_db, "SELECT meta_value FROM vault_meta WHERE meta_key='recovery_wrapper_v1'", -1, &st, nullptr) != SQLITE_OK) return false;
        const bool found = sqlite3_step(st) == SQLITE_ROW;
        if (found) {
            const auto* p = static_cast<const BYTE*>(sqlite3_column_blob(st, 0)); const int n = sqlite3_column_bytes(st, 0);
            if (p && n == 77) blob.assign(p, p + n);
        }
        sqlite3_finalize(st); return found && blob.size() == 77;
    }

    bool StoreMetaValue(const char* metaKey, const std::vector<BYTE>& value) {
        if (!ExecuteSql("BEGIN IMMEDIATE")) return false;
        sqlite3_stmt* st = nullptr;
        const char* sql = "INSERT INTO vault_meta(meta_key,meta_value) VALUES(?,?) ON CONFLICT(meta_key) DO UPDATE SET meta_value=excluded.meta_value";
        if (sqlite3_prepare_v2(g_db, sql, -1, &st, nullptr) != SQLITE_OK) { ExecuteSql("ROLLBACK"); return false; }
        sqlite3_bind_text(st, 1, metaKey, -1, SQLITE_STATIC);
        sqlite3_bind_blob(st, 2, value.data(), static_cast<int>(value.size()), SQLITE_TRANSIENT);
        const bool stored = sqlite3_step(st) == SQLITE_DONE; sqlite3_finalize(st);
        if (!stored || !ExecuteSql("COMMIT")) { ExecuteSql("ROLLBACK"); return false; }
        return true;
    }

    std::string RecoveryCodeHex(const BYTE* bytes) {
        static constexpr char digits[] = "0123456789ABCDEF"; std::string out; out.reserve(64);
        for (size_t i = 0; i < 32; ++i) { out.push_back(digits[bytes[i] >> 4]); out.push_back(digits[bytes[i] & 15]); }
        return out;
    }

    bool ParseRecoveryCode(const std::wstring& input, std::array<BYTE, 32>& output) {
        if (input.size() != 64) return false;
        auto nibble = [](wchar_t c)->int { if (c >= L'0' && c <= L'9') return c-L'0'; if (c >= L'a' && c <= L'f') return c-L'a'+10; if (c >= L'A' && c <= L'F') return c-L'A'+10; return -1; };
        for (size_t i = 0; i < 32; ++i) { const int a=nibble(input[i*2]), b=nibble(input[i*2+1]); if (a<0 || b<0) { Wipe(output.data(), output.size()); return false; } output[i]=static_cast<BYTE>((a<<4)|b); }
        return true;
    }

    bool Encrypt(const std::string& plain, const std::string& aad, std::vector<BYTE>& nonce,
                 std::vector<BYTE>& tag, std::vector<BYTE>& cipher) {
        if (!g_unlocked || plain.size() > kMaxPayloadBytes) return false;
        BCRYPT_ALG_HANDLE alg = nullptr;
        BCRYPT_KEY_HANDLE key = nullptr;
        DWORD objectSize = 0, got = 0;
        std::vector<BYTE> keyObject;
        BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO auth;
        ULONG written = 0;
        bool ok = false;
        if (BCryptOpenAlgorithmProvider(&alg, BCRYPT_AES_ALGORITHM, nullptr, 0) < 0) return false;
        if (BCryptSetProperty(alg, BCRYPT_CHAINING_MODE,
            reinterpret_cast<PUCHAR>(const_cast<wchar_t*>(BCRYPT_CHAIN_MODE_GCM)),
            sizeof(BCRYPT_CHAIN_MODE_GCM), 0) < 0) goto cleanup;
        if (BCryptGetProperty(alg, BCRYPT_OBJECT_LENGTH, reinterpret_cast<PUCHAR>(&objectSize),
            sizeof(objectSize), &got, 0) < 0) goto cleanup;
        keyObject.resize(objectSize);
        if (BCryptGenerateSymmetricKey(alg, &key, keyObject.data(), objectSize,
            g_key.data(), kKeyBytes, 0) < 0) goto cleanup;
        nonce.resize(kNonceBytes); tag.resize(kTagBytes); cipher.resize(plain.size() + 16);
        if (BCryptGenRandom(nullptr, nonce.data(), kNonceBytes, BCRYPT_USE_SYSTEM_PREFERRED_RNG) < 0) goto cleanup;
        BCRYPT_INIT_AUTH_MODE_INFO(auth);
        auth.pbNonce = nonce.data(); auth.cbNonce = kNonceBytes;
        auth.pbAuthData = reinterpret_cast<PUCHAR>(const_cast<char*>(aad.data()));
        auth.cbAuthData = static_cast<ULONG>(aad.size());
        auth.pbTag = tag.data(); auth.cbTag = kTagBytes;
        if (BCryptEncrypt(key, reinterpret_cast<PUCHAR>(const_cast<char*>(plain.data())),
            static_cast<ULONG>(plain.size()), &auth, nullptr, 0, cipher.data(),
            static_cast<ULONG>(cipher.size()), &written, 0) < 0) goto cleanup;
        cipher.resize(written);
        ok = true;
    cleanup:
        if (key) BCryptDestroyKey(key);
        if (alg) BCryptCloseAlgorithmProvider(alg, 0);
        Wipe(keyObject.data(), keyObject.size());
        return ok;
    }

    bool Decrypt(const BYTE* nonce, const BYTE* tag, const BYTE* cipher, size_t cipherSize, const std::string& aad,
                 std::string& plain) {
        if (!g_unlocked || cipherSize > kMaxPayloadBytes + 16) return false;
        BCRYPT_ALG_HANDLE alg = nullptr;
        BCRYPT_KEY_HANDLE key = nullptr;
        DWORD objectSize = 0, got = 0;
        std::vector<BYTE> keyObject, output(cipherSize + 1);
        bool ok = false;
        if (BCryptOpenAlgorithmProvider(&alg, BCRYPT_AES_ALGORITHM, nullptr, 0) < 0) return false;
        if (BCryptSetProperty(alg, BCRYPT_CHAINING_MODE,
            reinterpret_cast<PUCHAR>(const_cast<wchar_t*>(BCRYPT_CHAIN_MODE_GCM)),
            sizeof(BCRYPT_CHAIN_MODE_GCM), 0) < 0) goto cleanup;
        if (BCryptGetProperty(alg, BCRYPT_OBJECT_LENGTH, reinterpret_cast<PUCHAR>(&objectSize),
            sizeof(objectSize), &got, 0) < 0) goto cleanup;
        keyObject.resize(objectSize);
        if (BCryptGenerateSymmetricKey(alg, &key, keyObject.data(), objectSize,
            g_key.data(), kKeyBytes, 0) < 0) goto cleanup;
        {
            BCRYPT_AUTHENTICATED_CIPHER_MODE_INFO auth;
            BCRYPT_INIT_AUTH_MODE_INFO(auth);
            auth.pbNonce = const_cast<PUCHAR>(nonce); auth.cbNonce = kNonceBytes;
            auth.pbAuthData = reinterpret_cast<PUCHAR>(const_cast<char*>(aad.data()));
            auth.cbAuthData = static_cast<ULONG>(aad.size());
            auth.pbTag = const_cast<PUCHAR>(tag); auth.cbTag = kTagBytes;
            ULONG written = 0;
            if (BCryptDecrypt(key, const_cast<PUCHAR>(cipher), static_cast<ULONG>(cipherSize),
                &auth, nullptr, 0, output.data(), static_cast<ULONG>(output.size()), &written, 0) < 0)
                goto cleanup;
            plain.assign(reinterpret_cast<const char*>(output.data()), written);
            Wipe(output.data(), output.size());
            ok = true;
        }
    cleanup:
        if (!ok) Wipe(output.data(), output.size());
        if (key) BCryptDestroyKey(key);
        if (alg) BCryptCloseAlgorithmProvider(alg, 0);
        Wipe(keyObject.data(), keyObject.size());
        return ok;
    }

    bool ValidId(const std::wstring& id) {
        if (id.size() != 36) return false;
        for (size_t i = 0; i < id.size(); ++i) {
            const wchar_t c = id[i];
            if (i == 8 || i == 13 || i == 18 || i == 23) { if (c != L'-') return false; }
            else if (!((c >= L'0' && c <= L'9') || (c >= L'a' && c <= L'f'))) return false;
        }
        return true;
    }

    std::wstring NewId() {
        GUID guid{};
        if (CoCreateGuid(&guid) != S_OK) return {};
        wchar_t value[39]{};
        if (StringFromGUID2(guid, value, 39) != 39) return {};
        std::wstring id(value + 1, value + 37);
        std::transform(id.begin(), id.end(), id.begin(), [](wchar_t ch) { return static_cast<wchar_t>(std::towlower(ch)); });
        return id;
    }

    std::wstring Error(const wchar_t* code) {
        return L"{\"ok\":false,\"error\":\"" + std::wstring(code) + L"\"}";
    }

    std::wstring ReadEntry(const std::wstring& id) {
        if (!g_unlocked || !ValidId(id)) return Error(L"locked_or_invalid_id");
        sqlite3_stmt* st = nullptr;
        if (sqlite3_prepare_v2(g_db, "SELECT nonce,tag,ciphertext FROM vault_entries WHERE id=?", -1, &st, nullptr) != SQLITE_OK)
            return Error(L"storage_error");
        const std::string id8 = ToUtf8(id);
        sqlite3_bind_text(st, 1, id8.c_str(), -1, SQLITE_TRANSIENT);
        std::wstring result = Error(L"not_found");
        if (sqlite3_step(st) == SQLITE_ROW) {
            const auto* nonce = static_cast<const BYTE*>(sqlite3_column_blob(st, 0));
            const auto* tag = static_cast<const BYTE*>(sqlite3_column_blob(st, 1));
            const auto* cipher = static_cast<const BYTE*>(sqlite3_column_blob(st, 2));
            const int nonceSize = sqlite3_column_bytes(st, 0), tagSize = sqlite3_column_bytes(st, 1), cipherSize = sqlite3_column_bytes(st, 2);
            if (nonce && tag && cipher && nonceSize == kNonceBytes && tagSize == kTagBytes && cipherSize >= 0) {
                std::string plain;
                if (Decrypt(nonce, tag, cipher, static_cast<size_t>(cipherSize), std::string("AUREON_VAULT_RECORD_V1:") + ToUtf8(id), plain)) {
                    std::wstring widePlain = ToWide(plain);
                    result = L"{\"ok\":true,\"id\":\"" + id + L"\",\"payload\":\"" + Escape(widePlain) + L"\"}";
                    Wipe(widePlain.data(), widePlain.size() * sizeof(wchar_t));
                    Wipe(plain.data(), plain.size());
                } else result = Error(L"authentication_failed");
            } else result = Error(L"corrupt_record");
        }
        sqlite3_finalize(st);
        return result;
    }
    bool DeriveBackupKey(const BYTE* recovery, const BYTE* salt, BYTE* output) {
        BYTE prk[32]{};
        static constexpr BYTE info[] = "AUREON Vault encrypted backup v1";
        BYTE expand[sizeof(info)]{};
        memcpy(expand, info, sizeof(info)-1); expand[sizeof(info)-1] = 1;
        const bool extracted = HmacSha256(salt,16,recovery,32,prk);
        const bool expanded = extracted && HmacSha256(prk,32,expand,static_cast<ULONG>(sizeof(expand)),output);
        Wipe(prk,sizeof(prk)); Wipe(expand,sizeof(expand)); return expanded;
    }
    bool ConstantTimeEqual(const BYTE* a,const BYTE* b,size_t n) {
        BYTE diff=0; for(size_t i=0;i<n;i++) diff |= static_cast<BYTE>(a[i]^b[i]); return diff==0;
    }
    bool ValidateVaultSchema(sqlite3* db) {
        static constexpr const char* requiredQueries[] = {
            "SELECT meta_key,meta_value FROM vault_meta LIMIT 0",
            "SELECT id,nonce,tag,ciphertext,created_at,updated_at FROM vault_entries LIMIT 0"
        };
        for(const char* query:requiredQueries) {
            sqlite3_stmt* statement=nullptr;
            const int rc=sqlite3_prepare_v2(db,query,-1,&statement,nullptr);
            if(rc!=SQLITE_OK) {
                if(statement)sqlite3_finalize(statement);
                return false;
            }
            sqlite3_finalize(statement);
        }
        return true;
    }
    bool VerifyEncryptedEntries(sqlite3* db,const BYTE* dataKey) {
        sqlite3_stmt* st=nullptr;
        if(sqlite3_prepare_v2(db,"SELECT id,nonce,tag,ciphertext FROM vault_entries",-1,&st,nullptr)!=SQLITE_OK)return false;
        bool valid=true;int rc=SQLITE_OK;
        while((rc=sqlite3_step(st))==SQLITE_ROW) {
            const auto* rawId=reinterpret_cast<const char*>(sqlite3_column_text(st,0));
            const int idSize=sqlite3_column_bytes(st,0);
            const auto* nonce=static_cast<const BYTE*>(sqlite3_column_blob(st,1));
            const auto* tag=static_cast<const BYTE*>(sqlite3_column_blob(st,2));
            const auto* cipher=static_cast<const BYTE*>(sqlite3_column_blob(st,3));
            const int nonceSize=sqlite3_column_bytes(st,1),tagSize=sqlite3_column_bytes(st,2),cipherSize=sqlite3_column_bytes(st,3);
            if(!rawId||idSize!=36||!nonce||nonceSize!=12||!tag||tagSize!=16||!cipher||
               cipherSize<=0||cipherSize>static_cast<int>(kMaxPayloadBytes+16)){valid=false;break;}
            const std::string id8(rawId,static_cast<size_t>(idSize));
            if(!ValidId(ToWide(id8))){valid=false;break;}
            const std::string aad=std::string("AUREON_VAULT_RECORD_V1:")+id8;
            std::vector<BYTE> plain(static_cast<size_t>(cipherSize)+1);
            ULONG written=static_cast<ULONG>(plain.size());
            const bool decrypted=AesGcmDecrypt(dataKey,nonce,tag,cipher,static_cast<ULONG>(cipherSize),
                reinterpret_cast<const BYTE*>(aad.data()),static_cast<ULONG>(aad.size()),plain.data(),written);
            Wipe(plain.data(),plain.size());
            if(!decrypted||written>kMaxPayloadBytes){valid=false;break;}
        }
        sqlite3_finalize(st);
        return valid&&rc==SQLITE_DONE;
    }
    bool ValidateRecoveryCodeForCurrentKey(const std::wstring& code) {
        std::array<BYTE,32> recovery{},derived{},candidate{};
        std::vector<BYTE> blob;
        bool ok=ParseRecoveryCode(code,recovery)&&ReadRecoveryWrapper(blob)&&blob.size()==77&&blob[0]==1;
        static constexpr BYTE aad[]="AUREON_VAULT_RECOVERY_WRAPPER_V1";
        if(ok) {
            ok=DeriveRecoveryKey(recovery.data(),blob.data()+1,derived.data());
            ULONG written=32;
            ok=ok&&AesGcmDecrypt(derived.data(),blob.data()+17,blob.data()+29,blob.data()+45,32,
                aad,static_cast<ULONG>(sizeof(aad)-1),candidate.data(),written)&&written==32
                &&ConstantTimeEqual(candidate.data(),g_key.data(),32);
        }
        Wipe(recovery.data(),32);Wipe(derived.data(),32);Wipe(candidate.data(),32);Wipe(blob.data(),blob.size());
        return ok;
    }
    bool WriteNewFile(const std::filesystem::path& path,const BYTE* data,size_t size) {
        HANDLE file=CreateFileW(path.c_str(),GENERIC_WRITE,0,nullptr,CREATE_NEW,FILE_ATTRIBUTE_NORMAL|FILE_FLAG_WRITE_THROUGH,nullptr);
        if(file==INVALID_HANDLE_VALUE)return false;
        bool ok=true;size_t offset=0;
        while(offset<size) {
            DWORD chunk=static_cast<DWORD>(std::min<size_t>(size-offset,1024*1024)),written=0;
            if(!WriteFile(file,data+offset,chunk,&written,nullptr)||written!=chunk){ok=false;break;}
            offset+=written;
#ifdef AUREON_VAULT_TESTING
            if(g_testFailBackupWrite){g_testFailBackupWrite=false;ok=false;break;}
#endif
        }
        if(ok)ok=FlushFileBuffers(file)!=FALSE;
        CloseHandle(file);if(!ok)DeleteFileW(path.c_str());return ok;
    }
    bool NormalizeBackupDatabaseHeader(BYTE* image,size_t size) {
        static constexpr BYTE sqliteMagic[]="SQLite format 3";
        if(!image||size<100||memcmp(image,sqliteMagic,sizeof(sqliteMagic))!=0)return false;
        // The SQLite online-backup API produces a standalone, consistent snapshot.
        // Normalize its file header from WAL to rollback-journal mode so opening the
        // image never attempts to locate a sidecar WAL file beside an in-memory DB.
        if((image[18]!=1&&image[18]!=2)||(image[19]!=1&&image[19]!=2))return false;
        image[18]=1;
        image[19]=1;
        return true;
    }
    bool SerializeDatabaseSnapshot(sqlite3* source,std::vector<BYTE>& image) {
        if(!source)return false;
        sqlite3* snapshot=nullptr;
        if(sqlite3_open(":memory:",&snapshot)!=SQLITE_OK){if(snapshot)sqlite3_close(snapshot);return false;}
        sqlite3_busy_timeout(snapshot,3000);
        sqlite3_backup* backup=sqlite3_backup_init(snapshot,"main",source,"main");
        if(!backup){sqlite3_close(snapshot);return false;}
        const int step=sqlite3_backup_step(backup,-1);
        const int finish=sqlite3_backup_finish(backup);
        if(step!=SQLITE_DONE||finish!=SQLITE_OK){sqlite3_close(snapshot);return false;}
        sqlite3_int64 size=0;
        unsigned char* serialized=sqlite3_serialize(snapshot,"main",&size,0);
        if(!serialized||size<=0||size>static_cast<sqlite3_int64>(kMaxBackupBytes)){
            if(serialized){Wipe(serialized,static_cast<size_t>(size));sqlite3_free(serialized);}
            sqlite3_close(snapshot);return false;
        }
        image.assign(serialized,serialized+size);
        Wipe(serialized,static_cast<size_t>(size));
        sqlite3_free(serialized);
        sqlite3_close(snapshot);
        return NormalizeBackupDatabaseHeader(image.data(),image.size());
    }
    void DeleteSQLiteSidecars(const std::filesystem::path& path) {
        const std::wstring base=path.wstring();
        DeleteFileW((base+L"-wal").c_str());
        DeleteFileW((base+L"-shm").c_str());
    }
    bool ReadBoundedFile(const std::filesystem::path& path,std::vector<BYTE>& bytes,size_t maximum) {
        std::error_code ec;const auto size=std::filesystem::file_size(path,ec);
        if(ec||size==0||size>maximum)return false;
        std::ifstream in(path,std::ios::binary);if(!in)return false;
        bytes.resize(static_cast<size_t>(size));
        in.read(reinterpret_cast<char*>(bytes.data()),static_cast<std::streamsize>(bytes.size()));
        return static_cast<size_t>(in.gcount())==bytes.size();
    }
    bool ValidateAndRewrapBackupDatabase(const std::filesystem::path& path,const std::array<BYTE,32>& recovery,std::array<BYTE,32>& dataKey) {
        sqlite3* db=nullptr;if(sqlite3_open16(path.c_str(),&db)!=SQLITE_OK){if(db)sqlite3_close(db);return false;}
        bool ok=false;sqlite3_stmt* check=nullptr;
        if(sqlite3_exec(db,"PRAGMA temp_store=MEMORY;",nullptr,nullptr,nullptr)!=SQLITE_OK)goto done;
        if(sqlite3_prepare_v2(db,"PRAGMA integrity_check",-1,&check,nullptr)!=SQLITE_OK)goto done;
        if(sqlite3_step(check)!=SQLITE_ROW){sqlite3_finalize(check);check=nullptr;goto done;}
        {
            const auto* result=reinterpret_cast<const char*>(sqlite3_column_text(check,0));
            const bool integrity=result&&strcmp(result,"ok")==0&&sqlite3_step(check)==SQLITE_DONE;
            if(!integrity){sqlite3_finalize(check);check=nullptr;goto done;}
        }
        sqlite3_finalize(check);check=nullptr;
        if(!ValidateVaultSchema(db))goto done;
        {
            sqlite3_stmt* st=nullptr;
            if(sqlite3_prepare_v2(db,"SELECT meta_value FROM vault_meta WHERE meta_key='recovery_wrapper_v1'",-1,&st,nullptr)!=SQLITE_OK)goto done;
            if(sqlite3_step(st)!=SQLITE_ROW){sqlite3_finalize(st);goto done;}
            const auto* p=static_cast<const BYTE*>(sqlite3_column_blob(st,0));const int n=sqlite3_column_bytes(st,0);
            std::vector<BYTE> blob;if(p&&n==77)blob.assign(p,p+n);sqlite3_finalize(st);
            if(blob.size()!=77||blob[0]!=1){Wipe(blob.data(),blob.size());goto done;}
            std::array<BYTE,32> key{};
            const bool derived=DeriveRecoveryKey(recovery.data(),blob.data()+1,key.data());
            static constexpr BYTE aad[]="AUREON_VAULT_RECOVERY_WRAPPER_V1";ULONG written=32;
            const bool decrypted=derived&&AesGcmDecrypt(key.data(),blob.data()+17,blob.data()+29,blob.data()+45,32,
                aad,static_cast<ULONG>(sizeof(aad)-1),dataKey.data(),written)&&written==32;
            Wipe(blob.data(),blob.size());Wipe(key.data(),32);if(!decrypted||!VerifyEncryptedEntries(db,dataKey.data()))goto done;
        }
        {
            std::vector<BYTE> wrapped;if(!ProtectKey(dataKey.data(),wrapped))goto done;
            if(sqlite3_exec(db,"BEGIN IMMEDIATE",nullptr,nullptr,nullptr)!=SQLITE_OK){Wipe(wrapped.data(),wrapped.size());goto done;}
            sqlite3_stmt* st=nullptr;
            bool stored=sqlite3_prepare_v2(db,"INSERT INTO vault_meta(meta_key,meta_value) VALUES('wrapped_dek',?) ON CONFLICT(meta_key) DO UPDATE SET meta_value=excluded.meta_value",-1,&st,nullptr)==SQLITE_OK;
            if(stored){sqlite3_bind_blob(st,1,wrapped.data(),static_cast<int>(wrapped.size()),SQLITE_TRANSIENT);stored=sqlite3_step(st)==SQLITE_DONE;sqlite3_finalize(st);}
            Wipe(wrapped.data(),wrapped.size());
            if(!stored||sqlite3_exec(db,"COMMIT",nullptr,nullptr,nullptr)!=SQLITE_OK){sqlite3_exec(db,"ROLLBACK",nullptr,nullptr,nullptr);goto done;}
        }
        if(sqlite3_exec(db,"PRAGMA wal_checkpoint(TRUNCATE); PRAGMA journal_mode=DELETE;",nullptr,nullptr,nullptr)!=SQLITE_OK)goto done;
        ok=true;
    done:
        if(check)sqlite3_finalize(check);sqlite3_close(db);return ok;
    }
    bool ValidateBackupDatabaseBytes(const std::vector<BYTE>& image,const std::array<BYTE,32>& recovery,const wchar_t** failure=nullptr) {
        if(failure)*failure=L"backup_validation_failed";
        if(image.empty()||image.size()>kMaxBackupBytes||image.size()>static_cast<size_t>((std::numeric_limits<sqlite3_int64>::max)())) {if(failure)*failure=L"backup_database_size_invalid";return false;}
        sqlite3* db=nullptr;
        if(sqlite3_open(":memory:",&db)!=SQLITE_OK){if(db)sqlite3_close(db);if(failure)*failure=L"backup_database_open_failed";return false;}
        bool ok=false;
        auto* deserialized=static_cast<unsigned char*>(sqlite3_malloc64(static_cast<sqlite3_uint64>(image.size())));
        if(!deserialized){if(failure)*failure=L"backup_database_deserialize_failed";goto done;}
        memcpy(deserialized,image.data(),image.size());
        if(!NormalizeBackupDatabaseHeader(deserialized,image.size())){
            sqlite3_free(deserialized);
            if(failure)*failure=L"backup_database_deserialize_failed";
            goto done;
        }
        if(sqlite3_deserialize(db,"main",deserialized,
            static_cast<sqlite3_int64>(image.size()),static_cast<sqlite3_int64>(image.size()),
            SQLITE_DESERIALIZE_FREEONCLOSE|SQLITE_DESERIALIZE_READONLY)!=SQLITE_OK){
            sqlite3_free(deserialized);
            if(failure)*failure=L"backup_database_deserialize_failed";
            goto done;
        }
        {
            int defensive=0,trustedSchema=1;
            if(sqlite3_db_config(db,SQLITE_DBCONFIG_DEFENSIVE,1,&defensive)!=SQLITE_OK||defensive!=1||
               sqlite3_db_config(db,SQLITE_DBCONFIG_TRUSTED_SCHEMA,0,&trustedSchema)!=SQLITE_OK||trustedSchema!=0){
                if(failure)*failure=L"backup_database_deserialize_failed";
                goto done;
            }
            // Integrity checking may use SQLite's temp database for sorting. Keep that
            // entirely in memory: backup verification must not depend on disk temp paths.
            if(sqlite3_exec(db,"PRAGMA temp_store=MEMORY;",nullptr,nullptr,nullptr)!=SQLITE_OK){
                if(failure)*failure=L"backup_database_integrity_failed";
                goto done;
            }
            sqlite3_stmt* check=nullptr;
            const int prepareRc=sqlite3_prepare_v2(db,"PRAGMA integrity_check",-1,&check,nullptr);
            if(prepareRc!=SQLITE_OK){
#ifdef AUREON_VAULT_TESTING
                fprintf(stderr,"Vault backup integrity prepare failed: rc=%d message=%s\\n",prepareRc,sqlite3_errmsg(db));
#endif
                if(failure)*failure=L"backup_database_integrity_failed";
                goto done;
            }
            const int firstStep=sqlite3_step(check);
            const auto* integrityText=firstStep==SQLITE_ROW?reinterpret_cast<const char*>(sqlite3_column_text(check,0)):nullptr;
            const std::string integrityMessage=integrityText?integrityText:"<null>";
            const int secondStep=firstStep==SQLITE_ROW?sqlite3_step(check):firstStep;
            const bool integrity=firstStep==SQLITE_ROW&&integrityMessage=="ok"&&secondStep==SQLITE_DONE;
#ifdef AUREON_VAULT_TESTING
            if(!integrity)fprintf(stderr,"Vault backup integrity diagnostic: first=%d second=%d text=%s\\n",firstStep,secondStep,integrityMessage.c_str());
#endif
            sqlite3_finalize(check);if(!integrity){if(failure)*failure=L"backup_database_integrity_failed";goto done;}
        }
        if(!ValidateVaultSchema(db)){if(failure)*failure=L"backup_database_schema_invalid";goto done;}
        {
            sqlite3_stmt* st=nullptr;
            if(sqlite3_prepare_v2(db,"SELECT meta_value FROM vault_meta WHERE meta_key='recovery_wrapper_v1'",-1,&st,nullptr)!=SQLITE_OK){if(failure)*failure=L"backup_recovery_wrapper_invalid";goto done;}
            if(sqlite3_step(st)!=SQLITE_ROW){sqlite3_finalize(st);if(failure)*failure=L"backup_recovery_wrapper_invalid";goto done;}
            const auto* p=static_cast<const BYTE*>(sqlite3_column_blob(st,0));const int n=sqlite3_column_bytes(st,0);
            std::vector<BYTE> blob;if(p&&n==77)blob.assign(p,p+n);sqlite3_finalize(st);
            if(blob.size()!=77||blob[0]!=1){Wipe(blob.data(),blob.size());if(failure)*failure=L"backup_recovery_wrapper_invalid";goto done;}
            std::array<BYTE,32> recoveryKey{},dataKey{};
            const bool derived=DeriveRecoveryKey(recovery.data(),blob.data()+1,recoveryKey.data());
            static constexpr BYTE aad[]="AUREON_VAULT_RECOVERY_WRAPPER_V1";ULONG written=32;
            const bool unwrapped=derived&&AesGcmDecrypt(recoveryKey.data(),blob.data()+17,blob.data()+29,blob.data()+45,32,
                aad,static_cast<ULONG>(sizeof(aad)-1),dataKey.data(),written)&&written==32;
            Wipe(blob.data(),blob.size());Wipe(recoveryKey.data(),32);
            if(!unwrapped){Wipe(dataKey.data(),32);if(failure)*failure=L"backup_recovery_authentication_failed";goto done;}
            const bool rowsValid=VerifyEncryptedEntries(db,dataKey.data());
            Wipe(dataKey.data(),32);
            if(!rowsValid){if(failure)*failure=L"backup_record_authentication_failed";goto done;}
        }
        ok=true;
    done:
        sqlite3_close(db);
        return ok;
    }

}

#ifdef AUREON_VAULT_TESTING
void SetTestRoot(const std::wstring& path) {
    std::lock_guard<std::mutex> lock(g_mutex);
    if (!g_db) g_testRoot = std::filesystem::path(path);
}
void SetTestRestoreReplaceFailure(bool fail) {
    std::lock_guard<std::mutex> lock(g_mutex);
    g_testFailRestoreReplace = fail;
}
void SetTestRestoreReopenFailure(bool fail) {
    std::lock_guard<std::mutex> lock(g_mutex);
    g_testFailRestoreReopen = fail;
}
void SetTestBackupWriteFailure(bool fail) {
    std::lock_guard<std::mutex> lock(g_mutex);
    g_testFailBackupWrite = fail;
}
#endif


std::wstring RotateRecoveryCode() {
    std::lock_guard<std::mutex> lock(g_mutex);
    if(!OpenDb())return Error(L"storage_unavailable");
    if(!g_unlocked)return Error(L"locked");
    std::array<BYTE,32> recovery{},derived{};std::array<BYTE,16> salt{};
    if(BCryptGenRandom(nullptr,recovery.data(),32,BCRYPT_USE_SYSTEM_PREFERRED_RNG)<0||
       BCryptGenRandom(nullptr,salt.data(),16,BCRYPT_USE_SYSTEM_PREFERRED_RNG)<0){Wipe(recovery.data(),32);return Error(L"random_generation_failed");}
    std::vector<BYTE> nonce,tag,cipher;static constexpr BYTE aad[]="AUREON_VAULT_RECOVERY_WRAPPER_V1";
    if(!DeriveRecoveryKey(recovery.data(),salt.data(),derived.data())||
       !AesGcmEncrypt(derived.data(),g_key.data(),32,aad,static_cast<ULONG>(sizeof(aad)-1),nonce,tag,cipher)||
       nonce.size()!=12||tag.size()!=16||cipher.size()!=32){
        Wipe(recovery.data(),32);Wipe(derived.data(),32);Wipe(cipher.data(),cipher.size());return Error(L"recovery_rotation_failed");
    }
    std::vector<BYTE> blob;blob.reserve(77);blob.push_back(1);blob.insert(blob.end(),salt.begin(),salt.end());
    blob.insert(blob.end(),nonce.begin(),nonce.end());blob.insert(blob.end(),tag.begin(),tag.end());blob.insert(blob.end(),cipher.begin(),cipher.end());
    const bool stored=StoreMetaValue("recovery_wrapper_v1",blob);
    std::string code=stored?RecoveryCodeHex(recovery.data()):std::string{};
    Wipe(recovery.data(),32);Wipe(derived.data(),32);Wipe(cipher.data(),cipher.size());Wipe(blob.data(),blob.size());
    if(!stored){Wipe(code.data(),code.size());return Error(L"recovery_storage_failed");}
    std::wstring response=L"{\"ok\":true,\"recovery_code\":\""+std::wstring(code.begin(),code.end())+L"\"}";
    Wipe(code.data(),code.size());return response;
}

std::wstring CreateBackup(const std::wstring& destination,const std::wstring& recoveryCode) {
    std::lock_guard<std::mutex> lock(g_mutex);
    if(!OpenDb())return Error(L"storage_unavailable");
    if(!g_unlocked)return Error(L"locked");
    if(destination.empty()||!ValidateRecoveryCodeForCurrentKey(recoveryCode))return Error(L"recovery_code_invalid");
    if(!VerifyEncryptedEntries(g_db,g_key.data()))return Error(L"backup_source_corrupt");
    std::vector<BYTE> plain;
    if(!SerializeDatabaseSnapshot(g_db,plain))return Error(L"backup_snapshot_failed");
    std::array<BYTE,32> recovery{},backupKey{};std::array<BYTE,16> salt{};std::array<BYTE,12> nonce{};
    if(!ParseRecoveryCode(recoveryCode,recovery)||BCryptGenRandom(nullptr,salt.data(),16,BCRYPT_USE_SYSTEM_PREFERRED_RNG)<0||
       BCryptGenRandom(nullptr,nonce.data(),12,BCRYPT_USE_SYSTEM_PREFERRED_RNG)<0||!DeriveBackupKey(recovery.data(),salt.data(),backupKey.data())){
        Wipe(plain.data(),plain.size());Wipe(recovery.data(),32);Wipe(backupKey.data(),32);return Error(L"backup_key_derivation_failed");
    }
    std::vector<BYTE> header={'A','U','V','B',1};header.insert(header.end(),salt.begin(),salt.end());header.insert(header.end(),nonce.begin(),nonce.end());
    const uint64_t length=plain.size();for(int i=0;i<8;i++)header.push_back(static_cast<BYTE>((length>>(i*8))&0xff));
    std::vector<BYTE> actualNonce,tag,cipher;
    const bool encrypted=AesGcmEncrypt(backupKey.data(),plain.data(),static_cast<ULONG>(plain.size()),header.data(),
        static_cast<ULONG>(header.size()),actualNonce,tag,cipher,nonce.data());
    Wipe(plain.data(),plain.size());Wipe(recovery.data(),32);Wipe(backupKey.data(),32);
    if(!encrypted||tag.size()!=16||cipher.size()!=length){Wipe(cipher.data(),cipher.size());return Error(L"backup_encryption_failed");}
    std::vector<BYTE> container=header;container.insert(container.end(),tag.begin(),tag.end());container.insert(container.end(),cipher.begin(),cipher.end());
    const bool written=WriteNewFile(std::filesystem::path(destination),container.data(),container.size());
    Wipe(container.data(),container.size());Wipe(cipher.data(),cipher.size());
    return written?L"{\"ok\":true,\"format\":1}":Error(L"backup_write_failed");
}

std::wstring ValidateBackup(const std::wstring& source,const std::wstring& recoveryCode) {
    std::lock_guard<std::mutex> lock(g_mutex);
    if(source.empty())return Error(L"backup_file_invalid");
    std::vector<BYTE> container;
    if(!ReadBoundedFile(std::filesystem::path(source),container,kMaxBackupBytes+57))return Error(L"backup_file_invalid");
    if(container.size()<57||memcmp(container.data(),"AUVB",4)!=0||container[4]!=1){
        Wipe(container.data(),container.size());return Error(L"backup_format_unsupported");
    }
    uint64_t length=0;for(int i=0;i<8;i++)length|=static_cast<uint64_t>(container[33+i])<<(i*8);
    if(length==0||length>kMaxBackupBytes||container.size()!=57+length){
        Wipe(container.data(),container.size());return Error(L"backup_length_invalid");
    }
    std::array<BYTE,32> recovery{},backupKey{};
    if(!ParseRecoveryCode(recoveryCode,recovery)||!DeriveBackupKey(recovery.data(),container.data()+5,backupKey.data())){
        Wipe(container.data(),container.size());Wipe(recovery.data(),32);Wipe(backupKey.data(),32);
        return Error(L"recovery_code_invalid");
    }
    std::vector<BYTE> plain(static_cast<size_t>(length));ULONG written=static_cast<ULONG>(plain.size());
    const bool decrypted=AesGcmDecrypt(backupKey.data(),container.data()+21,container.data()+41,container.data()+57,
        static_cast<ULONG>(length),container.data(),41,plain.data(),written)&&written==length;
    Wipe(container.data(),container.size());Wipe(backupKey.data(),32);
    if(!decrypted){Wipe(plain.data(),plain.size());Wipe(recovery.data(),32);return Error(L"backup_authentication_failed");}
    const wchar_t* validationFailure=L"backup_validation_failed";
    const bool valid=ValidateBackupDatabaseBytes(plain,recovery,&validationFailure);
    Wipe(plain.data(),plain.size());Wipe(recovery.data(),32);
    return valid?L"{\"ok\":true,\"verified\":true,\"format\":1}":Error(validationFailure);
}




std::wstring RestoreBackup(const std::wstring& source,const std::wstring& recoveryCode) {
    std::lock_guard<std::mutex> lock(g_mutex);
    const auto livePath=VaultPath();
    if(livePath.empty()||source.empty())return Error(L"storage_unavailable");

    std::vector<BYTE> container;
    if(!ReadBoundedFile(std::filesystem::path(source),container,kMaxBackupBytes+57))return Error(L"backup_file_invalid");
    if(container.size()<57||memcmp(container.data(),"AUVB",4)!=0||container[4]!=1){
        Wipe(container.data(),container.size());return Error(L"backup_format_unsupported");
    }
    uint64_t length=0;
    for(int i=0;i<8;i++)length|=static_cast<uint64_t>(container[33+i])<<(i*8);
    if(length==0||length>kMaxBackupBytes||container.size()!=57+length){
        Wipe(container.data(),container.size());return Error(L"backup_length_invalid");
    }

    std::array<BYTE,32> recovery{},backupKey{},candidate{},previousKey{};
    if(!ParseRecoveryCode(recoveryCode,recovery)||!DeriveBackupKey(recovery.data(),container.data()+5,backupKey.data())){
        Wipe(container.data(),container.size());Wipe(recovery.data(),32);Wipe(backupKey.data(),32);
        return Error(L"recovery_code_invalid");
    }
    std::vector<BYTE> plain(static_cast<size_t>(length));
    ULONG written=static_cast<ULONG>(plain.size());
    const bool decrypted=AesGcmDecrypt(backupKey.data(),container.data()+21,container.data()+41,
        container.data()+57,static_cast<ULONG>(length),container.data(),41,plain.data(),written)&&written==length;
    Wipe(container.data(),container.size());Wipe(backupKey.data(),32);
    if(!decrypted){Wipe(plain.data(),plain.size());Wipe(recovery.data(),32);return Error(L"backup_authentication_failed");}
    const wchar_t* restoreValidationFailure=L"backup_validation_failed";
    if(!ValidateBackupDatabaseBytes(plain,recovery,&restoreValidationFailure)){
        Wipe(plain.data(),plain.size());Wipe(recovery.data(),32);return Error(restoreValidationFailure);
    }
    // Normalize legacy WAL-mode v1 images before opening the staged database.
    if(!NormalizeBackupDatabaseHeader(plain.data(),plain.size())){
        Wipe(plain.data(),plain.size());Wipe(recovery.data(),32);return Error(L"backup_database_deserialize_failed");
    }

    const std::wstring unique=NewId();
    if(unique.empty()){Wipe(plain.data(),plain.size());Wipe(recovery.data(),32);return Error(L"backup_stage_failed");}
    std::filesystem::path temp=livePath;temp+=L".restore."+unique+L".tmp";
    std::filesystem::path rollback=livePath;rollback+=L".restore."+unique+L".rollback";
    const bool wasUnlocked=g_unlocked;
    if(wasUnlocked)memcpy(previousKey.data(),g_key.data(),g_key.size());

    const bool staged=WriteNewFile(temp,plain.data(),plain.size());
    Wipe(plain.data(),plain.size());
    if(!staged){Wipe(recovery.data(),32);Wipe(previousKey.data(),32);return Error(L"backup_stage_failed");}
    if(!ValidateAndRewrapBackupDatabase(temp,recovery,candidate)){
        DeleteFileW(temp.c_str());DeleteSQLiteSidecars(temp);Wipe(recovery.data(),32);Wipe(candidate.data(),32);
        Wipe(previousKey.data(),32);return Error(L"backup_validation_failed");
    }
    Wipe(recovery.data(),32);

    if(g_db){
        if(sqlite3_db_cacheflush(g_db)!=SQLITE_OK||
           sqlite3_wal_checkpoint_v2(g_db,nullptr,SQLITE_CHECKPOINT_TRUNCATE,nullptr,nullptr)!=SQLITE_OK){
            DeleteFileW(temp.c_str());DeleteSQLiteSidecars(temp);Wipe(candidate.data(),32);Wipe(previousKey.data(),32);
            return Error(L"storage_flush_failed");
        }
        if(sqlite3_close(g_db)!=SQLITE_OK){
            DeleteFileW(temp.c_str());DeleteSQLiteSidecars(temp);Wipe(candidate.data(),32);Wipe(previousKey.data(),32);
            return Error(L"storage_close_failed");
        }
        g_db=nullptr;
    }

    DeleteFileW((livePath.wstring()+L"-wal").c_str());
    DeleteFileW((livePath.wstring()+L"-shm").c_str());
    BOOL replaced=FALSE;
    bool allowReplace=true;
#ifdef AUREON_VAULT_TESTING
    if(g_testFailRestoreReplace){g_testFailRestoreReplace=false;allowReplace=false;}
#endif
    if(allowReplace) {
        if(std::filesystem::exists(livePath))
            replaced=ReplaceFileW(livePath.c_str(),temp.c_str(),rollback.c_str(),REPLACEFILE_WRITE_THROUGH,nullptr,nullptr);
        else
            replaced=MoveFileExW(temp.c_str(),livePath.c_str(),MOVEFILE_WRITE_THROUGH);
    }

    if(!replaced){
        DeleteFileW(temp.c_str());DeleteSQLiteSidecars(temp);
        const bool reopened=OpenDb();
        if(reopened&&wasUnlocked){g_key=previousKey;g_unlocked=true;}
        else {Wipe(g_key.data(),g_key.size());g_unlocked=false;}
        Wipe(candidate.data(),32);Wipe(previousKey.data(),32);
        return Error(reopened?L"backup_replace_failed":L"backup_replace_failed_reopen_failed");
    }

    DeleteSQLiteSidecars(temp);
    bool reopenedNewDatabase=false;
#ifdef AUREON_VAULT_TESTING
    if(g_testFailRestoreReopen){g_testFailRestoreReopen=false;reopenedNewDatabase=false;}
    else reopenedNewDatabase=OpenDb();
#else
    reopenedNewDatabase=OpenDb();
#endif
    if(!reopenedNewDatabase){
        DeleteFileW(livePath.c_str());
        DeleteFileW((livePath.wstring()+L"-wal").c_str());
        DeleteFileW((livePath.wstring()+L"-shm").c_str());
        const bool rolledBack=std::filesystem::exists(rollback)&&
            MoveFileExW(rollback.c_str(),livePath.c_str(),MOVEFILE_REPLACE_EXISTING|MOVEFILE_WRITE_THROUGH);
        const bool reopened=rolledBack&&OpenDb();
        if(reopened&&wasUnlocked){g_key=previousKey;g_unlocked=true;}
        else {Wipe(g_key.data(),g_key.size());g_unlocked=false;}
        Wipe(candidate.data(),32);Wipe(previousKey.data(),32);
        return Error(reopened?L"backup_reopen_failed_rolled_back":L"backup_rollback_reopen_failed");
    }

    g_key=candidate;g_unlocked=true;
    Wipe(candidate.data(),32);Wipe(previousKey.data(),32);
    DeleteFileW(rollback.c_str());
    return L"{\"ok\":true,\"restored\":true}";
}


std::wstring StatusJson() {
    std::lock_guard<std::mutex> lock(g_mutex);
    if (!OpenDb()) return L"{\"ok\":false,\"error\":\"storage_unavailable\"}";
    std::vector<BYTE> wrapped;
    const bool exists = ReadWrappedKey(wrapped);
    std::vector<BYTE> recovery;
    const bool recoveryConfigured = ReadRecoveryWrapper(recovery);
    Wipe(recovery.data(), recovery.size());
    return L"{\"ok\":true,\"initialized\":" + std::wstring(exists ? L"true" : L"false") +
        L",\"unlocked\":" + std::wstring(g_unlocked ? L"true" : L"false") +
        L",\"recovery_configured\":" + std::wstring(recoveryConfigured ? L"true" : L"false") +
        L",\"protection\":\"windows-account\"}";
}

std::wstring Initialize() {
    std::lock_guard<std::mutex> lock(g_mutex);
    if (!OpenDb()) return Error(L"storage_unavailable");
    std::vector<BYTE> existing;
    if (ReadWrappedKey(existing)) return Error(L"already_initialized");
    if (BCryptGenRandom(nullptr, g_key.data(), kKeyBytes, BCRYPT_USE_SYSTEM_PREFERRED_RNG) < 0)
        return Error(L"random_generation_failed");
    std::vector<BYTE> wrapped;
    if (!ProtectKey(g_key.data(), wrapped) || !StoreWrappedKey(wrapped)) {
        Wipe(g_key.data(), g_key.size());
        Wipe(wrapped.data(), wrapped.size());
        return Error(L"key_protection_failed");
    }
    Wipe(wrapped.data(), wrapped.size());
    g_unlocked = true;
    return L"{\"ok\":true,\"initialized\":true,\"unlocked\":true}";
}

std::wstring CreateRecoveryCode() {
    std::lock_guard<std::mutex> lock(g_mutex);
    if (!OpenDb()) return Error(L"storage_unavailable");
    if (!g_unlocked) return Error(L"locked");
    std::vector<BYTE> existing;
    if (ReadRecoveryWrapper(existing)) return Error(L"recovery_already_configured");
    std::array<BYTE, 32> recovery{}, recoveryKey{};
    std::array<BYTE, 16> salt{};
    if (BCryptGenRandom(nullptr, recovery.data(), static_cast<ULONG>(recovery.size()), BCRYPT_USE_SYSTEM_PREFERRED_RNG) < 0 ||
        BCryptGenRandom(nullptr, salt.data(), static_cast<ULONG>(salt.size()), BCRYPT_USE_SYSTEM_PREFERRED_RNG) < 0) {
        Wipe(recovery.data(), recovery.size()); return Error(L"random_generation_failed");
    }
    std::vector<BYTE> nonce, tag, cipher;
    static constexpr BYTE aad[] = "AUREON_VAULT_RECOVERY_WRAPPER_V1";
    if (!DeriveRecoveryKey(recovery.data(), salt.data(), recoveryKey.data()) ||
        !AesGcmEncrypt(recoveryKey.data(), g_key.data(), kKeyBytes, aad, static_cast<ULONG>(sizeof(aad)-1), nonce, tag, cipher) ||
        nonce.size() != 12 || tag.size() != 16 || cipher.size() != 32) {
        Wipe(recovery.data(), recovery.size()); Wipe(recoveryKey.data(), recoveryKey.size());
        Wipe(cipher.data(), cipher.size()); return Error(L"recovery_setup_failed");
    }
    std::vector<BYTE> blob; blob.reserve(77); blob.push_back(1);
    blob.insert(blob.end(), salt.begin(), salt.end()); blob.insert(blob.end(), nonce.begin(), nonce.end());
    blob.insert(blob.end(), tag.begin(), tag.end()); blob.insert(blob.end(), cipher.begin(), cipher.end());
    const bool stored = StoreMetaValue("recovery_wrapper_v1", blob);
    std::string code = stored ? RecoveryCodeHex(recovery.data()) : std::string{};
    Wipe(recovery.data(), recovery.size()); Wipe(recoveryKey.data(), recoveryKey.size());
    Wipe(cipher.data(), cipher.size()); Wipe(blob.data(), blob.size());
    if (!stored) { Wipe(code.data(), code.size()); return Error(L"recovery_storage_failed"); }
    std::wstring response = L"{\"ok\":true,\"recovery_code\":\"" + std::wstring(code.begin(), code.end()) + L"\"}";
    Wipe(code.data(), code.size());
    return response;
}

std::wstring Recover(const std::wstring& recoveryCode) {
    std::lock_guard<std::mutex> lock(g_mutex);
    if (!OpenDb()) return Error(L"storage_unavailable");
    std::array<BYTE, 32> recovery{}, recoveryKey{}, candidate{};
    if (!ParseRecoveryCode(recoveryCode, recovery)) return Error(L"invalid_recovery_code");
    std::vector<BYTE> blob;
    if (!ReadRecoveryWrapper(blob)) {
        const bool configured = RecoveryWrapperExists();
        Wipe(recovery.data(), recovery.size());
        Wipe(blob.data(), blob.size());
        return Error(configured ? L"recovery_authentication_failed" : L"recovery_not_configured");
    }
    if (blob[0] != 1) { Wipe(recovery.data(), recovery.size()); Wipe(blob.data(), blob.size()); return Error(L"unsupported_recovery_format"); }
    static constexpr BYTE aad[] = "AUREON_VAULT_RECOVERY_WRAPPER_V1";
    const bool derived = DeriveRecoveryKey(recovery.data(), blob.data()+1, recoveryKey.data());
    ULONG written = static_cast<ULONG>(candidate.size());
    const bool decrypted = derived && AesGcmDecrypt(recoveryKey.data(), blob.data()+17, blob.data()+29,
        blob.data()+45, 32, aad, static_cast<ULONG>(sizeof(aad)-1), candidate.data(), written) && written == 32;
    Wipe(recovery.data(), recovery.size()); Wipe(recoveryKey.data(), recoveryKey.size()); Wipe(blob.data(), blob.size());
    if (!decrypted) { Wipe(candidate.data(), candidate.size()); return Error(L"recovery_authentication_failed"); }
    std::vector<BYTE> dpapi;
    if (!ProtectKey(candidate.data(), dpapi) || !StoreMetaValue("wrapped_dek", dpapi)) {
        Wipe(candidate.data(), candidate.size()); Wipe(dpapi.data(), dpapi.size()); return Error(L"recovery_rewrap_failed");
    }
    g_key = candidate; g_unlocked = true;
    Wipe(candidate.data(), candidate.size()); Wipe(dpapi.data(), dpapi.size());
    return L"{\"ok\":true,\"unlocked\":true,\"recovered\":true}";
}

std::wstring Unlock() {
    std::lock_guard<std::mutex> lock(g_mutex);
    if (!OpenDb()) return Error(L"storage_unavailable");
    std::vector<BYTE> wrapped;
    if (!ReadWrappedKey(wrapped)) return Error(L"not_initialized");
    std::array<BYTE, kKeyBytes> candidate{};
    const bool ok = UnprotectKey(wrapped, candidate.data());
    Wipe(wrapped.data(), wrapped.size());
    if (!ok) { Wipe(candidate.data(), candidate.size()); return Error(L"account_protection_failed"); }
    g_key = candidate;
    Wipe(candidate.data(), candidate.size());
    g_unlocked = true;
    return L"{\"ok\":true,\"unlocked\":true}";
}

void Lock() {
    std::lock_guard<std::mutex> lock(g_mutex);
    Wipe(g_key.data(), g_key.size());
    g_unlocked = false;
}

std::wstring ListJson() {
    std::lock_guard<std::mutex> lock(g_mutex);
    if (!OpenDb()) return Error(L"storage_unavailable");
    if (!g_unlocked) return Error(L"locked");
    sqlite3_stmt* st = nullptr;
    if (sqlite3_prepare_v2(g_db, "SELECT id FROM vault_entries ORDER BY updated_at DESC LIMIT 500", -1, &st, nullptr) != SQLITE_OK)
        return Error(L"storage_error");
    std::wstring out = L"{\"ok\":true,\"entries\":[";
    bool first = true;
    while (sqlite3_step(st) == SQLITE_ROW) {
        const auto* raw = reinterpret_cast<const char*>(sqlite3_column_text(st, 0));
        if (!raw) continue;
        if (!first) out += L",";
        first = false;
        out += L"{\"id\":\"" + Escape(ToWide(raw)) + L"\"}";
    }
    sqlite3_finalize(st);
    out += L"]}";
    return out;
}

std::wstring GetJson(const std::wstring& id) {
    std::lock_guard<std::mutex> lock(g_mutex);
    if (!OpenDb()) return Error(L"storage_unavailable");
    return ReadEntry(id);
}

std::wstring Save(const std::wstring& idValue, const std::wstring& payloadJson) {
    std::lock_guard<std::mutex> lock(g_mutex);
    if (!OpenDb()) return Error(L"storage_unavailable");
    if (!g_unlocked) return Error(L"locked");
    if (payloadJson.empty() || payloadJson.size() > kMaxPayloadBytes) return Error(L"invalid_payload");
    const std::wstring id = idValue.empty() ? NewId() : idValue;
    if (!ValidId(id)) return Error(L"invalid_id");
    std::string plain = ToUtf8(payloadJson);
    if (plain.empty() || plain.size() > kMaxPayloadBytes) return Error(L"invalid_payload");
    const std::string id8 = ToUtf8(id);
    if (id8.empty()) { Wipe(plain.data(), plain.size()); return Error(L"invalid_id"); }
    std::vector<BYTE> nonce, tag, cipher;
    if (!Encrypt(plain, std::string("AUREON_VAULT_RECORD_V1:") + id8, nonce, tag, cipher)) { Wipe(plain.data(), plain.size()); return Error(L"encryption_failed"); }
    Wipe(plain.data(), plain.size());
    sqlite3_stmt* st = nullptr;
    const char* sql =
        "INSERT INTO vault_entries(id,nonce,tag,ciphertext,created_at,updated_at) "
        "VALUES(?,?,?,?,strftime('%Y-%m-%dT%H:%M:%fZ','now'),strftime('%Y-%m-%dT%H:%M:%fZ','now')) "
        "ON CONFLICT(id) DO UPDATE SET nonce=excluded.nonce,tag=excluded.tag,"
        "ciphertext=excluded.ciphertext,updated_at=excluded.updated_at";
    if (!ExecuteSql("BEGIN IMMEDIATE")) {
        Wipe(cipher.data(), cipher.size()); return Error(L"storage_error");
    }
    if (sqlite3_prepare_v2(g_db, sql, -1, &st, nullptr) != SQLITE_OK) {
        ExecuteSql("ROLLBACK"); Wipe(cipher.data(), cipher.size()); return Error(L"storage_error");
    }
    sqlite3_bind_text(st, 1, id8.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_blob(st, 2, nonce.data(), static_cast<int>(nonce.size()), SQLITE_TRANSIENT);
    sqlite3_bind_blob(st, 3, tag.data(), static_cast<int>(tag.size()), SQLITE_TRANSIENT);
    sqlite3_bind_blob(st, 4, cipher.data(), static_cast<int>(cipher.size()), SQLITE_TRANSIENT);
    const bool inserted = sqlite3_step(st) == SQLITE_DONE;
    sqlite3_finalize(st);
    const bool committed = inserted && ExecuteSql("COMMIT");
    if (!committed) ExecuteSql("ROLLBACK");
    Wipe(cipher.data(), cipher.size());
    if (!committed) return Error(L"storage_error");
    return L"{\"ok\":true,\"id\":\"" + id + L"\"}";
}

std::wstring Remove(const std::wstring& id) {
    std::lock_guard<std::mutex> lock(g_mutex);
    if (!OpenDb()) return Error(L"storage_unavailable");
    if (!g_unlocked) return Error(L"locked");
    if (!ValidId(id)) return Error(L"invalid_id");
    if (!ExecuteSql("BEGIN IMMEDIATE")) return Error(L"storage_error");
    sqlite3_stmt* st = nullptr;
    if (sqlite3_prepare_v2(g_db, "DELETE FROM vault_entries WHERE id=?", -1, &st, nullptr) != SQLITE_OK) {
        ExecuteSql("ROLLBACK"); return Error(L"storage_error");
    }
    const std::string id8 = ToUtf8(id);
    sqlite3_bind_text(st, 1, id8.c_str(), -1, SQLITE_TRANSIENT);
    const bool deleted = sqlite3_step(st) == SQLITE_DONE && sqlite3_changes(g_db) == 1;
    sqlite3_finalize(st);
    if (!deleted || !ExecuteSql("COMMIT")) { ExecuteSql("ROLLBACK"); return Error(L"not_found"); }
    return L"{\"ok\":true}";
}

void Shutdown() {
    Lock();
    std::lock_guard<std::mutex> lock(g_mutex);
    if (g_db) {
        sqlite3_wal_checkpoint_v2(g_db, nullptr, SQLITE_CHECKPOINT_TRUNCATE, nullptr, nullptr);
        sqlite3_close(g_db);
        g_db = nullptr;
    }
}
}
