import importlib.util
import os
import sys
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from dotenv import load_dotenv
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

# Paths in the backend directory and project root
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

# Load .env securely (priority: backend/.env, then project root .env)
load_dotenv(os.path.join(BASE_DIR, ".env"))
load_dotenv(os.path.join(ROOT_DIR, ".env"))

# Preserved local SQLite database path (never deleted or overwritten)
DB_PATH = os.path.join(BASE_DIR, "attendance.db")
DEFAULT_SQLITE_URL = f"sqlite:///{DB_PATH}"


def _pick_postgres_driver_scheme() -> str:
    """Chooses the installed PostgreSQL DBAPI driver for SQLAlchemy."""
    if importlib.util.find_spec("psycopg") is not None:
        return "postgresql+psycopg"
    if importlib.util.find_spec("psycopg2") is not None:
        return "postgresql+psycopg2"
    return "postgresql"


def normalize_database_url(raw_url: str) -> str:
    """
    Normalizes DATABASE_URL for SQLAlchemy 2.x + Neon PostgreSQL.
    - Converts legacy 'postgres://' scheme to 'postgresql+psycopg://' (or installed driver).
    - Adds explicit driver to bare 'postgresql://' URLs so SQLAlchemy picks the installed driver.
    - Preserves all query parameters and ensures 'sslmode=require' for Neon/remote PostgreSQL URLs.
    """
    url = (raw_url or "").strip()
    if not url:
        return DEFAULT_SQLITE_URL

    if url.startswith("sqlite"):
        return url

    parsed = urlparse(url)
    scheme = parsed.scheme.lower()
    if scheme in ("postgres", "postgresql"):
        scheme = _pick_postgres_driver_scheme()
    elif scheme.startswith("postgresql+"):
        scheme = parsed.scheme

    query_items = parse_qsl(parsed.query, keep_blank_values=True)
    query_keys = {k.lower() for k, _ in query_items}
    hostname = (parsed.hostname or "").lower()
    is_local = hostname in ("localhost", "127.0.0.1", "::1")

    if scheme.startswith("postgresql") and "sslmode" not in query_keys and not is_local:
        query_items.append(("sslmode", "require"))

    return urlunparse(
        (
            scheme,
            parsed.netloc,
            parsed.path,
            parsed.params,
            urlencode(query_items),
            parsed.fragment,
        )
    )


def sanitize_database_url(url: str) -> str:
    """Returns a safe display string for logs/API responses without exposing credentials."""
    if not url or url.startswith("sqlite"):
        return DB_PATH

    try:
        parsed = urlparse(url)
        host = parsed.hostname or "unknown-host"
        port = f":{parsed.port}" if parsed.port else ""
        db_name = (parsed.path or "").lstrip("/") or "default"
        return f"{host}{port}/{db_name}"
    except Exception:
        return "postgresql://<redacted>"


def _redact_error_message(error: Exception) -> str:
    """Ensures raw passwords or connection strings never leak into error messages."""
    msg = str(error)
    if _RAW_DATABASE_URL:
        msg = msg.replace(_RAW_DATABASE_URL, sanitize_database_url(_RAW_DATABASE_URL))
    if DATABASE_URL and not IS_SQLITE:
        msg = msg.replace(DATABASE_URL, sanitize_database_url(DATABASE_URL))
        try:
            pwd = urlparse(DATABASE_URL).password
            if pwd:
                msg = msg.replace(pwd, "***")
        except Exception:
            pass
    return msg


_RAW_DATABASE_URL = (os.getenv("DATABASE_URL") or "").strip()
DATABASE_URL = normalize_database_url(_RAW_DATABASE_URL)
IS_SQLITE = DATABASE_URL.startswith("sqlite")
IS_POSTGRES = DATABASE_URL.startswith("postgresql")
IS_NEON = IS_POSTGRES and "neon.tech" in DATABASE_URL.lower()

if IS_NEON:
    DATABASE_TYPE = "PostgreSQL (Neon)"
elif IS_POSTGRES:
    DATABASE_TYPE = "PostgreSQL"
else:
    DATABASE_TYPE = "SQLite 3"

DATABASE_TARGET = sanitize_database_url(DATABASE_URL)


