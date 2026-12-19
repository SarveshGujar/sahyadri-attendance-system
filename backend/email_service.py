import os
import re
import ssl
import base64
import smtplib
from email.message import EmailMessage
from email.utils import make_msgid
from datetime import datetime
from typing import Dict, Any, Optional, Tuple
import requests
from dotenv import load_dotenv

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
GMAIL_SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send"
GMAIL_API_SEND_URL = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send"
DEFAULT_GOOGLE_TOKEN_URI = "https://oauth2.googleapis.com/token"
VALID_TRANSPORT_MODES = ("oauth2", "smtp", "auto")


def is_valid_email(email: Optional[str]) -> bool:
    if not email or not isinstance(email, str):
        return False
    return bool(EMAIL_REGEX.match(email.strip()))

# Ensure .env is loaded from both backend/ and project root
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)

# Priority: backend/.env then root .env
load_dotenv(os.path.join(BASE_DIR, ".env"))
load_dotenv(os.path.join(ROOT_DIR, ".env"))

def get_email_transport_mode() -> str:
    mode = (os.getenv("EMAIL_TRANSPORT_MODE", "smtp") or "smtp").strip().lower()
    return mode if mode in VALID_TRANSPORT_MODES else "smtp"


def get_smtp_config() -> Tuple[str, int, str, str]:
    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com").strip() or "smtp.gmail.com"
    raw_port = os.getenv("SMTP_PORT", "587").strip() or "587"
    try:
        smtp_port = int(raw_port)
    except ValueError:
        smtp_port = 587
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_pass = os.getenv("SMTP_PASS", "").strip()
    if smtp_host.lower() == "smtp.gmail.com":
        smtp_pass = "".join(smtp_pass.split())
    return smtp_host, smtp_port, smtp_user, smtp_pass


def get_oauth2_config() -> Dict[str, str]:
    sender_email = (os.getenv("GMAIL_SENDER_EMAIL") or os.getenv("SMTP_USER") or "").strip()
    client_id = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
    refresh_token = os.getenv("GOOGLE_REFRESH_TOKEN", "").strip()
    token_uri = (os.getenv("GOOGLE_TOKEN_URI") or DEFAULT_GOOGLE_TOKEN_URI).strip() or DEFAULT_GOOGLE_TOKEN_URI
    return {
        "sender_email": sender_email,
        "client_id": client_id,
        "client_secret": client_secret,
        "refresh_token": refresh_token,
        "token_uri": token_uri,
    }


def is_oauth2_configured() -> bool:
    cfg = get_oauth2_config()
    return bool(
        is_valid_email(cfg["sender_email"])
        and cfg["client_id"]
        and cfg["client_secret"]
        and cfg["refresh_token"]
    )


def get_email_system_status() -> Dict[str, Any]:
    """Returns safe Gmail OAuth2 & SMTP configuration status without exposing secrets or tokens."""
    mode = get_email_transport_mode()
    oauth_cfg = get_oauth2_config()
    smtp_host, smtp_port, smtp_user, smtp_pass = get_smtp_config()

    oauth2_ready = is_oauth2_configured()
    smtp_ready = bool(is_valid_email(smtp_user) and smtp_pass)

    if mode == "smtp":
        active_provider = f"Gmail SMTP ({smtp_host}:{smtp_port} STARTTLS)"
        email_ready = smtp_ready
    elif mode == "auto":
        if oauth2_ready:
            active_provider = "Gmail API (OAuth2)"
            email_ready = True
        else:
            active_provider = f"Gmail SMTP ({smtp_host}:{smtp_port} STARTTLS)"
            email_ready = smtp_ready
    else:
        active_provider = "Gmail API (OAuth2)"
        email_ready = oauth2_ready

    return {
        "provider": active_provider,
        "transport_mode": mode,
        "active_provider": active_provider,
        "email_configured": email_ready,
        "oauth2_configured": oauth2_ready,
        "gmail_sender_email": oauth_cfg["sender_email"],
        "google_client_id_configured": bool(oauth_cfg["client_id"]),
        "google_client_secret_configured": bool(oauth_cfg["client_secret"]),
        "google_refresh_token_configured": bool(oauth_cfg["refresh_token"]),
        "smtp_configured": bool(smtp_user and smtp_pass),
        "smtp_host": smtp_host,
        "smtp_port": smtp_port,
        "smtp_user": smtp_user,
        "smtp_user_configured": bool(smtp_user),
        "smtp_pass_configured": bool(smtp_pass),
    }


