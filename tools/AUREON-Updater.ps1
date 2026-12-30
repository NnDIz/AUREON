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
$script:DownloadRoot = $null
$stage = $null
$backup = $null
$launchProcess = $null
$updateStarted = $false

function Get-LatestReleasePackage {
    $root = Join-Path ([System.IO.Path]::GetTempPath()) ("AUREON-download-" + [guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory -Path $root -Force | Out-Null
    $script:DownloadRoot = $root

    $headers = @{ Accept = "application/vnd.github+json"; "X-GitHub-Api-Version" = "2022-11-28" }
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/NnDIz/AUREON/releases/latest" -Headers $headers -Method Get
    if (-not $release -or -not $release.tag_name -or -not $release.assets) {
        throw "GitHub не вернул опубликованный стабильный релиз AUREON."
    }

    $zipAssets = @($release.assets | Where-Object { $_.name -match '^AUREON-windows-x64-.+\.zip$' })
    if ($zipAssets.Count -ne 1) {
        throw "В последнем стабильном релизе не найден единственный ZIP-пакет AUREON для Windows x64."
    }
    $zipAsset = $zipAssets[0]
    $checksumName = $zipAsset.name + ".sha256"
    $checksumAssets = @($release.assets | Where-Object { $_.name -ceq $checksumName })
    if ($checksumAssets.Count -ne 1) {
        throw "В релизе отсутствует контрольная сумма выбранного ZIP-пакета."
    }

    $script:PackagePath = Join-Path $root $zipAsset.name
    $script:ChecksumPath = Join-Path $root $checksumName
    Invoke-WebRequest -Uri $zipAsset.browser_download_url -OutFile $script:PackagePath
    Invoke-WebRequest -Uri $checksumAssets[0].browser_download_url -OutFile $script:ChecksumPath
    $script:InstallDirectory = $PSScriptRoot
    Write-Host ("Загружен релиз " + $release.tag_name + ". Проверяем пакет…") -ForegroundColor Cyan
}

function Select-UpdateFiles {
    Add-Type -AssemblyName System.Windows.Forms
    if ([string]::IsNullOrWhiteSpace($script:PackagePath)) {
        $dialog = New-Object System.Windows.Forms.OpenFileDialog
        $dialog.Title = "Выберите ZIP-пакет AUREON"
        $dialog.Filter = "AUREON package (*.zip)|*.zip"
        if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { throw "Выбор ZIP отменён." }
        $script:PackagePath = $dialog.FileName
    }
    if ([string]::IsNullOrWhiteSpace($script:ChecksumPath)) {
        $candidate = "$($script:PackagePath).sha256"
        if (Test-Path -LiteralPath $candidate -PathType Leaf) {
            $script:ChecksumPath = $candidate
        } else {
            $dialog = New-Object System.Windows.Forms.OpenFileDialog
            $dialog.Title = "Выберите файл SHA-256"
            $dialog.Filter = "SHA-256 (*.sha256;*.txt)|*.sha256;*.txt|All files (*.*)|*.*"
            if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { throw "Выбор SHA-256 отменён." }
            $script:ChecksumPath = $dialog.FileName
        }
    }
    if ([string]::IsNullOrWhiteSpace($script:InstallDirectory)) {
        $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
        $dialog.Description = "Выберите папку установленной копии AUREON"
        $dialog.ShowNewFolderButton = $false
        if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { throw "Выбор папки установки отменён." }
        $script:InstallDirectory = $dialog.SelectedPath
    }
}

function Get-SafeArchiveEntries([System.IO.Compression.ZipArchive]$Archive) {
    $seen = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
    foreach ($entry in $Archive.Entries) {
        $name = $entry.FullName.Replace("\", "/")
        if ([string]::IsNullOrWhiteSpace($name) -or $name.StartsWith("/") -or $name -match "^[A-Za-z]:" -or $name -match "(^|/)\.\.(/|$)") {
            throw "Архив содержит небезопасный путь: $($entry.FullName)"
        }
        $mode = ($entry.ExternalAttributes -shr 16) -band 0xF000
        if ($mode -eq 0xA000) { throw "Символические ссылки в пакете запрещены: $name" }
        if (-not $seen.Add($name)) { throw "Архив содержит повторяющийся путь: $name" }
        if ($name -ne "aureon.exe" -and $name -ne "AUREON-Updater.ps1" -and -not $name.StartsWith("ui/")) {
            if (-not $name.EndsWith("/")) { throw "В архиве обнаружен неожиданный файл: $name" }
        }
        if (-not $name.EndsWith("/")) { $name }
    }
}

function Stop-InstalledAureon([string]$ExecutablePath) {
    $expected = [System.IO.Path]::GetFullPath($ExecutablePath)
    $matching = @()
    foreach ($process in @(Get-Process -Name "aureon" -ErrorAction SilentlyContinue)) {
        try {
            if ($process.Path -and [System.IO.Path]::GetFullPath($process.Path) -ieq $expected) { $matching += $process }
        } catch {}
    }
    foreach ($process in $matching) {
        if ($process.MainWindowHandle -ne 0) { [void]$process.CloseMainWindow() }
    }
    foreach ($process in $matching) {
        if (-not $process.WaitForExit(15000)) {
            $answer = Read-Host "AUREON не закрылся. Принудительно завершить этот процесс? (y/N)"
            if ($answer -notmatch "^(y|yes)$") { throw "Обновление отменено: AUREON остался запущен." }
            Stop-Process -Id $process.Id -Force
            if (-not $process.WaitForExit(10000)) { throw "Не удалось закрыть процесс AUREON." }
        }
    }
}

function Restore-Backup([string]$BackupPath, [string]$TargetDirectory, [string]$DataDirectory) {
    foreach ($name in @("aureon.exe", "ui", "AUREON-Updater.ps1")) {
        $target = Join-Path $TargetDirectory $name
        if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force }
        $source = Join-Path $BackupPath $name
        if (Test-Path -LiteralPath $source) { Copy-Item -LiteralPath $source -Destination $target -Recurse -Force }
    }
    $dataBackup = Join-Path $BackupPath "data"
    if (Test-Path -LiteralPath $dataBackup) {
        New-Item -ItemType Directory -Force -Path $DataDirectory | Out-Null
        foreach ($file in @("aureon.db", "aureon.db-wal", "aureon.db-shm")) {
            $source = Join-Path $dataBackup $file
            $target = Join-Path $DataDirectory $file
            if (Test-Path -LiteralPath $source) { Copy-Item -LiteralPath $source -Destination $target -Force }
            elseif (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Force }
        }
    }
}

try {
    if ($DownloadLatest) {
        if ($ValidateOnly) { throw "-DownloadLatest нельзя совмещать с -ValidateOnly." }
        Get-LatestReleasePackage
    } elseif (-not $ValidateOnly) {
        Select-UpdateFiles
    }

    if ([string]::IsNullOrWhiteSpace($PackagePath) -or [string]::IsNullOrWhiteSpace($ChecksumPath)) {
        throw "Не указаны ZIP-пакет и файл SHA-256."
    }
    $PackagePath = (Resolve-Path -LiteralPath $PackagePath).Path
    $ChecksumPath = (Resolve-Path -LiteralPath $ChecksumPath).Path

    if (-not $ValidateOnly) {
        if ([string]::IsNullOrWhiteSpace($InstallDirectory)) { throw "Не указана папка установки." }
        $InstallDirectory = [System.IO.Path]::GetFullPath($InstallDirectory)
        if (-not (Test-Path -LiteralPath $InstallDirectory -PathType Container)) { throw "Папка установки не найдена: $InstallDirectory" }
        $installedExe = Join-Path $InstallDirectory "aureon.exe"
        if (-not (Test-Path -LiteralPath $installedExe -PathType Leaf)) { throw "В папке установки не найден aureon.exe." }
    }

    $checksumText = (Get-Content -LiteralPath $ChecksumPath -Raw).Trim()
    $match = [regex]::Match($checksumText, '^([A-Fa-f0-9]{64})(?:\s+\*?(.+))?$')
    if (-not $match.Success) { throw "Файл контрольной суммы имеет неверный формат." }
    if ($match.Groups[2].Success -and $match.Groups[2].Value.Trim() -ne [System.IO.Path]::GetFileName($PackagePath)) {
        throw "Имя ZIP не совпадает с именем в файле SHA-256."
    }
    $expectedHash = $match.Groups[1].Value.ToLowerInvariant()
    $actualHash = (Get-FileHash -LiteralPath $PackagePath -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actualHash -ne $expectedHash) { throw "SHA-256 не совпадает. Установка запрещена." }
    Write-Host "SHA-256 подтверждён." -ForegroundColor Green

    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [System.IO.Compression.ZipFile]::OpenRead($PackagePath)
    try {
        $safeFiles = @(Get-SafeArchiveEntries -Archive $archive)
        if ($safeFiles -notcontains "aureon.exe" -or $safeFiles -notcontains "ui/index.html" -or $safeFiles -notcontains "AUREON-Updater.ps1") {
            throw "Пакет неполный: нужны aureon.exe, ui/index.html и AUREON-Updater.ps1."
        }
        $stage = Join-Path ([System.IO.Path]::GetTempPath()) ("AUREON-stage-" + [guid]::NewGuid().ToString("N"))
        New-Item -ItemType Directory -Force -Path $stage | Out-Null
        $stageRoot = [System.IO.Path]::GetFullPath($stage).TrimEnd('\') + '\'
        foreach ($entry in $archive.Entries) {
            $name = $entry.FullName.Replace("\", "/")
            if ($name.EndsWith("/")) { continue }
            $destination = [System.IO.Path]::GetFullPath((Join-Path $stage ($name.Replace("/", "\"))))
            if (-not $destination.StartsWith($stageRoot, [System.StringComparison]::OrdinalIgnoreCase)) { throw "Путь файла выходит за пределы временной папки." }
            New-Item -ItemType Directory -Force -Path (Split-Path -Parent $destination) | Out-Null
            $inputStream = $entry.Open()
            try {
                $outputStream = [System.IO.File]::Open($destination, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
                try { $inputStream.CopyTo($outputStream) } finally { $outputStream.Dispose() }
            } finally { $inputStream.Dispose() }
        }
    } finally { $archive.Dispose() }

    if ($ValidateOnly) {
        Write-Host "Проверка пакета завершена: SHA-256 и структура ZIP корректны." -ForegroundColor Green
        return
    }

    $stageExe = Join-Path $stage "aureon.exe"
    $stageUi = Join-Path $stage "ui"
    $stageUpdater = Join-Path $stage "AUREON-Updater.ps1"
    if (-not (Test-Path -LiteralPath $stageExe -PathType Leaf) -or -not (Test-Path -LiteralPath (Join-Path $stageUi "index.html") -PathType Leaf) -or -not (Test-Path -LiteralPath $stageUpdater -PathType Leaf)) {
        throw "Распакованный пакет не прошёл проверку структуры."
    }

    $dataDirectory = Join-Path $env:LOCALAPPDATA "AUREON"
    $backupRoot = Join-Path $dataDirectory "update-backups"
    New-Item -ItemType Directory -Force -Path $backupRoot | Out-Null
    $backup = Join-Path $backupRoot ("backup-" + (Get-Date -Format "yyyyMMdd-HHmmss") + "-" + [guid]::NewGuid().ToString("N").Substring(0,8))
    New-Item -ItemType Directory -Force -Path $backup | Out-Null

    Stop-InstalledAureon -ExecutablePath $installedExe
    Copy-Item -LiteralPath $installedExe -Destination (Join-Path $backup "aureon.exe") -Force
    $installedUi = Join-Path $InstallDirectory "ui"
    $installedUpdater = Join-Path $InstallDirectory "AUREON-Updater.ps1"
    if (Test-Path -LiteralPath $installedUi) { Copy-Item -LiteralPath $installedUi -Destination (Join-Path $backup "ui") -Recurse -Force }
    if (Test-Path -LiteralPath $installedUpdater) { Copy-Item -LiteralPath $installedUpdater -Destination (Join-Path $backup "AUREON-Updater.ps1") -Force }
    foreach ($file in @("aureon.db", "aureon.db-wal", "aureon.db-shm")) {
        $source = Join-Path $dataDirectory $file
        if (Test-Path -LiteralPath $source -PathType Leaf) {
            $dataBackup = Join-Path $backup "data"
            New-Item -ItemType Directory -Force -Path $dataBackup | Out-Null
            Copy-Item -LiteralPath $source -Destination (Join-Path $dataBackup $file) -Force
        }
    }

    $updateStarted = $true
    Copy-Item -LiteralPath $stageExe -Destination $installedExe -Force
    if (Test-Path -LiteralPath $installedUi) { Remove-Item -LiteralPath $installedUi -Recurse -Force }
    Copy-Item -LiteralPath $stageUi -Destination $installedUi -Recurse -Force
    Copy-Item -LiteralPath $stageUpdater -Destination $installedUpdater -Force

    $launchProcess = Start-Process -FilePath $installedExe -WorkingDirectory $InstallDirectory -PassThru
    if ($launchProcess.WaitForExit(6000)) { throw "Новая версия завершилась сразу после запуска (код $($launchProcess.ExitCode))." }
    $updateStarted = $false
    Get-ChildItem -LiteralPath $backupRoot -Directory | Sort-Object LastWriteTime -Descending | Select-Object -Skip 3 | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "Обновление завершено. Резервная копия сохранена: $backup" -ForegroundColor Green
}
catch {
    Write-Host ("Ошибка обновления: " + $_.Exception.Message) -ForegroundColor Red
    if ($updateStarted -and $backup -and (Test-Path -LiteralPath $backup)) {
        try {
            if ($launchProcess -and -not $launchProcess.HasExited) {
                [void]$launchProcess.CloseMainWindow()
                if (-not $launchProcess.WaitForExit(5000)) { Stop-Process -Id $launchProcess.Id -Force -ErrorAction SilentlyContinue }
            }
            Restore-Backup -BackupPath $backup -TargetDirectory $InstallDirectory -DataDirectory (Join-Path $env:LOCALAPPDATA "AUREON")
            Write-Host "Предыдущая версия восстановлена из резервной копии." -ForegroundColor Yellow
        } catch {
            Write-Error "АВАРИЙНО: восстановление не удалось. Резервная копия сохранена в $backup. Причина: $_"
        }
    }
    exit 1
}
finally {
    if ($stage -and (Test-Path -LiteralPath $stage)) { Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue }
    if ($script:DownloadRoot -and (Test-Path -LiteralPath $script:DownloadRoot)) { Remove-Item -LiteralPath $script:DownloadRoot -Recurse -Force -ErrorAction SilentlyContinue }
}
