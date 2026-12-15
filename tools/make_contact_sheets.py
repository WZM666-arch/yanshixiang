from __future__ import annotations

import json
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[1]
IMAGE_ROOT = (
    ROOT
    / "第8小组-作业2"
    / "第8小组-作业2"
    / "1.1数据来源具体内容"
    / "信息架构数据来源具体内容"
    / "菜品图片"
)
OUT_DIR = ROOT / "research" / "contact-sheets"
OUT_DIR.mkdir(parents=True, exist_ok=True)
FONT_PATH = Path("C:/Windows/Fonts/msyh.ttc")


def dhash(path: Path, size: int = 8) -> str:
    with Image.open(path) as image:
        gray = ImageOps.exif_transpose(image).convert("L").resize((size + 1, size))
        pixels = list(gray.getdata())
    bits = []
    for y in range(size):
        offset = y * (size + 1)
        for x in range(size):
            bits.append("1" if pixels[offset + x] > pixels[offset + x + 1] else "0")
    return f"{int(''.join(bits), 2):016x}"


def make_sheet(files: list[Path], destination: Path, start_number: int, end_number: int) -> None:
    columns = 4
    rows = math.ceil(len(files) / columns)
    cell_width = 380
    image_height = 300
    caption_height = 74
    cell_height = image_height + caption_height
    sheet = Image.new("RGB", (columns * cell_width, rows * cell_height), "#F6F4F1")
    draw = ImageDraw.Draw(sheet)
    title_font = ImageFont.truetype(str(FONT_PATH), 26)
    caption_font = ImageFont.truetype(str(FONT_PATH), 20)

    for index, path in enumerate(files):
        row, column = divmod(index, columns)
        left = column * cell_width
        top = row * cell_height

        with Image.open(path) as source:
            image = ImageOps.exif_transpose(source).convert("RGB")
            fitted = ImageOps.contain(
                image,
                (cell_width - 24, image_height - 18),
                method=Image.Resampling.LANCZOS,
            )
        x = left + (cell_width - fitted.width) // 2
        y = top + (image_height - fitted.height) // 2
        sheet.paste(fitted, (x, y))

        draw.rectangle(
            (left, top + image_height, left + cell_width - 1, top + cell_height - 1),
            fill="#FFFFFF",
            outline="#D9D3CD",
        )
        draw.text(
            (left + 14, top + image_height + 10),
            path.name,
            font=caption_font,
            fill="#262629",
        )
        draw.text(
            (left + 14, top + image_height + 40),
            str(path.parent.name),
            font=caption_font,
            fill="#746D68",
        )

    draw.rectangle((0, 0, sheet.width, 50), fill="#8A2737")
    draw.text(
        (16, 10),
        f"燕食乡菜品实拍核验 {start_number:02d}-{end_number:02d}",
        font=title_font,
        fill="#FFFFFF",
    )
    sheet.save(destination, quality=92)


def main() -> None:
    files = sorted(
        (path for path in IMAGE_ROOT.rglob("*.jpg") if path.is_file()),
        key=lambda path: int(path.name.split("-", 1)[0]),
    )
    audit = []
    for path in files:
        with Image.open(path) as image:
            audit.append(
                {
                    "number": int(path.name.split("-", 1)[0]),
                    "filename": path.name,
                    "cafeteria": path.parent.name,
                    "width": image.width,
                    "height": image.height,
                    "dhash": dhash(path),
                }
            )

    sheet_size = 14
    for offset in range(0, len(files), sheet_size):
        batch = files[offset : offset + sheet_size]
        first = int(batch[0].name.split("-", 1)[0])
        last = int(batch[-1].name.split("-", 1)[0])
        make_sheet(batch, OUT_DIR / f"dishes-{offset // sheet_size + 1}.jpg", first, last)

    duplicates = []
    by_hash: dict[str, list[str]] = {}
    for item in audit:
        by_hash.setdefault(item["dhash"], []).append(item["filename"])
    for names in by_hash.values():
        if len(names) > 1:
            duplicates.append(names)

    report = {
        "count": len(audit),
        "numbers": [item["number"] for item in audit],
        "cafeteria_counts": {
            name: sum(1 for item in audit if item["cafeteria"] == name)
            for name in sorted({item["cafeteria"] for item in audit})
        },
        "duplicate_dhash_groups": duplicates,
        "images": audit,
    }
    (ROOT / "research" / "image_audit.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
