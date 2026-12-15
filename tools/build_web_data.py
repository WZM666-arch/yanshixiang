from __future__ import annotations

import json
import math
import re
from pathlib import Path

import openpyxl
from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "燕食乡网站"
DATA_DIR = SITE / "js"
IMAGE_OUT = SITE / "assets" / "dishes"
IMAGE_SOURCE = (
    ROOT
    / "第8小组-作业2"
    / "第8小组-作业2"
    / "1.1数据来源具体内容"
    / "信息架构数据来源具体内容"
    / "菜品图片"
)
METADATA_XLSX = (
    ROOT
    / "第8小组-作业2"
    / "第8小组-作业2"
    / "3.2内容元数据表.xlsx"
)
CONTENT_XLSX = ROOT / "第8小组-作业2" / "第8小组-作业2" / "1.2内容清单.xlsx"

CAFETERIAS = [
    {
        "name": "家园食堂",
        "shortName": "家园",
        "slug": "jiayuan",
        "emoji": "🏡",
        "aliases": ["家园"],
        "pending": False,
        "descriptor": "从粤式烧味到闽南米线，选择密集。",
    },
    {
        "name": "学一食堂",
        "shortName": "学一",
        "slug": "xueyi",
        "emoji": "🥟",
        "aliases": ["学一"],
        "pending": False,
        "descriptor": "紧凑菜单里的面食与卷饼。",
    },
    {
        "name": "学五食堂",
        "shortName": "学五",
        "slug": "xuewu",
        "emoji": "🍕",
        "aliases": ["学五"],
        "pending": False,
        "descriptor": "面食、西式快餐与全天供应。",
    },
    {
        "name": "农园食堂",
        "shortName": "农园",
        "slug": "nongyuan",
        "emoji": "🥣",
        "aliases": ["农园"],
        "pending": False,
        "descriptor": "川渝、东南亚与暖汤风味并存。",
    },
    {
        "name": "艺园食堂",
        "shortName": "艺园",
        "slug": "yiyuan",
        "emoji": "🍛",
        "aliases": ["艺园"],
        "pending": False,
        "descriptor": "小炒套餐窗口，盖饭选择集中。",
    },
    {
        "name": "佟园食堂",
        "shortName": "佟园",
        "slug": "tongyuan",
        "emoji": "🥩",
        "aliases": ["佟园"],
        "pending": False,
        "descriptor": "首批记录中的一碗跷脚牛肉。",
    },
    {
        "name": "燕南食堂",
        "shortName": "燕南",
        "slug": "yannan",
        "emoji": "🍱",
        "aliases": ["燕南"],
        "pending": False,
        "descriptor": "日韩、炒菜与熟食窗口。",
    },
    {
        "name": "畅春园食堂",
        "shortName": "畅春园",
        "slug": "changchunyuan",
        "emoji": "🍗",
        "aliases": ["畅春园"],
        "pending": False,
        "descriptor": "海南鸡饭与铁板、面食窗口。",
    },
    {
        "name": "勺园食堂",
        "shortName": "勺园",
        "slug": "shaoyuan",
        "emoji": "🪷",
        "aliases": ["勺园"],
        "pending": True,
        "descriptor": "资料显示设施改造中，菜品待补录。",
    },
    {
        "name": "松林餐厅",
        "shortName": "松林",
        "slug": "songlin",
        "emoji": "🌲",
        "aliases": ["松林"],
        "pending": True,
        "descriptor": "早餐与晚餐有固定供应，菜品待补录。",
    },
]

REVIEW_TAGS = ["偏咸", "偏甜", "分量足", "分量少", "性价比高", "性价比低"]
DUPLICATE_IMAGE_IDS = {
    "D045": "D054",
    "D054": "D045",
    "D048": "D050",
    "D050": "D048",
}


def text(value: object) -> str:
    if value is None:
        return ""
    if hasattr(value, "strftime"):
        return value.strftime("%Y-%m-%d")
    return str(value).strip()


