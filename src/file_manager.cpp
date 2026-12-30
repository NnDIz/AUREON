#define UNICODE
#define _UNICODE
#define NOMINMAX

#include "file_manager.h"
#include "app_control.h"

#include <windows.h>
#include <shellapi.h>
#include <shlobj.h>
#include <KnownFolders.h>
#include <cwctype>
#include <iterator>
#include <algorithm>
#include <cwchar>
#include <filesystem>
#include <sstream>
#include <string>
#include <vector>

namespace aureon {
namespace {
    constexpr size_t kMaxEntries = 1500;
    constexpr std::streamoff kMaxResponseChars = 2 * 1024 * 1024;

    std::wstring JsonEscape(const std::wstring& value) {
        std::wstring out;
        out.reserve(value.size() + 8);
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

    std::string ToUtf8(const std::wstring& value) {
        if (value.empty()) return {};
        const int count = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS,
            value.data(), static_cast<int>(value.size()), nullptr, 0, nullptr, nullptr);
        if (count <= 0) return {};
        std::string out(static_cast<size_t>(count), '\0');
        WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(),
            static_cast<int>(value.size()), out.data(), count, nullptr, nullptr);
        return out;
    }

    std::wstring ToLower(std::wstring value) {
        std::transform(value.begin(), value.end(), value.begin(),
            [](wchar_t ch) { return static_cast<wchar_t>(towlower(ch)); });
        return value;
    }

    bool IsWithinPath(const std::wstring& path, std::wstring root) {
        while (root.size() > 3 && (root.back() == L'\\' || root.back() == L'/')) root.pop_back();
        const auto candidate = ToLower(path);
        root = ToLower(std::move(root));
        if (candidate.size() < root.size() || candidate.compare(0, root.size(), root) != 0) return false;
        return candidate.size() == root.size() ||
            candidate[root.size()] == L'\\' || candidate[root.size()] == L'/';
    }

    std::wstring KnownFolderPath(const KNOWNFOLDERID& id) {
        PWSTR raw = nullptr;
        if (FAILED(SHGetKnownFolderPath(id, KF_FLAG_DEFAULT, nullptr, &raw)) || !raw) return {};
        std::wstring result(raw);
        CoTaskMemFree(raw);
        return result;
    }

    const std::vector<std::wstring>& ProtectedRoots() {
        static const std::vector<std::wstring> roots = [] {
            std::vector<std::wstring> values;
            wchar_t buffer[32768]{};
            const UINT length = GetWindowsDirectoryW(buffer, static_cast<UINT>(std::size(buffer)));
            if (length && length < std::size(buffer)) values.emplace_back(buffer, length);
            const auto programFiles = KnownFolderPath(FOLDERID_ProgramFiles);
            const auto programFilesX86 = KnownFolderPath(FOLDERID_ProgramFilesX86);
            const auto programData = KnownFolderPath(FOLDERID_ProgramData);
            if (!programFiles.empty()) values.push_back(programFiles);
            if (!programFilesX86.empty()) values.push_back(programFilesX86);
            if (!programData.empty()) values.push_back(programData);
            const DWORD driveChars = GetLogicalDriveStringsW(0, nullptr);
            if (driveChars) {
                std::vector<wchar_t> driveBuffer(static_cast<size_t>(driveChars) + 2, L'\0');
                if (GetLogicalDriveStringsW(static_cast<DWORD>(driveBuffer.size()), driveBuffer.data())) {
                    for (const wchar_t* drive = driveBuffer.data(); *drive; drive += wcslen(drive) + 1) {
                        const std::wstring root(drive);
                        values.push_back(root + L"$Recycle.Bin");
                        values.push_back(root + L"System Volume Information");
                    }
                }
            }
            return values;
        }();
        return roots;
    }

