import os
import shutil
from datetime import datetime
from typing import Optional, List
from fastapi import FastAPI, Depends, HTTPException, Query, status, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from sqlalchemy.exc import IntegrityError

from database import get_db, init_db, get_db_status, DB_PATH, IS_POSTGRES, DATABASE_TYPE
from models import Student, Attendance, EmailLog
from schemas import (
    StudentRegisterRequest,
    StudentUpdateRequest,
    StudentFaceUpdateRequest,
    StudentResponse,
    AttendanceMarkRequest,
    AttendanceResponse,
    RecognizeFrameRequest,
    RecognizeFrameResponse,
    DatabaseStatusResponse,
    SystemHealthResponse,
    DashboardStatisticsResponse,
    DepartmentCount,
    YearCount,
    DepartmentYearAttendanceCount,
    TestEmailRequest,
    TestEmailResponse,
    EmailLogResponse,
    EmailConfigResponse,
    EmailRetryResponse,
    AttendanceNotificationSummaryItem,
    EmailSummaryResponse
)
from face_engine import face_engine
from email_service import (
    get_email_system_status,
    print_startup_diagnostics,
    send_attendance_notification_flow,
    send_test_email_flow,
    retry_email_log_flow
)

# Official departments applicable to Sahyadri Polytechnic, Sawarde
OFFICIAL_DEPARTMENTS = [
    "Computer Engineering",
    "Data Science & Artificial Intelligence",
    "Information Technology",
    "Mechanical Engineering",
    "Civil Engineering",
    "Electrical Engineering",
    "Electronics & Telecommunication Engineering"
]

# Initialize FastAPI application
app = FastAPI(
    title="Sahyadri Polytechnic - Smart Attendance System API",
    description="Real working face-recognition attendance backend powered by Neon PostgreSQL / SQLite, OpenCV YuNet/SFace, and Gmail SMTP / API (OAuth2)",
    version="2.4.0"
)

# Configure CORS for local development and GitHub Pages frontend
DEFAULT_ALLOWED_ORIGINS = [
    "https://sarveshgujar.github.io",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]


def _get_allowed_origins() -> List[str]:
    raw_origins = os.getenv("ALLOWED_ORIGINS", "").strip()
    if not raw_origins:
        return DEFAULT_ALLOWED_ORIGINS
    parsed = [origin.strip().rstrip("/") for origin in raw_origins.split(",") if origin.strip()]
    return parsed or DEFAULT_ALLOWED_ORIGINS


app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# On Startup: Auto-initialize active database (Neon PostgreSQL or local SQLite) & print safe diagnostics
@app.on_event("startup")
def startup_event():
    init_db()
    print_startup_diagnostics()
    print(f"[Server] Sahyadri Polytechnic Smart Attendance API is running with {DATABASE_TYPE} & OpenCV YuNet/SFace.")

@app.get("/")
def root():
    email_status = get_email_system_status()
    return {
        "institution": "SAHYADRI POLYTECHNIC, SAWARDE",
        "system": "AI & Data Science Powered Smart Attendance System",
        "database": DATABASE_TYPE if IS_POSTGRES else "SQLite 3 (Local)",
        "email_provider": email_status["active_provider"],
        "email_configured": email_status["email_configured"],
        "api_docs": "/docs",
        "status": "Online"
    }

@app.get("/api/departments")
def get_departments():
    """Returns official departments list."""
    return {
        "departments": OFFICIAL_DEPARTMENTS,
        "years": ["1st Year", "2nd Year", "3rd Year"]
    }

@app.get("/api/health", response_model=SystemHealthResponse)
def get_health(db: Session = Depends(get_db)):
    db_stat = get_db_status()
    return {
        "backend": "running",
        "database": db_stat,
        "face_engine": {
            "initialized": face_engine.initialized,
            "detector": "OpenCV YuNet (ONNX)",
            "recognizer": "OpenCV SFace (ONNX Deep Embeddings)",
            "models_loaded": face_engine.initialized,
            "error": face_engine.init_error
        },
        "total_registered_faces": len(face_engine.registered_embeddings),
        "email_system": get_email_system_status(),
    }

@app.get("/api/database-status", response_model=DatabaseStatusResponse)
def api_database_status():
    """Returns actual SQLite database file status, table counts, and size."""
    return get_db_status()

