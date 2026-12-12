@echo off
rem Double-click to open Fantasy HQ in your browser.
rem Rebuilds the web app first whenever web\src, web\public or the package files are newer than the last build.
cd /d "%~dp0"
".venv\Scripts\python.exe" -m fbb build || goto :error
".venv\Scripts\python.exe" -m fbb serve
goto :eof

:error
echo Build failed. Make sure Node.js 20+ is installed.
pause