def _create_db_engine():
    """Creates a SQLAlchemy engine tuned for either Neon PostgreSQL or local SQLite."""
    if IS_SQLITE:
        return create_engine(
            DATABASE_URL,
            connect_args={"check_same_thread": False},
            echo=False,
        )

    return create_engine(
        DATABASE_URL,
        connect_args={"connect_timeout": 10},
        pool_pre_ping=True,
        pool_recycle=300,
        pool_size=5,
        max_overflow=10,
        echo=False,
    )


engine = _create_db_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _add_missing_columns(table_name: str, columns_ddl: list[tuple[str, str]]) -> None:
    """Adds missing columns non-destructively on both PostgreSQL and SQLite."""
    inspector = inspect(engine)
    if not inspector.has_table(table_name):
        return

    existing_cols = {col["name"] for col in inspector.get_columns(table_name)}
    missing = [(col_name, ddl) for col_name, ddl in columns_ddl if col_name not in existing_cols]
    if not missing:
        return

    with engine.begin() as conn:
        for col_name, ddl in missing:
            conn.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {col_name} {ddl}"))
            print(f"[Migration] Added '{col_name}' column to {table_name} table.")


def migrate_db():
    """Performs non-destructive, dialect-safe schema migrations for SQLite and PostgreSQL."""
    try:
        _add_missing_columns(
            "students",
            [
                ("department", "VARCHAR(100) DEFAULT 'Computer Engineering'"),
                ("year", "VARCHAR(20) DEFAULT '1st Year'"),
                ("student_email", "VARCHAR(150) DEFAULT ''"),
                ("parent_email", "VARCHAR(150) DEFAULT ''"),
            ],
        )
        _add_missing_columns(
            "attendance",
            [
                ("student_name", "VARCHAR(100)"),
                ("roll_number", "VARCHAR(50)"),
                ("department", "VARCHAR(100)"),
                ("year", "VARCHAR(20)"),
                ("email_status", "VARCHAR(150) DEFAULT 'Delivered (Student & Parent)'"),
            ],
        )
    except Exception as e:
        print(f"[Migration Warning] Migration check encountered: {_redact_error_message(e)}")


def init_db():
    """Initializes the active database (Neon PostgreSQL or local SQLite) and creates tables if missing."""
    import models  # noqa: F401 - register ORM models before create_all

    Base.metadata.create_all(bind=engine)
    migrate_db()
    if IS_SQLITE:
        print(f"[Database] SQLite database initialized at: {DB_PATH}")
    else:
        print(f"[Database] {DATABASE_TYPE} database initialized ({DATABASE_TARGET})")


def get_db_status():
    """Returns operational health, table counts, and safe target info without exposing credentials."""
    try:
        with engine.connect() as conn:
            student_count = conn.execute(text("SELECT COUNT(*) FROM students")).scalar() or 0
            attendance_count = conn.execute(text("SELECT COUNT(*) FROM attendance")).scalar() or 0

            if IS_SQLITE:
                exists = os.path.exists(DB_PATH)
                size_bytes = os.path.getsize(DB_PATH) if exists else 0
                size_kb = round(size_bytes / 1024, 2)
                target = DB_PATH
            else:
                exists = True
                target = DATABASE_TARGET
                try:
                    size_bytes = conn.execute(
                        text("SELECT pg_database_size(current_database())")
                    ).scalar() or 0
                    size_kb = round(size_bytes / 1024, 2)
                except Exception:
                    size_kb = 0.0

        return {
            "status": "connected",
            "database_type": DATABASE_TYPE,
            "file_path": target,
            "exists": exists,
            "size_kb": size_kb,
            "total_students": student_count,
            "total_attendance_records": attendance_count,
            "message": f"{DATABASE_TYPE} database connected and operational",
        }
    except Exception as e:
        return {
            "status": "error",
            "database_type": DATABASE_TYPE,
            "file_path": DATABASE_TARGET,
            "exists": os.path.exists(DB_PATH) if IS_SQLITE else False,
            "size_kb": 0,
            "total_students": 0,
            "total_attendance_records": 0,
            "message": f"Database error: {_redact_error_message(e)}",
        }