    bool IsProtectedLocation(const std::wstring& path) {
        const auto& roots = ProtectedRoots();
        if (std::any_of(roots.begin(), roots.end(), [&](const std::wstring& root) {
            return IsWithinPath(path, root);
        })) return true;
        const std::wstring volumeRoot = std::filesystem::path(path).root_path().wstring();
        if (!volumeRoot.empty()) {
            if (IsWithinPath(path, volumeRoot + L"$Recycle.Bin") ||
                IsWithinPath(path, volumeRoot + L"System Volume Information")) return true;
        }
        return false;
    }

    bool NormalizePath(const std::wstring& input, std::wstring& fullPath, DWORD& error) {
        if (input.empty() || input.size() > 32760 || input.find(L'\0') != std::wstring::npos) {
            error = ERROR_INVALID_PARAMETER;
            return false;
        }
        if (!std::filesystem::path(input).is_absolute()) {
            error = ERROR_BAD_PATHNAME;
            return false;
        }
        const DWORD needed = GetFullPathNameW(input.c_str(), 0, nullptr, nullptr);
        if (!needed || needed > 32760) {
            error = GetLastError();
            if (!error) error = ERROR_INVALID_NAME;
            return false;
        }
        std::vector<wchar_t> buffer(static_cast<size_t>(needed) + 2);
        const DWORD written = GetFullPathNameW(input.c_str(), static_cast<DWORD>(buffer.size()), buffer.data(), nullptr);
        if (!written || written >= buffer.size()) {
            error = GetLastError();
            if (!error) error = ERROR_INVALID_NAME;
            return false;
        }
        fullPath.assign(buffer.data(), written);
        error = ERROR_SUCCESS;
        return true;
    }

    std::wstring DriveTypeName(UINT type) {
        switch (type) {
        case DRIVE_FIXED: return L"fixed";
        case DRIVE_REMOVABLE: return L"removable";
        case DRIVE_REMOTE: return L"network";
        case DRIVE_CDROM: return L"optical";
        case DRIVE_RAMDISK: return L"ram";
        default: return L"unknown";
        }
    }

    void AppendDrives(std::wstringstream& json) {
        const DWORD required = GetLogicalDriveStringsW(0, nullptr);
        if (!required) return;
        std::vector<wchar_t> buffer(static_cast<size_t>(required) + 2, L'\0');
        const DWORD written = GetLogicalDriveStringsW(static_cast<DWORD>(buffer.size()), buffer.data());
        if (!written || written >= buffer.size()) return;
        bool first = true;
        for (const wchar_t* root = buffer.data(); *root; root += wcslen(root) + 1) {
            if (!first) json << L',';
            first = false;
            wchar_t label[MAX_PATH]{};
            GetVolumeInformationW(root, label, static_cast<DWORD>(std::size(label)),
                nullptr, nullptr, nullptr, nullptr, 0);
            const UINT type = GetDriveTypeW(root);
            json << L"{\"root\":\"" << JsonEscape(root)
                << L"\",\"label\":\"" << JsonEscape(label[0] ? label : root)
                << L"\",\"type\":\"" << DriveTypeName(type) << L"\"}";
        }
    }


    std::wstring ResolveDirectoryPath(const std::wstring& directory) {
        HANDLE handle = CreateFileW(directory.c_str(), FILE_READ_ATTRIBUTES,
            FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, nullptr,
            OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS, nullptr);
        if (handle == INVALID_HANDLE_VALUE) return {};
        std::vector<wchar_t> buffer(32768);
        const DWORD length = GetFinalPathNameByHandleW(handle, buffer.data(),
            static_cast<DWORD>(buffer.size()), FILE_NAME_NORMALIZED | VOLUME_NAME_DOS);
        CloseHandle(handle);
        if (!length || length >= buffer.size()) return {};
        std::wstring result(buffer.data(), length);
        if (result.rfind(L"\\\\?\\UNC\\", 0) == 0) result = L"\\\\" + result.substr(8);
        else if (result.rfind(L"\\\\?\\", 0) == 0) result.erase(0, 4);
        return result;
    }

    std::wstring DeleteStatus(const std::wstring& status, DWORD error = ERROR_SUCCESS) {
        std::wstringstream json;
        json << L"{\"status\":\"" << JsonEscape(status) << L"\",\"win32Error\":" << error << L"}";
        return json.str();
    }
}

