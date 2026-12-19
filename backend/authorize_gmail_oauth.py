"""One-time Gmail API OAuth2 authorization helper for Sahyadri Attendance System.

Starts a temporary loopback HTTP server, opens Google's OAuth2 consent screen for
`https://www.googleapis.com/auth/gmail.send`, exchanges the authorization code for a
refresh token, and writes credentials into `backend/.env` without printing secrets.
"""

import argparse
import base64
import hashlib
import html
import http.server
import json
import os
import secrets
import sys
import threading
import urllib.parse
import webbrowser
from typing import Dict, Optional, Tuple

import requests
from dotenv import load_dotenv, set_key

GMAIL_SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send"
GOOGLE_AUTH_URI = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URI = "https://oauth2.googleapis.com/token"


def _generate_pkce_pair() -> Tuple[str, str]:
    verifier = base64.urlsafe_b64encode(secrets.token_bytes(32)).decode("ascii").rstrip("=")
    digest = hashlib.sha256(verifier.encode("ascii")).digest()
    challenge = base64.urlsafe_b64encode(digest).decode("ascii").rstrip("=")
    return verifier, challenge


def _load_client_from_json(json_path: str) -> Tuple[str, str, str]:
    with open(json_path, "r", encoding="utf-8") as fh:
        raw = json.load(fh)
    section = raw.get("installed") or raw.get("web") or {}
    client_id = (section.get("client_id") or "").strip()
    client_secret = (section.get("client_secret") or "").strip()
    token_uri = (section.get("token_uri") or GOOGLE_TOKEN_URI).strip()
    if not client_id or not client_secret:
        raise ValueError("JSON file does not contain 'installed' or 'web' client_id/client_secret.")
    return client_id, client_secret, token_uri


