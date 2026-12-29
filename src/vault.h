#pragma once
#include <string>

namespace aureon::vault {
#ifdef AUREON_VAULT_TESTING
    void SetTestRoot(const std::wstring& path);
    void SetTestRestoreReplaceFailure(bool fail);
    void SetTestRestoreReopenFailure(bool fail);
    void SetTestBackupWriteFailure(bool fail);
#endif
    std::wstring StatusJson();
    std::wstring Initialize();
    std::wstring Unlock();
    std::wstring CreateRecoveryCode();
    std::wstring Recover(const std::wstring& recoveryCode);
    std::wstring RotateRecoveryCode();
    std::wstring CreateBackup(const std::wstring& destination, const std::wstring& recoveryCode);
    std::wstring ValidateBackup(const std::wstring& source, const std::wstring& recoveryCode);
    std::wstring RestoreBackup(const std::wstring& source, const std::wstring& recoveryCode);
    void Lock();
    std::wstring ListJson();
    std::wstring GetJson(const std::wstring& id);
    std::wstring Save(const std::wstring& id, const std::wstring& payloadJson);
    std::wstring Remove(const std::wstring& id);
    void Shutdown();
}
