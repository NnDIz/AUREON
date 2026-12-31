#pragma once

#include <string>

namespace aureon {
    // Enumerates a directory or the available logical drives. Does not recurse.
    std::string BuildFileBrowserJson(const std::wstring& requestedPath);
    // Bounded recursive filename search; skips reparse points and never modifies files.
    std::string SearchFilesJson(const std::wstring& rootPath, const std::wstring& query);
    // Creates exactly one new child directory after validating its parent and name.
    std::string CreateFolderJson(const std::wstring& parentPath, const std::wstring& folderName);
    // Safe single-file copy, move, or rename. Destination directories must already exist.
    std::string FileOperationJson(const std::wstring& sourcePath, const std::wstring& destination, const std::wstring& operation);

    // Moves one eligible file to the Recycle Bin. If Windows refuses, automatically
    // queries Restart Manager and returns the registered users with the failure.
    std::string DeleteFileToRecycleBinJson(const std::wstring& requestedPath);
}
