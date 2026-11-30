@echo off
setlocal
cd /d "%~dp0"
title KeyPulse Local Bridge (Read-Only Windows Raw Input)
python bridge\keypulse_bridge.py %*
if errorlevel 1 (
    echo.
    echo KeyPulse Bridge stopped with an error. Make sure Python is installed and on PATH.
    pause
)
