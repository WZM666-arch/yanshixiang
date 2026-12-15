from __future__ import annotations

import hashlib
import html
import json
import re
import zipfile
from pathlib import Path
from typing import Any
from xml.etree import ElementTree as ET

import openpyxl
import pdfplumber
from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "research" / "extracted"
OUT_DIR.mkdir(parents=True, exist_ok=True)

SUPPORTED = {".docx", ".xlsx", ".pdf", ".drawio", ".png", ".jpg", ".jpeg"}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def clean_text(value: Any) -> str:
    if value is None:
        return ""
    return str(value).replace("\r\n", "\n").replace("\r", "\n").strip()


def read_docx(path: Path) -> dict[str, Any]:
    doc = Document(path)
    blocks: list[dict[str, Any]] = []

    for child in doc.element.body.iterchildren():
        tag = child.tag.rsplit("}", 1)[-1]
        if tag == "p":
            paragraph = Paragraph(child, doc)
            text = clean_text(paragraph.text)
            if text:
                blocks.append(
                    {
                        "type": "paragraph",
                        "style": paragraph.style.name if paragraph.style else "",
                        "text": text,
                    }
                )
        elif tag == "tbl":
            table = Table(child, doc)
            rows = []
            for row in table.rows:
                rows.append([clean_text(cell.text) for cell in row.cells])
            if rows:
                blocks.append({"type": "table", "rows": rows})

    headers_footers: list[str] = []
    for index, section in enumerate(doc.sections, start=1):
        for label, part in (
            ("header", section.header),
            ("footer", section.footer),
        ):
            text = "\n".join(
                clean_text(paragraph.text)
                for paragraph in part.paragraphs
                if clean_text(paragraph.text)
            )
            if text:
                headers_footers.append(f"section {index} {label}: {text}")

    inline_shapes = []
    for index, shape in enumerate(doc.inline_shapes, start=1):
        inline_shapes.append(
            {
                "index": index,
                "type": str(shape.type),
                "width": shape.width,
                "height": shape.height,
            }
        )

    media_files: list[str] = []
    with zipfile.ZipFile(path) as archive:
        media_files = sorted(
            name for name in archive.namelist() if name.startswith("word/media/")
        )

    properties = doc.core_properties
    return {
        "blocks": blocks,
        "headers_footers": headers_footers,
        "inline_shapes": inline_shapes,
        "media_files": media_files,
        "sections": len(doc.sections),
        "properties": {
            "title": properties.title,
            "subject": properties.subject,
            "author": properties.author,
            "last_modified_by": properties.last_modified_by,
            "created": str(properties.created) if properties.created else "",
            "modified": str(properties.modified) if properties.modified else "",
        },
    }


def extract_docx_media(path: Path) -> list[str]:
    target_dir = OUT_DIR / "media" / path.stem
    extracted = []
    with zipfile.ZipFile(path) as archive:
        for name in sorted(archive.namelist()):
            if not name.startswith("word/media/"):
                continue
            filename = Path(name).name
            target = target_dir / filename
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(archive.read(name))
            extracted.append(target.relative_to(ROOT).as_posix())
    return extracted


def read_xlsx(path: Path) -> dict[str, Any]:
    workbook = openpyxl.load_workbook(path, data_only=False, read_only=False)
    value_workbook = openpyxl.load_workbook(path, data_only=True, read_only=False)
    sheets = []

    for worksheet in workbook.worksheets:
        value_sheet = value_workbook[worksheet.title]
        cells = []
        for row in worksheet.iter_rows(
            min_row=1,
            max_row=worksheet.max_row,
            min_col=1,
            max_col=worksheet.max_column,
        ):
            for cell in row:
                if cell.value is None and cell.hyperlink is None:
                    continue
                record = {
                    "cell": cell.coordinate,
                    "value": clean_text(cell.value),
                    "cached_value": clean_text(value_sheet[cell.coordinate].value),
                    "data_type": cell.data_type,
                    "number_format": cell.number_format,
                }
                if cell.hyperlink:
                    record["hyperlink"] = cell.hyperlink.target
                cells.append(record)

        sheets.append(
            {
                "title": worksheet.title,
                "dimensions": worksheet.calculate_dimension(),
                "max_row": worksheet.max_row,
                "max_column": worksheet.max_column,
                "merged_ranges": [str(item) for item in worksheet.merged_cells.ranges],
                "freeze_panes": (
                    str(worksheet.freeze_panes) if worksheet.freeze_panes else ""
                ),
                "images": len(worksheet._images),
                "cells": cells,
            }
        )

    return {"sheets": sheets}


