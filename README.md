# AI & Data Science Powered Smart Attendance System

### Sahyadri Polytechnic, Sawarde
**Department of Data Science & Computer Engineering**  
*Academic Capstone Project & Real-Time Biometric Attendance Software*

---

## 🌟 Overview

This is a complete, real-time **Face Recognition Attendance System** developed for **Sahyadri Polytechnic, Sawarde**.

The system completely eliminates traditional paper registers and RFID card sharing by automating student identification through **OpenCV Neural Face Recognition (YuNet + SFace)** and persisting live timestamped records in a self-contained local **SQLite database** (`attendance.db`).

### 🔑 Key Highlights:
- **Zero Database Server Configuration**: Uses local **SQLite** (`attendance.db`). No MySQL Server, no MySQL Workbench, and no database setup required.
- **Deep Feature Recognition**: Uses OpenCV's **YuNet** neural detector and **SFace** 128-dimensional embedding model for high accuracy under varied classroom lighting.
- **Duplicate Attendance Prevention**: Automatically prevents duplicate records for the same student on the same calendar day.
- **Live System Console**: Real-time HUD displaying camera status, database connection, AI inference latency, and recognition verification notices.
- **Student Management & Reports**: Instant search, date-based filtering, CSV export, and timestamped SQLite database backups.

---

## 🛠️ System Architecture

```
[ React + TypeScript Frontend ] (Port 5173)
           │
      HTTP REST API (JSON / Base64 frames)
           ▼
[ FastAPI Backend (Python) ] (Port 8000)
     ├── OpenCV Face Detection (YuNet ONNX)
     ├── OpenCV Deep Embeddings (SFace ONNX)
     └── SQLAlchemy ORM
           ▼
[ SQLite Local Database (`attendance.db`) ]
     ├── `students` table (id, roll_number, name, department, face_data_path, created_at)
     └── `attendance` table (id, student_id, date, time, status, created_at)
```

---

## 📋 System Requirements

### Hardware:
- **OS**: Windows 10 / Windows 11 (or Linux / macOS)
- **Processor**: Intel Core i3 / i5 / AMD Ryzen equivalent
- **RAM**: 4 GB minimum (8 GB recommended)
- **Camera**: Built-in or USB HD Webcam (720p / 1080p)

### Software Prerequisites:
- **Python**: 3.8 to 3.14
- **Node.js**: v18 or higher (v20+ recommended)
- **Web Browser**: Chrome, Edge, Brave, or Firefox with webcam permissions enabled

> **Note**: No MySQL, no Apache, and no external database software is needed. SQLite runs out of the box.

---

## 🚀 Quick Start Guide

### Step 1: Clone or Open the Project
Open the project directory in your terminal or VS Code / Antigravity.

### Step 2: Start the Python FastAPI Backend
```bash
# 1. Navigate to the backend directory
cd backend

# 2. (Optional) Create and activate a virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Start the backend server
python -m uvicorn main:app --reload --port 8000
```
> The backend server will automatically initialize `attendance.db` and run at `http://127.0.0.1:8000`.  
> Interactive API Swagger Documentation is available at `http://127.0.0.1:8000/docs`.

### Step 3: Start the React Frontend
In a new terminal window:
```bash
# 1. From the project root, install frontend packages
npm install

# 2. Start the Vite development server
npm run dev
```
> The frontend application will launch at `http://localhost:5173`.

---

## ⚡ 1-Click Windows Launchers

For easy viva and demonstration on any Windows laptop:
- Double-click **`start_all.bat`** to start both the backend API and frontend website automatically.
- Or double-click **`run_backend.bat`** for backend, and **`run_frontend.bat`** for frontend.

---

## 📖 Operational Workflow

1. **User Interface**: Open `http://localhost:5173/` to view the master dashboard.
2. **Database Connection**: Observe the `● SQLite Connected` status indicator at the top right.
3. **Facial Data Collection (Register Student)**:
   - Click **"Register Student"** or **"+ Add New Student"**.
   - Enter Student Name, Roll Number/PRN, and select Department.
   - Click **"Capture 4 Face Samples"** from the live webcam preview.
   - Click **"Save Student to SQLite"**. Embeddings are extracted and saved.
4. **Application Interface**: Switch to the **Live Attendance Mode** tab.
5. **Start System**:
   - Click the prominent **"START SYSTEM"** button.
   - Webcam feed begins streaming frames to the OpenCV face engine.
6. **Face Recognition**:
   - When a student looks at the camera, a green reticle locks onto their face.
   - Their Name, Roll Number, and Match Confidence (%) appear in real time.
7. **Attendance Marked in Database**:
   - Attendance is automatically inserted into SQLite `attendance` table.
   - Duplicate scans for the same day are automatically blocked with a notification.
8. **View Records & Reports**:
   - Switch to **"Attendance Records"** tab to search by name/roll, filter by date, or click **"Export CSV"**.
   - Click **"Backup SQLite"** to save a timestamped copy of `attendance.db`.
9. **End System**: Click **"STOP SYSTEM"** to release the camera and conclude the session.

---

## 📡 REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Comprehensive system health, model status, and database stats |
| `GET` | `/api/database-status` | SQLite database file size, path, and record counts |
| `GET` | `/api/students` | List all registered students in SQLite |
| `POST` | `/api/students/register` | Register new student and extract face embeddings |
| `DELETE` | `/api/students/{id}` | Delete student and associated facial features |
| `POST` | `/api/recognize` | Analyze camera frame (Base64) with YuNet & SFace |
| `POST` | `/api/attendance/mark` | Insert verified attendance record (prevents duplicates) |
| `GET` | `/api/attendance` | Query attendance history with date & search filters |
| `GET` | `/api/attendance/today` | Fetch today's attendance summary and present count |
| `GET` | `/api/backup` | Download timestamped copy of `attendance.db` |

---

## 🔒 Privacy & Local Security
- All facial vectors (128-dimensional floating point embeddings) and database records are stored **100% locally** on the host machine in `backend/data/faces/` and `backend/attendance.db`.
- No image or biometric data is uploaded to external clouds or third parties.

---

## 🎓 Academic Attribution
- **Institution**: Sahyadri Polytechnic, Sawarde (Est. 1984)
- **Presentation**: Academic Capstone Project Presentation
- **Academic Year**: 2025–2026
