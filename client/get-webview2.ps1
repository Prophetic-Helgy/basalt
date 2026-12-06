param(
    [string]$Version = '1.0.4370.26'
)

$ErrorActionPreference = 'Stop'
$dest = Join-Path $PSScriptRoot '_build\nuget'
$pkg = Join-Path $dest 'pkg'
$core = Join-Path $pkg 'lib\net462\Microsoft.Web.WebView2.Core.dll'

if (Test-Path $core) {
    Write-Output "WebView2 SDK already present: $pkg"
    exit 0
}

New-Item -ItemType Directory -Force -Path $dest | Out-Null
$zip = Join-Path $dest 'webview2.zip'
$url = "https://www.nuget.org/api/v2/package/Microsoft.Web.WebView2/$Version"

Write-Output "Downloading Microsoft.Web.WebView2 $Version..."
Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing
if (Test-Path $pkg) { Remove-Item -Recurse -Force $pkg }
Expand-Archive -Path $zip -DestinationPath $pkg -Force
Remove-Item -Force $zip

if (-not (Test-Path $core)) {
    Write-Error "The package did not contain $core"
}
Write-Output "WebView2 SDK ready: $pkg"
