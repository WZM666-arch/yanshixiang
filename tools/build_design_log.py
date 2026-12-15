from __future__ import annotations

from datetime import datetime
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "燕食乡网站"
NARRATIVE = SITE / "docs" / "设计日志正文.md"
OUTPUT = SITE / "设计日志.md"

SOURCE_FILES = [
    ("README.md", SITE / "README.md", "markdown"),
    ("index.html", SITE / "index.html", "html"),
    ("css/styles.css", SITE / "css" / "styles.css", "css"),
    ("js/app.js", SITE / "js" / "app.js", "javascript"),
    ("js/data.js", SITE / "js" / "data.js", "javascript"),
    ("js/plugins/yan-fx.js", SITE / "js" / "plugins" / "yan-fx.js", "javascript"),
    ("sw.js", SITE / "sw.js", "javascript"),
    ("tools/read_sources.py", ROOT / "tools" / "read_sources.py", "python"),
    ("tools/make_contact_sheets.py", ROOT / "tools" / "make_contact_sheets.py", "python"),
    ("tools/serve_site.py", ROOT / "tools" / "serve_site.py", "python"),
    ("tools/build_service_worker.py", ROOT / "tools" / "build_service_worker.py", "python"),
    ("tools/build_design_assets.py", ROOT / "tools" / "build_design_assets.py", "python"),
    ("tools/build_web_data.py", ROOT / "tools" / "build_web_data.py", "python"),
    ("tools/validate_content.py", ROOT / "tools" / "validate_content.py", "python"),
    ("tools/auth_qa.py", ROOT / "tools" / "auth_qa.py", "python"),
    ("tools/site_qa.mjs", ROOT / "tools" / "site_qa.mjs", "javascript"),
    ("tools/ux_audit.mjs", ROOT / "tools" / "ux_audit.mjs", "javascript"),
    ("tools/offline_qa.mjs", ROOT / "tools" / "offline_qa.mjs", "javascript"),
    ("Dockerfile", ROOT / "Dockerfile", "dockerfile"),
    ("deploy/README.md", ROOT / "deploy" / "README.md", "markdown"),
    ("deploy/课程平台发布指南.md", ROOT / "deploy" / "课程平台发布指南.md", "markdown"),
    ("deploy/Codespaces发布记录.md", ROOT / "deploy" / "Codespaces发布记录.md", "markdown"),
    ("deploy/课程平台发布记录.md", ROOT / "deploy" / "课程平台发布记录.md", "markdown"),
    (".gitignore", ROOT / ".gitignore", "text"),
    ("tools/build_design_log.py", ROOT / "tools" / "build_design_log.py", "python"),
]


def main() -> None:
    narrative = NARRATIVE.read_text(encoding="utf-8")
    appendix = [
        "",
        "## 十七、完整源代码",
        "",
        f"生成时间：{datetime.now().astimezone().strftime('%Y-%m-%d %H:%M:%S %Z')}。",
        "",
        "以下代码与当前网站工作目录中的可运行文件一致。数据文件 `js/data.js` 由 `tools/build_web_data.py` 从作业 2 的元数据表和 56 张图片自动生成，因此日志同时保留了数据转换过程与最终运行数据。",
        "",
    ]
    for label, path, language in SOURCE_FILES:
        appendix.extend(
            [
                f"### `{label}`",
                "",
                f"```{language}",
                path.read_text(encoding="utf-8").rstrip(),
                "```",
                "",
            ]
        )

    text = narrative.replace(
        "<!-- GENERATED_SOURCE_APPENDIX -->",
        "\n".join(appendix),
    )
    OUTPUT.write_text(text, encoding="utf-8")
    print(f"{OUTPUT} ({OUTPUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
