from __future__ import annotations

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "燕食乡网站"
CACHE_NAME = "yanshixiang-shell-v10-20261216"


def main() -> None:
    images = sorted(
        f"./assets/dishes/{path.name}" for path in (SITE / "assets" / "dishes").glob("*.webp")
    )
    assets = [
        "./",
        "./index.html",
        "./css/styles.css",
        "./js/app.js",
        "./js/data.js",
        "./js/plugins/yan-fx.js",
        "./assets/brand/logo-mascot.png",
        "./assets/brand/intro-story.mp4",
        "./assets/illustrations/campus-food-map.svg",
        "./assets/textures/paper-grain.png",
        *images,
    ]
    source = f"""const CACHE_NAME = {json.dumps(CACHE_NAME)};
const CORE_ASSETS = {json.dumps(assets, ensure_ascii=False, indent=2)};
const IMAGE_PATTERN = /\\.webp$|\\.png$|\\.jpg$/i;
const MEDIA_PATTERN = /\\.mp4$/i;
const CORE_PATTERN = /\\.(?:html|css|js)$|\\/$/i;

self.addEventListener("install", (event) => {{
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting()),
  );
}});

self.addEventListener("activate", (event) => {{
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
}});

self.addEventListener("fetch", (event) => {{
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {{
    event.respondWith(
      fetch(request)
        .then((response) => {{
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          return response;
        }})
        .catch(() => caches.match("./index.html")),
    );
    return;
  }}

  if (IMAGE_PATTERN.test(url.pathname) || MEDIA_PATTERN.test(url.pathname)) {{
    event.respondWith(
      caches.match(request, {{ ignoreSearch: true }}).then((cached) => {{
        if (cached) return cached;
        return fetch(request).then((response) => {{
          if (response.ok && response.status === 200) {{
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }}
          return response;
        }});
      }}),
    );
    return;
  }}

  if (CORE_PATTERN.test(url.pathname)) {{
    event.respondWith(
      fetch(request)
        .then((response) => {{
          if (response.ok) {{
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }}
          return response;
        }})
        .catch(() => caches.match(request, {{ ignoreSearch: true }})),
    );
  }}
}});
"""
    target = SITE / "sw.js"
    target.write_text(source, encoding="utf-8")
    print(f"{target} ({target.stat().st_size} bytes, {len(assets)} cached assets)")


if __name__ == "__main__":
    main()
