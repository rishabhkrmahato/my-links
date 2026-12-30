// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/my-links
(() => {
  const BASE_URL = "https://drrkm.pages.dev";
  const isLocalFile = window.location.protocol === "file:";

  // Crisp monochrome/brand inline SVG glyphs (24x24 viewBox)
  const ICONS = {
    web: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 1 0 18M12 3a14.5 14.5 0 0 0 0 18"></path></svg>`,
    gh: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2C6.48 2 2 6.59 2 12.25c0 4.53 2.86 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.73 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.95c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.26 10.26 0 0 0 22 12.25C22 6.59 17.52 2 12 2Z"/></svg>`,
    slate: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"></path></svg>`,
    dereddit: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"></path><path d="m9.5 12 1.8 1.8 3.7-3.8"></path></svg>`,
    gists: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19v20H6.5a2.5 2.5 0 0 1 0-5H19"></path><path d="M8 7h7M8 11h5"></path></svg>`,
    simklhub: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path><polygon points="10 8.5 14 11 10 13.5 10 8.5" fill="currentColor" stroke="none"></polygon></svg>`,
    wa: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"></path></svg>`,
    tg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"></path><path d="M22 2 11 13"></path></svg>`,
    mail: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3 7 9 6 9-6"></path></svg>`,
    ig: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"></circle></svg>`,
    x: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    yt: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="4"></rect><polygon points="10 9 16 12 10 15 10 9" fill="currentColor" stroke="none"></polygon></svg>`,
    li: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0"></path></svg>`,
    dc: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6a14 14 0 0 0-3.5-1l-.5 1a12 12 0 0 0-4 0L9.5 5A14 14 0 0 0 6 6C3.8 9.2 3.2 12.4 3.5 15.5a13 13 0 0 0 4 2l.9-1.4a8 8 0 0 1-1.3-.6M20.5 15.5a13 13 0 0 1-4 2l-.9-1.4a8 8 0 0 0 1.3-.6C20.8 12.4 20.2 9.2 18 6Z"></path><circle cx="9.5" cy="12" r="1" fill="currentColor"></circle><circle cx="14.5" cy="12" r="1" fill="currentColor"></circle></svg>`,
    user: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"></circle><path d="M4 20a8 8 0 0 1 16 0"></path></svg>`,
    upi: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><path d="M14 14h3v3h-3zM17 17h4v4h-4z"></path></svg>`,
    tree: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h8M6 12h12M12 3v18"></path></svg>`,
    cam: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"></path><circle cx="12" cy="13" r="3"></circle></svg>`,
    threads: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"></path></svg>`,
    fb: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z"></path></svg>`,
    pin: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="7"></circle><path d="m10 16-2 6"></path></svg>`,
    tw: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2H3v16h5v4l4-4h5l4-4V2ZM11 11V7M16 11V7"></path></svg>`,
    stk: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15v5h14v-5M8 16h8M8.5 12.5l7.5 1.5M9.5 8.5l7 3.5M12 4.5l5.5 5.5"></path></svg>`,
    gitl: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 21-9-7 3-10 3 6h6l3-6 3 10Z"></path></svg>`,
    steam: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="9" r="4"></circle><circle cx="7" cy="17" r="2.5"></circle><path d="m12 12-3 3M3 12l3 3"></path></svg>`,
    simkl: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M7 4v16M17 4v16M3 9h4M17 9h4M3 15h4M17 15h4"></path></svg>`,
    ytm: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polygon points="10 8.5 16 12 10 15.5 10 8.5" fill="currentColor" stroke="none"></polygon></svg>`,
    gmaps: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.4-6-11a6 6 0 1 1 12 0c0 5.6-6 11-6 11Z"></path><circle cx="12" cy="10" r="2"></circle></svg>`,
    term: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>`,
    link: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>`,
  };

  const COPY_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
  const CHECK_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

  // Real routes mapping for Obsidian Atelier bands (0 mock entries)
  const ROUTE_META = {
    "/web":      { band: "hero", order: 1, title: "Personal Website", tag: "Portfolio, bio & UPI hub", icon: "web", brandDark: "#D5A848", brandLight: "#8C6314", featured: true },
    "/gh":       { band: "hero", order: 2, title: "GitHub", tag: "Open-source tools & repos", icon: "gh", brandDark: "#FFFFFF", brandLight: "#0A0A0C" },

    "/slate":    { band: "builds", order: 1, title: "Slate", tag: "App · Offline scratchpad PWA", icon: "slate", brandDark: "#D5A848", brandLight: "#8C6314" },
    "/dereddit": { band: "builds", order: 2, title: "de-reddit", tag: "Privacy · Export auditor & scrubber", icon: "dereddit", brandDark: "#FB7185", brandLight: "#E11D48" },
    "/gists":    { band: "builds", order: 3, title: "my-gists", tag: "Manual · Setups, workflows & scripts", icon: "gists", brandDark: "#D5A848", brandLight: "#8C6314" },
    "/simklhub": { band: "builds", order: 4, title: "Simkl Hub", tag: "Search · Films, series & anime", icon: "simklhub", brandDark: "#F472B6", brandLight: "#DB2777" },

    "/wa":       { band: "socials", order: 1, title: "WhatsApp", tag: "Direct chat", icon: "wa", brandDark: "#4ADE80", brandLight: "#16A34A" },
    "/tg":       { band: "socials", order: 2, title: "Telegram", tag: "@rishabhkrm", icon: "tg", brandDark: "#38BDF8", brandLight: "#0284C7" },
    "/mail":     { band: "socials", order: 3, title: "Email", tag: "Mail app helper", icon: "mail", brandDark: "#D5A848", brandLight: "#8C6314" },
    "/ig":       { band: "socials", order: 4, title: "Instagram", tag: "@rishabhkrm", icon: "ig", brandDark: "#F472B6", brandLight: "#DB2777" },
    "/x":        { band: "socials", order: 5, title: "X (Twitter)", tag: "@rishabhkrm", icon: "x", brandDark: "#FFFFFF", brandLight: "#0A0A0C" },
    "/yt":       { band: "socials", order: 6, title: "YouTube", tag: "@rishabhkrm", icon: "yt", brandDark: "#F87171", brandLight: "#DC2626" },
    "/li":       { band: "socials", order: 7, title: "LinkedIn", tag: "in/rishabhkrm", icon: "li", brandDark: "#60A5FA", brandLight: "#2563EB" },
    "/dc":       { band: "socials", order: 8, title: "Discord", tag: "Direct profile", icon: "dc", brandDark: "#818CF8", brandLight: "#4F46E5" },

    "/me":        { band: "utilities", order: 1,  title: "Gravatar", tag: "Unified identity & bio", icon: "user", brandDark: "#60A5FA", brandLight: "#2563EB" },
    "/upi":       { band: "utilities", order: 2,  title: "UPI Pay", tag: "Instant UPI QR & handles", icon: "upi", brandDark: "#4ADE80", brandLight: "#059669" },
    "/lt":        { band: "utilities", order: 3,  title: "Linktree", tag: "External bio links", icon: "tree", brandDark: "#4ADE80", brandLight: "#16A34A" },
    "/ig/pixels": { band: "utilities", order: 4,  title: "Instagram · Pixels", tag: "Photography & frames", icon: "cam", brandDark: "#F472B6", brandLight: "#DB2777" },
    "/th":        { band: "utilities", order: 5,  title: "Threads", tag: "@rishabhkrm", icon: "threads", brandDark: "#FFFFFF", brandLight: "#0A0A0C" },
    "/fb":        { band: "utilities", order: 6,  title: "Facebook", tag: "Personal profile", icon: "fb", brandDark: "#60A5FA", brandLight: "#2563EB" },
    "/pin":       { band: "utilities", order: 7,  title: "Pinterest", tag: "Saved visual boards", icon: "pin", brandDark: "#FB7185", brandLight: "#E11D48" },
    "/tw":        { band: "utilities", order: 8,  title: "Twitch", tag: "Livestreams", icon: "tw", brandDark: "#C084FC", brandLight: "#7C3AED" },
    "/stk":       { band: "utilities", order: 9,  title: "Stack Overflow", tag: "Developer Q&A", icon: "stk", brandDark: "#FBBF24", brandLight: "#B45309" },
    "/gitl":      { band: "utilities", order: 10, title: "GitLab", tag: "Mirrors & repos", icon: "gitl", brandDark: "#FB923C", brandLight: "#C2410C" },
    "/steam":     { band: "utilities", order: 11, title: "Steam", tag: "PC gaming library", icon: "steam", brandDark: "#60A5FA", brandLight: "#2563EB" },
    "/simkl":     { band: "utilities", order: 12, title: "Simkl", tag: "Watchlist & anime", icon: "simkl", brandDark: "#38BDF8", brandLight: "#0284C7" },
    "/ytm":       { band: "utilities", order: 13, title: "YouTube Music", tag: "Playlists & audio", icon: "ytm", brandDark: "#F87171", brandLight: "#DC2626" },
    "/gmaps":     { band: "utilities", order: 14, title: "Google Maps", tag: "Local Guide reviews", icon: "gmaps", brandDark: "#4ADE80", brandLight: "#059669" },
    "/gh/*":      { band: "utilities", order: 15, title: "GitHub Repo", tag: "Prefix /gh/<repo>", icon: "term", brandDark: "#D5A848", brandLight: "#8C6314", prefill: "/gh/" },
    "/io/*":      { band: "utilities", order: 16, title: "GitHub Pages", tag: "Prefix /io/<page>", icon: "term", brandDark: "#D5A848", brandLight: "#8C6314", prefill: "/io/" },
  };

  const shellEl = document.getElementById("top");
  const avatarBox = document.getElementById("avatarBox");
  const avatarImg = document.getElementById("avatarImg");
  const istClock = document.getElementById("istClock");
  const themeBtn = document.getElementById("themeBtn");
  const themeLabel = document.getElementById("themeLabel");
  const heroRouteCount = document.getElementById("heroRouteCount");
  const primaryStack = document.getElementById("primaryStack");
  const dockTabs = document.getElementById("dockTabs");
  const tabIndicator = document.getElementById("tabIndicator");
  const countBuilds = document.getElementById("countBuilds");
  const countSocials = document.getElementById("countSocials");
  const countAll = document.getElementById("countAll");
  const dockForm = document.getElementById("dockForm");
  const dockInput = document.getElementById("dockInput");
  const clearDockBtn = document.getElementById("clearDockBtn");
  const jumpStrip = document.getElementById("jumpStrip");
  const jumpGoLink = document.getElementById("jumpGoLink");
  const jumpKind = document.getElementById("jumpKind");
  const jumpText = document.getElementById("jumpText");
  const jumpQrBtn = document.getElementById("jumpQrBtn");
  const jumpCopyBtn = document.getElementById("jumpCopyBtn");
  const directoryEl = document.getElementById("directory");
  const allRoutesBtn = document.getElementById("allRoutesBtn");
  const toastEl = document.getElementById("toast");

  const qrModal = document.getElementById("qrModal");
  const qrModalIcon = document.getElementById("qrModalIcon");
  const qrTitle = document.getElementById("qrTitle");
  const qrSub = document.getElementById("qrSub");
  const qrSwitcher = document.getElementById("qrSwitcher");
  const qrCanvas = document.getElementById("qrCanvas");
  const qrCloseBtn = document.getElementById("qrCloseBtn");
  const qrCopyBtn = document.getElementById("qrCopyBtn");
  const qrDownloadBtn = document.getElementById("qrDownloadBtn");
  const qrOpenBtn = document.getElementById("qrOpenBtn");

  const reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isReducedMotion = () => Boolean(reducedMotionQuery && reducedMotionQuery.matches);

  let allEntries = [];
  let heroEntries = [];
  let directoryEntries = [];
  let dynamicRules = [];
  let staticRouteMap = new Map();
  let activeTab = "featured";
  let activeQrItem = null;
  let activeQrUrl = "";
  let activeQrSlug = "link";
  let lastFocus = null;
  let toastTimer = null;

  // Avatar fallback on error
  function triggerAvatarFallback() {
    avatarBox.classList.add("is-fallback");
  }
  avatarImg.addEventListener("error", triggerAvatarFallback, { once: true });
  if (avatarImg.complete && avatarImg.naturalWidth === 0) triggerAvatarFallback();

  // Theme UI sync & radial toggle
  function syncThemeUi(theme) {
    const next = theme === "light" ? "Dark" : "Light";
    const label = theme === "light" ? "Switch to dark mode" : "Switch to light mode";
    themeLabel.textContent = next;
    themeBtn.setAttribute("aria-label", label);
    themeBtn.setAttribute("title", label);
    if (qrModal.classList.contains("open") && activeQrUrl) {
      drawQrCanvas();
    }
  }
  syncThemeUi(window.DRRKM_THEME.getTheme());
  window.DRRKM_THEME.onChange(syncThemeUi);
  themeBtn.addEventListener("click", (e) => {
    window.DRRKM_THEME.toggle(e);
  });

  // Cursor border-light sheen (desktop mouse only)
  window.DRRKM_THEME.attachSheen(document.body, ".sheen-card");

  // Live IST Clock (refreshed every 30s)
  function updateIstClock() {
    try {
      const formatted = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(new Date()).toUpperCase();
      istClock.textContent = `${formatted} IST`;
    } catch {
      istClock.textContent = "IST";
    }
  }
  updateIstClock();
  setInterval(updateIstClock, 30000);

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
  }

  async function copyText(text) {
    const ok = await window.DRRKM_THEME.copyText(text);
    showToast(ok ? "Copied " + text.replace(/^https?:\/\//, "") : "Copy blocked — copy link manually");
    return ok;
  }

  function setCopyBtnIdle(btn) {
    btn.classList.remove("copied");
    btn.innerHTML = `${COPY_SVG}<span>Copy</span>`;
  }

  function flashCopied(btn) {
    if (!btn) return;
    btn.innerHTML = `${CHECK_SVG}<span>Copied</span>`;
    btn.classList.add("copied");
    clearTimeout(Number(btn.dataset.copyTimer || 0));
    btn.dataset.copyTimer = String(setTimeout(() => setCopyBtnIdle(btn), 1500));
  }

  function normalizeSlug(raw) {
    return String(raw || "")
      .trim()
      .replace(/^https?:\/\/[^/]+/i, "")
      .replace(/^\/+/, "");
  }

  function cleanDisplayTarget(url) {
    return String(url || "").replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
  }

  function resolveHref(path) {
    const clean = path.startsWith("/") ? path : "/" + path;
    return isLocalFile ? BASE_URL + clean : clean;
  }

  function buildBrandStyle(item) {
    const dark = item.brandDark || "#D5A848";
    const light = item.brandLight || "#8C6314";
    return `--brand-dark:${dark};--brand-light:${light};`;
  }

  function mapFallbackBand(sectionTitle) {
    if (sectionTitle === "Projects & Web Tools") return "builds";
    if (sectionTitle === "Messaging & Contact" || sectionTitle === "Socials") return "socials";
    return "utilities";
  }

  function hydrateEntry(item, sectionTitle, fallbackIdx) {
    const paths = Array.isArray(item.paths) && item.paths.length ? item.paths : [item.path];
    const primary = paths[0];
    const meta = ROUTE_META[primary] || null;
    let host = "drrkm.pages.dev";
    if (!item.isStaticPage && item.target) {
      try {
        host = new URL(item.target).hostname.replace(/^www\./i, "") || host;
      } catch {}
    }
    return {
      paths,
      primary,
      target: item.target || "",
      displayTarget: item.isStaticPage ? "Direct email helper" : cleanDisplayTarget(item.target),
      dynamic: Boolean(item.dynamic),
      isStaticPage: Boolean(item.isStaticPage),
      section: sectionTitle || "",
      band: (meta && meta.band) || mapFallbackBand(sectionTitle),
      order: (meta && meta.order) || 1000 + fallbackIdx,
      title: (meta && meta.title) || primary.replace(/^\/+/, "") || host,
      tag: (meta && meta.tag) || (item.isStaticPage ? "Static page" : host),
      icon: (meta && meta.icon) || (item.dynamic ? "term" : "link"),
      brandDark: (meta && meta.brandDark) || "#D5A848",
      brandLight: (meta && meta.brandLight) || "#8C6314",
      featured: Boolean(meta && meta.featured),
      prefill: (meta && meta.prefill) || "",
    };
  }

  function renderActionsHtml(item) {
    const fullPrimary = BASE_URL + item.primary;
    const qrPayload = escapeHtml(JSON.stringify(item.paths));
    if (item.prefill) {
      return `
        <div class="card-actions">
          <button type="button" class="act-btn" data-prefill="${escapeHtml(item.prefill)}">Try</button>
        </div>
      `;
    }
    return `
      <div class="card-actions">
        <button type="button" class="act-btn btn-copy-act" data-copy="${escapeHtml(fullPrimary)}">${COPY_SVG}<span>Copy</span></button>
        <button type="button" class="act-btn" data-qr-paths="${qrPayload}">QR</button>
      </div>
    `;
  }

  function renderHeroStack() {
    const list = heroEntries.length
      ? heroEntries
      : [
          hydrateEntry({ paths: ["/web"], target: "https://rishabhkrmahato.github.io" }, "Identity & Main Hubs", 0),
          hydrateEntry({ paths: ["/gh"], target: "https://github.com/rishabhkrmahato" }, "Identity & Main Hubs", 1),
        ];

    primaryStack.innerHTML = list.map((it) => {
      const href = resolveHref(it.primary);
      const iconSvg = ICONS[it.icon] || ICONS.link;
      return `
        <article class="primary-door sheen-card brand-host${it.featured ? " is-featured" : ""}" style="${buildBrandStyle(it)}">
          <div class="door-top">
            <div class="door-lead">
              <span class="brand-icon" aria-hidden="true">${iconSvg}</span>
              <div style="min-width:0;">
                <div class="door-title"><a class="card-link" href="${escapeHtml(href)}">${escapeHtml(it.title)}</a></div>
                <div class="door-sub">${escapeHtml(it.tag)}</div>
              </div>
            </div>
            <span class="card-arrow" aria-hidden="true">↗</span>
          </div>
          <div class="door-foot">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
              <span class="door-slug">${escapeHtml(it.primary)}</span>
              <span class="door-domain drrkm-marquee">${escapeHtml(it.displayTarget)}</span>
            </div>
            ${renderActionsHtml(it)}
          </div>
        </article>
      `;
    }).join("");
    window.DRRKM_THEME.syncMarquees(primaryStack);
  }

  // Sliding Spring Pill Indicator
  function positionTabIndicator() {
    const activeBtn = dockTabs.querySelector(".dock-tab.active");
    if (!activeBtn) return;
    tabIndicator.style.width = `${activeBtn.offsetWidth}px`;
    tabIndicator.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  }

  function setActiveTab(tab) {
    activeTab = tab;
    dockTabs.querySelectorAll(".dock-tab").forEach((btn) => {
      const isOn = btn.dataset.tab === tab;
      btn.classList.toggle("active", isOn);
      btn.setAttribute("aria-selected", String(isOn));
    });
    renderDirectory();
    positionTabIndicator();
  }

  dockTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".dock-tab[data-tab]");
    if (!btn) return;
    setActiveTab(btn.dataset.tab);
  });

  window.addEventListener("resize", positionTabIndicator);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(positionTabIndicator);
  }

  function resolveDynamicTarget(rule, seg) {
    const cleanSeg = String(seg || "").replace(/^\/+/, "");
    const t = String(rule.target || "");
    if (t.includes(":splat")) return t.replace(/:splat/g, cleanSeg);
    if (t.includes("*")) return t.replace(/\*/g, cleanSeg);
    return cleanSeg ? t.replace(/\/+$/, "") + "/" + cleanSeg : t;
  }

  function resolveJumpState() {
    const raw = dockInput.value;
    const slug = normalizeSlug(raw);
    if (!slug) return null;

    const candidate = "/" + slug;
    const lower = candidate.toLowerCase();

    const staticMatch = staticRouteMap.get(lower);
    if (staticMatch) {
      return {
        kind: "Route",
        path: staticMatch.primary,
        paths: staticMatch.paths,
        href: resolveHref(staticMatch.primary),
        targetDisplay: staticMatch.displayTarget,
        readyToNavigate: true,
      };
    }

    const dynMatch = dynamicRules.find((r) => lower.startsWith(r.prefix.toLowerCase()));
    if (dynMatch) {
      const seg = candidate.slice(dynMatch.prefix.length);
      const resolvedUrl = resolveDynamicTarget(dynMatch, seg || ":splat");
      return {
        kind: "Dynamic",
        path: candidate,
        paths: [candidate],
        href: resolveHref(candidate),
        targetDisplay: cleanDisplayTarget(resolvedUrl),
        readyToNavigate: Boolean(seg),
        prefix: dynMatch.prefix,
      };
    }

    return {
      kind: "Direct",
      path: candidate,
      paths: [candidate],
      href: resolveHref(candidate),
      targetDisplay: `drrkm.pages.dev${candidate}`,
      readyToNavigate: true,
    };
  }

  function syncJumpStrip() {
    const hasText = dockInput.value.trim().length > 0;
    clearDockBtn.classList.toggle("hidden", !hasText);
    const state = resolveJumpState();
    if (!state) {
      jumpStrip.classList.add("hidden");
      return;
    }

    jumpKind.textContent = state.kind;
    jumpGoLink.href = state.href;
    if (state.kind === "Dynamic" && !state.readyToNavigate) {
      jumpText.innerHTML = `Type path after <strong>${escapeHtml(state.prefix)}</strong> → <strong>${escapeHtml(state.targetDisplay)}</strong>`;
    } else if (state.kind === "Direct") {
      jumpText.innerHTML = `Open <strong>${escapeHtml(state.targetDisplay)}</strong> directly (includes unlisted links)`;
    } else {
      jumpText.innerHTML = `<strong>${escapeHtml(state.path)}</strong> → ${escapeHtml(state.targetDisplay)}`;
    }
    jumpStrip.classList.remove("hidden");
    window.DRRKM_THEME.syncMarquees(jumpText);
  }

  function matchesQuery(item, q) {
    if (!q) return true;
    return (
      item.paths.some((p) => p.toLowerCase().includes(q)) ||
      item.title.toLowerCase().includes(q) ||
      item.tag.toLowerCase().includes(q) ||
      item.target.toLowerCase().includes(q) ||
      item.section.toLowerCase().includes(q)
    );
  }

  function renderBuildCards(items) {
    return `
      <section class="band">
        <div class="band-head">
          <h2 class="band-title">Selected Builds</h2>
          <span class="band-count">${items.length}</span>
        </div>
        <div class="builds-grid">
          ${items.map((it) => {
            const iconSvg = ICONS[it.icon] || ICONS.link;
            const href = resolveHref(it.primary);
            return `
              <article class="build-card sheen-card brand-host" style="${buildBrandStyle(it)}">
                <div>
                  <div class="build-top">
                    <span class="brand-icon" aria-hidden="true">${iconSvg}</span>
                    <span class="card-arrow" aria-hidden="true">↗</span>
                  </div>
                  <h3 class="build-title" style="margin-top:12px;"><a class="card-link" href="${escapeHtml(href)}">${escapeHtml(it.title)}</a></h3>
                  <p class="build-desc">${escapeHtml(it.tag)}</p>
                </div>
                <div class="build-foot">
                  <span class="slug-mono drrkm-marquee">${escapeHtml(it.primary)}</span>
                  ${renderActionsHtml(it)}
                </div>
              </article>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderSocialCards(items) {
    return `
      <section class="band">
        <div class="band-head">
          <h2 class="band-title">Connect &amp; Socials</h2>
          <span class="band-count">${items.length}</span>
        </div>
        <div class="socials-grid">
          ${items.map((it) => {
            const iconSvg = ICONS[it.icon] || ICONS.link;
            const href = resolveHref(it.primary);
            return `
              <article class="social-card sheen-card brand-host" style="${buildBrandStyle(it)}">
                <div class="social-top">
                  <div class="social-lead">
                    <span class="brand-icon brand-icon-sm" aria-hidden="true">${iconSvg}</span>
                    <div style="min-width:0;">
                      <div class="social-name"><a class="card-link" href="${escapeHtml(href)}">${escapeHtml(it.title)}</a></div>
                      <div class="social-tag drrkm-marquee">${escapeHtml(it.tag)}</div>
                    </div>
                  </div>
                  <span class="card-arrow" aria-hidden="true">↗</span>
                </div>
                <div class="social-foot">
                  <span class="slug-mono drrkm-marquee">${escapeHtml(it.primary)}</span>
                  ${renderActionsHtml(it)}
                </div>
              </article>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderUtilityRows(items) {
    const len = items.length;
    const isOdd = len % 2 === 1;
    return `
      <section class="band">
        <div class="band-head">
          <h2 class="band-title">Profiles &amp; Utilities</h2>
          <span class="band-count">${len}</span>
        </div>
        <div class="utilities-grid">
          ${items.map((it, idx) => {
            const iconSvg = ICONS[it.icon] || ICONS.link;
            const isLast = idx === len - 1;
            const isSecondLast = !isOdd && idx === len - 2;
            const rowClasses = ["utility-row"];
            if (isOdd && isLast) rowClasses.push("is-full-row");
            else if (isLast || isSecondLast) rowClasses.push("is-last-row");

            const alts = it.paths.slice(1);
            const altHtml = alts.map((a) => `<span class="alias-pill">${escapeHtml(a)}</span>`).join("");
            const href = it.prefill ? "#" : resolveHref(it.primary);
            const linkAttr = it.prefill ? ` data-prefill="${escapeHtml(it.prefill)}"` : "";

            return `
              <article class="${rowClasses.join(" ")} brand-host" style="${buildBrandStyle(it)}">
                <div class="utility-lead">
                  <span class="brand-icon brand-icon-sm" aria-hidden="true">${iconSvg}</span>
                  <div class="utility-copy">
                    <div class="utility-title-line">
                      <a class="card-link utility-name" href="${escapeHtml(href)}"${linkAttr}><span class="drrkm-marquee">${escapeHtml(it.title)}</span></a>
                      ${altHtml}
                    </div>
                    <div class="utility-meta drrkm-marquee">
                      <span>${escapeHtml(it.primary)}</span>
                      <span>·</span>
                      <span>${escapeHtml(it.tag)}</span>
                    </div>
                  </div>
                </div>
                <div class="utility-right">
                  ${renderActionsHtml(it)}
                  <span class="card-arrow" aria-hidden="true">↗</span>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderDirectory() {
    const q = normalizeSlug(dockInput.value).toLowerCase();
    const searching = q.length > 0;

    const builds = directoryEntries.filter((it) => it.band === "builds" && matchesQuery(it, q));
    const socials = directoryEntries.filter((it) => it.band === "socials" && matchesQuery(it, q));
    const utilities = directoryEntries.filter((it) => it.band === "utilities" && matchesQuery(it, q));
    const heroMatched = searching ? heroEntries.filter((it) => matchesQuery(it, q)) : [];

    const parts = [];
    if (searching) {
      if (heroMatched.length) {
        parts.push(renderUtilityRows(heroMatched).replace("Profiles &amp; Utilities", "Primary Destinations"));
      }
      if (builds.length) parts.push(renderBuildCards(builds));
      if (socials.length) parts.push(renderSocialCards(socials));
      if (utilities.length) parts.push(renderUtilityRows(utilities));
    } else {
      if ((activeTab === "featured" || activeTab === "builds" || activeTab === "all") && builds.length) {
        parts.push(renderBuildCards(builds));
      }
      if ((activeTab === "featured" || activeTab === "socials" || activeTab === "all") && socials.length) {
        parts.push(renderSocialCards(socials));
      }
      if (activeTab === "all" && utilities.length) {
        parts.push(renderUtilityRows(utilities));
      }
    }

    if (!parts.length && searching) {
      directoryEl.innerHTML = `
        <div class="empty-state">
          No public route matches <code>/${escapeHtml(q)}</code>.<br />
          Press <strong>Enter</strong> above to open <code>drrkm.pages.dev/${escapeHtml(q)}</code> directly (works for unlisted private links too).
        </div>
      `;
      return;
    }

    directoryEl.innerHTML = parts.join("");
    window.DRRKM_THEME.syncMarquees(directoryEl);
  }

  // Search & Jump Strip events
  function prefillDock(prefix) {
    dockInput.value = prefix;
    syncJumpStrip();
    renderDirectory();
    dockInput.focus();
    dockInput.setSelectionRange(prefix.length, prefix.length);
    window.scrollTo({ top: Math.max(0, dockTabs.getBoundingClientRect().top + window.scrollY - 24), behavior: isReducedMotion() ? "auto" : "smooth" });
  }

  dockInput.addEventListener("input", () => {
    syncJumpStrip();
    renderDirectory();
  });

  clearDockBtn.addEventListener("click", () => {
    dockInput.value = "";
    syncJumpStrip();
    renderDirectory();
    dockInput.focus();
  });

  dockForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const state = resolveJumpState();
    if (!state) {
      dockInput.focus();
      return;
    }
    if (state.kind === "Dynamic" && !state.readyToNavigate) {
      showToast("Type a path after " + state.prefix);
      dockInput.focus();
      return;
    }
    window.location.href = state.href;
  });

  jumpGoLink.addEventListener("click", (e) => {
    const state = resolveJumpState();
    if (state && state.kind === "Dynamic" && !state.readyToNavigate) {
      e.preventDefault();
      showToast("Type a path after " + state.prefix);
      dockInput.focus();
    }
  });

  jumpQrBtn.addEventListener("click", () => {
    const state = resolveJumpState();
    if (!state || !state.readyToNavigate) {
      showToast(state && state.prefix ? "Type a path after " + state.prefix : "Type a route first");
      dockInput.focus();
      return;
    }
    openQr(state.paths, jumpQrBtn);
  });

  jumpCopyBtn.addEventListener("click", async () => {
    const state = resolveJumpState();
    if (!state || !state.readyToNavigate) {
      showToast(state && state.prefix ? "Type a path after " + state.prefix : "Type a route first");
      dockInput.focus();
      return;
    }
    if (await copyText(BASE_URL + state.path)) flashCopied(jumpCopyBtn);
  });

  allRoutesBtn.addEventListener("click", () => {
    if (dockInput.value) {
      dockInput.value = "";
      syncJumpStrip();
    }
    setActiveTab("all");
    window.scrollTo({ top: 0, behavior: isReducedMotion() ? "auto" : "smooth" });
  });

  // Offline EC-H RKM QR Modal
  function getQrColors() {
    const cs = getComputedStyle(document.documentElement);
    return {
      bg: cs.getPropertyValue("--qr-plate").trim() || "#FFFFFF",
      fg: cs.getPropertyValue("--qr-ink").trim() || "#0A0A0C",
    };
  }

  function drawQrCanvas() {
    if (!activeQrUrl) return;
    const { bg, fg } = getQrColors();
    window.DRRKM_QR.drawToCanvas(qrCanvas, activeQrUrl, {
      bg,
      fg,
      badge: "RKM",
      sizePx: 448,
    });
  }

  function setQrTarget(path) {
    const cleanPath = path.startsWith("/") ? path : "/" + path;
    activeQrUrl = BASE_URL + cleanPath;
    activeQrSlug = cleanPath.replace(/[^a-z0-9_-]/gi, "-").replace(/^-+|-+$/g, "") || "link";

    const matched = staticRouteMap.get(cleanPath.toLowerCase());
    const title = (matched && matched.title) || cleanPath;
    const iconKey = (matched && matched.icon) || "link";
    const iconBrand = matched ? buildBrandStyle(matched) : "";

    qrModalIcon.setAttribute("style", iconBrand);
    qrModalIcon.innerHTML = ICONS[iconKey] || ICONS.link;
    qrTitle.textContent = title;
    qrSub.textContent = `drrkm.pages.dev${cleanPath}`;
    window.DRRKM_THEME.syncMarquees(qrSub);
    qrOpenBtn.href = resolveHref(cleanPath);
    setCopyBtnIdle(qrCopyBtn);
    drawQrCanvas();
  }

  function openQr(paths, focusReturnEl = null) {
    const list = Array.isArray(paths) ? paths : [paths];
    if (!list.length) return;
    if (!qrModal.classList.contains("open")) {
      lastFocus = focusReturnEl || document.activeElement;
    }

    if (list.length > 1) {
      qrSwitcher.innerHTML = list
        .map((p, i) => `<button type="button" class="qr-tab${i === 0 ? " active" : ""}" data-qr-pick="${escapeHtml(p)}">${escapeHtml(p)}</button>`)
        .join("");
      qrSwitcher.classList.add("visible");
    } else {
      qrSwitcher.innerHTML = "";
      qrSwitcher.classList.remove("visible");
    }

    try {
      setQrTarget(list[0]);
      activeQrItem = list;
      qrModal.classList.add("open");
      document.body.classList.add("modal-depth-open");
      if (shellEl) shellEl.setAttribute("aria-hidden", "true");
      window.DRRKM_TAGLINE && window.DRRKM_TAGLINE.pause();
      window.DRRKM_THEME.syncMarquees(qrSub);
      qrCloseBtn.focus();
    } catch (err) {
      document.body.classList.remove("modal-depth-open");
      if (shellEl) shellEl.removeAttribute("aria-hidden");
      lastFocus = null;
      showToast(err.message || "Could not generate QR");
    }
  }

  function closeQr() {
    if (!qrModal.classList.contains("open")) return;
    qrModal.classList.remove("open");
    document.body.classList.remove("modal-depth-open");
    if (shellEl) shellEl.removeAttribute("aria-hidden");
    activeQrItem = null;
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
    lastFocus = null;
    window.DRRKM_TAGLINE && window.DRRKM_TAGLINE.resume();
  }

  qrSwitcher.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-qr-pick]");
    if (!btn) return;
    qrSwitcher.querySelectorAll(".qr-tab").forEach((el) => el.classList.remove("active"));
    btn.classList.add("active");
    try {
      setQrTarget(btn.dataset.qrPick);
    } catch (err) {
      showToast(err.message || "Could not generate QR");
    }
  });

  qrCloseBtn.addEventListener("click", closeQr);
  qrModal.addEventListener("click", (e) => {
    if (e.target === qrModal) closeQr();
  });
  qrCopyBtn.addEventListener("click", async () => {
    if (!activeQrUrl) return;
    if (await copyText(activeQrUrl)) flashCopied(qrCopyBtn);
  });
  qrDownloadBtn.addEventListener("click", () => {
    const filename = `drrkm-${activeQrSlug}-qr.png`;
    const downloadFromHref = (href) => {
      const a = document.createElement("a");
      a.download = filename;
      a.href = href;
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
    if (typeof qrCanvas.toBlob === "function") {
      qrCanvas.toBlob((blob) => {
        if (!blob) {
          downloadFromHref(qrCanvas.toDataURL("image/png"));
          return;
        }
        const objUrl = URL.createObjectURL(blob);
        downloadFromHref(objUrl);
        setTimeout(() => URL.revokeObjectURL(objUrl), 2000);
      }, "image/png");
      return;
    }
    downloadFromHref(qrCanvas.toDataURL("image/png"));
  });

  // Delegated Card Clicks (QR, Copy, Dynamic Prefill)
  async function handleDelegatedClick(e) {
    const prefillEl = e.target.closest("[data-prefill]");
    if (prefillEl) {
      e.preventDefault();
      e.stopPropagation();
      prefillDock(prefillEl.dataset.prefill);
      return;
    }

    const copyBtn = e.target.closest("button[data-copy]");
    if (copyBtn) {
      e.stopPropagation();
      if (await copyText(copyBtn.dataset.copy)) flashCopied(copyBtn);
      return;
    }

    const qrBtn = e.target.closest("button[data-qr-paths]");
    if (qrBtn) {
      e.stopPropagation();
      try {
        openQr(JSON.parse(qrBtn.dataset.qrPaths), qrBtn);
      } catch {}
    }
  }

  primaryStack.addEventListener("click", handleDelegatedClick);
  directoryEl.addEventListener("click", handleDelegatedClick);

  // Keyboard shortcuts: Tab modal trap, Escape, and '/'
  document.addEventListener("keydown", (e) => {
    if (qrModal.classList.contains("open")) {
      if (e.key === "Escape") {
        closeQr();
        return;
      }
      if (e.key === "Tab") {
        const modalBox = qrModal.querySelector(".modal");
        const focusables = Array.from(
          modalBox.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.getClientRects().length > 0);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !qrModal.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !qrModal.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }

    if (e.key === "Escape" && dockInput.value) {
      dockInput.value = "";
      syncJumpStrip();
      renderDirectory();
      return;
    }

    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target.tagName || "").toLowerCase();
    if (e.key === "/" && tag !== "input" && tag !== "textarea") {
      e.preventDefault();
      dockInput.focus();
      dockInput.select();
    }
  });

  // Handle /?search=1 deep link from 404 page
  (function checkSearchQuery() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("search") === "1") {
        activeTab = "all";
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, "", window.location.pathname);
        }
        requestAnimationFrame(() => {
          setActiveTab("all");
          dockInput.focus();
        });
      }
    } catch {}
  })();

  // Boot & Load /routes.json
  renderHeroStack();
  requestAnimationFrame(positionTabIndicator);

  (async function loadRoutes() {
    try {
      const res = await fetch("/routes.json", { cache: "no-cache" });
      if (!res.ok) throw new Error("Failed to load routes");
      const data = await res.json();
      const secs = Array.isArray(data.sections) ? data.sections : [];

      const hydrated = [];
      const dyn = [];
      const map = new Map();
      let idxCounter = 0;

      for (const sec of secs) {
        for (const item of sec.items || []) {
          const entry = hydrateEntry(item, sec.title, idxCounter++);
          hydrated.push(entry);
          for (const p of entry.paths) {
            map.set(p.toLowerCase(), entry);
          }
          if (entry.dynamic) {
            for (const p of entry.paths) {
              const prefix = p.replace(/\*.*$/, "");
              dyn.push({ path: p, prefix, target: entry.target });
            }
          }
        }
      }

      hydrated.sort((a, b) => a.order - b.order);
      allEntries = hydrated;
      heroEntries = hydrated.filter((e) => e.band === "hero");
      directoryEntries = hydrated.filter((e) => e.band !== "hero");
      dynamicRules = dyn;
      staticRouteMap = map;

      const buildsCount = directoryEntries.filter((e) => e.band === "builds").length;
      const socialsCount = directoryEntries.filter((e) => e.band === "socials").length;
      const totalDir = directoryEntries.length;

      countBuilds.textContent = String(buildsCount);
      countSocials.textContent = String(socialsCount);
      countAll.textContent = String(data.count || totalDir);

      if (data.count) {
        heroRouteCount.textContent = `${data.count} direct routes`;
        allRoutesBtn.textContent = `All ${data.count} routes`;
      }

      renderHeroStack();
      syncJumpStrip();
      renderDirectory();
      requestAnimationFrame(positionTabIndicator);
    } catch {
      directoryEl.innerHTML = `
        <div class="empty-state">
          Could not load route directory. Type any alias above to navigate directly.
        </div>
      `;
    }
  })();
})();
