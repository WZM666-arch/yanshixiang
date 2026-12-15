# GitHub Codespaces 发布记录

发布时间：2026-12-15

## 当前访问地址

```text
https://scaling-garbanzo-g565vg4jw6639rv7-8100.app.github.dev/
```

- GitHub 仓库：`https://github.com/WZM666-arch/yanshixiang`
- Codespace：`scaling-garbanzo-g565vg4jw6639rv7`
- 运行端口：`8100`，可见性为 `Public`
- 启动命令：`python3 tools/serve_site.py 8100 --demo`
- 课程平台登记：小组作品 · `2026006`，已勾选“展示到展廊”

## 运行方式

Codespace 中打开项目根目录终端，执行：

```bash
python3 tools/serve_site.py 8100 --demo
```

VS Code 检测到 8100 端口后会自动转发；需在“端口”面板中确认 8100 的可见性为 **Public**。公开地址首次在陌生浏览器打开时，GitHub 会显示一次开发端口安全提示，点击 **Continue** 后进入网站。

更新代码：

```bash
git pull --ff-only origin main
```

重新启动服务前需结束旧的 `serve_site.py` 进程并确认 8100 仍为 Public。

## Codespaces 代理兼容

GitHub Codespaces 的公开端口代理会把浏览器请求的 `Origin` 改写为 `http://localhost:8100`，但 `Host` 仍为 Codespaces 公网域名。服务端 `_same_origin()` 已增加以下校验：

- 根据 `CODESPACE_NAME`、`GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN` 和当前端口计算精确的 Codespaces 公网主机名；
- 当 `Host` 等于该主机名、且 `Origin` 是当前本机端口 `http://localhost:<port>` 或 `http://127.0.0.1:<port>` 时，允许同源提交；
- 仍保留 `ALLOWED_ORIGINS` 环境变量作为显式补充。

该修复使认证发送验证码、验证码校验、会话 Cookie 和菜单共建接口在公网 HTTPS 代理下正常工作。

## 已验证

- `GET /`：200，首页标题“今天去哪吃”；
- 10 个食堂入口、4 道今日推荐、图片均正常载入；
- `GET /api/health`：200；
- 10 位数字校园邮箱发送演示验证码；
- 6 位验证码校验成功，`HttpOnly`、`Secure` 会话建立；
- 认证后首页显示“已认证”；
- `/contribute` 正常显示补全与纠错双入口；
- 课程平台“我的作品”显示已添加，作品展廊小组作品卡显示“已展示”。

## 重要限制

1. 当前为 `--demo` 演示验证码模式，不发送真实邮件，不应表述为真实校园身份认证。
2. Codespaces 会按空闲策略休眠；休眠后公开地址暂时不可访问，需在 GitHub 重新启动 Codespace 并确认端口为 Public。
3. `.runtime/` 数据随 Codespace 实例保存，重建或删除 Codespace 后会丢失；适合课程展示，不适合长期生产数据。
4. GitHub 对公开 Codespace 端口会向首次访问的浏览器显示一次安全提示，需点击 Continue。
5. 长期稳定上线建议迁移到 Render、Railway 或具备 HTTPS 与持久化磁盘的服务器，并配置真实 SMTP。
