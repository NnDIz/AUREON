[CmdletBinding()]
param(
    [string]$PackagePath,
    [string]$ChecksumPath,
    [string]$InstallDirectory,
    [switch]$ValidateOnly,
    [switch]$DownloadLatest
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression

function Get-LatestReleasePackage {
    $downloadRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("AUREON-download-" + [guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory -Force -Path $downloadRoot | Out-Null
    $script:DownloadRoot = $downloadRoot

    $headers = @{
        Accept = "application/vnd.github+json"
        "X-GitHub-Api-Version" = "2022-11-28"
    }
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/NnDIz/AUREON/releases/latest" -Headers $headers -Method Get
    if (-not $release -or -not $release.tag_name -or -not $release.assets) {
        throw "GitHub не вернул опубликованный стабильный релиз AUREON."
    }

    $zipAsset = @($release.assets | Where-Object { $_.name -match '^AUREON-windows-x64-.*\.zip
    if ($script:ValidateOnly) { return }
    Add-Type -AssemblyName System.Windows.Forms
    if ([string]::IsNullOrWhiteSpace($script:PackagePath)) {
        $dialog = New-Object System.Windows.Forms.OpenFileDialog
        $dialog.Title = "Выберите официальный ZIP-пакет AUREON"
        $dialog.Filter = "AUREON package (*.zip)|*.zip"
        $dialog.Multiselect = $false
        if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
            throw "Выбор ZIP-пакета отменён."
        }
        $script:PackagePath = $dialog.FileName
    }

    if ([string]::IsNullOrWhiteSpace($script:ChecksumPath)) {
        $candidate = "$($script:PackagePath).sha256"
        if (Test-Path -LiteralPath $candidate -PathType Leaf) {
            $script:ChecksumPath = $candidate
        } else {
            $dialog = New-Object System.Windows.Forms.OpenFileDialog
            $dialog.Title = "Выберите файл контрольной суммы ZIP"
            $dialog.Filter = "SHA-256 (*.sha256;*.txt)|*.sha256;*.txt|All files (*.*)|*.*"
            $dialog.Multiselect = $false
            if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
                throw "Выбор файла SHA-256 отменён."
            }
            $script:ChecksumPath = $dialog.FileName
        }
    }

    if ([string]::IsNullOrWhiteSpace($script:InstallDirectory)) {
        $suggested = ""
        $running = Get-Process -Name "aureon" -ErrorAction SilentlyContinue
        foreach ($process in @($running)) {
            try {
                if ($process.Path -and (Test-Path -LiteralPath $process.Path)) {
                    $suggested = Split-Path -Parent $process.Path
                    break
                }
            } catch {}
        }

        $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
        $dialog.Description = "Выберите папку, в которой сейчас установлен aureon.exe"
        $dialog.ShowNewFolderButton = $false
        if ($suggested) { $dialog.SelectedPath = $suggested }
        if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
            throw "Выбор папки установки отменён."
        }
        $script:InstallDirectory = $dialog.SelectedPath
    }
}

function Get-SafeArchiveEntries([System.IO.Compression.ZipArchive]$Archive) {
    $seen = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
    foreach ($entry in $Archive.Entries) {
        $name = $entry.FullName.Replace("\", "/")
        if ([string]::IsNullOrWhiteSpace($name) -or $name.StartsWith("/") -or $name -match "^[A-Za-z]:" -or $name -match "(^|/)\.\.(/|$)") {
            throw "Архив содержит небезопасный путь: $($entry.FullName)"
        }
        $mode = ($entry.ExternalAttributes -shr 16) -band 0xF000
        if ($mode -eq 0xA000) {
            throw "Символические ссылки в пакете запрещены: $($entry.FullName)"
        }
        if (-not $seen.Add($name)) {
            throw "Архив содержит повторяющийся путь: $name"
        }
        if ($name -ne "aureon.exe" -and $name -ne "AUREON-Updater.ps1" -and $name -ne "ui/" -and -not $name.StartsWith("ui/")) {
            throw "В архиве обнаружен неожиданный файл: $name"
        }
        if ($name.EndsWith("/")) { continue }
        $name
    }
}

function Stop-InstalledAureon([string]$ExecutablePath) {
    $expected = [System.IO.Path]::GetFullPath($ExecutablePath)
    $matching = @()
    foreach ($process in @(Get-Process -Name "aureon" -ErrorAction SilentlyContinue)) {
        try {
            if ($process.Path -and [System.IO.Path]::GetFullPath($process.Path) -ieq $expected) {
                $matching += $process
            }
        } catch {}
    }
    foreach ($process in $matching) {
        if ($process.MainWindowHandle -ne 0) {
            [void]$process.CloseMainWindow()
        }
    }
    foreach ($process in $matching) {
        if (-not $process.WaitForExit(15000)) {
            $answer = Read-Host "AUREON не закрылся. Принудительно завершить именно этот процесс? (y/N)"
            if ($answer -notmatch "^(y|yes)$") {
                throw "Обновление отменено: AUREON остался запущен."
            }
            Stop-Process -Id $process.Id -Force
            if (-not $process.WaitForExit(10000)) {
                throw "Не удалось закрыть процесс AUREON."
            }
        }
    }
}

function Restore-Backup([string]$BackupPath, [string]$TargetDirectory, [string]$DataDirectory) {
    $targetExe = Join-Path $TargetDirectory "aureon.exe"
    $targetUi = Join-Path $TargetDirectory "ui"
    $targetUpdater = Join-Path $TargetDirectory "AUREON-Updater.ps1"
    if (Test-Path -LiteralPath $targetExe) { Remove-Item -LiteralPath $targetExe -Force }
    if (Test-Path -LiteralPath $targetUi) { Remove-Item -LiteralPath $targetUi -Recurse -Force }
    if (Test-Path -LiteralPath $targetUpdater) { Remove-Item -LiteralPath $targetUpdater -Force }
    if (Test-Path -LiteralPath (Join-Path $BackupPath "aureon.exe")) {
        Copy-Item -LiteralPath (Join-Path $BackupPath "aureon.exe") -Destination $targetExe -Force
    }
    if (Test-Path -LiteralPath (Join-Path $BackupPath "ui")) {
        Copy-Item -LiteralPath (Join-Path $BackupPath "ui") -Destination $targetUi -Recurse -Force
    }
    if (Test-Path -LiteralPath (Join-Path $BackupPath "AUREON-Updater.ps1")) {
        Copy-Item -LiteralPath (Join-Path $BackupPath "AUREON-Updater.ps1") -Destination $targetUpdater -Force
    }

    $databaseBackup = Join-Path $BackupPath "data"
    if (Test-Path -LiteralPath $databaseBackup) {
        New-Item -ItemType Directory -Force -Path $DataDirectory | Out-Null
        foreach ($file in @("aureon.db", "aureon.db-wal", "aureon.db-shm")) {
            $source = Join-Path $databaseBackup $file
            $destination = Join-Path $DataDirectory $file
            if (Test-Path -LiteralPath $source) {
                Copy-Item -LiteralPath $source -Destination $destination -Force
            } elseif (Test-Path -LiteralPath $destination) {
                Remove-Item -LiteralPath $destination -Force
            }
        }
    }
}

$stage = $null
$backup = $null
$script:DownloadRoot = $null
$launchProcess = $null
$updateStarted = $false

try {
    if ($DownloadLatest) {
        if ($ValidateOnly) { throw "-DownloadLatest нельзя совмещать с -ValidateOnly." }
        Get-LatestReleasePackage
    }
    if (-not $ValidateOnly -and -not $DownloadLatest) { Select-UpdateFiles }

    $PackagePath = (Resolve-Path -LiteralPath $PackagePath).Path
    $ChecksumPath = (Resolve-Path -LiteralPath $ChecksumPath).Path
    if (-not $ValidateOnly) {
        $InstallDirectory = [System.IO.Path]::GetFullPath($InstallDirectory)
        if (-not (Test-Path -LiteralPath $InstallDirectory -PathType Container)) {
            throw "Папка установки не найдена: $InstallDirectory"
        }
        $installedExe = Join-Path $InstallDirectory "aureon.exe"
        if (-not (Test-Path -LiteralPath $installedExe -PathType Leaf)) {
            throw "В выбранной папке не найден aureon.exe. Выбери именно папку установленной копии."
        }
    }

    $checksumText = (Get-Content -LiteralPath $ChecksumPath -Raw).Trim()
    $match = [regex]::Match($checksumText, '^([A-Fa-f0-9]{64})(?:\s+\*?(.+))?$')
    if (-not $match.Success) {
        throw "Файл контрольной суммы имеет неверный формат."
    }
    if ($match.Groups[2].Success -and $match.Groups[2].Value.Trim() -ne [System.IO.Path]::GetFileName($PackagePath)) {
        throw "Имя ZIP не совпадает с именем в файле SHA-256."
    }
    $expectedHash = $match.Groups[1].Value.ToLowerInvariant()
    $actualHash = (Get-FileHash -LiteralPath $PackagePath -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actualHash -ne $expectedHash) {
        throw "SHA-256 НЕ совпадает. Обновление запрещено. Ожидалось: $expectedHash; получено: $actualHash"
    }
    Write-Host "SHA-256 подтверждён." -ForegroundColor Green

    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [System.IO.Compression.ZipFile]::OpenRead($PackagePath)
    try {
        $safeFiles = @(Get-SafeArchiveEntries -Archive $archive)
        if ($safeFiles -notcontains "aureon.exe" -or $safeFiles -notcontains "ui/index.html" -or $safeFiles -notcontains "AUREON-Updater.ps1") {
            throw "Пакет неполный: требуются aureon.exe, ui/index.html и AUREON-Updater.ps1."
        }

        $stage = Join-Path ([System.IO.Path]::GetTempPath()) ("AUREON-stage-" + [guid]::NewGuid().ToString("N"))
        New-Item -ItemType Directory -Force -Path $stage | Out-Null
        $stageRoot = [System.IO.Path]::GetFullPath($stage).TrimEnd('\') + '\'

        foreach ($entry in $archive.Entries) {
            $name = $entry.FullName.Replace("\", "/")
            if ($name.EndsWith("/")) { continue }
            $destination = [System.IO.Path]::GetFullPath((Join-Path $stage ($name.Replace("/", "\"))))
            if (-not $destination.StartsWith($stageRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
                throw "Путь файла выходит за пределы временной папки."
            }
            $parent = Split-Path -Parent $destination
            New-Item -ItemType Directory -Force -Path $parent | Out-Null
            $inputStream = $entry.Open()
            try {
                $outputStream = [System.IO.File]::Open($destination, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
                try { $inputStream.CopyTo($outputStream) } finally { $outputStream.Dispose() }
            } finally { $inputStream.Dispose() }
        }
    } finally {
        $archive.Dispose()
    }

    $stageExe = Join-Path $stage "aureon.exe"
    $stageUi = Join-Path $stage "ui"
    if (-not (Test-Path -LiteralPath $stageExe -PathType Leaf) -or -not (Test-Path -LiteralPath (Join-Path $stageUi "index.html") -PathType Leaf) -or -not (Test-Path -LiteralPath (Join-Path $stage "AUREON-Updater.ps1") -PathType Leaf)) {
        throw "После распаковки пакет не прошёл проверку структуры."
    }
    if ($ValidateOnly) {
        Write-Host "Проверка пакета завершена: SHA-256 и структура ZIP корректны." -ForegroundColor Green
        return
    }

    $dataDirectory = Join-Path $env:LOCALAPPDATA "AUREON"
    $backupRoot = Join-Path $dataDirectory "update-backups"
    New-Item -ItemType Directory -Force -Path $backupRoot | Out-Null
    $backup = Join-Path $backupRoot ("backup-" + (Get-Date -Format "yyyyMMdd-HHmmss") + "-" + [guid]::NewGuid().ToString("N").Substring(0,8))
    New-Item -ItemType Directory -Force -Path $backup | Out-Null

    Stop-InstalledAureon -ExecutablePath $installedExe

    Copy-Item -LiteralPath $installedExe -Destination (Join-Path $backup "aureon.exe") -Force
    $installedUi = Join-Path $InstallDirectory "ui"
    if (Test-Path -LiteralPath $installedUi -PathType Container) {
        Copy-Item -LiteralPath $installedUi -Destination (Join-Path $backup "ui") -Recurse -Force
    }
    $installedUpdater = Join-Path $InstallDirectory "AUREON-Updater.ps1"
    if (Test-Path -LiteralPath $installedUpdater -PathType Leaf) {
        Copy-Item -LiteralPath $installedUpdater -Destination (Join-Path $backup "AUREON-Updater.ps1") -Force
    }
    $dataBackup = Join-Path $backup "data"
    foreach ($file in @("aureon.db", "aureon.db-wal", "aureon.db-shm")) {
        $source = Join-Path $dataDirectory $file
        if (Test-Path -LiteralPath $source -PathType Leaf) {
            New-Item -ItemType Directory -Force -Path $dataBackup | Out-Null
            Copy-Item -LiteralPath $source -Destination (Join-Path $dataBackup $file) -Force
        }
    }

    $updateStarted = $true
    Copy-Item -LiteralPath $stageExe -Destination $installedExe -Force
    if (Test-Path -LiteralPath $installedUi) { Remove-Item -LiteralPath $installedUi -Recurse -Force }
    Copy-Item -LiteralPath $stageUi -Destination $installedUi -Recurse -Force
    Copy-Item -LiteralPath (Join-Path $stage "AUREON-Updater.ps1") -Destination $installedUpdater -Force

    $launchProcess = Start-Process -FilePath $installedExe -WorkingDirectory $InstallDirectory -PassThru
    if (-not $launchProcess.WaitForExit(6000)) {
        Write-Host "AUREON запущен. Резервная копия сохранена: $backup" -ForegroundColor Green
        $updateStarted = $false
    } else {
        throw "Новая версия завершилась сразу после запуска (код $($launchProcess.ExitCode))."
    }

    Get-ChildItem -LiteralPath $backupRoot -Directory |
        Sort-Object LastWriteTime -Descending |
        Select-Object -Skip 3 |
        Remove-Item -Recurse -Force -ErrorAction SilentlyContinue

    Write-Host "Обновление завершено. Предыдущая версия сохранена в: $backup" -ForegroundColor Green
    Write-Host "Резервная копия базы данных AUREON также сохранена, если она существовала."
}
catch {
    Write-Host ("Ошибка обновления: " + $_.Exception.Message) -ForegroundColor Red
    if ($updateStarted -and $backup -and (Test-Path -LiteralPath $backup)) {
        try {
            if ($launchProcess -and -not $launchProcess.HasExited) {
                $launchProcess.CloseMainWindow() | Out-Null
                if (-not $launchProcess.WaitForExit(5000)) {
                    Stop-Process -Id $launchProcess.Id -Force -ErrorAction SilentlyContinue
                }
            }
            Restore-Backup -BackupPath $backup -TargetDirectory $InstallDirectory -DataDirectory (Join-Path $env:LOCALAPPDATA "AUREON")
            Write-Host "Восстановлена предыдущая версия из резервной копии: $backup" -ForegroundColor Yellow
        } catch {
            Write-Error "АВАРИЙНО: автоматическое восстановление не удалось. Резервная копия сохранена в $backup. Причина: $_"
        }
    }
    exit 1
}
finally {
    if ($stage -and (Test-Path -LiteralPath $stage)) {
        Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue
    }
    if ($script:DownloadRoot -and (Test-Path -LiteralPath $script:DownloadRoot)) {
        Remove-Item -LiteralPath $script:DownloadRoot -Recurse -Force -ErrorAction SilentlyContinue
    }
}
 } | Select-Object -First 1)
    if ($zipAsset.Count -ne 1) {
        throw "В последнем стабильном релизе не найден ZIP-пакет AUREON для Windows x64."
    }
    $checksumName = $zipAsset[0].name + ".sha256"
    $checksumAsset = @($release.assets | Where-Object { $_.name -ceq $checksumName } | Select-Object -First 1)
    if ($checksumAsset.Count -ne 1) {
        throw "В релизе отсутствует контрольная сумма для выбранного ZIP-пакета."
    }

    $script:PackagePath = Join-Path $downloadRoot $zipAsset[0].name
    $script:ChecksumPath = Join-Path $downloadRoot $checksumAsset[0].name
    Invoke-WebRequest -Uri $zipAsset[0].browser_download_url -OutFile $script:PackagePath -UseBasicParsing
    Invoke-WebRequest -Uri $checksumAsset[0].browser_download_url -OutFile $script:ChecksumPath -UseBasicParsing
    $script:InstallDirectory = $PSScriptRoot
    Write-Host ("Загружен релиз " + $release.tag_name + ". Проверяем пакет перед установкой…") -ForegroundColor Cyan
}

function Select-UpdateFiles {
    if ($script:ValidateOnly) { return }
    Add-Type -AssemblyName System.Windows.Forms
    if ([string]::IsNullOrWhiteSpace($script:PackagePath)) {
        $dialog = New-Object System.Windows.Forms.OpenFileDialog
        $dialog.Title = "Выберите официальный ZIP-пакет AUREON"
        $dialog.Filter = "AUREON package (*.zip)|*.zip"
        $dialog.Multiselect = $false
        if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
            throw "Выбор ZIP-пакета отменён."
        }
        $script:PackagePath = $dialog.FileName
    }

    if ([string]::IsNullOrWhiteSpace($script:ChecksumPath)) {
        $candidate = "$($script:PackagePath).sha256"
        if (Test-Path -LiteralPath $candidate -PathType Leaf) {
            $script:ChecksumPath = $candidate
        } else {
            $dialog = New-Object System.Windows.Forms.OpenFileDialog
            $dialog.Title = "Выберите файл контрольной суммы ZIP"
            $dialog.Filter = "SHA-256 (*.sha256;*.txt)|*.sha256;*.txt|All files (*.*)|*.*"
            $dialog.Multiselect = $false
            if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
                throw "Выбор файла SHA-256 отменён."
            }
            $script:ChecksumPath = $dialog.FileName
        }
    }

    if ([string]::IsNullOrWhiteSpace($script:InstallDirectory)) {
        $suggested = ""
        $running = Get-Process -Name "aureon" -ErrorAction SilentlyContinue
        foreach ($process in @($running)) {
            try {
                if ($process.Path -and (Test-Path -LiteralPath $process.Path)) {
                    $suggested = Split-Path -Parent $process.Path
                    break
                }
            } catch {}
        }

        $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
        $dialog.Description = "Выберите папку, в которой сейчас установлен aureon.exe"
        $dialog.ShowNewFolderButton = $false
        if ($suggested) { $dialog.SelectedPath = $suggested }
        if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
            throw "Выбор папки установки отменён."
        }
        $script:InstallDirectory = $dialog.SelectedPath
    }
}

function Get-SafeArchiveEntries([System.IO.Compression.ZipArchive]$Archive) {
    $seen = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
    foreach ($entry in $Archive.Entries) {
        $name = $entry.FullName.Replace("\", "/")
        if ([string]::IsNullOrWhiteSpace($name) -or $name.StartsWith("/") -or $name -match "^[A-Za-z]:" -or $name -match "(^|/)\.\.(/|$)") {
            throw "Архив содержит небезопасный путь: $($entry.FullName)"
        }
        $mode = ($entry.ExternalAttributes -shr 16) -band 0xF000
        if ($mode -eq 0xA000) {
            throw "Символические ссылки в пакете запрещены: $($entry.FullName)"
        }
        if (-not $seen.Add($name)) {
            throw "Архив содержит повторяющийся путь: $name"
        }
        if ($name -ne "aureon.exe" -and $name -ne "AUREON-Updater.ps1" -and $name -ne "ui/" -and -not $name.StartsWith("ui/")) {
            throw "В архиве обнаружен неожиданный файл: $name"
        }
        if ($name.EndsWith("/")) { continue }
        $name
    }
}

function Stop-InstalledAureon([string]$ExecutablePath) {
    $expected = [System.IO.Path]::GetFullPath($ExecutablePath)
    $matching = @()
    foreach ($process in @(Get-Process -Name "aureon" -ErrorAction SilentlyContinue)) {
        try {
            if ($process.Path -and [System.IO.Path]::GetFullPath($process.Path) -ieq $expected) {
                $matching += $process
            }
        } catch {}
    }
    foreach ($process in $matching) {
        if ($process.MainWindowHandle -ne 0) {
            [void]$process.CloseMainWindow()
        }
    }
    foreach ($process in $matching) {
        if (-not $process.WaitForExit(15000)) {
            $answer = Read-Host "AUREON не закрылся. Принудительно завершить именно этот процесс? (y/N)"
            if ($answer -notmatch "^(y|yes)$") {
                throw "Обновление отменено: AUREON остался запущен."
            }
            Stop-Process -Id $process.Id -Force
            if (-not $process.WaitForExit(10000)) {
                throw "Не удалось закрыть процесс AUREON."
            }
        }
    }
}

function Restore-Backup([string]$BackupPath, [string]$TargetDirectory, [string]$DataDirectory) {
    $targetExe = Join-Path $TargetDirectory "aureon.exe"
    $targetUi = Join-Path $TargetDirectory "ui"
    $targetUpdater = Join-Path $TargetDirectory "AUREON-Updater.ps1"
    if (Test-Path -LiteralPath $targetExe) { Remove-Item -LiteralPath $targetExe -Force }
    if (Test-Path -LiteralPath $targetUi) { Remove-Item -LiteralPath $targetUi -Recurse -Force }
    if (Test-Path -LiteralPath $targetUpdater) { Remove-Item -LiteralPath $targetUpdater -Force }
    if (Test-Path -LiteralPath (Join-Path $BackupPath "aureon.exe")) {
        Copy-Item -LiteralPath (Join-Path $BackupPath "aureon.exe") -Destination $targetExe -Force
    }
    if (Test-Path -LiteralPath (Join-Path $BackupPath "ui")) {
        Copy-Item -LiteralPath (Join-Path $BackupPath "ui") -Destination $targetUi -Recurse -Force
    }
    if (Test-Path -LiteralPath (Join-Path $BackupPath "AUREON-Updater.ps1")) {
        Copy-Item -LiteralPath (Join-Path $BackupPath "AUREON-Updater.ps1") -Destination $targetUpdater -Force
    }

    $databaseBackup = Join-Path $BackupPath "data"
    if (Test-Path -LiteralPath $databaseBackup) {
        New-Item -ItemType Directory -Force -Path $DataDirectory | Out-Null
        foreach ($file in @("aureon.db", "aureon.db-wal", "aureon.db-shm")) {
            $source = Join-Path $databaseBackup $file
            $destination = Join-Path $DataDirectory $file
            if (Test-Path -LiteralPath $source) {
                Copy-Item -LiteralPath $source -Destination $destination -Force
            } elseif (Test-Path -LiteralPath $destination) {
                Remove-Item -LiteralPath $destination -Force
            }
        }
    }
}

$stage = $null
$backup = $null
$launchProcess = $null
$updateStarted = $false

try {
    if (-not $ValidateOnly) { Select-UpdateFiles }

    $PackagePath = (Resolve-Path -LiteralPath $PackagePath).Path
    $ChecksumPath = (Resolve-Path -LiteralPath $ChecksumPath).Path
    if (-not $ValidateOnly) {
        $InstallDirectory = [System.IO.Path]::GetFullPath($InstallDirectory)
        if (-not (Test-Path -LiteralPath $InstallDirectory -PathType Container)) {
            throw "Папка установки не найдена: $InstallDirectory"
        }
        $installedExe = Join-Path $InstallDirectory "aureon.exe"
        if (-not (Test-Path -LiteralPath $installedExe -PathType Leaf)) {
            throw "В выбранной папке не найден aureon.exe. Выбери именно папку установленной копии."
        }
    }

    $checksumText = (Get-Content -LiteralPath $ChecksumPath -Raw).Trim()
    $match = [regex]::Match($checksumText, '^([A-Fa-f0-9]{64})(?:\s+\*?(.+))?$')
    if (-not $match.Success) {
        throw "Файл контрольной суммы имеет неверный формат."
    }
    if ($match.Groups[2].Success -and $match.Groups[2].Value.Trim() -ne [System.IO.Path]::GetFileName($PackagePath)) {
        throw "Имя ZIP не совпадает с именем в файле SHA-256."
    }
    $expectedHash = $match.Groups[1].Value.ToLowerInvariant()
    $actualHash = (Get-FileHash -LiteralPath $PackagePath -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actualHash -ne $expectedHash) {
        throw "SHA-256 НЕ совпадает. Обновление запрещено. Ожидалось: $expectedHash; получено: $actualHash"
    }
    Write-Host "SHA-256 подтверждён." -ForegroundColor Green

    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [System.IO.Compression.ZipFile]::OpenRead($PackagePath)
    try {
        $safeFiles = @(Get-SafeArchiveEntries -Archive $archive)
        if ($safeFiles -notcontains "aureon.exe" -or $safeFiles -notcontains "ui/index.html" -or $safeFiles -notcontains "AUREON-Updater.ps1") {
            throw "Пакет неполный: требуются aureon.exe, ui/index.html и AUREON-Updater.ps1."
        }

        $stage = Join-Path ([System.IO.Path]::GetTempPath()) ("AUREON-stage-" + [guid]::NewGuid().ToString("N"))
        New-Item -ItemType Directory -Force -Path $stage | Out-Null
        $stageRoot = [System.IO.Path]::GetFullPath($stage).TrimEnd('\') + '\'

        foreach ($entry in $archive.Entries) {
            $name = $entry.FullName.Replace("\", "/")
            if ($name.EndsWith("/")) { continue }
            $destination = [System.IO.Path]::GetFullPath((Join-Path $stage ($name.Replace("/", "\"))))
            if (-not $destination.StartsWith($stageRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
                throw "Путь файла выходит за пределы временной папки."
            }
            $parent = Split-Path -Parent $destination
            New-Item -ItemType Directory -Force -Path $parent | Out-Null
            $inputStream = $entry.Open()
            try {
                $outputStream = [System.IO.File]::Open($destination, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
                try { $inputStream.CopyTo($outputStream) } finally { $outputStream.Dispose() }
            } finally { $inputStream.Dispose() }
        }
    } finally {
        $archive.Dispose()
    }

    $stageExe = Join-Path $stage "aureon.exe"
    $stageUi = Join-Path $stage "ui"
    if (-not (Test-Path -LiteralPath $stageExe -PathType Leaf) -or -not (Test-Path -LiteralPath (Join-Path $stageUi "index.html") -PathType Leaf) -or -not (Test-Path -LiteralPath (Join-Path $stage "AUREON-Updater.ps1") -PathType Leaf)) {
        throw "После распаковки пакет не прошёл проверку структуры."
    }
    if ($ValidateOnly) {
        Write-Host "Проверка пакета завершена: SHA-256 и структура ZIP корректны." -ForegroundColor Green
        return
    }

    $dataDirectory = Join-Path $env:LOCALAPPDATA "AUREON"
    $backupRoot = Join-Path $dataDirectory "update-backups"
    New-Item -ItemType Directory -Force -Path $backupRoot | Out-Null
    $backup = Join-Path $backupRoot ("backup-" + (Get-Date -Format "yyyyMMdd-HHmmss") + "-" + [guid]::NewGuid().ToString("N").Substring(0,8))
    New-Item -ItemType Directory -Force -Path $backup | Out-Null

    Stop-InstalledAureon -ExecutablePath $installedExe

    Copy-Item -LiteralPath $installedExe -Destination (Join-Path $backup "aureon.exe") -Force
    $installedUi = Join-Path $InstallDirectory "ui"
    if (Test-Path -LiteralPath $installedUi -PathType Container) {
        Copy-Item -LiteralPath $installedUi -Destination (Join-Path $backup "ui") -Recurse -Force
    }
    $installedUpdater = Join-Path $InstallDirectory "AUREON-Updater.ps1"
    if (Test-Path -LiteralPath $installedUpdater -PathType Leaf) {
        Copy-Item -LiteralPath $installedUpdater -Destination (Join-Path $backup "AUREON-Updater.ps1") -Force
    }
    $dataBackup = Join-Path $backup "data"
    foreach ($file in @("aureon.db", "aureon.db-wal", "aureon.db-shm")) {
        $source = Join-Path $dataDirectory $file
        if (Test-Path -LiteralPath $source -PathType Leaf) {
            New-Item -ItemType Directory -Force -Path $dataBackup | Out-Null
            Copy-Item -LiteralPath $source -Destination (Join-Path $dataBackup $file) -Force
        }
    }

    $updateStarted = $true
    Copy-Item -LiteralPath $stageExe -Destination $installedExe -Force
    if (Test-Path -LiteralPath $installedUi) { Remove-Item -LiteralPath $installedUi -Recurse -Force }
    Copy-Item -LiteralPath $stageUi -Destination $installedUi -Recurse -Force
    Copy-Item -LiteralPath (Join-Path $stage "AUREON-Updater.ps1") -Destination $installedUpdater -Force

    $launchProcess = Start-Process -FilePath $installedExe -WorkingDirectory $InstallDirectory -PassThru
    if (-not $launchProcess.WaitForExit(6000)) {
        Write-Host "AUREON запущен. Резервная копия сохранена: $backup" -ForegroundColor Green
        $updateStarted = $false
    } else {
        throw "Новая версия завершилась сразу после запуска (код $($launchProcess.ExitCode))."
    }

    Get-ChildItem -LiteralPath $backupRoot -Directory |
        Sort-Object LastWriteTime -Descending |
        Select-Object -Skip 3 |
        Remove-Item -Recurse -Force -ErrorAction SilentlyContinue

    Write-Host "Обновление завершено. Предыдущая версия сохранена в: $backup" -ForegroundColor Green
    Write-Host "Резервная копия базы данных AUREON также сохранена, если она существовала."
}
catch {
    Write-Host ("Ошибка обновления: " + $_.Exception.Message) -ForegroundColor Red
    if ($updateStarted -and $backup -and (Test-Path -LiteralPath $backup)) {
        try {
            if ($launchProcess -and -not $launchProcess.HasExited) {
                $launchProcess.CloseMainWindow() | Out-Null
                if (-not $launchProcess.WaitForExit(5000)) {
                    Stop-Process -Id $launchProcess.Id -Force -ErrorAction SilentlyContinue
                }
            }
            Restore-Backup -BackupPath $backup -TargetDirectory $InstallDirectory -DataDirectory (Join-Path $env:LOCALAPPDATA "AUREON")
            Write-Host "Восстановлена предыдущая версия из резервной копии: $backup" -ForegroundColor Yellow
        } catch {
            Write-Error "АВАРИЙНО: автоматическое восстановление не удалось. Резервная копия сохранена в $backup. Причина: $_"
        }
    }
    exit 1
}
finally {
    if ($stage -and (Test-Path -LiteralPath $stage)) {
        Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue
    }
}