def read_pdf(path: Path) -> dict[str, Any]:
    pages = []
    with pdfplumber.open(path) as pdf:
        for index, page in enumerate(pdf.pages, start=1):
            pages.append(
                {
                    "page": index,
                    "width": float(page.width),
                    "height": float(page.height),
                    "text": clean_text(page.extract_text(x_tolerance=2, y_tolerance=3)),
                    "tables": page.extract_tables(),
                    "images": len(page.images),
                }
            )
    return {"pages": pages}


def read_drawio(path: Path) -> dict[str, Any]:
    tree = ET.parse(path)
    records = []
    for cell in tree.iter("mxCell"):
        value = html.unescape(cell.attrib.get("value", ""))
        plain_value = re.sub(r"<[^>]+>", " ", value)
        plain_value = clean_text(re.sub(r"\s+", " ", plain_value))
        if not plain_value and not cell.attrib.get("edge"):
            continue
        records.append(
            {
                "id": cell.attrib.get("id", ""),
                "value": plain_value,
                "style": cell.attrib.get("style", ""),
                "vertex": cell.attrib.get("vertex", ""),
                "edge": cell.attrib.get("edge", ""),
                "source": cell.attrib.get("source", ""),
                "target": cell.attrib.get("target", ""),
                "parent": cell.attrib.get("parent", ""),
            }
        )
    return {"cells": records}


def read_image(path: Path) -> dict[str, Any]:
    with Image.open(path) as image:
        image.verify()
    with Image.open(path) as image:
        return {
            "width": image.width,
            "height": image.height,
            "format": image.format,
            "mode": image.mode,
        }


def render_docx_markdown(path: Path, data: dict[str, Any]) -> str:
    lines = [f"# {path.name}", ""]
    for block in data["blocks"]:
        if block["type"] == "paragraph":
            style = f" [{block['style']}]" if block["style"] else ""
            lines.extend([f"{block['text']}{style}", ""])
        else:
            for row in block["rows"]:
                lines.append(" | ".join(row))
            lines.append("")
    if data["headers_footers"]:
        lines.extend(["## 页眉页脚", ""])
        lines.extend(data["headers_footers"])
        lines.append("")
    if data["media_files"]:
        lines.extend(["## 内嵌媒体", ""])
        lines.extend(data["media_files"])
        lines.append("")
    return "\n".join(lines)


def render_xlsx_markdown(path: Path, data: dict[str, Any]) -> str:
    lines = [f"# {path.name}", ""]
    for sheet in data["sheets"]:
        lines.extend(
            [
                f"## 工作表：{sheet['title']}",
                "",
                f"- 范围：{sheet['dimensions']}",
                f"- 合并单元格：{', '.join(sheet['merged_ranges']) or '无'}",
                f"- 冻结窗格：{sheet['freeze_panes'] or '无'}",
                f"- 图片数量：{sheet['images']}",
                "",
            ]
        )
        for cell in sheet["cells"]:
            text = cell["value"].replace("\n", " / ")
            suffix = ""
            if cell["data_type"] == "f":
                suffix = f" [公式；缓存值={cell['cached_value']}]"
            if cell.get("hyperlink"):
                suffix += f" [链接={cell['hyperlink']}]"
            lines.append(f"- {cell['cell']}: {text}{suffix}")
        lines.append("")
    return "\n".join(lines)


