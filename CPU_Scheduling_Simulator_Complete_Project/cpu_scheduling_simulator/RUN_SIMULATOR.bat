@echo off
setlocal
cd /d "%~dp0"
echo Starting the CPU Scheduling Simulator in your browser...
start "CPU Simulator Local Server" powershell -NoExit -Command "Set-Location -LiteralPath '%~dp0'; py -m http.server 8000"
timeout /t 2 /nobreak >nul
start "" "http://localhost:8000/index.html"
echo.
echo Keep the PowerShell server window open while using the simulator.
echo Close that PowerShell window when you have finished.
endlocal
