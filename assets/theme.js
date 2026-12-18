/* Obsidian Atelier — Shared Theme Controller & Desktop Sheen Helper */
(() => {
  const THEME_KEY = "drrkm_theme_v1";
  const THEME_COLORS = {
    dark: "#000000",
    light: "#EFECE6",
  };

  const osLightQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
  const reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const listeners = new Set();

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
      commit();
      return next;
    }

    const { x, y } = getOrigin(event);
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const root = document.documentElement;
    root.classList.add("vt-running");

    let vt;
    try {
      vt = document.startViewTransition(commit);
    } catch {
      root.classList.remove("vt-running");
      commit();
      return next;
    }

    vt.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 460,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});

    vt.finished.finally(() => {
      root.classList.remove("vt-running");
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
    container.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const card = e.target.closest ? e.target.closest(selector) : null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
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

  window.DRRKM_THEME = {
    THEME_KEY,
    THEME_COLORS,
    getOsTheme,
    getTheme,
    resolveTheme,
    applyTheme,
    toggle,
    onChange,
    attachSheen,
  };
})();