def main() -> int:
    parser = argparse.ArgumentParser(description="Authorize Gmail OAuth2 and store refresh token in backend/.env")
    parser.add_argument(
        "--client-secrets",
        dest="client_secrets",
        help="Optional path to Google Cloud downloaded OAuth client JSON file",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=8085,
        help="Local loopback callback port (default: 8085; falls back to free port if busy)",
    )
    parser.add_argument(
        "--no-browser",
        action="store_true",
        help="Do not automatically open a browser; print the authorization URL instead",
    )
    args = parser.parse_args()

    base_dir = os.path.dirname(os.path.abspath(__file__))
    env_path = os.path.join(base_dir, ".env")
    if not os.path.exists(env_path):
        print(f"[ERROR] Missing {env_path}")
        return 1

    load_dotenv(env_path, override=True)

    client_id = (os.getenv("GOOGLE_CLIENT_ID") or "").strip()
    client_secret = (os.getenv("GOOGLE_CLIENT_SECRET") or "").strip()
    token_uri = (os.getenv("GOOGLE_TOKEN_URI") or GOOGLE_TOKEN_URI).strip()
    sender_email = (os.getenv("GMAIL_SENDER_EMAIL") or os.getenv("SMTP_USER") or "").strip()

    if args.client_secrets:
        try:
            client_id, client_secret, token_uri = _load_client_from_json(args.client_secrets)
        except Exception as exc:
            print(f"[ERROR] Failed to read client secrets JSON: {exc}")
            return 1

    if not client_id or not client_secret:
        print(
            "[ERROR] GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are required.\n"
            "Either enter them in backend/.env or pass --client-secrets path\\to\\client_secret.json"
        )
        return 1

    state = secrets.token_urlsafe(24)
    code_verifier, code_challenge = _generate_pkce_pair()
    result: Dict[str, Optional[str]] = {"code": None, "error": None, "state": None}
    done_event = threading.Event()

    class OAuthCallbackHandler(http.server.BaseHTTPRequestHandler):
        def log_message(self, format, *log_args):  # noqa: A002
            return

        def do_GET(self):
            parsed = urllib.parse.urlparse(self.path)
            if parsed.path != "/oauth2callback":
                self.send_response(404)
                self.end_headers()
                return

            params = urllib.parse.parse_qs(parsed.query)
            result["state"] = (params.get("state") or [None])[0]
            result["code"] = (params.get("code") or [None])[0]
            result["error"] = (params.get("error") or [None])[0]

            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            if result["error"]:
                safe_err = html.escape(result["error"])
                body = f"<h3>Authorization failed: {safe_err}</h3><p>You may close this tab.</p>"
            else:
                body = (
                    "<h3>Gmail OAuth2 Authorization Received</h3>"
                    "<p>You can close this browser tab and return to PowerShell.</p>"
                )
            self.wfile.write(body.encode("utf-8"))
            done_event.set()

    try:
        httpd = http.server.HTTPServer(("127.0.0.1", args.port), OAuthCallbackHandler)
    except OSError:
        httpd = http.server.HTTPServer(("127.0.0.1", 0), OAuthCallbackHandler)

    actual_port = httpd.server_address[1]
    redirect_uri = f"http://127.0.0.1:{actual_port}/oauth2callback"

    auth_params = {
        "client_id": client_id,
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": GMAIL_SEND_SCOPE,
        "access_type": "offline",
        "prompt": "consent",
        "state": state,
        "code_challenge": code_challenge,
        "code_challenge_method": "S256",
    }
    if sender_email:
        auth_params["login_hint"] = sender_email

    auth_url = f"{GOOGLE_AUTH_URI}?{urllib.parse.urlencode(auth_params)}"

    server_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    server_thread.start()

    print("=== Gmail OAuth2 One-Time Authorization ===")
    print(f"Callback URL: {redirect_uri}")
    if sender_email:
        print(f"Account hint: {sender_email}")
    print("\nOpen this URL in your browser and approve Gmail send permission:\n")
    print(auth_url)
    print("\nWaiting for Google OAuth2 callback (timeout: 5 minutes)...")

    if not args.no_browser:
        try:
            webbrowser.open(auth_url)
        except Exception:
            pass

    received = done_event.wait(timeout=300)
    httpd.shutdown()
    httpd.server_close()

    if not received:
        print("[ERROR] Timed out waiting for OAuth2 callback.")
        return 1
    if result["error"]:
        print(f"[ERROR] Google returned an OAuth error: {result['error']}")
        return 1
    if result["state"] != state or not result["code"]:
        print("[ERROR] Invalid OAuth state or missing authorization code.")
        return 1

    token_resp = requests.post(
        token_uri,
        data={
            "client_id": client_id,
            "client_secret": client_secret,
            "code": result["code"],
            "code_verifier": code_verifier,
            "grant_type": "authorization_code",
            "redirect_uri": redirect_uri,
        },
        timeout=20,
    )

    try:
        token_data = token_resp.json()
    except ValueError:
        token_data = {}

    if token_resp.status_code != 200:
        err = token_data.get("error") or f"HTTP {token_resp.status_code}"
        desc = token_data.get("error_description") or "Token exchange failed."
        print(f"[ERROR] OAuth2 token exchange failed ({err}): {desc}")
        return 1

    refresh_token = (token_data.get("refresh_token") or "").strip()
    if not refresh_token:
        print(
            "[ERROR] Google did not return a refresh_token.\n"
            "Revoke prior app access at https://myaccount.google.com/permissions and re-run with prompt=consent."
        )
        return 1

    set_key(env_path, "EMAIL_TRANSPORT_MODE", "oauth2", quote_mode="never")
    if sender_email:
        set_key(env_path, "GMAIL_SENDER_EMAIL", sender_email, quote_mode="never")
    set_key(env_path, "GOOGLE_CLIENT_ID", client_id, quote_mode="never")
    set_key(env_path, "GOOGLE_CLIENT_SECRET", client_secret, quote_mode="never")
    set_key(env_path, "GOOGLE_REFRESH_TOKEN", refresh_token, quote_mode="never")
    set_key(env_path, "GOOGLE_TOKEN_URI", token_uri, quote_mode="never")

    print("\n[SUCCESS] Gmail OAuth2 credentials and refresh token saved securely to backend/.env.")
    print("Restart the FastAPI backend so it loads the updated backend/.env.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
