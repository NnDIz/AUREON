#pragma once

#include <windows.h>
#include <string>

namespace aureon {
    bool GetDesktopWallpaperPath(std::wstring& path);
    bool PickDesktopWallpaperPath(HWND owner, std::wstring& path);
    bool SetDesktopWallpaperPath(const std::wstring& path, std::wstring& error);
}
