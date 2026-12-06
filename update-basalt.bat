@echo off
setlocal
title Update Basalt
cd /d "%~dp0"
set "ROOT=%~dp0"

echo === git pull ===
git -C "%ROOT%." pull --rebase --autostash
if errorlevel 1 goto :pullfail
echo.
echo === rebuild ===
call "%ROOT%build-basalt.bat"
if errorlevel 1 goto :buildfail
echo.
echo Done. Restart the engine with start-basalt.bat or BasaltClient.exe.
exit /b 0

:pullfail
echo.
echo git pull failed. Fix the conflict (often compiler.hpp) by hand, then run this again.
exit /b 1

:buildfail
echo.
echo Rebuild failed.
exit /b 1