def render_pdf_markdown(path: Path, data: dict[str, Any]) -> str:
    lines = [f"# {path.name}", ""]
    for page in data["pages"]:
        lines.extend(
            [
                f"## 第 {page['page']} 页",
                "",
                page["text"] or "[本页无可提取文本]",
                "",
            ]
        )
        for index, table in enumerate(page["tables"], start=1):
            lines.extend([f"### 表格 {index}", ""])
            for row in table:
                lines.append(" | ".join(clean_text(item) for item in row))
            lines.append("")
    return "\n".join(lines)


def render_drawio_markdown(path: Path, data: dict[str, Any]) -> str:
    lines = [f"# {path.name}", ""]
    for cell in data["cells"]:
        relation = ""
        if cell["edge"] == "1":
            relation = f"（{cell['source']} -> {cell['target']}）"
        lines.append(
            f"- {cell['id']}: {cell['value'] or '[无文字]'} {relation}".rstrip()
        )
    return "\n".join(lines)


def main() -> None:
    files = sorted(
        path
        for path in ROOT.rglob("*")
        if path.is_file()
        and path.suffix.lower() in SUPPORTED
        and "research" not in path.relative_to(ROOT).parts
        and "tools" not in path.relative_to(ROOT).parts
    )

    manifest = []
    structured: dict[str, Any] = {}
    combined_markdown: list[str] = ["# 燕食乡全部来源读取记录", ""]

    for path in files:
        relative = path.relative_to(ROOT).as_posix()
        suffix = path.suffix.lower()
        item: dict[str, Any] = {
            "path": relative,
            "bytes": path.stat().st_size,
            "sha256": sha256(path),
        }
        try:
            if suffix == ".docx":
                item["content"] = read_docx(path)
                item["extracted_media"] = extract_docx_media(path)
                markdown = render_docx_markdown(path, item["content"])
            elif suffix == ".xlsx":
                item["content"] = read_xlsx(path)
                markdown = render_xlsx_markdown(path, item["content"])
            elif suffix == ".pdf":
                item["content"] = read_pdf(path)
                markdown = render_pdf_markdown(path, item["content"])
            elif suffix == ".drawio":
                item["content"] = read_drawio(path)
                markdown = render_drawio_markdown(path, item["content"])
            else:
                item["content"] = read_image(path)
                markdown = (
                    f"# {path.name}\n\n"
                    f"- 路径：{relative}\n"
                    f"- 尺寸：{item['content']['width']} x "
                    f"{item['content']['height']}\n"
                    f"- 格式：{item['content']['format']}\n"
                )
            item["status"] = "ok"
        except Exception as exc:  # Keep a complete manifest when one file fails.
            item["status"] = "error"
            item["error"] = f"{type(exc).__name__}: {exc}"
            markdown = f"# {path.name}\n\n读取失败：{item['error']}\n"

        manifest.append(
            {
                "path": relative,
                "bytes": item["bytes"],
                "sha256": item["sha256"],
                "status": item["status"],
                "error": item.get("error", ""),
            }
        )
        structured[relative] = item

        output_name = re.sub(r"[^0-9A-Za-z\u4e00-\u9fff._-]+", "_", relative)
        (OUT_DIR / f"{output_name}.md").write_text(markdown, encoding="utf-8")
        combined_markdown.extend(["---", "", markdown, ""])

    (OUT_DIR / "source_extract.json").write_text(
        json.dumps(structured, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    (OUT_DIR / "source_extract.md").write_text(
        "\n".join(combined_markdown),
        encoding="utf-8",
    )
    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    errors = [item for item in manifest if item["status"] != "ok"]
    print(
        json.dumps(
            {
                "files": len(manifest),
                "errors": errors,
                "output": str(OUT_DIR),
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
