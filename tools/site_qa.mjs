import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ROOT = process.cwd();
const QA_DIR = path.join(ROOT, "燕食乡网站", "qa");
const BASE = "http://127.0.0.1:4173/";
const results = {
  startedAt: new Date().toISOString(),
  pages: [],
  flows: [],
  consoleErrors: [],
  expectedValidationResponses: [],
  pageErrors: [],
  failedRequests: [],
  screenshots: [],
};

await fs.mkdir(QA_DIR, { recursive: true });

function recordFlow(name, pass, details = {}) {
  results.flows.push({ name, pass, ...details });
  if (!pass) throw new Error(`Flow failed: ${name}`);
}

function attachDiagnostics(page) {
  page.on("console", (message) => {
    if (message.type() === "error") {
      const location = message.location();
      const expectedValidation =
        message.text().includes("status of 400") &&
        String(location.url || "").includes("/api/auth/");
      const entry = {
        url: page.url(),
        text: message.text(),
        source: location.url || "",
      };
      if (expectedValidation) results.expectedValidationResponses.push(entry);
      else results.consoleErrors.push(entry);
    }
  });
  page.on("pageerror", (error) => {
    results.pageErrors.push({ url: page.url(), text: error.message });
  });
  page.on("requestfailed", (request) => {
    results.failedRequests.push({
      url: request.url(),
      error: request.failure()?.errorText || "unknown",
    });
  });
}

async function pageAudit(page, name, expectedTitle = "") {
  await page.waitForTimeout(180);
  const audit = await page.evaluate(() => {
    const duplicates = [...document.querySelectorAll("[id]")]
      .map((element) => element.id)
      .filter((id, index, all) => all.indexOf(id) !== index);
    const missingAlts = [...document.querySelectorAll("img:not([alt])")].map(
      (image) => image.getAttribute("src"),
    );
    const brokenImages = [...document.images]
      .filter((image) => image.complete && image.naturalWidth === 0)
      .map((image) => image.src);
    const unnamedButtons = [...document.querySelectorAll("button")].filter((button) => {
      return !(
        button.textContent.trim() ||
        button.getAttribute("aria-label") ||
        button.getAttribute("title")
      );
    }).length;
    return {
      title: document.title,
      h1: document.querySelector("h1")?.textContent.trim() || "",
      viewportWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      duplicateIds: [...new Set(duplicates)],
      missingAlts,
      brokenImages,
      unnamedButtons,
      bodyTextLength: document.body.innerText.length,
      cafeteriaCards: document.querySelectorAll(".cafeteria-card").length,
      dishCards: document.querySelectorAll(".dish-card").length,
      homeRecommendations: document.querySelectorAll("[data-home-recommendation]").length,
      mobileNavLinks: document.querySelectorAll(".mobile-nav-link").length,
    };
  });
  const pass =
    audit.bodyTextLength > 100 &&
    !audit.duplicateIds.length &&
    !audit.missingAlts.length &&
    !audit.brokenImages.length &&
    !audit.unnamedButtons &&
    (!expectedTitle || audit.title.includes(expectedTitle)) &&
    audit.scrollWidth <= audit.viewportWidth + 2;
  results.pages.push({ name, pass, ...audit });
  if (!pass) {
    throw new Error(`Page audit failed for ${name}: ${JSON.stringify(audit)}`);
  }
  return audit;
}

async function screenshot(page, name, fullPage = true) {
  if (fullPage) {
    await page.evaluate(async () => {
      document.querySelectorAll("img[loading='lazy']").forEach((image) => {
        image.loading = "eager";
      });
      const viewport = window.innerHeight;
      const height = document.documentElement.scrollHeight;
      for (let y = 0; y < height; y += Math.max(280, viewport * 0.75)) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 45));
      }
      window.scrollTo(0, 0);
      await new Promise((resolve) => setTimeout(resolve, 220));
    });
    await page
      .waitForFunction(
        () =>
          [...document.images].every(
            (image) => image.complete && image.naturalWidth > 0,
          ),
        null,
        { timeout: 5000 },
      )
      .catch(() => {});
  }
  const target = path.join(QA_DIR, `${name}.png`);
  await page.screenshot({ path: target, fullPage });
  results.screenshots.push(target);
}

