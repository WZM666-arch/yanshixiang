from __future__ import annotations

import base64
import http.cookiejar
import json
import os
import secrets
import sqlite3
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BASE = "http://127.0.0.1:4173"
ORIGIN = {"Origin": BASE}
PNG_1X1 = (
    "data:image/png;base64,"
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk"
    "+A8AAQUBAScY42YAAAAASUVORK5CYII="
)


def opener() -> urllib.request.OpenerDirector:
    jar = http.cookiejar.CookieJar()
    return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))


def call(
    client: urllib.request.OpenerDirector,
    method: str,
    path: str,
    body: object | None = None,
    headers: dict[str, str] | None = None,
) -> tuple[int, dict[str, object] | bytes]:
    data = None
    request_headers = {"Origin": BASE, **(headers or {})}
    if body is not None:
        data = json.dumps(body).encode("utf-8")
        request_headers["Content-Type"] = "application/json"
    request = urllib.request.Request(
        f"{BASE}{path}",
        data=data,
        method=method,
        headers=request_headers,
    )
    try:
        with client.open(request, timeout=12) as response:
            raw = response.read()
            content_type = response.headers.get("Content-Type", "")
            if "application/json" in content_type:
                return response.status, json.loads(raw.decode("utf-8"))
            return response.status, raw
    except urllib.error.HTTPError as error:
        raw = error.read()
        try:
            return error.code, json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return error.code, raw


