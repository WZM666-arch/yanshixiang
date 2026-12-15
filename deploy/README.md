# 燕食乡部署说明

现有网站已经包含静态前端、验证码接口、服务端会话、菜单共建接口和图片存储，适合部署为一个支持持久化磁盘的单个 Web 服务。

课程平台自带“开发舱”时，可直接按照 [`课程平台发布指南.md`](./课程平台发布指南.md) 操作，无需 Docker。

GitHub Codespaces 的实际发布结果与运行限制见 [`Codespaces发布记录.md`](./Codespaces发布记录.md)。

GitHub Codespaces 的实际发布结果与运行限制见 [`Codespaces发布记录.md`](./Codespaces发布记录.md)。

## 服务启动参数

```powershell
python tools/serve_site.py
python tools/serve_site.py 8100
python tools/serve_site.py 8100 --demo
python tools/serve_site.py 8100 --env-file .runtime/smtp.env
```

- 不传端口：默认 `127.0.0.1:4173`，仅本机访问；
- 传入端口（位置参数或 `--port`）：默认监听 `0.0.0.0`，供课程平台或容器访问；
- `--demo`：显式启用演示验证码，不需要 SMTP，也不会发送邮件；
- `--env-file`：从非仓库文件读取 SMTP/AUTH 环境变量，已有系统环境变量优先。

## 生产环境变量

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `HOST` | 是 | 生产环境设为 `0.0.0.0` |
| `PORT` | 是 | 托管平台分配的监听端口，默认 `4173` |
| `AUTH_DEV_MODE` | 是 | 生产环境必须设为 `0`；设为 `1` 只适合受控本地验收 |
| `AUTH_COOKIE_SECURE` | 是 | HTTPS 生产环境设为 `1` |
| `YANSHIXIANG_DATA_DIR` | 是 | 持久化卷挂载路径，例如 `/data` |
| `SMTP_HOST` | 是 | 真实邮件发送服务的主机名 |
| `SMTP_PORT` | 是 | 常见为 `465`（SSL）或 `587`（STARTTLS） |
| `SMTP_USERNAME` | 是 | SMTP 登录用户名 |
| `SMTP_PASSWORD` | 是 | SMTP 密码或专用应用密钥，禁止写入仓库或发给他人 |
| `SMTP_FROM` | 是 | 已验证的发件人，例如 `燕食乡 <no-reply@example.com>` |
| `SMTP_SSL` | 否 | `465` 端口通常设为 `1` |
| `SMTP_TLS` | 否 | `587` 端口通常设为 `1`；SSL 模式设为 `0` |
| `FRAME_ANCESTORS` | 否 | 允许嵌入预览的可信来源，空格分隔；不设置时保持 `X-Frame-Options: DENY` |

当前实现不包含学校统一身份认证接口。邮箱验证码只证明访问者可以收取指定校园邮箱，不等同于学校官方学籍核验；正式面向全校开放前，仍需确认学校对身份核验、隐私和邮件发送的要求。

## Docker 部署

```powershell
docker build -t yanshixiang .
docker run --rm -p 4173:4173 `
  -v yanshixiang-data:/data `
  -e AUTH_DEV_MODE=0 `
  -e AUTH_COOKIE_SECURE=0 `
  -e SMTP_HOST=smtp.example.com `
  -e SMTP_PORT=465 `
  -e SMTP_USERNAME=no-reply@example.com `
  -e SMTP_PASSWORD=请通过密钥管理注入 `
  -e "SMTP_FROM=燕食乡 <no-reply@example.com>" `
  -e SMTP_SSL=1 `
  yanshixiang
```

线上 HTTPS 环境应将 `AUTH_COOKIE_SECURE` 改为 `1`。本机没有 Docker 时，也可以直接在支持 Python 3.12 与持久化磁盘的平台上运行：

```powershell
$env:HOST = "0.0.0.0"
$env:PORT = "4173"
$env:AUTH_DEV_MODE = "0"
$env:AUTH_COOKIE_SECURE = "1"
$env:YANSHIXIANG_DATA_DIR = "/data"
python tools/serve_site.py
```

## 持久化与备份

- 至少为 `/data` 挂载持久化磁盘，数据库为 `yanshixiang.sqlite3`，上传图片位于 `/data/uploads/`。
- 定期备份整个 `/data`，并在恢复后检查文件权限。
- 单机 SQLite 适合当前小规模试点；若同时运行多个实例，需要改用托管数据库与对象存储，不能共享本地磁盘。

## 邮件与校名域名

发件人域名必须完成 SPF、DKIM、DMARC 配置，并通过邮件服务商验证。不要把学校域名或任何真实邮箱密码写进前端、日志、Git 仓库或聊天记录。校园邮箱作为收件地址并不要求发件域名也属于北京大学；实际是否被校园邮件网关放行，需要在测试环境用真实邮箱验证。

## 上线前检查

1. 配置 `SMTP_*` 和持久化磁盘后，用测试邮箱完成一次真实收码。
2. 检查 `/api/health` 返回 `{"ok":true}`。
3. 确认登录 Cookie 带 `HttpOnly`、`SameSite=Lax`、`Secure`。
4. 验证未认证不能调用共建接口，且用户只能访问自己的上传图片。
5. 运行 `tools/auth_qa.py`、`tools/site_qa.mjs`、`tools/ux_audit.mjs` 和 `tools/validate_content.py`。
6. 正式打开 `AUTH_DEV_MODE=0` 后再对外发布；本地预览模式会明确显示测试验证码。