async function dismissIntro(page) {
  const intro = page.locator("#brand-intro");
  if ((await intro.count()) === 0) return;
  const skip = page.locator("[data-intro-skip]");
  if (await skip.isVisible().catch(() => false)) {
    await skip.click();
  }
  await intro.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(120);
}

function uniqueCampusPrefix() {
  const suffix = String(Date.now()).slice(-6);
  return `2400${suffix}`;
}

async function completeCampusAuth(page, prefix = uniqueCampusPrefix()) {
  await page.waitForSelector("#auth-email-prefix");
  await page.fill("#auth-email-prefix", "123456789");
  await page.locator('[data-form="auth-email"] button[type="submit"]').click();
  const lengthError = page.locator("#auth-email-error");
  recordFlow("认证页拒绝不足 10 位的校园邮箱前缀", await lengthError.isVisible(), {
    message: (await lengthError.textContent()).trim(),
  });
  await page.fill("#auth-email-prefix", prefix);
  await page.locator('[data-form="auth-email"] button[type="submit"]').click();
  await page.waitForSelector(".dev-code-card");
  const code = (await page.locator(".dev-code-card strong").textContent()).trim();
  const resendDisabled = await page.locator('[data-action="auth-resend"]').isDisabled();
  recordFlow("验证码发送后启动重发倒计时", resendDisabled && /^\d{6}$/.test(code), {
    devCodeLength: code.length,
    resendDisabled,
  });
  const wrongCode = code === "000000" ? "111111" : "000000";
  await page.fill("#auth-code", wrongCode);
  await page.locator('[data-form="auth-verify"] button[type="submit"]').click();
  await page.waitForFunction(() => {
    const error = document.querySelector("#auth-code-error");
    return error && !error.hidden && error.textContent.trim().length > 0;
  });
  recordFlow("错误验证码内联提示并保留验证码步骤", (await page.locator("#auth-code-error").textContent()).includes("不正确"));
  await page.fill("#auth-code", code);
  await page.locator('[data-form="auth-verify"] button[type="submit"]').click();
  await page.waitForSelector(".auth-panel--success h2");
  recordFlow("正确验证码完成认证并显示邮箱通行证", (await page.locator(".verified-ticket").textContent()).includes(`${prefix}@stu.pku.edu.cn`));
  return `${prefix}@stu.pku.edu.cn`;
}

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  args: ["--font-render-hinting=none"],
});

