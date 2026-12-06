@echo off
setlocal EnableDelayedExpansion
title Build Basalt
cd /d "%~dp0"
set "ROOT=%~dp0"

rem MSVC x64 environment: find Visual Studio 2022 through vswhere, with the
rem usual BuildTools/Community paths as a fallback.
set "VCVARS="
set "VSWHERE=%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe"
if exist "!VSWHERE!" for /f "usebackq tokens=*" %%i in (`"!VSWHERE!" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath`) do (
  if exist "%%i\VC\Auxiliary\Build\vcvars64.bat" set "VCVARS=%%i\VC\Auxiliary\Build\vcvars64.bat"
)
if not defined VCVARS if exist "%ProgramFiles(x86)%\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat" set "VCVARS=%ProgramFiles(x86)%\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat"
if not defined VCVARS if exist "%ProgramFiles%\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat" set "VCVARS=%ProgramFiles%\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat"
if not defined VCVARS goto :novs

call "%VCVARS%"
if errorlevel 1 goto :err

rem CUDA 13: take the newest v13* toolkit installed, or CUDA_PATH.
if defined CUDA_PATH if exist "%CUDA_PATH%\bin\nvcc.exe" set "CUDA_ROOT=%CUDA_PATH%"
if not defined CUDA_ROOT for /d %%D in ("%ProgramFiles%\NVIDIA GPU Computing Toolkit\CUDA\v13*") do set "CUDA_ROOT=%%~fD"
if not defined CUDA_ROOT for /d %%D in ("C:\Program Files (x86)\NVIDIA GPU Computing Toolkit\CUDA\v13*") do set "CUDA_ROOT=%%~fD"
if not defined CUDA_ROOT (
  echo CUDA 13 toolkit not found. Install CUDA 13 or set CUDA_PATH.
  goto :err
)
set "PATH=%CUDA_ROOT%\bin;%PATH%"

rem BASALT_MODELS is required by CMake. qwen4exp builds the Qwen4 model this
rem fork was made for; use all or another id list if you need more models.
if not defined BASALT_MODELS set "BASALT_MODELS=qwen4exp"

cmake -S "%ROOT%." -B "%ROOT%build" -G Ninja -DCMAKE_BUILD_TYPE=Release -DBASALT_MODELS=%BASALT_MODELS% -DCMAKE_CUDA_COMPILER="%CUDA_ROOT%\bin\nvcc.exe"
if errorlevel 1 goto :err
cmake --build "%ROOT%build" -j
if errorlevel 1 goto :err

echo.
echo Build OK: %ROOT%bin\basalt.exe
goto :eof

:novs
echo Visual Studio 2022 with the C++ x64 tools was not found.
exit /b 1

:err
echo.
echo BUILD FAILED
exit /b 1
