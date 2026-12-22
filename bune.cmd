@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scan\bune.ps1"
if errorlevel 1 pause
