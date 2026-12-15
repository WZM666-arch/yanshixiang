from __future__ import annotations

import argparse
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import smtplib
import sqlite3
import ssl
import threading
import time
from datetime import datetime, timezone
from email.message import EmailMessage
from http import HTTPStatus
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "燕食乡网站"
RUNTIME = Path(os.environ.get("YANSHIXIANG_DATA_DIR", str(ROOT / ".runtime"))).resolve()
DB_PATH = RUNTIME / "yanshixiang.sqlite3"
UPLOAD_DIR = RUNTIME / "uploads"

EMAIL_PATTERN = re.compile(r"^[0-9]{10}@stu\.pku\.edu\.cn$")
CODE_PATTERN = re.compile(r"^[0-9]{6}$")
UPLOAD_NAME_PATTERN = re.compile(r"^[a-f0-9]{24}\.(jpg|png|webp)$")
IMAGE_DATA_PATTERN = re.compile(
    r"^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=\s]+)$"
)

SESSION_COOKIE = "yxs_session"
SESSION_SECONDS = 7 * 24 * 60 * 60
CODE_TTL_SECONDS = 10 * 60
RESEND_COOLDOWN_SECONDS = 60
MAX_CODES_PER_HOUR = 5
MAX_CODE_ATTEMPTS = 5
MAX_CODES_PER_IP_HOUR = 12
MAX_JSON_BYTES = 3_200_000
MAX_IMAGE_BYTES = 2_200_000

DB_LOCK = threading.Lock()
IP_RATE_LOCK = threading.Lock()
SEND_LOCK = threading.Lock()
IP_CODE_REQUESTS: dict[str, list[int]] = {}


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def connect_db() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH, timeout=12)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA journal_mode=WAL")
    connection.execute("PRAGMA foreign_keys=ON")
    return connection


