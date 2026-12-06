$ErrorActionPreference = 'Stop'
$target = Join-Path $PSScriptRoot 'BasaltClient.exe'
if (-not (Test-Path $target)) { throw "Build the client first: $target" }
$icon = $target + ',0'
$desc = 'Basalt Qwen4: native window, server and model (stops on close)'
$name = 'Basalt Qwen4.lnk'

function New-Lnk([string]$path) {
    $ws = New-Object -ComObject WScript.Shell
    $s = $ws.CreateShortcut($path)
    $s.TargetPath = $target
    $s.WorkingDirectory = $PSScriptRoot
    $s.IconLocation = $icon
    $s.Description = $desc
    $s.WindowStyle = 1
    $s.Save()
}

$desktop = [Environment]::GetFolderPath('Desktop')
$progs = [Environment]::GetFolderPath('Programs')
$desktopLnk = Join-Path $desktop $name
$startLnk = Join-Path $progs $name

New-Lnk $desktopLnk
New-Lnk $startLnk
Write-Output "desktop:    $desktopLnk"
Write-Output "start menu: $startLnk"
Write-Output ''
Write-Output 'Taskbar: Windows 10 ignores scripted pinning. Pin it once by hand:'
Write-Output 'Start menu -> right-click "Basalt Qwen4" -> "Pin to taskbar".'
