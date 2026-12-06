@echo off
setlocal EnableDelayedExpansion
title Build Basalt Client
cd /d "%~dp0"

rem The client is a small WinForms app compiled with the Roslyn compiler that
rem ships with Visual Studio 2022 Build Tools. No .NET SDK is required.
set "CSC="
for %%D in (
  "%ProgramFiles(x86)%\Microsoft Visual Studio\2022\BuildTools\MSBuild\Current\Bin\Roslyn\csc.exe"
  "%ProgramFiles%\Microsoft Visual Studio\2022\BuildTools\MSBuild\Current\Bin\Roslyn\csc.exe"
  "%ProgramFiles(x86)%\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\Roslyn\csc.exe"
  "%ProgramFiles%\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\Roslyn\csc.exe"
  "%ProgramFiles(x86)%\Microsoft Visual Studio\2022\Professional\MSBuild\Current\Bin\Roslyn\csc.exe"
  "%ProgramFiles%\Microsoft Visual Studio\2022\Enterprise\MSBuild\Current\Bin\Roslyn\csc.exe"
) do if not defined CSC if exist "%%~D" set "CSC=%%~D"

if not defined CSC (
  set "VSWHERE=%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe"
  if exist "!VSWHERE!" for /f "usebackq tokens=*" %%i in (`"!VSWHERE!" -latest -products * -requires Microsoft.VisualStudio.Component.Roslyn.Compiler -property installationPath`) do (
    if exist "%%i\MSBuild\Current\Bin\Roslyn\csc.exe" set "CSC=%%i\MSBuild\Current\Bin\Roslyn\csc.exe"
  )
)
if not defined CSC goto :nocsc

set "SDK=%~dp0_build\nuget\pkg"
if not exist "%SDK%\lib\net462\Microsoft.Web.WebView2.Core.dll" (
  echo WebView2 SDK not found, downloading it...
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0get-webview2.ps1"
  if errorlevel 1 goto :nosdk
)
if not exist "%SDK%\lib\net462\Microsoft.Web.WebView2.Core.dll" goto :nosdk
if not exist "%SDK%\lib\net462\Microsoft.Web.WebView2.WinForms.dll" goto :nosdk
if not exist "%SDK%\build\native\x64\WebView2Loader.dll" goto :nosdk
if not exist "%~dp0basalt.ico" goto :noicon
if not exist "%~dp0src\BasaltClient.cs" goto :nosrc

echo Compiling BasaltClient.exe ...
"%CSC%" /nologo /target:winexe /platform:x64 /optimize+ /langversion:latest ^
 /win32icon:"%~dp0basalt.ico" ^
 /out:"%~dp0BasaltClient.exe" ^
 /r:System.dll /r:System.Core.dll /r:System.Windows.Forms.dll /r:System.Drawing.dll ^
 /r:"%SDK%\lib\net462\Microsoft.Web.WebView2.Core.dll" ^
 /r:"%SDK%\lib\net462\Microsoft.Web.WebView2.WinForms.dll" ^
 "%~dp0src\BasaltClient.cs"
if errorlevel 1 goto :buildfail

copy /Y "%SDK%\lib\net462\Microsoft.Web.WebView2.Core.dll" "%~dp0" >nul
copy /Y "%SDK%\lib\net462\Microsoft.Web.WebView2.WinForms.dll" "%~dp0" >nul
copy /Y "%SDK%\build\native\x64\WebView2Loader.dll" "%~dp0" >nul

echo.
echo OK: %~dp0BasaltClient.exe
exit /b 0

:nocsc
echo csc.exe not found. Install Visual Studio 2022 Build Tools with the .NET desktop workload.
exit /b 1

:nosdk
echo The WebView2 SDK could not be downloaded or is incomplete under %~dp0_build\nuget\pkg.
exit /b 1

:noicon
echo %~dp0basalt.ico is missing.
exit /b 1

:nosrc
echo %~dp0src\BasaltClient.cs is missing.
exit /b 1

:buildfail
echo.
echo Build failed.
exit /b 1