std::string BuildFileBrowserJson(const std::wstring& requestedPath) {
    std::wstring fullPath;
    DWORD pathError = ERROR_SUCCESS;
    if (!requestedPath.empty() && !NormalizePath(requestedPath, fullPath, pathError)) {
        std::wstringstream error;
        error << L"{\"complete\":false,\"error\":\"invalid_path\",\"win32Error\":" << pathError
            << L",\"path\":\"\",\"parent\":\"\",\"drives\":[";
        AppendDrives(error);
        error << L"],\"entries\":[]}";
        return ToUtf8(error.str());
    }

    std::wstringstream json;
    json << L"{\"complete\":true,\"path\":\"" << JsonEscape(fullPath) << L"\",\"parent\":\"";
    if (!fullPath.empty()) {
        std::filesystem::path current(fullPath);
        const auto parent = current.parent_path();
        if (parent != current) json << JsonEscape(parent.wstring());
    }
    json << L"\",\"drives\":[";
    AppendDrives(json);
    json << L"],\"entries\":[";

    if (!fullPath.empty()) {
        const DWORD attributes = GetFileAttributesW(fullPath.c_str());
        if (attributes == INVALID_FILE_ATTRIBUTES || !(attributes & FILE_ATTRIBUTE_DIRECTORY) ||
            (attributes & FILE_ATTRIBUTE_REPARSE_POINT)) {
            const bool reparseDirectory = attributes != INVALID_FILE_ATTRIBUTES &&
                (attributes & FILE_ATTRIBUTE_DIRECTORY) && (attributes & FILE_ATTRIBUTE_REPARSE_POINT);
            const DWORD error = attributes == INVALID_FILE_ATTRIBUTES ? GetLastError() : ERROR_DIRECTORY;
            std::wstringstream failed;
            failed << L"{\"complete\":false,\"error\":\""
                << (reparseDirectory ? L"reparse_directory_not_supported" : L"directory_unavailable")
                << L"\",\"win32Error\":" << error
                << L",\"path\":\"" << JsonEscape(fullPath) << L"\",\"parent\":\"\",\"drives\":[";
            AppendDrives(failed);
            failed << L"],\"entries\":[]}";
            return ToUtf8(failed.str());
        }

        const std::wstring resolvedDirectory = ResolveDirectoryPath(fullPath);
        std::error_code ec;
        std::filesystem::directory_iterator iterator(
            std::filesystem::path(fullPath),
            std::filesystem::directory_options::skip_permission_denied, ec);
        if (ec) {
            std::wstringstream failed;
            failed << L"{\"complete\":false,\"error\":\"directory_access_denied\",\"win32Error\":" << ec.value()
                << L",\"path\":\"" << JsonEscape(fullPath) << L"\",\"parent\":\"\",\"drives\":[";
            AppendDrives(failed);
            failed << L"],\"entries\":[]}";
            return ToUtf8(failed.str());
        }

        struct Entry {
            std::wstring name;
            std::wstring path;
            bool directory = false;
            bool hidden = false;
            bool system = false;
            bool reparse = false;
            bool readOnly = false;
            unsigned long long size = 0;
        };
        std::vector<Entry> entries;
        entries.reserve(128);
        bool truncated = false;
        for (const auto& item : iterator) {
            if (entries.size() >= kMaxEntries) { truncated = true; break; }
            Entry entry;
            entry.name = item.path().filename().wstring();
            entry.path = item.path().wstring();
            const DWORD itemAttributes = GetFileAttributesW(entry.path.c_str());
            if (itemAttributes == INVALID_FILE_ATTRIBUTES) continue;
            entry.directory = (itemAttributes & FILE_ATTRIBUTE_DIRECTORY) != 0;
            entry.hidden = (itemAttributes & FILE_ATTRIBUTE_HIDDEN) != 0;
            entry.system = (itemAttributes & FILE_ATTRIBUTE_SYSTEM) != 0;
            entry.reparse = (itemAttributes & FILE_ATTRIBUTE_REPARSE_POINT) != 0;
            entry.readOnly = (itemAttributes & FILE_ATTRIBUTE_READONLY) != 0;
            if (!entry.directory) {
                WIN32_FILE_ATTRIBUTE_DATA data{};
                if (GetFileAttributesExW(entry.path.c_str(), GetFileExInfoStandard, &data)) {
                    ULARGE_INTEGER size{};
                    size.HighPart = data.nFileSizeHigh;
                    size.LowPart = data.nFileSizeLow;
                    entry.size = size.QuadPart;
                }
            }
            entries.push_back(std::move(entry));
        }

        std::sort(entries.begin(), entries.end(), [](const Entry& a, const Entry& b) {
            if (a.directory != b.directory) return a.directory > b.directory;
            return _wcsicmp(a.name.c_str(), b.name.c_str()) < 0;
        });

        bool first = true;
        for (const auto& entry : entries) {
            if (!first) json << L',';
            first = false;
            std::wstring effectiveEntryPath = resolvedDirectory;
            if (!effectiveEntryPath.empty() && effectiveEntryPath.back() != L'\\') effectiveEntryPath += L'\\';
            effectiveEntryPath += entry.name;
            const bool canDelete = !entry.directory && !entry.system && !entry.reparse &&
                !resolvedDirectory.empty() && !IsProtectedLocation(effectiveEntryPath);
            const bool canOpen = entry.directory && !entry.reparse;
            json << L"{\"name\":\"" << JsonEscape(entry.name)
                << L"\",\"path\":\"" << JsonEscape(entry.path)
                << L"\",\"isDirectory\":" << (entry.directory ? L"true" : L"false")
                << L",\"isHidden\":" << (entry.hidden ? L"true" : L"false")
                << L",\"isSystem\":" << (entry.system ? L"true" : L"false")
                << L",\"isReparsePoint\":" << (entry.reparse ? L"true" : L"false")
                << L",\"isReadOnly\":" << (entry.readOnly ? L"true" : L"false")
                << L",\"canDelete\":" << (canDelete ? L"true" : L"false")
                << L",\"canOpen\":" << (canOpen ? L"true" : L"false")
                << L",\"sizeBytes\":\"" << entry.size << L"\"}";
            if (static_cast<std::streamoff>(json.tellp()) >= kMaxResponseChars) {
                truncated = true;
                break;
            }
        }
        json << L"],\"truncated\":" << (truncated ? L"true" : L"false") << L"}";
    } else {
        json << L"],\"truncated\":false}";
        return ToUtf8(json.str());
    }

    return ToUtf8(json.str());
}


