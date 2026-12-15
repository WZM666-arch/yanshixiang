import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ROOT = process.cwd();
const QA_DIR = path.join(ROOT, "燕食乡网站", "qa");
const BASE = "http://127.0.0.1:4173/";
const report = {
  startedAt: new Date().toISOString(),
  checks: [],
  unexpectedErrors: [],
  expectedOfflineRequests: [],
};

function check(name, pass, details = {}) {
  report.checks.push({ name, pass, ...details });
  if (!pass) throw new Error(`Offline check failed: ${name}`);
}

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});

try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    locale: "zh-CN",
  });
  const page = await context.newPage();
  page.on("pageerror", (error) =>
    report.unexpectedErrors.push({ type: "pageerror", text: error.message }),
  );
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("ERR_INTERNET_DISCONNECTED")) {
      report.unexpectedErrors.push({ type: "console", text: message.text() });
    }
  });
  page.on("requestfailed", (request) => {
    const entry = {
      url: request.url(),
      error: request.failure()?.errorText || "unknown",
    };
    if (request.url().includes("/api/")) report.expectedOfflineRequests.push(entry);
    else report.unexpectedErrors.push({ type: "requestfailed", ...entry });
  });

  await page.goto(`${BASE}#/`, { waitUntil: "networkidle" });
  const introSkip = page.locator("[data-intro-skip]");
  if (await introSkip.isVisible().catch(() => false)) await introSkip.click();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) => {
        navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true });
      });
    }
  });
  const cacheInfo = await page.evaluate(async () => {
    const names = await caches.keys();
    const latest = names.find((name) => name.includes("v10")) || names[0];
    const cache = latest ? await caches.open(latest) : null;
    const keys = cache ? await cache.keys() : [];
    return {
      names,
      latest,
      entries: keys.length,
      introVideoCached: keys.some((request) =>
        request.url.endsWith("/assets/brand/intro-story.mp4"),
      ),
    };
  });
  check(
    "Service Worker 已升级为 v10 并缓存新版外壳与开场视频",
    cacheInfo.latest?.includes("v10") &&
      cacheInfo.entries >= 122 &&
      cacheInfo.introVideoCached,
    cacheInfo,
  );

  await context.setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  const homeAudit = await page.evaluate(() => ({
    title: document.title,
    heading: document.querySelector("h1")?.textContent.trim() || "",
    cafeteriaCards: document.querySelectorAll(".cafeteria-card").length,
    recommendations: document.querySelectorAll("[data-home-recommendation]").length,
    images: [...document.images].map((image) => ({
      src: image.getAttribute("src"),
      loaded: image.complete && image.naturalWidth > 0,
    })),
  }));
  check(
    "断网刷新仍能打开首页与 10 个食堂入口",
    homeAudit.heading.includes("今天去哪吃") &&
      homeAudit.cafeteriaCards === 10 &&
      homeAudit.recommendations === 4 &&
      homeAudit.images.every((image) => image.loaded),
    {
      heading: homeAudit.heading,
      cafeteriaCards: homeAudit.cafeteriaCards,
      recommendations: homeAudit.recommendations,
      images: homeAudit.images.length,
    },
  );
  const offlineIntroPage = await context.newPage();
  offlineIntroPage.on("pageerror", (error) =>
    report.unexpectedErrors.push({ type: "pageerror", text: error.message }),
  );
  await offlineIntroPage.goto(`${BASE}?offline-intro=1#/`, {
    waitUntil: "domcontentloaded",
  });
  await offlineIntroPage.waitForFunction(
    () => {
      const video = document.querySelector(".intro-video");
      return video && video.readyState >= 2 && video.videoWidth > 0;
    },
    null,
    { timeout: 6000 },
  );
  const offlineIntro = await offlineIntroPage.evaluate(() => {
    const video = document.querySelector(".intro-video");
    return {
      src: video?.currentSrc || "",
      width: video?.videoWidth || 0,
      height: video?.videoHeight || 0,
      duration: video?.duration || 0,
    };
  });
  check(
    "断网后开场视频仍可从 Service Worker 缓存完整加载",
    offlineIntro.src.includes("intro-story.mp4") &&
      offlineIntro.width === 1280 &&
      offlineIntro.height === 720 &&
      offlineIntro.duration > 5,
    offlineIntro,
  );
  await offlineIntroPage.locator("[data-intro-skip]").click();
  await offlineIntroPage.close();
  await page.screenshot({ path: path.join(QA_DIR, "14-offline-home.png"), fullPage: false });

  await page.goto(`${BASE}#/menu/jiayuan`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const menuAudit = await page.evaluate(() => ({
    dishCards: document.querySelectorAll(".dish-card").length,
    brokenImages: [...document.images].filter(
      (image) => image.complete && image.naturalWidth === 0,
    ).length,
  }));
  check(
    "断网时食堂菜单和图片仍可浏览",
    menuAudit.dishCards === 8 && menuAudit.brokenImages === 0,
    menuAudit,
  );

  await page.goto(`${BASE}#/auth`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(220);
  await page.fill("#auth-email-prefix", "2400012345");
  await page.locator('[data-form="auth-email"] button[type="submit"]').click();
  await page.waitForTimeout(250);
  const offlineAuthMessage = await page.locator("#auth-email-error").textContent();
  check(
    "断网时认证页保留浏览并给出可恢复错误提示",
    offlineAuthMessage.includes("服务暂时无法连接") &&
      (await page.locator("#auth-email-prefix").isVisible()),
    { message: offlineAuthMessage.trim() },
  );
  await page.screenshot({ path: path.join(QA_DIR, "14a-offline-auth.png"), fullPage: false });
  await context.close();

  const localContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    locale: "zh-CN",
  });
  const localPage = await localContext.newPage();
  const localErrors = [];
  localPage.on("pageerror", (error) => localErrors.push(error.message));
  const fileUrl = `${pathToFileURL(path.join(ROOT, "燕食乡网站", "index.html")).href}#/`;
  await localPage.goto(fileUrl, { waitUntil: "domcontentloaded" });
  const localSkip = localPage.locator("[data-intro-skip]");
  if (await localSkip.isVisible().catch(() => false)) await localSkip.click();
  await localPage.waitForTimeout(320);
  const localAudit = await localPage.evaluate(() => ({
    title: document.title,
    heading: document.querySelector("h1")?.textContent.trim() || "",
    cafeteriaCards: document.querySelectorAll(".cafeteria-card").length,
  }));
  check(
    "不启动服务端直接打开 index.html 仍可浏览",
    localAudit.heading.includes("今天去哪吃") &&
      localAudit.cafeteriaCards === 10 &&
      localErrors.length === 0,
    { ...localAudit, errors: localErrors },
  );
  await localPage.goto(`${pathToFileURL(path.join(ROOT, "燕食乡网站", "index.html")).href}#/auth`, {
    waitUntil: "domcontentloaded",
  });
  await localPage.waitForTimeout(180);
  check(
    "本地文件模式可展示认证说明并明确需要服务端发送验证码",
    (await localPage.locator('[data-form="auth-email"]').count()) === 1 &&
      localErrors.length === 0,
  );
  await localContext.close();
} finally {
  await browser.close();
}

report.finishedAt = new Date().toISOString();
report.summary = {
  checks: report.checks.length,
  failedChecks: report.checks.filter((item) => !item.pass).length,
  unexpectedErrors: report.unexpectedErrors.length,
  expectedOfflineRequests: report.expectedOfflineRequests.length,
};
await fs.writeFile(
  path.join(QA_DIR, "offline-report.json"),
  JSON.stringify(report, null, 2),
  "utf8",
);
console.log(JSON.stringify(report.summary, null, 2));
