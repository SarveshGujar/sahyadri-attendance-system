from pydantic import BaseModel, Field, EmailStr, field_validator
from typing import List, Optional, Dict, Any

VALID_ACADEMIC_YEARS = ["1st Year", "2nd Year", "3rd Year"]

class StudentRegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, description="Full Name of the student")
    roll_number: str = Field(..., min_length=1, max_length=50, description="Unique Roll Number or PRN")
    department: str = Field(..., min_length=2, max_length=100, description="Department / Course")
    year: str = Field(..., description="Academic Year ('1st Year', '2nd Year', or '3rd Year')")
    student_email: str = Field(..., min_length=5, max_length=150, description="Student Gmail / Email")
    parent_email: str = Field(..., min_length=5, max_length=150, description="Parent Gmail / Email")
    face_images: List[str] = Field(..., min_items=1, description="List of Base64 encoded facial capture images")

    @field_validator("year")
    @classmethod
    def validate_year(cls, v: str) -> str:
        v_clean = v.strip()
        if v_clean not in VALID_ACADEMIC_YEARS:
            raise ValueError("Year must be exactly '1st Year', '2nd Year', or '3rd Year'.")
        return v_clean

    @field_validator("student_email", "parent_email")
    @classmethod
    def validate_email_format(cls, v: str) -> str:
        v_clean = v.strip().lower()
        if "@" not in v_clean or "." not in v_clean.split("@")[-1]:
            raise ValueError(f"Invalid email address provided: '{v}'")
        return v_clean

class StudentUpdateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    roll_number: str = Field(..., min_length=1, max_length=50)
    department: str = Field(..., min_length=2, max_length=100)
    year: str = Field(..., description="Academic Year ('1st Year', '2nd Year', or '3rd Year')")
    student_email: str = Field(..., min_length=5, max_length=150)
    parent_email: str = Field(..., min_length=5, max_length=150)

    @field_validator("year")
    @classmethod
    def validate_year(cls, v: str) -> str:
        v_clean = v.strip()
        if v_clean not in VALID_ACADEMIC_YEARS:
            raise ValueError("Year must be exactly '1st Year', '2nd Year', or '3rd Year'.")
        return v_clean

    @field_validator("student_email", "parent_email")
    @classmethod
    def validate_email_format(cls, v: str) -> str:
        v_clean = v.strip().lower()
        if "@" not in v_clean or "." not in v_clean.split("@")[-1]:
            raise ValueError(f"Invalid email address provided: '{v}'")
        return v_clean

class StudentFaceUpdateRequest(BaseModel):
    face_images: List[str] = Field(..., min_items=1, description="List of Base64 encoded facial capture images")

class StudentResponse(BaseModel):
    id: int
    roll_number: str
    name: str
    department: str
    year: str
    student_email: Optional[str] = ""
    parent_email: Optional[str] = ""
    face_data_path: Optional[str] = None
    has_face: bool = True
    created_at: Optional[str] = None

class AttendanceMarkRequest(BaseModel):
    student_id: int
    date: Optional[str] = None # defaults to current server date YYYY-MM-DD
    time: Optional[str] = None # defaults to current server time HH:MM:SS
    status: Optional[str] = "Present"

class AttendanceResponse(BaseModel):
    id: int
    student_id: Optional[int] = None
    student_name: str
    roll_number: str
    department: str
    year: str
    date: str
    time: str
    status: str
    email_status: str
    created_at: Optional[str] = None

class RecognizeFrameRequest(BaseModel):
    image: str = Field(..., description="Base64 encoded frame from webcam")

class FaceBox(BaseModel):
    x: int
    y: int
    width: int
    height: int

class DetectedFace(BaseModel):
    box: FaceBox
    recognized: bool
    student_id: Optional[int] = None
    student_name: Optional[str] = None
    roll_number: Optional[str] = None
    department: Optional[str] = None
    year: Optional[str] = None
    student_email: Optional[str] = None
    parent_email: Optional[str] = None
    confidence: float # Match confidence percentage 0-100%
    distance: float

class RecognizeFrameResponse(BaseModel):
    faces_detected: int
    matches: List[DetectedFace]
    processed_time_ms: float
    message: str

class DatabaseStatusResponse(BaseModel):
    status: str
    database_type: str
    file_path: str
    exists: bool
    size_kb: float
    total_students: int
    total_attendance_records: int
    message: str

class SystemHealthResponse(BaseModel):
    backend: str
    database: DatabaseStatusResponse
    face_engine: dict
    total_registered_faces: int
    email_system: Dict[str, Any]

class DepartmentCount(BaseModel):
    department: str
    count: int

class YearCount(BaseModel):
    year: str
    count: int

class DepartmentYearAttendanceCount(BaseModel):
    department: str
    year: str
    total_students: int
    present_today: int
    absent_today: int
    attendance_rate: float

class DashboardStatisticsResponse(BaseModel):
    date: str
    total_students: int
    first_year_students: int
    second_year_students: int
    third_year_students: int = 0
    present_today: int
    absent_today: int
    late_today: int
    attendance_rate_percent: float
    department_counts: List[DepartmentCount]
    year_counts: List[YearCount]
    department_year_attendance: List[DepartmentYearAttendanceCount]
    recent_records: List[AttendanceResponse]

# ----------------- Email Schemas -----------------

class TestEmailRequest(BaseModel):
    recipient_email: str = Field(..., min_length=5, max_length=150, description="Destination test email address")

    @field_validator("recipient_email")
    @classmethod
    def validate_test_email(cls, v: str) -> str:
        v_clean = v.strip().lower()
        if "@" not in v_clean or "." not in v_clean.split("@")[-1]:
            raise ValueError(f"Invalid email address provided: '{v}'")
        return v_clean

class TestEmailResponse(BaseModel):
    success: bool
    message: str
    error: Optional[str] = None
    provider_status: Optional[str] = None
    email_id: Optional[str] = None

class EmailLogResponse(BaseModel):
    id: int
    attendance_id: Optional[int] = None
    recipient_email: str
    email_type: str
    status: str
    sent_at: Optional[str] = None
    error_message: Optional[str] = None

class EmailConfigResponse(BaseModel):
    transport_mode: str = "smtp"
    active_provider: str = "Gmail SMTP (smtp.gmail.com:587 STARTTLS)"
    email_configured: bool = False
    oauth2_configured: bool = False
    gmail_sender_email: str = ""
    google_client_id_configured: bool = False
    google_client_secret_configured: bool = False
    google_refresh_token_configured: bool = False
    smtp_configured: bool
    smtp_host: str
    smtp_port: int
    smtp_user: str
    smtp_user_configured: bool
    smtp_pass_configured: bool


class EmailRetryResponse(BaseModel):
    success: bool
    already_sent: bool = False
    message: str
    status: str
    error: Optional[str] = None


class AttendanceNotificationSummaryItem(BaseModel):
    attendance_id: int
    student_id: Optional[int] = None
    student_name: str
    roll_number: str
    date: str
    time: str
    attendance_status: str
    overall_email_status: str
    student_email: Optional[str] = None
    student_email_status: str
    student_log_id: Optional[int] = None
    student_sent_at: Optional[str] = None
    student_error: Optional[str] = None
    parent_email: Optional[str] = None
    parent_email_status: str
    parent_log_id: Optional[int] = None
    parent_sent_at: Optional[str] = None
    parent_error: Optional[str] = None


class EmailSummaryResponse(BaseModel):
    total_emails: int
    successful_deliveries: int
    failed_deliveries: int
    not_sent_count: int
    attendance_notifications: List[AttendanceNotificationSummaryItem]