std::string SearchFilesJson(const std::wstring& rootPath, const std::wstring& query) {
    std::wstring root;
    DWORD pathError = ERROR_SUCCESS;
    if (!NormalizePath(rootPath, root, pathError) || query.empty() || query.size() > 128) {
        return ToUtf8(L"{\"complete\":false,\"error\":\"invalid_search_request\",\"results\":[]}");
    }
    const DWORD attributes = GetFileAttributesW(root.c_str());
    if (attributes == INVALID_FILE_ATTRIBUTES || !(attributes & FILE_ATTRIBUTE_DIRECTORY) ||
        (attributes & FILE_ATTRIBUTE_REPARSE_POINT)) {
        return ToUtf8(L"{\"complete\":false,\"error\":\"directory_unavailable\",\"results\":[]}");
    }
    const std::wstring resolvedRoot = ResolveDirectoryPath(root);
    if (resolvedRoot.empty()) return ToUtf8(L"{\"complete\":false,\"error\":\"path_verification_failed\",\"results\":[]}");
    const std::wstring needle = ToLower(query);
    constexpr size_t maxVisited = 20000;
    constexpr size_t maxResults = 200;
    size_t visited = 0, matched = 0;
    bool truncated = false;
    struct Match { std::wstring name, path; ULONGLONG size = 0; };
    std::vector<Match> results;
    std::error_code ec;
    std::filesystem::recursive_directory_iterator it(std::filesystem::path(root),
        std::filesystem::directory_options::skip_permission_denied, ec), end;
    if (ec) return ToUtf8(L"{\"complete\":false,\"error\":\"directory_access_denied\",\"results\":[]}");
    for (; it != end; it.increment(ec)) {
        if (ec) { ec.clear(); continue; }
        if (++visited > maxVisited) { truncated = true; break; }
        const auto path = it->path();
        const DWORD itemAttributes = GetFileAttributesW(path.c_str());
        if (itemAttributes == INVALID_FILE_ATTRIBUTES) continue;
        if (itemAttributes & FILE_ATTRIBUTE_REPARSE_POINT) {
            if (itemAttributes & FILE_ATTRIBUTE_DIRECTORY) it.disable_recursion_pending();
            continue;
        }
        if (itemAttributes & FILE_ATTRIBUTE_DIRECTORY) continue;
        const std::wstring name = path.filename().wstring();
        if (ToLower(name).find(needle) == std::wstring::npos) continue;
        ++matched;
        if (results.size() >= maxResults) { truncated = true; continue; }
        WIN32_FILE_ATTRIBUTE_DATA data{};
        ULONGLONG size = 0;
        if (GetFileAttributesExW(path.c_str(), GetFileExInfoStandard, &data)) {
            ULARGE_INTEGER value{}; value.HighPart = data.nFileSizeHigh; value.LowPart = data.nFileSizeLow; size = value.QuadPart;
        }
        results.push_back({name, path.wstring(), size});
    }
    std::sort(results.begin(), results.end(), [](const Match& a, const Match& b) {
        return _wcsicmp(a.name.c_str(), b.name.c_str()) < 0;
    });
    std::wstringstream out;
    out << L"{\"complete\":true,\"root\":\"" << JsonEscape(root)
        << L"\",\"query\":\"" << JsonEscape(query) << L"\",\"visited\":" << visited
        << L",\"matched\":" << matched << L",\"truncated\":" << (truncated ? L"true" : L"false")
        << L",\"results\":[";
    for (size_t i = 0; i < results.size(); ++i) {
        if (i) out << L",";
        out << L"{\"name\":\"" << JsonEscape(results[i].name)
            << L"\",\"path\":\"" << JsonEscape(results[i].path)
            << L"\",\"sizeBytes\":\"" << results[i].size << L"\"}";
    }
    out << L"]}";
    return ToUtf8(out.str());
}

