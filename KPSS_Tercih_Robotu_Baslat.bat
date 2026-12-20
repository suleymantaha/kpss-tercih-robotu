@echo off
chcp 65001 >nul
title KPSS-2026/2 Akilli Tercih Robotu
cd /d "%~dp0"

echo KPSS-2026/2 Akilli Tercih Robotu baslatiliyor...
start "" /b cmd /c "npx vite preview --port 4173 --host 127.0.0.1"
timeout /t 2 /nobreak >nul

where msedge >nul 2>nul
if %errorlevel%==0 (
    start "" msedge --app=http://127.0.0.1:4173
) else (
    start "" "http://127.0.0.1:4173"
)
