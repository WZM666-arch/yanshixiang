from __future__ import annotations

import json
import re
from collections import defaultdict
from pathlib import Path

import openpyxl
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "燕食乡网站"
DATA_FILE = SITE / "js" / "data.js"
MAPPING_FILE = ROOT / "第8小组-作业3" / "4.1内容映射表.xlsx"
MANIFEST_FILE = ROOT / "research" / "extracted" / "manifest.json"
OUTPUT_FILE = SITE / "qa" / "content-validation.json"
BRAND_LOGO = SITE / "assets" / "brand" / "logo-mascot.png"
FX_PLUGIN = SITE / "js" / "plugins" / "yan-fx.js"
SERVICE_WORKER = SITE / "sw.js"


def load_site_data() -> dict:
    raw = DATA_FILE.read_text(encoding="utf-8").strip()
    match = re.fullmatch(r"window\.YANSHIXIANG_DATA\s*=\s*(.*);", raw, re.DOTALL)
    if not match:
        raise ValueError("js/data.js does not have the expected assignment")
    return json.loads(match.group(1))


def main() -> None:
    data = load_site_data()
    dishes = data["dishes"]
    ids = [dish["id"] for dish in dishes]
    id_set = set(ids)
    expected_ids = {f"D{number:03d}" for number in range(1, 57)}

    image_paths = []
    bad_images = []
    for dish in dishes:
        for key in ("image", "imageCard"):
            path = SITE / dish[key]
            image_paths.append(path)
            try:
                with Image.open(path) as image:
                    image.verify()
            except Exception as exc:
                bad_images.append({"path": str(path), "error": str(exc)})

    mapping_workbook = openpyxl.load_workbook(MAPPING_FILE, data_only=True)
    mapping_sheet = mapping_workbook.active
    mapping_rows = list(
        mapping_sheet.iter_rows(min_row=2, max_row=505, max_col=5, values_only=True)
    )
    by_block: dict[tuple[str, str], set[str]] = defaultdict(set)
    for _mapping_id, block, page, object_id, _description in mapping_rows:
        by_block[(str(block), str(page))].add(str(object_id))

    mapping_checks = {
        f"{block}|{page}": {
            "count": len(object_ids),
            "complete": object_ids == expected_ids,
        }
        for (block, page), object_ids in sorted(by_block.items())
    }

    manifest = json.loads(MANIFEST_FILE.read_text(encoding="utf-8"))
    brand_image = {}
    try:
        with Image.open(BRAND_LOGO) as image:
            image.verify()
        with Image.open(BRAND_LOGO) as image:
            brand_image = {
                "path": str(BRAND_LOGO),
                "width": image.width,
                "height": image.height,
                "valid": True,
            }
    except Exception as exc:
        brand_image = {"path": str(BRAND_LOGO), "valid": False, "error": str(exc)}
    validation = {
        "dish_count": len(dishes),
        "unique_dish_ids": len(id_set) == len(ids),
        "complete_id_range": id_set == expected_ids,
        "cafeteria_entry_count": len(data["cafeterias"]),
        "cafeteria_counts": {
            item["name"]: item["count"] for item in data["cafeterias"]
        },
        "webp_file_count": len(image_paths),
        "bad_images": bad_images,
        "mapping_row_count": len(mapping_rows),
        "mapping_block_count": len(by_block),
        "mapping_checks": mapping_checks,
        "mapping_complete": (
            len(mapping_rows) == 504
            and len(by_block) == 9
            and all(item["complete"] for item in mapping_checks.values())
        ),
        "source_file_count": len(manifest),
        "source_read_failures": [
            item for item in manifest if item.get("status") != "ok"
        ],
        "brand_logo": brand_image,
        "sample_post_count": len(data.get("samplePosts", [])),
        "sample_meal_post_count": sum(
            1 for post in data.get("samplePosts", []) if post.get("kind") == "meal"
        ),
        "fx_plugin_exists": FX_PLUGIN.exists(),
        "service_worker_caches_plugin": (
            "js/plugins/yan-fx.js" in SERVICE_WORKER.read_text(encoding="utf-8")
            if SERVICE_WORKER.exists()
            else False
        ),
        "cafeteria_emoji_complete": all(
            bool(item.get("emoji")) for item in data.get("cafeterias", [])
        ),
    }
    validation["passed"] = all(
        [
            validation["dish_count"] == 56,
            validation["unique_dish_ids"],
            validation["complete_id_range"],
            validation["cafeteria_entry_count"] == 10,
            validation["webp_file_count"] == 112,
            not validation["bad_images"],
            validation["mapping_complete"],
            validation["source_file_count"] == 81,
            not validation["source_read_failures"],
            validation["brand_logo"].get("valid"),
            validation["sample_post_count"] >= 8,
            validation["sample_meal_post_count"] >= 2,
            validation["fx_plugin_exists"],
            validation["service_worker_caches_plugin"],
            validation["cafeteria_emoji_complete"],
        ]
    )
    OUTPUT_FILE.write_text(
        json.dumps(validation, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(json.dumps(validation, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
