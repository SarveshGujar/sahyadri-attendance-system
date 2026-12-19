@echo off
title Sahyadri Polytechnic - Backend Server (FastAPI + SQLite)
cd /d "%~dp0\backend"
echo ===================================================
echo SAHYADRI POLYTECHNIC, SAWARDE
echo Starting Smart Attendance Backend (FastAPI + SQLite)
echo ===================================================
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
pause