def print_startup_diagnostics():
    """Prints safe email configuration diagnostics on startup without exposing secrets or tokens."""
    status = get_email_system_status()
    is_smtp_active = "SMTP" in status["active_provider"]
    print("==================================================")
    print("[EMAIL SYSTEM CONFIGURATION DIAGNOSTICS]")
    print(f"Transport Mode: {status['transport_mode']} | Active Provider: {status['active_provider']}")
    if is_smtp_active:
        print(f"SMTP Server: {status['smtp_host']}:{status['smtp_port']} (STARTTLS)")
        if status["smtp_user"]:
            print(f"Configured Sender (SMTP_USER): {status['smtp_user']}")
        print(f"SMTP_USER configured: {'YES' if status['smtp_user_configured'] else 'NO'}")
        print(f"SMTP_PASS configured: {'YES' if status['smtp_pass_configured'] else 'NO'}")
        print(f"Optional Gmail OAuth2 configured: {'YES' if status['oauth2_configured'] else 'NO'}")
    else:
        print(f"Gmail OAuth2 configured: {'YES' if status['oauth2_configured'] else 'NO'}")
        if status["gmail_sender_email"]:
            print(f"Configured Sender (GMAIL_SENDER_EMAIL): {status['gmail_sender_email']}")
        print(f"GOOGLE_CLIENT_ID configured: {'YES' if status['google_client_id_configured'] else 'NO'}")
        print(f"GOOGLE_CLIENT_SECRET configured: {'YES' if status['google_client_secret_configured'] else 'NO'}")
        print(f"GOOGLE_REFRESH_TOKEN configured: {'YES' if status['google_refresh_token_configured'] else 'NO'}")
        print(f"Fallback SMTP Provider: Gmail SMTP ({status['smtp_host']}:{status['smtp_port']} STARTTLS)")
        print(f"SMTP_USER configured: {'YES' if status['smtp_user_configured'] else 'NO'}")
        print(f"SMTP_PASS configured: {'YES' if status['smtp_pass_configured'] else 'NO'}")
    if not status["email_configured"]:
        print("[WARNING] Active email provider credentials are incomplete in backend/.env. Live email delivery will fail until configured.")
    print("==================================================")

def generate_student_attendance_email(
    student_name: str,
    student_id: str,
    department: str,
    year: str,
    date: str,
    time: str,
    status: str
) -> Dict[str, str]:
    """Generates the student attendance confirmation subject and body."""
    subject = "Attendance Recorded Successfully"
    body = (
        f"Dear {student_name},\n\n"
        "Your classroom attendance has been recorded successfully.\n\n"
        f"Student Name: {student_name}\n"
        f"Student ID: {student_id}\n"
        f"Department: {department}\n"
        f"Year: {year}\n"
        f"Date: {date}\n"
        f"Attendance Time: {time}\n"
        f"Attendance Status: {status}\n\n"
        "Regards,\n"
        "Sahyadri Polytechnic, Sawarde - Smart Attendance System\n\n"
        "Note: This is an automated notification. Please do not reply directly to this email."
    )
    return {"subject": subject, "body": body}


def generate_parent_attendance_email(
    student_name: str,
    student_id: str,
    department: str,
    year: str,
    date: str,
    time: str,
    status: str
) -> Dict[str, str]:
    """Generates the parent attendance notification subject and body."""
    subject = f"Attendance Notification – {student_name}"
    body = (
        "Dear Parent / Guardian,\n\n"
        f"This is to confirm that your child, {student_name}, has successfully marked their attendance today.\n\n"
        f"Student Name: {student_name}\n"
        f"Student ID: {student_id}\n"
        f"Department: {department}\n"
        f"Year: {year}\n"
        f"Date: {date}\n"
        f"Check-in Time: {time}\n"
        f"Attendance Status: {status}\n\n"
        "Their attendance record has been updated in the institutional database.\n\n"
        "Regards,\n"
        "Sahyadri Polytechnic, Sawarde - Smart Attendance System\n\n"
        "Note: This is an automated notification. Please do not reply directly to this email."
    )
    return {"subject": subject, "body": body}


