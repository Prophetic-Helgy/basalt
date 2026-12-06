@echo off
setlocal EnableDelayedExpansion
title Basalt Qwen4
cd /d "%~dp0"

set "ROOT=%~dp0"
set "CONFIG=%ROOT%basalt_config.json"

rem The engine can be built into bin\, build\bin\ or src\bin\ depending on
rem how CMake was run. Use whichever exists.
set "BASALT="
for %%P in (
  "%ROOT%bin\basalt.exe"
  "%ROOT%build\bin\basalt.exe"
  "%ROOT%src\bin\basalt.exe"
  "%ROOT%src\build\bin\basalt.exe"
) do if not defined BASALT if exist "%%~P" set "BASALT=%%~P"
if not defined BASALT goto :nobuild
if not exist "%CONFIG%" goto :noconfig

rem CUDA 13 runtime DLLs live in bin\x64, the tools in bin.
if defined CUDA_PATH if exist "%CUDA_PATH%\bin\x64" set "CUDA_ROOT=%CUDA_PATH%"
if not defined CUDA_ROOT for /d %%D in ("%ProgramFiles%\NVIDIA GPU Computing Toolkit\CUDA\v13*") do set "CUDA_ROOT=%%~fD"
if not defined CUDA_ROOT for /d %%D in ("C:\Program Files (x86)\NVIDIA GPU Computing Toolkit\CUDA\v13*") do set "CUDA_ROOT=%%~fD"
if not defined CUDA_ROOT goto :nocuda
set "PATH=%CUDA_ROOT%\bin\x64;%CUDA_ROOT%\bin;%PATH%"

rem The Python server needs the venv's Windows interpreter; .venv/bin/python
rem is a Linux path and does not exist on Windows.
set "PYTHON="
for %%P in (
  "%ROOT%.venv\Scripts\python.exe"
  "%ROOT%src\.venv\Scripts\python.exe"
) do if not defined PYTHON if exist "%%~P" set "PYTHON=%%~P"
if not defined PYTHON goto :novenv

"%BASALT%" serve --config "%CONFIG%" --python "%PYTHON%"
goto :eof

:nobuild
echo Basalt is not built. Run build-basalt.bat first, or build with CMake.
exit /b 1

:noconfig
echo basalt_config.json is missing next to start-basalt.bat.
exit /b 1

:nocuda
echo CUDA 13 toolkit not found. Install CUDA 13 or set CUDA_PATH.
exit /b 1

:novenv
echo The Python venv is missing. Create it and install requirements.txt first.
exit /b 1
