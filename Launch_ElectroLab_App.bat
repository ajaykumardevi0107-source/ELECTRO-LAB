@echo off
setlocal
set "PORT=8766"
set "URL=http://localhost:%PORT%/index.html"

netstat -ano | findstr ":%PORT% " | findstr "LISTENING" >nul
if errorlevel 1 (
  start "ElectroLab Server" /MIN powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port %PORT%
  timeout /t 2 /nobreak >nul
)

set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
set "CHROME86=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"

if exist "%CHROME%" (
  start "" "%CHROME%" "--app=%URL%" "--window-size=1360,920"
  exit /b 0
)
if exist "%CHROME86%" (
  start "" "%CHROME86%" "--app=%URL%" "--window-size=1360,920"
  exit /b 0
)
if exist "%EDGE%" (
  start "" "%EDGE%" "--app=%URL%" "--window-size=1360,920"
  exit /b 0
)
start "" "%URL%"