def init_database() -> None:
    RUNTIME.mkdir(parents=True, exist_ok=True)
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    with DB_LOCK, connect_db() as db:
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS otp_requests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL,
                code_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                created_at INTEGER NOT NULL,
                expires_at INTEGER NOT NULL,
                attempts INTEGER NOT NULL DEFAULT 0,
                used INTEGER NOT NULL DEFAULT 0
            );
            CREATE INDEX IF NOT EXISTS idx_otp_email_created
                ON otp_requests (email, created_at DESC);

            CREATE TABLE IF NOT EXISTS users (
                email TEXT PRIMARY KEY,
                verified_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                email TEXT NOT NULL,
                created_at INTEGER NOT NULL,
                expires_at INTEGER NOT NULL,
                FOREIGN KEY (email) REFERENCES users(email) ON DELETE CASCADE
            );
            CREATE INDEX IF NOT EXISTS idx_sessions_email ON sessions(email);

            CREATE TABLE IF NOT EXISTS contributions (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL,
                kind TEXT NOT NULL,
                payload TEXT NOT NULL,
                image_name TEXT,
                status TEXT NOT NULL DEFAULT 'pending',
                created_at TEXT NOT NULL,
                FOREIGN KEY (email) REFERENCES users(email) ON DELETE CASCADE
            );
            CREATE INDEX IF NOT EXISTS idx_contributions_email_created
                ON contributions (email, created_at DESC);
            """
        )


def hash_secret(value: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac(
        "sha256", value.encode("utf-8"), salt.encode("utf-8"), 120_000
    ).hex()


def hash_token(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def clean_expired_records() -> None:
    now = int(time.time())
    with DB_LOCK, connect_db() as db:
        db.execute("DELETE FROM otp_requests WHERE expires_at < ?", (now - 3600,))
        db.execute("DELETE FROM sessions WHERE expires_at < ?", (now,))


def send_verification_email(recipient: str, code: str) -> None:
    host = os.environ.get("SMTP_HOST", "").strip()
    if not host:
        raise RuntimeError("SMTP_HOST 尚未配置")
    port = int(os.environ.get("SMTP_PORT", "465" if os.environ.get("SMTP_SSL") == "1" else "587"))
    username = os.environ.get("SMTP_USERNAME", "").strip()
    password = os.environ.get("SMTP_PASSWORD", "")
    sender = os.environ.get("SMTP_FROM", username or "no-reply@localhost").strip()
    use_ssl = os.environ.get("SMTP_SSL", "1" if port == 465 else "0") == "1"
    use_tls = os.environ.get("SMTP_TLS", "0" if use_ssl else "1") == "1"

    message = EmailMessage()
    message["Subject"] = "【燕食乡】校园邮箱验证码"
    message["From"] = sender
    message["To"] = recipient
    message.set_content(
        "\n".join(
            [
                f"你的燕食乡认证验证码是：{code}",
                "",
                "验证码 10 分钟内有效，请勿转发给其他人。",
                "如果不是你本人操作，可以直接忽略这封邮件。",
                "",
                "燕食乡 · 燕园食事指南",
            ]
        )
    )

    context = ssl.create_default_context()
    if use_ssl:
        with smtplib.SMTP_SSL(host, port, timeout=15, context=context) as smtp:
            if username:
                smtp.login(username, password)
            smtp.send_message(message)
    else:
        with smtplib.SMTP(host, port, timeout=15) as smtp:
            smtp.ehlo()
            if use_tls:
                smtp.starttls(context=context)
                smtp.ehlo()
            if username:
                smtp.login(username, password)
            smtp.send_message(message)


def validate_contribution_payload(body: object) -> tuple[dict[str, object], str]:
    if not isinstance(body, dict):
        raise ValueError("提交内容格式不正确")
    kind = str(body.get("kind") or "")
    if kind not in {"add", "correction"}:
        raise ValueError("共建类型不正确")
    image_data = body.get("imageDataUrl")
    payload: dict[str, object] = {"kind": kind}

    if kind == "add":
        fields = {
            "cafeteriaSlug": (1, 40),
            "cafeteriaName": (2, 40),
            "name": (2, 36),
            "price": (1, 10),
            "floor": (1, 24),
            "window": (1, 40),
            "flavor": (1, 20),
            "mealPeriods": (1, 80),
            "ingredients": (0, 100),
            "summary": (0, 240),
        }
        for field, (minimum, maximum) in fields.items():
            value = str(body.get(field) or "").strip()
            if len(value) < minimum or len(value) > maximum:
                raise ValueError(f"字段 {field} 内容不完整")
            payload[field] = value
        try:
            price_value = float(str(payload["price"]))
        except ValueError as error:
            raise ValueError("价格格式不正确") from error
        if not 0.5 <= price_value <= 200:
            raise ValueError("价格超出可提交范围")
        payload["priceValue"] = price_value
    else:
        fields = {
            "dishId": (1, 16),
            "dishName": (1, 40),
            "cafeteriaName": (1, 40),
            "correctionType": (1, 30),
            "proposedValue": (1, 100),
            "detail": (2, 500),
        }
        for field, (minimum, maximum) in fields.items():
            value = str(body.get(field) or "").strip()
            if len(value) < minimum or len(value) > maximum:
                raise ValueError(f"字段 {field} 内容不完整")
            payload[field] = value

    if image_data in (None, ""):
        return payload, ""
    if not isinstance(image_data, str):
        raise ValueError("图片格式不正确")
    match = IMAGE_DATA_PATTERN.match(image_data)
    if not match:
        raise ValueError("仅支持 JPG、PNG 或 WebP 图片")
    extension = {"jpeg": "jpg", "png": "png", "webp": "webp"}[match.group(1)]
    try:
        binary = base64.b64decode("".join(match.group(2).split()), validate=True)
    except (ValueError, TypeError) as error:
        raise ValueError("图片数据损坏，请重新选择") from error
    if not binary or len(binary) > MAX_IMAGE_BYTES:
        raise ValueError("压缩后的图片不能超过 2 MB，请换一张更小的图片")
    return payload, f"{extension}:{base64.b64encode(binary).decode('ascii')}"


class PreviewHandler(SimpleHTTPRequestHandler):
    server_version = "Yanshixiang/2.0"

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store, max-age=0")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        frame_ancestors = os.environ.get("FRAME_ANCESTORS", "").strip()
        if frame_ancestors:
            # Opt-in only: keep clickjacking protection by default, while letting
            # deployments explicitly allow a trusted gallery to embed the app.
            self.send_header(
                "Content-Security-Policy",
                f"frame-ancestors 'self' {frame_ancestors}",
            )
        else:
            self.send_header("X-Frame-Options", "DENY")
        super().end_headers()

    def log_message(self, format: str, *args: object) -> None:
        return

    def _host_name(self) -> str:
        forwarded = self.headers.get("X-Forwarded-Host", "")
        raw = forwarded or self.headers.get("Host", "")
        return raw.split(",")[0].strip().split(":")[0].lower()

    def _is_local_request(self) -> bool:
        return self._host_name() in {"127.0.0.1", "localhost", "::1"}

    def _dev_mode(self) -> bool:
        setting = os.environ.get("AUTH_DEV_MODE", "").strip()
        if setting == "1":
            return True
        if setting == "0":
            return False
        return self._is_local_request()

    def _is_https(self) -> bool:
        return (
            self.headers.get("X-Forwarded-Proto", "").split(",")[0].strip().lower()
            == "https"
            or os.environ.get("CODESPACES", "").lower() == "true"
        )

    def _expected_codespace_host(self) -> str:
        codespace_name = os.environ.get("CODESPACE_NAME", "").strip().lower()
        forwarding_domain = os.environ.get(
            "GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN", ""
        ).strip().lower()
        if not codespace_name or not forwarding_domain:
            return ""
        try:
            port = int(self.server.server_address[1])
        except (IndexError, TypeError, ValueError):
            return ""
        return f"{codespace_name}-{port}.{forwarding_domain}"

    def _same_origin(self) -> bool:
        origin = self.headers.get("Origin", "").strip()
        if not origin:
            return True
        parsed = urlparse(origin)
        def normalize_netloc(value: str, scheme: str) -> str:
            normalized = value.strip().lower()
            if scheme == "https" and normalized.endswith(":443"):
                return normalized[:-4]
            if scheme == "http" and normalized.endswith(":80"):
                return normalized[:-3]
            return normalized

        origin_host = normalize_netloc(parsed.netloc, parsed.scheme)
        request_host = (
            self.headers.get("X-Forwarded-Host")
            or self.headers.get("Host")
            or ""
        ).split(",")[0]
        request_host = normalize_netloc(request_host, parsed.scheme)
        if origin_host == request_host:
            return True
        expected_codespace_host = self._expected_codespace_host()
        if (
            expected_codespace_host
            and parsed.scheme == "https"
            and origin_host == expected_codespace_host
        ):
            return True
        if expected_codespace_host and request_host == expected_codespace_host:
            try:
                local_port = int(self.server.server_address[1])
            except (IndexError, TypeError, ValueError):
                local_port = 0
            if local_port and origin_host in {
                f"localhost:{local_port}",
                f"127.0.0.1:{local_port}",
            }:
                return True
        allowed_origins = {
            normalize_netloc(urlparse(item.strip()).netloc, urlparse(item.strip()).scheme)
            for item in os.environ.get("ALLOWED_ORIGINS", "").split(",")
            if item.strip()
        }
        if origin_host in allowed_origins:
            return True
        print(
            f"[origin-reject] origin={origin!r} request_host={request_host!r} "
            f"expected_codespace_host={expected_codespace_host!r} "
            f"allowed={sorted(allowed_origins)!r}",
            flush=True,
        )
        return False

    def _send_json(self, status: int, payload: dict[str, object], cookie: str = "") -> None:
        encoded = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(encoded)

    def _read_json(self) -> dict[str, object]:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError as error:
            raise ValueError("请求长度不正确") from error
        if length <= 0 or length > MAX_JSON_BYTES:
            raise ValueError("请求内容为空或过大")
        raw = self.rfile.read(length)
        try:
            body = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as error:
            raise ValueError("请求内容不是有效 JSON") from error
        if not isinstance(body, dict):
            raise ValueError("请求内容格式不正确")
        return body

    def _session_cookie_value(self) -> str:
        cookie = SimpleCookie()
        try:
            cookie.load(self.headers.get("Cookie", ""))
        except Exception:
            return ""
        morsel = cookie.get(SESSION_COOKIE)
        return morsel.value if morsel else ""

    def _get_session(self) -> dict[str, str] | None:
        token = self._session_cookie_value()
        if not token:
            return None
        token_digest = hash_token(token)
        with DB_LOCK, connect_db() as db:
            row = db.execute(
                """
                SELECT sessions.email, users.verified_at, sessions.expires_at
                FROM sessions
                JOIN users ON users.email = sessions.email
                WHERE sessions.token_hash = ?
                """,
                (token_digest,),
            ).fetchone()
            if not row:
                return None
            if int(row["expires_at"]) < int(time.time()):
                db.execute("DELETE FROM sessions WHERE token_hash = ?", (token_digest,))
                return None
            return {
                "email": row["email"],
                "verifiedAt": row["verified_at"],
                "expiresAt": int(row["expires_at"]) * 1000,
            }

    def _session_cookie(self, token: str, max_age: int) -> str:
        parts = [
            f"{SESSION_COOKIE}={token}",
            "Path=/",
            "HttpOnly",
            "SameSite=Lax",
            f"Max-Age={max_age}",
        ]
        if self._is_https() or os.environ.get("AUTH_COOKIE_SECURE") == "1":
            parts.append("Secure")
        return "; ".join(parts)

    def _client_ip(self) -> str:
        forwarded = self.headers.get("X-Forwarded-For", "")
        if forwarded:
            return forwarded.split(",")[0].strip()
        return str(self.client_address[0])

    def _allow_ip_send(self, now: int) -> bool:
        with IP_RATE_LOCK:
            recent = [
                stamp
                for stamp in IP_CODE_REQUESTS.get(self._client_ip(), [])
                if stamp >= now - 3600
            ]
            IP_CODE_REQUESTS[self._client_ip()] = recent
            return len(recent) < MAX_CODES_PER_IP_HOUR

    def _record_ip_send(self, now: int) -> None:
        with IP_RATE_LOCK:
            IP_CODE_REQUESTS.setdefault(self._client_ip(), []).append(now)

    def _handle_send_code(self) -> None:
        with SEND_LOCK:
            self._handle_send_code_locked()

    def _handle_send_code_locked(self) -> None:
        if not self._same_origin():
            self._send_json(HTTPStatus.FORBIDDEN, {"ok": False, "error": "不允许跨站提交"})
            return
        try:
            body = self._read_json()
        except ValueError as error:
            self._send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": str(error)})
            return
        email = str(body.get("email") or "").strip().lower()
        if not EMAIL_PATTERN.fullmatch(email):
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {
                    "ok": False,
                    "fieldError": "请输入 10 位数字邮箱前缀，格式为 10 位数字@stu.pku.edu.cn",
                },
            )
            return

        now = int(time.time())
        clean_expired_records()
        dev_mode = self._dev_mode()
        if not dev_mode and not self._allow_ip_send(now):
            self._send_json(
                HTTPStatus.TOO_MANY_REQUESTS,
                {"ok": False, "error": "当前网络获取验证码次数过多，请稍后再试"},
            )
            return
        with DB_LOCK, connect_db() as db:
            recent = db.execute(
                "SELECT created_at FROM otp_requests WHERE email = ? ORDER BY id DESC LIMIT 1",
                (email,),
            ).fetchone()
            if recent and now - int(recent["created_at"]) < RESEND_COOLDOWN_SECONDS:
                wait = RESEND_COOLDOWN_SECONDS - (now - int(recent["created_at"]))
                self._send_json(
                    HTTPStatus.TOO_MANY_REQUESTS,
                    {
                        "ok": False,
                        "cooldown": wait,
                        "error": f"发送太频繁，请 {wait} 秒后再试",
                    },
                )
                return
            count = db.execute(
                "SELECT COUNT(*) AS total FROM otp_requests WHERE email = ? AND created_at >= ?",
                (email, now - 3600),
            ).fetchone()["total"]
            if int(count) >= MAX_CODES_PER_HOUR:
                self._send_json(
                    HTTPStatus.TOO_MANY_REQUESTS,
                    {
                        "ok": False,
                        "error": "这个邮箱一小时内获取验证码次数过多，请稍后再试",
                    },
                )
                return

        code = f"{secrets.randbelow(1_000_000):06d}"
        salt = secrets.token_hex(16)
        code_hash = hash_secret(code, salt)
        if not dev_mode:
            try:
                send_verification_email(email, code)
            except Exception:
                self._send_json(
                    HTTPStatus.BAD_GATEWAY,
                    {"ok": False, "error": "验证码邮件发送失败，请稍后重试"},
                )
                return

        with DB_LOCK, connect_db() as db:
            db.execute(
                """
                INSERT INTO otp_requests
                    (email, code_hash, salt, created_at, expires_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (email, code_hash, salt, now, now + CODE_TTL_SECONDS),
            )
        if not dev_mode:
            self._record_ip_send(now)

        response: dict[str, object] = {
            "ok": True,
            "devMode": dev_mode,
            "expiresIn": CODE_TTL_SECONDS,
            "cooldown": RESEND_COOLDOWN_SECONDS,
            "message": "验证码已发送，请查收校园邮箱",
        }
        if dev_mode:
            response["devCode"] = code
            response["message"] = "演示验证码已生成"
            print(f"[燕食乡演示模式] {email} 的验证码：{code}", flush=True)
        self._send_json(HTTPStatus.OK, response)

    def _handle_verify_code(self) -> None:
        if not self._same_origin():
            self._send_json(HTTPStatus.FORBIDDEN, {"ok": False, "error": "不允许跨站提交"})
            return
        try:
            body = self._read_json()
        except ValueError as error:
            self._send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": str(error)})
            return
        email = str(body.get("email") or "").strip().lower()
        code = str(body.get("code") or "").strip()
        if not EMAIL_PATTERN.fullmatch(email):
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"ok": False, "error": "校园邮箱格式不正确"},
            )
            return
        if not CODE_PATTERN.fullmatch(code):
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"ok": False, "fieldError": "请输入 6 位数字验证码"},
            )
            return

        now = int(time.time())
        with DB_LOCK, connect_db() as db:
            record = db.execute(
                """
                SELECT id, code_hash, salt, expires_at, attempts
                FROM otp_requests
                WHERE email = ? AND used = 0
                ORDER BY id DESC LIMIT 1
                """,
                (email,),
            ).fetchone()
            if not record:
                self._send_json(
                    HTTPStatus.BAD_REQUEST,
                    {"ok": False, "fieldError": "验证码已失效，请重新获取"},
                )
                return
            if int(record["expires_at"]) < now:
                db.execute("UPDATE otp_requests SET used = 1 WHERE id = ?", (record["id"],))
                self._send_json(
                    HTTPStatus.BAD_REQUEST,
                    {"ok": False, "fieldError": "验证码已过期，请重新获取"},
                )
                return
            if int(record["attempts"]) >= MAX_CODE_ATTEMPTS:
                db.execute("UPDATE otp_requests SET used = 1 WHERE id = ?", (record["id"],))
                self._send_json(
                    HTTPStatus.TOO_MANY_REQUESTS,
                    {"ok": False, "fieldError": "尝试次数过多，请重新获取验证码"},
                )
                return
            actual_hash = hash_secret(code, record["salt"])
            if not hmac.compare_digest(actual_hash, record["code_hash"]):
                attempts = int(record["attempts"]) + 1
                db.execute(
                    "UPDATE otp_requests SET attempts = ? WHERE id = ?",
                    (attempts, record["id"]),
                )
                remaining = max(0, MAX_CODE_ATTEMPTS - attempts)
                message = (
                    "验证码不正确，请重新核对"
                    if remaining
                    else "尝试次数过多，请重新获取验证码"
                )
                self._send_json(
                    HTTPStatus.BAD_REQUEST,
                    {
                        "ok": False,
                        "fieldError": message,
                        "remainingAttempts": remaining,
                    },
                )
                return

            verified_at = utc_now()
            token = secrets.token_urlsafe(32)
            token_digest = hash_token(token)
            db.execute("UPDATE otp_requests SET used = 1 WHERE id = ?", (record["id"],))
            db.execute(
                """
                INSERT INTO users (email, verified_at) VALUES (?, ?)
                ON CONFLICT(email) DO UPDATE SET verified_at = excluded.verified_at
                """,
                (email, verified_at),
            )
            db.execute(
                """
                INSERT INTO sessions (token_hash, email, created_at, expires_at)
                VALUES (?, ?, ?, ?)
                """,
                (token_digest, email, now, now + SESSION_SECONDS),
            )

        self._send_json(
            HTTPStatus.OK,
            {
                "ok": True,
                "user": {"email": email, "verifiedAt": verified_at},
                "expiresAt": (now + SESSION_SECONDS) * 1000,
                "message": "校园邮箱验证成功",
            },
            cookie=self._session_cookie(token, SESSION_SECONDS),
        )

    def _handle_session(self) -> None:
        session = self._get_session()
        if not session:
            self._send_json(HTTPStatus.OK, {"authenticated": False})
            return
        self._send_json(
            HTTPStatus.OK,
            {
                "authenticated": True,
                "user": {"email": session["email"], "verifiedAt": session["verifiedAt"]},
                "expiresAt": session["expiresAt"],
            },
        )

    def _handle_logout(self) -> None:
        if not self._same_origin():
            self._send_json(HTTPStatus.FORBIDDEN, {"ok": False, "error": "不允许跨站提交"})
            return
        token = self._session_cookie_value()
        if token:
            with DB_LOCK, connect_db() as db:
                db.execute(
                    "DELETE FROM sessions WHERE token_hash = ?", (hash_token(token),)
                )
        self._send_json(
            HTTPStatus.OK,
            {"ok": True, "message": "已退出校园认证"},
            cookie=self._session_cookie("", 0),
        )

    def _handle_contributions_get(self) -> None:
        session = self._get_session()
        if not session:
            self._send_json(HTTPStatus.OK, {"ok": True, "items": []})
            return
        with DB_LOCK, connect_db() as db:
            rows = db.execute(
                """
                SELECT id, kind, payload, image_name, status, created_at
                FROM contributions
                WHERE email = ?
                ORDER BY created_at DESC
                """,
                (session["email"],),
            ).fetchall()
        items = []
        for row in rows:
            payload = json.loads(row["payload"])
            payload.update(
                {
                    "id": row["id"],
                    "kind": row["kind"],
                    "status": row["status"],
                    "createdAt": row["created_at"],
                    "imageUrl": (
                        f"/api/uploads/{row['image_name']}"
                        if row["image_name"]
                        else ""
                    ),
                    "synced": True,
                }
            )
            items.append(payload)
        self._send_json(HTTPStatus.OK, {"ok": True, "items": items})

    def _handle_contributions_post(self) -> None:
        if not self._same_origin():
            self._send_json(HTTPStatus.FORBIDDEN, {"ok": False, "error": "不允许跨站提交"})
            return
        session = self._get_session()
        if not session:
            self._send_json(
                HTTPStatus.UNAUTHORIZED,
                {"ok": False, "error": "请先完成校园邮箱认证"},
            )
            return
        try:
            body = self._read_json()
            payload, image_blob = validate_contribution_payload(body)
        except ValueError as error:
            self._send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": str(error)})
            return

        contribution_id = f"M{int(time.time() * 1000)}{secrets.token_hex(2)}"
        created_at = utc_now()
        image_name = ""
        if image_blob:
            extension, encoded = image_blob.split(":", 1)
            image_name = f"{secrets.token_hex(12)}.{extension}"
            (UPLOAD_DIR / image_name).write_bytes(base64.b64decode(encoded))

        with DB_LOCK, connect_db() as db:
            db.execute(
                """
                INSERT INTO contributions
                    (id, email, kind, payload, image_name, status, created_at)
                VALUES (?, ?, ?, ?, ?, 'pending', ?)
                """,
                (
                    contribution_id,
                    session["email"],
                    payload["kind"],
                    json.dumps(payload, ensure_ascii=False),
                    image_name or None,
                    created_at,
                ),
            )
        response = dict(payload)
        response.update(
            {
                "id": contribution_id,
                "status": "pending",
                "createdAt": created_at,
                "imageUrl": f"/api/uploads/{image_name}" if image_name else "",
                "synced": True,
                "message": "菜单共建内容已提交，等待核验",
            }
        )
        self._send_json(HTTPStatus.CREATED, {"ok": True, "item": response})

    def _handle_upload_get(self, name: str) -> None:
        if not UPLOAD_NAME_PATTERN.fullmatch(name):
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        session = self._get_session()
        if not session:
            self.send_error(HTTPStatus.FORBIDDEN)
            return
        with DB_LOCK, connect_db() as db:
            allowed = db.execute(
                "SELECT 1 FROM contributions WHERE image_name = ? AND email = ? LIMIT 1",
                (name, session["email"]),
            ).fetchone()
        file_path = UPLOAD_DIR / name
        if not allowed or not file_path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        mime = {
            "jpg": "image/jpeg",
            "png": "image/png",
            "webp": "image/webp",
        }[name.rsplit(".", 1)[1]]
        data = file_path.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "private, max-age=300")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        path = urlparse(self.path).path
        if path == "/api/health":
            self._send_json(HTTPStatus.OK, {"ok": True, "service": "yanshixiang"})
            return
        if path == "/api/auth/session":
            self._handle_session()
            return
        if path.startswith("/api/uploads/"):
            self._handle_upload_get(path.removeprefix("/api/uploads/"))
            return
        if path == "/api/contributions":
            self._handle_contributions_get()
            return
        if path.startswith("/api/"):
            self._send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "接口不存在"})
            return
        super().do_GET()

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        if path == "/api/auth/send-code":
            self._handle_send_code()
            return
        if path == "/api/auth/verify-code":
            self._handle_verify_code()
            return
        if path == "/api/auth/logout":
            self._handle_logout()
            return
        if path == "/api/contributions":
            self._handle_contributions_post()
            return
        if path.startswith("/api/"):
            self._send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "接口不存在"})
            return
        self.send_error(HTTPStatus.METHOD_NOT_ALLOWED)


class PreviewServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def load_env_file(path: Path) -> None:
    if not path.is_file():
        raise FileNotFoundError(f"环境文件不存在：{path}")
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", key):
            raise ValueError(f"环境文件变量名不合法：{key}")
        cleaned = value.strip()
        if len(cleaned) >= 2 and cleaned[0] == cleaned[-1] and cleaned[0] in {'"', "'"}:
            cleaned = cleaned[1:-1]
        os.environ.setdefault(key, cleaned)


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="启动燕食乡完整服务（静态页面 + 认证 + 菜单共建）")
    parser.add_argument("port_positional", nargs="?", type=int, help="监听端口，例如课程平台使用 8100")
    parser.add_argument("--port", type=int, help="监听端口，优先于位置参数")
    parser.add_argument("--host", help="监听地址；指定端口时默认 0.0.0.0，否则默认 127.0.0.1")
    parser.add_argument("--demo", action="store_true", help="显式启用演示验证码模式；不会发送真实邮件")
    parser.add_argument("--env-file", help="从本地非仓库环境文件读取 SMTP/AUTH 配置")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> None:
    global RUNTIME, DB_PATH, UPLOAD_DIR
    args = parse_args(argv)
    if args.env_file:
        load_env_file(Path(args.env_file).expanduser().resolve())
    if args.demo:
        os.environ["AUTH_DEV_MODE"] = "1"
    if args.port and args.port_positional and args.port != args.port_positional:
        raise SystemExit("--port 与位置端口参数不一致")
    requested_port = args.port or args.port_positional
    port = requested_port or int(os.environ.get("PORT", "4173"))
    host = (
        args.host
        or os.environ.get("HOST")
        or ("0.0.0.0" if requested_port else "127.0.0.1")
    )
    if not (1 <= port <= 65535):
        raise SystemExit("端口必须在 1–65535 之间")

    RUNTIME = Path(os.environ.get("YANSHIXIANG_DATA_DIR", str(ROOT / ".runtime"))).resolve()
    DB_PATH = RUNTIME / "yanshixiang.sqlite3"
    UPLOAD_DIR = RUNTIME / "uploads"
    init_database()
    os.chdir(SITE)
    server = PreviewServer((host, port), PreviewHandler)
    pid_file = SITE / "qa" / f"preview-server-{port}.pid"
    try:
        pid_file.parent.mkdir(parents=True, exist_ok=True)
        pid_file.write_text(str(os.getpid()), encoding="utf-8")
    except OSError:
        pass
    auth_setting = os.environ.get("AUTH_DEV_MODE", "").strip()
    demo_mode = auth_setting == "1" or (
        auth_setting != "0" and host in {"127.0.0.1", "localhost", "::1"}
    )
    print(
        f"[燕食乡] 服务已启动：http://{host}:{port}/ · "
        f"{'演示验证码模式（不发真实邮件）' if demo_mode else '生产模式（SMTP 发信）'}",
        flush=True,
    )
    try:
        server.serve_forever()
    finally:
        server.server_close()
        try:
            if pid_file.exists():
                pid_file.unlink()
        except OSError:
            pass


if __name__ == "__main__":
    main()