# ----------------- Frame Verification & Preview Endpoint -----------------

@app.post("/api/verify-frame")
def verify_frame(payload: RecognizeFrameRequest):
    """
    Validates a captured frame in real time and returns bounding box + face crop preview.
    Used by the registration modal to give instant visual feedback before submission.
    """
    try:
        img_bgr = face_engine.decode_base64_image(payload.image)
        verification = face_engine.verify_single_frame(img_bgr)
        return verification
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Image verification error: {str(e)}")

# ----------------- Student Management Endpoints -----------------

@app.get("/api/students", response_model=List[StudentResponse])
def list_students(
    department: Optional[str] = Query(None, description="Filter by department"),
    year: Optional[str] = Query(None, description="Filter by year (1st Year / 2nd Year / 3rd Year)"),
    search: Optional[str] = Query(None, description="Search by name, roll, or email"),
    db: Session = Depends(get_db)
):
    """Retrieves filtered registered students from SQLite."""
    query = db.query(Student)

    if department and department.strip():
        query = query.filter(Student.department == department.strip())

    if year and year.strip():
        query = query.filter(Student.year == year.strip())

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            (Student.name.ilike(term)) |
            (Student.roll_number.ilike(term)) |
            (Student.student_email.ilike(term)) |
            (Student.parent_email.ilike(term))
        )

    students = query.order_by(Student.id.asc()).all()
    return [s.to_dict() for s in students]