def generate_attendance_email_body(
    student_name: str,
    student_id: str,
    department: str,
    year: str,
    date: str,
    time: str,
    status: str
) -> str:
    """Backward-compatible helper returning the student attendance email body."""
    return generate_student_attendance_email(
        student_name=student_name,
        student_id=student_id,
        department=department,
        year=year,
        date=date,
        time=time,
        status=status,
    )["body"]

def _build_mime_message(
    sender_email: str,
    recipient: str,
    subject: str,
    text_content: str,
) -> Tuple[EmailMessage, str]:
    """Builds a UTF-8 plain-text EmailMessage with a deterministic Message-ID."""
    msg = EmailMessage()
    message_id = make_msgid(domain=sender_email.split("@")[-1])
    msg["Subject"] = subject
    msg["From"] = f"Sahyadri Polytechnic Attendance System <{sender_email}>"
    msg["To"] = recipient
    msg["Message-ID"] = message_id
    msg.set_content(text_content, subtype="plain", charset="utf-8")
    return msg, message_id


def refresh_gmail_access_token(oauth_cfg: Dict[str, str]) -> Tuple[Optional[str], Optional[str]]:
    """
    Exchanges a stored Google OAuth2 refresh_token for a short-lived access_token.
    Never logs or returns client secrets or refresh/access tokens in errors.
    """
    payload = {
        "client_id": oauth_cfg["client_id"],
        "client_secret": oauth_cfg["client_secret"],
        "refresh_token": oauth_cfg["refresh_token"],
        "grant_type": "refresh_token",
    }
    try:
        resp = requests.post(oauth_cfg["token_uri"], data=payload, timeout=15)
    except requests.RequestException as exc:
        return None, f"OAuth2 token request network error: {type(exc).__name__}"

    try:
        data = resp.json()
    except ValueError:
        data = {}

    if resp.status_code != 200:
        err_code = data.get("error") or f"HTTP {resp.status_code}"
        err_desc = data.get("error_description") or "Failed to refresh Gmail OAuth2 access token."
        return None, f"Gmail OAuth2 token error ({err_code}): {err_desc}"

    access_token = (data.get("access_token") or "").strip()
    if not access_token:
        return None, "Gmail OAuth2 token response did not include an access_token."

    return access_token, None