std::string CreateFolderJson(const std::wstring& parentPath, const std::wstring& folderName) {
    std::wstring parent;
    DWORD error = ERROR_SUCCESS;
    if (!NormalizePath(parentPath, parent, error) || folderName.empty() || folderName.size() > 128 ||
        folderName == L"." || folderName == L".." ||
        folderName.back() == L'.' || folderName.back() == L' ' ||
        std::any_of(folderName.begin(), folderName.end(), [](wchar_t ch) {
            return ch < 32 || ch == L'\\' || ch == L'/' || ch == L':' || ch == L'*' ||
                ch == L'?' || ch == L'"' || ch == L'<' || ch == L'>' || ch == L'|';
        })) return ToUtf8(L"{\"status\":\"invalid_name\",\"win32Error\":123}");

    const DWORD parentAttributes = GetFileAttributesW(parent.c_str());
    if (parentAttributes == INVALID_FILE_ATTRIBUTES || !(parentAttributes & FILE_ATTRIBUTE_DIRECTORY) ||
        (parentAttributes & FILE_ATTRIBUTE_REPARSE_POINT))
        return ToUtf8(L"{\"status\":\"parent_unavailable\",\"win32Error\":3}");
    const std::wstring resolvedParent = ResolveDirectoryPath(parent);
    if (resolvedParent.empty() || IsProtectedLocation(resolvedParent))
        return ToUtf8(L"{\"status\":\"protected_location\",\"win32Error\":5}");
    std::filesystem::path target = std::filesystem::path(resolvedParent) / folderName;
    const std::wstring targetPath = target.wstring();
    if (targetPath.size() >= MAX_PATH)
        return ToUtf8(L"{\"status\":\"path_too_long\",\"win32Error\":206}");
    const DWORD existing = GetFileAttributesW(targetPath.c_str());
    if (existing != INVALID_FILE_ATTRIBUTES)
        return ToUtf8(L"{\"status\":\"already_exists\",\"win32Error\":183}");
    if (!CreateDirectoryW(targetPath.c_str(), nullptr))
        return ToUtf8(DeleteStatus(L"create_failed", GetLastError()));
    std::wstringstream out;
    out << L"{\"status\":\"created_folder\",\"path\":\"" << JsonEscape(targetPath) << L"\"}";
    return ToUtf8(out.str());
}