@app.get("/api/students/{student_id}", response_model=StudentResponse)
def get_student(student_id: int, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student with ID {student_id} not found.")
    return student.to_dict()

@app.post("/api/students/register", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def register_student(payload: StudentRegisterRequest, db: Session = Depends(get_db)):
    """
    Registers a new student:
    1. Validates roll number uniqueness in SQLite.
    2. Validates academic department, year ('1st Year', '2nd Year', or '3rd Year'), and emails.
    3. Extracts and saves facial embeddings using OpenCV YuNet + SFace.
    4. Persists the student record in SQLite `students` table.
    """
    # Check if roll number already exists
    existing = db.query(Student).filter(Student.roll_number == payload.roll_number.strip()).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Student with Roll Number '{payload.roll_number}' is already registered (ID: {existing.id}, Name: {existing.name})."
        )

    # Create student record first
    new_student = Student(
        roll_number=payload.roll_number.strip(),
        name=payload.name.strip(),
        department=payload.department.strip(),
        year=payload.year.strip(),
        student_email=payload.student_email.strip(),
        parent_email=payload.parent_email.strip(),
        created_at=datetime.now()
    )
    db.add(new_student)
    db.commit()
    db.refresh(new_student)

    # Process and save face embeddings
    try:
        saved_path = face_engine.save_student_features(new_student.id, payload.face_images)
        new_student.face_data_path = saved_path
        db.commit()
        db.refresh(new_student)
    except Exception as e:
        # Rollback student record if face feature extraction fails
        db.delete(new_student)
        db.commit()
        raise HTTPException(status_code=400, detail=f"Face extraction failed: {str(e)}")

    return new_student.to_dict()

@app.put("/api/students/{student_id}", response_model=StudentResponse)
def update_student(student_id: int, payload: StudentUpdateRequest, db: Session = Depends(get_db)):
    """
    Updates student academic and contact information (Name, Roll, Department, Year, Emails)
    WITHOUT requiring face recapture.
    """
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student with ID {student_id} not found.")

    # Check roll number uniqueness if changed
    if payload.roll_number.strip() != student.roll_number:
        existing = db.query(Student).filter(
            Student.roll_number == payload.roll_number.strip(),
            Student.id != student_id
        ).first()
        if existing:
            raise HTTPException(
                status_code=400,
                detail=f"Roll Number '{payload.roll_number}' is already in use by student {existing.name} (ID: {existing.id})."
            )

    student.name = payload.name.strip()
    student.roll_number = payload.roll_number.strip()
    student.department = payload.department.strip()
    student.year = payload.year.strip()
    student.student_email = payload.student_email.strip()
    student.parent_email = payload.parent_email.strip()

    db.commit()
    db.refresh(student)
    return student.to_dict()

@app.post("/api/students/{student_id}/face")
def update_student_face(student_id: int, payload: StudentFaceUpdateRequest, db: Session = Depends(get_db)):
    """Re-registers / updates facial embeddings for an existing student."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student with ID {student_id} not found.")

    try:
        saved_path = face_engine.save_student_features(student.id, payload.face_images)
        student.face_data_path = saved_path
        db.commit()
        db.refresh(student)
        return {
            "success": True,
            "message": f"Face embeddings updated successfully for {student.name} ({student.roll_number}).",
            "student": student.to_dict()
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Face update failed: {str(e)}")

@app.delete("/api/students/{student_id}")
def delete_student(student_id: int, db: Session = Depends(get_db)):
    """
    Deletes a student profile from SQLite and cleans up local facial embeddings.
    Preserves historical attendance records.
    """
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student with ID {student_id} not found.")

    student_name = student.name
    
    # Snapshot attendance records before student deletion to preserve historical data
    attendances = db.query(Attendance).filter(Attendance.student_id == student_id).all()
    for att in attendances:
        att.student_name = student.name
        att.roll_number = student.roll_number
        att.department = student.department
        att.year = student.year
        att.student_id = None # Decouple so records are preserved

    # Delete face feature file
    face_engine.delete_student_features(student_id)

    # Delete student record
    db.delete(student)
    db.commit()

    return {
        "success": True,
        "message": f"Student '{student_name}' (ID: {student_id}) deleted successfully. Historical attendance preserved."
    }

# ----------------- Live Recognition Endpoint -----------------

@app.post("/api/recognize", response_model=RecognizeFrameResponse)
def recognize_camera_frame(payload: RecognizeFrameRequest, db: Session = Depends(get_db)):
    """
    Accepts a live webcam video frame from frontend:
    1. Runs OpenCV YuNet face detection.
    2. Runs SFace feature extraction.
    3. Matches against registered students in SQLite.
    4. Returns bounding boxes, match status, confidence, department, year, and student details.
    """
    try:
        img_bgr = face_engine.decode_base64_image(payload.image)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image format: {str(e)}")

    # Fetch all active students from SQLite for mapping
    all_students = db.query(Student).all()
    students_map = {s.id: s for s in all_students}

    result = face_engine.recognize_frame(img_bgr, students_map)
    return result

# ----------------- Attendance Marking Endpoints -----------------

@app.post("/api/attendance/mark")
def mark_attendance(payload: AttendanceMarkRequest, db: Session = Depends(get_db)):
    """
    Marks attendance for a recognized student:
    1. Validates student exists in SQLite.
    2. Checks if attendance is already recorded for today (prevents duplicates).
    3. Inserts verified timestamped record into `attendance` table.
    4. Automatically dispatches the official attendance email notification via Gmail SMTP.
    5. Saves delivery attempt into `email_logs`.
    """
    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student ID {payload.student_id} not found.")

    today_date = payload.date if payload.date else datetime.now().strftime("%Y-%m-%d")
    current_time = payload.time if payload.time else datetime.now().strftime("%H:%M:%S")

    # Step 1: Duplicate check (Prevent multiple notifications/records on same day)
    existing = db.query(Attendance).filter(
        Attendance.student_id == student.id,
        Attendance.date == today_date
    ).first()

    if existing:
        print(f"[ATTENDANCE] Duplicate check: {student.name} ({student.roll_number}) already marked today at {existing.time}. Skipping email.")
        return {
            "success": False,
            "duplicate": True,
            "message": f"Attendance already marked for {student.name} ({student.roll_number}) today at {existing.time}.",
            "record": existing.to_dict(),
            "email_status": existing.email_status
        }

    status_val = payload.status or "Present"

    # Step 2: Log recognition and Save attendance to SQLite FIRST
    print(f"[ATTENDANCE] Student recognized: {student.name} ({student.roll_number})")
    attendance_entry = Attendance(
        student_id=student.id,
        student_name=student.name,
        roll_number=student.roll_number,
        department=student.department,
        year=student.year,
        date=today_date,
        time=current_time,
        status=status_val,
        email_status="Pending",
        created_at=datetime.now()
    )
    db.add(attendance_entry)
    try:
        db.commit()
        db.refresh(attendance_entry)
    except IntegrityError:
        db.rollback()
        existing_after = db.query(Attendance).filter(
            Attendance.student_id == student.id,
            Attendance.date == today_date
        ).first()
        return {
            "success": False,
            "duplicate": True,
            "message": f"Attendance already marked for {student.name} ({student.roll_number}) today.",
            "record": existing_after.to_dict() if existing_after else None,
            "email_status": existing_after.email_status if existing_after else "Pending"
        }

    print(f"[ATTENDANCE] Attendance saved: ID #{attendance_entry.id}")

    # Step 3: Trigger Gmail SMTP email notification after attendance is safely saved
    # Never fail or delete attendance if email delivery encounters an error
    try:
        email_result = send_attendance_notification_flow(
            db=db,
            attendance_record=attendance_entry,
            student_record=student
        )
    except Exception as ex:
        print(f"[EMAIL] Unexpected error during notification dispatch (attendance preserved): {ex}")
        try:
            attendance_entry.email_status = f"FAILED ({str(ex)[:45]})"
            db.commit()
        except Exception:
            db.rollback()
        email_result = {
            "success": False,
            "status": attendance_entry.email_status,
            "student_email_status": "FAILED",
            "parent_email_status": "FAILED",
            "sent_count": 0,
            "failed_count": 2,
            "errors": [str(ex)],
        }

    db.refresh(attendance_entry)

    return {
        "success": True,
        "duplicate": False,
        "message": f"✓ Attendance successfully marked for {student.name} ({student.roll_number}) - {student.department}, {student.year}!",
        "record": attendance_entry.to_dict(),
        "email_status": attendance_entry.email_status,
        "email_details": email_result
    }

@app.get("/api/attendance", response_model=List[AttendanceResponse])
def get_attendance(
    department: Optional[str] = Query(None, description="Filter by department"),
    year: Optional[str] = Query(None, description="Filter by year (1st Year / 2nd Year / 3rd Year)"),
    date: Optional[str] = Query(None, description="Filter by date YYYY-MM-DD"),
    status: Optional[str] = Query(None, description="Filter by status (Present / Late / Absent)"),
    search: Optional[str] = Query(None, description="Search by student name or roll number"),
    db: Session = Depends(get_db)
):
    """Retrieves filtered attendance history from SQLite."""
    query = db.query(Attendance).outerjoin(Student, Attendance.student_id == Student.id)

    if date and date.strip():
        query = query.filter(Attendance.date == date.strip())

    if status and status.strip():
        query = query.filter(Attendance.status == status.strip())

    if department and department.strip():
        dept_term = department.strip()
        query = query.filter(
            (Attendance.department == dept_term) | (Student.department == dept_term)
        )

    if year and year.strip():
        year_term = year.strip()
        query = query.filter(
            (Attendance.year == year_term) | (Student.year == year_term)
        )

    if search and search.strip():
        search_term = f"%{search.strip()}%"
        query = query.filter(
            (Attendance.student_name.ilike(search_term)) |
            (Attendance.roll_number.ilike(search_term)) |
            (Student.name.ilike(search_term)) |
            (Student.roll_number.ilike(search_term))
        )

    records = query.order_by(desc(Attendance.date), desc(Attendance.time)).all()
    return [r.to_dict() for r in records]

@app.get("/api/attendance/today")
def get_today_attendance(db: Session = Depends(get_db)):
    """Returns today's attendance records, total students, and present count."""
    today_date = datetime.now().strftime("%Y-%m-%d")
    records = db.query(Attendance).filter(Attendance.date == today_date).order_by(desc(Attendance.time)).all()
    total_students = db.query(Student).count()
    present_count = len(records)
    late_count = sum(1 for r in records if r.status == "Late")
    attendance_rate = round((present_count / total_students * 100), 1) if total_students > 0 else 0.0

    return {
        "date": today_date,
        "total_students": total_students,
        "present_today": present_count,
        "absent_today": max(0, total_students - present_count),
        "late_today": late_count,
        "attendance_rate_percent": attendance_rate,
        "records": [r.to_dict() for r in records]
    }

@app.get("/api/statistics", response_model=DashboardStatisticsResponse)
def get_dashboard_statistics(db: Session = Depends(get_db)):
    """
    Aggregates comprehensive real-time statistics directly from SQLite:
    - Total students, 1st Year, 2nd Year, 3rd Year
    - Present Today, Absent Today, Late Today, Attendance Rate
    - Department-wise student counts
    - Year-wise student counts
    - Department + Year attendance breakdown
    - Recent live attendance records
    """
    today_date = datetime.now().strftime("%Y-%m-%d")
    
    total_students = db.query(Student).count()
    first_year_students = db.query(Student).filter(Student.year == "1st Year").count()
    second_year_students = db.query(Student).filter(Student.year == "2nd Year").count()
    third_year_students = db.query(Student).filter(Student.year == "3rd Year").count()

    today_records = db.query(Attendance).filter(Attendance.date == today_date).order_by(desc(Attendance.time)).all()
    present_today = len(today_records)
    late_today = sum(1 for r in today_records if r.status == "Late")
    absent_today = max(0, total_students - present_today)
    attendance_rate = round((present_today / total_students * 100), 1) if total_students > 0 else 0.0

    # Department-wise student counts from SQLite
    dept_rows = db.query(Student.department, func.count(Student.id)).group_by(Student.department).all()
    dept_counts = [DepartmentCount(department=row[0] or "Unassigned", count=row[1]) for row in dept_rows]

    # Year-wise student counts
    year_rows = db.query(Student.year, func.count(Student.id)).group_by(Student.year).all()
    year_counts = [YearCount(year=row[0] or "Unassigned", count=row[1]) for row in year_rows]

    # Department + Year breakdown
    matrix = []
    matrix_rows = db.query(Student.department, Student.year, func.count(Student.id)).group_by(Student.department, Student.year).all()
    
    # Map today attendance by (dept, year)
    att_map = {}
    for r in today_records:
        dept_name = r.student.department if r.student else (r.department or "Unknown")
        yr_name = r.student.year if r.student else (r.year or "Unknown")
        key = (dept_name, yr_name)
        att_map[key] = att_map.get(key, 0) + 1

    for d_name, y_name, s_count in matrix_rows:
        pres = att_map.get((d_name, y_name), 0)
        matrix.append(DepartmentYearAttendanceCount(
            department=d_name or "Unknown",
            year=y_name or "Unknown",
            total_students=s_count,
            present_today=pres,
            absent_today=max(0, s_count - pres),
            attendance_rate=round((pres / s_count * 100), 1) if s_count > 0 else 0.0
        ))

    return DashboardStatisticsResponse(
        date=today_date,
        total_students=total_students,
        first_year_students=first_year_students,
        second_year_students=second_year_students,
        third_year_students=third_year_students,
        present_today=present_today,
        absent_today=absent_today,
        late_today=late_today,
        attendance_rate_percent=attendance_rate,
        department_counts=dept_counts,
        year_counts=year_counts,
        department_year_attendance=matrix,
        recent_records=[r.to_dict() for r in today_records[:15]]
    )

# ----------------- Email Endpoints -----------------

@app.get("/api/email/config", response_model=EmailConfigResponse)
def get_email_config():
    """Returns safe Gmail OAuth2 & SMTP configuration status without exposing secrets or tokens."""
    return get_email_system_status()

@app.post("/api/email/test", response_model=TestEmailResponse)
def test_email_endpoint(payload: TestEmailRequest, db: Session = Depends(get_db)):
    """
    Dispatches a test verification email via the configured Gmail provider to verify connectivity.
    Logs result to SQLite `email_logs` table.
    """
    provider_label = get_email_system_status()["active_provider"]
    res = send_test_email_flow(payload.recipient_email, db)
    
    if res["success"]:
        return {
            "success": True,
            "message": f"Test email sent successfully to {payload.recipient_email} via {provider_label}.",
            "provider_status": "SENT",
            "email_id": res.get("email_id")
        }
    else:
        # Return exact safe provider error
        return {
            "success": False,
            "message": f"Failed to deliver test email to {payload.recipient_email}.",
            "error": res.get("error_message") or f"Unknown {provider_label} error.",
            "provider_status": "FAILED"
        }

@app.get("/api/email/logs", response_model=List[EmailLogResponse])
def get_email_logs(
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db)
):
    """Retrieves recent email delivery logs from SQLite."""
    logs = db.query(EmailLog).order_by(desc(EmailLog.sent_at), desc(EmailLog.id)).limit(limit).all()
    return [l.to_dict() for l in logs]


