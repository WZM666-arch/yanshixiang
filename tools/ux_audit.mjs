import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ROOT = process.cwd();
const QA_DIR = path.join(ROOT, "燕食乡网站", "qa");
const BASE = "http://127.0.0.1:4173/";
const routes = [
  { name: "home", hash: "#/" },
  { name: "community", hash: "#/community" },
  { name: "cafeteria", hash: "#/menu/jiayuan" },
  { name: "auth", hash: "#/auth" },
  { name: "contribute", hash: "#/contribute" },
];
const viewports = [
  { name: "1440", width: 1440, height: 1000 },
  { name: "390", width: 390, height: 844 },
];

await fs.mkdir(QA_DIR, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
});
const report = { generatedAt: new Date().toISOString(), desktop: "1440x1000", mobile: "390x844", checks: [] };

async function dismissIntro(page) {
  const intro = page.locator("#brand-intro");
  if ((await intro.count()) === 0) return;
  const skip = page.locator("[data-intro-skip]");
  if (await skip.isVisible().catch(() => false)) await skip.click();
  await intro.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(120);
}

async function visualAudit(page) {
  return page.evaluate(() => {
    const parse = (value) => {
      const match = String(value).match(/rgba?\(([^)]+)\)/i);
      if (!match) return null;
      const parts = match[1].split(/[, /]+/).filter(Boolean).map(Number);
      return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
    };
    const lum = ({ r, g, b }) => {
      const f = (v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const ratio = (a, b) => {
      const l1 = lum(a);
      const l2 = lum(b);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const composite = (fg, bg) => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
      a: 1,
    });
    const opaqueBackground = (element) => {
      let node = element;
      let complex = false;
      while (node && node !== document.documentElement) {
        const cs = getComputedStyle(node);
        if (cs.backgroundImage && cs.backgroundImage !== "none") complex = true;
        const bg = parse(cs.backgroundColor);
        if (bg && bg.a > 0.92) return { bg, complex };
        node = node.parentElement;
      }
      const bodyBg = parse(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 };
      return { bg: bodyBg, complex };
    };
    const textElements = [...document.querySelectorAll("h1,h2,h3,h4,p,a,button,span,small,strong,em,label,dt,dd,li,th,td")].filter((el) => {
      if (el.closest(".cute-orbit-dish, .activity-card")) return false;
      const rect = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const directText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
      return directText && rect.width > 2 && rect.height > 2 && cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0.55;
    });
    const contrastFailures = [];
    for (const el of textElements.slice(0, 900)) {
      const cs = getComputedStyle(el);
      const fg = parse(cs.color);
      if (!fg) continue;
      const { bg, complex } = opaqueBackground(el);
      if (complex) continue;
      const effectiveFg = fg.a < 1 ? composite(fg, bg) : fg;
      const r = ratio(effectiveFg, bg);
      const size = parseFloat(cs.fontSize);
      const weight = parseInt(cs.fontWeight, 10) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const required = large ? 3 : 4.5;
      if (r + 0.03 < required) {
        contrastFailures.push({
          tag: el.tagName.toLowerCase(),
          className: String(el.className || "").slice(0, 80),
          text: el.textContent.trim().replace(/\s+/g, " ").slice(0, 44),
          ratio: Number(r.toFixed(2)),
          required,
          fontSize: size,
          color: cs.color,
        });
      }
    }
    const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter((h) => h.offsetParent !== null).map((h) => ({ level: Number(h.tagName[1]), text: h.textContent.trim().replace(/\s+/g, " ").slice(0, 50) }));
    const skips = [];
    let previous = 0;
    for (const h of headings) {
      if (previous && h.level > previous + 1) skips.push(`${previous}->${h.level}:${h.text}`);
      previous = h.level;
    }
    const brokenImages = [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.getAttribute("src"));
    return {
      title: document.title,
      h1Count: headings.filter((h) => h.level === 1).length,
      headings: headings.slice(0, 18),
      headingSkips: skips,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: innerWidth,
      overflowX: document.documentElement.scrollWidth > innerWidth + 1,
      brokenImages,
      contrastChecked: textElements.length,
      contrastFailures: contrastFailures.slice(0, 20),
    };
  });
}

try {
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      locale: "zh-CN",
      reducedMotion: "no-preference",
    });
    for (const route of routes) {
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(`${BASE}${route.hash}`, { waitUntil: "domcontentloaded" });
      await dismissIntro(page);
      await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
      await page.waitForTimeout(220);
      const audit = await visualAudit(page);
      const focusStops = [];
      for (let index = 0; index < 14; index += 1) {
        await page.keyboard.press("Tab");
        await page.waitForTimeout(25);
        const focus = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          const cs = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return {
            tag: el.tagName.toLowerCase(),
            text: (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 36),
            visible: rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight,
            outlineWidth: parseFloat(cs.outlineWidth) || 0,
            outlineStyle: cs.outlineStyle,
            boxShadow: cs.boxShadow !== "none",
            containerRing: Boolean(el.closest(".search-box")?.matches(":focus-within")),
          };
        });
        if (focus) focusStops.push(focus);
      }
      const focusFailures = focusStops.filter((f) => !f.visible || (f.outlineWidth < 2 && !f.boxShadow && !f.containerRing));
      const shot = path.join(QA_DIR, `ux-${viewport.name}-${route.name}.png`);
      await page.screenshot({ path: shot, fullPage: false });
      report.checks.push({
        viewport: viewport.name,
        route: route.name,
        ...audit,
        runtimeErrors: errors,
        focusChecked: focusStops.length,
        focusFailures,
        screenshot: shot,
      });
      await page.close();
    }
    await context.close();
  }

  const reducedContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const reducedPage = await reducedContext.newPage();
  await reducedPage.goto(`${BASE}#/`, { waitUntil: "domcontentloaded" });
  await reducedPage.waitForTimeout(350);
  const reducedMotion = await reducedPage.evaluate(() => ({
    introRemoved: document.querySelector("#brand-intro") === null,
    runningAnimations: document.getAnimations().filter((a) => a.playState === "running").length,
    mainOpacity: getComputedStyle(document.querySelector("#main")).opacity,
  }));
  report.reducedMotion = reducedMotion;
  await reducedContext.close();
} finally {
  await browser.close();
}

report.summary = {
  checks: report.checks.length,
  hierarchyPass: report.checks.every((c) => c.h1Count === 1 && c.headingSkips.length === 0),
  overflowPass: report.checks.every((c) => !c.overflowX),
  imagesPass: report.checks.every((c) => c.brokenImages.length === 0),
  contrastFailures: report.checks.reduce((sum, c) => sum + c.contrastFailures.length, 0),
  focusFailures: report.checks.reduce((sum, c) => sum + c.focusFailures.length, 0),
  reducedMotionPass: report.reducedMotion.introRemoved && report.reducedMotion.mainOpacity === "1",
};
await fs.writeFile(path.join(QA_DIR, "ux-audit.json"), JSON.stringify(report, null, 2), "utf8");
console.log(JSON.stringify(report.summary, null, 2));
