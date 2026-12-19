@echo off
title Sahyadri Polytechnic - Smart Attendance System (Master Launcher)
echo ===================================================
echo SAHYADRI POLYTECHNIC, SAWARDE
echo Starting Smart Attendance Full-Stack System
echo ===================================================
echo 1. Starting FastAPI Backend (Port 8000)...
start "Sahyadri Attendance Backend" cmd /k "run_backend.bat"
timeout /t 2 >nul

echo 2. Starting React Vite Frontend (Port 5173)...
start "Sahyadri Attendance Frontend" cmd /k "run_frontend.bat"
timeout /t 2 >nul

echo ===================================================
echo System is launching!
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:5173
echo ===================================================