try {
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
    locale: "zh-CN",
  });
  const page = await desktop.newPage();
  attachDiagnostics(page);

  await page.goto(`${BASE}#/`, { waitUntil: "networkidle" });
  await page.waitForFunction(
    () => {
      const video = document.querySelector(".intro-video");
      return video && video.readyState >= 2 && video.videoWidth > 0;
    },
    null,
    { timeout: 5000 },
  );
  const introVideo = page.locator(".intro-video");
  const introMedia = await introVideo.evaluate((video) => ({
    src: video.currentSrc,
    width: video.videoWidth,
    height: video.videoHeight,
    duration: video.duration,
    muted: video.muted,
    controls: video.controls,
    playsInline: video.playsInline,
  }));
  recordFlow(
    "开场动画载入用户提供的燕鸟视频并默认静音自动播放",
    introMedia.src.includes("assets/brand/intro-story.mp4") &&
      introMedia.width === 1280 &&
      introMedia.height === 720 &&
      introMedia.duration > 5 &&
      introMedia.muted &&
      !introMedia.controls &&
      introMedia.playsInline,
    introMedia,
  );
  await screenshot(page, "00-intro-early", false);
  await page.waitForTimeout(720);
  await screenshot(page, "00a-intro-laugh", false);
  await page.locator("[data-intro-sound]").click();
  recordFlow(
    "开场声音按钮可解除静音",
    (await page.locator("[data-intro-sound]").getAttribute("aria-pressed")) === "true" &&
      !(await introVideo.evaluate((video) => video.muted)),
  );
  await dismissIntro(page);
  recordFlow(
    "跳过入口关闭开场并进入首页",
    (await page.locator("#brand-intro").count()) === 0,
  );
  let audit = await pageAudit(page, "home-desktop", "燕食乡");
  recordFlow("首页显示 10 个食堂入口", audit.cafeteriaCards === 10, {
    count: audit.cafeteriaCards,
  });
  recordFlow("首页显示 4 道今日推荐", audit.homeRecommendations === 4, {
    count: audit.homeRecommendations,
  });
  await screenshot(page, "01-home-desktop");

  await page.locator('.hero-quick-actions [data-action="open-roulette"]').click();
  await page.waitForTimeout(240);
  await page.click('[data-action="spin-roulette"]');
  await page.waitForTimeout(2150);
  const rouletteResult = await page.locator("#roulette-result .roulette-result-card").textContent();
  recordFlow("摇饭签从全部菜品中随机推荐一道菜", (await page.locator("#roulette-result").getAttribute("class")).includes("is-visible") && rouletteResult.length > 4, {
    result: rouletteResult.replace(/\s+/g, " ").trim(),
  });
  await screenshot(page, "01a-roulette-desktop", false);
  await page.locator('#modal-root [data-action="close-modal"]').first().click();
  await page.waitForTimeout(100);

  await page.click('[data-action="open-search"]');
  await page.fill("#modal-search", "海南鸡饭");
  await page.locator('#modal-root [data-form="search"] button[type="submit"]').click();
  await page.waitForURL(/#\/search\?q=/);
  audit = await pageAudit(page, "search-desktop", "搜索");
  recordFlow("搜索海南鸡饭返回匹配菜品", audit.dishCards >= 1, {
    count: audit.dishCards,
  });
  await screenshot(page, "02-search-desktop");

  await page.goto(`${BASE}#/menu/jiayuan`, { waitUntil: "networkidle" });
  audit = await pageAudit(page, "menu-desktop", "家园食堂");
  recordFlow("家园食堂显示 8 道菜", audit.dishCards === 8, {
    count: audit.dishCards,
  });
  const beforeFilter = audit.dishCards;
  await page.locator('[data-filter-key="flavor"]', { hasText: "咸鲜" }).click();
  await page.waitForTimeout(120);
  const filteredCount = await page.locator(".dish-card").count();
  recordFlow("口味筛选改变结果数量", filteredCount > 0 && filteredCount < beforeFilter, {
    before: beforeFilter,
    after: filteredCount,
  });
  await page.selectOption("[data-sort-select]", "price-asc");
  await page.waitForTimeout(120);
  await page.click('[data-action="open-more-filters"]');
  await page.selectOption("#max-price", "15");
  await page.click('[data-form="more-filters"] button[type="submit"]');
  await page.waitForTimeout(120);
  recordFlow("高级价格筛选写入 URL", page.url().includes("maxPrice=15"), {
    url: page.url(),
  });
  await screenshot(page, "03-menu-desktop");

  await page.goto(`${BASE}#/recommendations`, { waitUntil: "networkidle" });
  audit = await pageAudit(page, "recommendations-desktop", "今日推荐");
  recordFlow("推荐页首批显示 18 道菜", audit.dishCards === 18, {
    count: audit.dishCards,
  });
  await page.click('[data-action="show-all-recommendations"]');
  await page.waitForTimeout(120);
  const allRecommendations = await page.locator(".dish-card").count();
  recordFlow("展开推荐页后覆盖全部 56 道菜", allRecommendations === 56, {
    count: allRecommendations,
  });
  await screenshot(page, "04-recommendations-desktop");

  await page.goto(`${BASE}#/dish/D056`, { waitUntil: "networkidle" });
  const multiPrice = await page.locator(".detail-price").textContent();
  recordFlow("多规格基础价显示正确", multiPrice.includes("¥15 / 基础版"), {
    text: multiPrice.trim(),
  });

  await page.goto(`${BASE}#/community`, { waitUntil: "networkidle" });
  const guestPostCount = await page.locator(".post-card").count();
  recordFlow(
    "未认证用户仍可公开浏览社区动态",
    guestPostCount >= 8 && (await page.locator(".auth-soft-gate").isVisible()),
    { guestPostCount },
  );
  const reactionCountBeforeGate = await page
    .locator('.post-card[data-post-id="S001"] [data-action="toggle-reaction"][data-reaction="crave"] strong')
    .textContent();
  await page
    .locator('.post-card[data-post-id="S001"] [data-action="toggle-reaction"][data-reaction="crave"]')
    .click();
  await page.waitForURL(/#\/auth\?next=/);
  const reactionCountAfterGate = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("yanshixiang-v1"));
    return {
      reacted: Object.keys(data.myReactions || {}).length,
      status: data.auth.status,
    };
  });
  recordFlow(
    "未认证点击社交回应自动跳到认证页且数据不变",
    reactionCountAfterGate.reacted === 0 && reactionCountAfterGate.status === "unverified",
    { reactionCountBeforeGate, reactionCountAfterGate },
  );
  await screenshot(page, "04a-auth-gate-desktop");
  const verifiedEmail = await completeCampusAuth(page);
  await page.waitForURL(/#\/community/);
  recordFlow(
    "认证成功后返回原社区页面并解锁社交功能",
    (await page.locator(".account-pill").textContent()).includes("已认证") &&
      (await page.locator(".auth-soft-gate").count()) === 0,
    { verifiedEmail },
  );

  await page.goto(`${BASE}#/dish/D001`, { waitUntil: "networkidle" });
  audit = await pageAudit(page, "dish-desktop", "海南鸡饭");
  recordFlow("详情页显示完整菜名", audit.h1.includes("海南鸡饭"), { h1: audit.h1 });
  await page.click('[data-action="open-review"]');
  await page.locator('[data-action="set-star"][data-value="5"]').click();
  await page.locator('input[name="tags"][value="分量足"]').check();
  await page.fill("#review-text", "鸡肉和米饭搭配清爽，适合午餐快速决定。");
  await screenshot(page, "05a-review-modal-desktop", false);
  await page.click('[data-form="review"] button[type="submit"]');
  await page.waitForTimeout(160);
  const toastText = await page.locator("#toast").textContent();
  const storedReviews = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("yanshixiang-v1"));
    return data.reviews.length;
  });
  recordFlow("提交评价后写入本机存储", storedReviews >= 1, {
    storedReviews,
    toastText,
  });
  await screenshot(page, "05-dish-desktop");

  await page.goto(`${BASE}#/activity/winter-soup`, { waitUntil: "networkidle" });
  await pageAudit(page, "activity-desktop", "一碗热汤");
  await screenshot(page, "06-activity-desktop");

  await page.goto(`${BASE}#/community`, { waitUntil: "networkidle" });
  audit = await pageAudit(page, "community-desktop", "社区");
  const postCount = await page.locator(".post-card").count();
  const mealPostCount = await page.locator(".post-card--meal").count();
  recordFlow("社区显示动态、约饭与互动入口", postCount >= 8 && mealPostCount >= 2, {
    postCount,
    mealPostCount,
  });

  const reactionButton = page.locator(
    '.post-card[data-post-id="S001"] [data-action="toggle-reaction"][data-reaction="crave"]',
  );
  const reactionBefore = Number(await reactionButton.locator("strong").textContent());
  await reactionButton.click();
  await page.waitForTimeout(100);
  const reactionAfterButton = page.locator(
    '.post-card[data-post-id="S001"] [data-action="toggle-reaction"][data-reaction="crave"]',
  );
  const reactionAfter = Number(await reactionAfterButton.locator("strong").textContent());
  recordFlow("动态表情回应可切换并累计", reactionAfter === reactionBefore + 1 && (await reactionAfterButton.getAttribute("aria-pressed")) === "true", {
    before: reactionBefore,
    after: reactionAfter,
  });

  const followButton = page.locator('[data-action="toggle-follow"][data-user="南门走读生"]').first();
  await followButton.click();
  await page.waitForTimeout(100);
  const followedAgain = page.locator('[data-action="toggle-follow"][data-user="南门走读生"]').first();
  recordFlow("可关注社区食客并更新状态", (await followedAgain.textContent()).includes("已关注"), {
    text: (await followedAgain.textContent()).trim(),
  });
  await page.locator(".community-mode-list a", { hasText: "我关注的人" }).click();
  await page.waitForTimeout(120);
  const followingPosts = await page.locator(".post-card").count();
  recordFlow("关注流聚合已关注食客的动态", followingPosts >= 5, {
    followingPosts,
  });
  await page.locator(".community-mode-list a", { hasText: "全部动态" }).click();
  await page.waitForTimeout(120);

  await page.locator('.post-card[data-post-id="S008"] [data-action="toggle-meal-join"]').click();
  await page.waitForTimeout(100);
  const joinedCard = page.locator('.post-card[data-post-id="S008"]');
  recordFlow("约饭举手后人数与按钮同步更新", (await joinedCard.locator(".join-meal-button").textContent()).includes("已举手") && (await joinedCard.locator(".meal-invite-seat span").textContent()).includes("2 / 2"), {
    seat: (await joinedCard.locator(".meal-invite-seat span").textContent()).trim(),
  });

  await page.locator('.post-card[data-post-id="S001"] [data-action="open-comments"]').first().click();
  await page.waitForTimeout(240);
  const commentsBefore = await page.locator("#modal-root .comment-item").count();
  await page.locator("#modal-root [data-action='reply-comment']").first().click();
  await page.fill("#comment-text", "我也准备明天去，酱汁少一点更合口。");
  await screenshot(page, "07a-comments-modal-desktop", false);
  await page.locator('#modal-root [data-form="comment"] button[type="submit"]').click();
  await page.waitForTimeout(220);
  const commentsAfter = await page.locator("#modal-root .comment-item").count();
  recordFlow("评论与回复发布后即时追加", commentsAfter === commentsBefore + 1, {
    before: commentsBefore,
    after: commentsAfter,
  });
  await page.locator('#modal-root [data-action="close-modal"]').first().click();
  await page.waitForTimeout(100);

  const beforeMealPost = await page.locator(".post-card").count();
  await page.locator('.page-actions [data-action="open-publish"][data-kind="meal"]').click();
  await page.waitForTimeout(220);
  await page.selectOption("#publish-dish", "D016");
  await page.selectOption("#publish-meal-time", "明天 17:40");
  await page.selectOption("#publish-meal-seats", "3");
  await page.fill("#publish-text", "明晚想喝热汤，欢迎一起拼桌，准时在窗口集合。");
  await screenshot(page, "07b-meal-publish-desktop", false);
  await page.click('[data-form="publish"] button[type="submit"]');
  await page.waitForTimeout(180);
  const afterMealPost = await page.locator(".post-card").count();
  recordFlow("发起约饭后生成带人数和时间的召集卡", afterMealPost === beforeMealPost + 1 && (await page.locator(".post-card--meal").first().textContent()).includes("明天 17:40"), {
    before: beforeMealPost,
    after: afterMealPost,
  });

  const beforeReviewPost = await page.locator(".post-card").count();
  await page.locator('.page-actions [data-action="open-publish"][data-kind="review"]').click();
  await page.waitForTimeout(180);
  await page.selectOption("#publish-dish", "D051");
  await page.locator('[data-form="publish"] [data-action="set-star"][data-value="4"]').click();
  await page.locator('[data-form="publish"] input[name="tags"][value="性价比高"]').check();
  await page.fill("#publish-text", "自动化验收：牛柳入味，午餐比较下饭。");
  await page.click('[data-form="publish"] button[type="submit"]');
  await page.waitForTimeout(160);
  const postCountAfter = await page.locator(".post-card").count();
  recordFlow("发布食评后动态数量增加", postCountAfter === beforeReviewPost + 1, {
    before: beforeReviewPost,
    after: postCountAfter,
  });
  await screenshot(page, "07-community-desktop");

  await page.goto(`${BASE}#/me`, { waitUntil: "networkidle" });
  await pageAudit(page, "profile-desktop", "我的");
  await page.click('[data-action="open-profile"]');
  await page.waitForTimeout(220);
  await page.fill("#nickname", "湖畔饭搭子");
  await page.fill("#profile-bio", "面食和热汤都要，饭搭子随缘。");
  await page.locator('input[name="avatarEmoji"][value="🥟"]').check();
  await page.locator('input[name="avatarTone"][value="blue"]').check();
  await page.locator('input[name="tasteTags"][value="热汤爱好者"]').check();
  await page.selectOption("#profile-cafeteria", "农园食堂");
  await page.selectOption("#profile-meal-status", "找饭搭子");
  await screenshot(page, "08b-profile-editor-desktop", false);
  await page.click('[data-form="profile"] button[type="submit"]');
  await page.waitForTimeout(120);
  const updatedName = await page.locator(".profile-card h2").textContent();
  const updatedProfile = await page.locator(".profile-card").textContent();
  recordFlow("食味名片支持头像、底色、签名、标签与约饭状态", updatedName.includes("湖畔饭搭子") && updatedProfile.includes("面食和热汤都要") && updatedProfile.includes("农园食堂") && updatedProfile.includes("找饭搭子") && (await page.locator(".profile-avatar").textContent()).includes("🥟"), {
    updatedName,
  });
  const earnedBadgeCount = await page.locator(".achievement-card.is-earned").count();
  recordFlow("评价、动态与约饭行为解锁食味徽章", earnedBadgeCount >= 5, {
    earnedBadgeCount,
  });
  await screenshot(page, "08-profile-desktop");

  const unreadBefore = await page.locator(".notification-trigger .count-badge").textContent();
  await page.locator(".site-header [data-action='open-notifications']").click();
  await page.waitForTimeout(260);
  const notificationItems = await page.locator("#modal-root .notification-item").count();
  recordFlow("消息中心显示评论与回复通知", notificationItems >= 4, {
    count: notificationItems,
    unreadBefore,
  });
  await screenshot(page, "08a-notifications-desktop", false);
  await page.locator("#modal-root .notification-item").first().click();
  await page.waitForURL(/#\/community/);
  await page.waitForTimeout(160);
  const unreadAfter = await page.locator(".notification-trigger .count-badge").textContent();
  recordFlow("打开通知后未读数减少", Number(unreadAfter) < Number(unreadBefore), {
    unreadBefore,
    unreadAfter,
  });

  await page.goto(`${BASE}#/me`, { waitUntil: "networkidle" });
  await page.locator(".site-header [data-action='open-notifications']").click();
  await page.locator('[data-action="mark-all-notifications-read"]').click();
  await page.waitForTimeout(120);
  const remainingUnread = await page.locator(".notification-trigger .count-badge").count();
  recordFlow("全部已读后清除角标", remainingUnread === 0, { remainingUnread });

  const desktopStorage = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem("yanshixiang-v1"));
  });
  recordFlow("本机数据包含评价、动态与反馈结构", {
    reviews: desktopStorage.reviews.length,
    posts: desktopStorage.posts.length,
    feedback: desktopStorage.feedback.length,
  }.reviews >= 1 && Array.isArray(desktopStorage.feedback), {
    storage: {
      reviews: desktopStorage.reviews.length,
      posts: desktopStorage.posts.length,
      feedback: desktopStorage.feedback.length,
    },
  });

  await page.goto(`${BASE}#/activity/menu-check`, { waitUntil: "networkidle" });
  await pageAudit(page, "contribute-desktop", "菜单共建");
  recordFlow(
    "菜单共建活动入口升级为补全与纠错双功能页",
    (await page.locator(".contribute-route-card").count()) === 2 &&
      (await page.locator("h1").textContent()).includes("多补一道菜"),
  );
  await screenshot(page, "09a-contribute-desktop");

  await page.locator('[data-action="open-contribution"][data-kind="add"]').first().click();
  await page.waitForSelector(".modal--contribution");
  await page.selectOption("#contribution-cafeteria", "shaoyuan");
  await page.fill("#contribution-name", "番茄肥牛米线");
  await page.fill("#contribution-price", "16");
  await page.fill("#contribution-floor", "一层");
  await page.fill("#contribution-window", "小锅米线窗口");
  await page.selectOption("#contribution-flavor", "酸甜");
  await page.fill("#contribution-ingredients", "番茄、肥牛、米线");
  await page.fill("#contribution-summary", "现场菜单显示酸甜口味，窗口在一层入口右侧。");
  await page
    .locator("#contribution-image")
    .setInputFiles(path.join(ROOT, "燕食乡网站", "assets", "dishes", "D001-card.webp"));
  await page.waitForSelector(".contribution-image-preview img", { timeout: 5000 });
  recordFlow(
    "菜单补全支持图片上传、压缩与即时预览",
    (await page.locator(".contribution-image-preview").textContent()).includes("图片已准备好"),
  );
  await screenshot(page, "09b-contribute-add-modal-desktop", false);
  await page.locator('input[name="consent"]').check();
  await page.locator('[data-form="contribution"] button[type="submit"]').click();
  await page.waitForSelector(".contribution-record", { timeout: 8000 });
  const addRecord = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("yanshixiang-v1"));
    return data.contributions[0];
  });
  const uploadedResponse = await page.request.get(`${BASE.slice(0, -1)}${addRecord.imageUrl}`);
  recordFlow(
    "补全新菜保存到服务端并写入待核验记录",
    addRecord.kind === "add" &&
      addRecord.name === "番茄肥牛米线" &&
      addRecord.cafeteriaSlug === "shaoyuan" &&
      addRecord.synced === true &&
      uploadedResponse.ok(),
    {
      id: addRecord.id,
      imageStatus: uploadedResponse.status(),
    },
  );
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector(".contribution-record");
  recordFlow(
    "刷新页面后从服务端恢复已提交的菜单补全",
    (await page.locator(".contribution-record").first().textContent()).includes("番茄肥牛米线"),
  );

  await page.locator('[data-action="open-contribution"][data-kind="correction"]').first().click();
  await page.waitForSelector(".modal--contribution");
  await page.selectOption("#contribution-dish", "D001");
  await page.selectOption("#contribution-correction-type", "售价有误");
  await page.fill("#contribution-proposed-value", "现售 ¥16");
  await page.fill("#contribution-detail", "12 月 15 日午餐窗口价签显示为 16 元，原记录为 15 元。");
  await page.locator('input[name="consent"]').check();
  await page.locator('[data-form="contribution"] button[type="submit"]').click();
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem("yanshixiang-v1")).contributions.length === 2,
  );
  const recordsAfterCorrection = await page.locator(".contribution-record").count();
  recordFlow("菜单纠错可与补全并存并保留独立记录", recordsAfterCorrection === 2, {
    count: recordsAfterCorrection,
  });
  await screenshot(page, "09c-contribute-records-desktop");

  await page.goto(`${BASE}#/menu/shaoyuan`, { waitUntil: "networkidle" });
  const pendingText = await page.locator(".empty-state").textContent();
  recordFlow("勺园待补录有明确空状态", pendingText.includes("正在补录"), {
    text: pendingText.replace(/\s+/g, " ").trim().slice(0, 80),
  });
  recordFlow(
    "待补录食堂页面提供补全入口并显示我的待核验数量",
    (await page.locator('[data-action="open-contribution"][data-kind="add"]').count()) >= 1 &&
      pendingText.includes("我来补一道") &&
      pendingText.includes("查看其他食堂"),
  );

  await page.goto(`${BASE}#/not-a-real-page`, { waitUntil: "networkidle" });
  const notFoundText = await page.locator(".not-found-code").textContent();
  recordFlow("未知路由返回 404 状态", notFoundText.trim() === "404", {
    text: notFoundText.trim(),
  });

  await page.goto(`${BASE}#/me`, { waitUntil: "networkidle" });
  await page.locator('[data-action="logout-auth"]').first().click();
  await page.waitForURL(/#\/$/);
  await page.waitForTimeout(180);
  await page.goto(`${BASE}#/me`, { waitUntil: "networkidle" });
  const guestProfile = await page.locator(".guest-profile-card").textContent();
  recordFlow(
    "退出认证后个人内容隐藏并恢复游客认证引导",
    guestProfile.includes("认证一次") &&
      (await page.locator(".profile-card").count()) === 0 &&
      (await page.locator(".account-pill").textContent()).includes("校园认证"),
  );
  await page.locator('.guest-profile-actions a[href^="#/auth"]').click();
  await page.waitForURL(/#\/auth/);
  recordFlow("游客可从我的页面进入校园邮箱认证", (await page.locator("#auth-email-prefix").count()) === 1);
  const secondAccountEmail = await completeCampusAuth(page);
  await page.waitForURL(/#\/me/, { timeout: 5000 });
  await page.waitForTimeout(180);
  const secondAccountStats = await page.locator(".profile-stat strong").allTextContents();
  const secondAccountState = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("yanshixiang-v1"));
    return {
      email: data.auth.email,
      contributions: data.contributions.length,
      following: data.following.length,
      notifications: data.notifications.length,
      activeAccountEmail: data.activeAccountEmail,
      storedAccounts: Object.keys(data.accounts || {}).length,
    };
  });
  recordFlow(
    "切换校园邮箱账号后隔离收藏、关注、通知与共建记录",
    secondAccountState.email === secondAccountEmail &&
      secondAccountState.activeAccountEmail === secondAccountEmail &&
      secondAccountState.contributions === 0 &&
      secondAccountState.following === 0 &&
      secondAccountState.notifications === 0 &&
      secondAccountState.storedAccounts >= 2 &&
      secondAccountStats.every((value) => value.trim() === "0"),
    secondAccountState,
  );
  await desktop.close();

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    locale: "zh-CN",
  });
  const mobilePage = await mobile.newPage();
  attachDiagnostics(mobilePage);

  await mobilePage.goto(`${BASE}#/`, { waitUntil: "networkidle" });
  await dismissIntro(mobilePage);
  audit = await pageAudit(mobilePage, "home-mobile", "燕食乡");
  recordFlow("移动端底栏提供 4 个核心入口", audit.mobileNavLinks === 4, {
    count: audit.mobileNavLinks,
  });
  await screenshot(mobilePage, "09-home-mobile");

  await mobilePage.goto(`${BASE}#/menu/yiyuan`, { waitUntil: "networkidle" });
  await pageAudit(mobilePage, "menu-mobile", "艺园食堂");
  await screenshot(mobilePage, "10-menu-mobile");

  await mobilePage.goto(`${BASE}#/dish/D051`, { waitUntil: "networkidle" });
  await pageAudit(mobilePage, "dish-mobile", "水煮牛柳");
  await screenshot(mobilePage, "11-dish-mobile");

  await mobilePage.goto(`${BASE}#/community`, { waitUntil: "networkidle" });
  await pageAudit(mobilePage, "community-mobile", "社区");
  await screenshot(mobilePage, "12-community-mobile");
  await mobilePage.locator('[data-action="toggle-reaction"]').first().click();
  await mobilePage.waitForURL(/#\/auth\?next=/);
  await pageAudit(mobilePage, "auth-mobile", "校园邮箱认证");
  await screenshot(mobilePage, "12a-auth-mobile");

  await mobilePage.goto(`${BASE}#/me`, { waitUntil: "networkidle" });
  await pageAudit(mobilePage, "profile-mobile", "我的");
  await screenshot(mobilePage, "13-profile-mobile");
  recordFlow(
    "移动端未认证时我的页面展示游客通行证",
    (await mobilePage.locator(".guest-profile-card").count()) === 1,
  );
  await mobilePage.goto(`${BASE}#/contribute`, { waitUntil: "networkidle" });
  await pageAudit(mobilePage, "contribute-mobile", "菜单共建");
  await screenshot(mobilePage, "13a-contribute-mobile");

  await mobile.close();
} finally {
  await browser.close();
}

results.finishedAt = new Date().toISOString();
results.summary = {
  pages: results.pages.length,
  flows: results.flows.length,
  failedFlows: results.flows.filter((item) => !item.pass).length,
  consoleErrors: results.consoleErrors.length,
  pageErrors: results.pageErrors.length,
  failedRequests: results.failedRequests.length,
  screenshots: results.screenshots.length,
};
await fs.writeFile(
  path.join(QA_DIR, "qa-report.json"),
  JSON.stringify(results, null, 2),
  "utf8",
);
console.log(JSON.stringify(results.summary, null, 2));
