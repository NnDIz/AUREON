#include "personalization_manager.h"

#include <commdlg.h>
#include <array>
#include <filesystem>
#include <system_error>
#include <cwctype>

namespace aureon {
    bool GetDesktopWallpaperPath(std::wstring& path)
    {
        std::array<wchar_t, MAX_PATH> buffer{};
        if (!SystemParametersInfoW(SPI_GETDESKWALLPAPER, static_cast<UINT>(buffer.size()), buffer.data(), 0))
            return false;
        path.assign(buffer.data());
        return true;
    }

    bool PickDesktopWallpaperPath(HWND owner, std::wstring& path)
    {
        std::array<wchar_t, 32768> buffer{};
        static constexpr wchar_t filter[] =
            L"Изображения (*.bmp;*.jpg;*.jpeg;*.png)\0*.bmp;*.jpg;*.jpeg;*.png\0"
            L"Все файлы (*.*)\0*.*\0\0";

        OPENFILENAMEW dialog{};
        dialog.lStructSize = sizeof(dialog);
        dialog.hwndOwner = owner;
        dialog.lpstrFilter = filter;
        dialog.lpstrFile = buffer.data();
        dialog.nMaxFile = static_cast<DWORD>(buffer.size());
        dialog.lpstrTitle = L"Выберите обои рабочего стола";
        dialog.Flags = OFN_FILEMUSTEXIST | OFN_PATHMUSTEXIST | OFN_NOCHANGEDIR |
            OFN_EXPLORER | OFN_HIDEREADONLY;

        if (!GetOpenFileNameW(&dialog)) return false;
        path.assign(buffer.data());
        return !path.empty();
    }

    bool SetDesktopWallpaperPath(const std::wstring& requestedPath, std::wstring& error)
    {
        error.clear();
        if (requestedPath.empty() || requestedPath.size() > 32760 ||
            requestedPath.find(L'\0') != std::wstring::npos) {
            error = L"invalid_path";
            return false;
        }

        std::error_code ec;
        std::filesystem::path filePath(requestedPath);
        if (!filePath.is_absolute()) filePath = std::filesystem::absolute(filePath, ec);
        if (ec || filePath.empty()) {
            error = L"invalid_path";
            return false;
        }
        filePath = filePath.lexically_normal();
        const std::wstring fullPath = filePath.native();
        if (fullPath.size() >= MAX_PATH) {
            error = L"path_too_long";
            return false;
        }
        if (!std::filesystem::is_regular_file(filePath, ec) || ec) {
            error = L"file_not_found";
            return false;
        }

        std::wstring extension = filePath.extension().wstring();
        for (auto& ch : extension) ch = static_cast<wchar_t>(std::towlower(ch));
        if (extension != L".bmp" && extension != L".jpg" &&
            extension != L".jpeg" && extension != L".png") {
            error = L"unsupported_format";
            return false;
        }

        if (!SystemParametersInfoW(SPI_SETDESKWALLPAPER, 0,
            const_cast<wchar_t*>(fullPath.c_str()), SPIF_UPDATEINIFILE | SPIF_SENDCHANGE)) {
            error = L"system_rejected";
            return false;
        }
        return true;
    }
}
