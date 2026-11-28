@echo off
title LUXURA UNIFORMS AND EMBROIDERY - Local Server
echo Starting LUXURA Bilingual Website & Admin Server on http://localhost:8080 ...
powershell -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8080 -OpenBrowser
pause
