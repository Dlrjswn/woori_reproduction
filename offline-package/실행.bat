@echo off
rem Double-click: starts a local PowerShell web server and opens the browser (no Node, no internet).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
pause