std::string DeleteFileToRecycleBinJson(const std::wstring& requestedPath) {
    std::wstring fullPath;
    DWORD error = ERROR_SUCCESS;
    if (!NormalizePath(requestedPath, fullPath, error))
        return ToUtf8(DeleteStatus(L"invalid_path", error));
    if (fullPath.size() >= MAX_PATH)
        return ToUtf8(DeleteStatus(L"long_path_not_supported", ERROR_FILENAME_EXCED_RANGE));

    const DWORD attributes = GetFileAttributesW(fullPath.c_str());
    if (attributes == INVALID_FILE_ATTRIBUTES)
        return ToUtf8(DeleteStatus(L"file_not_found", GetLastError()));
    if (attributes & FILE_ATTRIBUTE_DIRECTORY)
        return ToUtf8(DeleteStatus(L"directory_not_supported", ERROR_DIRECTORY));
    if (attributes & FILE_ATTRIBUTE_SYSTEM)
        return ToUtf8(DeleteStatus(L"protected_file", ERROR_ACCESS_DENIED));
    if (attributes & FILE_ATTRIBUTE_REPARSE_POINT)
        return ToUtf8(DeleteStatus(L"reparse_point_not_supported", ERROR_ACCESS_DENIED));
    const std::filesystem::path targetPath(fullPath);
    const std::wstring resolvedParent = ResolveDirectoryPath(targetPath.parent_path().wstring());
    if (resolvedParent.empty())
        return ToUtf8(DeleteStatus(L"path_verification_failed", ERROR_ACCESS_DENIED));
    std::wstring effectivePath = resolvedParent;
    if (!effectivePath.empty() && effectivePath.back() != L'\\') effectivePath += L'\\';
    effectivePath += targetPath.filename().wstring();
    if (IsProtectedLocation(effectivePath))
        return ToUtf8(DeleteStatus(L"protected_location", ERROR_ACCESS_DENIED));

    const DWORD currentAttributes = GetFileAttributesW(fullPath.c_str());
    if (currentAttributes == INVALID_FILE_ATTRIBUTES)
        return ToUtf8(DeleteStatus(L"file_not_found", GetLastError()));
    if (currentAttributes & FILE_ATTRIBUTE_DIRECTORY)
        return ToUtf8(DeleteStatus(L"directory_not_supported", ERROR_DIRECTORY));
    if (currentAttributes & FILE_ATTRIBUTE_SYSTEM)
        return ToUtf8(DeleteStatus(L"protected_file", ERROR_ACCESS_DENIED));
    if (currentAttributes & FILE_ATTRIBUTE_REPARSE_POINT)
        return ToUtf8(DeleteStatus(L"reparse_point_not_supported", ERROR_ACCESS_DENIED));
    const std::wstring verifiedParent = ResolveDirectoryPath(targetPath.parent_path().wstring());
    if (verifiedParent.empty() || _wcsicmp(verifiedParent.c_str(), resolvedParent.c_str()) != 0)
        return ToUtf8(DeleteStatus(L"path_changed_during_validation", ERROR_RETRY));

    std::wstring from = fullPath;
    from.push_back(L'\0');
    from.push_back(L'\0');
    SHFILEOPSTRUCTW operation{};
    operation.wFunc = FO_DELETE;
    operation.pFrom = from.c_str();
    operation.fFlags = FOF_ALLOWUNDO | FOF_NOCONFIRMATION | FOF_NOERRORUI | FOF_SILENT | FOF_NORECURSION;
    const int result = SHFileOperationW(&operation);
    const DWORD operationError = GetLastError();
    const DWORD remainingAttributes = GetFileAttributesW(fullPath.c_str());
    const DWORD remainingError = remainingAttributes == INVALID_FILE_ATTRIBUTES ? GetLastError() : ERROR_SUCCESS;
    const bool pathGone = remainingAttributes == INVALID_FILE_ATTRIBUTES &&
        (remainingError == ERROR_FILE_NOT_FOUND || remainingError == ERROR_PATH_NOT_FOUND);
    if (result == 0 && !operation.fAnyOperationsAborted && pathGone) {
        return ToUtf8(DeleteStatus(L"deleted_to_recycle_bin"));
    }

    DWORD failure = result > 0 ? static_cast<DWORD>(result) :
        (operationError != ERROR_SUCCESS ? operationError : remainingError);
    if (failure == ERROR_SUCCESS) failure = ERROR_ACCESS_DENIED;
    const std::string diagnosticUtf8 = FindResourceUsersJson(fullPath);
    std::wstring diagnostic;
    if (!diagnosticUtf8.empty()) {
        const int count = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS,
            diagnosticUtf8.data(), static_cast<int>(diagnosticUtf8.size()), nullptr, 0);
        if (count > 0) {
            diagnostic.resize(static_cast<size_t>(count));
            MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS,
                diagnosticUtf8.data(), static_cast<int>(diagnosticUtf8.size()), diagnostic.data(), count);
        }
    }
    if (diagnostic.empty()) diagnostic = L"{\"complete\":false,\"error\":\"diagnostic_failed\",\"users\":[]}";

    std::wstringstream json;
    json << L"{\"status\":\"delete_failed_diagnosed\",\"win32Error\":" << failure
        << L",\"diagnostics\":" << diagnostic << L"}";
    return ToUtf8(json.str());
}