def send_gmail_oauth2_email(to_email: str, subject: str, text_content: str) -> Dict[str, Any]:
    """
    Sends an email via Google's official Gmail API v1 (users.messages.send) using OAuth2.
    Reads credentials from backend/.env and never exposes secrets or tokens.
    """
    oauth_cfg = get_oauth2_config()
    sender_email = oauth_cfg["sender_email"]

    if not oauth_cfg["client_id"] or not oauth_cfg["client_secret"] or not oauth_cfg["refresh_token"]:
        error_msg = (
            "Gmail OAuth2 credentials (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, "
            "GOOGLE_REFRESH_TOKEN) are not configured in backend/.env."
        )
        print(f"[EMAIL] Error: {error_msg}")
        return {
            "success": False,
            "status": "FAILED",
            "error_message": error_msg,
            "email_id": None,
        }

    if not is_valid_email(sender_email):
        error_msg = f"Configured GMAIL_SENDER_EMAIL '{sender_email}' is not a valid email address."
        print(f"[EMAIL] Error: {error_msg}")
        return {
            "success": False,
            "status": "FAILED",
            "error_message": error_msg,
            "email_id": None,
        }

    recipient = (to_email or "").strip()
    if not is_valid_email(recipient):
        error_msg = f"Invalid recipient email address: '{recipient}'"
        print(f"[EMAIL] Error: {error_msg}")
        return {
            "success": False,
            "status": "FAILED",
            "error_message": error_msg,
            "email_id": None,
        }

    access_token, token_err = refresh_gmail_access_token(oauth_cfg)
    if token_err or not access_token:
        print(f"[EMAIL] FAILED for {recipient}: {token_err}")
        return {
            "success": False,
            "status": "FAILED",
            "error_message": token_err or "Failed to obtain Gmail OAuth2 access token.",
            "email_id": None,
        }

    msg, message_id = _build_mime_message(sender_email, recipient, subject, text_content)
    raw_b64 = base64.urlsafe_b64encode(msg.as_bytes()).decode("ascii")

    print(f"[EMAIL] Sending via Gmail API (OAuth2) to {recipient}...")
    try:
        resp = requests.post(
            GMAIL_API_SEND_URL,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json",
            },
            json={"raw": raw_b64},
            timeout=20,
        )
    except requests.RequestException as exc:
        err_msg = f"Gmail API network error: {type(exc).__name__}"
        print(f"[EMAIL] FAILED for {recipient}: {err_msg}")
        return {
            "success": False,
            "status": "FAILED",
            "error_message": err_msg,
            "email_id": None,
        }

    try:
        resp_data = resp.json()
    except ValueError:
        resp_data = {}

    if resp.status_code in (200, 201):
        gmail_id = resp_data.get("id") or message_id
        print(f"[EMAIL] Sent successfully via Gmail API (OAuth2) to {recipient}")
        return {
            "success": True,
            "status": "SENT",
            "email_id": gmail_id,
            "error_message": None,
        }

    api_error = resp_data.get("error") if isinstance(resp_data.get("error"), dict) else {}
    api_msg = api_error.get("message") or f"HTTP {resp.status_code}"
    err_msg = f"Gmail API error ({resp.status_code}): {api_msg}"
    print(f"[EMAIL] FAILED for {recipient}: {err_msg}")
    return {
        "success": False,
        "status": "FAILED",
        "error_message": err_msg,
        "email_id": None,
    }


def send_smtp_email(to_email: str, subject: str, text_content: str) -> Dict[str, Any]:
    """
    Sends an email via Gmail SMTP (smtp.gmail.com:587 with STARTTLS).
    Reads credentials securely from backend/.env and never exposes secrets.
    """
    smtp_host, smtp_port, smtp_user, smtp_pass = get_smtp_config()

    if not smtp_user or not smtp_pass:
        error_msg = "SMTP_USER or SMTP_PASS is not configured in backend/.env."
        print(f"[EMAIL] Error: {error_msg}")
        return {
            "success": False,
            "status": "FAILED",
            "error_message": error_msg,
            "email_id": None,
        }

    if not is_valid_email(smtp_user):
        error_msg = f"Configured SMTP_USER '{smtp_user}' is not a valid email address."
        print(f"[EMAIL] Error: {error_msg}")
        return {
            "success": False,
            "status": "FAILED",
            "error_message": error_msg,
            "email_id": None,
        }

    recipient = (to_email or "").strip()
    if not is_valid_email(recipient):
        error_msg = f"Invalid recipient email address: '{recipient}'"
        print(f"[EMAIL] Error: {error_msg}")
        return {
            "success": False,
            "status": "FAILED",
            "error_message": error_msg,
            "email_id": None,
        }

    msg, message_id = _build_mime_message(smtp_user, recipient, subject, text_content)

    print(f"[EMAIL] Sending via Gmail SMTP ({smtp_host}:{smtp_port}) to {recipient}...")
    try:
        context = ssl.create_default_context()
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            server.ehlo()
            server.starttls(context=context)
            server.ehlo()
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)

        print(f"[EMAIL] Sent successfully via Gmail SMTP to {recipient}")
        return {
            "success": True,
            "status": "SENT",
            "email_id": message_id,
            "error_message": None,
        }
    except smtplib.SMTPAuthenticationError:
        err_msg = "Gmail SMTP authentication failed. Check SMTP_USER and Gmail App Password in backend/.env."
        print(f"[EMAIL] FAILED for {recipient}: {err_msg}")
        return {
            "success": False,
            "status": "FAILED",
            "error_message": err_msg,
            "email_id": None,
        }
    except smtplib.SMTPException as e:
        err_msg = f"SMTP error: {str(e)}"
        print(f"[EMAIL] FAILED for {recipient}: {err_msg}")
        return {
            "success": False,
            "status": "FAILED",
            "error_message": err_msg,
            "email_id": None,
        }
    except Exception as ex:
        err_msg = f"Network/SMTP Error: {str(ex)}"
        print(f"[EMAIL] FAILED for {recipient}: {err_msg}")
        return {
            "success": False,
            "status": "FAILED",
            "error_message": err_msg,
            "email_id": None,
        }


