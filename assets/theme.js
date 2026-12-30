// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/my-links
/* Obsidian Atelier — Shared Theme Controller & Desktop Sheen Helper */
(() => {
  const THEME_KEY = "drrkm_theme_v1";
  const THEME_COLORS = {
    dark: "#070708",
    light: "#FFFFFF",
  };

  const osLightQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
  const reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const standaloneQuery = window.matchMedia ? window.matchMedia("(display-mode: standalone)") : null;
  const listeners = new Set();
  let vtToken = 0;

  function isStandalonePwa() {
    return Boolean(
      (standaloneQuery && standaloneQuery.matches) ||
      window.navigator.standalone === true
    );
  }

  function getOsTheme() {
    return osLightQuery && osLightQuery.matches ? "light" : "dark";
  }

  function resolveTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch {}
    return getOsTheme();
  }

  function getTheme() {
    return document.documentElement.dataset.theme === "light" ? "light" : "dark";
  }

  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = resolved;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", THEME_COLORS[resolved]);
    }
    for (const cb of listeners) {
      try {
        cb(resolved);
      } catch {}
    }
    return resolved;
  }

  function persistTheme(next) {
    try {
      if (next === getOsTheme()) {
        localStorage.removeItem(THEME_KEY);
      } else {
        localStorage.setItem(THEME_KEY, next);
      }
    } catch {}
  }

  async function copyText(text) {
    const str = String(text ?? "");
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(str);
        return true;
      } catch {}
    }
    const ta = document.createElement("textarea");
    ta.value = str;
    ta.setAttribute("readonly", "");
    ta.setAttribute("aria-hidden", "true");
    ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;outline:0;opacity:0;pointer-events:none;font-size:16px;";
    try {
      document.body.appendChild(ta);
      try {
        ta.focus({ preventScroll: true });
      } catch {
        ta.focus();
      }
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      return Boolean(document.execCommand("copy"));
    } catch {
      return false;
    } finally {
      ta.remove();
    }
  }

  function getOrigin(event) {
    if (event && typeof event.clientX === "number" && typeof event.clientY === "number" && (event.clientX !== 0 || event.clientY !== 0)) {
      return { x: event.clientX, y: event.clientY };
    }
    const target = event && (event.currentTarget || event.target);
    if (target && typeof target.getBoundingClientRect === "function") {
      const rect = target.getBoundingClientRect();
      if (rect.width || rect.height) {
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
    }
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }

  function toggle(event, onApply) {
    const current = getTheme();
    const next = current === "light" ? "dark" : "light";
    persistTheme(next);

    const commit = () => {
      applyTheme(next);
      if (typeof onApply === "function") {
        onApply(next);
      }
    };

    const reduceMotion = Boolean(reducedMotionQuery && reducedMotionQuery.matches);
    if (reduceMotion || typeof document.startViewTransition !== "function") {
      ++vtToken;
      document.documentElement.classList.remove("vt-running");
      commit();
      return next;
    }

    const standalone = isStandalonePwa();
    let x = 0;
    let y = 0;
    let endRadius = 0;
    if (!standalone) {
      const origin = getOrigin(event);
      x = origin.x;
      y = origin.y;
      const meshEl = document.querySelector(".bg-mesh");
      const meshRect = meshEl ? meshEl.getBoundingClientRect() : null;
      const coarse = Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
      const vw = Math.max(window.innerWidth, document.documentElement.clientWidth || 0, meshRect ? meshRect.width : 0);
      const vh = meshRect && meshRect.height > 0
        ? Math.max(window.innerHeight, document.documentElement.clientHeight || 0, meshRect.height)
        : Math.max(window.innerHeight, document.documentElement.clientHeight || 0) + (coarse ? 180 : 0);
      endRadius = Math.ceil(Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y))) + 16;
    }

    const root = document.documentElement;
    const token = ++vtToken;
    root.classList.add("vt-running");

    let vt;
    try {
      vt = document.startViewTransition(commit);
    } catch {
      if (vtToken === token) root.classList.remove("vt-running");
      commit();
      return next;
    }

    vt.ready
      .then(() => {
        if (standalone) {
          root.animate(
            {
              opacity: [0, 1],
            },
            {
              duration: 200,
              easing: "ease-out",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        } else {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 380,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        }
      })
      .catch(() => {});

    vt.finished
      .catch(() => {})
      .finally(() => {
        if (vtToken === token) root.classList.remove("vt-running");
      });

    return next;
  }

  function onChange(cb) {
    if (typeof cb !== "function") return () => {};
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  function attachSheen(container, selector = ".sheen-card") {
    if (!container) return;
    let rafId = 0, pendingCard = null, px = 0, py = 0;
    container.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || document.documentElement.classList.contains("vt-running")) return;
      const card = e.target.closest ? e.target.closest(selector) : null;
      if (!card) return;
      pendingCard = card; px = e.clientX; py = e.clientY;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (!pendingCard || document.documentElement.classList.contains("vt-running")) { pendingCard = null; return; }
        const rect = pendingCard.getBoundingClientRect();
        pendingCard.style.setProperty("--mx", `${px - rect.left}px`);
        pendingCard.style.setProperty("--my", `${py - rect.top}px`);
        pendingCard = null;
      });
    }, { passive: true });
  }

  applyTheme(resolveTheme());

  if (osLightQuery) {
    const onOsChange = () => {
      try {
        if (!localStorage.getItem(THEME_KEY)) applyTheme(getOsTheme());
      } catch {
        applyTheme(getOsTheme());
      }
    };
    if (osLightQuery.addEventListener) osLightQuery.addEventListener("change", onOsChange);
    else if (osLightQuery.addListener) osLightQuery.addListener(onOsChange);
  }

  window.addEventListener("storage", (e) => {
    if (e.key === THEME_KEY) applyTheme(resolveTheme());
  });

  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    document.documentElement.classList.remove("vt-running");
    const resolved = resolveTheme();
    if (resolved !== getTheme()) applyTheme(resolved);
  });

  const marqueeObserver = typeof IntersectionObserver === "function"
    ? new IntersectionObserver((entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("is-offscreen", !entry.isIntersecting);
        }
      })
    : null;

  function syncMarquees(root = document) {
    const scope = root && typeof root.querySelectorAll === "function" ? root : document;
    const targets = [];
    if (scope !== document && scope.matches && scope.matches(".drrkm-marquee")) {
      targets.push(scope);
    }
    scope.querySelectorAll(".drrkm-marquee").forEach((el) => targets.push(el));

    const reduceMotion = Boolean(reducedMotionQuery && reducedMotionQuery.matches);

    for (const el of targets) {
      if (el.clientWidth === 0) continue;

      const track = el.querySelector(":scope > .drrkm-marquee-track");
      const firstItem = track
        ? track.querySelector(":scope > .drrkm-marquee-item:not(.drrkm-marquee-clone)")
        : null;
      const firstSep = track
        ? track.querySelector(":scope > .drrkm-marquee-sep:not(.drrkm-marquee-clone)")
        : null;

      const elRect = el.getBoundingClientRect();
      const scale = el.offsetWidth > 0 && elRect.width > 0 ? elRect.width / el.offsetWidth : 1;
      const naturalWidth = track && firstItem
        ? firstItem.getBoundingClientRect().width / scale
        : el.scrollWidth;

      if (reduceMotion || naturalWidth <= el.clientWidth + 2) {
        if (track && firstItem) {
          const frag = document.createDocumentFragment();
          while (firstItem.firstChild) {
            frag.appendChild(firstItem.firstChild);
          }
          el.textContent = "";
          el.appendChild(frag);
        }
        el.classList.remove("is-marquee", "is-offscreen");
        if (marqueeObserver) marqueeObserver.unobserve(el);
        continue;
      }

      let activeTrack = track;
      let activeItem = firstItem;
      let activeSep = firstSep;
      let cloneItem = null;

      if (!activeTrack) {
        activeItem = document.createElement("span");
        activeItem.className = "drrkm-marquee-item";
        while (el.firstChild) {
          activeItem.appendChild(el.firstChild);
        }

        activeSep = document.createElement("span");
        activeSep.className = "drrkm-marquee-sep";
        activeSep.setAttribute("aria-hidden", "true");
        activeSep.textContent = "·";

        cloneItem = activeItem.cloneNode(true);
        cloneItem.classList.add("drrkm-marquee-clone");
        cloneItem.setAttribute("aria-hidden", "true");
        if (cloneItem.hasAttribute("id")) cloneItem.removeAttribute("id");
        cloneItem.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));

        const cloneSep = activeSep.cloneNode(true);
        cloneSep.classList.add("drrkm-marquee-clone");
        cloneSep.setAttribute("aria-hidden", "true");

        activeTrack = document.createElement("span");
        activeTrack.className = "drrkm-marquee-track";
        activeTrack.append(activeItem, activeSep, cloneItem, cloneSep);

        el.appendChild(activeTrack);
        el.classList.remove("is-offscreen");
        el.classList.add("is-marquee");
        if (marqueeObserver) marqueeObserver.observe(el);
      } else {
        cloneItem = activeTrack.querySelector(":scope > .drrkm-marquee-item.drrkm-marquee-clone");
        if (!el.classList.contains("is-marquee")) {
          el.classList.add("is-marquee");
          if (marqueeObserver) marqueeObserver.observe(el);
        }
      }

      if (activeItem && activeSep) {
        const cloneDelta = cloneItem
          ? (cloneItem.getBoundingClientRect().left - activeItem.getBoundingClientRect().left) / scale
          : 0;
        const shift = cloneDelta > 0
          ? cloneDelta
          : (activeItem.getBoundingClientRect().width + activeSep.getBoundingClientRect().width) / scale;
        if (Math.abs(shift - Number(activeTrack.dataset.mqShift || 0)) > 0.5) {
          const dur = Math.max(4, shift / 34);
          activeTrack.dataset.mqShift = shift.toFixed(2);
          activeTrack.style.setProperty("--mq-shift", `-${shift.toFixed(2)}px`);
          activeTrack.style.setProperty("--mq-dur", `${dur.toFixed(2)}s`);
        }
      }
    }
  }

  let lastMarqueeWidth = window.innerWidth;
  let marqueeResizeTimer = null;
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastMarqueeWidth) return;
    lastMarqueeWidth = window.innerWidth;
    clearTimeout(marqueeResizeTimer);
    marqueeResizeTimer = setTimeout(() => syncMarquees(document), 140);
  });

  if (reducedMotionQuery) {
    const onMotionChange = () => syncMarquees(document);
    if (reducedMotionQuery.addEventListener) reducedMotionQuery.addEventListener("change", onMotionChange);
    else if (reducedMotionQuery.addListener) reducedMotionQuery.addListener(onMotionChange);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => syncMarquees(document), { once: true });
  } else {
    syncMarquees(document);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => syncMarquees(document));
  }

  window.DRRKM_THEME = {
    THEME_KEY,
    THEME_COLORS,
    getOsTheme,
    getTheme,
    resolveTheme,
    applyTheme,
    toggle,
    copyText,
    onChange,
    attachSheen,
    syncMarquees,
  };
})();
