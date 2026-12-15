from __future__ import annotations

import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "燕食乡网站"
ILLUSTRATIONS = SITE / "assets" / "illustrations"
TEXTURES = SITE / "assets" / "textures"
ILLUSTRATIONS.mkdir(parents=True, exist_ok=True)
TEXTURES.mkdir(parents=True, exist_ok=True)


def build_paper_grain() -> None:
    size = 512
    rng = np.random.default_rng(1898)
    base = rng.normal(0, 1, (size, size))
    coarse = rng.normal(0, 1, (size // 8, size // 8))
    coarse_image = Image.fromarray(
        np.uint8(np.clip((coarse + 3) / 6 * 255, 0, 255)), mode="L"
    ).resize((size, size), Image.Resampling.BICUBIC)
    coarse_values = (np.asarray(coarse_image, dtype=float) - 127.5) / 127.5
    value = np.clip(128 + base * 22 + coarse_values * 18, 0, 255).astype("uint8")
    texture = Image.fromarray(value, mode="L").convert("RGBA")
    texture.putalpha(24)

    fibers = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(fibers)
    py_rng = random.Random(1898)
    for _ in range(180):
        x = py_rng.randrange(size)
        y = py_rng.randrange(size)
        length = py_rng.randrange(5, 26)
        angle_bias = py_rng.randrange(-2, 3)
        draw.line(
            (x, y, x + length, y + angle_bias),
            fill=(70, 62, 52, py_rng.randrange(8, 18)),
            width=1,
        )
    fibers = fibers.filter(ImageFilter.GaussianBlur(0.35))
    texture = Image.alpha_composite(texture, fibers)
    texture.save(TEXTURES / "paper-grain.png", optimize=True)


def build_campus_map() -> None:
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 520">
  <title>燕园食堂数量示意地图</title>
  <desc>非精确地理地图：以节点大小表示八所已有菜单食堂的菜品数量，另保留勺园和松林两个待补录入口。</desc>
  <defs>
    <pattern id="map-grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="#16355f" stroke-opacity=".09" stroke-width="1"/>
    </pattern>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0b2346" flood-opacity=".16"/>
    </filter>
  </defs>
  <rect x="18" y="18" width="724" height="452" rx="26" fill="url(#map-grid)"/>
  <path d="M62 264C161 215 250 282 373 241S597 197 704 224" fill="none" stroke="#3f7eb7" stroke-opacity=".28" stroke-width="5"/>
  <path d="M76 285C178 239 270 300 382 262S605 219 692 246" fill="none" stroke="#3f7eb7" stroke-opacity=".62" stroke-width="1.5"/>
  <path d="M632 78V408M607 408H657M642 109H622M651 161H613M660 215H604M664 271H600" fill="none" stroke="#16355f" stroke-opacity=".55" stroke-width="2"/>
  <circle cx="632" cy="66" r="6" fill="none" stroke="#16355f" stroke-opacity=".55" stroke-width="2"/>
  <text x="258" y="68" fill="#16355f" fill-opacity=".62" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="12" letter-spacing="2">博雅塔 · 校园轴线</text>
  <text x="373" y="236" fill="#2f6690" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="12" letter-spacing="5" text-anchor="middle">未 名 湖 水 纹</text>
  <g font-family="Microsoft YaHei, PingFang SC, sans-serif" text-anchor="middle">
    <g filter="url(#soft)">
      <circle cx="140" cy="142" r="12" fill="#ae3544"/>
      <circle cx="293" cy="112" r="22" fill="#ae3544"/>
      <circle cx="459" cy="128" r="27" fill="#ae3544"/>
      <circle cx="572" cy="188" r="25" fill="#ae3544"/>
      <circle cx="479" cy="242" r="18" fill="#ae3544"/>
      <circle cx="366" cy="263" r="14" fill="#ae3544"/>
      <circle cx="236" cy="242" r="9" fill="#ae3544"/>
      <circle cx="163" cy="331" r="8" fill="#ae3544"/>
    </g>
    <g fill="#101f35" font-size="17" font-weight="700">
      <text x="140" y="116">畅春园</text>
      <text x="293" y="78">农园</text>
      <text x="459" y="88">艺园</text>
      <text x="572" y="152">学五</text>
      <text x="479" y="278">家园</text>
      <text x="366" y="294">燕南</text>
      <text x="232" y="274">学一</text>
      <text x="163" y="360">佟园</text>
    </g>
    <g fill="#fffaf2" font-size="13" font-weight="700">
      <text x="293" y="117">10</text>
      <text x="459" y="133">13</text>
      <text x="572" y="193">12</text>
      <text x="479" y="247">8</text>
      <text x="366" y="268">6</text>
      <text x="236" y="246">2</text>
      <text x="163" y="335">1</text>
    </g>
    <g fill="#796e63" font-size="12">
      <text x="140" y="163">4 道</text>
      <text x="163" y="380">1 道</text>
    </g>
    <g fill="none" stroke="#736c66" stroke-width="2" stroke-dasharray="5 5">
      <circle cx="375" cy="367" r="10"/>
      <circle cx="580" cy="358" r="10"/>
    </g>
    <g fill="#514d4a" font-size="16" font-weight="700">
      <text x="375" y="399">勺园</text>
      <text x="580" y="390">松林</text>
    </g>
    <g fill="#8a8179" font-size="11">
      <text x="375" y="416">待补录</text>
      <text x="580" y="407">待补录</text>
    </g>
  </g>
</svg>
"""
    (ILLUSTRATIONS / "campus-food-map.svg").write_text(svg, encoding="utf-8")


def main() -> None:
    build_paper_grain()
    build_campus_map()
    print(
        {
            "paper": str(TEXTURES / "paper-grain.png"),
            "map": str(ILLUSTRATIONS / "campus-food-map.svg"),
        }
    )


if __name__ == "__main__":
    main()
