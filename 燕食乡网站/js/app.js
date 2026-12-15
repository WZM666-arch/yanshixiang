(() => {
  "use strict";

  const DATA = window.YANSHIXIANG_DATA;
  if (!DATA) {
    document.getElementById("main").innerHTML =
      '<div class="not-found"><div><h1>数据没有载入</h1><p>请确认 js/data.js 与 index.html 位于同一网站目录中。</p></div></div>';
    return;
  }

  const DISHES = DATA.dishes;
  const CAFETERIAS = DATA.cafeterias;
  const ACTIVITIES = DATA.activities;
  const REVIEW_TAGS = DATA.reviewTags;
  const TASTE_TAGS = [
    "无辣不欢",
    "清淡养生",
    "面食雷达",
    "米饭忠实派",
    "热汤爱好者",
    "甜口优先",
    "性价比猎手",
    "尝鲜派",
  ];
  const AVATAR_EMOJIS = ["🍜", "🍚", "🥟", "🍲", "🌶️", "🍛", "🥣", "🍱"];
  const AVATAR_TONES = [
    { id: "red", label: "燕园红" },
    { id: "blue", label: "未名蓝" },
    { id: "gold", label: "银杏金" },
    { id: "jade", label: "松柏青" },
    { id: "plum", label: "丁香紫" },
  ];
  const MEAL_STATUSES = [
    "找饭搭子",
    "专注干饭",
    "随缘拼桌",
    "今天想吃辣",
    "清淡养生中",
  ];
  const REACTION_TYPES = [
    { key: "crave", emoji: "🤤", label: "馋了" },
    { key: "want", emoji: "🌱", label: "种草" },
    { key: "same", emoji: "🙌", label: "同款" },
    { key: "together", emoji: "🍚", label: "想拼" },
  ];
  const COMMUNITY_USERS = {
    "未名湖边的饭搭子": {
      avatarEmoji: "🍜",
      avatarTone: "red",
      title: "汤面侦察员",
      mealStatus: "找饭搭子",
      favoriteCafeteria: "家园食堂",
    },
    "南门走读生": {
      avatarEmoji: "🥟",
      avatarTone: "blue",
      title: "面点雷达",
      mealStatus: "随缘拼桌",
      favoriteCafeteria: "学一食堂",
    },
    "食堂观察员": {
      avatarEmoji: "🍛",
      avatarTone: "gold",
      title: "盖饭评审员",
      mealStatus: "专注干饭",
      favoriteCafeteria: "艺园食堂",
    },
    "燕南熟客": {
      avatarEmoji: "🍲",
      avatarTone: "jade",
      title: "熟食区常驻",
      mealStatus: "找饭搭子",
      favoriteCafeteria: "燕南食堂",
    },
    "热汤派": {
      avatarEmoji: "🥣",
      avatarTone: "plum",
      title: "热汤爱好者",
      mealStatus: "找饭搭子",
      favoriteCafeteria: "农园食堂",
    },
    "今天也不想起名": {
      avatarEmoji: "🌶️",
      avatarTone: "red",
      title: "无辣不欢",
      mealStatus: "今天想吃辣",
      favoriteCafeteria: "艺园食堂",
    },
  };
  const DEFAULT_POST_REACTIONS = {
    S001: { crave: 18, want: 9, same: 7, together: 2 },
    S002: { crave: 11, want: 6, same: 5, together: 1 },
    S003: { crave: 14, want: 4, same: 6, together: 1 },
    S004: { crave: 7, want: 3, same: 4, together: 0 },
    S005: { crave: 16, want: 8, same: 5, together: 2 },
    S006: { crave: 12, want: 5, same: 3, together: 1 },
    S007: { crave: 9, want: 5, same: 2, together: 7 },
    S008: { crave: 8, want: 4, same: 1, together: 5 },
  };
  const DEFAULT_POST_COMMENTS = {
    S001: [
      {
        id: "C001",
        user: "南门走读生",
        body: "今天午餐我也去了，酱汁可以少一点，米饭很香。",
        time: "1 小时前",
      },
      {
        id: "C002",
        user: "燕南熟客",
        body: "加一份青菜更均衡，排队大概 6 分钟。",
        time: "36 分钟前",
      },
    ],
    S002: [
      {
        id: "C003",
        user: "热汤派",
        body: "云吞个头很大，汤底不油，晚饭吃很舒服。",
        time: "2 小时前",
      },
    ],
    S007: [
      {
        id: "C004",
        user: "热汤派",
        body: "我举手！会准时到米粉窗口旁边。",
        time: "20 分钟前",
      },
    ],
    S008: [
      {
        id: "C005",
        user: "食堂观察员",
        body: "两个人吃九寸刚好，建议加一份小食。",
        time: "42 分钟前",
      },
    ],
  };
  const DISH_BY_ID = new Map(DISHES.map((dish) => [dish.id, dish]));
  const CAFETERIA_BY_SLUG = new Map(CAFETERIAS.map((item) => [item.slug, item]));
  const STORAGE_KEY = "yanshixiang-v1";
  const AUTH_EMAIL_PATTERN = /^[0-9]{10}@stu\.pku\.edu\.cn$/;
  const AUTH_EMAIL_PREFIX_PATTERN = /^[0-9]{10}$/;
  const AUTH_SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;
  const GATED_ACTIONS = {
    "toggle-favorite": "收藏菜品",
    "open-notifications": "查看消息通知",
    "open-notification": "查看消息通知",
    "mark-all-notifications-read": "处理消息通知",
    "open-review": "评价菜品",
    "open-publish": "发布社区动态",
    "toggle-reaction": "回应社区动态",
    "toggle-follow": "关注食客",
    "toggle-meal-join": "举手加入约饭",
    "reply-comment": "回复评论",
    "open-profile": "编辑食客名片",
    "open-feedback": "参与菜单共建",
    "open-contribution": "参与菜单共建",
    "sync-contribution": "同步菜单共建",
    "toggle-notifications": "设置消息提醒",
  };
  const memoryFallback = {};
  const state = {
    lastFocused: null,
    toastTimer: null,
    currentRoute: { pathname: "/", params: new URLSearchParams() },
    lastCatalogPath: "/recommendations",
    scrollOnNext: true,
    rouletteSpinning: false,
    rouletteResult: null,
    authCooldownTimer: null,
    authRedirectTimer: null,
    authPendingAction: "",
    authStep: 1,
    authEmail: "",
    authDevCode: "",
    authCooldownUntil: 0,
    authJustVerified: false,
    pendingContributionImage: "",
    contributionImageProcessing: false,
  };

  const app = document.getElementById("main");
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");
  const mobileNav = document.getElementById("mobile-nav");
  const modalRoot = document.getElementById("modal-root");
  const toast = document.getElementById("toast");

  const store = loadStore();

  function unverifiedAuth() {
    return {
      status: "unverified",
      email: "",
      verifiedAt: "",
      expiresAt: 0,
      source: "email",
    };
  }

  function normalizeAuth(raw) {
    if (!raw || typeof raw !== "object" || raw.status !== "verified") {
      return unverifiedAuth();
    }
    const email = String(raw.email || "").trim().toLowerCase();
    const verifiedAt = String(raw.verifiedAt || "");
    const parsedVerified = Date.parse(verifiedAt);
    const expiresAt =
      Number(raw.expiresAt) || (Number.isFinite(parsedVerified) ? parsedVerified + AUTH_SESSION_DURATION : 0);
    if (
      !AUTH_EMAIL_PATTERN.test(email) ||
      !Number.isFinite(expiresAt) ||
      expiresAt <= Date.now()
    ) {
      return unverifiedAuth();
    }
    return {
      status: "verified",
      email,
      verifiedAt: Number.isFinite(parsedVerified)
        ? new Date(parsedVerified).toISOString()
        : new Date().toISOString(),
      expiresAt,
      source: String(raw.source || "email"),
    };
  }

  function createDefaultNotifications() {
    const now = Date.now();
    return [
      {
        id: "N001",
        type: "comment",
        actor: "未名湖边的饭搭子",
        action: "评论了你的社区动态",
        body: "“我也觉得分量很足，今天去还是同一个窗口吗？”",
        targetDishId: "D001",
        targetLabel: "海南鸡饭",
        route: "/community?dish=D001",
        read: false,
        createdAt: new Date(now - 8 * 60 * 1000).toISOString(),
      },
      {
        id: "N002",
        type: "reply",
        actor: "食堂观察员",
        action: "回复了你的菜品评价",
        body: "“红汤偏咸这点同意，配米饭刚好，单吃会重一点。”",
        targetDishId: "D051",
        targetLabel: "水煮牛柳盖饭",
        route: "/community?dish=D051",
        read: false,
        createdAt: new Date(now - 42 * 60 * 1000).toISOString(),
      },
      {
        id: "N003",
        type: "like",
        actor: "南门走读生",
        action: "赞了你的社区动态",
        body: "你的云吞面分享收到了 1 个新赞。",
        targetDishId: "D007",
        targetLabel: "广式云吞面",
        route: "/community?dish=D007",
        read: false,
        createdAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "N004",
        type: "system",
        actor: "燕食乡",
        action: "更新了本周推荐",
        body: "椒香与暖汤成为本周关注度最高的两类口味。",
        targetDishId: "",
        targetLabel: "今日推荐",
        route: "/recommendations",
        read: true,
        createdAt: new Date(now - 22 * 60 * 60 * 1000).toISOString(),
      },
    ];
  }

  function loadStore() {
    const initial = {
      favorites: ["D001", "D005"],
      reviews: [],
      posts: [],
      feedback: [],
      contributions: [],
      notifications: createDefaultNotifications(),
      following: ["未名湖边的饭搭子", "食堂观察员"],
      joinedMeals: [],
      postReactions: {},
      myReactions: {},
      postComments: {},
      profile: {
        nickname: "燕园食客",
        anonymous: false,
        bio: "认真吃饭，也认真记下燕园的每一口。",
        avatarEmoji: "🍜",
        avatarTone: "red",
        tasteTags: ["面食雷达", "性价比猎手"],
        favoriteCafeteria: "家园食堂",
        mealBuddyStatus: "随缘拼桌",
      },
      preferences: {
        notifications: true,
      },
      accounts: {},
      activeAccountEmail: "",
      auth: unverifiedAuth(),
      initialized: true,
    };

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw);
      const mergedProfile = { ...initial.profile, ...(parsed.profile || {}) };
      if (!Array.isArray(mergedProfile.tasteTags)) {
        mergedProfile.tasteTags = initial.profile.tasteTags;
      }
      return {
        ...initial,
        ...parsed,
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : initial.favorites,
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
        posts: Array.isArray(parsed.posts) ? parsed.posts : [],
        feedback: Array.isArray(parsed.feedback) ? parsed.feedback : [],
        contributions: Array.isArray(parsed.contributions)
          ? parsed.contributions
          : [],
        notifications: Array.isArray(parsed.notifications)
          ? parsed.notifications
          : initial.notifications,
        following: Array.isArray(parsed.following)
          ? parsed.following
          : initial.following,
        joinedMeals: Array.isArray(parsed.joinedMeals) ? parsed.joinedMeals : [],
        postReactions:
          parsed.postReactions && typeof parsed.postReactions === "object"
            ? parsed.postReactions
            : {},
        myReactions:
          parsed.myReactions && typeof parsed.myReactions === "object"
            ? parsed.myReactions
            : {},
        postComments:
          parsed.postComments && typeof parsed.postComments === "object"
            ? parsed.postComments
            : {},
        profile: mergedProfile,
        preferences: { ...initial.preferences, ...(parsed.preferences || {}) },
        accounts:
          parsed.accounts && typeof parsed.accounts === "object"
            ? parsed.accounts
            : {},
        activeAccountEmail: String(parsed.activeAccountEmail || ""),
        auth: normalizeAuth(parsed.auth),
      };
    } catch {
      if (!memoryFallback[STORAGE_KEY]) memoryFallback[STORAGE_KEY] = initial;
      return memoryFallback[STORAGE_KEY];
    }
  }

  function saveStore() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      memoryFallback[STORAGE_KEY] = store;
    }
  }

  function capturePrivateAccountState() {
    return {
      favorites: [...store.favorites],
      reviews: [...store.reviews],
      posts: [...store.posts],
      feedback: [...store.feedback],
      contributions: [...store.contributions],
      notifications: [...store.notifications],
      following: [...store.following],
      joinedMeals: [...store.joinedMeals],
      postReactions: { ...store.postReactions },
      myReactions: { ...store.myReactions },
      postComments: { ...store.postComments },
      profile: {
        ...store.profile,
        tasteTags: [...(store.profile.tasteTags || [])],
      },
      preferences: { ...store.preferences },
    };
  }

  function freshPrivateAccountState() {
    return {
      favorites: [],
      reviews: [],
      posts: [],
      feedback: [],
      contributions: [],
      notifications: [],
      following: [],
      joinedMeals: [],
      postReactions: {},
      myReactions: {},
      postComments: {},
      profile: {
        nickname: "燕园食客",
        anonymous: false,
        bio: "",
        avatarEmoji: "🍜",
        avatarTone: "red",
        tasteTags: [],
        favoriteCafeteria: "家园食堂",
        mealBuddyStatus: "随缘拼桌",
      },
      preferences: { notifications: true },
    };
  }

  function applyPrivateAccountState(snapshot) {
    const source = snapshot || freshPrivateAccountState();
    Object.entries(source).forEach(([key, value]) => {
      store[key] = value;
    });
    if (!store.profile || !Array.isArray(store.profile.tasteTags)) {
      store.profile = freshPrivateAccountState().profile;
    }
    if (!store.preferences || typeof store.preferences !== "object") {
      store.preferences = { notifications: true };
    }
  }

  function activateVerifiedAccount(email) {
    if (!store.accounts || typeof store.accounts !== "object") store.accounts = {};
    if (store.activeAccountEmail === email) {
      store.accounts[email] = capturePrivateAccountState();
      return;
    }
    if (store.accounts[email]) {
      applyPrivateAccountState(store.accounts[email]);
    } else if (store.activeAccountEmail) {
      applyPrivateAccountState(freshPrivateAccountState());
    }
    store.activeAccountEmail = email;
    store.accounts[email] = capturePrivateAccountState();
  }

  function isVerified() {
    if (store.auth?.status !== "verified") return false;
    if (store.auth.expiresAt && Number(store.auth.expiresAt) <= Date.now()) {
      store.auth = unverifiedAuth();
      saveStore();
      return false;
    }
    return AUTH_EMAIL_PATTERN.test(String(store.auth.email || ""));
  }

  function maskEmail(email) {
    const normalized = String(email || "");
    if (!AUTH_EMAIL_PATTERN.test(normalized)) return "";
    const [prefix, domain] = normalized.split("@");
    return `${prefix.slice(0, 2)}••••••${prefix.slice(-2)}@${domain}`;
  }

  function formatVerifiedDate(value) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "";
    return new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(parsed);
  }

  function safeNextPath(value) {
    const normalized = normalizeInternalPath(value || "/");
    if (!normalized.startsWith("/") || normalized.startsWith("//")) return "/";
    if (normalized.startsWith("/auth")) return "/";
    return normalized;
  }

  function authRoute(nextPath = "/", reason = "") {
    const params = new URLSearchParams();
    const safeNext = safeNextPath(nextPath);
    if (safeNext !== "/") params.set("next", safeNext);
    if (reason) params.set("reason", reason);
    return `/auth${params.toString() ? `?${params.toString()}` : ""}`;
  }

  function requireVerified(actionLabel = "使用此功能", nextPath = "") {
    if (isVerified()) return true;
    state.authPendingAction = actionLabel;
    navigate(authRoute(nextPath || state.currentRoute.full || "/", actionLabel));
    return false;
  }

  async function requestJson(url, options = {}) {
    let response;
    try {
      response = await fetch(url, {
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
        ...options,
      });
    } catch {
      const error = new Error("服务暂时无法连接，请检查网络后重试");
      error.network = true;
      throw error;
    }
    let payload = {};
    try {
      payload = await response.json();
    } catch {
      payload = {};
    }
    if (!response.ok || payload.ok === false) {
      const error = new Error(payload.error || payload.fieldError || "请求没有成功，请稍后重试");
      error.status = response.status;
      error.payload = payload;
      throw error;
    }
    return payload;
  }

  async function refreshServerSession() {
    if (window.location.protocol === "file:") return false;
    let changed = false;
    try {
      const payload = await requestJson("api/auth/session", {
        method: "GET",
        headers: {},
      });
      if (payload.authenticated && payload.user) {
        const nextAuth = normalizeAuth({
          status: "verified",
          email: payload.user.email,
          verifiedAt: payload.user.verifiedAt,
          expiresAt: Number(payload.expiresAt) || Date.now() + AUTH_SESSION_DURATION,
          source: "email-server",
        });
        if (nextAuth.status === "verified") {
          const previousEmail = store.auth?.email;
          activateVerifiedAccount(nextAuth.email);
          store.auth = nextAuth;
          saveStore();
          changed = previousEmail !== nextAuth.email;
        }
      } else if (store.auth?.source === "email-server") {
        store.auth = unverifiedAuth();
        saveStore();
        changed = true;
      }
    } catch {
      // Offline visits keep the locally cached verification session.
    }
    return changed;
  }

  function normalizedTone(tone) {
    return AVATAR_TONES.some((item) => item.id === tone) ? tone : "red";
  }

  function avatarMarkup(emoji, tone, name, extraClass = "") {
    const content = emoji || Array.from(name || "食")[0];
    return `<span class="avatar ${extraClass} avatar--${normalizedTone(tone)}" aria-hidden="true">${escapeHtml(content)}</span>`;
  }

  function currentProfileMeta() {
    return {
      avatarEmoji: store.profile.avatarEmoji,
      avatarTone: normalizedTone(store.profile.avatarTone),
      title: profileTitle(),
      mealStatus: store.profile.mealBuddyStatus,
      favoriteCafeteria: store.profile.favoriteCafeteria,
    };
  }

  function getUserMeta(post) {
    if (post.isLocal) return currentProfileMeta();
    const preset = COMMUNITY_USERS[post.user] || {};
    return {
      avatarEmoji: post.avatarEmoji || preset.avatarEmoji || "🍽️",
      avatarTone: post.avatarTone || preset.avatarTone || "red",
      title: post.userTitle || preset.title || "燕园食客",
      mealStatus: preset.mealStatus || "专注干饭",
      favoriteCafeteria: preset.favoriteCafeteria || "燕园食堂",
    };
  }

  function computeBadges() {
    const favoriteDishes = store.favorites.map((id) => DISH_BY_ID.get(id)).filter(Boolean);
    const soupLover =
      store.profile.tasteTags.includes("热汤爱好者") ||
      favoriteDishes.some((dish) => ["D016", "D018", "D023"].includes(dish.id));
    const base = [
      {
        id: "newcomer",
        emoji: "🐣",
        name: "初见燕园",
        description: "加入燕食乡",
        earned: true,
        progress: "1 / 1",
      },
      {
        id: "collector",
        emoji: "🔖",
        name: "收藏入门",
        description: "收藏 2 道感兴趣的菜",
        earned: store.favorites.length >= 2,
        progress: `${Math.min(store.favorites.length, 2)} / 2`,
      },
      {
        id: "reviewer",
        emoji: "✍️",
        name: "第一口点评",
        description: "发布 1 条菜品评价",
        earned: store.reviews.length >= 1,
        progress: `${Math.min(store.reviews.length, 1)} / 1`,
      },
      {
        id: "voice",
        emoji: "📣",
        name: "社区发声",
        description: "发布 1 条社区动态",
        earned: store.posts.length >= 1,
        progress: `${Math.min(store.posts.length, 1)} / 1`,
      },
      {
        id: "meal-host",
        emoji: "🍚",
        name: "饭搭子发起人",
        description: "发起 1 次约饭",
        earned: store.posts.some((post) => post.kind === "meal"),
        progress: `${Math.min(store.posts.filter((post) => post.kind === "meal").length, 1)} / 1`,
      },
      {
        id: "soup",
        emoji: "🥣",
        name: "热汤发现者",
        description: "标记热汤偏好或收藏汤品",
        earned: soupLover,
        progress: soupLover ? "1 / 1" : "0 / 1",
      },
      {
        id: "explorer",
        emoji: "🧭",
        name: "百味探索家",
        description: "累计 5 条评价或动态",
        earned: store.reviews.length + store.posts.length >= 5,
        progress: `${Math.min(store.reviews.length + store.posts.length, 5)} / 5`,
      },
    ];
    const unlocked = base.filter((badge) => badge.earned).length;
    base.push({
      id: "veteran",
      emoji: "🏅",
      name: "校园老饕",
      description: "解锁 5 枚以上徽章",
      earned: unlocked >= 5,
      progress: `${Math.min(unlocked, 5)} / 5`,
    });
    return base;
  }

  function profileTitle() {
    if (store.posts.some((post) => post.kind === "meal")) return "燕园约饭发起人";
    if (store.reviews.length >= 1) return "认真记录的美食侦探";
    if (store.profile.tasteTags.includes("无辣不欢")) return "燕园辣味侦察员";
    if (store.profile.tasteTags.includes("热汤爱好者")) return "燕园暖汤发现者";
    if (store.profile.tasteTags.includes("面食雷达")) return "汤面侦察员";
    return "燕园食味探索者";
  }

  function profileCompletion() {
    const checks = [
      Boolean(store.profile.nickname?.trim()),
      Boolean(store.profile.bio?.trim()),
      Boolean(store.profile.avatarEmoji),
      Array.isArray(store.profile.tasteTags) && store.profile.tasteTags.length >= 2,
      Boolean(store.profile.favoriteCafeteria),
      Boolean(store.profile.mealBuddyStatus),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }

  function getPostReactionCounts(postId) {
    const base = DEFAULT_POST_REACTIONS[postId] || {
      crave: 0,
      want: 0,
      same: 0,
      together: 0,
    };
    const added = store.postReactions?.[postId] || {};
    return Object.fromEntries(
      REACTION_TYPES.map((item) => [
        item.key,
        Math.max(0, Number(base[item.key] || 0) + Number(added[item.key] || 0)),
      ]),
    );
  }

  function getPostComments(postId) {
    return [
      ...(DEFAULT_POST_COMMENTS[postId] || []),
      ...((store.postComments && store.postComments[postId]) || []),
    ];
  }

  function unreadNotificationCount() {
    return store.notifications.filter((item) => !item.read).length;
  }

  function icon(name, extraClass = "") {
    return `<svg class="icon ${extraClass}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function encode(value) {
    return encodeURIComponent(String(value));
  }

  function currentMinutes() {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  }

  function isServingNow(dish) {
    const minute = currentMinutes();
    return dish.slots.some(
      (slot) => minute >= Number(slot.startMin) && minute <= Number(slot.endMin),
    );
  }

  function slotLabel(slot) {
    const start = Number(slot.startMin);
    if (start < 10 * 60 + 30) return "早餐";
    if (start < 15 * 60) return "午间";
    return "晚间";
  }

  function cuisineText(dish) {
    return [dish.flavor, dish.ingredientList.slice(0, 2).join("、")]
      .filter(Boolean)
      .join(" · ");
  }

  function currentPath() {
    const raw = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : "/";
    return raw.startsWith("/") ? raw : `/${raw}`;
  }

  function parseRoute(path = currentPath()) {
    const [pathnameRaw, queryRaw = ""] = path.split("?");
    const pathname = pathnameRaw.replace(/\/+$/, "") || "/";
    return {
      pathname,
      params: new URLSearchParams(queryRaw),
      full: path,
    };
  }

  function withQuery(pathname, params) {
    const search = new URLSearchParams();
    params.forEach((value, key) => {
      if (value !== "" && value != null) search.set(key, value);
    });
    const query = search.toString();
    return `${pathname}${query ? `?${query}` : ""}`;
  }

  function normalizeInternalPath(path) {
    const raw = String(path || "");
    if (!raw) return "/";
    if (raw.startsWith("#")) return raw.slice(1) || "/";
    return raw.startsWith("/") ? raw : `/${raw}`;
  }

  function navigate(path, options = {}) {
    const { replace = false, scroll = true } = options;
    const normalized = normalizeInternalPath(path);
    const hash = `#${normalized}`;
    state.scrollOnNext = scroll;
    if (window.location.hash === hash) {
      renderCurrent(scroll);
      return;
    }
    if (replace) {
      window.history.replaceState(null, "", hash);
      renderCurrent(scroll);
    } else {
      window.location.hash = normalized;
    }
  }

  function outputIcon() {
    return `<div class="loading-view"><div class="loading-mark"><img src="assets/brand/logo-mascot.png" alt="" /></div></div>`;
  }

  function pageOrient(route) {
    const path = route.pathname;
    if (path === "/community") return "community";
    if (path === "/me" || path === "/auth") return "profile";
    if (path === "/contribute") return "contribute";
    if (path === "/recommendations") return "recommendations";
    return "home";
  }

  function headerMarkup(route) {
    const section = pageOrient(route);
    const verified = isVerified();
    const favoriteCount = verified ? store.favorites.length : 0;
    const unreadCount = verified ? unreadNotificationCount() : 0;
    const nextPath = state.currentRoute?.full && state.currentRoute.full !== "/auth"
      ? state.currentRoute.full
      : "/";
    return `
      <div class="header-inner">
        <a class="brand" href="#/" aria-label="燕食乡首页">
          <span class="brand-mark">
            <img src="assets/brand/logo-mascot.png" alt="" />
          </span>
          <span class="brand-copy">
            <span class="brand-name">燕食乡</span>
            <span class="brand-caption">燕园 · 1898</span>
          </span>
        </a>
        <nav class="desktop-nav" aria-label="主导航">
          <a class="nav-link ${section === "home" ? "is-active" : ""}" href="#/" ${section === "home" ? 'aria-current="page"' : ""}>首页</a>
          <a class="nav-link ${section === "recommendations" ? "is-active" : ""}" href="#/recommendations" ${section === "recommendations" ? 'aria-current="page"' : ""}>今日推荐</a>
          <a class="nav-link ${section === "community" ? "is-active" : ""}" href="#/community" ${section === "community" ? 'aria-current="page"' : ""}>社区</a>
          <a class="nav-link ${section === "profile" ? "is-active" : ""}" href="#/me" ${section === "profile" ? 'aria-current="page"' : ""}>我的</a>
        </nav>
        <div class="header-actions">
          <a
            class="account-pill ${verified ? "is-verified" : ""}"
            href="${verified ? "#/auth" : `#${authRoute(nextPath)}`}"
            aria-label="${verified ? `校园邮箱已认证：${maskEmail(store.auth.email)}` : "校园邮箱认证入口"}"
          >
            ${icon("shield")}
            <span>${verified ? "已认证" : "校园认证"}</span>
          </a>
          <button class="icon-button" type="button" data-action="open-search" aria-label="搜索菜品">
            ${icon("search")}
          </button>
          <button
            class="icon-button notification-trigger"
            type="button"
            data-action="open-notifications"
            aria-label="消息通知${unreadCount ? `，${unreadCount} 条未读` : ""}"
          >
            ${icon("bell")}
            ${unreadCount ? `<span class="count-badge">${unreadCount}</span>` : ""}
          </button>
          <a class="icon-button favorite-header-link" href="${verified ? "#/me" : `#${authRoute("/me", "查看收藏")}`}" aria-label="${verified ? `查看收藏，共 ${favoriteCount} 道` : "认证后查看收藏"}">
            ${icon("heart")}
            ${favoriteCount ? `<span class="count-badge">${favoriteCount}</span>` : ""}
          </a>
          <button class="button button--roulette button--header" type="button" data-action="open-roulette">
            ${icon("sparkles")} <span>今天吃什么</span>
          </button>
        </div>
      </div>
    `;
  }

  function footerMarkup() {
    return `
      <div class="footer-inner">
        <div class="footer-brand">
          <span class="brand-mark">
            <img src="assets/brand/logo-mascot.png" alt="" />
          </span>
          <div class="footer-copy">
            <strong>燕食乡 <span style="color: var(--blue); font-size: 10px; letter-spacing: .14em;">燕园 · 1898</span></strong>
            <p>${escapeHtml(DATA.meta.notice)} 菜单更新：${escapeHtml(DATA.meta.dataDate)}。</p>
          </div>
        </div>
        <div class="footer-column">
          <h3>快速入口</h3>
          <a href="#/">食堂一览</a>
          <a href="#/recommendations">今日推荐</a>
          <a href="#/community">动态社区</a>
          <a href="#/contribute">菜单共建</a>
        </div>
        <div class="footer-column">
          <h3>项目说明</h3>
          <a href="./设计日志.md" target="_blank" rel="noreferrer">设计日志</a>
          <a href="./docs/来源阅读清单.md" target="_blank" rel="noreferrer">来源清单</a>
          <button class="footer-link-button" type="button" data-action="replay-intro">重播品牌动画</button>
          <span>${escapeHtml(DATA.meta.siteVersion)}</span>
        </div>
      </div>
    `;
  }

  function mobileNavMarkup(route) {
    const section = pageOrient(route);
    return `
      <a class="mobile-nav-link ${section === "home" ? "is-active" : ""}" href="#/" ${section === "home" ? 'aria-current="page"' : ""}>
        ${icon("home")}<span>找菜</span>
      </a>
      <a class="mobile-nav-link ${section === "recommendations" ? "is-active" : ""}" href="#/recommendations" ${section === "recommendations" ? 'aria-current="page"' : ""}>
        ${icon("compass")}<span>推荐</span>
      </a>
      <a class="mobile-nav-link ${section === "community" ? "is-active" : ""}" href="#/community" ${section === "community" ? 'aria-current="page"' : ""}>
        ${icon("community")}<span>社区</span>
      </a>
      <a class="mobile-nav-link ${section === "profile" ? "is-active" : ""}" href="#/me" ${section === "profile" ? 'aria-current="page"' : ""}>
        ${icon("user")}<span>我的</span>
      </a>
    `;
  }

  function searchFormMarkup({ compact = false, title = "搜索菜品", value = "" } = {}) {
    return `
      <form class="search-box ${compact ? "search-box--compact" : ""}" role="search" data-form="search">
        ${icon("search")}
        <label class="screen-reader-only" for="${compact ? "modal-search" : "hero-search"}">${title}</label>
        <input
          id="${compact ? "modal-search" : "hero-search"}"
          name="q"
          type="search"
          value="${escapeHtml(value)}"
          placeholder="输入菜名、食堂或口味"
          autocomplete="off"
          ${compact ? "autofocus" : ""}
        />
        <button class="button" type="submit" aria-label="搜索菜品">
          ${icon("search")} <span>搜索</span>
        </button>
      </form>
    `;
  }

  function quickSearchesMarkup() {
    return `
      <div class="quick-searches" aria-label="快捷搜索">
        <span class="quick-label">试试</span>
        ${DATA.quickSearches
          .map(
            (term) => `
              <a class="quick-chip" href="#/search?q=${encode(term)}">${escapeHtml(term)}</a>
            `,
          )
          .join("")}
      </div>
    `;
  }

  function favoriteButton(dish, className = "favorite-button") {
    const active = isVerified() && store.favorites.includes(dish.id);
    return `
      <button
        class="${className} ${active ? "is-active" : ""}"
        type="button"
        data-action="toggle-favorite"
        data-dish-id="${dish.id}"
        aria-label="${active ? "取消收藏" : "收藏"}${escapeHtml(dish.name)}"
        aria-pressed="${active}"
      >
        ${icon("heart")}
      </button>
    `;
  }

  function dishHref(dish, from) {
    return `#/dish/${encode(dish.id)}?from=${encode(normalizeInternalPath(from || currentPath()))}`;
  }

  function dishCardMarkup(dish, options = {}) {
    const { showLocation = false, from = currentPath() } = options;
    const href = dishHref(dish, from);
    return `
      <article class="dish-card" data-dish-card="${dish.id}">
        <div class="dish-card-media">
          <a href="${href}" aria-label="查看${escapeHtml(dish.name)}详情">
            <img
              src="${escapeHtml(dish.imageCard)}"
              alt="${escapeHtml(dish.name)}菜品实拍图"
              loading="lazy"
              width="640"
              height="480"
            />
          </a>
          ${favoriteButton(dish)}
          ${
            dish.imageIssue
              ? `<span class="image-ribbon">${icon("alert")} 图片待复核</span>`
              : showLocation
                ? `<span class="image-ribbon">${escapeHtml(dish.cafeteriaShort)} · ${escapeHtml(dish.floor)}</span>`
                : ""
          }
        </div>
        <div class="dish-card-body">
          <a href="${href}">
            <div class="dish-card-topline">
              <h3 class="dish-card-title">${escapeHtml(dish.name)}</h3>
              <span class="dish-card-price">${escapeHtml(dish.priceDisplay)}</span>
            </div>
            <div class="dish-card-meta">
              <span>${escapeHtml(dish.flavor)}</span>
              <span class="meta-divider"></span>
              <span>${escapeHtml(dish.mealPeriods.join(" / ") || "按时段供应")}</span>
              <span class="meta-divider"></span>
              <span class="rating-inline">${icon("star")}${dish.score.toFixed(2)}</span>
            </div>
            ${
              showLocation
                ? `<p class="cafeteria-line">${escapeHtml(dish.cafeteria)} · ${escapeHtml(dish.floor)} · ${escapeHtml(dish.window)}</p>`
                : ""
            }
          </a>
        </div>
      </article>
    `;
  }

  function cafeteriaCardMarkup(cafeteria, index) {
    const countText = cafeteria.pending ? "整理中" : `${cafeteria.count} 道`;
    return `
      <a
        class="cafeteria-card cafeteria-card--${escapeHtml(cafeteria.slug)} ${cafeteria.pending ? "cafeteria-card--pending" : ""}"
        href="#/menu/${encode(cafeteria.slug)}"
      >
        <span class="cafeteria-index">${String(index + 1).padStart(2, "0")}</span>
        <span class="cafeteria-emoji" aria-hidden="true">${escapeHtml(cafeteria.emoji || "🍽️")}</span>
        <h3 class="cafeteria-name">${escapeHtml(cafeteria.name)}</h3>
        <div class="cafeteria-meta">
          <span>${escapeHtml(cafeteria.flavors.slice(0, 2).join(" · ") || "菜单整理中")}</span>
          <span class="cafeteria-count">${countText}</span>
        </div>
        <p class="cafeteria-description">${escapeHtml(cafeteria.descriptor)}</p>
      </a>
    `;
  }

  function activityCardMarkup(activity) {
    const dish = DISH_BY_ID.get(activity.imageDishId);
    const href = activity.id === "menu-check" ? "#/contribute" : `#/activity/${encode(activity.id)}`;
    return `
      <a class="activity-card" href="${href}" data-source="A01-5">
        <img src="${escapeHtml(dish?.image || "")}" alt="" loading="lazy" />
        <div class="activity-card-content">
          <span class="activity-label">${escapeHtml(activity.kicker)}</span>
          <h3 class="activity-title">${escapeHtml(activity.title)}</h3>
          <p class="activity-summary">${escapeHtml(activity.summary)}</p>
        </div>
      </a>
    `;
  }

  function activityMiniMarkup(activity) {
    const dish = DISH_BY_ID.get(activity.imageDishId);
    const href = activity.id === "menu-check" ? "#/contribute" : `#/activity/${encode(activity.id)}`;
    return `
      <a class="activity-mini" href="${href}">
        <div>
          <span class="activity-label">${escapeHtml(activity.kicker)}</span>
          <h3>${escapeHtml(activity.title)}</h3>
          <p>${escapeHtml(activity.summary)}</p>
        </div>
        <img src="${escapeHtml(dish?.imageCard || "")}" alt="" loading="lazy" />
      </a>
    `;
  }

  function homeRecommendationBoardMarkup(recommendations) {
    const [feature, ...rest] = recommendations;
    return `
      <div class="home-recommendation-board">
        <article class="rec-feature" data-dish-card="${feature.id}">
          <a class="rec-feature-link" href="${dishHref(feature, "/")}">
            <div class="rec-feature-image">
              <img src="${escapeHtml(feature.image)}" alt="${escapeHtml(feature.name)}实拍图" loading="lazy" width="1400" height="1033" />
              <span class="rec-feature-stamp">本日首选</span>
            </div>
            <div class="rec-feature-copy">
              <div class="rec-feature-kicker">
                <span>${escapeHtml(feature.flavor)}</span>
                <span>${escapeHtml(feature.cafeteria)} · ${escapeHtml(feature.floor)}</span>
              </div>
              <h3>${escapeHtml(feature.name)}</h3>
              <p>${escapeHtml(feature.summary)}</p>
              <div class="rec-feature-data">
                <span><small>售价</small><strong>${escapeHtml(feature.priceDisplay)}</strong></span>
                <span><small>综合评分</small><strong>${feature.score.toFixed(2)}</strong></span>
                <span><small>评价</small><strong>${feature.reviewCount} 条</strong></span>
                <span><small>供应</small><strong>${escapeHtml(feature.mealPeriods.join(" / "))}</strong></span>
              </div>
            </div>
          </a>
          ${favoriteButton(feature, "favorite-button rec-favorite-button")}
        </article>
        <div class="rec-ledger">
          <div class="rec-ledger-head">
            <span>今日食单 · 余下 3 道</span>
            <span>按综合评分排列</span>
          </div>
          ${rest
            .map(
              (dish, index) => `
                <article class="rec-row" data-dish-card="${dish.id}">
                  <a class="rec-row-link" href="${dishHref(dish, "/")}">
                    <b class="rec-row-rank">${String(index + 2).padStart(2, "0")}</b>
                    <img src="${escapeHtml(dish.imageCard)}" alt="" loading="lazy" width="640" height="480" />
                    <span class="rec-row-copy">
                      <strong>${escapeHtml(dish.name)}</strong>
                      <small>${escapeHtml(dish.cafeteria)} · ${escapeHtml(dish.floor)} · ${escapeHtml(dish.window)}</small>
                    </span>
                    <span class="rec-row-data">
                      <em>${escapeHtml(dish.flavor)}</em>
                      <strong>${escapeHtml(dish.priceDisplay)}</strong>
                      <small>${dish.score.toFixed(2)} 分</small>
                    </span>
                  </a>
                  ${favoriteButton(dish, "favorite-button rec-row-favorite")}
                </article>
              `,
            )
            .join("")}
          <a class="rec-ledger-more" href="#/recommendations">
            查看完整推荐台账 ${icon("arrow-right")}
          </a>
        </div>
      </div>
    `;
  }

  function renderHome() {
    state.lastCatalogPath = "/";
    const ranked = [...DISHES].sort((a, b) => b.score - a.score);
    const recommendations = ranked.slice(0, 4);
    const servingCount = DISHES.filter(isServingNow).length;
    const flavorCounts = new Map();
    DISHES.forEach((dish) => {
      flavorCounts.set(dish.flavor, (flavorCounts.get(dish.flavor) || 0) + 1);
    });
    const topFlavors = [...flavorCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([flavor]) => flavor);

    app.innerHTML = `
      <div class="page-width home-redesign">
        <section class="campus-hero" aria-labelledby="home-title">
          <div class="campus-hero-rail">
            <span>燕园食事地图</span>
            <span>二〇二六年十二月十五日 · 今日版</span>
            <span>8 个食堂有菜单 · 2 个整理中</span>
          </div>
          <div class="campus-hero-main">
            <div class="campus-hero-copy">
              <p class="campus-hero-overline">北大食堂 · 每日决策指南</p>
              <h1 class="display-title" id="home-title">今天去哪吃</h1>
              <p class="hero-lead">
                从食堂分布开始，用口味、价格和供应时段做一次清楚的选择。56 道实拍菜与窗口信息，都在这一张燕园食事地图里。
              </p>
              <div class="hero-search" data-source="A01-2">
                ${searchFormMarkup()}
                ${quickSearchesMarkup()}
              </div>
              <div class="hero-quick-actions">
                <button class="button button--roulette" type="button" data-action="open-roulette">
                  ${icon("dice")} 摇一摇今天吃什么 <span aria-hidden="true">✦</span>
                </button>
                <span class="hero-roulette-note">选择困难时，让燕鸟从 56 道菜里替你翻一张饭签</span>
              </div>
              <p class="hero-search-hint">可搜菜名、拼音、食材、食堂简称、窗口或口味，例如 <button type="button" data-action="open-search">hainanjifan</button>。</p>
            </div>
            <figure class="campus-hero-map">
              <div class="campus-hero-map-head">
                <strong>食堂分布示意图</strong>
                <span>节点越大，已收录菜品越多</span>
              </div>
              <div class="campus-hero-map-frame">
                <img src="assets/illustrations/campus-food-map.svg" alt="燕园食堂数量示意图：家园 8 道、学五 12 道、艺园 13 道等八所已收录食堂及两所整理中食堂" width="760" height="520" />
              </div>
              <figcaption>示意图不按真实地理比例绘制；食堂位置与窗口信息以详情页为准。</figcaption>
            </figure>
          </div>
          <div class="campus-culture-ledger" aria-label="燕园饮食文化图解">
            <div>
              <span>湖光塔影</span>
              <strong>8 个可用食堂节点</strong>
              <small>另保留勺园、松林两个整理中入口</small>
            </div>
            <div>
              <span>食堂烟火</span>
              <strong>${DATA.meta.dishCount} 道实拍菜</strong>
              <small>名称、售价、楼层、窗口与供应时段</small>
            </div>
            <div>
              <span>同学口味</span>
              <strong>${topFlavors.map(escapeHtml).join(" / ")}</strong>
              <small>按 56 道菜的记录口味统计</small>
            </div>
            <div>
              <span>此刻供应</span>
              <strong>${servingCount} 道在时段内</strong>
              <small>按当前时间与菜品供应时段计算</small>
            </div>
          </div>
        </section>

        <section class="home-menu-section" aria-labelledby="recommendation-title" data-source="A01-4">
          <div class="home-menu-heading">
            <div class="home-menu-title-group">
              <span class="home-menu-overline">燕园本日食单</span>
              <h2 id="recommendation-title">今日推荐</h2>
            </div>
            <p class="home-menu-intro">把高分菜排成一张有主次的食单：一道本日首选，三道紧凑候选；价格、口味、窗口与评分同屏对照。</p>
            <a class="home-menu-all" href="#/recommendations">查看全部 56 道 ${icon("arrow-right")}</a>
          </div>
          ${homeRecommendationBoardMarkup(recommendations)}
        </section>

        <section class="section section--tight" aria-labelledby="cafeteria-title" data-source="A01-3">
          <div class="section-heading">
            <div class="section-title-wrap">
              <p class="section-kicker">先选地点</p>
              <h2 class="section-title" id="cafeteria-title">食堂一览</h2>
              <p class="section-description">8 个食堂已有菜品记录；勺园与松林菜单整理中。</p>
            </div>
            <a class="section-link" href="#/recommendations">没想好？看今日推荐 ${icon("arrow-right")}</a>
          </div>
          <div class="cafeteria-grid">
            ${CAFETERIAS.map(cafeteriaCardMarkup).join("")}
          </div>
        </section>

        <section class="section" aria-labelledby="activity-title" data-source="A01-5">
          <div class="section-heading">
            <div class="section-title-wrap">
              <p class="section-kicker">食堂里正在发生</p>
              <h2 class="section-title" id="activity-title">活动公告</h2>
            </div>
          </div>
          <div class="activity-layout">
            ${activityCardMarkup(ACTIVITIES[0])}
            <div class="activity-side-list">
              ${activityMiniMarkup(ACTIVITIES[1])}
              <div class="sidebar-card">
                <span class="eyebrow">信息共建</span>
                <h3 style="margin-top: 12px; font-size: 17px;">菜单会变，信息也会变</h3>
                <p class="section-description" style="font-size: 11px; line-height: 1.75;">
                  已有信息可以纠错，没收录的菜也可以补充实拍、价格、窗口和供应时段。
                </p>
                <a class="text-button" href="#/contribute" style="margin-top: 8px;">去菜单共建 ${icon("arrow-right")}</a>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function homeDishNote(dishId, flavor) {
    const notes = {
      D051: "麻辣选手，专治中午没精神",
      D005: "热汤一上桌，选择困难退散",
      D026: "黑椒香气，稳稳接住一餐",
      D041: "拌一拌，酱香就开饭",
    };
    return notes[dishId] || `${flavor}风味，今天也很能打`;
  }

  function homeCuteRecommendationMarkup(recommendations) {
    const [feature, ...rest] = recommendations;
    return `
      <div class="cute-recommendation-board">
        <article class="cute-feature-dish" data-home-recommendation="${feature.id}">
          <span class="cute-tape cute-tape--one" aria-hidden="true"></span>
          <span class="cute-tape cute-tape--two" aria-hidden="true"></span>
          <a class="cute-feature-link" href="${dishHref(feature, "/")}">
            <div class="cute-feature-photo">
              <img src="${escapeHtml(feature.image)}" alt="${escapeHtml(feature.name)}实拍图" width="1400" height="1033" loading="lazy" />
              <span class="cute-feature-ribbon">燕鸟首推</span>
            </div>
            <div class="cute-feature-copy">
              <p class="cute-feature-note">${escapeHtml(homeDishNote(feature.id, feature.flavor))}</p>
              <h3>${escapeHtml(feature.name)}</h3>
              <p class="cute-feature-meta">${escapeHtml(feature.cafeteria)} · ${escapeHtml(feature.floor)} · ${escapeHtml(feature.window)}</p>
              <div class="cute-feature-meta-row">
                <span class="cute-price-badge">${escapeHtml(feature.priceDisplay)}</span>
                <span>${escapeHtml(feature.flavor)}</span>
                <span>评分 ${feature.score.toFixed(2)}</span>
                <span>${escapeHtml(feature.mealPeriods.join(" / "))}</span>
              </div>
            </div>
          </a>
          ${favoriteButton(feature, "favorite-button cute-feature-favorite")}
        </article>

        <div class="cute-ticket-stack">
          ${rest
            .map(
              (dish, index) => `
                <article class="cute-dish-ticket cute-dish-ticket--${index + 1}" data-home-recommendation="${dish.id}">
                  <span class="cute-ticket-rank" aria-hidden="true">0${index + 2}</span>
                  <a class="cute-ticket-link" href="${dishHref(dish, "/")}">
                    <span class="cute-ticket-photo">
                      <img src="${escapeHtml(dish.imageCard)}" alt="${escapeHtml(dish.name)}实拍图" width="640" height="480" loading="lazy" />
                    </span>
                    <span class="cute-ticket-copy">
                      <strong>${escapeHtml(dish.name)}</strong>
                      <em>${escapeHtml(homeDishNote(dish.id, dish.flavor))}</em>
                      <small>${escapeHtml(dish.cafeteria)} · ${escapeHtml(dish.floor)} · ${escapeHtml(dish.flavor)} · ${dish.score.toFixed(2)} 分</small>
                    </span>
                    <span class="cute-ticket-price">${escapeHtml(dish.priceDisplay)}</span>
                  </a>
                  ${favoriteButton(dish, "favorite-button cute-ticket-favorite")}
                </article>
              `,
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function renderHomeCute() {
    state.lastCatalogPath = "/";
    const ranked = [...DISHES].sort((a, b) => b.score - a.score);
    const recommendations = ranked.slice(0, 4);
    const heroDishes = ["D051", "D005", "D026"].map((id) => DISH_BY_ID.get(id));
    const servingCount = DISHES.filter(isServingNow).length;
    const readyCafeterias = CAFETERIAS.filter((item) => !item.pending);
    const pendingCafeterias = CAFETERIAS.filter((item) => item.pending);

    app.innerHTML = `
      <div class="page-width home-cute">
        <section class="cute-hero" aria-labelledby="home-title">
          <div class="cute-hero-copy">
            <div class="cute-weather-row">
              <span class="cute-campus-tag">燕园 · 1898</span>
              <span class="cute-mood-tag">今日心情：好好吃饭</span>
            </div>
            <h1 class="display-title cute-display-title" id="home-title">今天去哪吃<span class="cute-title-spark" aria-hidden="true"></span></h1>
            <p class="hero-lead">
              燕鸟先替你问了三件事：去哪个食堂、想吃什么口味、几点还开着。56 道实拍菜都在这里，选择困难也没关系。
            </p>
            <div class="hero-search" data-source="A01-2">
              ${searchFormMarkup()}
              ${quickSearchesMarkup()}
            </div>
            <p class="hero-search-hint">可以搜：海南鸡饭 · hainanjifan · 香辣 · 学五 · 面食窗口</p>
            <div class="hero-quick-actions">
              <button class="button button--roulette cute-roulette-button" type="button" data-action="open-roulette">
                ${icon("dice")} 摇一份今日饭签
              </button>
              <a class="cute-text-link" href="#/menu/jiayuan">先逛逛食堂 ${icon("arrow-right")}</a>
            </div>
            <div class="cute-proof-row" aria-label="网站数据概览">
              <span><strong>${DATA.meta.dishCount}</strong> 道实拍</span>
              <span><strong>${DATA.meta.cafeteriaCount}</strong> 个食堂有菜单</span>
              <span><strong>${CAFETERIAS.length - DATA.meta.cafeteriaCount}</strong> 个正在整理</span>
            </div>
          </div>

          <div class="hero-art hero-art--cute" aria-label="燕鸟和今日候选菜品">
            <span class="cute-orbit-line" aria-hidden="true"></span>
            <a class="cute-bird-sticker" href="#/recommendations" aria-label="燕鸟带你看今日推荐">
              <img src="assets/brand/logo-mascot.png" alt="燕鸟碗品牌形象" width="165" height="166" />
              <span class="cute-bird-speech">饿了吗？<br />燕鸟带你吃！</span>
            </a>
            ${heroDishes
              .map(
                (dish, index) => `
                  <a class="cute-orbit-dish cute-orbit-dish--${index + 1}" href="${dishHref(dish, "/")}">
                    <img src="${escapeHtml(index === 0 ? dish.image : dish.imageCard)}" alt="${escapeHtml(dish.name)}实拍图" width="${index === 0 ? "1400" : "640"}" height="${index === 0 ? "1033" : "480"}" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} />
                    <span>${escapeHtml(dish.name)}</span>
                  </a>
                `,
              )
              .join("")}
            <span class="cute-snack-tag cute-snack-tag--one" aria-hidden="true">辣</span>
            <span class="cute-snack-tag cute-snack-tag--two" aria-hidden="true">汤</span>
            <span class="cute-snack-tag cute-snack-tag--three" aria-hidden="true">面</span>
            <div class="cute-live-note">
              <span class="live-dot ${servingCount ? "" : "is-off"}"></span>
              <span>${servingCount ? `此刻 ${servingCount} 道在供应时段内` : "现在不在供应时段，先收藏想吃的"}</span>
            </div>
          </div>
        </section>

        <div class="cute-promo-strip" aria-label="燕食乡使用提示">
          <span class="cute-promo-star" aria-hidden="true"></span>
          <div><strong>先选食堂</strong><small>8 个食堂有菜单，2 个整理中</small></div>
          <div><strong>再挑口味</strong><small>咸鲜最多，香辣紧随其后</small></div>
          <div><strong>核对时段</strong><small>当前 ${servingCount} 道菜在供应时段内</small></div>
        </div>

        <section class="section cute-cafeteria-section" aria-labelledby="cafeteria-title" data-source="A01-3">
          <div class="cute-section-heading">
            <div>
              <h2 id="cafeteria-title">今天想去哪栋食堂？</h2>
              <p>点开就能看楼层、口味、窗口和今天供应的菜。</p>
            </div>
            <a class="cute-text-link" href="#/recommendations">让燕鸟帮我选 ${icon("arrow-right")}</a>
          </div>
          <div class="cafeteria-grid cafeteria-grid--ready">
            ${readyCafeterias.map(cafeteriaCardMarkup).join("")}
          </div>
          <div class="cute-pending-block">
            <div class="cute-pending-copy">
              <strong>这两家还在整理菜单</strong>
              <span>看见窗口菜单了？拍照补上一道，和同学一起把它填完整。</span>
            </div>
            <div class="cute-pending-grid">
              ${pendingCafeterias.map(cafeteriaCardMarkup).join("")}
            </div>
          </div>
        </section>

        <section class="cute-menu-section" aria-labelledby="recommendation-title" data-source="A01-4">
          <div class="cute-menu-heading">
            <div>
              <h2 id="recommendation-title">燕鸟今日饭签</h2>
              <p>从评分最高的四道菜开始：一位本日首选，三张可以继续翻的小饭签。</p>
            </div>
            <a class="cute-text-link" href="#/recommendations">全部 56 道 ${icon("arrow-right")}</a>
          </div>
          ${homeCuteRecommendationMarkup(recommendations)}
        </section>

        <section class="section cute-activity-section" aria-labelledby="activity-title" data-source="A01-5">
          <div class="cute-section-heading">
            <div>
              <h2 id="activity-title">食堂里正在发生</h2>
              <p>热汤、菜单共建和同学们的新发现。</p>
            </div>
          </div>
          <div class="activity-layout">
            ${activityCardMarkup(ACTIVITIES[0])}
            <div class="activity-side-list">
              ${activityMiniMarkup(ACTIVITIES[1])}
              <div class="cute-community-invite">
                <span class="cute-invite-face" aria-hidden="true">${icon("community")}</span>
                <div>
                  <strong>摇到想吃的了？</strong>
                  <p>去社区晒一张实拍、补充新菜，或者发起约饭找同学一起拼。</p>
                </div>
                <div class="cute-invite-actions">
                  <a class="text-button" href="#/community">去社区 ${icon("arrow-right")}</a>
                  <a class="text-button" href="#/contribute">补菜单 ${icon("arrow-right")}</a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function uniqueValues(items, key) {
    return [...new Set(items.map((item) => item[key]).filter(Boolean))];
  }

  function filterDishes(items, params) {
    const floor = params.get("floor") || "";
    const flavor = params.get("flavor") || "";
    const meal = params.get("meal") || "";
    const maxPrice = Number(params.get("maxPrice") || 0);
    return items.filter((dish) => {
      if (floor && dish.floor !== floor) return false;
      if (flavor && dish.flavor !== flavor) return false;
      if (meal && !dish.mealPeriods.includes(meal)) return false;
      if (maxPrice && dish.priceValue > maxPrice) return false;
      return true;
    });
  }

  function sortDishes(items, sort) {
    const copy = [...items];
    if (sort === "price-asc") return copy.sort((a, b) => a.priceValue - b.priceValue);
    if (sort === "price-desc") return copy.sort((a, b) => b.priceValue - a.priceValue);
    if (sort === "reviews") return copy.sort((a, b) => b.reviewCount - a.reviewCount);
    return copy.sort((a, b) => b.score - a.score);
  }

  function matchSearch(items, query) {
    const tokens = String(query)
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!tokens.length) return [];
    return items.filter((dish) => tokens.every((token) => dish.searchText.includes(token)));
  }

  function chipsMarkup(label, key, options, current) {
    if (!options.length) return "";
    return `
      <span class="filter-group-label">${escapeHtml(label)}</span>
      <button
        class="chip ${!current ? "is-active" : ""}"
        type="button"
        data-action="set-filter"
        data-filter-key="${escapeHtml(key)}"
        data-filter-value=""
        aria-pressed="${!current}"
      >全部</button>
      ${options
        .map(
          (option) => `
            <button
              class="chip ${current === option ? "is-active" : ""}"
              type="button"
              data-action="set-filter"
              data-filter-key="${escapeHtml(key)}"
              data-filter-value="${escapeHtml(option)}"
              aria-pressed="${current === option}"
            >${escapeHtml(option)}</button>
          `,
        )
        .join("")}
    `;
  }

  function filterBarMarkup({ baseItems, params, mode }) {
    const floorOptions = uniqueValues(baseItems, "floor");
    const allFlavorOptions = uniqueValues(baseItems, "flavor");
    const currentFlavor = params.get("flavor") || "";
    const flavorOptions =
      mode === "menu"
        ? allFlavorOptions
        : [
            ...allFlavorOptions.slice(0, 6),
            ...(currentFlavor && !allFlavorOptions.slice(0, 6).includes(currentFlavor)
              ? [currentFlavor]
              : []),
          ];
    const sort = params.get("sort") || "score";
    const advancedActive = params.get("meal") || params.get("maxPrice");
    return `
      <div class="filter-bar">
        <div class="page-width">
          <div class="filter-bar-inner" aria-label="筛选与排序">
            ${mode === "menu" ? chipsMarkup("楼层", "floor", floorOptions, params.get("floor") || "") : ""}
            ${mode !== "menu" && floorOptions.length ? '<span class="filter-separator"></span>' : ""}
            ${chipsMarkup("口味", "flavor", flavorOptions, params.get("flavor") || "")}
            <button
              class="chip filter-more ${advancedActive ? "is-active" : ""}"
              type="button"
              data-action="open-more-filters"
            >${icon("filter")} 更多筛选</button>
            <span class="filter-separator"></span>
            <div class="select-wrap">
              <label class="screen-reader-only" for="sort-select">排序方式</label>
              <select id="sort-select" data-sort-select>
                <option value="score" ${sort === "score" ? "selected" : ""}>评分优先</option>
                <option value="price-asc" ${sort === "price-asc" ? "selected" : ""}>售价从低到高</option>
                <option value="price-desc" ${sort === "price-desc" ? "selected" : ""}>售价从高到低</option>
                <option value="reviews" ${sort === "reviews" ? "selected" : ""}>评价数优先</option>
              </select>
              ${icon("chevron-down")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function activeFiltersMarkup(params, options = {}) {
    const labels = {
      floor: "楼层",
      flavor: "口味",
      meal: "时段",
      maxPrice: "最高售价",
    };
    const active = [];
    ["floor", "flavor", "meal", "maxPrice"].forEach((key) => {
      const value = params.get(key);
      if (!value) return;
      const label =
        key === "maxPrice" ? `${labels[key]} ¥${value}` : `${labels[key]}：${value}`;
      active.push(`
        <button class="active-filter" type="button" data-action="remove-filter" data-filter-key="${key}">
          ${escapeHtml(label)} ${icon("close")}
        </button>
      `);
    });
    if (!active.length) return '<span class="active-filters">当前显示全部条件</span>';
    return `
      <div class="active-filters">
        ${active.join("")}
        <button class="text-button" type="button" data-action="clear-filters" style="min-height: 28px; font-size: 10px;">
          清除筛选
        </button>
      </div>
    `;
  }

  function searchLandingMarkup() {
    const popular = [...DISHES].sort((a, b) => b.score - a.score).slice(0, 6);
    return `
      <div class="page-width">
        <section class="page-hero">
          <span class="eyebrow">按菜名、食材或窗口</span>
          <div class="page-heading-row">
            <div>
              <h1 class="page-title">搜索菜品</h1>
              <p class="page-subtitle">输入一个词就够了。支持菜名、拼音、食堂简称、口味、楼层和窗口名称。</p>
            </div>
          </div>
          <div class="hero-search">
            ${searchFormMarkup()}
            ${quickSearchesMarkup()}
          </div>
        </section>
        <section class="section">
          <div class="section-heading">
            <div class="section-title-wrap">
              <p class="section-kicker">评分优先</p>
              <h2 class="section-title">最近常被打开</h2>
            </div>
            <a class="section-link" href="#/recommendations">看全部推荐 ${icon("arrow-right")}</a>
          </div>
          <div class="dish-grid dish-grid--three">
            ${popular.map((dish) => dishCardMarkup(dish, { showLocation: true })).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderDishList(route, mode) {
    let pageTitle = "";
    let pageKicker = "";
    let pageSubtitle = "";
    let baseItems = DISHES;
    let result = [];
    let backHref = "#/";
    let searchQuery = route.params.get("q") || "";
    let currentCafeteria = null;

    if (mode === "menu") {
      const slug = route.pathname.split("/")[2];
      currentCafeteria = CAFETERIA_BY_SLUG.get(slug);
      if (!currentCafeteria) {
        renderNotFound("没有找到这个食堂", "它可能尚未收录，或链接中的食堂编号有误。");
        return;
      }
      baseItems = DISHES.filter((dish) => dish.cafeteriaSlug === slug);
      pageKicker = "按食堂找菜";
      pageTitle = currentCafeteria.name;
      pageSubtitle = currentCafeteria.pending
        ? currentCafeteria.descriptor
        : `已收录 ${currentCafeteria.count} 道菜。楼层、口味和供应时段都可以直接筛选。`;
      backHref = "#/";
    } else if (mode === "recommendations") {
      pageKicker = "按评分开始比较";
      pageTitle = "今日推荐";
      pageSubtitle = "按综合评分优先排列的候选菜品，结合近期讨论与口味偏好，缩小今天的选择范围。";
      backHref = "#/";
    } else {
      pageKicker = "按关键词找菜";
      pageTitle = "搜索结果";
      pageSubtitle = searchQuery
        ? `“${searchQuery}” · 所有食堂。结果带出食堂、楼层与窗口，方便直接核对。`
        : "输入菜名、食堂、口味或窗口，结果会直接带到对应位置。";
      baseItems = DISHES;
      backHref = "#/";
    }

    if (mode === "search" && !searchQuery.trim()) {
      renderSearchLanding();
      return;
    }

    state.lastCatalogPath = route.full;
    if (mode === "search") result = matchSearch(DISHES, searchQuery);
    else result = baseItems;
    result = filterDishes(result, route.params);
    result = sortDishes(result, route.params.get("sort") || "score");

    let visible = result;
    if (mode === "recommendations" && route.params.get("show") !== "all") {
      visible = result.slice(0, 18);
    }
    const showLocation = mode !== "menu";
    const countLabel = currentCafeteria?.pending
      ? "待补录"
      : `${result.length} ${mode === "search" ? "条结果" : "道菜"}`;

    app.innerHTML = `
      <div class="page-width">
        <section class="page-hero">
          <a class="back-link" href="${backHref}">${icon("arrow-left")} 返回</a>
          <div class="page-heading-row">
            <div>
              <p class="section-kicker">${escapeHtml(pageKicker)}</p>
              <h1 class="page-title">
                ${mode === "menu" && currentCafeteria.pending ? `${escapeHtml(pageTitle)} · 待补录` : escapeHtml(pageTitle)}
              </h1>
              <p class="page-subtitle">${escapeHtml(pageSubtitle)}</p>
            </div>
            <div class="page-actions">
              ${
                mode === "search"
                  ? `<button class="button button--secondary" type="button" data-action="open-search">${icon("search")} <span>修改关键词</span></button>`
                  : mode === "recommendations"
                    ? `<button class="button button--secondary" type="button" data-action="open-more-filters">${icon("filter")} <span>更多筛选</span></button>`
                    : `
                      <button
                        class="button button--secondary"
                        type="button"
                        data-action="open-contribution"
                        data-kind="${currentCafeteria.pending ? "add" : "correction"}"
                        data-cafeteria-slug="${escapeHtml(currentCafeteria.slug)}"
                      >
                        ${icon("plus")} <span>${currentCafeteria.pending ? "补全这家菜单" : "纠错 / 补新菜"}</span>
                      </button>
                      <a class="button button--secondary" href="#/contribute">${icon("community")} <span>菜单共建</span></a>
                    `
              }
            </div>
          </div>
        </section>
      </div>

      ${filterBarMarkup({ baseItems, params: route.params, mode })}

      <section class="list-section" aria-live="polite" data-source="${mode === "menu" ? "A02-3" : mode === "recommendations" ? "A03-3" : "A04-4"}">
        <div class="page-width">
          <h2 class="screen-reader-only">${mode === "search" ? "搜索结果" : mode === "recommendations" ? "推荐菜品" : "菜品列表"}</h2>
          <div class="filter-summary">
            <span>${mode === "search" ? "匹配菜品" : mode === "recommendations" ? "推荐菜品" : "菜品"} · <strong>${countLabel}</strong></span>
            ${activeFiltersMarkup(route.params)}
            ${
              mode === "menu" && contributionCountForCafeteria(currentCafeteria.slug)
                ? `<a class="filter-chip contribution-ready-chip" href="#/contribute"><span>我的待核验</span><strong>${contributionCountForCafeteria(currentCafeteria.slug)}</strong></a>`
                : ""
            }
          </div>

          ${
            visible.length
              ? `
                <div class="list-grid" style="margin-top: 22px;">
                  ${visible.map((dish) => dishCardMarkup(dish, { showLocation, from: route.full })).join("")}
                </div>
                ${
                  mode === "recommendations" && route.params.get("show") !== "all" && result.length > visible.length
                    ? `
                      <div style="display: flex; justify-content: center; margin-top: 30px;">
                        <button class="button button--secondary" type="button" data-action="show-all-recommendations">
                          显示全部 ${result.length} 道 ${icon("arrow-right")}
                        </button>
                      </div>
                    `
                    : ""
                }
              `
              : emptyListMarkup({ mode, currentCafeteria, searchQuery, route })
          }

          ${
            mode === "recommendations" && visible.length
              ? `
                <div style="margin-top: 34px; text-align: center; color: var(--muted); font-size: 12px;">
                  没有想吃的？<a class="text-button" href="#/">回首页按食堂找菜 ${icon("arrow-right")}</a>
                </div>
              `
              : ""
          }
        </div>
      </section>
    `;
  }

  function emptyListMarkup({ mode, currentCafeteria, searchQuery, route }) {
    if (currentCafeteria?.pending) {
      return `
        <div class="empty-state" style="margin-top: 22px;">
          <div>
            <span class="empty-state-icon">${icon("clock")}</span>
            <h2>${escapeHtml(currentCafeteria.name)}的菜品正在补录</h2>
            <p>${escapeHtml(currentCafeteria.descriptor)} 见过这里的窗口菜单吗？上传一张实拍并填写菜品信息，可以帮助下一位同学更快找到这一餐。</p>
            <div style="display: flex; justify-content: center; gap: 9px; flex-wrap: wrap;">
              <button class="button" type="button" data-action="open-contribution" data-kind="add" data-cafeteria-slug="${escapeHtml(currentCafeteria.slug)}">
                ${icon("plus")} 我来补一道
              </button>
              <a class="button button--secondary" href="#/">查看其他食堂</a>
            </div>
          </div>
        </div>
      `;
    }
    return `
      <div class="empty-state" style="margin-top: 22px;">
        <div>
          <span class="empty-state-icon">${icon(mode === "search" ? "search" : "filter")}</span>
          <h2>${mode === "search" ? "没有匹配的菜品" : "当前条件下没有菜品"}</h2>
          <p>
            ${
              mode === "search"
                ? `保留关键词“${escapeHtml(searchQuery || "未填写")}”时没有结果。可以检查错字、缩短关键词，或换一个食堂简称。`
                : "筛选条件可能过严。清除楼层、口味或售价条件后，再看一遍当前食堂的菜单。"
            }
          </p>
          <div style="display: flex; justify-content: center; gap: 9px; flex-wrap: wrap;">
            ${
              mode === "search"
                ? `<button class="button" type="button" data-action="open-search">${icon("search")} 修改关键词</button>`
                : `<button class="button" type="button" data-action="clear-filters">${icon("close")} 清除筛选</button>`
            }
            <a class="button button--secondary" href="#/">回首页</a>
          </div>
        </div>
      </div>
    `;
  }

  function renderSearchLanding() {
    state.lastCatalogPath = "/search";
    app.innerHTML = searchLandingMarkup();
  }

  function backFromParam(route, fallback = "#/") {
    const from = route.params.get("from");
    if (!from) return fallback;
    const normalized = normalizeInternalPath(from);
    return normalized.startsWith("/") ? `#${normalized}` : fallback;
  }

  function postPreviewMarkup(post, dish) {
    return `
      <div class="post-card" style="margin-top: 11px;">
        <div class="post-head">
          <span class="avatar">${escapeHtml(Array.from(post.user || "匿")[0])}</span>
          <div class="post-user">
            <strong>${escapeHtml(post.user)}</strong>
            <span>${escapeHtml(post.time || "刚刚")} · 校园动态</span>
          </div>
          <span class="post-rating">${icon("star")} ${Number(post.rating).toFixed(1)}</span>
        </div>
        <a class="post-dish" href="#/dish/${encode(dish.id)}">
          <img src="${escapeHtml(dish.imageCard)}" alt="" loading="lazy" />
          <span><strong>${escapeHtml(dish.name)}</strong><span>${escapeHtml(dish.cafeteria)}</span></span>
        </a>
        <p class="post-body">${escapeHtml(post.body)}</p>
        <div class="post-tags">
          ${post.tags.map((tagName) => `<span class="tag">${escapeHtml(tagName)}</span>`).join("")}
        </div>
      </div>
    `;
  }

  function renderDishDetail(route) {
    const id = route.pathname.split("/")[2];
    const dish = DISH_BY_ID.get(id);
    if (!dish) {
      renderNotFound("没有找到这道菜", "菜品可能尚未收录，或链接中的编号有误。");
      return;
    }

    const backHref = backFromParam(route, `#/menu/${dish.cafeteriaSlug}`);
    const relatedPosts = getAllPosts()
      .filter((post) => post.dishId === dish.id)
      .slice(0, 3);
    const localReviews = isVerified()
      ? store.reviews.filter((item) => item.dishId === dish.id)
      : [];
    const serving = isServingNow(dish);
    const isFavorite = isVerified() && store.favorites.includes(dish.id);
    const sameCafeteria = DISHES.filter(
      (item) => item.cafeteria === dish.cafeteria && item.id !== dish.id,
    )
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    const relatedPool =
      sameCafeteria.length >= 3
        ? sameCafeteria
        : [...sameCafeteria, ...DISHES.filter((item) => item.id !== dish.id && !sameCafeteria.includes(item))].slice(0, 3);

    app.innerHTML = `
      <div class="page-width detail-page">
        <div class="detail-topbar">
          <a class="back-link" href="${backHref}">${icon("arrow-left")} 返回菜品列表</a>
          <button class="text-button" type="button" data-action="share-dish" data-dish-id="${dish.id}">
            ${icon("share")} 分享菜品
          </button>
        </div>

        <div class="detail-grid" data-source="A05-2">
          <div class="detail-visual">
            <div class="detail-image">
              <img src="${escapeHtml(dish.image)}" alt="${escapeHtml(dish.name)}菜品实拍图" />
            </div>
            <p class="detail-image-note">
              ${icon("image")}
              <span>实拍图来源：${escapeHtml(dish.imageCredit)}；文件 ${escapeHtml(dish.imageFilename)}。${escapeHtml(dish.imageIssue)}</span>
            </p>
          </div>
          <div class="detail-content">
            <p class="detail-cafeteria">${escapeHtml(dish.cafeteria)} · ${escapeHtml(dish.floor)}</p>
            <h1 class="detail-title">${escapeHtml(dish.name)}</h1>
            <p class="detail-summary">${escapeHtml(dish.summary)}</p>
            <div class="detail-price-row">
              <span class="detail-price">${escapeHtml(dish.priceDisplay)}</span>
              <span class="detail-rating">
                ${icon("star", "icon--fill")}
                <strong style="color: var(--ink);">${dish.score.toFixed(2)}</strong>
                综合评分 · ${dish.reviewCount} 条评价
              </span>
            </div>
            <div class="tag-row">
              <span class="tag tag--red">${escapeHtml(dish.flavor)}</span>
              ${dish.mealPeriods.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join("")}
              <span class="tag">${escapeHtml(dish.specification)}</span>
              ${localReviews.length ? `<span class="tag tag--jade">我的评价 ${localReviews.length}</span>` : ""}
            </div>

            <section class="info-panel" aria-labelledby="location-title" data-source="A05-3">
              <h2 class="info-panel-title" id="location-title">${icon("pin")} 供应地点</h2>
              <dl class="info-list">
                <div class="info-row"><dt>食堂</dt><dd>${escapeHtml(dish.cafeteria)}</dd></div>
                <div class="info-row"><dt>楼层</dt><dd>${escapeHtml(dish.floor)}</dd></div>
                <div class="info-row"><dt>窗口</dt><dd>${escapeHtml(dish.window)}</dd></div>
              </dl>
            </section>

            <section class="info-panel" aria-labelledby="time-title" data-source="A05-4">
              <div class="panel-heading">
                <h2 class="info-panel-title" id="time-title">${icon("clock")} 供应时段</h2>
                <span class="service-state ${serving ? "" : "is-off"}">
                  <span class="live-dot ${serving ? "" : "is-off"}"></span>
                  ${serving ? "当前在供应时段内" : "当前不在供应时段"}
                </span>
              </div>
              <div class="service-slots">
                ${dish.slots
                  .map(
                    (slot) => `
                      <div class="service-slot">
                        <span>${escapeHtml(slotLabel(slot))}</span>
                        <strong>${escapeHtml(slot.start)}-${escapeHtml(slot.end)}</strong>
                      </div>
                    `,
                  )
                  .join("")}
              </div>
              ${
                dish.serviceTime.includes("假期")
                  ? '<p class="form-hint" style="margin-top: 8px;">假期营业时间以原文注记和现场公示为准。</p>'
                  : ""
              }
            </section>

            <div class="detail-actions">
              <button class="button button--secondary ${isFavorite ? "is-active" : ""}" type="button" data-action="toggle-favorite" data-dish-id="${dish.id}" aria-pressed="${isFavorite}">
                ${icon("heart")} ${isFavorite ? "已收藏" : "收藏菜品"}
              </button>
              <button class="button" type="button" data-action="open-review" data-dish-id="${dish.id}">
                ${icon("star")} 评价菜品
              </button>
            </div>

            <div class="detail-lower">
              <section class="reviews-panel" data-source="A05-5">
                <div class="panel-heading">
                  <h2>社区动态</h2>
                  <a class="text-button" href="#/community?dish=${encode(dish.id)}">查看全部 ${icon("arrow-right")}</a>
                </div>
                ${
                  relatedPosts.length
                    ? relatedPosts.map((post) => postPreviewMarkup(post, dish)).join("")
                    : `<div class="review-empty" style="margin-top: 12px;">还没有与这道菜关联的动态，写下第一条吧。</div>`
                }
              </section>

              <section class="reviews-panel menu-co-create-panel" data-source="A05-6">
                <div class="panel-heading">
                  <h2>一起完善这份菜单</h2>
                  <a class="text-button" href="#/contribute">看全部共建 ${icon("arrow-right")}</a>
                </div>
                <div class="menu-co-create-actions">
                  <button class="co-create-button co-create-button--correction" type="button" data-action="open-contribution" data-kind="correction" data-dish-id="${dish.id}">
                    <span>${icon("alert")}</span>
                    <span><strong>信息有误</strong><small>改价格、窗口或供应时段</small></span>
                  </button>
                  <button class="co-create-button co-create-button--add" type="button" data-action="open-contribution" data-kind="add" data-cafeteria-slug="${escapeHtml(dish.cafeteriaSlug)}">
                    <span>${icon("plus")}</span>
                    <span><strong>菜单缺一道</strong><small>上传实拍并补全菜品</small></span>
                  </button>
                </div>
                <div class="source-note" style="margin-top: 12px;">
                  ${icon("info")}
                  <span>
                    资料来源：${escapeHtml(dish.sourceReference)}；记录日期：${escapeHtml(dish.recordDate)}；核验状态：${escapeHtml(dish.verification)}。
                    纠错和补全会先进入待核验区，核验后再更新公开菜单。
                  </span>
                </div>
              </section>
            </div>
          </div>
        </div>

        <section class="related-section" aria-labelledby="related-title">
          <div class="section-heading">
            <div class="section-title-wrap">
              <p class="section-kicker">继续比较</p>
              <h2 class="section-title" id="related-title">你可能也想看</h2>
            </div>
          </div>
          <div class="dish-grid dish-grid--three">
            ${relatedPool.map((item) => dishCardMarkup(item, { from: route.full })).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderActivity(route) {
    const id = route.pathname.split("/")[2];
    const activity = ACTIVITIES.find((item) => item.id === id);
    if (!activity) {
      renderNotFound("没有找到这条活动", "活动可能尚未发布，或链接已经失效。");
      return;
    }
    if (id === "menu-check") {
      renderContributePage(route);
      return;
    }
    const dish = DISH_BY_ID.get(activity.imageDishId);
    app.innerHTML = `
      <div class="page-width">
        <article class="activity-detail">
          <a class="back-link" href="#/">${icon("arrow-left")} 返回首页</a>
          <header class="activity-detail-header">
            <p class="section-kicker">${escapeHtml(activity.kicker)}</p>
            <h1 class="activity-detail-title">${escapeHtml(activity.title)}</h1>
            <div class="activity-detail-meta">
              <span>${icon("pin")} ${escapeHtml(activity.cafeteria)}</span>
              <span>${icon("clock")} ${escapeHtml(activity.date)}</span>
            </div>
          </header>
          <div class="activity-hero-image">
            <img src="${escapeHtml(dish?.image || "")}" alt="${escapeHtml(dish?.name || "菜品")}实拍图" />
          </div>
          <div class="activity-details-grid" data-source="A06-4">
            <div class="activity-fact">
              ${icon("clock")}
              <div><span>活动时间</span><strong>${escapeHtml(activity.time)}</strong></div>
            </div>
            <div class="activity-fact">
              ${icon("pin")}
              <div><span>活动地点</span><strong>${escapeHtml(activity.location)}</strong></div>
            </div>
          </div>
          <div class="activity-body" data-source="A06-5">
            <h2>活动内容</h2>
            ${activity.body.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
            <div class="source-note" style="margin-top: 22px;">
              ${icon("alert")}
              <span>活动安排可能因现场情况调整；供应信息仍以菜品详情和食堂窗口公示为准。</span>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  function getAllPosts() {
    const local = store.posts.map((post) => ({
      ...post,
      kind: post.kind || "review",
      isLocal: true,
    }));
    const sample = DATA.samplePosts.map((post) => ({
      ...post,
      kind: post.kind || "review",
      isLocal: false,
    }));
    return [...local, ...sample];
  }

  function localTimeLabel(timestamp) {
    const diff = Math.max(0, Date.now() - new Date(timestamp).getTime());
    const minutes = Math.floor(diff / 60000);
    if (minutes < 2) return "刚刚";
    if (minutes < 60) return `${minutes} 分钟前`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} 小时前`;
    const days = Math.floor(hours / 24);
    return `${days} 天前`;
  }

  function postCardMarkup(post, dish) {
    const verified = isVerified();
    const displayUser = post.anonymous ? "匿名同学" : post.user;
    const meta = getUserMeta(post);
    const localLabel = post.isLocal ? "刚刚发布" : "校园动态";
    const timeLabel = post.isLocal ? localTimeLabel(post.createdAt) : post.time;
    const isMeal = post.kind === "meal";
    const isFollowing = verified && store.following.includes(post.user);
    const reactions = getPostReactionCounts(post.id);
    const myReactions = verified ? store.myReactions[post.id] || [] : [];
    const comments = getPostComments(post.id);
    const latestComment = comments[comments.length - 1];
    const latestCommentVisual = latestComment ? commentVisual(latestComment) : null;
    const meal = post.mealDetails || {};
    const joined = verified && store.joinedMeals.includes(post.id);
    const joinedCount = Math.max(
      0,
      Number(meal.joinedBase || 0) + (joined ? 1 : 0),
    );
    const remaining = Math.max(0, Number(meal.seats || 0) - joinedCount);
    return `
      <article class="post-card ${isMeal ? "post-card--meal" : ""}" data-post-id="${escapeHtml(post.id)}">
        <div class="post-head">
          ${avatarMarkup(post.anonymous ? "🥢" : meta.avatarEmoji, meta.avatarTone, displayUser)}
          <div class="post-user">
            <strong>
              ${escapeHtml(displayUser)}
              ${post.anonymous ? "" : `<span class="user-title">${escapeHtml(meta.title)}</span>`}
            </strong>
            <span>${escapeHtml(timeLabel)} · ${escapeHtml(localLabel)} · ${escapeHtml(meta.favoriteCafeteria)}常驻</span>
          </div>
          <div class="post-head-actions">
            ${
              post.isLocal || post.anonymous
                ? ""
                : `<button class="follow-button ${isFollowing ? "is-active" : ""}" type="button" data-action="toggle-follow" data-user="${escapeHtml(post.user)}" aria-pressed="${isFollowing}">${isFollowing ? "已关注" : "+ 关注"}</button>`
            }
            <span class="post-rating">${icon("star")} ${Number(post.rating).toFixed(1)}</span>
          </div>
        </div>
        ${
          isMeal
            ? `
              <div class="meal-invite-card">
                <span class="meal-invite-icon">${icon("community")}</span>
                <div class="meal-invite-copy">
                  <span>约饭召集 · ${escapeHtml(meal.cafeteria || dish.cafeteria)}</span>
                  <strong>${escapeHtml(meal.time || "今天用餐时段")}</strong>
                </div>
                <div class="meal-invite-seat">
                  <small>${joined ? "已举手" : remaining > 0 ? `还差 ${remaining} 人` : "已满员"}</small>
                  <span>${joinedCount} / ${meal.seats || joinedCount} 人</span>
                </div>
              </div>
            `
            : ""
        }
        <a class="post-dish" href="${dishHref(dish, "/community")}">
          <img src="${escapeHtml(dish.imageCard)}" alt="" loading="lazy" />
          <span>
            <strong>${escapeHtml(dish.name)}</strong>
            <span>${escapeHtml(dish.cafeteria)} · ${escapeHtml(dish.flavor)}</span>
          </span>
        </a>
        <p class="post-body">${escapeHtml(post.body)}</p>
        <div class="post-tags">
          ${post.tags.map((tagName) => `<a class="tag" href="#/community?tag=${encode(tagName)}">${escapeHtml(tagName)}</a>`).join("")}
        </div>
        <div class="post-action-bar">
          <div class="post-reactions" aria-label="动态回应">
            ${REACTION_TYPES.map((item) => {
              const active = myReactions.includes(item.key);
              return `
                <button
                  class="reaction-button ${active ? "is-active" : ""}"
                  type="button"
                  data-action="toggle-reaction"
                  data-post-id="${escapeHtml(post.id)}"
                  data-reaction="${item.key}"
                  aria-pressed="${active}"
                  aria-label="${item.label}，${reactions[item.key]} 人"
                >
                  <span>${item.emoji}</span><span>${item.label}</span><strong>${reactions[item.key]}</strong>
                </button>
              `;
            }).join("")}
          </div>
          <div class="post-action-end">
            <button class="comment-trigger" type="button" data-action="open-comments" data-post-id="${escapeHtml(post.id)}" aria-label="${isVerified() ? "参与评论" : "只读查看评论"}，共 ${comments.length} 条">
              ${icon("chat")} ${isVerified() ? "评论" : "看评论"} <strong>${comments.length}</strong>
            </button>
            ${
              isMeal
                ? post.isLocal
                  ? `
                    <button class="join-meal-button is-active" type="button" disabled>
                      ${icon("check")} 我发起的
                    </button>
                  `
                  : `
                  <button
                    class="join-meal-button ${joined ? "is-active" : ""}"
                    type="button"
                    data-action="toggle-meal-join"
                    data-post-id="${escapeHtml(post.id)}"
                    aria-pressed="${joined}"
                    ${!joined && remaining <= 0 ? "disabled" : ""}
                  >
                    ${joined ? `${icon("check")} 已举手` : remaining <= 0 ? "已满员" : `${icon("plus")} 举手加入`}
                  </button>
                `
                : ""
            }
          </div>
        </div>
        ${
          latestComment
            ? `
              <div class="post-comment-preview">
                ${avatarMarkup(latestCommentVisual.avatarEmoji, latestCommentVisual.avatarTone, latestComment.user, "avatar--small")}
                <span><strong>${escapeHtml(latestComment.user)}</strong>${escapeHtml(latestComment.body)}</span>
                ${
                  comments.length > 1
                    ? `<button type="button" data-action="open-comments" data-post-id="${escapeHtml(post.id)}">共 ${comments.length} 条</button>`
                    : ""
                }
              </div>
            `
            : ""
        }
      </article>
    `;
  }

  function communityHref({ mode = "", tag = "", dish = "", user = "" } = {}) {
    const params = new URLSearchParams();
    if (mode && mode !== "all") params.set("mode", mode);
    if (tag) params.set("tag", tag);
    if (dish) params.set("dish", dish);
    if (user) params.set("user", user);
    const query = params.toString();
    return `#/community${query ? `?${query}` : ""}`;
  }

  function renderCommunity(route) {
    const verified = isVerified();
    const tag = route.params.get("tag") || "";
    const dishFilter = route.params.get("dish") || "";
    const mode = route.params.get("mode") || "all";
    const userFilter = route.params.get("user") || "";
    const allPosts = getAllPosts();
    let posts = allPosts;
    if (mode === "following") {
      posts = verified
        ? posts.filter(
            (post) =>
              !post.isLocal &&
              !post.anonymous &&
              store.following.includes(post.user),
          )
        : [];
    }
    if (mode === "meal") posts = posts.filter((post) => post.kind === "meal");
    if (userFilter) posts = posts.filter((post) => post.user === userFilter);
    if (tag) posts = posts.filter((post) => post.tags.includes(tag));
    if (dishFilter) posts = posts.filter((post) => post.dishId === dishFilter);
    const tagCounts = Object.fromEntries(
      REVIEW_TAGS.map((item) => [
        item,
        allPosts.filter((post) => post.tags.includes(item)).length,
      ]),
    );
    const followingCount = verified
      ? allPosts.filter(
          (post) => !post.isLocal && store.following.includes(post.user),
        ).length
      : 0;
    const mealCount = allPosts.filter((post) => post.kind === "meal").length;
    const mealMates = Object.entries(COMMUNITY_USERS).filter(([, item]) =>
      ["找饭搭子", "随缘拼桌", "今天想吃辣"].includes(item.mealStatus),
    );
    const postCounts = new Map();
    allPosts.forEach((post) => {
      postCounts.set(post.dishId, (postCounts.get(post.dishId) || 0) + 1);
    });
    const trendingDishes = DISHES.map((dish) => ({
      dish,
      heat:
        (postCounts.get(dish.id) || 0) * 10 +
        Object.values(getPostReactionCounts(
          allPosts.find((post) => post.dishId === dish.id)?.id || "",
        )).reduce((sum, value) => sum + value, 0) +
        (dish.score || 0),
    }))
      .sort((a, b) => b.heat - a.heat)
      .slice(0, 3)
      .map((item) => item.dish);

    const emptyTitle =
      mode === "following"
        ? verified
          ? "关注的人还没有发布动态"
          : "认证后查看你关注的食客"
        : mode === "meal"
          ? "暂时没有进行中的约饭"
          : "这里还没有动态";

    app.innerHTML = `
      <div class="page-width">
        <section class="page-hero">
          <div class="page-heading-row">
            <div>
              <p class="section-kicker">看同学怎么说</p>
              <h1 class="page-title">社区</h1>
              <p class="page-subtitle">写下真实的一口，也找到愿意一起吃饭的人。关注喜欢的食客、回应动态，或者发起一场说走就走的约饭。</p>
            </div>
            <div class="page-actions">
              <button class="button button--secondary" type="button" data-action="open-publish" data-kind="review">
                ${icon("chat")} <span>写食评</span>
              </button>
              <button class="button" type="button" data-action="open-publish" data-kind="meal">
                ${icon("community")} <span>发起约饭</span>
              </button>
            </div>
          </div>
        </section>

        ${
          !verified
            ? `
              <section class="auth-soft-gate" aria-label="社区参与提示">
                <span class="auth-soft-gate-icon">${icon("shield")}</span>
                <div>
                  <strong>逛动态不用登录，参与互动先认个门</strong>
                  <p>评论、回应、关注、约饭和发布动态需要完成 10 位学号校园邮箱认证。</p>
                </div>
                <a class="button" href="#${authRoute(route.full, "参与社区互动")}">${icon("shield")} 去校园认证</a>
              </section>
            `
            : ""
        }

        <div class="community-layout" data-source="A07-3">
          <aside class="community-sidebar">
            <div class="sidebar-card community-me-card">
              ${
                verified
                  ? `
                    ${avatarMarkup(store.profile.avatarEmoji, store.profile.avatarTone, store.profile.nickname, "avatar--medium")}
                    <div>
                      <span class="profile-card-number">今日食刻</span>
                      <h2>${escapeHtml(store.profile.nickname)}</h2>
                      <p>${escapeHtml(store.profile.mealBuddyStatus)} · ${escapeHtml(store.profile.favoriteCafeteria)}常驻</p>
                    </div>
                    <button class="text-button" type="button" data-action="open-profile">更新状态 ${icon("arrow-right")}</button>
                  `
                  : `
                    <span class="avatar avatar--medium avatar--jade" aria-hidden="true">🐣</span>
                    <div>
                      <span class="profile-card-number">游客视角</span>
                      <h2>燕园访客</h2>
                      <p>先随便看看，想参与时再完成校园认证。</p>
                    </div>
                    <a class="text-button" href="#${authRoute(route.full, "参与社区互动")}">认证后加入 ${icon("arrow-right")}</a>
                  `
              }
            </div>

            <div class="sidebar-card community-filter-card">
              <h2>逛动态</h2>
              <div class="community-mode-list">
                <a class="tag-filter ${mode === "all" ? "is-active" : ""}" href="${communityHref({ tag, dish: dishFilter })}">
                  全部动态 <span>${allPosts.length}</span>
                </a>
                <a class="tag-filter ${mode === "following" ? "is-active" : ""}" href="${communityHref({ mode: "following", tag, dish: dishFilter })}">
                  我关注的人 <span>${followingCount}</span>
                </a>
                <a class="tag-filter ${mode === "meal" ? "is-active" : ""}" href="${communityHref({ mode: "meal", tag, dish: dishFilter })}">
                  约饭召集 <span>${mealCount}</span>
                </a>
              </div>
              <div class="sidebar-divider"></div>
              <h2>按评价标签筛选</h2>
              <div class="tag-chip-filter">
                ${REVIEW_TAGS.map(
                  (item) => `
                    <a class="tag-filter ${tag === item ? "is-active" : ""}" href="${communityHref({ mode, tag: tag === item ? "" : item, dish: dishFilter })}">
                      ${escapeHtml(item)} <span>${tagCounts[item]}</span>
                    </a>
                  `,
                ).join("")}
              </div>
            </div>
            <p class="community-notice">
              尊重每一种真实口味，也尊重每一位分享者。浏览公开开放，评论、回应和约饭等互动需先完成校园邮箱认证。
            </p>
          </aside>
          <section class="post-feed" aria-label="动态广场">
            <div class="community-discovery-grid">
              <section class="meal-wall-card">
                <div class="community-section-head">
                  <div>
                    <span class="section-kicker">饭搭子墙</span>
                    <h2>此刻谁在找饭搭子</h2>
                  </div>
                  <a class="text-button" href="${communityHref({ mode: "meal" })}">看约饭 ${icon("arrow-right")}</a>
                </div>
                <div class="meal-mate-list">
                  ${mealMates
                    .slice(0, 4)
                    .map(
                      ([name, item]) => `
                        <a class="meal-mate" href="${communityHref({ user: name })}">
                          ${avatarMarkup(item.avatarEmoji, item.avatarTone, name, "avatar--medium")}
                          <span><strong>${escapeHtml(name)}</strong><small>${escapeHtml(item.title)} · ${escapeHtml(item.mealStatus)}</small></span>
                          <i>${escapeHtml(item.favoriteCafeteria)}</i>
                        </a>
                      `,
                    )
                    .join("")}
                </div>
              </section>
              <section class="hot-rank-card">
                <div class="community-section-head">
                  <div>
                    <span class="section-kicker">本周热榜</span>
                    <h2>大家最近在聊</h2>
                  </div>
                </div>
                <div class="hot-dish-list">
                  ${trendingDishes
                    .map(
                      (dish, index) => `
                        <a class="hot-dish" href="${dishHref(dish, "/community")}">
                          <b>0${index + 1}</b>
                          <img src="${escapeHtml(dish.imageCard)}" alt="" loading="lazy" />
                          <span><strong>${escapeHtml(dish.name)}</strong><small>${escapeHtml(dish.cafeteria)} · ${escapeHtml(dish.flavor)}</small></span>
                          <em>${icon("star")}${dish.score.toFixed(2)}</em>
                        </a>
                      `,
                    )
                    .join("")}
                </div>
              </section>
            </div>
            ${
              dishFilter
                ? `<div class="source-note">${icon("filter")}<span>正在查看与 ${escapeHtml(DISH_BY_ID.get(dishFilter)?.name || "当前菜品")} 有关的动态。<a class="text-button" href="#/community">查看全部</a></span></div>`
                : ""
            }
            ${
              userFilter
                ? `<div class="source-note">${icon("user")}<span>正在查看 <strong>${escapeHtml(userFilter)}</strong> 发布的动态。<a class="text-button" href="#/community">查看全部</a></span></div>`
                : ""
            }
            ${
              posts.length
                ? posts
                    .map((post) => {
                      const dish = DISH_BY_ID.get(post.dishId);
                      return dish ? postCardMarkup(post, dish) : "";
                    })
                    .join("")
                : `
                  <div class="empty-state">
                    <div>
                      <span class="empty-state-icon">${icon("community")}</span>
                      <h2>${emptyTitle}</h2>
                      <p>${!verified && mode === "following" ? "完成校园邮箱认证后，就能关注喜欢的食客并在这里查看他们的最新动态。" : "换一个筛选条件，或者成为第一个分享的人。"}</p>
                      ${
                        !verified && mode === "following"
                          ? `<a class="button" href="#${authRoute(route.full, "查看关注动态")}">${icon("shield")} 去校园认证</a>`
                          : `<button class="button" type="button" data-action="open-publish" data-kind="review">${icon("plus")} 发布动态</button>`
                      }
                    </div>
                  </div>
                `
            }
          </section>
        </div>
      </div>
    `;
  }

  function notificationIcon(type) {
    if (type === "like") return { name: "heart-message", className: "notification-symbol--gold" };
    if (type === "reply") return { name: "reply", className: "notification-symbol--red" };
    if (type === "system") return { name: "bell", className: "" };
    return { name: "chat", className: "" };
  }

  function notificationItemMarkup(notification) {
    const visual = notificationIcon(notification.type);
    return `
      <button
        class="notification-item ${notification.read ? "" : "is-unread"}"
        type="button"
        data-action="open-notification"
        data-notification-id="${escapeHtml(notification.id)}"
      >
        <span class="notification-symbol ${visual.className}">
          ${icon(visual.name)}
        </span>
        <span class="notification-copy">
          <strong><b>${escapeHtml(notification.actor)}</b> ${escapeHtml(notification.action)}</strong>
          <span class="notification-body">${escapeHtml(notification.body)}</span>
        </span>
        <span class="notification-time">${escapeHtml(localTimeLabel(notification.createdAt))}</span>
      </button>
    `;
  }

  function sortedNotifications() {
    return [...store.notifications].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
  }

  function openNotificationsModal() {
    if (!requireVerified("查看消息通知")) return;
    const notifications = sortedNotifications();
    const unread = unreadNotificationCount();
    openModal({
      kicker: "回复与社区互动",
      title: unread ? `${unread} 条新消息` : "消息通知",
      body: `
        <div class="notification-toolbar">
          <span class="form-hint">有人回复、评论或赞了你的内容时，会出现在这里。</span>
          ${
            unread
              ? '<button class="text-button" type="button" data-action="mark-all-notifications-read">全部已读</button>'
              : '<span class="tag tag--jade">已全部阅读</span>'
          }
        </div>
        ${
          notifications.length
            ? `<div class="notification-list">${notifications
                .map(notificationItemMarkup)
                .join("")}</div>`
            : '<div class="notification-empty" style="margin-top: 16px;">暂时没有新消息，继续去社区看看吧。</div>'
        }
      `,
    });
  }

  function markAllNotificationsRead() {
    if (!requireVerified("处理消息通知")) return;
    store.notifications = store.notifications.map((notification) => ({
      ...notification,
      read: true,
    }));
    saveStore();
    closeModal();
    showToast("所有消息已标记为已读");
    renderCurrent(false);
  }

  function openNotification(notificationId) {
    if (!requireVerified("查看消息通知")) return;
    const notification = store.notifications.find((item) => item.id === notificationId);
    if (!notification) return;
    notification.read = true;
    saveStore();
    closeModalIfOpen();
    navigate(notification.route || "/community");
  }

  function clearAuthCooldownTimer() {
    if (state.authCooldownTimer) {
      window.clearInterval(state.authCooldownTimer);
      state.authCooldownTimer = null;
    }
  }

  function updateAuthCountdownUi() {
    const remaining = Math.max(
      0,
      Math.ceil((Number(state.authCooldownUntil || 0) - Date.now()) / 1000),
    );
    document.querySelectorAll("[data-auth-countdown]").forEach((node) => {
      node.textContent = remaining > 0 ? `重新发送（${remaining}s）` : "重新发送验证码";
    });
    document.querySelectorAll('[data-action="auth-resend"]').forEach((button) => {
      button.disabled = remaining > 0;
    });
    if (remaining <= 0) clearAuthCooldownTimer();
  }

  function startAuthCooldown(seconds) {
    clearAuthCooldownTimer();
    state.authCooldownUntil = Date.now() + Math.max(0, Number(seconds) || 0) * 1000;
    updateAuthCountdownUi();
    if (state.authCooldownUntil > Date.now()) {
      state.authCooldownTimer = window.setInterval(updateAuthCountdownUi, 500);
    }
  }

  function setFormMessage(elementId, message = "") {
    const element = document.getElementById(elementId);
    if (!element) return;
    element.textContent = message;
    element.hidden = !message;
  }

  function authStoryMarkup() {
    return `
      <div class="auth-story">
        <a class="back-link auth-back-link" href="#/">${icon("arrow-left")} 继续随便逛逛</a>
        <div class="auth-story-art" aria-hidden="true">
          <span class="auth-postage">北大<br />1898</span>
          <span class="auth-envelope">
            <img src="assets/brand/logo-mascot.png" alt="" width="168" height="168" />
            <i>给燕园食客的一封信</i>
          </span>
          <span class="auth-stamp-round">食<br />味<br />通<br />行</span>
          <span class="auth-paper-star auth-paper-star--one">✦</span>
          <span class="auth-paper-star auth-paper-star--two">✧</span>
          <span class="auth-paper-star auth-paper-star--three">✦</span>
        </div>
        <span class="auth-campus-ribbon">${icon("tower")} 燕园 · 校园食客认证</span>
        <h1>一封来自燕园的<br />食味通行信</h1>
        <p>把真实身份留在信封里，把有趣的昵称带进社区。完成校园邮箱认证后，就可以评论、约饭、收藏和一起补全菜单。</p>
        <ul class="auth-promise-list">
          <li>${icon("check")} 仅识别 10 位数字@stu.pku.edu.cn 邮箱</li>
          <li>${icon("check")} 邮箱不公开展示在食评和动态中</li>
          <li>${icon("check")} 浏览、搜索与摇饭签始终开放</li>
        </ul>
      </div>
    `;
  }

  function renderAuth(route) {
    const verified = isVerified();
    const nextPath = safeNextPath(route.params.get("next") || "/");
    const reason = route.params.get("reason") || state.authPendingAction || "";
    if (verified) {
      app.innerHTML = `
        <div class="page-width auth-page">
          <section class="auth-world auth-world--verified">
            ${authStoryMarkup()}
            <div class="auth-panel auth-panel--success">
              <span class="auth-success-seal">${icon("shield")}</span>
              <p class="auth-panel-kicker">${state.authJustVerified ? "验证成功，欢迎回到燕园食味地图" : "校园邮箱认证状态"}</p>
              <h2>这张食味通行证已经生效</h2>
              <div class="verified-ticket">
                <span><small>已认证校园邮箱</small><strong>${escapeHtml(store.auth.email)}</strong></span>
                <span><small>认证日期</small><strong>${escapeHtml(formatVerifiedDate(store.auth.verifiedAt))}</strong></span>
                <i>${icon("check")} 已验证</i>
              </div>
              <div class="verified-benefits">
                <span>${icon("chat")} 评论与回复</span>
                <span>${icon("community")} 回应、关注与约饭</span>
                <span>${icon("heart")} 收藏与徽章</span>
                <span>${icon("image")} 菜单纠错与补全</span>
              </div>
              <div class="auth-success-actions">
                <a class="button button--roulette" href="#${nextPath}">
                  ${state.authJustVerified ? "继续刚才的事" : "回到燕食乡"} ${icon("arrow-right")}
                </a>
                <a class="button button--secondary" href="#/me">查看我的食味名片</a>
              </div>
              <button class="auth-logout-link" type="button" data-action="logout-auth">切换或退出当前邮箱</button>
              <p class="auth-privacy-note">${icon("info")} 认证状态保留 7 天。退出后，评论、收藏、消息、约饭和菜单共建会立即重新锁定。</p>
            </div>
          </section>
        </div>
      `;
      return;
    }

    const isCodeStep = state.authStep === 2 && AUTH_EMAIL_PATTERN.test(state.authEmail);
    const emailPrefix = state.authEmail.includes("@") ? state.authEmail.split("@")[0] : "";
    const targetReason = reason ? `认证后继续：${escapeHtml(reason)}` : "认证一次，之后 7 天内可直接参与互动";
    app.innerHTML = `
      <div class="page-width auth-page">
        <section class="auth-world">
          ${authStoryMarkup()}
          <div class="auth-panel">
            <div class="auth-progress" aria-label="认证步骤">
              <span class="${!isCodeStep ? "is-active" : "is-done"}"><b>1</b> 填写校园邮箱</span>
              <i aria-hidden="true"></i>
              <span class="${isCodeStep ? "is-active" : ""}"><b>2</b> 输入验证码</span>
            </div>
            ${
              !isCodeStep
                ? `
                  <div class="auth-panel-heading">
                    <p class="auth-panel-kicker">北大校园邮箱登录</p>
                    <h2>先报上你的 10 位学号</h2>
                    <p>${targetReason}</p>
                  </div>
                  <form data-form="auth-email" novalidate>
                    <div class="form-field">
                      <label class="form-label" for="auth-email-prefix">北京大学的校园邮箱</label>
                      <div class="email-prefix-field" id="auth-email-field">
                        <input
                          id="auth-email-prefix"
                          name="prefix"
                          type="text"
                          inputmode="numeric"
                          autocomplete="off"
                          autocapitalize="off"
                          spellcheck="false"
                          maxlength="10"
                          value="${escapeHtml(emailPrefix)}"
                          placeholder="10 位数字学号"
                          aria-describedby="auth-email-help auth-email-error"
                          required
                        />
                        <span translate="no">@stu.pku.edu.cn</span>
                      </div>
                      <p class="form-hint" id="auth-email-help">只接受 10 位数字前缀，例如 2400010001。也可以直接粘贴完整校园邮箱。</p>
                      <p class="form-error" id="auth-email-error" role="alert" hidden></p>
                    </div>
                    <button class="button button--wide auth-primary-button" type="submit" data-auth-submit>
                      ${icon("shield")} 发送 6 位验证码
                    </button>
                  </form>
                  <div class="auth-demo-note">
                    <span>${icon("info")}</span>
                    <p><strong>验证码从这里发出</strong>线上环境会通过已配置的邮件服务发送到校园邮箱；受控演示环境会在下一步明确标出演示验证码。</p>
                  </div>
                `
                : `
                  <div class="auth-panel-heading">
                    <p class="auth-panel-kicker">验证码已生成</p>
                    <h2>查收这封燕园来信</h2>
                    <p>我们为 <strong translate="no">${escapeHtml(state.authEmail)}</strong> 生成了 6 位验证码，有效期 10 分钟。</p>
                  </div>
                  ${
                    state.authDevCode
                      ? `
                        <div class="dev-code-card" role="status">
                          <div>
                            <span>${icon("info")} 本地 / 演示验证码</span>
                            <strong translate="no">${escapeHtml(state.authDevCode)}</strong>
                          </div>
                          <button class="text-button" type="button" data-action="fill-dev-code">填入验证码</button>
                          <p>当前为受控本地或课程演示模式，尚未连接真实 SMTP；验证码只在本页显示，不会发送邮件。</p>
                        </div>
                      `
                      : ""
                  }
                  <form data-form="auth-verify" novalidate>
                    <div class="form-field">
                      <label class="form-label" for="auth-code">6 位邮箱验证码</label>
                      <input
                        class="form-input auth-code-input"
                        id="auth-code"
                        name="code"
                        type="text"
                        inputmode="numeric"
                        autocomplete="one-time-code"
                        spellcheck="false"
                        maxlength="6"
                        placeholder="输入 6 位数字…"
                        aria-describedby="auth-code-error"
                        required
                        autofocus
                      />
                      <p class="form-error" id="auth-code-error" role="alert" hidden></p>
                    </div>
                    <button class="button button--wide auth-primary-button" type="submit" data-auth-submit>
                      ${icon("check")} 验证并登录
                    </button>
                  </form>
                  <div class="auth-code-actions">
                    <button class="text-button" type="button" data-action="auth-edit-email">换一个邮箱</button>
                    <button class="text-button" type="button" data-action="auth-resend" disabled>
                      <span data-auth-countdown>重新发送验证码</span>
                    </button>
                  </div>
                `
            }
            <p class="auth-privacy-note">${icon("shield")} 邮箱只用于核验校园身份和发送验证码，不会展示在公开的食客名片、食评或社区动态中。</p>
          </div>
        </section>
      </div>
    `;
    if (state.authCooldownUntil > Date.now()) {
      updateAuthCountdownUi();
      if (!state.authCooldownTimer) {
        state.authCooldownTimer = window.setInterval(updateAuthCountdownUi, 500);
      }
    }
  }

  async function requestAuthCode(email, { resend = false } = {}) {
    const payload = await requestJson("api/auth/send-code", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    state.authEmail = email;
    state.authDevCode = payload.devCode || "";
    state.authStep = 2;
    startAuthCooldown(payload.cooldown || 60);
    if (!resend) {
      renderAuth(state.currentRoute);
      window.setTimeout(() => document.getElementById("auth-code")?.focus(), 40);
    }
    return payload;
  }

  async function handleAuthEmailSubmit(form) {
    const input = form.querySelector("#auth-email-prefix");
    const button = form.querySelector("[data-auth-submit]");
    const prefix = String(input?.value || "").replace(/\D/g, "").slice(0, 10);
    if (!AUTH_EMAIL_PREFIX_PATTERN.test(prefix)) {
      setFormMessage(
        "auth-email-error",
        "邮箱前缀必须是完整的 10 位数字，例如 2400010001。",
      );
      input?.focus();
      return;
    }
    const email = `${prefix}@stu.pku.edu.cn`;
    setFormMessage("auth-email-error", "");
    if (button) {
      button.disabled = true;
      button.textContent = "验证码生成中…";
    }
    try {
      await requestAuthCode(email);
    } catch (error) {
      setFormMessage("auth-email-error", error.message);
      if (error.payload?.cooldown) startAuthCooldown(error.payload.cooldown);
      if (button) {
        button.disabled = false;
        button.innerHTML = `${icon("shield")} 发送 6 位验证码`;
      }
    }
  }

  async function handleAuthVerifySubmit(form) {
    const input = form.querySelector("#auth-code");
    const button = form.querySelector("[data-auth-submit]");
    const code = String(input?.value || "").replace(/\D/g, "").slice(0, 6);
    if (!/^[0-9]{6}$/.test(code)) {
      setFormMessage("auth-code-error", "请输入完整的 6 位数字验证码。");
      input?.focus();
      return;
    }
    setFormMessage("auth-code-error", "");
    if (button) {
      button.disabled = true;
      button.textContent = "正在确认校园邮箱…";
    }
    try {
      const payload = await requestJson("api/auth/verify-code", {
        method: "POST",
        body: JSON.stringify({ email: state.authEmail, code }),
      });
      const nextAuth = normalizeAuth({
        status: "verified",
        email: payload.user.email,
        verifiedAt: payload.user.verifiedAt,
        expiresAt: Number(payload.expiresAt) || Date.now() + AUTH_SESSION_DURATION,
        source: "email-server",
      });
      if (nextAuth.status !== "verified") {
        throw new Error("认证结果无效，请重新尝试");
      }
      activateVerifiedAccount(nextAuth.email);
      store.auth = nextAuth;
      saveStore();
      clearAuthCooldownTimer();
      state.authStep = 1;
      state.authDevCode = "";
      state.authJustVerified = true;
      const nextPath = safeNextPath(state.currentRoute.params.get("next") || "/");
      renderCurrent(false);
      showToast("校园邮箱认证成功");
      window.YanFX?.burst({ emojis: ["🎉", "💌", "💙", "✨"], count: 24 });
      void refreshContributions();
      state.authRedirectTimer = window.setTimeout(() => {
        state.authRedirectTimer = null;
        state.authJustVerified = false;
        state.authPendingAction = "";
        navigate(nextPath, { replace: true, scroll: true });
      }, 1050);
    } catch (error) {
      setFormMessage("auth-code-error", error.message);
      if (button) {
        button.disabled = false;
        button.innerHTML = `${icon("check")} 验证并登录`;
      }
      input?.select();
    }
  }

  async function handleAuthResend() {
    if (!AUTH_EMAIL_PATTERN.test(state.authEmail)) {
      state.authStep = 1;
      renderAuth(state.currentRoute);
      return;
    }
    if (state.authCooldownUntil > Date.now()) return;
    const button = document.querySelector('[data-action="auth-resend"]');
    if (button) button.disabled = true;
    try {
      await requestAuthCode(state.authEmail, { resend: true });
      setFormMessage("auth-code-error", "");
      renderAuth(state.currentRoute);
      window.setTimeout(() => document.getElementById("auth-code")?.focus(), 30);
      showToast("新的验证码已生成");
    } catch (error) {
      setFormMessage("auth-code-error", error.message);
      if (error.payload?.cooldown) startAuthCooldown(error.payload.cooldown);
      else updateAuthCountdownUi();
    }
  }

  async function handleLogoutAuth() {
    try {
      await requestJson("api/auth/logout", {
        method: "POST",
        body: "{}",
      });
    } catch {
      // Local sign-out still takes effect while offline.
    }
    const previousEmail = store.auth.email;
    if (state.authRedirectTimer) {
      window.clearTimeout(state.authRedirectTimer);
      state.authRedirectTimer = null;
    }
    if (store.activeAccountEmail) {
      store.accounts[store.activeAccountEmail] = capturePrivateAccountState();
    }
    store.auth = unverifiedAuth();
    saveStore();
    clearAuthCooldownTimer();
    state.authStep = 1;
    state.authEmail = "";
    state.authDevCode = "";
    state.authJustVerified = false;
    closeModalIfOpen();
    navigate("/", { replace: true });
    showToast(`${previousEmail ? maskEmail(previousEmail) : "当前账号"} 已退出认证`);
  }

  function contributionCountForCafeteria(slug) {
    return store.contributions.filter(
      (item) => item.kind === "add" && item.cafeteriaSlug === slug,
    ).length;
  }

  function contributionStatusLabel(item) {
    if (!item.synced) return "待联网同步";
    if (item.status === "approved") return "已收录";
    if (item.status === "rejected") return "需重新核对";
    return "待核验";
  }

  function contributionRecordMarkup(item) {
    const isAdd = item.kind === "add";
    const title = isAdd ? item.name : item.dishName;
    const image = item.imageUrl || item.imageDataUrl || "";
    const summary = isAdd
      ? `${item.cafeteriaName} · ${item.floor} · ${item.window} · ¥${item.price}`
      : `${item.cafeteriaName} · ${item.correctionType} → ${item.proposedValue}`;
    const detail = isAdd ? item.summary || item.ingredients || "等待核验菜品详情" : item.detail;
    return `
      <article class="contribution-record" data-contribution-id="${escapeHtml(item.id)}">
        <div class="contribution-record-thumb ${image ? "" : "is-empty"}">
          ${
            image
              ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(title)}共建图片" width="160" height="120" loading="lazy" />`
              : `<span>${icon(isAdd ? "bowl" : "alert")}</span>`
          }
        </div>
        <div class="contribution-record-copy">
          <div class="contribution-record-topline">
            <span class="contribution-kind-tag">${isAdd ? "补全菜单" : "信息纠错"}</span>
            <span class="contribution-status ${item.synced ? "is-synced" : "is-local"}">
              ${escapeHtml(contributionStatusLabel(item))}
            </span>
          </div>
          <h3>${escapeHtml(title || "未命名菜品")}</h3>
          <p>${escapeHtml(summary)}</p>
          <small>${escapeHtml(detail || "")} · ${escapeHtml(localTimeLabel(item.createdAt))}</small>
        </div>
        ${
          !item.synced
            ? `<button class="button button--secondary button--compact" type="button" data-action="sync-contribution" data-contribution-id="${escapeHtml(item.id)}">重新同步</button>`
            : ""
        }
      </article>
    `;
  }

  function renderContributePage(route) {
    const verified = isVerified();
    const contributions = [...store.contributions].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
    const addCount = contributions.filter((item) => item.kind === "add").length;
    const correctionCount = contributions.filter(
      (item) => item.kind === "correction",
    ).length;
    const pendingCafeterias = CAFETERIAS.filter((item) => item.pending);
    const nextPath = route.full || "/contribute";
    app.innerHTML = `
      <div class="page-width contribute-page">
        <section class="contribute-hero">
          <div class="contribute-hero-copy">
            <a class="back-link" href="#/">${icon("arrow-left")} 回首页</a>
            <span class="contribute-kicker">${icon("bowl")} 燕食乡 · 菜单共建局</span>
            <h1>你多补一道菜，<br />下一位同学就少猜一次。</h1>
            <p>菜单会换窗口、会涨价，也会突然多出一道宝藏菜。把现场看到的实拍、价格和供应时段交给我们，每条内容都会经过核验后再写入公开菜单。</p>
            <div class="contribute-hero-actions">
              <button class="button button--roulette" type="button" data-action="open-contribution" data-kind="add">
                ${icon("plus")} 补全一道新菜
              </button>
              <button class="button button--secondary" type="button" data-action="open-contribution" data-kind="correction">
                ${icon("alert")} 纠错已有菜品
              </button>
            </div>
            ${
              !verified
                ? `<p class="contribute-guest-note">${icon("shield")} 现在可以先看共建规则；提交或上传图片时会自动跳转到校园邮箱认证。</p>`
                : `<p class="contribute-guest-note is-verified">${icon("check")} 已使用 ${escapeHtml(maskEmail(store.auth.email))} 登录，可以提交共建内容。</p>`
            }
          </div>
          <div class="contribute-hero-visual" aria-hidden="true">
            <span class="contribute-visual-card contribute-visual-card--back">
              <i></i><i></i><i></i>
              <b>勺园 · 今日窗口</b>
            </span>
            <span class="contribute-visual-card contribute-visual-card--front">
              <img src="assets/brand/logo-mascot.png" alt="" width="148" height="148" />
              <strong>燕鸟收件箱</strong>
              <small>实拍 + 菜名 + 价格 + 窗口</small>
              <em>一起把菜单填完整</em>
            </span>
            <span class="contribute-tape"></span>
          </div>
        </section>

        <section class="contribute-route-grid" aria-label="两种菜单共建方式">
          <article class="contribute-route-card contribute-route-card--add">
            <span class="contribute-route-number">01</span>
            <div class="contribute-route-icon">${icon("image")}</div>
            <h2>补全菜单</h2>
            <p>公开菜单里还没有这道菜？上传一张清晰实拍，补上食堂、楼层窗口、价格、口味和供应时段。</p>
            <ul>
              <li>${icon("check")} 特别适合勺园、松林等待补录食堂</li>
              <li>${icon("check")} 支持 JPG、PNG、WebP 实拍上传</li>
              <li>${icon("check")} 提交后进入待核验区，不会直接覆盖正式菜单</li>
            </ul>
            <button class="button" type="button" data-action="open-contribution" data-kind="add">
              ${icon("plus")} 开始补全菜品
            </button>
          </article>
          <article class="contribute-route-card contribute-route-card--fix">
            <span class="contribute-route-number">02</span>
            <div class="contribute-route-icon">${icon("alert")}</div>
            <h2>纠错更新</h2>
            <p>在食堂看到价格、楼层、窗口或供应时段变了？也可以补充一张更清楚的现场图片。</p>
            <ul>
              <li>${icon("check")} 从 56 道已收录菜品中选择纠错对象</li>
              <li>${icon("check")} 清楚写出“原来是什么、现在是什么”</li>
              <li>${icon("check")} 图片和说明只用于核验与共建记录</li>
            </ul>
            <button class="button button--secondary" type="button" data-action="open-contribution" data-kind="correction">
              ${icon("alert")} 提交一项纠错
            </button>
          </article>
        </section>

        <section class="pending-build-section" aria-labelledby="pending-build-title">
          <div class="cute-section-heading">
            <div>
              <span class="section-kicker">最需要你的两家</span>
              <h2 id="pending-build-title">把空白食堂补成第一张菜单</h2>
              <p>现有资料还没有覆盖这两家的具体菜品，任何一条现场信息都特别有用。</p>
            </div>
            <span class="pending-build-count">当前 ${DATA.meta.dishCount} 道已收录</span>
          </div>
          <div class="pending-build-grid">
            ${pendingCafeterias
              .map(
                (cafeteria, index) => `
                  <article class="pending-build-card">
                    <span class="pending-build-emoji" aria-hidden="true">${escapeHtml(cafeteria.emoji)}</span>
                    <div>
                      <span>待补录食堂 · 0${index + 1}</span>
                      <h3>${escapeHtml(cafeteria.name)}</h3>
                      <p>${escapeHtml(cafeteria.descriptor)}</p>
                    </div>
                    <button class="button button--secondary button--compact" type="button" data-action="open-contribution" data-kind="add" data-cafeteria-slug="${escapeHtml(cafeteria.slug)}">
                      ${icon("plus")} 我来补一道
                    </button>
                  </article>
                `,
              )
              .join("")}
          </div>
        </section>

        <section class="contribution-records-section" aria-labelledby="contribution-records-title">
          <div class="cute-section-heading">
            <div>
              <span class="section-kicker">我的共建足迹</span>
              <h2 id="contribution-records-title">最近提交</h2>
              <p>${verified ? `已提交 ${addCount} 道补全、${correctionCount} 条纠错，全部等待核验。` : "完成校园邮箱认证后，可以在这里追踪每条菜单共建记录。"}</p>
            </div>
            ${verified ? `<span class="pending-build-count">待核验 ${contributions.length} 条</span>` : ""}
          </div>
          ${
            !verified
              ? `
                <div class="contribute-auth-lock">
                  <span>${icon("shield")}</span>
                  <div>
                    <h3>登录后保留你的每一次贡献</h3>
                    <p>补全和纠错需要校园邮箱认证，用来减少无效修改，也让提交者能收到核验结果。</p>
                  </div>
                  <a class="button" href="#${authRoute(nextPath, "参与菜单共建")}">${icon("shield")} 去校园认证</a>
                </div>
              `
              : contributions.length
                ? `<div class="contribution-records">${contributions.map(contributionRecordMarkup).join("")}</div>`
                : `
                  <div class="empty-state contribute-empty">
                    <div>
                      <span class="empty-state-icon">${icon("image")}</span>
                      <h3>还没有共建记录</h3>
                      <p>下一次在食堂看到新菜或价格变化，记得顺手记给燕食乡。</p>
                      <button class="button" type="button" data-action="open-contribution" data-kind="add">${icon("plus")} 补全第一道菜</button>
                    </div>
                  </div>
                `
          }
        </section>
      </div>
    `;
  }

  function contributionUploadMarkup() {
    return `
      <div class="form-field">
        <span class="form-label">菜品实拍（可选，建议上传）</span>
        <label class="contribution-upload" for="contribution-image">
          <input
            class="contribution-upload-input"
            id="contribution-image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-describedby="contribution-image-help contribution-image-error"
          />
          <span class="contribution-upload-icon">${icon("image")}</span>
          <span>
            <strong>拍照或选择一张菜品图片</strong>
            <small id="contribution-image-help">支持 JPG、PNG、WebP，原图不超过 8 MB；上传前会自动压缩，避免占用过多空间。</small>
          </span>
        </label>
        <div class="contribution-image-preview" id="contribution-image-preview" hidden></div>
        <p class="form-error" id="contribution-image-error" role="alert" hidden></p>
      </div>
    `;
  }

  function correctionDishHintMarkup(dish) {
    if (!dish) {
      return "选择菜品后，这里会显示当前收录的食堂、窗口、价格和供应时段，方便你对照填写。";
    }
    return `当前收录：${dish.cafeteria} · ${dish.floor} · ${dish.window} · ${dish.priceDisplay} · ${dish.flavor} · ${dish.mealPeriods.join(" / ")}`;
  }

  function openContributionModal(kind = "add", options = {}) {
    if (!requireVerified("参与菜单共建")) return;
    const isAdd = kind !== "correction";
    const selectedDish = options.dishId ? DISH_BY_ID.get(options.dishId) : null;
    const selectedSlug = options.cafeteriaSlug || selectedDish?.cafeteriaSlug || "";
    state.pendingContributionImage = "";
    state.contributionImageProcessing = false;
    const flavors = uniqueValues(DISHES, "flavor");
    const defaultPeriods = ["午餐", "晚餐"];
    openModal({
      kicker: "燕食乡菜单共建局",
      title: isAdd ? "补全一道新菜" : "纠正一条菜单信息",
      className: "modal--contribution",
      body: `
        <div class="publish-kind-switch contribution-kind-switch" role="group" aria-label="菜单共建类型">
          <button class="${isAdd ? "is-active" : ""}" type="button" data-action="open-contribution" data-kind="add" aria-pressed="${isAdd}">
            ${icon("plus")} 补全菜单
          </button>
          <button class="${!isAdd ? "is-active" : ""}" type="button" data-action="open-contribution" data-kind="correction" aria-pressed="${!isAdd}">
            ${icon("alert")} 纠错更新
          </button>
        </div>
        <form data-form="contribution">
          <input type="hidden" name="contributionKind" value="${isAdd ? "add" : "correction"}" />
          ${
            isAdd
              ? `
                <div class="form-grid-two">
                  <div class="form-field">
                    <label class="form-label" for="contribution-cafeteria">所属食堂</label>
                    <select class="form-select" id="contribution-cafeteria" name="cafeteriaSlug" required>
                      <option value="">选择食堂</option>
                      ${CAFETERIAS.map(
                        (item) =>
                          `<option value="${escapeHtml(item.slug)}" ${selectedSlug === item.slug ? "selected" : ""}>${escapeHtml(item.emoji || "")} ${escapeHtml(item.name)}${item.pending ? "（待补录）" : ""}</option>`,
                      ).join("")}
                    </select>
                  </div>
                  <div class="form-field">
                    <label class="form-label" for="contribution-name">菜品名称</label>
                    <input class="form-input" id="contribution-name" name="name" type="text" maxlength="36" autocomplete="off" placeholder="例如：酸汤肥牛米线…" required />
                  </div>
                </div>
                <div class="form-grid-three">
                  <div class="form-field">
                    <label class="form-label" for="contribution-price">售价（元）</label>
                    <input class="form-input" id="contribution-price" name="price" type="number" inputmode="decimal" min="0.5" max="200" step="0.5" placeholder="例如：16…" required />
                  </div>
                  <div class="form-field">
                    <label class="form-label" for="contribution-floor">楼层</label>
                    <input class="form-input" id="contribution-floor" name="floor" type="text" maxlength="24" autocomplete="off" placeholder="例如：一层…" required />
                  </div>
                  <div class="form-field">
                    <label class="form-label" for="contribution-window">窗口</label>
                    <input class="form-input" id="contribution-window" name="window" type="text" maxlength="40" autocomplete="off" placeholder="例如：米粉窗口…" required />
                  </div>
                </div>
                <div class="form-grid-two">
                  <div class="form-field">
                    <label class="form-label" for="contribution-flavor">主要口味</label>
                    <select class="form-select" id="contribution-flavor" name="flavor" required>
                      <option value="">选择口味</option>
                      ${flavors.map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`).join("")}
                    </select>
                  </div>
                  <div class="form-field">
                    <span class="form-label">供应时段（可多选）</span>
                    <div class="checkbox-grid">
                      ${["早餐", "午餐", "晚餐", "夜宵"].map(
                        (period) => `
                          <label class="check-chip">
                            <input type="checkbox" name="mealPeriods" value="${period}" ${defaultPeriods.includes(period) ? "checked" : ""} />
                            <span>${period}</span>
                          </label>
                        `,
                      ).join("")}
                    </div>
                  </div>
                </div>
                <div class="form-field">
                  <label class="form-label" for="contribution-ingredients">主要食材（可选）</label>
                  <input class="form-input" id="contribution-ingredients" name="ingredients" type="text" maxlength="100" autocomplete="off" placeholder="例如：肥牛、米线、酸汤…" />
                </div>
                <div class="form-field">
                  <label class="form-label" for="contribution-summary">补充说明</label>
                  <textarea class="form-textarea form-textarea--short" id="contribution-summary" name="summary" maxlength="240" placeholder="分量、辣度、是否含香菜，或菜单上看到的准确名称…"></textarea>
                </div>
              `
              : `
                <div class="form-field">
                  <label class="form-label" for="contribution-dish">要纠正哪道菜？</label>
                  <select class="form-select" id="contribution-dish" name="dishId" required>
                    <option value="">选择已有菜品</option>
                    ${DISHES.map(
                      (dish) =>
                        `<option value="${dish.id}" ${selectedDish?.id === dish.id ? "selected" : ""}>${escapeHtml(dish.name)} · ${escapeHtml(dish.cafeteria)}</option>`,
                    ).join("")}
                  </select>
                  <p class="contribution-current-hint" id="correction-dish-hint">${escapeHtml(correctionDishHintMarkup(selectedDish))}</p>
                </div>
                <div class="form-grid-two">
                  <div class="form-field">
                    <label class="form-label" for="contribution-correction-type">需要修改哪一项？</label>
                    <select class="form-select" id="contribution-correction-type" name="correctionType" required>
                      <option value="售价有误">售价有误</option>
                      <option value="位置或窗口有误">位置或窗口有误</option>
                      <option value="供应时段有误">供应时段有误</option>
                      <option value="名称或口味有误">名称或口味有误</option>
                      <option value="图片需要替换">图片需要替换</option>
                      <option value="其他信息">其他信息</option>
                    </select>
                  </div>
                  <div class="form-field">
                    <label class="form-label" for="contribution-proposed-value">现场看到的正确信息</label>
                    <input class="form-input" id="contribution-proposed-value" name="proposedValue" type="text" maxlength="100" autocomplete="off" placeholder="例如：现售 ¥18…" required />
                  </div>
                </div>
                <div class="form-field">
                  <label class="form-label" for="contribution-detail">具体说明</label>
                  <textarea class="form-textarea form-textarea--short" id="contribution-detail" name="detail" maxlength="500" placeholder="请写下看到变化的时间、窗口位置或现场标牌内容，方便核验…" required></textarea>
                </div>
              `
          }
          ${contributionUploadMarkup()}
          <div class="form-field">
            <label class="checkbox-row contribution-consent">
              <input type="checkbox" name="consent" required />
              <span>我确认内容来自现场菜单或本人实拍，同意在核验后用于更新燕食乡公开菜单。</span>
            </label>
          </div>
          <p class="form-error" id="contribution-form-error" role="alert" hidden></p>
          <div class="modal-footer" style="padding-inline: 0; padding-bottom: 0;">
            <button class="button button--secondary" type="button" data-action="close-modal">先不提交</button>
            <button class="button" type="submit" data-contribution-submit>
              ${icon("check")} ${isAdd ? "提交补全内容" : "提交纠错内容"}
            </button>
          </div>
        </form>
      `,
    });
  }

  async function compressContributionImage(file) {
    if (!file) return "";
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("仅支持 JPG、PNG 或 WebP 图片。");
    }
    if (file.size > 8 * 1024 * 1024) {
      throw new Error("原图超过 8 MB，请压缩后再选择或换一张图片。");
    }
    const sourceUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("图片读取失败，请重新选择。"));
      reader.readAsDataURL(file);
    });
    const image = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("这张图片无法识别，请更换一张。"));
      element.src = sourceUrl;
    });
    const maxEdge = 1280;
    const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("当前浏览器无法处理图片，请换一个浏览器。");
    context.fillStyle = "#fffdf8";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    let quality = 0.84;
    let dataUrl = canvas.toDataURL("image/jpeg", quality);
    while (dataUrl.length * 0.75 > 1_900_000 && quality > 0.45) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }
    if (dataUrl.length * 0.75 > 2_150_000) {
      throw new Error("压缩后的图片仍超过 2 MB，请裁切后再上传。");
    }
    return dataUrl;
  }

  async function handleContributionImageInput(input) {
    const file = input.files?.[0];
    const preview = document.getElementById("contribution-image-preview");
    const submit = document.querySelector("[data-contribution-submit]");
    setFormMessage("contribution-image-error", "");
    if (!file) {
      state.pendingContributionImage = "";
      if (preview) {
        preview.hidden = true;
        preview.innerHTML = "";
      }
      return;
    }
    state.contributionImageProcessing = true;
    if (submit) {
      submit.disabled = true;
      submit.textContent = "正在整理图片…";
    }
    if (preview) {
      preview.hidden = false;
      preview.innerHTML = '<div class="contribution-image-loading">正在压缩并生成预览…</div>';
    }
    try {
      const dataUrl = await compressContributionImage(file);
      state.pendingContributionImage = dataUrl;
      if (preview) {
        const bytes = Math.round((dataUrl.length - dataUrl.indexOf(",") - 1) * 0.75);
        preview.innerHTML = `
          <img src="${dataUrl}" alt="已选择的菜品图片预览" width="240" height="160" />
          <div>
            <strong>图片已准备好</strong>
            <span>${escapeHtml(file.name || "菜品实拍")} · 已压缩至 ${(bytes / 1024 / 1024).toFixed(2)} MB</span>
          </div>
          <button class="text-button" type="button" data-action="remove-contribution-image">移除图片</button>
        `;
      }
    } catch (error) {
      state.pendingContributionImage = "";
      input.value = "";
      setFormMessage("contribution-image-error", error.message);
      if (preview) {
        preview.hidden = true;
        preview.innerHTML = "";
      }
    } finally {
      state.contributionImageProcessing = false;
      const liveSubmit = document.querySelector("[data-contribution-submit]");
      if (liveSubmit) {
        liveSubmit.disabled = false;
        const isAdd = liveSubmit.closest("form")?.querySelector('[name="contributionKind"]')?.value === "add";
        liveSubmit.innerHTML = `${icon("check")} ${isAdd ? "提交补全内容" : "提交纠错内容"}`;
      }
    }
  }

  function clearContributionImage() {
    state.pendingContributionImage = "";
    const input = document.getElementById("contribution-image");
    const preview = document.getElementById("contribution-image-preview");
    if (input) input.value = "";
    if (preview) {
      preview.hidden = true;
      preview.innerHTML = "";
    }
    setFormMessage("contribution-image-error", "");
  }

  async function syncContribution(record) {
    const payload = await requestJson("api/contributions", {
      method: "POST",
      body: JSON.stringify({
        ...record,
        imageDataUrl: record.imageDataUrl || "",
      }),
    });
    const index = store.contributions.findIndex((item) => item.id === record.id);
    const confirmed = {
      ...record,
      ...payload.item,
      imageDataUrl: payload.item.imageUrl ? "" : record.imageDataUrl || "",
      synced: true,
    };
    if (index >= 0) store.contributions[index] = confirmed;
    else store.contributions.unshift(confirmed);
    saveStore();
    return payload.item;
  }

  async function handleContributionSubmit(form) {
    if (!requireVerified("提交菜单共建")) return;
    if (state.contributionImageProcessing) {
      setFormMessage("contribution-form-error", "图片仍在处理中，请稍等片刻再提交。");
      return;
    }
    if (!form.reportValidity()) return;
    const values = formValues(form);
    const kind = values.get("contributionKind") === "correction" ? "correction" : "add";
    const button = form.querySelector("[data-contribution-submit]");
    setFormMessage("contribution-form-error", "");
    let payload;
    if (kind === "add") {
      const cafeteriaSlug = String(values.get("cafeteriaSlug") || "");
      const cafeteria = CAFETERIA_BY_SLUG.get(cafeteriaSlug);
      const mealPeriods = values.getAll("mealPeriods").map(String);
      if (!cafeteria || !mealPeriods.length) {
        setFormMessage(
          "contribution-form-error",
          !cafeteria ? "请选择所属食堂。" : "请至少选择一个供应时段。",
        );
        return;
      }
      payload = {
        kind,
        cafeteriaSlug,
        cafeteriaName: cafeteria.name,
        name: String(values.get("name") || "").trim(),
        price: String(values.get("price") || "").trim(),
        floor: String(values.get("floor") || "").trim(),
        window: String(values.get("window") || "").trim(),
        flavor: String(values.get("flavor") || "").trim(),
        mealPeriods: mealPeriods.join(" / "),
        ingredients: String(values.get("ingredients") || "").trim(),
        summary: String(values.get("summary") || "").trim(),
      };
    } else {
      const dish = DISH_BY_ID.get(String(values.get("dishId") || ""));
      if (!dish) {
        setFormMessage("contribution-form-error", "请选择要纠正的菜品。");
        return;
      }
      payload = {
        kind,
        dishId: dish.id,
        dishName: dish.name,
        cafeteriaName: dish.cafeteria,
        correctionType: String(values.get("correctionType") || "").trim(),
        proposedValue: String(values.get("proposedValue") || "").trim(),
        detail: String(values.get("detail") || "").trim(),
      };
    }

    const localRecord = {
      ...payload,
      id: `L${Date.now()}`,
      status: "pending",
      createdAt: new Date().toISOString(),
      imageDataUrl: state.pendingContributionImage || "",
      imageUrl: "",
      synced: false,
    };
    if (button) {
      button.disabled = true;
      button.textContent = "正在提交共建内容…";
    }
    let synced = false;
    try {
      await syncContribution(localRecord);
      synced = true;
    } catch (error) {
      if (error.status === 401) {
        store.contributions.unshift(localRecord);
        saveStore();
        store.auth = unverifiedAuth();
        saveStore();
        closeModal();
        showToast("认证状态已失效，已先为你保存本机草稿");
        navigate(authRoute("/contribute", "继续提交菜单共建"));
        return;
      }
      store.contributions.unshift(localRecord);
      saveStore();
    }
    if (synced) {
      // syncContribution writes the server-confirmed record into the store.
    }
    state.pendingContributionImage = "";
    closeModal();
    renderCurrent(false);
    showToast(
      synced
        ? kind === "add"
          ? "新菜已提交，等待菜单核验"
          : "纠错已提交，感谢你帮助核对菜单"
        : "网络暂时不可用，共建内容已保存在本机待同步",
    );
    window.YanFX?.burst({
      emojis: ["📷", "🍚", "✨", "💙"],
      count: 22,
    });
    if (synced) {
      window.YanFX?.say("共建内容已收好，核验后会让菜单更准确！");
    }
  }

  async function refreshContributions() {
    if (!isVerified() || state.contributionsRefreshing || window.location.protocol === "file:") {
      return;
    }
    state.contributionsRefreshing = true;
    try {
      const payload = await requestJson("api/contributions", {
        method: "GET",
        headers: {},
      });
      const localUnsynced = store.contributions.filter((item) => !item.synced);
      const remoteItems = Array.isArray(payload.items) ? payload.items : [];
      const seen = new Set(remoteItems.map((item) => item.id));
      store.contributions = [
        ...remoteItems,
        ...localUnsynced.filter((item) => !seen.has(item.id)),
      ];
      saveStore();
      const root = state.currentRoute.pathname.split("/").filter(Boolean)[0];
      if (root === "contribute" || root === "menu" || root === "activity") {
        renderCurrent(false);
      }
    } catch {
      // Offline or unavailable backend keeps the local contribution list usable.
    } finally {
      state.contributionsRefreshing = false;
    }
  }

  function favoriteRowMarkup(dish) {
    return `
      <article class="favorite-row">
        <a href="${dishHref(dish, "/me")}">
          <img src="${escapeHtml(dish.imageCard)}" alt="${escapeHtml(dish.name)}实拍图" loading="lazy" />
        </a>
        <div class="favorite-info">
          <a href="${dishHref(dish, "/me")}"><strong>${escapeHtml(dish.name)}</strong></a>
          <span>${escapeHtml(dish.cafeteria)} · ${escapeHtml(dish.floor)} · ${escapeHtml(dish.window)}</span>
          <div class="price">${escapeHtml(dish.priceDisplay)} · ${escapeHtml(dish.flavor)}</div>
        </div>
        <button class="text-button" type="button" data-action="toggle-favorite" data-dish-id="${dish.id}">
          取消收藏
        </button>
      </article>
    `;
  }

  function renderProfile() {
    if (!isVerified()) {
      app.innerHTML = `
        <div class="page-width guest-profile-page">
          <section class="page-hero">
            <p class="section-kicker">个人中心</p>
            <h1 class="page-title">我的</h1>
            <p class="page-subtitle">浏览不用登录；想要收藏、发言、约饭和补充菜单，再用北大邮箱认个门。</p>
          </section>
          <section class="guest-profile-card" aria-labelledby="guest-profile-title">
            <div class="guest-passport" aria-hidden="true">
              <span class="guest-passport-tape"></span>
              <img src="assets/brand/logo-mascot.png" alt="" width="190" height="190" />
              <strong>燕园访客</strong>
              <span>访客通行笺 · GUEST</span>
            </div>
            <div class="guest-profile-copy">
              <span class="guest-profile-kicker">${icon("shield")} 北大校园邮箱认证</span>
              <h2 id="guest-profile-title">认证一次，解锁你的燕园食味身份</h2>
              <p>认证只接受 <strong>10 位数字@stu.pku.edu.cn</strong> 校园邮箱，并通过一次性验证码确认。邮箱只用于身份核验，不会公开在你的食评和社区动态中。</p>
              <div class="guest-benefit-grid">
                <span><b>🍚</b>收藏菜品与查看消息</span>
                <span><b>💬</b>评论、回应与关注食客</span>
                <span><b>🤝</b>发起或举手加入约饭</span>
                <span><b>📷</b>纠错并上传菜单补全</span>
              </div>
              <div class="guest-profile-actions">
                <a class="button button--roulette" href="#${authRoute("/me", "解锁个人食味名片")}">${icon("shield")} 去校园邮箱认证</a>
                <a class="button button--secondary" href="#/">先随便逛逛</a>
              </div>
              <p class="form-hint">认证状态在当前设备保留 7 天；退出后社交功能会立即重新锁定。</p>
            </div>
          </section>
          <section class="guest-public-points" aria-label="游客可使用的功能">
            <h2>未认证也可以</h2>
            <div>
              <span>${icon("search")} 搜索和筛选全部菜品</span>
              <span>${icon("dice")} 摇饭签决定今天吃什么</span>
              <span>${icon("community")} 浏览社区动态与公开评论</span>
            </div>
          </section>
        </div>
      `;
      return;
    }
    const favorites = store.favorites.map((id) => DISH_BY_ID.get(id)).filter(Boolean);
    const nickname = store.profile.nickname || "燕园食客";
    const notifications = Boolean(store.preferences.notifications);
    const myReviews = [...store.reviews].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
    const badges = computeBadges();
    const earnedCount = badges.filter((badge) => badge.earned).length;
    const level = 1 + Math.floor(earnedCount / 2);
    const levelProgress = ((earnedCount % 2) / 2) * 100;
    const tasteTags = store.profile.tasteTags || [];
    const completion = profileCompletion();
    const followedPeople = store.following.map((name) => ({
      name,
      meta:
        COMMUNITY_USERS[name] ||
        {
          avatarEmoji: "🍽️",
          avatarTone: "red",
          title: "燕园食客",
          mealStatus: "专注干饭",
          favoriteCafeteria: "燕园食堂",
        },
    }));

    app.innerHTML = `
      <div class="page-width">
        <section class="page-hero">
          <div class="page-heading-row">
            <div>
              <p class="section-kicker">个人中心</p>
              <h1 class="page-title">我的</h1>
              <p class="page-subtitle">经营一张有味道的燕园食客名片，管理收藏、评价、饭搭子和消息。</p>
            </div>
            <div class="page-actions">
              <button class="button button--secondary" type="button" data-action="open-profile">
                ${icon("user")} <span>编辑食味名片</span>
              </button>
            </div>
          </div>
        </section>

        <div class="profile-grid">
          <aside class="profile-card profile-passport">
            <div class="passport-ribbon">
              <span>燕园食客</span>
              <strong>NO. 0816</strong>
            </div>
            <div class="profile-avatar-wrap">
              ${avatarMarkup(store.profile.avatarEmoji, store.profile.avatarTone, nickname, "profile-avatar profile-avatar--emoji")}
              <span class="profile-online-dot" title="今日在线"></span>
            </div>
            <h2>${escapeHtml(nickname)}</h2>
            <span class="profile-status" title="${escapeHtml(maskEmail(store.auth.email))}">${icon("shield")} 校园邮箱已认证</span>
            <span class="profile-title-chip">${escapeHtml(profileTitle())}</span>
            <p class="profile-bio">${escapeHtml(store.profile.bio || "还没有写下个人简介。")}</p>
            <div class="profile-taste-tags">
              ${tasteTags.length ? tasteTags.map((tagName) => `<span class="tag tag--red">${escapeHtml(tagName)}</span>`).join("") : '<span class="tag">还没有口味标签</span>'}
            </div>
            <div class="profile-facts">
              <span>${icon("pin")} 常驻 <strong>${escapeHtml(store.profile.favoriteCafeteria || "未设置")}</strong></span>
              <span>${icon("community")} 今日状态 <strong>${escapeHtml(store.profile.mealBuddyStatus || "随缘拼桌")}</strong></span>
            </div>
            <div class="profile-level">
              <div>
                <span>燕园食味等级</span>
                <strong>Lv.${level}</strong>
              </div>
              <div class="level-track"><span style="width: ${levelProgress}%"></span></div>
              <small>再解锁 ${earnedCount % 2 === 0 ? 2 : 1} 枚徽章升级</small>
            </div>
            <div class="profile-stats">
              <div class="profile-stat"><strong>${favorites.length}</strong><span>收藏</span></div>
              <div class="profile-stat"><strong>${store.reviews.length}</strong><span>评价</span></div>
              <div class="profile-stat"><strong>${store.posts.length}</strong><span>动态</span></div>
              <div class="profile-stat"><strong>${store.following.length}</strong><span>关注</span></div>
            </div>
            <p class="profile-disclaimer">
              名片完整度 <strong>${completion}%</strong>。认证邮箱 ${escapeHtml(maskEmail(store.auth.email))} 于 ${escapeHtml(formatVerifiedDate(store.auth.verifiedAt))} 完成验证，仅本人可见。
            </p>
          </aside>

          <div class="profile-main">
            <section class="content-panel" id="notifications-panel">
              <div class="content-panel-head">
                <h2>消息通知</h2>
                <button class="text-button" type="button" data-action="open-notifications">
                  ${unreadNotificationCount() ? `<span class="unread-count">${unreadNotificationCount()} 条未读</span>` : ""}
                  查看全部 ${icon("arrow-right")}
                </button>
              </div>
              <div class="notification-preview">
                ${sortedNotifications()
                  .slice(0, 3)
                  .map(notificationItemMarkup)
                  .join("")}
              </div>
            </section>

            <section class="content-panel" id="badges-panel">
              <div class="content-panel-head">
                <div>
                  <h2>食味徽章</h2>
                  <p class="form-hint" style="margin-top: 5px;">把收藏、评价、约饭和口味偏好变成看得见的食客身份。</p>
                </div>
                <span class="unread-count">已解锁 ${earnedCount} / ${badges.length}</span>
              </div>
              <div class="badge-grid">
                ${badges
                  .map(
                    (badge) => `
                      <article class="achievement-card ${badge.earned ? "is-earned" : "is-locked"}">
                        <span class="achievement-icon">${badge.emoji}</span>
                        <div>
                          <strong>${escapeHtml(badge.name)}</strong>
                          <p>${escapeHtml(badge.description)}</p>
                        </div>
                        <span class="achievement-progress">${badge.earned ? "已解锁" : badge.progress}</span>
                      </article>
                    `,
                  )
                  .join("")}
              </div>
            </section>

            <section class="content-panel" data-source="A08-3" id="favorites-panel">
              <div class="content-panel-head">
                <h2>收藏库</h2>
                <span class="settings-value">已收藏 ${favorites.length} 道</span>
              </div>
              ${
                favorites.length
                  ? `<div class="favorite-list">${favorites.map(favoriteRowMarkup).join("")}</div>`
                  : `
                    <div class="empty-state" style="min-height: 260px; margin-top: 18px;">
                      <div>
                        <span class="empty-state-icon">${icon("heart")}</span>
                        <h2>收藏库还是空的</h2>
                        <p>遇到想下次再吃的菜，点一下菜品卡上的红心即可。</p>
                        <a class="button" href="#/">回首页找菜 ${icon("arrow-right")}</a>
                      </div>
                    </div>
                  `
              }
            </section>

            <section class="content-panel" id="meal-buddies-panel">
              <div class="content-panel-head">
                <div>
                  <h2>我的饭搭子</h2>
                  <p class="form-hint" style="margin-top: 5px;">你关注的食客，以及他们此刻的用餐状态。</p>
                </div>
                <a class="text-button" href="#/community?mode=following">逛关注动态 ${icon("arrow-right")}</a>
              </div>
              ${
                followedPeople.length
                  ? `
                    <div class="following-list">
                      ${followedPeople
                        .map(
                          ({ name, meta }) => `
                            <article class="following-row">
                              ${avatarMarkup(meta.avatarEmoji, meta.avatarTone, name, "avatar--medium")}
                              <div>
                                <strong>${escapeHtml(name)}</strong>
                                <span>${escapeHtml(meta.title)} · ${escapeHtml(meta.favoriteCafeteria)}常驻</span>
                              </div>
                              <span class="meal-status-pill">${escapeHtml(meta.mealStatus)}</span>
                              <a class="text-button" href="${communityHref({ user: name })}">看动态</a>
                            </article>
                          `,
                        )
                        .join("")}
                    </div>
                  `
                  : '<div class="review-empty" style="margin-top: 18px;">还没有关注食客，去社区遇见和你口味相近的人吧。</div>'
              }
            </section>

            <section class="content-panel">
              <div class="content-panel-head">
                <h2>我的评价</h2>
                <button class="text-button" type="button" data-action="open-search">去找一道菜 ${icon("arrow-right")}</button>
              </div>
              ${
                myReviews.length
                  ? `<div class="favorite-list">${myReviews
                      .slice(0, 8)
                      .map((review) => {
                        const dish = DISH_BY_ID.get(review.dishId);
                        return dish
                          ? `
                            <article class="favorite-row" style="grid-template-columns: 1fr auto;">
                              <div class="favorite-info">
                                <strong>${escapeHtml(dish.name)} · ${Number(review.rating).toFixed(1)} 星</strong>
                                <span>${escapeHtml(review.tags.join("、") || "未选择标签")}</span>
                                <span>${escapeHtml(localTimeLabel(review.createdAt))}</span>
                              </div>
                              <a class="text-button" href="${dishHref(dish, "/me")}">查看菜品</a>
                            </article>
                          `
                          : "";
                      })
                      .join("")}</div>`
                  : '<div class="review-empty" style="margin-top: 18px;">还没有评价。进入任意菜品详情，点“评价菜品”即可记录这次用餐。</div>'
              }
            </section>

            <section class="content-panel" id="my-contributions-panel">
              <div class="content-panel-head">
                <div>
                  <h2>我的菜单共建</h2>
                  <p class="form-hint" style="margin-top: 5px;">看看你最近补齐或纠正过的菜单信息。</p>
                </div>
                <a class="text-button" href="#/contribute">去共建局 ${icon("arrow-right")}</a>
              </div>
              ${
                store.contributions.length
                  ? `<div class="contribution-records contribution-records--compact">${[...store.contributions]
                      .slice(0, 3)
                      .map(contributionRecordMarkup)
                      .join("")}</div>`
                  : '<div class="review-empty" style="margin-top: 18px;">还没有共建记录。看到新菜或菜单变化时，去菜单共建局补上一笔。</div>'
              }
            </section>

            <section class="content-panel">
              <div class="content-panel-head">
                <h2>设置中心</h2>
              </div>
              <div class="settings-list">
                <div class="settings-row">
                  <span class="settings-label">${icon("shield")} 身份认证</span>
                  <button class="text-button" type="button" data-action="open-info" data-topic="identity">
                    已认证 · ${escapeHtml(maskEmail(store.auth.email))} ${icon("arrow-right")}
                  </button>
                </div>
                <div class="settings-row">
                  <span class="settings-label">${icon("user")} 切换账号</span>
                  <button class="text-button" type="button" data-action="logout-auth">退出当前认证 ${icon("arrow-right")}</button>
                </div>
                <div class="settings-row">
                  <span class="settings-label">${icon("bell")} 回复提醒</span>
                  <button
                    class="switch"
                    type="button"
                    role="switch"
                    aria-checked="${notifications}"
                    aria-label="消息通知${notifications ? "已开启" : "已关闭"}"
                    data-action="toggle-notifications"
                  ></button>
                </div>
                <div class="settings-row">
                  <span class="settings-label">${icon("chat")} 意见反馈</span>
                  <button class="text-button" type="button" data-action="open-feedback">
                    告诉我们 ${icon("arrow-right")}
                  </button>
                </div>
                <div class="settings-row">
                  <span class="settings-label">${icon("info")} 关于燕食乡</span>
                  <button class="text-button" type="button" data-action="open-info" data-topic="about">
                    查看说明 ${icon("arrow-right")}
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  function renderNotFound(title = "页面没有找到", description = "链接可能已经失效，回到首页继续找菜吧。") {
    app.innerHTML = `
      <div class="page-width not-found">
        <div>
          <div class="not-found-code">404</div>
          <h1>${escapeHtml(title)}</h1>
          <p>${escapeHtml(description)}</p>
          <a class="button" href="#/">回到首页 ${icon("arrow-right")}</a>
        </div>
      </div>
    `;
  }

  function renderCurrent(scroll = true) {
    const route = parseRoute();
    state.currentRoute = route;
    const segments = route.pathname.split("/").filter(Boolean);
    const root = segments[0] || "home";
    if (state.authRedirectTimer && root !== "auth") {
      window.clearTimeout(state.authRedirectTimer);
      state.authRedirectTimer = null;
    }
    document.body.classList.toggle("home-mode", root === "home");
    document.body.classList.remove("is-locked");
    modalRoot.innerHTML = "";

    try {
      if (root === "home") {
        renderHomeCute();
        document.title = "燕食乡｜今天去哪吃";
      } else if (root === "menu") {
        renderDishList(route, "menu");
        const cafeteria = CAFETERIA_BY_SLUG.get(segments[1]);
        document.title = cafeteria ? `${cafeteria.name}｜燕食乡` : "食堂没有找到｜燕食乡";
      } else if (root === "recommendations") {
        renderDishList(route, "recommendations");
        document.title = "今日推荐｜燕食乡";
      } else if (root === "search") {
        renderDishList(route, "search");
        document.title = route.params.get("q")
          ? `搜索“${route.params.get("q")}”｜燕食乡`
          : "搜索菜品｜燕食乡";
      } else if (root === "dish") {
        const dish = DISH_BY_ID.get(segments[1]);
        renderDishDetail(route);
        document.title = dish ? `${dish.name}｜燕食乡` : "菜品没有找到｜燕食乡";
      } else if (root === "activity") {
        const activity = ACTIVITIES.find((item) => item.id === segments[1]);
        renderActivity(route);
        document.title = activity
          ? activity.id === "menu-check"
            ? "菜单共建｜燕食乡"
            : `${activity.title}｜燕食乡`
          : "活动没有找到｜燕食乡";
      } else if (root === "community") {
        renderCommunity(route);
        document.title = "社区｜燕食乡";
      } else if (root === "auth") {
        renderAuth(route);
        document.title = "校园邮箱认证｜燕食乡";
      } else if (root === "contribute") {
        renderContributePage(route);
        document.title = "菜单共建｜燕食乡";
      } else if (root === "me") {
        renderProfile();
        document.title = "我的｜燕食乡";
      } else {
        renderNotFound();
        document.title = "页面没有找到｜燕食乡";
      }
    } catch (error) {
      console.error(error);
      renderNotFound("页面加载遇到问题", "请刷新页面重试，或回到首页继续浏览。");
    }

    header.innerHTML = headerMarkup(route);
    footer.innerHTML = footerMarkup();
    mobileNav.innerHTML = mobileNavMarkup(route);
    header.classList.toggle("is-scrolled", window.scrollY > 6);

    if (scroll) {
      window.scrollTo({ top: 0, behavior: "auto" });
      app.focus({ preventScroll: true });
      app.classList.remove("route-enter");
      void app.offsetWidth;
      app.classList.add("route-enter");
    }
    window.YanFX?.afterRender({ route: root, animate: scroll });
  }

  function showToast(message) {
    window.clearTimeout(state.toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    state.toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  function toggleFavorite(id) {
    if (!requireVerified("收藏菜品")) return false;
    const dish = DISH_BY_ID.get(id);
    if (!dish) return false;
    const index = store.favorites.indexOf(id);
    const added = index < 0;
    if (index >= 0) {
      store.favorites.splice(index, 1);
      showToast(`已取消收藏「${dish.name}」`);
    } else {
      store.favorites.unshift(id);
      showToast(`已收藏「${dish.name}」`);
    }
    saveStore();
    renderCurrent(false);
    return added;
  }

  function openModal({ kicker = "", title, body, footer = "", className = "" }) {
    state.lastFocused = document.activeElement;
    modalRoot.innerHTML = `
      <div class="modal-layer" data-modal-layer>
        <section class="modal ${className}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-head">
            <div>
              ${kicker ? `<p class="modal-kicker">${escapeHtml(kicker)}</p>` : ""}
              <h2 class="modal-title" id="modal-title">${escapeHtml(title)}</h2>
            </div>
            <button class="icon-button" type="button" data-action="close-modal" aria-label="关闭弹窗">
              ${icon("close")}
            </button>
          </div>
          <div class="modal-body">${body}</div>
          ${footer ? `<div class="modal-footer">${footer}</div>` : ""}
        </section>
      </div>
    `;
    document.body.classList.add("is-locked");
    window.setTimeout(() => {
      const focusTarget =
        modalRoot.querySelector("[autofocus]") ||
        modalRoot.querySelector("input, textarea, select, button");
      focusTarget?.focus();
    }, 30);
  }

  function closeModal() {
    modalRoot.innerHTML = "";
    document.body.classList.remove("is-locked");
    if (state.lastFocused instanceof HTMLElement) state.lastFocused.focus();
  }

  function openSearchModal(initial = "") {
    openModal({
      kicker: "搜索所有食堂",
      title: "想吃什么？",
      className: "modal--search",
      body: `
        ${searchFormMarkup({ compact: true, value: initial })}
        ${quickSearchesMarkup()}
        <p class="form-hint" style="margin-top: 14px;">支持菜名、拼音、食材、食堂简称、口味和窗口名称。</p>
      `,
    });
  }

  function rouletteFilteredDishes() {
    const cafeteria = document.getElementById("roulette-cafeteria")?.value || "";
    const flavor = document.getElementById("roulette-flavor")?.value || "";
    const budget = Number(document.getElementById("roulette-budget")?.value || 0);
    return DISHES.filter((dish) => {
      if (cafeteria && dish.cafeteria !== cafeteria) return false;
      if (flavor && dish.flavor !== flavor) return false;
      if (budget && dish.priceValue > budget) return false;
      return true;
    });
  }

  function rouletteReelItemMarkup(dish) {
    return `
      <div class="roulette-reel-item">
        <img src="${escapeHtml(dish.imageCard)}" alt="" />
        <strong>${escapeHtml(dish.name)}</strong>
        <span>${escapeHtml(dish.cafeteriaShort)} · ${escapeHtml(dish.priceDisplay)}</span>
      </div>
    `;
  }

  function fillRouletteTrack(pool = rouletteFilteredDishes()) {
    const track = document.getElementById("roulette-track");
    if (!track) return;
    track.style.transition = "none";
    track.style.transform = "translate3d(0, 0, 0)";
    if (!pool.length) {
      track.innerHTML =
        '<div class="roulette-empty">条件太严格了，放宽一个选项再试试。</div>';
      return;
    }
    track.innerHTML = Array.from(
      { length: 18 },
      () => pool[Math.floor(Math.random() * pool.length)],
    )
      .map(rouletteReelItemMarkup)
      .join("");
  }

  function openRouletteModal() {
    state.rouletteSpinning = false;
    state.rouletteResult = null;
    const flavorOptions = uniqueValues(DISHES, "flavor");
    openModal({
      kicker: "选择困难终结者",
      title: "摇一摇，今天吃什么",
      className: "modal--roulette",
      body: `
        <div class="roulette-intro">
          <span class="roulette-bird-sticker">${icon("sparkles")} 燕鸟饭签</span>
          <p>先圈定食堂、口味和预算，再把今天这一顿交给一点好运气。</p>
        </div>
        <div class="roulette-controls">
          <label>
            <span>食堂</span>
            <select id="roulette-cafeteria" data-roulette-control>
              <option value="">全部食堂</option>
              ${CAFETERIAS.filter((item) => !item.pending)
                .map(
                  (item) =>
                    `<option value="${escapeHtml(item.name)}">${escapeHtml(item.emoji || "")} ${escapeHtml(item.name)}</option>`,
                )
                .join("")}
            </select>
          </label>
          <label>
            <span>口味</span>
            <select id="roulette-flavor" data-roulette-control>
              <option value="">不限口味</option>
              ${flavorOptions
                .map(
                  (flavor) =>
                    `<option value="${escapeHtml(flavor)}">${escapeHtml(flavor)}</option>`,
                )
                .join("")}
            </select>
          </label>
          <label>
            <span>预算</span>
            <select id="roulette-budget" data-roulette-control>
              <option value="">不限</option>
              <option value="10">¥10 以内</option>
              <option value="15">¥15 以内</option>
              <option value="18">¥18 以内</option>
              <option value="25">¥25 以内</option>
            </select>
          </label>
        </div>
        <div class="roulette-stage" id="roulette-stage">
          <span class="roulette-marker" aria-hidden="true"></span>
          <div class="roulette-window" role="img" aria-label="随机菜品饭签轨道">
            <div class="roulette-track" id="roulette-track"></div>
          </div>
          <div class="roulette-stage-glow" aria-hidden="true"></div>
        </div>
        <div class="roulette-result" id="roulette-result" aria-live="polite"></div>
        <div class="roulette-actions">
          <button class="button button--roulette" id="roulette-spin-button" type="button" data-action="spin-roulette">
            ${icon("dice")} 翻滚饭签
          </button>
          <span class="form-hint">每次从当前条件里随机选出一道，不满意可以继续摇。</span>
        </div>
      `,
    });
    window.setTimeout(() => fillRouletteTrack(), 40);
  }

  function spinRoulette() {
    if (state.rouletteSpinning) return;
    const pool = rouletteFilteredDishes();
    if (!pool.length) {
      showToast("这个组合太严格了，放宽一个条件再摇");
      return;
    }
    const track = document.getElementById("roulette-track");
    const stage = document.getElementById("roulette-stage");
    const resultEl = document.getElementById("roulette-result");
    const button = document.getElementById("roulette-spin-button");
    if (!track || !stage || !resultEl || !button) return;

    const result = pool[Math.floor(Math.random() * pool.length)];
    state.rouletteSpinning = true;
    state.rouletteResult = result;
    stage.classList.remove("is-revealed");
    stage.classList.add("is-spinning");
    resultEl.classList.remove("is-visible");
    resultEl.innerHTML = "";
    button.disabled = true;
    button.innerHTML = `${icon("sparkles")} 饭签翻滚中…`;

    const reel = Array.from({ length: 18 }, (_, index) =>
      index === 17 ? result : pool[Math.floor(Math.random() * pool.length)],
    );
    track.style.transition = "none";
    track.style.transform = "translate3d(0, 0, 0)";
    track.innerHTML = reel.map(rouletteReelItemMarkup).join("");
    void track.offsetWidth;

    const itemWidth = 156;
    const step = 168;
    const windowWidth = track.parentElement.clientWidth;
    const stopOffset = 17 * step - Math.max(0, (windowWidth - itemWidth) / 2);
    window.requestAnimationFrame(() => {
      track.style.transition = "transform 1.85s cubic-bezier(.12,.72,.12,1)";
      track.style.transform = `translate3d(${-stopOffset}px, 0, 0)`;
    });

    window.setTimeout(() => {
      const liveButton = document.getElementById("roulette-spin-button");
      const liveStage = document.getElementById("roulette-stage");
      const liveResult = document.getElementById("roulette-result");
      if (!liveButton || !liveStage || !liveResult) return;
      state.rouletteSpinning = false;
      liveStage.classList.remove("is-spinning");
      liveStage.classList.add("is-revealed");
      liveButton.disabled = false;
      liveButton.innerHTML = `${icon("dice")} 再摇一次`;
      liveResult.innerHTML = `
        <a class="roulette-result-card" href="${dishHref(result, "/")}">
          <img src="${escapeHtml(result.imageCard)}" alt="${escapeHtml(result.name)}实拍图" />
          <span>
            <small>燕鸟替你选中了</small>
            <strong>${escapeHtml(result.name)}</strong>
            <em>${escapeHtml(result.cafeteria)} · ${escapeHtml(result.floor)} · ${escapeHtml(result.priceDisplay)}</em>
            <i>${escapeHtml(result.flavor)} · 综合评分 ${result.score.toFixed(2)}</i>
          </span>
          <b>就吃这个 ${icon("arrow-right")}</b>
        </a>
      `;
      liveResult.classList.add("is-visible");
      const rect = liveStage.getBoundingClientRect();
      window.YanFX?.burst({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        emojis: ["✨", "🎉", "🍜", "🥟", "🍚"],
        count: 24,
      });
      window.YanFX?.say(`燕鸟选中了「${result.name}」！`);
    }, 1920);
  }

  function openMoreFilters() {
    const route = state.currentRoute;
    const meal = route.params.get("meal") || "";
    const maxPrice = route.params.get("maxPrice") || "";
    const currentFlavor = route.params.get("flavor") || "";
    const flavorOptions = uniqueValues(DISHES, "flavor");
    openModal({
      kicker: "缩小范围",
      title: "更多筛选",
      body: `
        <form data-form="more-filters">
          <div class="form-field">
            <label class="form-label" for="filter-flavor">口味</label>
            <select class="form-select" id="filter-flavor" name="flavor">
              <option value="">不限口味</option>
              ${flavorOptions
                .map(
                  (flavor) =>
                    `<option value="${escapeHtml(flavor)}" ${currentFlavor === flavor ? "selected" : ""}>${escapeHtml(flavor)}</option>`,
                )
                .join("")}
            </select>
          </div>
          <div class="form-field">
            <span class="form-label">供应时段</span>
            <div class="checkbox-grid">
              ${DATA.mealPeriods
                .map(
                  (item) => `
                    <label class="check-chip">
                      <input type="radio" name="meal" value="${escapeHtml(item)}" ${meal === item ? "checked" : ""} />
                      <span>${escapeHtml(item)}</span>
                    </label>
                  `,
                )
                .join("")}
              <label class="check-chip">
                <input type="radio" name="meal" value="" ${!meal ? "checked" : ""} />
                <span>全部时段</span>
              </label>
            </div>
          </div>
          <div class="form-field">
            <label class="form-label" for="max-price">最高售价</label>
            <select class="form-select" id="max-price" name="maxPrice">
              <option value="" ${!maxPrice ? "selected" : ""}>不限</option>
              <option value="10" ${maxPrice === "10" ? "selected" : ""}>¥10 及以下</option>
              <option value="15" ${maxPrice === "15" ? "selected" : ""}>¥15 及以下</option>
              <option value="18" ${maxPrice === "18" ? "selected" : ""}>¥18 及以下</option>
              <option value="25" ${maxPrice === "25" ? "selected" : ""}>¥25 及以下</option>
            </select>
          </div>
          <p class="form-hint" style="margin-top: 12px;">多规格菜品按最低标价比较，实际加料或大份价格以详情原文为准。</p>
          <div class="modal-footer" style="padding-inline: 0; padding-bottom: 0;">
            <button class="button button--secondary" type="button" data-action="clear-filters">清除全部</button>
            <button class="button" type="submit">${icon("check")} 应用筛选</button>
          </div>
        </form>
      `,
    });
  }

  function starSelectorMarkup(value = 4) {
    return `
      <div class="form-field">
        <span class="form-label">星级评分</span>
        <div class="star-selector" data-star-selector data-value="${value}" role="group" aria-label="选择星级">
          ${[1, 2, 3, 4, 5]
            .map(
              (number) => `
                <button
                  class="star-choice ${number <= value ? "is-active" : ""}"
                  type="button"
                  data-action="set-star"
                  data-value="${number}"
                  aria-label="${number} 星"
                  aria-pressed="${number === value}"
                >${icon("star")}</button>
              `,
            )
            .join("")}
        </div>
        <input type="hidden" name="rating" value="${value}" />
      </div>
    `;
  }

  function reviewTagsMarkup(selected = []) {
    return `
      <div class="form-field">
        <span class="form-label">评价标签（可多选）</span>
        <div class="checkbox-grid">
          ${REVIEW_TAGS.map(
            (item) => `
              <label class="check-chip">
                <input type="checkbox" name="tags" value="${escapeHtml(item)}" ${selected.includes(item) ? "checked" : ""} />
                <span>${escapeHtml(item)}</span>
              </label>
            `,
          ).join("")}
        </div>
      </div>
    `;
  }

  function commentVisual(comment) {
    if (comment.avatarEmoji) {
      return {
        avatarEmoji: comment.avatarEmoji,
        avatarTone: normalizedTone(comment.avatarTone),
      };
    }
    const meta = getUserMeta({ user: comment.user });
    return { avatarEmoji: meta.avatarEmoji, avatarTone: meta.avatarTone };
  }

  function commentItemMarkup(comment) {
    const visual = commentVisual(comment);
    return `
      <article class="comment-item">
        ${avatarMarkup(visual.avatarEmoji, visual.avatarTone, comment.user, "avatar--medium")}
        <div class="comment-copy">
          <div>
            <strong>${escapeHtml(comment.user)}</strong>
            <span>${escapeHtml(comment.time || "刚刚")}</span>
            ${isVerified() ? `<button type="button" data-action="reply-comment" data-user="${escapeHtml(comment.user)}">回复</button>` : ""}
          </div>
          <p>${escapeHtml(comment.body)}</p>
        </div>
      </article>
    `;
  }

  function openCommentsModal(postId, replyTo = "") {
    const post = getAllPosts().find((item) => item.id === postId);
    const dish = post ? DISH_BY_ID.get(post.dishId) : null;
    if (!post || !dish) return;
    const comments = getPostComments(postId);
    const verified = isVerified();
    const returnPath = state.currentRoute.full || "/community";
    openModal({
      kicker: `${dish.name} · ${dish.cafeteria}`,
      title: `评论 · ${comments.length}`,
      className: "modal--comments",
      body: `
        <div class="comment-dish-brief">
          <img src="${escapeHtml(dish.imageCard)}" alt="" />
          <span><strong>${escapeHtml(post.anonymous ? "匿名同学" : post.user)}</strong>${escapeHtml(post.body)}</span>
        </div>
        <div class="comment-list">
          ${
            comments.length
              ? comments.map(commentItemMarkup).join("")
              : '<div class="notification-empty">还没有评论，来留下第一句回应吧。</div>'
          }
        </div>
        ${
          verified
            ? `
              <form class="comment-form" data-form="comment" data-post-id="${escapeHtml(postId)}">
                <input type="hidden" name="replyTo" value="${escapeHtml(replyTo)}" />
                <div class="form-field">
                  <label class="form-label" for="comment-text">${replyTo ? `回复 @${escapeHtml(replyTo)}` : "写下你的回应"}</label>
                  <textarea class="form-textarea form-textarea--short" id="comment-text" name="text" maxlength="180" required placeholder="${replyTo ? `回复 @${escapeHtml(replyTo)}：` : "友善一点，说点真正有用的。"}" autofocus></textarea>
                </div>
                <div class="modal-footer" style="padding-inline: 0; padding-bottom: 0;">
                  <button class="button button--secondary" type="button" data-action="close-modal">关闭</button>
                  <button class="button" type="submit">${icon("chat")} 发布评论</button>
                </div>
              </form>
            `
            : `
              <div class="locked-composer">
                <span class="locked-composer-icon">${icon("shield")}</span>
                <div>
                  <strong>评论区可以随便看</strong>
                  <p>完成校园邮箱认证后，就可以回复和发布评论。</p>
                </div>
                <a class="button" href="#${authRoute(returnPath, replyTo ? "回复评论" : "发表评论")}">${icon("shield")} 去认证</a>
              </div>
            `
        }
      `,
    });
  }

  function openReviewModal(dishId) {
    if (!requireVerified("评价菜品")) return;
    const dish = DISH_BY_ID.get(dishId);
    if (!dish) return;
    openModal({
      kicker: `${dish.cafeteria} · ${dish.name}`,
      title: "花 15 秒评价这道菜",
      body: `
        <form data-form="review" data-dish-id="${dish.id}">
          ${starSelectorMarkup(4)}
          ${reviewTagsMarkup()}
          <div class="form-field">
            <label class="form-label" for="review-text">补充一句（可选）</label>
            <textarea class="form-textarea" id="review-text" name="text" maxlength="280" placeholder="例如：分量足，红汤偏咸，适合午餐。"></textarea>
            <p class="form-hint">填写文字后会同步发布到社区动态；不填则只记录星级和标签。</p>
          </div>
          <div class="form-field">
            <label class="checkbox-row">
              <input type="checkbox" name="anonymous" ${store.profile.anonymous ? "checked" : ""} />
              以匿名身份展示
            </label>
          </div>
          <div class="modal-footer" style="padding-inline: 0; padding-bottom: 0;">
            <button class="button button--secondary" type="button" data-action="close-modal">稍后再说</button>
            <button class="button" type="submit">${icon("check")} 发布评价</button>
          </div>
        </form>
      `,
    });
  }

  function openPublishModal(kind = "review") {
    if (!requireVerified("发布社区动态")) return;
    const isMeal = kind === "meal";
    openModal({
      kicker: "分享这一刻",
      title: isMeal ? "发起一场约饭" : "发布用餐动态",
      className: "modal--publisher",
      body: `
        <form data-form="publish">
          <div class="publish-kind-switch" role="group" aria-label="动态类型">
            <button class="${isMeal ? "" : "is-active"}" type="button" data-action="set-publish-kind" data-kind="review" aria-pressed="${!isMeal}">
              ${icon("chat")} 写食评
            </button>
            <button class="${isMeal ? "is-active" : ""}" type="button" data-action="set-publish-kind" data-kind="meal" aria-pressed="${isMeal}">
              ${icon("community")} 约饭召集
            </button>
            <input type="hidden" name="postKind" value="${isMeal ? "meal" : "review"}" />
          </div>
          <div class="form-field">
            <label class="form-label" for="publish-dish">评价对象</label>
            <select class="form-select" id="publish-dish" name="dishId" required>
              <option value="">选择一道菜</option>
              ${DISHES.map(
                (dish) => `<option value="${dish.id}">${escapeHtml(dish.name)} · ${escapeHtml(dish.cafeteria)}</option>`,
              ).join("")}
            </select>
          </div>
          <div class="meal-fields ${isMeal ? "" : "is-hidden"}">
            <div class="form-grid-two">
              <div class="form-field">
                <label class="form-label" for="publish-meal-time">约饭时间</label>
                <select class="form-select" id="publish-meal-time" name="mealTime">
                  <option value="今天 11:40">今天午餐 · 11:40</option>
                  <option value="今天 17:40" selected>今天晚餐 · 17:40</option>
                  <option value="明天 11:40">明天午餐 · 11:40</option>
                  <option value="明天 17:40">明天晚餐 · 17:40</option>
                </select>
              </div>
              <div class="form-field">
                <label class="form-label" for="publish-meal-seats">总人数（含自己）</label>
                <select class="form-select" id="publish-meal-seats" name="mealSeats">
                  <option value="2">2 人</option>
                  <option value="3" selected>3 人</option>
                  <option value="4">4 人</option>
                  <option value="5">5 人</option>
                </select>
              </div>
            </div>
            <p class="form-hint">集合地点会显示为所选菜品对应的食堂与窗口。</p>
          </div>
          ${starSelectorMarkup(4)}
          ${reviewTagsMarkup()}
          <div class="form-field">
            <label class="form-label" for="publish-text">${isMeal ? "想怎么约？" : "这次吃得怎么样？"}</label>
            <textarea class="form-textarea" id="publish-text" name="text" maxlength="280" required placeholder="${isMeal ? "写下想吃的理由、集合方式和想遇见什么样的饭搭子。" : "写下口味、分量、性价比或排队体验。"}"></textarea>
          </div>
          <div class="form-field">
            <label class="checkbox-row">
              <input type="checkbox" name="anonymous" ${store.profile.anonymous ? "checked" : ""} />
              匿名发布
            </label>
          </div>
          <p class="form-hint">发布后可在消息中心查看回复；选择匿名时不会展示头像与昵称。</p>
          <div class="modal-footer" style="padding-inline: 0; padding-bottom: 0;">
            <button class="button button--secondary" type="button" data-action="close-modal">取消</button>
            <button class="button" type="submit">${icon("plus")} 发布动态</button>
          </div>
        </form>
      `,
    });
  }

  function openProfileModal() {
    if (!requireVerified("编辑食客名片")) return;
    const profile = store.profile;
    openModal({
      kicker: "燕园食客名片",
      title: "编辑你的食味身份",
      className: "modal--profile-editor",
      body: `
        <form data-form="profile">
          <div class="profile-editor-section">
            <span class="form-label">选择你的饭搭子头像</span>
            <div class="emoji-choice-grid" role="radiogroup" aria-label="头像表情">
              ${AVATAR_EMOJIS.map(
                (emoji) => `
                  <label class="emoji-choice">
                    <input type="radio" name="avatarEmoji" value="${emoji}" ${profile.avatarEmoji === emoji ? "checked" : ""} />
                    <span>${emoji}</span>
                  </label>
                `,
              ).join("")}
            </div>
          </div>
          <div class="profile-editor-section">
            <span class="form-label">名片底色</span>
            <div class="tone-choice-grid" role="radiogroup" aria-label="头像底色">
              ${AVATAR_TONES.map(
                (tone) => `
                  <label class="tone-choice">
                    <input type="radio" name="avatarTone" value="${tone.id}" ${normalizedTone(profile.avatarTone) === tone.id ? "checked" : ""} />
                    <span class="tone-swatch avatar--${tone.id}"></span>
                    <em>${tone.label}</em>
                  </label>
                `,
              ).join("")}
            </div>
          </div>
          <div class="form-field">
            <label class="form-label" for="nickname">昵称</label>
            <input class="form-input" id="nickname" name="nickname" maxlength="18" value="${escapeHtml(profile.nickname)}" required />
          </div>
          <div class="form-field">
            <label class="form-label" for="profile-bio">一句食味签名</label>
            <textarea class="form-textarea form-textarea--short" id="profile-bio" name="bio" maxlength="60" placeholder="比如：可以不吃辣，但不能不喝汤。">${escapeHtml(profile.bio || "")}</textarea>
            <p class="form-hint">最多 60 字，会展示在你的食客名片与社区身份旁。</p>
          </div>
          <div class="profile-editor-section">
            <span class="form-label">我的口味标签（最多选 5 个）</span>
            <div class="checkbox-grid">
              ${TASTE_TAGS.map(
                (tagName) => `
                  <label class="check-chip">
                    <input type="checkbox" name="tasteTags" value="${escapeHtml(tagName)}" ${profile.tasteTags.includes(tagName) ? "checked" : ""} />
                    <span>${escapeHtml(tagName)}</span>
                  </label>
                `,
              ).join("")}
            </div>
          </div>
          <div class="form-grid-two">
            <div class="form-field">
              <label class="form-label" for="profile-cafeteria">常驻食堂</label>
              <select class="form-select" id="profile-cafeteria" name="favoriteCafeteria">
                ${CAFETERIAS.map(
                  (item) =>
                    `<option value="${escapeHtml(item.name)}" ${profile.favoriteCafeteria === item.name ? "selected" : ""}>${escapeHtml(item.name)}</option>`,
                ).join("")}
              </select>
            </div>
            <div class="form-field">
              <label class="form-label" for="profile-meal-status">今日饭搭子状态</label>
              <select class="form-select" id="profile-meal-status" name="mealBuddyStatus">
                ${MEAL_STATUSES.map(
                  (status) =>
                    `<option value="${escapeHtml(status)}" ${profile.mealBuddyStatus === status ? "selected" : ""}>${escapeHtml(status)}</option>`,
                ).join("")}
              </select>
            </div>
          </div>
          <div class="form-field">
            <label class="checkbox-row">
              <input type="checkbox" name="anonymous" ${profile.anonymous ? "checked" : ""} />
              默认匿名展示
            </label>
          </div>
          <div class="modal-footer" style="padding-inline: 0; padding-bottom: 0;">
            <button class="button button--secondary" type="button" data-action="close-modal">取消</button>
            <button class="button" type="submit">${icon("check")} 保存资料</button>
          </div>
        </form>
      `,
    });
  }

  function openFeedbackModal(dishId = "") {
    openContributionModal("correction", { dishId });
  }

  function openInfoModal(topic) {
    const isIdentity = topic === "identity";
    const verified = isVerified();
    openModal({
      kicker: isIdentity ? "隐私与信任" : "关于我们",
      title: isIdentity ? "校园身份与隐私" : "关于燕食乡",
      body: `
        <div class="source-note" style="font-size: 12px;">
          ${icon(isIdentity ? "shield" : "info")}
          <span>
            ${
              isIdentity
                ? `校园邮箱认证只接受 10 位数字@stu.pku.edu.cn 邮箱，并使用 6 位一次性验证码确认。${verified ? `当前认证邮箱为 ${escapeHtml(maskEmail(store.auth.email))}，验证日期 ${escapeHtml(formatVerifiedDate(store.auth.verifiedAt))}。` : "当前尚未完成认证，浏览功能保持开放，评论、收藏、约饭、消息和菜单共建会在使用时引导认证。"}邮箱只用于身份核验，不会展示在公开的食客名片、食评或社区动态中。`
                : `燕食乡把燕园食堂的菜品、价格、窗口与供应时段整理成一份随时可查的用餐指南，也让同学们的真实体验成为下一位选择者的参考。${DATA.meta.notice}`
            }
          </span>
        </div>
        ${
          isIdentity
            ? verified
              ? '<button class="button button--secondary" type="button" data-action="logout-auth" style="margin-top: 16px;">退出当前认证</button>'
              : `<a class="button" href="#${authRoute(state.currentRoute.full, "完成校园邮箱认证")}" style="margin-top: 16px;">${icon("shield")} 去校园邮箱认证</a>`
            : '<button class="button button--secondary" type="button" data-action="replay-intro" style="margin-top: 16px;">重播品牌动画</button>'
        }
      `,
    });
  }

  function openSearchFromCurrent() {
    const query =
      state.currentRoute.pathname === "/search"
        ? state.currentRoute.params.get("q") || ""
        : "";
    openSearchModal(query);
  }

  function shareDish(id) {
    const dish = DISH_BY_ID.get(id);
    if (!dish) return;
    const url = new URL(window.location.href);
    url.hash = `#/dish/${id}`;
    const shareData = {
      title: `${dish.name}｜燕食乡`,
      text: `${dish.cafeteria} · ${dish.floor} · ${dish.priceDisplay}`,
      url: url.href,
    };
    if (navigator.share) {
      navigator.share(shareData).catch(() => {});
      return;
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url.href)
        .then(() => showToast("菜品链接已复制"))
        .catch(() => showToast("当前浏览器不支持自动复制"));
    } else {
      showToast("当前浏览器不支持分享或复制");
    }
  }

  function updateRouteQuery(mutator, { replace = true } = {}) {
    const route = state.currentRoute;
    const params = new URLSearchParams(route.params);
    mutator(params);
    const path = withQuery(route.pathname, params);
    navigate(path, { replace, scroll: false });
  }

  function applyFilter(key, value) {
    updateRouteQuery((params) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
  }

  function handleStarChoice(button) {
    const selector = button.closest("[data-star-selector]");
    if (!selector) return;
    const value = Number(button.dataset.value);
    selector.dataset.value = String(value);
    const hidden = selector.parentElement.querySelector('input[name="rating"]');
    if (hidden) hidden.value = String(value);
    selector.querySelectorAll(".star-choice").forEach((item, index) => {
      const active = index < value;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(index + 1 === value));
    });
  }

  function setPublishKind(button) {
    const kind = button.dataset.kind === "meal" ? "meal" : "review";
    const form = button.closest('form[data-form="publish"]');
    if (!form) return;
    form.querySelector('input[name="postKind"]').value = kind;
    form.querySelectorAll("[data-action='set-publish-kind']").forEach((item) => {
      const active = item.dataset.kind === kind;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    form.querySelector(".meal-fields")?.classList.toggle("is-hidden", kind !== "meal");
    const textarea = form.querySelector("#publish-text");
    if (textarea) {
      textarea.placeholder =
        kind === "meal"
          ? "写下想吃的理由、集合方式和想遇见什么样的饭搭子。"
          : "写下口味、分量、性价比或排队体验。";
    }
    const label = form.querySelector('label[for="publish-text"]');
    if (label) label.textContent = kind === "meal" ? "想怎么约？" : "这次吃得怎么样？";
  }

  function togglePostReaction(postId, reactionKey) {
    if (!requireVerified("回应社区动态")) return;
    if (!REACTION_TYPES.some((item) => item.key === reactionKey)) return;
    const mine = store.myReactions[postId] || [];
    const active = mine.includes(reactionKey);
    store.myReactions[postId] = active
      ? mine.filter((item) => item !== reactionKey)
      : [...mine, reactionKey];
    const added = { ...(store.postReactions[postId] || {}) };
    added[reactionKey] = Math.max(
      0,
      Number(added[reactionKey] || 0) + (active ? -1 : 1),
    );
    store.postReactions[postId] = added;
    saveStore();
    renderCurrent(false);
    const definition = REACTION_TYPES.find((item) => item.key === reactionKey);
    showToast(active ? `已取消“${definition.label}”` : `已回应“${definition.label}”`);
  }

  function toggleFollow(userName) {
    if (!requireVerified("关注食客")) return;
    const index = store.following.indexOf(userName);
    if (index >= 0) {
      store.following.splice(index, 1);
      showToast(`已取消关注 ${userName}`);
    } else {
      store.following.unshift(userName);
      showToast(`已关注 ${userName}，可在关注流中查看动态`);
    }
    saveStore();
    renderCurrent(false);
  }

  function toggleMealJoin(postId) {
    if (!requireVerified("举手加入约饭")) return;
    const post = getAllPosts().find((item) => item.id === postId);
    if (!post || post.kind !== "meal" || post.isLocal || !post.mealDetails) return;
    const joined = store.joinedMeals.includes(postId);
    const joinedCount =
      Number(post.mealDetails.joinedBase || 0) + (joined ? 1 : 0);
    if (!joined && joinedCount >= Number(post.mealDetails.seats || 0)) {
      showToast("这场约饭已经满员了");
      return;
    }
    if (joined) {
      store.joinedMeals = store.joinedMeals.filter((id) => id !== postId);
      showToast("已取消举手");
    } else {
      store.joinedMeals.unshift(postId);
      showToast(`已举手，${post.mealDetails.time} 在窗口旁见`);
      window.YanFX?.burst({
        emojis: ["🍚", "🙌", "✨", "🥟"],
        count: 18,
      });
      window.YanFX?.say("约饭成功！记得准时赴约呀～");
    }
    saveStore();
    renderCurrent(false);
  }

  function handleCommentSubmit(form) {
    if (!requireVerified("发表评论")) return;
    const postId = form.dataset.postId;
    const post = getAllPosts().find((item) => item.id === postId);
    if (!post) return;
    const values = formValues(form);
    const rawText = String(values.get("text") || "").trim();
    const replyTo = String(values.get("replyTo") || "").trim();
    if (!rawText) return;
    const comment = {
      id: `C${Date.now()}`,
      user: store.profile.anonymous ? "匿名同学" : store.profile.nickname || "燕园食客",
      avatarEmoji: store.profile.anonymous ? "🥢" : store.profile.avatarEmoji,
      avatarTone: store.profile.avatarTone,
      body: replyTo ? `回复 @${replyTo}：${rawText}` : rawText,
      time: "刚刚",
      createdAt: new Date().toISOString(),
    };
    if (!store.postComments[postId]) store.postComments[postId] = [];
    store.postComments[postId].push(comment);
    saveStore();
    renderCurrent(false);
    showToast("评论已发布");
    openCommentsModal(postId);
    window.YanFX?.burst({
      x: window.innerWidth / 2,
      y: Math.min(window.innerHeight * 0.45, 460),
      emojis: ["💬", "✨", "💛"],
      count: 10,
    });
  }

  function formValues(form) {
    return new FormData(form);
  }

  function submitSearch(form) {
    const query = String(formValues(form).get("q") || "").trim();
    closeModalIfOpen();
    navigate(`/search${query ? `?q=${encode(query)}` : ""}`);
  }

  function closeModalIfOpen() {
    if (modalRoot.firstElementChild) closeModal();
  }

  function handleReviewSubmit(form) {
    if (!requireVerified("评价菜品")) return;
    const dishId = form.dataset.dishId;
    const dish = DISH_BY_ID.get(dishId);
    if (!dish) return;
    const values = formValues(form);
    const tags = values.getAll("tags").map(String);
    const rating = Number(values.get("rating") || 4);
    const bodyText = String(values.get("text") || "").trim();
    const anonymous = values.get("anonymous") === "on";
    const createdAt = new Date().toISOString();

    store.reviews.unshift({
      id: `R${Date.now()}`,
      dishId,
      rating,
      tags,
      text: bodyText,
      anonymous,
      createdAt,
    });
    if (bodyText) {
      store.posts.unshift({
        id: `P${Date.now()}`,
        kind: "review",
        dishId,
        user: store.profile.nickname || "燕园食客",
        anonymous,
        rating,
        tags,
        body: bodyText,
        createdAt,
      });
    }
    saveStore();
    closeModal();
    showToast(bodyText ? "评价已发布，并同步到社区动态" : "评价已发布");
    renderCurrent(false);
  }

  function handlePublishSubmit(form) {
    if (!requireVerified("发布社区动态")) return;
    const values = formValues(form);
    const dishId = String(values.get("dishId") || "");
    const kind = values.get("postKind") === "meal" ? "meal" : "review";
    const bodyText = String(values.get("text") || "").trim();
    if (!DISH_BY_ID.has(dishId) || !bodyText) {
      showToast("请选择菜品并写一句用餐感受");
      return;
    }
    const dish = DISH_BY_ID.get(dishId);
    const mealDetails =
      kind === "meal"
        ? {
            cafeteria: dish.cafeteria,
            time: String(values.get("mealTime") || "今天 17:40"),
            seats: Number(values.get("mealSeats") || 3),
            joinedBase: 1,
          }
        : undefined;
    store.posts.unshift({
      id: `P${Date.now()}`,
      kind,
      dishId,
      user: store.profile.nickname || "燕园食客",
      anonymous: values.get("anonymous") === "on",
      userTitle: profileTitle(),
      avatarEmoji: store.profile.avatarEmoji,
      avatarTone: store.profile.avatarTone,
      rating: Number(values.get("rating") || 4),
      tags: values.getAll("tags").map(String),
      body: bodyText,
      mealDetails,
      createdAt: new Date().toISOString(),
    });
    saveStore();
    closeModal();
    showToast(kind === "meal" ? "约饭已发布，等待同学举手" : "动态已发布");
    renderCurrent(false);
    window.YanFX?.burst({ emojis: ["✨", "📣", "🍜", "💛"], count: 20 });
    window.YanFX?.say(kind === "meal" ? "约饭已上线，等同学来举手！" : "分享成功，谢谢你认真记录！");
  }

  function handleProfileSubmit(form) {
    if (!requireVerified("编辑食客名片")) return;
    const values = formValues(form);
    const nickname = String(values.get("nickname") || "").trim();
    if (!nickname) return;
    store.profile.nickname = nickname;
    store.profile.bio = String(values.get("bio") || "").trim().slice(0, 60);
    store.profile.avatarEmoji = AVATAR_EMOJIS.includes(String(values.get("avatarEmoji")))
      ? String(values.get("avatarEmoji"))
      : "🍜";
    store.profile.avatarTone = normalizedTone(String(values.get("avatarTone")));
    store.profile.tasteTags = values
      .getAll("tasteTags")
      .map(String)
      .filter((item) => TASTE_TAGS.includes(item))
      .slice(0, 5);
    store.profile.favoriteCafeteria = String(
      values.get("favoriteCafeteria") || "家园食堂",
    );
    store.profile.mealBuddyStatus = MEAL_STATUSES.includes(
      String(values.get("mealBuddyStatus")),
    )
      ? String(values.get("mealBuddyStatus"))
      : "随缘拼桌";
    store.profile.anonymous = values.get("anonymous") === "on";
    saveStore();
    closeModal();
    showToast("食味名片已更新");
    renderCurrent(false);
    window.YanFX?.burst({ emojis: ["✨", "🥟", "💙", "💛"], count: 24 });
    window.YanFX?.say("新名片真好看，今天也要好好吃饭！");
  }

  function handleFeedbackSubmit(form) {
    const values = formValues(form);
    const typeName = String(values.get("type") || "其他建议");
    const detail = String(values.get("text") || "").trim();
    if (!detail) return;
    store.feedback.unshift({
      id: `F${Date.now()}`,
      dishId: form.dataset.dishId || "",
      type: typeName,
      text: detail,
      createdAt: new Date().toISOString(),
    });
    saveStore();
    closeModal();
    showToast("反馈已提交，感谢你帮助完善菜单信息");
  }

  function handleMoreFiltersSubmit(form) {
    const values = formValues(form);
    updateRouteQuery((params) => {
      const flavor = String(values.get("flavor") || "");
      const meal = String(values.get("meal") || "");
      const maxPrice = String(values.get("maxPrice") || "");
      if (flavor) params.set("flavor", flavor);
      else params.delete("flavor");
      if (meal) params.set("meal", meal);
      else params.delete("meal");
      if (maxPrice) params.set("maxPrice", maxPrice);
      else params.delete("maxPrice");
    });
    closeModal();
  }

  function clearFilters() {
    updateRouteQuery((params) => {
      ["floor", "flavor", "meal", "maxPrice", "sort", "show"].forEach((key) =>
        params.delete(key),
      );
    });
    closeModalIfOpen();
  }

  function replayBrandIntro() {
    try {
      sessionStorage.removeItem("yanshixiang-intro-seen");
    } catch {
      // Reloading still restores the main experience when storage is unavailable.
    }
    window.location.reload();
  }

  function initBrandIntro() {
    const intro = document.getElementById("brand-intro");
    if (!intro) {
      document.documentElement.classList.remove("intro-pending");
      return;
    }

    let seen = false;
    try {
      seen = sessionStorage.getItem("yanshixiang-intro-seen") === "1";
    } catch {
      seen = false;
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const companion = document.getElementById("yan-companion");
    const skipLink = document.querySelector(".skip-link");
    const lockTargets = [header, app, footer, mobileNav, companion, modalRoot, skipLink];
    const video = intro.querySelector(".intro-video");
    const soundButton = intro.querySelector("[data-intro-sound]");
    const skipButton = intro.querySelector("[data-intro-skip]");
    let finished = false;
    let revealStarted = false;
    let safetyTimer = null;
    let fallbackTimer = null;

    const pauseVideo = () => {
      if (!video) return;
      try {
        video.pause();
      } catch {
        // Removing the intro still stops an already-ended or unavailable video.
      }
    };

    const setInteraction = (enabled) => {
      lockTargets.forEach((element) => {
        if (!element) return;
        element.inert = !enabled;
      });
    };

    const beginReveal = () => {
      if (revealStarted) return;
      revealStarted = true;
      document.documentElement.classList.remove("intro-pending");
      document.body.classList.add("intro-reveal");
    };

    const finish = ({ skipped = false, immediate = false } = {}) => {
      if (finished) return;
      finished = true;
      if (safetyTimer) window.clearTimeout(safetyTimer);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      beginReveal();
      setInteraction(true);
      try {
        sessionStorage.setItem("yanshixiang-intro-seen", "1");
      } catch {
        // The intro still completes when storage is unavailable.
      }
      const removeDelay = immediate ? 0 : skipped ? 260 : 640;
      if (!immediate) {
        if (skipped) pauseVideo();
        intro.classList.add(skipped ? "is-skipping" : "is-exiting");
      }
      const removeIntro = () => {
        intro.remove();
        document.body.classList.remove("intro-reveal");
        window.scrollTo({ top: 0, behavior: "auto" });
        app.focus({ preventScroll: true });
      };
      if (removeDelay === 0) removeIntro();
      else window.setTimeout(removeIntro, removeDelay);
    };

    if (seen || reducedMotion) {
      pauseVideo();
      intro.remove();
      document.documentElement.classList.remove("intro-pending");
      setInteraction(true);
      return;
    }

    setInteraction(false);
    skipButton?.focus({ preventScroll: true });
    skipButton?.addEventListener("click", () => {
      finish({ skipped: true });
    });

    if (soundButton && video) {
      soundButton.addEventListener("click", () => {
        const soundOn = video.muted;
        video.muted = !soundOn;
        soundButton.setAttribute("aria-pressed", String(soundOn));
        soundButton.textContent = soundOn ? "关闭声音" : "开启声音";
        if (soundOn && video.paused && !video.ended) {
          video.play().catch(() => {
            video.muted = true;
            soundButton.setAttribute("aria-pressed", "false");
            soundButton.textContent = "开启声音";
          });
        }
      });
    }

    if (video) {
      video.addEventListener(
        "timeupdate",
        () => {
          if (!Number.isFinite(video.duration)) return;
          if (video.duration - video.currentTime <= 0.72) beginReveal();
        },
        { passive: true },
      );
      video.addEventListener("ended", () => {
        beginReveal();
        finish();
      });
      video.addEventListener(
        "error",
        () => {
          finish({ skipped: true });
        },
        true,
      );
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        intro.classList.add("is-running");
        if (!video || !video.paused) return;
        video.muted = true;
        video.play().catch(() => {
          fallbackTimer = window.setTimeout(() => finish(), 1400);
        });
      });
    });

    safetyTimer = window.setTimeout(() => finish(), 8000);
  }

  document.addEventListener("click", (event) => {
    const actionTarget = event.target.closest("[data-action]");
    if (!actionTarget) return;
    const action = actionTarget.dataset.action;
    if (GATED_ACTIONS[action] && !isVerified()) {
      requireVerified(GATED_ACTIONS[action]);
      return;
    }

    if (action === "toggle-favorite") {
      const added = toggleFavorite(actionTarget.dataset.dishId);
      if (added) {
        window.YanFX?.burst({
          x: event.clientX,
          y: event.clientY,
          emojis: ["✨", "💖", "🍚", "🥟"],
          count: 14,
        });
        window.YanFX?.say("收藏成功！下次不知道吃啥就来摇饭签～");
      }
      return;
    }
    if (action === "open-notifications") {
      openNotificationsModal();
      return;
    }
    if (action === "open-notification") {
      openNotification(actionTarget.dataset.notificationId);
      return;
    }
    if (action === "mark-all-notifications-read") {
      markAllNotificationsRead();
      return;
    }
    if (action === "logout-auth") {
      void handleLogoutAuth();
      return;
    }
    if (action === "auth-edit-email") {
      state.authStep = 1;
      state.authDevCode = "";
      renderAuth(state.currentRoute);
      window.setTimeout(() => {
        const input = document.getElementById("auth-email-prefix");
        input?.focus();
        input?.select();
      }, 30);
      return;
    }
    if (action === "auth-resend") {
      void handleAuthResend();
      return;
    }
    if (action === "fill-dev-code") {
      const input = document.getElementById("auth-code");
      if (input && state.authDevCode) {
        input.value = state.authDevCode;
        setFormMessage("auth-code-error", "");
        input.focus();
      }
      return;
    }
    if (action === "replay-intro") {
      replayBrandIntro();
      return;
    }
    if (action === "open-search") {
      openSearchFromCurrent();
      return;
    }
    if (action === "open-roulette") {
      openRouletteModal();
      return;
    }
    if (action === "spin-roulette") {
      spinRoulette();
      return;
    }
    if (action === "close-modal") {
      closeModal();
      return;
    }
    if (action === "share-dish") {
      shareDish(actionTarget.dataset.dishId);
      return;
    }
    if (action === "open-review") {
      openReviewModal(actionTarget.dataset.dishId);
      return;
    }
    if (action === "open-publish") {
      openPublishModal(actionTarget.dataset.kind || "review");
      return;
    }
    if (action === "set-publish-kind") {
      setPublishKind(actionTarget);
      return;
    }
    if (action === "toggle-reaction") {
      togglePostReaction(actionTarget.dataset.postId, actionTarget.dataset.reaction);
      return;
    }
    if (action === "toggle-follow") {
      toggleFollow(actionTarget.dataset.user);
      return;
    }
    if (action === "toggle-meal-join") {
      toggleMealJoin(actionTarget.dataset.postId);
      return;
    }
    if (action === "open-comments") {
      openCommentsModal(actionTarget.dataset.postId);
      return;
    }
    if (action === "reply-comment") {
      const form = modalRoot.querySelector('form[data-form="comment"]');
      if (form) {
        const user = actionTarget.dataset.user || "";
        form.querySelector('input[name="replyTo"]').value = user;
        const label = form.querySelector('label[for="comment-text"]');
        const textarea = form.querySelector("#comment-text");
        if (label) label.textContent = `回复 @${user}`;
        if (textarea) {
          textarea.placeholder = `回复 @${user}：`;
          textarea.focus();
        }
      }
      return;
    }
    if (action === "open-profile") {
      openProfileModal();
      return;
    }
    if (action === "open-feedback") {
      openFeedbackModal(actionTarget.dataset.dishId || "");
      return;
    }
    if (action === "open-contribution") {
      openContributionModal(actionTarget.dataset.kind || "add", {
        dishId: actionTarget.dataset.dishId || "",
        cafeteriaSlug: actionTarget.dataset.cafeteriaSlug || "",
      });
      return;
    }
    if (action === "remove-contribution-image") {
      clearContributionImage();
      return;
    }
    if (action === "sync-contribution") {
      const record = store.contributions.find(
        (item) => item.id === actionTarget.dataset.contributionId,
      );
      if (!record) return;
      actionTarget.disabled = true;
      actionTarget.textContent = "同步中…";
      syncContribution(record)
        .then(() => {
          showToast("菜单共建内容已同步，等待核验");
          renderCurrent(false);
        })
        .catch((error) => {
          if (error.status === 401) {
            store.auth = unverifiedAuth();
            saveStore();
            navigate(authRoute("/contribute", "同步菜单共建"));
            return;
          }
          actionTarget.disabled = false;
          actionTarget.textContent = "重新同步";
          showToast(error.message || "同步失败，请稍后再试");
        });
      return;
    }
    if (action === "open-info") {
      openInfoModal(actionTarget.dataset.topic || "about");
      return;
    }
    if (action === "open-more-filters") {
      openMoreFilters();
      return;
    }
    if (action === "set-filter") {
      applyFilter(actionTarget.dataset.filterKey, actionTarget.dataset.filterValue || "");
      return;
    }
    if (action === "remove-filter") {
      applyFilter(actionTarget.dataset.filterKey, "");
      return;
    }
    if (action === "clear-filters") {
      clearFilters();
      return;
    }
    if (action === "show-all-recommendations") {
      updateRouteQuery((params) => params.set("show", "all"));
      return;
    }
    if (action === "set-star") {
      handleStarChoice(actionTarget);
      return;
    }
    if (action === "toggle-notifications") {
      store.preferences.notifications = !store.preferences.notifications;
      saveStore();
      showToast(
        store.preferences.notifications ? "消息通知已开启" : "消息通知已关闭",
      );
      renderCurrent(false);
      return;
    }
    if (action === "jump-favorites") {
      document.getElementById("favorites-panel")?.scrollIntoView({ behavior: "smooth" });
    }
  });

  document.querySelector(".skip-link")?.addEventListener("click", (event) => {
    event.preventDefault();
    app.focus({ preventScroll: true });
    app.scrollIntoView({ block: "start" });
  });

  document.addEventListener("submit", (event) => {
    const form = event.target.closest("form[data-form]");
    if (!form) return;
    event.preventDefault();
    const formType = form.dataset.form;
    if (formType === "search") submitSearch(form);
    if (formType === "auth-email") void handleAuthEmailSubmit(form);
    if (formType === "auth-verify") void handleAuthVerifySubmit(form);
    if (formType === "review") handleReviewSubmit(form);
    if (formType === "publish") handlePublishSubmit(form);
    if (formType === "comment") handleCommentSubmit(form);
    if (formType === "profile") handleProfileSubmit(form);
    if (formType === "feedback") handleFeedbackSubmit(form);
    if (formType === "contribution") void handleContributionSubmit(form);
    if (formType === "more-filters") handleMoreFiltersSubmit(form);
  });

  document.addEventListener("input", (event) => {
    if (event.target.matches("#auth-email-prefix")) {
      const raw = event.target.value.trim();
      const source = raw.includes("@") ? raw.split("@")[0] : raw;
      event.target.value = source.replace(/\D/g, "").slice(0, 10);
      setFormMessage("auth-email-error", "");
    }
    if (event.target.matches("#auth-code")) {
      event.target.value = event.target.value.replace(/\D/g, "").slice(0, 6);
      setFormMessage("auth-code-error", "");
    }
  });

  document.addEventListener("change", (event) => {
    if (event.target.matches("[data-sort-select]")) {
      applyFilter("sort", event.target.value === "score" ? "" : event.target.value);
    }
    if (event.target.matches("[data-roulette-control]")) {
      state.rouletteResult = null;
      const result = document.getElementById("roulette-result");
      const stage = document.getElementById("roulette-stage");
      result?.classList.remove("is-visible");
      stage?.classList.remove("is-revealed", "is-spinning");
      fillRouletteTrack();
    }
    if (event.target.matches("#contribution-image")) {
      void handleContributionImageInput(event.target);
    }
    if (event.target.matches("#contribution-dish")) {
      const dish = DISH_BY_ID.get(event.target.value);
      const hint = document.getElementById("correction-dish-hint");
      if (hint) hint.textContent = correctionDishHintMarkup(dish);
    }
  });

  modalRoot.addEventListener("click", (event) => {
    if (event.target.matches("[data-modal-layer]")) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modalRoot.firstElementChild) {
      closeModal();
      return;
    }
    if (event.key !== "Tab" || !modalRoot.firstElementChild) return;
    const focusable = [
      ...modalRoot.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.addEventListener("scroll", () => {
    header.classList.toggle("is-scrolled", window.scrollY > 6);
  });

  window.addEventListener("hashchange", () => {
    renderCurrent(state.scrollOnNext);
    state.scrollOnNext = true;
  });

  if (!window.location.hash) {
    window.history.replaceState(null, "", "#/");
  }
  renderCurrent(true);
  initBrandIntro();
  if (window.location.protocol !== "file:") {
    void refreshServerSession().then((sessionChanged) => {
      if (sessionChanged) renderCurrent(false);
      if (isVerified()) void refreshContributions();
    });
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {
        // The live preview server remains the primary asset source.
      });
    });
  }
})();
