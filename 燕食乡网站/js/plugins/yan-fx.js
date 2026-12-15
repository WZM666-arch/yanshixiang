(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");
  let companionTimer = null;
  let scrollTicking = false;

  function updateScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    bar.style.transform = `scaleX(${progress})`;
  }

  function initShell() {
    window.addEventListener(
      "scroll",
      () => {
        if (scrollTicking) return;
        scrollTicking = true;
        window.requestAnimationFrame(() => {
          updateScrollProgress();
          scrollTicking = false;
        });
      },
      { passive: true },
    );
    window.addEventListener("resize", updateScrollProgress);
    updateScrollProgress();
  }

  function setupReveal(animate) {
    if (!animate || reduceMotion.matches) return;

    const selector = [
      ".page-hero",
      ".home-hero > div:first-child",
      ".campus-band",
      ".flavor-ticker",
      ".section-heading",
      ".cafeteria-card",
      ".dish-card",
      ".activity-card",
      ".activity-mini",
      ".path-card",
      ".content-panel",
      ".post-card",
      ".community-discovery-grid > *",
      ".profile-passport",
      ".achievement-card",
    ].join(",");
    const elements = [...document.querySelectorAll(selector)].filter(
      (element) => !element.closest(".brand-intro"),
    );

    elements.forEach((element, index) => {
      const rect = element.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight * 0.94) return;
      element.style.setProperty("--fx-delay", `${Math.min(index % 8, 7) * 42}ms`);
      element.classList.add("fx-reveal");
      window.requestAnimationFrame(() => element.classList.add("fx-revealed"));
    });
  }

  function setupHeroParallax() {
    const hero = document.querySelector(".home-hero");
    if (!hero || reduceMotion.matches || !finePointer.matches) return;
    const layers = [
      ...hero.querySelectorAll(".hero-photo--main, .hero-photo--top, .hero-photo--bottom, .hero-campus-stamp"),
    ];
    if (!layers.length) return;

    let frame = null;
    let targetX = 0;
    let targetY = 0;
    const depths = [15, -10, 9, -7];

    const paint = () => {
      layers.forEach((layer, index) => {
        const depth = depths[index] || 8;
        layer.style.setProperty("--par-x", `${(targetX * depth).toFixed(2)}px`);
        layer.style.setProperty("--par-y", `${(targetY * depth).toFixed(2)}px`);
      });
      frame = null;
    };

    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      targetX = (event.clientX - rect.left) / rect.width - 0.5;
      targetY = (event.clientY - rect.top) / rect.height - 0.5;
      if (!frame) frame = window.requestAnimationFrame(paint);
    });
    hero.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      if (!frame) frame = window.requestAnimationFrame(paint);
    });
  }

  function burst({
    x = window.innerWidth / 2,
    y = window.innerHeight / 2,
    emojis = ["✨", "💛", "🍚"],
    count = 16,
  } = {}) {
    if (reduceMotion.matches) return;
    const layer = document.createElement("div");
    layer.className = "fx-burst-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);

    for (let index = 0; index < count; index += 1) {
      const particle = document.createElement("span");
      particle.className = "fx-particle";
      particle.textContent = emojis[index % emojis.length];
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      layer.appendChild(particle);

      const angle = (Math.PI * 2 * index) / count + (Math.random() - 0.5) * 0.55;
      const distance = 56 + Math.random() * 98;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - 24 - Math.random() * 28;
      const rotation = (Math.random() - 0.5) * 180;
      const scale = 0.72 + Math.random() * 0.72;
      particle.animate(
        [
          { transform: "translate(-50%, -50%) scale(.35) rotate(0deg)", opacity: 0 },
          { transform: "translate(-50%, -50%) scale(1.05) rotate(18deg)", opacity: 1, offset: 0.2 },
          {
            transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${scale}) rotate(${rotation}deg)`,
            opacity: 0,
          },
        ],
        {
          duration: 680 + Math.random() * 420,
          delay: Math.random() * 90,
          easing: "cubic-bezier(.16,.82,.3,1)",
          fill: "both",
        },
      );
    }
    window.setTimeout(() => layer.remove(), 1350);
  }

  function say(message, duration = 2800) {
    const companion = document.getElementById("yan-companion");
    const detail = companion?.querySelector("[data-companion-message]");
    if (!companion || !detail) return;
    window.clearTimeout(companionTimer);
    detail.textContent = message;
    companion.classList.add("is-talking");
    companionTimer = window.setTimeout(() => {
      companion.classList.remove("is-talking");
      detail.textContent = "点我摇饭签";
    }, duration);
  }

  function afterRender({ route = "home", animate = true } = {}) {
    document.body.dataset.page = route;
    setupReveal(animate);
    setupHeroParallax();
    updateScrollProgress();
  }

  initShell();
  window.YanFX = { afterRender, burst, say, updateScrollProgress };
})();