def to_number(value: object) -> float | None:
    if value is None or value == "":
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def canonical_cafeteria(value: str) -> str:
    for item in CAFETERIAS:
        if value in (item["name"], item["shortName"]):
            return item["name"]
    return value


def slug_for_cafeteria(value: str) -> str:
    for item in CAFETERIAS:
        if value in (item["name"], item["shortName"]):
            return item["slug"]
    return value


def variant_prices(price: str) -> tuple[list[float], list[str]]:
    matches = re.findall(r"(\d+(?:\.\d+)?)\s*元?\s*[（(]([^）)]+)[）)]", price)
    if matches:
        return [float(value) for value, _label in matches], [
            label for _value, label in matches
        ]
    return [float(item) for item in re.findall(r"\d+(?:\.\d+)?", price)], []


def price_number(price: str) -> float:
    numbers, _labels = variant_prices(price)
    if "基础版" in price and numbers:
        return numbers[0]
    return min(numbers) if numbers else 0


def price_display(price: str) -> str:
    if not price:
        return "未记录"
    raw = price.replace("元", "")
    numbers, labels = variant_prices(raw)
    if not numbers:
        return price
    minimum = min(numbers)
    minimum_text = str(int(minimum)) if minimum.is_integer() else f"{minimum:g}"
    if "基础版" in labels:
        base = numbers[0]
        base_text = str(int(base)) if base.is_integer() else f"{base:g}"
        return f"¥{base_text} / 基础版"
    if any(label in ("9寸", "七寸") for label in labels):
        return f"¥{minimum_text} 起"
    if "/个" in price or "/罐" in price or "/两" in price:
        unit = "个" if "/个" in price else "罐" if "/罐" in price else "两"
        return f"¥{minimum_text} / {unit}"
    if labels == ["小份"]:
        return f"¥{minimum_text} / 小份"
    if len(numbers) > 1 or any(mark in price for mark in ("+", "；")):
        return f"¥{minimum_text} 起"
    return f"¥{minimum_text}"


def parse_slots(time_value: str) -> list[dict[str, str | int]]:
    slots = []
    for start, end in re.findall(r"(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})", time_value):
        start_minutes = int(start.split(":")[0]) * 60 + int(start.split(":")[1])
        end_minutes = int(end.split(":")[0]) * 60 + int(end.split(":")[1])
        slots.append({"start": start, "end": end, "startMin": start_minutes, "endMin": end_minutes})
    return slots


def meal_periods(slots: list[dict[str, str | int]]) -> list[str]:
    periods: set[str] = set()
    for slot in slots:
        start = int(slot["startMin"])
        end = int(slot["endMin"])
        if start < 10 * 60 + 30 and end > 7 * 60 + 30:
            periods.add("早餐")
        if start < 15 * 60 and end > 10 * 60 + 30:
            periods.add("午餐")
        if end >= 17 * 60 or start >= 16 * 60:
            periods.add("晚餐")
    return [item for item in ("早餐", "午餐", "晚餐") if item in periods]