@app.get("/api/email/summary", response_model=EmailSummaryResponse)
def get_email_summary(
    limit: int = Query(25, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Returns aggregate email delivery counts and per-attendance student/parent delivery statuses."""
    total_emails = db.query(EmailLog).count()
    successful_deliveries = db.query(EmailLog).filter(EmailLog.status == "SENT").count()
    failed_deliveries = db.query(EmailLog).filter(EmailLog.status == "FAILED").count()
    not_sent_count = db.query(EmailLog).filter(EmailLog.status == "NOT_SENT").count()

    recent_attendances = (
        db.query(Attendance)
        .order_by(desc(Attendance.date), desc(Attendance.time), desc(Attendance.id))
        .limit(limit)
        .all()
    )

    att_ids = [a.id for a in recent_attendances]
    logs_by_att = {}
    if att_ids:
        att_logs = (
            db.query(EmailLog)
            .filter(EmailLog.attendance_id.in_(att_ids))
            .order_by(desc(EmailLog.id))
            .all()
        )
        for lg in att_logs:
            bucket = logs_by_att.setdefault(lg.attendance_id, {})
            if lg.email_type in ("STUDENT", "PARENT") and lg.email_type not in bucket:
                bucket[lg.email_type] = lg

    items = []
    for att in recent_attendances:
        rec = att.to_dict()
        bucket = logs_by_att.get(att.id, {})
        s_log = bucket.get("STUDENT")
        p_log = bucket.get("PARENT")

        student_email_fallback = att.student.student_email if att.student else None
        parent_email_fallback = att.student.parent_email if att.student else None

        # Infer legacy status if attendance was recorded before granular logs existed
        legacy_sent = (att.email_status or "").startswith("Delivered") or (att.email_status or "").startswith("SENT")
        default_status = "SENT" if legacy_sent else "NOT_SENT"

        items.append(
            AttendanceNotificationSummaryItem(
                attendance_id=att.id,
                student_id=att.student_id,
                student_name=rec["student_name"],
                roll_number=rec["roll_number"],
                date=att.date,
                time=att.time,
                attendance_status=att.status,
                overall_email_status=att.email_status or "Pending",
                student_email=s_log.recipient_email if s_log else student_email_fallback,
                student_email_status=s_log.status if s_log else default_status,
                student_log_id=s_log.id if s_log else None,
                student_sent_at=s_log.sent_at.strftime("%Y-%m-%d %H:%M:%S") if s_log and s_log.sent_at else None,
                student_error=s_log.error_message if s_log else None,
                parent_email=p_log.recipient_email if p_log else parent_email_fallback,
                parent_email_status=p_log.status if p_log else default_status,
                parent_log_id=p_log.id if p_log else None,
                parent_sent_at=p_log.sent_at.strftime("%Y-%m-%d %H:%M:%S") if p_log and p_log.sent_at else None,
                parent_error=p_log.error_message if p_log else None,
            )
        )

    return EmailSummaryResponse(
        total_emails=total_emails,
        successful_deliveries=successful_deliveries,
        failed_deliveries=failed_deliveries,
        not_sent_count=not_sent_count,
        attendance_notifications=items,
    )


@app.post("/api/email/retry/{log_id}", response_model=EmailRetryResponse)
def retry_email_notification(log_id: int, db: Session = Depends(get_db)):
    """Retries a failed or unsent email notification from SQLite email_logs."""
    res = retry_email_log_flow(db, log_id)
    if not res.get("found"):
        raise HTTPException(status_code=404, detail=res.get("message", "Email log not found."))
    return EmailRetryResponse(
        success=bool(res.get("success")),
        already_sent=bool(res.get("already_sent", False)),
        message=res.get("message", ""),
        status=res.get("status", "FAILED"),
        error=res.get("error"),
    )

# ----------------- Database Backup Endpoint -----------------

@app.get("/api/backup")
def backup_database():
    """Creates a local timestamped backup of attendance.db (SQLite mode only)."""
    if IS_POSTGRES:
        raise HTTPException(
            status_code=400,
            detail="File-based .db backup is only available when using local SQLite. For Neon PostgreSQL, use Neon Console branches/backups or pg_dump.",
        )
    if not os.path.exists(DB_PATH):
        raise HTTPException(status_code=404, detail="attendance.db does not exist yet.")

    backup_filename = f"attendance_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}.db"
    backup_path = os.path.join(os.path.dirname(DB_PATH), backup_filename)
    shutil.copyfile(DB_PATH, backup_path)

    return FileResponse(
        path=backup_path,
        filename=backup_filename,
        media_type="application/octet-stream"
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
