import os
import sys
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker

# Database path in the backend directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)
DB_PATH = os.path.join(BASE_DIR, "attendance.db")
DATABASE_URL = f"sqlite:///{DB_PATH}"

# Create SQLite engine with check_same_thread=False for FastAPI concurrency
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def migrate_db():
    """Performs non-destructive schema migrations for existing SQLite tables."""
    try:
        with engine.connect() as conn:
            # Check if students table exists
            res = conn.execute(text("SELECT name FROM sqlite_master WHERE type='table' AND name='students'")).fetchone()
            if res:
                # Check student table columns
                cols = [row[1] for row in conn.execute(text("PRAGMA table_info(students)")).fetchall()]
                
                if "department" not in cols:
                    conn.execute(text("ALTER TABLE students ADD COLUMN department VARCHAR(100) DEFAULT 'Computer Engineering'"))
                    print("[Migration] Added 'department' column to students table.")
                if "year" not in cols:
                    conn.execute(text("ALTER TABLE students ADD COLUMN year VARCHAR(20) DEFAULT '1st Year'"))
                    print("[Migration] Added 'year' column to students table.")
                if "student_email" not in cols:
                    conn.execute(text("ALTER TABLE students ADD COLUMN student_email VARCHAR(150) DEFAULT ''"))
                    print("[Migration] Added 'student_email' column to students table.")
                if "parent_email" not in cols:
                    conn.execute(text("ALTER TABLE students ADD COLUMN parent_email VARCHAR(150) DEFAULT ''"))
                    print("[Migration] Added 'parent_email' column to students table.")
                conn.commit()

            # Check if attendance table exists
            res_att = conn.execute(text("SELECT name FROM sqlite_master WHERE type='table' AND name='attendance'")).fetchone()
            if res_att:
                cols_att = [row[1] for row in conn.execute(text("PRAGMA table_info(attendance)")).fetchall()]
                if "student_name" not in cols_att:
                    conn.execute(text("ALTER TABLE attendance ADD COLUMN student_name VARCHAR(100)"))
                if "roll_number" not in cols_att:
                    conn.execute(text("ALTER TABLE attendance ADD COLUMN roll_number VARCHAR(50)"))
                if "department" not in cols_att:
                    conn.execute(text("ALTER TABLE attendance ADD COLUMN department VARCHAR(100)"))
                if "year" not in cols_att:
                    conn.execute(text("ALTER TABLE attendance ADD COLUMN year VARCHAR(20)"))
                if "email_status" not in cols_att:
                    conn.execute(text("ALTER TABLE attendance ADD COLUMN email_status VARCHAR(150) DEFAULT 'Delivered (Student & Parent)'"))
                conn.commit()
    except Exception as e:
        print(f"[Migration Warning] Migration check encountered: {e}")

def init_db():
    """Initializes the SQLite database and creates all tables if they don't exist."""
    import models
    Base.metadata.create_all(bind=engine)
    migrate_db()
    print(f"[Database] SQLite database initialized at: {DB_PATH}")

def get_db_status():
    """Returns the operational health, table stats, and file info of the SQLite database."""
    try:
        exists = os.path.exists(DB_PATH)
        size_bytes = os.path.getsize(DB_PATH) if exists else 0
        with engine.connect() as conn:
            student_count = conn.execute(text("SELECT COUNT(*) FROM students")).scalar() or 0
            attendance_count = conn.execute(text("SELECT COUNT(*) FROM attendance")).scalar() or 0
            
        return {
            "status": "connected",
            "database_type": "SQLite 3",
            "file_path": DB_PATH,
            "exists": exists,
            "size_kb": round(size_bytes / 1024, 2),
            "total_students": student_count,
            "total_attendance_records": attendance_count,
            "message": "SQLite database connected and operational"
        }
    except Exception as e:
        return {
            "status": "error",
            "database_type": "SQLite 3",
            "file_path": DB_PATH,
            "exists": os.path.exists(DB_PATH),
            "size_kb": 0,
            "total_students": 0,
            "total_attendance_records": 0,
            "message": f"Database error: {str(e)}"
        }