def optimize_image(source: Path, dish_id: str) -> dict[str, str | int]:
    IMAGE_OUT.mkdir(parents=True, exist_ok=True)
    large_path = IMAGE_OUT / f"{dish_id}.webp"
    card_path = IMAGE_OUT / f"{dish_id}-card.webp"
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGB")
        width, height = image.size
        if large_path.exists() and card_path.exists():
            return {
                "image": f"assets/dishes/{dish_id}.webp",
                "imageCard": f"assets/dishes/{dish_id}-card.webp",
                "imageWidth": width,
                "imageHeight": height,
            }
        large = image.copy()
        large.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
        large.save(large_path, "WEBP", quality=84, method=6)

        ratio = max(640 / width, 480 / height)
        resized = image.resize(
            (max(640, math.ceil(width * ratio)), max(480, math.ceil(height * ratio))),
            Image.Resampling.LANCZOS,
        )
        left = max(0, (resized.width - 640) // 2)
        top = max(0, (resized.height - 480) // 2)
        card = resized.crop((left, top, left + 640, top + 480))
        card.save(card_path, "WEBP", quality=80, method=6)

    return {
        "image": f"assets/dishes/{dish_id}.webp",
        "imageCard": f"assets/dishes/{dish_id}-card.webp",
        "imageWidth": width,
        "imageHeight": height,
    }


def image_for_number(number: int) -> Path:
    matches = list(IMAGE_SOURCE.rglob(f"{number:02d}-*.jpg"))
    if number == 1:
        matches = list(IMAGE_SOURCE.rglob("1-*.jpg"))
    if len(matches) != 1:
        matches = [
            path
            for path in IMAGE_SOURCE.rglob("*.jpg")
            if int(path.name.split("-", 1)[0]) == number
        ]
    if len(matches) != 1:
        raise RuntimeError(f"Image {number:02d} resolved to {len(matches)} files")
    return matches[0]


def load_credits() -> dict[int, dict[str, str]]:
    workbook = openpyxl.load_workbook(CONTENT_XLSX, data_only=True)
    sheet = workbook.active
    credits = {}
    for number in range(1, 57):
        row = number + 1
        credits[number] = {
            "filename": text(sheet.cell(row, 2).value),
            "credit": text(sheet.cell(row, 7).value),
        }
    return credits


def load_dishes() -> list[dict]:
    workbook = openpyxl.load_workbook(METADATA_XLSX, data_only=True)
    sheet = workbook["菜品元数据赋值表"]
    credits = load_credits()
    dishes = []

    for index, row in enumerate(sheet.iter_rows(min_row=3, max_row=58, values_only=True), start=1):
        (
            dish_id,
            name,
            pinyin,
            ingredients,
            flavor,
            specification,
            price,
            service_time,
            score,
            review_count,
            cafeteria,
            floor,
            window,
            _image_reference,
            source_reference,
            verification,
            record_date,
        ) = row

        cafeteria_name = canonical_cafeteria(text(cafeteria))
        source_image = image_for_number(index)
        image_data = optimize_image(source_image, text(dish_id))
        slots = parse_slots(text(service_time))
        periods = meal_periods(slots)
        price_value = price_number(text(price))
        image_issue = ""
        if text(dish_id) in DUPLICATE_IMAGE_IDS:
            image_issue = f"与 {DUPLICATE_IMAGE_IDS[text(dish_id)]} 使用同一张实拍图，待复核。"

        ingredient_text = text(ingredients).replace("、", "、")
        search_parts = [
            text(name),
            text(pinyin),
            text(ingredients),
            text(flavor),
            cafeteria_name,
            text(floor),
            text(window),
            source_image.stem,
        ]

        dishes.append(
            {
                "id": text(dish_id),
                "number": index,
                "name": text(name),
                "pinyin": text(pinyin),
                "ingredients": text(ingredients),
                "ingredientList": [item for item in text(ingredients).split("、") if item],
                "flavor": text(flavor),
                "specification": text(specification),
                "price": text(price),
                "priceDisplay": price_display(text(price)),
                "priceValue": price_value,
                "serviceTime": text(service_time),
                "slots": slots,
                "mealPeriods": periods,
                "score": to_number(score),
                "reviewCount": int(review_count or 0),
                "cafeteria": cafeteria_name,
                "cafeteriaShort": next(
                    (item["shortName"] for item in CAFETERIAS if item["name"] == cafeteria_name),
                    cafeteria_name,
                ),
                "cafeteriaSlug": slug_for_cafeteria(cafeteria_name),
                "floor": text(floor),
                "window": text(window),
                "sourceReference": text(source_reference),
                "verification": text(verification),
                "recordDate": text(record_date),
                "imageFilename": source_image.name,
                "imageCredit": credits[index]["credit"],
                "imageIssue": image_issue,
                "summary": f"{ingredient_text}为主，{text(flavor)}风味，适合{('、'.join(periods) if periods else '按档口时段')}选择。",
                "searchText": " ".join(search_parts).lower(),
                **image_data,
            }
        )
    if len(dishes) != 56:
        raise RuntimeError(f"Expected 56 dishes, built {len(dishes)}")
    return dishes


def cafeteria_data(dishes: list[dict]) -> list[dict]:
    result = []
    for item in CAFETERIAS:
        related = [dish for dish in dishes if dish["cafeteria"] == item["name"]]
        top = max(related, key=lambda dish: dish["score"] or 0) if related else None
        floors = []
        for dish in related:
            if dish["floor"] != "未采集" and dish["floor"] not in floors:
                floors.append(dish["floor"])
        flavors = []
        for dish in related:
            if dish["flavor"] not in flavors:
                flavors.append(dish["flavor"])
        result.append(
            {
                **item,
                "count": len(related),
                "floors": floors,
                "flavors": flavors[:4],
                "topDishId": top["id"] if top else "",
                "topDishName": top["name"] if top else "",
                "topDishImage": top["imageCard"] if top else "",
            }
        )
    return result


ACTIVITIES = [
    {
        "id": "winter-soup",
        "kicker": "燕园暖食计划",
        "title": "一碗热汤，照见燕园冬日",
        "summary": "从荔枝排骨汤到木瓜老鸡汤，沿着热气找到冬日里最安稳的一餐。",
        "cafeteria": "农园食堂",
        "date": "2026.12.14",
        "time": "午餐 11:00-13:00；晚餐 17:00-19:00",
        "location": "农园食堂二层特色米粉窗口",
        "imageDishId": "D016",
        "body": [
            "天气转凉时，一碗汤往往比一份菜单更有方向感。本期体验路线把农园食堂的二层窗口串在一起，适合在午间或晚间顺路体验。",
            "页面展示的菜品信息来自前期实拍与菜单采集。供应情况可能随窗口调整，出发前请以现场公示和菜品详情中的供应时段为准。",
            "活动期间，燕食乡会持续更新窗口提示与同学实拍。若现场供应有调整，以食堂窗口公示为准。",
        ],
    },
    {
        "id": "menu-check",
        "kicker": "菜单共建",
        "title": "一起把菜单补完整",
        "summary": "发现售价、楼层或供应时段有变化，或者菜单里少了一道新菜？上传实拍和现场信息，一起把菜单补完整。",
        "cafeteria": "全部食堂",
        "date": "2026.12.12",
        "time": "长期有效",
        "location": "燕食乡网站内",
        "imageDishId": "D028",
        "body": [
            "菜单变化快，单次采集很难覆盖所有窗口。燕食乡的菜单共建局同时提供“补全菜单”和“纠错更新”两个入口：既可以为待补录食堂添加新菜，也可以更新已有菜品的价格、位置、窗口、供应时段与图片。",
            "提交前请确认内容来自现场菜单或本人实拍。补全内容需要提供食堂、菜名、价格、楼层窗口、口味和供应时段，并可选上传一张清晰图片；每条内容会先进入待核验区，通过核对后再写入公开菜单。",
        ],
    },
]

SAMPLE_POSTS = [
    {
        "id": "S001",
        "dishId": "D001",
        "user": "未名湖边的饭搭子",
        "time": "2 小时前",
        "rating": 4.5,
        "tags": ["分量足", "性价比高"],
        "body": "鸡肉和米饭搭得很稳，午餐高峰排队也能接受。第一次来直接点招牌不会出错。",
    },
    {
        "id": "S002",
        "dishId": "D007",
        "user": "南门走读生",
        "time": "5 小时前",
        "rating": 4.3,
        "tags": ["分量足"],
        "body": "汤底清鲜，云吞给得实在。适合想吃热乎汤面又不想排太久的时候。",
    },
    {
        "id": "S003",
        "dishId": "D051",
        "user": "今天也不想起名",
        "time": "昨天",
        "rating": 4,
        "tags": ["偏咸", "性价比高"],
        "body": "牛柳很嫩，红汤拌饭很下饭。口味偏重，建议配一杯水。",
    },
    {
        "id": "S004",
        "dishId": "D040",
        "user": "燕南熟客",
        "time": "昨天",
        "rating": 4.2,
        "tags": ["偏咸", "分量足"],
        "body": "卤味很足，按两称重，第一次拿不准量可以少一点再添。",
    },
    {
        "id": "S005",
        "dishId": "D023",
        "user": "食堂观察员",
        "time": "2 天前",
        "rating": 4.6,
        "tags": ["分量足", "性价比高"],
        "body": "牛肉片给得不少，清汤不抢味。适合想吃肉又不想吃得太油的一餐。",
    },
    {
        "id": "S006",
        "dishId": "D016",
        "user": "热汤派",
        "time": "3 天前",
        "rating": 4.4,
        "tags": ["偏甜", "分量足"],
        "body": "荔枝的清甜比较明显，排骨炖得软。喜欢咸口的话可以先看详情里的口味标签。",
    },
    {
        "id": "S007",
        "kind": "meal",
        "dishId": "D016",
        "user": "未名湖边的饭搭子",
        "time": "48 分钟前",
        "rating": 4.6,
        "tags": ["分量足", "性价比高"],
        "body": "今晚想去农园喝热汤，已经定好窗口，还有 2 个位置。想一起吃的同学直接举手，按时在窗口旁集合。",
        "mealDetails": {
            "cafeteria": "农园食堂",
            "time": "今天 17:40",
            "seats": 3,
            "joinedBase": 1,
        },
    },
    {
        "id": "S008",
        "kind": "meal",
        "dishId": "D025",
        "user": "南门走读生",
        "time": "1 小时前",
        "rating": 4.5,
        "tags": ["分量足"],
        "body": "明天中午想拼一份九寸披萨，两个人分刚刚好。还差 1 位，口味可以商量。",
        "mealDetails": {
            "cafeteria": "学五食堂",
            "time": "明天 12:10",
            "seats": 2,
            "joinedBase": 1,
        },
    },
]


def build() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    dishes = load_dishes()
    cafeterias = cafeteria_data(dishes)
    output = {
        "meta": {
            "name": "燕食乡",
            "description": "北京大学食堂菜品决策网站",
            "dishCount": len(dishes),
            "cafeteriaCount": sum(1 for item in cafeterias if item["count"] > 0),
            "entryCount": len(cafeterias),
            "dataDate": "2026-11-20",
            "siteVersion": "燕食乡 2026.12",
            "notice": "评分与社区动态来自用户共创；菜单信息以现场公示为准。",
        },
        "dishes": dishes,
        "cafeterias": cafeterias,
        "activities": ACTIVITIES,
        "samplePosts": SAMPLE_POSTS,
        "reviewTags": REVIEW_TAGS,
        "mealPeriods": ["早餐", "午餐", "晚餐"],
        "quickSearches": ["海南鸡饭", "香辣", "农园", "面食", "汤"],
    }
    target = DATA_DIR / "data.js"
    target.write_text(
        "window.YANSHIXIANG_DATA = "
        + json.dumps(output, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )
    (ROOT / "research" / "web_data_summary.json").write_text(
        json.dumps(
            {
                "meta": output["meta"],
                "cafeterias": [
                    {
                        "name": item["name"],
                        "slug": item["slug"],
                        "count": item["count"],
                        "pending": item["pending"],
                    }
                    for item in cafeterias
                ],
                "duplicate_images": {
                    dish_id: dish["imageFilename"]
                    for dish_id, dish in ((dish["id"], dish) for dish in dishes)
                    if dish["imageIssue"]
                },
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    print(
        json.dumps(
            {
                "data": str(target),
                "dishes": len(dishes),
                "cafeterias": len(cafeterias),
                "total_bytes": sum(
                    path.stat().st_size for path in IMAGE_OUT.glob("*.webp")
                ),
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    build()
