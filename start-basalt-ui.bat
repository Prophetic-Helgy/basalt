@echo off
setlocal
title Basalt Qwen4
cd /d "%~dp0"
set "ROOT=%~dp0"

rem Browser fallback for machines without WebView2: start the server minimized
rem (if it is not up yet) and open the dashboard in a standalone Chrome/Edge
rem app window. The native client is BasaltClient.exe in client\.

curl.exe -sf --max-time 2 -o nul http://127.0.0.1:8080/ >nul 2>&1
if not errorlevel 1 goto :openui

echo Starting the Basalt server (minimized)...
start "Basalt Qwen4" /min "%ROOT%start-basalt.bat"

rem The web UI is up while the model loads, so an answering page means ready.
set /a tries=0
:wait
curl.exe -sf --max-time 2 -o nul http://127.0.0.1:8080/ >nul 2>&1
if not errorlevel 1 goto :openui
set /a tries+=1
if %tries% geq 600 goto :timeout
timeout /t 1 /nobreak >nul
goto :wait

:timeout
echo The Basalt UI did not come up within 10 minutes.
echo Check the minimized "Basalt Qwen4" server window for errors.
exit /b 1

:openui
set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%BROWSER%" set "BROWSER=C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
if not exist "%BROWSER%" set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%BROWSER%" set "BROWSER=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%BROWSER%" goto :fallback

start "" "%BROWSER%" --app="http://127.0.0.1:8080/" --window-size=1440,900
exit /b 0

:fallback
start "" "http://127.0.0.1:8080/"
exit /b 0
