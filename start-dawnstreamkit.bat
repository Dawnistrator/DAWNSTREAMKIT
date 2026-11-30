@echo off
setlocal
cd /d "%~dp0"
title DAWNSTREAMKIT Local Bridge (Read-Only Windows Raw Input)
python bridge\dawnstreamkit_bridge.py %*
if errorlevel 1 (
    echo.
    echo DAWNSTREAMKIT Bridge stopped with an error. Make sure Python is installed and on PATH.
    pause
)