def assert_true(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def main() -> None:
    results: list[dict[str, object]] = []

    def check(name: str, condition: bool, details: object | None = None) -> None:
        assert_true(condition, name)
        results.append({"name": name, "pass": True, "details": details})
        print(f"PASS  {name}")

    guest = opener()
    status, payload = call(guest, "GET", "/api/auth/session")
    check(
        "初始会话为未认证",
        status == 200 and payload.get("authenticated") is False,
        payload,
    )

    for candidate in (
        "240001234",
        "240001234a@stu.pku.edu.cn",
        "2400012345@gmail.com",
        "24000123456@stu.pku.edu.cn",
    ):
        status, payload = call(
            guest, "POST", "/api/auth/send-code", {"email": candidate}
        )
        check(
            f"服务端拒绝非法校园邮箱：{candidate}",
            status == 400 and payload.get("ok") is False,
            {"status": status, "fieldError": payload.get("fieldError")},
        )

    prefix = f"2400{secrets.randbelow(1_000_000):06d}"
    email = f"{prefix}@stu.pku.edu.cn"
    status, sent = call(guest, "POST", "/api/auth/send-code", {"email": email})
    code = str(sent.get("devCode", ""))
    check(
        "合法校园邮箱生成受控演示验证码",
        status == 200
        and sent.get("devMode") is True
        and len(code) == 6
        and code.isdigit(),
        {"email": email, "expiresIn": sent.get("expiresIn")},
    )

    status, cooldown = call(guest, "POST", "/api/auth/send-code", {"email": email})
    check(
        "同一邮箱重复获取验证码触发倒计时限制",
        status == 429 and int(cooldown.get("cooldown", 0)) > 0,
        {"status": status, "cooldown": cooldown.get("cooldown")},
    )

    database_path = ROOT / ".runtime" / "yanshixiang.sqlite3"
    with sqlite3.connect(database_path) as db:
        row = db.execute(
            "SELECT code_hash, salt, expires_at, attempts FROM otp_requests "
            "WHERE email = ? ORDER BY id DESC LIMIT 1",
            (email,),
        ).fetchone()
    check(
        "验证码仅以加盐哈希保存且具备有效期",
        bool(row)
        and row[0] != code
        and len(row[0]) == 64
        and int(row[2]) > int(time.time()),
        {"hashLength": len(row[0]) if row else 0},
    )

    wrong_code = "000000" if code != "000000" else "111111"
    status, wrong = call(
        guest,
        "POST",
        "/api/auth/verify-code",
        {"email": email, "code": wrong_code},
    )
    check(
        "错误验证码返回内联错误和剩余尝试次数",
        status == 400
        and "不正确" in str(wrong.get("fieldError", ""))
        and int(wrong.get("remainingAttempts", 0)) == 4,
        {"status": status, "remainingAttempts": wrong.get("remainingAttempts")},
    )

    status, verified = call(
        guest,
        "POST",
        "/api/auth/verify-code",
        {"email": email, "code": code},
    )
    check(
        "正确验证码建立 HttpOnly 服务端会话",
        status == 200 and verified.get("user", {}).get("email") == email,
        {"status": status, "verified": verified.get("ok")},
    )
    status, session = call(guest, "GET", "/api/auth/session")
    check(
        "会话 Cookie 可恢复已认证身份",
        status == 200
        and session.get("authenticated") is True
        and session.get("user", {}).get("email") == email
        and int(session.get("expiresAt", 0)) > int(time.time() * 1000),
        session.get("user"),
    )

    status, reuse = call(
        guest,
        "POST",
        "/api/auth/verify-code",
        {"email": email, "code": code},
    )
    check(
        "已使用验证码不能重复兑换会话",
        status == 400 and reuse.get("ok") is False,
        {"status": status, "error": reuse.get("fieldError")},
    )

    anon = opener()
    contribution = {
        "kind": "add",
        "cafeteriaSlug": "shaoyuan",
        "cafeteriaName": "勺园食堂",
        "name": "接口测试菜品",
        "price": "18",
        "floor": "一层",
        "window": "测试窗口",
        "flavor": "咸鲜",
        "mealPeriods": "午餐 / 晚餐",
        "ingredients": "测试食材",
        "summary": "仅用于服务端权限与上传接口验收。",
        "imageDataUrl": PNG_1X1,
    }
    status, denied = call(anon, "POST", "/api/contributions", contribution)
    check(
        "未认证请求不能提交菜单共建",
        status == 401 and denied.get("ok") is False,
        {"status": status, "error": denied.get("error")},
    )

    bad_image = {**contribution, "imageDataUrl": "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="}
    status, rejected = call(guest, "POST", "/api/contributions", bad_image)
    check(
        "服务端拒绝不支持的图片类型",
        status == 400 and rejected.get("ok") is False,
        {"status": status, "error": rejected.get("error")},
    )

    status, created = call(guest, "POST", "/api/contributions", contribution)
    item = created.get("item", {}) if isinstance(created, dict) else {}
    check(
        "认证用户可提交带图片的新菜补全",
        status == 201
        and item.get("name") == "接口测试菜品"
        and item.get("status") == "pending"
        and bool(item.get("imageUrl")),
        {"status": status, "id": item.get("id")},
    )
    image_status, image_bytes = call(guest, "GET", str(item.get("imageUrl", "")))
    check(
        "上传图片仅向所属认证用户开放",
        image_status == 200
        and isinstance(image_bytes, bytes)
        and image_bytes.startswith(b"\x89PNG"),
        {"status": image_status, "bytes": len(image_bytes) if isinstance(image_bytes, bytes) else 0},
    )
    private_status, _ = call(anon, "GET", str(item.get("imageUrl", "")))
    check("未认证访问私有上传图片被拒绝", private_status in {401, 403}, {"status": private_status})

    status, listing = call(guest, "GET", "/api/contributions")
    check(
        "刷新后可读取当前认证用户的待核验记录",
        status == 200
        and any(entry.get("id") == item.get("id") for entry in listing.get("items", [])),
        {"count": len(listing.get("items", []))},
    )

    status, logout = call(guest, "POST", "/api/auth/logout", {})
    status_after, session_after = call(guest, "GET", "/api/auth/session")
    check(
        "退出认证删除服务端会话",
        status == 200
        and logout.get("ok") is True
        and session_after.get("authenticated") is False,
        {"logoutStatus": status, "sessionStatus": status_after},
    )

    protected_root = ROOT
    sys.path.insert(0, str(ROOT / "tools"))
    import serve_site  # pylint: disable=import-outside-toplevel

    captured: dict[str, str] = {}

    class FakeSMTP:
        def __init__(self, host: str, port: int, timeout: int = 15):
            captured["endpoint"] = f"{host}:{port}:{timeout}"

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, traceback):
            return False

        def ehlo(self):
            return None

        def login(self, username: str, password: str):
            captured["login"] = username

        def send_message(self, message):
            captured["to"] = message["To"]
            captured["subject"] = message["Subject"]
            captured["body"] = message.get_content()

    original_smtp = serve_site.smtplib.SMTP
    original_env = {key: os.environ.get(key) for key in (
        "SMTP_HOST",
        "SMTP_PORT",
        "SMTP_USERNAME",
        "SMTP_PASSWORD",
        "SMTP_FROM",
        "SMTP_SSL",
        "SMTP_TLS",
    )}
    try:
        os.environ.update(
            {
                "SMTP_HOST": "smtp.example.test",
                "SMTP_PORT": "2525",
                "SMTP_USERNAME": "mailer@example.test",
                "SMTP_PASSWORD": "test-only",
                "SMTP_FROM": "燕食乡 <mailer@example.test>",
                "SMTP_SSL": "0",
                "SMTP_TLS": "0",
            }
        )
        serve_site.smtplib.SMTP = FakeSMTP
        serve_site.send_verification_email(email, "654321")
    finally:
        serve_site.smtplib.SMTP = original_smtp
        for key, value in original_env.items():
            if value is None:
                os.environ.pop(key, None)
            else:
                os.environ[key] = value
    check(
        "生产 SMTP 邮件正文包含验证码与有效期",
        captured.get("to") == email
        and captured.get("subject") == "【燕食乡】校园邮箱验证码"
        and "654321" in captured.get("body", "")
        and "10 分钟" in captured.get("body", ""),
        {"endpoint": captured.get("endpoint"), "subject": captured.get("subject")},
    )

    report = {
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "summary": {"checks": len(results), "passed": len(results), "failed": 0},
        "checks": results,
    }
    output = ROOT / "燕食乡网站" / "qa" / "auth-api-report.json"
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report["summary"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