std::string FileOperationJson(const std::wstring& sourcePath, const std::wstring& destination, const std::wstring& operation) {
    auto result = [](const std::wstring& status, const std::wstring& path = L"") {
        std::wstringstream out;
        out << L"{\"status\":\"" << JsonEscape(status) << L"\",\"path\":\"" << JsonEscape(path) << L"\"}";
        return ToUtf8(out.str());
    };
    if (sourcePath.empty() || destination.empty() || sourcePath.size() >= MAX_PATH ||
        destination.size() >= MAX_PATH ||
        (operation != L"copy-file" && operation != L"move-file" && operation != L"rename-file"))
        return result(L"invalid_request");

    std::wstring source;
    DWORD error = ERROR_SUCCESS;
    if (!NormalizePath(sourcePath, source, error)) return result(L"invalid_source_path");
    const DWORD sourceAttributes = GetFileAttributesW(source.c_str());
    if (sourceAttributes == INVALID_FILE_ATTRIBUTES) return result(L"source_not_found");
    if (sourceAttributes & FILE_ATTRIBUTE_DIRECTORY) return result(L"directories_not_supported");
    if (sourceAttributes & (FILE_ATTRIBUTE_REPARSE_POINT | FILE_ATTRIBUTE_SYSTEM)) return result(L"source_protected");
    const std::filesystem::path sourceFs(source);
    const auto sourceParent = ResolveDirectoryPath(sourceFs.parent_path().wstring());
    if (sourceParent.empty()) return result(L"source_parent_unavailable");
    std::wstring effectiveSource = sourceParent;
    if (effectiveSource.back() != L'\\') effectiveSource += L'\\';
    effectiveSource += sourceFs.filename().wstring();
    if (IsProtectedLocation(effectiveSource)) return result(L"source_protected");

    std::wstring target;
    if (operation == L"rename-file") {
        const std::wstring& newName = destination;
        if (newName.empty() || newName.size() > 128 || newName == L"." || newName == L".." ||
            newName.back() == L'.' || newName.back() == L' ' ||
            std::any_of(newName.begin(), newName.end(), [](wchar_t ch) {
                return ch < 32 || ch == L'\\' || ch == L'/' || ch == L':' || ch == L'*' ||
                    ch == L'?' || ch == L'"' || ch == L'<' || ch == L'>' || ch == L'|';
            })) return result(L"invalid_name");
        target = (std::filesystem::path(sourceParent) / newName).wstring();
    } else {
        std::wstring destinationDir;
        if (!NormalizePath(destination, destinationDir, error)) return result(L"invalid_destination_path");
        const DWORD destinationAttributes = GetFileAttributesW(destinationDir.c_str());
        if (destinationAttributes == INVALID_FILE_ATTRIBUTES ||
            !(destinationAttributes & FILE_ATTRIBUTE_DIRECTORY) ||
            (destinationAttributes & FILE_ATTRIBUTE_REPARSE_POINT))
            return result(L"destination_unavailable");
        const auto resolvedDestination = ResolveDirectoryPath(destinationDir);
        if (resolvedDestination.empty()) return result(L"destination_unavailable");
        target = (std::filesystem::path(resolvedDestination) / sourceFs.filename()).wstring();
    }

    if (target.size() >= MAX_PATH) return result(L"path_too_long");
    const auto targetParent = ResolveDirectoryPath(std::filesystem::path(target).parent_path().wstring());
    if (targetParent.empty() || IsProtectedLocation(targetParent)) return result(L"destination_protected");
    const DWORD targetAttributes = GetFileAttributesW(target.c_str());
    if (targetAttributes != INVALID_FILE_ATTRIBUTES) return result(L"destination_exists");
    const DWORD targetCheckError = GetLastError();
    if (targetCheckError != ERROR_FILE_NOT_FOUND && targetCheckError != ERROR_PATH_NOT_FOUND)
        return result(L"destination_check_failed");

    // Revalidate both directory identities immediately before the mutation.
    const auto verifiedSourceParent = ResolveDirectoryPath(sourceFs.parent_path().wstring());
    const auto verifiedTargetParent = ResolveDirectoryPath(std::filesystem::path(target).parent_path().wstring());
    const DWORD verifiedSourceAttributes = GetFileAttributesW(source.c_str());
    if (verifiedSourceParent.empty() || _wcsicmp(verifiedSourceParent.c_str(), sourceParent.c_str()) != 0 ||
        verifiedTargetParent.empty() || _wcsicmp(verifiedTargetParent.c_str(), targetParent.c_str()) != 0 ||
        verifiedSourceAttributes == INVALID_FILE_ATTRIBUTES ||
        (verifiedSourceAttributes & (FILE_ATTRIBUTE_DIRECTORY | FILE_ATTRIBUTE_REPARSE_POINT | FILE_ATTRIBUTE_SYSTEM)))
        return result(L"source_or_destination_changed");

    BOOL succeeded = FALSE;
    if (operation == L"copy-file") {
        succeeded = CopyFileW(source.c_str(), target.c_str(), TRUE);
    } else {
        succeeded = MoveFileExW(source.c_str(), target.c_str(),
            operation == L"move-file" ? MOVEFILE_COPY_ALLOWED : 0);
    }
    if (!succeeded) {
        const DWORD operationError = GetLastError();
        if (operationError == ERROR_FILE_EXISTS || operationError == ERROR_ALREADY_EXISTS)
            return result(L"destination_exists");
        if (operationError == ERROR_SHARING_VIOLATION || operationError == ERROR_LOCK_VIOLATION)
            return result(L"file_in_use");
        return result(L"operation_failed");
    }
    return result(operation == L"copy-file" ? L"copied" :
        (operation == L"move-file" ? L"moved" : L"renamed"), target);
}

}
