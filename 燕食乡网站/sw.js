const CACHE_NAME = "yanshixiang-shell-v10-20261216";
const CORE_ASSETS = [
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
  "./assets/dishes/D001-card.webp",
  "./assets/dishes/D001.webp",
  "./assets/dishes/D002-card.webp",
  "./assets/dishes/D002.webp",
  "./assets/dishes/D003-card.webp",
  "./assets/dishes/D003.webp",
  "./assets/dishes/D004-card.webp",
  "./assets/dishes/D004.webp",
  "./assets/dishes/D005-card.webp",
  "./assets/dishes/D005.webp",
  "./assets/dishes/D006-card.webp",
  "./assets/dishes/D006.webp",
  "./assets/dishes/D007-card.webp",
  "./assets/dishes/D007.webp",
  "./assets/dishes/D008-card.webp",
  "./assets/dishes/D008.webp",
  "./assets/dishes/D009-card.webp",
  "./assets/dishes/D009.webp",
  "./assets/dishes/D010-card.webp",
  "./assets/dishes/D010.webp",
  "./assets/dishes/D011-card.webp",
  "./assets/dishes/D011.webp",
  "./assets/dishes/D012-card.webp",
  "./assets/dishes/D012.webp",
  "./assets/dishes/D013-card.webp",
  "./assets/dishes/D013.webp",
  "./assets/dishes/D014-card.webp",
  "./assets/dishes/D014.webp",
  "./assets/dishes/D015-card.webp",
  "./assets/dishes/D015.webp",
  "./assets/dishes/D016-card.webp",
  "./assets/dishes/D016.webp",
  "./assets/dishes/D017-card.webp",
  "./assets/dishes/D017.webp",
  "./assets/dishes/D018-card.webp",
  "./assets/dishes/D018.webp",
  "./assets/dishes/D019-card.webp",
  "./assets/dishes/D019.webp",
  "./assets/dishes/D020-card.webp",
  "./assets/dishes/D020.webp",
  "./assets/dishes/D021-card.webp",
  "./assets/dishes/D021.webp",
  "./assets/dishes/D022-card.webp",
  "./assets/dishes/D022.webp",
  "./assets/dishes/D023-card.webp",
  "./assets/dishes/D023.webp",
  "./assets/dishes/D024-card.webp",
  "./assets/dishes/D024.webp",
  "./assets/dishes/D025-card.webp",
  "./assets/dishes/D025.webp",
  "./assets/dishes/D026-card.webp",
  "./assets/dishes/D026.webp",
  "./assets/dishes/D027-card.webp",
  "./assets/dishes/D027.webp",
  "./assets/dishes/D028-card.webp",
  "./assets/dishes/D028.webp",
  "./assets/dishes/D029-card.webp",
  "./assets/dishes/D029.webp",
  "./assets/dishes/D030-card.webp",
  "./assets/dishes/D030.webp",
  "./assets/dishes/D031-card.webp",
  "./assets/dishes/D031.webp",
  "./assets/dishes/D032-card.webp",
  "./assets/dishes/D032.webp",
  "./assets/dishes/D033-card.webp",
  "./assets/dishes/D033.webp",
  "./assets/dishes/D034-card.webp",
  "./assets/dishes/D034.webp",
  "./assets/dishes/D035-card.webp",
  "./assets/dishes/D035.webp",
  "./assets/dishes/D036-card.webp",
  "./assets/dishes/D036.webp",
  "./assets/dishes/D037-card.webp",
  "./assets/dishes/D037.webp",
  "./assets/dishes/D038-card.webp",
  "./assets/dishes/D038.webp",
  "./assets/dishes/D039-card.webp",
  "./assets/dishes/D039.webp",
  "./assets/dishes/D040-card.webp",
  "./assets/dishes/D040.webp",
  "./assets/dishes/D041-card.webp",
  "./assets/dishes/D041.webp",
  "./assets/dishes/D042-card.webp",
  "./assets/dishes/D042.webp",
  "./assets/dishes/D043-card.webp",
  "./assets/dishes/D043.webp",
  "./assets/dishes/D044-card.webp",
  "./assets/dishes/D044.webp",
  "./assets/dishes/D045-card.webp",
  "./assets/dishes/D045.webp",
  "./assets/dishes/D046-card.webp",
  "./assets/dishes/D046.webp",
  "./assets/dishes/D047-card.webp",
  "./assets/dishes/D047.webp",
  "./assets/dishes/D048-card.webp",
  "./assets/dishes/D048.webp",
  "./assets/dishes/D049-card.webp",
  "./assets/dishes/D049.webp",
  "./assets/dishes/D050-card.webp",
  "./assets/dishes/D050.webp",
  "./assets/dishes/D051-card.webp",
  "./assets/dishes/D051.webp",
  "./assets/dishes/D052-card.webp",
  "./assets/dishes/D052.webp",
  "./assets/dishes/D053-card.webp",
  "./assets/dishes/D053.webp",
  "./assets/dishes/D054-card.webp",
  "./assets/dishes/D054.webp",
  "./assets/dishes/D055-card.webp",
  "./assets/dishes/D055.webp",
  "./assets/dishes/D056-card.webp",
  "./assets/dishes/D056.webp"
];
const IMAGE_PATTERN = /\.webp$|\.png$|\.jpg$/i;
const MEDIA_PATTERN = /\.mp4$/i;
const CORE_PATTERN = /\.(?:html|css|js)$|\/$/i;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html")),
    );
    return;
  }

  if (IMAGE_PATTERN.test(url.pathname) || MEDIA_PATTERN.test(url.pathname)) {
    event.respondWith(
      caches.match(request, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      }),
    );
    return;
  }

  if (CORE_PATTERN.test(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request, { ignoreSearch: true })),
    );
  }
});