def send_email(to_email: str, subject: str, text_content: str) -> Dict[str, Any]:
    """Dispatches email via active provider (Gmail SMTP STARTTLS or preserved Gmail OAuth2 API)."""
    mode = get_email_transport_mode()
    if mode == "smtp":
        return send_smtp_email(to_email=to_email, subject=subject, text_content=text_content)
    if mode == "auto":
        if is_oauth2_configured():
            return send_gmail_oauth2_email(to_email=to_email, subject=subject, text_content=text_content)
        return send_smtp_email(to_email=to_email, subject=subject, text_content=text_content)
    return send_gmail_oauth2_email(to_email=to_email, subject=subject, text_content=text_content)

def _compute_overall_email_status(
    student_status: str,
    parent_status: str,
    first_error: Optional[str] = None
) -> str:
    statuses = [student_status, parent_status]
    sent_count = sum(1 for s in statuses if s == "SENT")
    failed_count = sum(1 for s in statuses if s == "FAILED")

    if sent_count == 2:
        return "SENT (2/2 Recipients)"
    if sent_count > 0:
        return f"PARTIAL ({sent_count} Sent, {failed_count} Failed)"
    if failed_count > 0:
        err_summary = first_error or "Provider Error"
        return f"FAILED ({err_summary[:45]})"
    return "NOT_SENT (No valid email registered)"


def _refresh_attendance_email_status(db, attendance_record) -> Dict[str, str]:
    """Recomputes attendance.email_status from the latest STUDENT and PARENT logs."""
    from models import EmailLog

    latest_by_type = {}
    logs = (
        db.query(EmailLog)
        .filter(EmailLog.attendance_id == attendance_record.id)
        .order_by(EmailLog.id.desc())
        .all()
    )
    for log in logs:
        if log.email_type in ("STUDENT", "PARENT") and log.email_type not in latest_by_type:
            latest_by_type[log.email_type] = log

    student_log = latest_by_type.get("STUDENT")
    parent_log = latest_by_type.get("PARENT")

    student_status = student_log.status if student_log else "NOT_SENT"
    parent_status = parent_log.status if parent_log else "NOT_SENT"

    first_error = None
    for lg in (student_log, parent_log):
        if lg and lg.status == "FAILED" and lg.error_message:
            first_error = f"{lg.email_type} ({lg.recipient_email}): {lg.error_message}"
            break

    overall = _compute_overall_email_status(student_status, parent_status, first_error)
    attendance_record.email_status = overall
    db.commit()
    return {
        "overall_status": overall,
        "student_email_status": student_status,
        "parent_email_status": parent_status,
    }


