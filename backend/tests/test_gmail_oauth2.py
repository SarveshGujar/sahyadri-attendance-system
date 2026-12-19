import base64
import contextlib
import io
import os
import sys
import unittest
from email import message_from_bytes
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

import email_service  # noqa: E402
import main  # noqa: E402
from database import Base, get_db  # noqa: E402
from models import Attendance, EmailLog, Student  # noqa: E402


FAKE_CLIENT_ID = "1234567890-fakeclient.apps.googleusercontent.com"
FAKE_CLIENT_SECRET = "GOCSPX-fake-client-secret-do-not-leak"
FAKE_REFRESH_TOKEN = "1//0g-fake-refresh-token-do-not-leak"
FAKE_ACCESS_TOKEN = "ya29.fake-access-token-do-not-leak"
FAKE_SMTP_PASS = "fake-smtp-pass-do-not-leak"


def _make_mock_response(status_code: int, json_body: dict) -> MagicMock:
    resp = MagicMock()
    resp.status_code = status_code
    resp.json.return_value = json_body
    return resp


class GmailOAuth2Tests(unittest.TestCase):
    def setUp(self):
        self._env_patch = patch.dict(
            os.environ,
            {
                "EMAIL_TRANSPORT_MODE": "oauth2",
                "GMAIL_SENDER_EMAIL": "sender@example.com",
                "GOOGLE_CLIENT_ID": FAKE_CLIENT_ID,
                "GOOGLE_CLIENT_SECRET": FAKE_CLIENT_SECRET,
                "GOOGLE_REFRESH_TOKEN": FAKE_REFRESH_TOKEN,
                "GOOGLE_TOKEN_URI": "https://oauth2.googleapis.com/token",
                "SMTP_HOST": "smtp.gmail.com",
                "SMTP_PORT": "587",
                "SMTP_USER": "sender@example.com",
                "SMTP_PASS": FAKE_SMTP_PASS,
            },
            clear=False,
        )
        self._env_patch.start()

        self.engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(bind=self.engine)
        self.TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)

    def tearDown(self):
        main.app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=self.engine)
        self.engine.dispose()
        self._env_patch.stop()

    def test_missing_oauth2_credentials_fails_safely(self):
        with patch.dict(
            os.environ,
            {
                "GOOGLE_CLIENT_ID": "",
                "GOOGLE_CLIENT_SECRET": "",
                "GOOGLE_REFRESH_TOKEN": "",
            },
        ):
            with patch("email_service.requests.post") as mock_post:
                res = email_service.send_gmail_oauth2_email(
                    to_email="student@example.com",
                    subject="Test",
                    text_content="Body",
                )
        self.assertFalse(res["success"])
        self.assertEqual(res["status"], "FAILED")
        self.assertIn("not configured", res["error_message"])
        mock_post.assert_not_called()

    def test_send_gmail_oauth2_success_and_no_secret_logging(self):
        def fake_post(url, **kwargs):
            if url == "https://oauth2.googleapis.com/token":
                self.assertEqual(kwargs["data"]["grant_type"], "refresh_token")
                self.assertEqual(kwargs["data"]["client_id"], FAKE_CLIENT_ID)
                self.assertEqual(kwargs["data"]["client_secret"], FAKE_CLIENT_SECRET)
                self.assertEqual(kwargs["data"]["refresh_token"], FAKE_REFRESH_TOKEN)
                return _make_mock_response(200, {"access_token": FAKE_ACCESS_TOKEN, "expires_in": 3599})
            if url == email_service.GMAIL_API_SEND_URL:
                self.assertEqual(kwargs["headers"]["Authorization"], f"Bearer {FAKE_ACCESS_TOKEN}")
                raw_bytes = base64.urlsafe_b64decode(kwargs["json"]["raw"].encode("ascii"))
                parsed = message_from_bytes(raw_bytes)
                self.assertEqual(parsed["To"], "student@example.com")
                self.assertEqual(parsed["Subject"], "Attendance Recorded Successfully")
                self.assertIn("sender@example.com", parsed["From"])
                self.assertIn("Hello Student", parsed.get_payload(decode=True).decode("utf-8"))
                return _make_mock_response(200, {"id": "gmail-msg-123", "labelIds": ["SENT"]})
            raise AssertionError(f"Unexpected URL: {url}")

        stdout_buf = io.StringIO()
        with patch("email_service.requests.post", side_effect=fake_post):
            with contextlib.redirect_stdout(stdout_buf):
                email_service.print_startup_diagnostics()
                res = email_service.send_gmail_oauth2_email(
                    to_email="student@example.com",
                    subject="Attendance Recorded Successfully",
                    text_content="Hello Student",
                )

        logs_output = stdout_buf.getvalue()
        self.assertTrue(res["success"])
        self.assertEqual(res["status"], "SENT")
        self.assertEqual(res["email_id"], "gmail-msg-123")
        for secret in (FAKE_CLIENT_SECRET, FAKE_REFRESH_TOKEN, FAKE_ACCESS_TOKEN, FAKE_SMTP_PASS):
            self.assertNotIn(secret, logs_output)
            self.assertNotIn(secret, str(res))

    def test_oauth2_token_refresh_error_and_api_error(self):
        with patch(
            "email_service.requests.post",
            return_value=_make_mock_response(
                400, {"error": "invalid_grant", "error_description": "Token has been expired or revoked."}
            ),
        ):
            res_token_err = email_service.send_gmail_oauth2_email(
                to_email="student@example.com",
                subject="Subject",
                text_content="Body",
            )
        self.assertFalse(res_token_err["success"])
        self.assertEqual(res_token_err["status"], "FAILED")
        self.assertIn("invalid_grant", res_token_err["error_message"])

        def api_fail_post(url, **kwargs):
            if url == "https://oauth2.googleapis.com/token":
                return _make_mock_response(200, {"access_token": FAKE_ACCESS_TOKEN})
            return _make_mock_response(403, {"error": {"message": "Insufficient Permission"}})

        with patch("email_service.requests.post", side_effect=api_fail_post):
            res_api_err = email_service.send_gmail_oauth2_email(
                to_email="student@example.com",
                subject="Subject",
                text_content="Body",
            )
        self.assertFalse(res_api_err["success"])
        self.assertEqual(res_api_err["status"], "FAILED")
        self.assertIn("Insufficient Permission", res_api_err["error_message"])

    def test_attendance_flow_duplicate_prevention_and_retry(self):
        db = self.TestingSessionLocal()
        try:
            student = Student(
                roll_number="CO-101",
                name="Aarav Patil",
                department="Computer Engineering",
                year="2nd Year",
                student_email="aarav@example.com",
                parent_email="parent.aarav@example.com",
            )
            db.add(student)
            db.commit()
            db.refresh(student)

            attendance = Attendance(
                student_id=student.id,
                student_name=student.name,
                roll_number=student.roll_number,
                department=student.department,
                year=student.year,
                date="2026-12-18",
                time="09:30:00",
                status="Present",
                email_status="Pending",
            )
            db.add(attendance)
            db.commit()
            db.refresh(attendance)

            send_call_count = {"count": 0}

            def first_dispatch_post(url, **kwargs):
                if url == "https://oauth2.googleapis.com/token":
                    return _make_mock_response(200, {"access_token": FAKE_ACCESS_TOKEN})
                send_call_count["count"] += 1
                # Fail first recipient (STUDENT), succeed second recipient (PARENT)
                if send_call_count["count"] == 1:
                    return _make_mock_response(500, {"error": {"message": "Transient backend error"}})
                return _make_mock_response(200, {"id": "gmail-parent-1"})

            with patch("email_service.requests.post", side_effect=first_dispatch_post):
                summary = email_service.send_attendance_notification_flow(db, attendance, student)

            self.assertEqual(summary["student_email_status"], "FAILED")
            self.assertEqual(summary["parent_email_status"], "SENT")
            self.assertEqual(summary["status"], "PARTIAL (1 Sent, 1 Failed)")

            logs = db.query(EmailLog).order_by(EmailLog.id.asc()).all()
            self.assertEqual(len(logs), 2)
            student_log = logs[0]
            parent_log = logs[1]
            self.assertEqual(student_log.email_type, "STUDENT")
            self.assertEqual(student_log.status, "FAILED")
            self.assertEqual(parent_log.email_type, "PARENT")
            self.assertEqual(parent_log.status, "SENT")

            # Duplicate check: PARENT must NOT be sent again; STUDENT retries and succeeds
            retry_send_count = {"count": 0}

            def retry_dispatch_post(url, **kwargs):
                if url == "https://oauth2.googleapis.com/token":
                    return _make_mock_response(200, {"access_token": FAKE_ACCESS_TOKEN})
                retry_send_count["count"] += 1
                return _make_mock_response(200, {"id": "gmail-student-retry"})

            with patch("email_service.requests.post", side_effect=retry_dispatch_post):
                retry_res = email_service.retry_email_log_flow(db, student_log.id)
                self.assertTrue(retry_res["success"])
                self.assertEqual(retry_res["status"], "SENT")

                # Re-running full flow should skip both STUDENT and PARENT as duplicates
                dup_summary = email_service.send_attendance_notification_flow(db, attendance, student)
                self.assertEqual(dup_summary["status"], "SENT (2/2 Recipients)")

                # Retrying an already SENT log should return already_sent=True without API calls
                parent_retry = email_service.retry_email_log_flow(db, parent_log.id)
                self.assertTrue(parent_retry["already_sent"])

            self.assertEqual(retry_send_count["count"], 1)
        finally:
            db.close()

    def test_fastapi_endpoints_safe_status_and_mocked_test_email(self):
        def override_get_db():
            db = self.TestingSessionLocal()
            try:
                yield db
            finally:
                db.close()

        main.app.dependency_overrides[get_db] = override_get_db
        client = TestClient(main.app)

        cfg = client.get("/api/email/config").json()
        self.assertTrue(cfg["email_configured"])
        self.assertTrue(cfg["oauth2_configured"])
        self.assertEqual(cfg["active_provider"], "Gmail API (OAuth2)")
        self.assertTrue(cfg["google_client_id_configured"])
        self.assertTrue(cfg["google_client_secret_configured"])
        self.assertTrue(cfg["google_refresh_token_configured"])

        health_email = client.get("/api/health").json()["email_system"]
        self.assertTrue(health_email["oauth2_configured"])

        def mock_test_post(url, **kwargs):
            if url == "https://oauth2.googleapis.com/token":
                return _make_mock_response(200, {"access_token": FAKE_ACCESS_TOKEN})
            return _make_mock_response(200, {"id": "gmail-test-001"})

        with patch("email_service.requests.post", side_effect=mock_test_post):
            test_resp = client.post("/api/email/test", json={"recipient_email": "verify@example.com"}).json()

        self.assertTrue(test_resp["success"])
        self.assertEqual(test_resp["provider_status"], "SENT")
        self.assertEqual(test_resp["email_id"], "gmail-test-001")

        # Verify no secrets appear in any API output
        combined = f"{cfg} {health_email} {test_resp}"
        for secret in (FAKE_CLIENT_SECRET, FAKE_REFRESH_TOKEN, FAKE_ACCESS_TOKEN, FAKE_SMTP_PASS):
            self.assertNotIn(secret, combined)

    def test_smtp_implementation_preserved(self):
        with patch.dict(os.environ, {"EMAIL_TRANSPORT_MODE": "smtp"}):
            with patch("email_service.send_smtp_email", return_value={"success": True, "status": "SENT"}) as mock_smtp:
                res = email_service.send_email("a@example.com", "Subj", "Body")
        self.assertTrue(res["success"])
        mock_smtp.assert_called_once_with(to_email="a@example.com", subject="Subj", text_content="Body")

    def test_smtp_starttls_and_gmail_app_password_normalization(self):
        spaced_fake_pass = "abcd efgh ijkl mnop"
        with patch.dict(
            os.environ,
            {
                "EMAIL_TRANSPORT_MODE": "smtp",
                "SMTP_HOST": "smtp.gmail.com",
                "SMTP_PORT": "587",
                "SMTP_USER": "sender@example.com",
                "SMTP_PASS": spaced_fake_pass,
            },
        ):
            host, port, user, password = email_service.get_smtp_config()
            self.assertEqual((host, port, user, password), ("smtp.gmail.com", 587, "sender@example.com", "abcdefghijklmnop"))

            status = email_service.get_email_system_status()
            self.assertEqual(status["transport_mode"], "smtp")
            self.assertTrue(status["email_configured"])
            self.assertTrue(status["smtp_configured"])
            self.assertEqual(status["active_provider"], "Gmail SMTP (smtp.gmail.com:587 STARTTLS)")

            mock_server = MagicMock()
            mock_smtp_cm = MagicMock()
            mock_smtp_cm.__enter__.return_value = mock_server
            mock_smtp_cm.__exit__.return_value = False

            stdout_buf = io.StringIO()
            with patch("email_service.smtplib.SMTP", return_value=mock_smtp_cm) as mock_smtp_cls:
                with contextlib.redirect_stdout(stdout_buf):
                    email_service.print_startup_diagnostics()
                    res = email_service.send_email(
                        to_email="student@example.com",
                        subject="Attendance Recorded Successfully",
                        text_content="Body",
                    )

            self.assertTrue(res["success"])
            self.assertEqual(res["status"], "SENT")
            mock_smtp_cls.assert_called_once_with("smtp.gmail.com", 587, timeout=15)
            mock_server.starttls.assert_called_once()
            mock_server.login.assert_called_once_with("sender@example.com", "abcdefghijklmnop")
            mock_server.send_message.assert_called_once()
            sent_msg = mock_server.send_message.call_args.args[0]
            self.assertIn("sender@example.com", sent_msg["From"])
            self.assertEqual(sent_msg["To"], "student@example.com")
            self.assertNotIn(spaced_fake_pass, stdout_buf.getvalue())
            self.assertNotIn("abcdefghijklmnop", stdout_buf.getvalue())

    def test_smtp_attendance_notifications_to_student_and_parent(self):
        db = self.TestingSessionLocal()
        try:
            student = Student(
                roll_number="CO-202",
                name="Riya Kulkarni",
                department="Computer Engineering",
                year="1st Year",
                student_email="riya@example.com",
                parent_email="parent.riya@example.com",
            )
            db.add(student)
            db.commit()
            db.refresh(student)

            attendance = Attendance(
                student_id=student.id,
                student_name=student.name,
                roll_number=student.roll_number,
                department=student.department,
                year=student.year,
                date="2026-12-19",
                time="09:15:00",
                status="Present",
                email_status="Pending",
            )
            db.add(attendance)
            db.commit()
            db.refresh(attendance)

            mock_server = MagicMock()
            mock_smtp_cm = MagicMock()
            mock_smtp_cm.__enter__.return_value = mock_server
            mock_smtp_cm.__exit__.return_value = False

            with patch.dict(
                os.environ,
                {
                    "EMAIL_TRANSPORT_MODE": "smtp",
                    "SMTP_HOST": "smtp.gmail.com",
                    "SMTP_PORT": "587",
                    "SMTP_USER": "sender@example.com",
                    "SMTP_PASS": FAKE_SMTP_PASS,
                },
            ):
                with patch("email_service.smtplib.SMTP", return_value=mock_smtp_cm):
                    summary = email_service.send_attendance_notification_flow(db, attendance, student)

            self.assertTrue(summary["success"])
            self.assertEqual(summary["student_email_status"], "SENT")
            self.assertEqual(summary["parent_email_status"], "SENT")
            self.assertEqual(summary["status"], "SENT (2/2 Recipients)")
            self.assertEqual(mock_server.send_message.call_count, 2)
            recipients = [call.args[0]["To"] for call in mock_server.send_message.call_args_list]
            self.assertEqual(recipients, ["riya@example.com", "parent.riya@example.com"])
        finally:
            db.close()


if __name__ == "__main__":
    unittest.main()
