"""Temporary Gmail SMTP STARTTLS diagnostic script (no email sent)."""

import os
import socket
import ssl
import smtplib
import sys
from dotenv import load_dotenv


def format_smtp_response(code: int, message: bytes) -> str:
    """Format an smtplib (code, bytes_message) response cleanly."""
    text = message.decode("utf-8", errors="replace") if isinstance(message, (bytes, bytearray)) else str(message)
    return f"Code {code}: {text}"


def main() -> int:
    base_dir = os.path.dirname(os.path.abspath(__file__))
    env_path = os.path.join(base_dir, ".env")

    if not os.path.exists(env_path):
        print(f"[ERROR] .env file not found at: {env_path}")
        return 1

    load_dotenv(env_path, override=True)

    smtp_host = (os.getenv("SMTP_HOST") or "smtp.gmail.com").strip() or "smtp.gmail.com"
    raw_port = (os.getenv("SMTP_PORT") or "587").strip() or "587"
    try:
        smtp_port = int(raw_port)
    except ValueError:
        smtp_port = 587

    smtp_user = (os.getenv("SMTP_USER") or "").strip()
    smtp_pass = (os.getenv("SMTP_PASS") or "").strip()
    if smtp_host.lower() == "smtp.gmail.com":
        smtp_pass = "".join(smtp_pass.split())

    print("=== Gmail SMTP STARTTLS Diagnostic ===")
    print(f"Loaded env file: {env_path}")
    print(f"Target host: {smtp_host}:{smtp_port} (timeout=20s)")
    print(f"SMTP_USER configured: {'YES' if smtp_user else 'NO'}")
    print(f"SMTP_PASS configured: {'YES' if smtp_pass else 'NO'}")

    if not smtp_user or not smtp_pass:
        print("[ERROR] SMTP_USER or SMTP_PASS is empty in backend/.env. Set both before running this test.")
        return 1

    server: smtplib.SMTP | None = None
    try:
        print(f"\n[1/4] Connecting to {smtp_host}:{smtp_port}...")
        server = smtplib.SMTP(smtp_host, smtp_port, timeout=20)

        print("[2/4] Sending initial EHLO...")
        ehlo_code, ehlo_msg = server.ehlo()
        print("EHLO response (pre-TLS):")
        print(format_smtp_response(ehlo_code, ehlo_msg))

        print("\n[3/4] Starting TLS via STARTTLS (ssl.create_default_context)...")
        tls_context = ssl.create_default_context()
        tls_code, tls_msg = server.starttls(context=tls_context)
        print("STARTTLS response:")
        print(format_smtp_response(tls_code, tls_msg))

        print("\n[4/4] Sending EHLO after STARTTLS...")
        ehlo_tls_code, ehlo_tls_msg = server.ehlo()
        print("EHLO response (post-TLS):")
        print(format_smtp_response(ehlo_tls_code, ehlo_tls_msg))

        print("\n[AUTH] Authenticating with SMTP_USER and SMTP_PASS...")
        auth_code, auth_msg = server.login(smtp_user, smtp_pass)
        print(f"Authentication succeeded: YES ({format_smtp_response(auth_code, auth_msg)})")
        print("No email was sent.")
        return 0

    except socket.timeout as exc:
        print(f"\n[FAIL - socket.timeout] Connection or read timed out after 20s: {exc}")
        return 1
    except ssl.SSLError as exc:
        print(f"\n[FAIL - ssl.SSLError] TLS handshake/certificate error: {exc}")
        return 1
    except smtplib.SMTPConnectError as exc:
        print(f"\n[FAIL - smtplib.SMTPConnectError] Failed to establish SMTP connection: {exc}")
        return 1
    except smtplib.SMTPHeloError as exc:
        print(f"\n[FAIL - smtplib.SMTPHeloError] Server refused EHLO/HELO: {exc}")
        return 1
    except smtplib.SMTPAuthenticationError as exc:
        err_detail = exc.smtp_error.decode("utf-8", errors="replace") if isinstance(exc.smtp_error, (bytes, bytearray)) else str(exc.smtp_error)
        print("\nAuthentication succeeded: NO")
        print(f"[FAIL - smtplib.SMTPAuthenticationError] Code {exc.smtp_code}: {err_detail}")
        return 1
    except smtplib.SMTPServerDisconnected as exc:
        print(f"\n[FAIL - smtplib.SMTPServerDisconnected] Server disconnected unexpectedly: {exc}")
        return 1
    except smtplib.SMTPException as exc:
        print(f"\n[FAIL - smtplib.SMTPException] SMTP protocol error: {exc}")
        return 1
    except OSError as exc:
        print(f"\n[FAIL - OSError] Network/socket error: {exc}")
        return 1
    finally:
        if server is not None:
            try:
                quit_code, quit_msg = server.quit()
                print(f"\n[CLOSE] Connection closed safely via quit() -> {format_smtp_response(quit_code, quit_msg)}")
            except (smtplib.SMTPException, OSError):
                # Server may already be closed after an error; ensure socket is closed.
                try:
                    server.close()
                except Exception:
                    pass


if __name__ == "__main__":
    sys.exit(main())