def _dispatch_single_attendance_recipient(
    db,
    attendance_record,
    student_record,
    email_type: str,
    recipient_addr: str,
) -> Dict[str, Any]:
    """Sends either STUDENT or PARENT notification with duplicate prevention and error logging."""
    from models import EmailLog

    # Duplicate check: never resend if this attendance event already succeeded for this recipient type
    already_sent = (
        db.query(EmailLog)
        .filter(
            EmailLog.attendance_id == attendance_record.id,
            EmailLog.email_type == email_type,
            EmailLog.status == "SENT",
        )
        .first()
    )
    if already_sent:
        return {
            "status": "SENT",
            "skipped_duplicate": True,
            "error_message": None,
            "log": already_sent,
        }

    addr_clean = (recipient_addr or "").strip()
    if not addr_clean:
        err_msg = f"No {email_type.lower()} email address registered."
        log_entry = EmailLog(
            attendance_id=attendance_record.id,
            recipient_email="N/A",
            email_type=email_type,
            status="NOT_SENT",
            sent_at=datetime.now(),
            error_message=err_msg,
        )
        db.add(log_entry)
        db.commit()
        db.refresh(log_entry)
        return {"status": "NOT_SENT", "skipped_duplicate": False, "error_message": err_msg, "log": log_entry}

    if not is_valid_email(addr_clean):
        err_msg = f"Invalid {email_type.lower()} email address format: '{addr_clean}'"
        log_entry = EmailLog(
            attendance_id=attendance_record.id,
            recipient_email=addr_clean,
            email_type=email_type,
            status="FAILED",
            sent_at=datetime.now(),
            error_message=err_msg,
        )
        db.add(log_entry)
        db.commit()
        db.refresh(log_entry)
        return {"status": "FAILED", "skipped_duplicate": False, "error_message": err_msg, "log": log_entry}

    student_name = student_record.name if student_record else (attendance_record.student_name or "Student")
    roll_number = student_record.roll_number if student_record else (attendance_record.roll_number or "N/A")
    department = student_record.department if student_record else (attendance_record.department or "N/A")
    year = student_record.year if student_record else (attendance_record.year or "N/A")

    if email_type == "PARENT":
        content = generate_parent_attendance_email(
            student_name=student_name,
            student_id=roll_number,
            department=department,
            year=year,
            date=attendance_record.date,
            time=attendance_record.time,
            status=attendance_record.status,
        )
    else:
        content = generate_student_attendance_email(
            student_name=student_name,
            student_id=roll_number,
            department=department,
            year=year,
            date=attendance_record.date,
            time=attendance_record.time,
            status=attendance_record.status,
        )

    res = send_email(
        to_email=addr_clean,
        subject=content["subject"],
        text_content=content["body"],
    )

    status_flag = "SENT" if res["success"] else "FAILED"
    log_entry = EmailLog(
        attendance_id=attendance_record.id,
        recipient_email=addr_clean,
        email_type=email_type,
        status=status_flag,
        sent_at=datetime.now(),
        error_message=res.get("error_message"),
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)

    return {
        "status": status_flag,
        "skipped_duplicate": False,
        "error_message": res.get("error_message"),
        "email_id": res.get("email_id"),
        "log": log_entry,
    }


def send_attendance_notification_flow(
    db,
    attendance_record,
    student_record
) -> Dict[str, Any]:
    """
    Executes the complete attendance notification flow after attendance is saved to SQLite:
    1. Reads student and parent email addresses from the student record.
    2. Dispatches separate professional emails to Student and Parent (with duplicate check).
    3. Records separate delivery statuses in SQLite `email_logs` table.
    4. Updates `attendance.email_status`.
    """
    student_name = student_record.name
    roll_number = student_record.roll_number
    student_email = (student_record.student_email or "").strip()
    parent_email = (student_record.parent_email or "").strip()

    print(f"[EMAIL] Preparing notification for {student_name} ({roll_number})")
    print(f"[EMAIL] Student recipient: {student_email or 'MISSING'}")
    print(f"[EMAIL] Parent recipient: {parent_email or 'MISSING'}")

    results = {}
    errors = []

    for email_type, recipient_addr in [("STUDENT", student_email), ("PARENT", parent_email)]:
        res = _dispatch_single_attendance_recipient(
            db=db,
            attendance_record=attendance_record,
            student_record=student_record,
            email_type=email_type,
            recipient_addr=recipient_addr,
        )
        results[email_type] = res
        if res["status"] != "SENT" and res.get("error_message"):
            errors.append(f"{email_type} ({recipient_addr or 'N/A'}): {res['error_message']}")

    summary = _refresh_attendance_email_status(db, attendance_record)

    sent_count = sum(1 for r in results.values() if r["status"] == "SENT")
    failed_count = sum(1 for r in results.values() if r["status"] == "FAILED")

    return {
        "success": sent_count > 0,
        "status": summary["overall_status"],
        "student_email_status": summary["student_email_status"],
        "parent_email_status": summary["parent_email_status"],
        "sent_count": sent_count,
        "failed_count": failed_count,
        "errors": errors,
    }


