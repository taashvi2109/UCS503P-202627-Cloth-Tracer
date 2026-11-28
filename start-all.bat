
@echo off
title ClothTracer - Start All Services

echo ==================================
echo       CLOTH TRACER STARTUP
echo ==================================

:: NODE BACKEND - PORT 5000
netstat -ano | findstr ":5000" | findstr "LISTENING" >nul
if errorlevel 1 (
    echo Starting Node Backend...
    start "Node Backend" cmd /k "cd /d %~dp0laundry-backend && node server.js"
) else (
    echo Node Backend is already running.
)

:: AI MATCHING - PORT 8000
netstat -ano | findstr ":8000" | findstr "LISTENING" >nul
if errorlevel 1 (
    echo Starting AI Matching...
    start "AI Matching" cmd /k "cd /d %~dp0frontend\ai-matching && %~dp0.venv\Scripts\python.exe -m uvicorn match_clothes:app --host 0.0.0.0 --port 8000"
) else (
    echo AI Matching is already running.
)

:: FRONTEND - PORT 5173
netstat -ano | findstr ":5173" | findstr "LISTENING" >nul
if errorlevel 1 (
    echo Starting Frontend...
    start "Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
) else (
    echo Frontend is already running.
)

echo.
echo Startup check completed!
pause