def retry_email_log_flow(db, log_id: int) -> Dict[str, Any]:
    """Retries a previously failed or unsent email_logs entry safely without duplicating SENT notifications."""
    from models import EmailLog, Attendance, Student

    log_entry = db.query(EmailLog).filter(EmailLog.id == log_id).first()
    if not log_entry:
        return {"found": False, "success": False, "message": f"Email log #{log_id} not found."}

    if log_entry.status == "SENT":
        return {
            "found": True,
            "success": True,
            "already_sent": True,
            "message": f"Email log #{log_id} was already delivered.",
            "status": "SENT",
        }

    # Test email retry
    if log_entry.email_type == "TEST" or log_entry.attendance_id is None:
        if not is_valid_email(log_entry.recipient_email):
            return {
                "found": True,
                "success": False,
                "already_sent": False,
                "message": f"Invalid recipient email: {log_entry.recipient_email}",
                "status": "FAILED",
            }
        res = send_test_email_flow(log_entry.recipient_email, db)
        return {
            "found": True,
            "success": res["success"],
            "already_sent": False,
            "message": (
                f"Test email resent successfully to {log_entry.recipient_email}."
                if res["success"]
                else (res.get("error_message") or "Retry failed.")
            ),
            "status": "SENT" if res["success"] else "FAILED",
            "error": res.get("error_message"),
        }

    attendance_record = db.query(Attendance).filter(Attendance.id == log_entry.attendance_id).first()
    if not attendance_record:
        return {
            "found": True,
            "success": False,
            "already_sent": False,
            "message": f"Attendance record #{log_entry.attendance_id} no longer exists.",
            "status": "FAILED",
        }

    student_record = (
        db.query(Student).filter(Student.id == attendance_record.student_id).first()
        if attendance_record.student_id
        else None
    )

    # Use current student email if available, falling back to logged recipient email
    target_email = log_entry.recipient_email
    if student_record:
        if log_entry.email_type == "STUDENT" and (student_record.student_email or "").strip():
            target_email = student_record.student_email.strip()
        elif log_entry.email_type == "PARENT" and (student_record.parent_email or "").strip():
            target_email = student_record.parent_email.strip()
    if target_email == "N/A":
        target_email = ""

    dispatch_res = _dispatch_single_attendance_recipient(
        db=db,
        attendance_record=attendance_record,
        student_record=student_record,
        email_type=log_entry.email_type,
        recipient_addr=target_email,
    )
    _refresh_attendance_email_status(db, attendance_record)

    if dispatch_res.get("skipped_duplicate"):
        return {
            "found": True,
            "success": True,
            "already_sent": True,
            "message": f"{log_entry.email_type} notification for attendance #{attendance_record.id} was already delivered.",
            "status": "SENT",
        }

    return {
        "found": True,
        "success": dispatch_res["status"] == "SENT",
        "already_sent": False,
        "message": (
            f"Retried {log_entry.email_type} email to {target_email} successfully."
            if dispatch_res["status"] == "SENT"
            else (dispatch_res.get("error_message") or "Retry failed.")
        ),
        "status": dispatch_res["status"],
        "error": dispatch_res.get("error_message"),
    }

def send_test_email_flow(recipient_email: str, db=None) -> Dict[str, Any]:
    """
    Sends a test verification email via the active Gmail provider and logs attempt into SQLite.
    """
    from models import EmailLog

    recipient = recipient_email.strip()
    subject = "Test Email - Department Attendance System"
    provider_label = get_email_system_status()["active_provider"]
    body = f"This is a test email from the Sahyadri Polytechnic Smart Attendance System ({provider_label})."

    print(f"[EMAIL TEST] Preparing test email to: {recipient}")
    res = send_email(
        to_email=recipient,
        subject=subject,
        text_content=body
    )

    status_flag = "SENT" if res["success"] else "FAILED"

    if db:
        try:
            log_entry = EmailLog(
                attendance_id=None,
                recipient_email=recipient,
                email_type="TEST",
                status=status_flag,
                sent_at=datetime.now(),
                error_message=res.get("error_message")
            )
            db.add(log_entry)
            db.commit()
        except Exception as e:
            print(f"[EMAIL TEST] Error recording test log to DB: {e}")

    return res
