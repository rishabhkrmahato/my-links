// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/my-links
(() => {
  const BASE_URL = "https://drrkm.pages.dev";
  const TOKEN_KEY = "drrkm_maker_token_v1";

  // === Theme Controller (wired to shared DRRKM_THEME, syncs across tabs & redraws open QR) ===
  const themeBtn = document.getElementById("themeBtn");

  function syncThemeBtn(resolved) {
    if (themeBtn) {
      const nextLabel = resolved === "light" ? "Switch to dark mode" : "Switch to light mode";
      themeBtn.setAttribute("aria-label", nextLabel);
      themeBtn.setAttribute("title", nextLabel);
    }
    const modalEl = document.getElementById("qrModal");
    if (modalEl && modalEl.classList.contains("open") && activeQrUrl) {
      drawMakerQr();
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", (e) => {
      window.DRRKM_THEME.toggle(e);
    });
  }

  const $ = (id) => document.getElementById(id);

  const lockSection = $("lockSection");
  const appSection = $("appSection");
  const hardReloadBtn = $("hardReloadBtn");
  const logoutBtn = $("logoutBtn");
  const installBtn = $("installBtn");
  const loginForm = $("loginForm");
  const tokenInput = $("tokenInput");
  const toggleTokenBtn = $("toggleTokenBtn");
  const unlockBtn = $("unlockBtn");
  const loginError = $("loginError");

  const linkForm = $("linkForm");
  const formHeading = $("formHeading");
  const cancelEditBtn = $("cancelEditBtn");
  const urlInput = $("urlInput");
  const pasteBtn = $("pasteBtn");
  const aliasInput = $("aliasInput");
  const randomBtn = $("randomBtn");
  const noteInput = $("noteInput");
  const ttlChips = $("ttlChips");
  const ttlKeepChip = $("ttlKeepChip");
  const customTtlRow = $("customTtlRow");
  const customTtlVal = $("customTtlVal");
  const customTtlUnit = $("customTtlUnit");
  const customTtlPreview = $("customTtlPreview");
  const saveBtn = $("saveBtn");
  const saveShareBtn = $("saveShareBtn");
  const conflictBanner = $("conflictBanner");
  const formError = $("formError");
  const resultBox = $("resultBox");
  const resultUrl = $("resultUrl");
  const copyResultBtn = $("copyResultBtn");
  const qrResultBtn = $("qrResultBtn");
  const shareResultBtn = $("shareResultBtn");

  const tabKv = $("tabKv");
  const tabStatic = $("tabStatic");
  const kvCount = $("kvCount");
  const staticCount = $("staticCount");
  const refreshBtn = $("refreshBtn");
  const searchInput = $("searchInput");
  const clearSearchBtn = $("clearSearchBtn");
  const linksList = $("linksList");
  const toastEl = $("toast");

  const qrModal = $("qrModal");
  const qrTitle = $("qrTitle");
  const qrCanvas = $("qrCanvas");
  const qrUrlEl = $("qrUrl");
  const qrCloseBtn = $("qrCloseBtn");
  const qrCopyBtn = $("qrCopyBtn");
  const qrDownloadBtn = $("qrDownloadBtn");

  const wrapEl = document.querySelector(".wrap");
  const isReducedMotion = () => Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function readToken() {
    try {
      return localStorage.getItem(TOKEN_KEY) || "";
    } catch {
      return "";
    }
  }

  function saveToken(val) {
    try {
      localStorage.setItem(TOKEN_KEY, val);
    } catch {}
  }

  function clearToken() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {}
  }

  const canShare = typeof navigator.share === "function";
  let token = readToken();
  let kvLinks = [];
  let staticLinks = [];
  let activeTab = "kv";
  let selectedTtl = "0";
  let shareAfterSave = false;
  let editingAlias = null;
  let editingExpiresAt = null;
  let lastCreatedUrl = "";
  let freshlyCreatedAlias = "";
  let armedDeleteBtn = null;
  let deferredInstallPrompt = null;
  let activeQrUrl = "";
  let activeQrSlug = "link";
  let lastFocus = null;

  syncThemeBtn(window.DRRKM_THEME.getTheme());
  window.DRRKM_THEME.onChange(syncThemeBtn);
  window.DRRKM_THEME.attachSheen(document.body, ".sheen-card");

  if (canShare) {
    saveShareBtn.classList.remove("hidden");
  }

  // 1. Register Service Worker for PWA + Android Web Share Target
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/maker/sw.js", { scope: "/maker/" }).catch(() => {});
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.classList.remove("hidden");
    window.DRRKM_THEME.syncMarquees(document.querySelector("header"));
  });

  installBtn.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBtn.classList.add("hidden");
    window.DRRKM_THEME.syncMarquees(document.querySelector("header"));
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    installBtn.classList.add("hidden");
    window.DRRKM_THEME.syncMarquees(document.querySelector("header"));
  });

  // 2. Capture incoming Android Share Target params (?title=...&text=...&url=...)
  (function captureShareTarget() {
    const params = new URLSearchParams(window.location.search);
    const sharedUrl = params.get("url") || "";
    const sharedText = params.get("text") || "";
    const sharedTitle = params.get("title") || "";
    if (!sharedUrl && !sharedText && !sharedTitle) return;

    const urlMatch = (sharedUrl + " " + sharedText).match(/https?:\/\/[^\s"'<>]+/i);
    if (urlMatch) {
      urlInput.value = urlMatch[0];
    } else if (sharedUrl) {
      urlInput.value = sharedUrl;
    }

    const cleanedTitle = sharedTitle.trim() || sharedText.replace(/https?:\/\/[^\s"'<>]+/gi, "").trim();
    if (cleanedTitle) {
      noteInput.value = cleanedTitle.slice(0, 140);
    }

    window.history.replaceState({}, "", "/maker/");
  })();

  // Helpers
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  function showBanner(el, msg) {
    if (!msg) {
      el.textContent = "";
      el.classList.remove("visible");
    } else {
      el.textContent = msg;
      el.classList.add("visible");
    }
  }

  async function copyText(text, failMsg = "Copy blocked — copy link manually") {
    const ok = await window.DRRKM_THEME.copyText(text);
    if (ok) {
      showToast("Copied: " + text);
    } else if (failMsg) {
      showToast(failMsg);
    }
    return ok;
  }

  const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function formatDateDDMMYYYY(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }

  function formatShortDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const dd = String(d.getDate()).padStart(2, "0");
    const year = d.getFullYear() !== new Date().getFullYear() ? ` ${d.getFullYear()}` : "";
    return `${dd} ${SHORT_MONTHS[d.getMonth()]}${year}`;
  }

  function formatExpiryBadge(iso) {
    if (!iso) return "";
    const ms = Date.parse(iso);
    if (!Number.isFinite(ms)) return "";
    const diffMs = ms - Date.now();
    if (diffMs <= 0) return "Expiring";
    if (diffMs < 3600000) {
      const mins = Math.max(1, Math.round(diffMs / 60000));
      return `Expires in ${mins}m`;
    }
    if (diffMs < 86400000) {
      const hrs = Math.max(1, Math.round(diffMs / 3600000));
      return `Expires in ${hrs}h`;
    }
    return `Expires ${formatShortDate(iso)}`;
  }

  function formatTargetParts(rawUrl) {
    const raw = String(rawUrl || "").trim();
    try {
      const parsed = new URL(raw);
      const host = parsed.hostname.replace(/^www\./i, "");
      const suffix = (parsed.pathname === "/" ? "" : parsed.pathname) + parsed.search + parsed.hash;
      return { host: host || raw, path: suffix, full: raw };
    } catch {
      return { host: "", path: raw, full: raw };
    }
  }

  function flashCopied(btn) {
    if (!btn) return;
    if (!btn.dataset.origLabel) {
      btn.dataset.origLabel = btn.textContent.trim();
    }
    btn.textContent = "Copied \u2713";
    btn.classList.add("copied");
    clearTimeout(Number(btn.dataset.copyTimer || 0));
    btn.dataset.copyTimer = String(setTimeout(() => {
      btn.textContent = btn.dataset.origLabel || "Copy";
      btn.classList.remove("copied");
    }, 1500));
  }

  function sanitizeAliasLive(raw) {
    return raw
      .toLowerCase()
      .replace(/^https?:\/\/[^/]+/i, "")
      .replace(/^\/+/, "")
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9/_-]/g, "");
  }

  function finalizeAlias(raw) {
    return sanitizeAliasLive(raw)
      .replace(/\/{2,}/g, "/")
      .replace(/^[/\-_]+|[/\-_]+$/g, "");
  }

  function randomSlug(len = 5) {
    const chars = "abcdefghjkmnpqrstuvwxyz23456789";
    const arr = new Uint8Array(len);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => chars[b % chars.length]).join("");
  }

  function randomUniqueSlug(len = 5) {
    const taken = new Set([
      ...kvLinks.map((l) => l.alias.toLowerCase()),
      ...staticLinks.map((r) => r.path.replace(/^\/+|\/+$/g, "").toLowerCase()),
    ]);
    for (let i = 0; i < 12; i++) {
      const candidate = randomSlug(len);
      if (!taken.has(candidate)) return candidate;
    }
    return randomSlug(len + 2);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function checkStaticConflict() {
    const val = finalizeAlias(aliasInput.value);
    if (!val) {
      showBanner(conflictBanner, "");
      return;
    }
    const match = staticLinks.find((r) => {
      const p = r.path.replace(/^\/+/, "");
      if (p.endsWith("/*")) {
        return val.startsWith(p.slice(0, -1));
      }
      return p === val;
    });
    if (match) {
      showBanner(
        conflictBanner,
        `Heads up: /${val} is already a permanent link in _redirects (${match.target}). Permanent links always win over quick links.`
      );
    } else {
      showBanner(conflictBanner, "");
    }
  }

  // === Offline EC-H QR Rendering (uses shared window.DRRKM_QR) ===
  function drawMakerQr() {
    if (!activeQrUrl) return;
    const cs = getComputedStyle(document.documentElement);
    const bg = cs.getPropertyValue("--qr-plate").trim() || "#F4F1EA";
    const fg = cs.getPropertyValue("--qr-ink").trim() || "#141311";
    window.DRRKM_QR.drawToCanvas(qrCanvas, activeQrUrl, {
      bg,
      fg,
      badge: "RKM",
      sizePx: 448,
    });
  }

  function getModalFocusables() {
    const modalBox = qrModal.querySelector(".modal");
    if (!modalBox) return [];
    return Array.from(
      modalBox.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.getClientRects().length > 0);
  }

  function resolveQrInfo(urlOrPath) {
    const raw = String(urlOrPath || "").trim();
    if (!raw) return null;
    let fullUrl = "";
    let pathLabel = "/";
    if (/^https?:\/\//i.test(raw)) {
      fullUrl = raw;
      try {
        pathLabel = new URL(raw).pathname || "/";
      } catch {
        pathLabel = raw;
      }
    } else {
      pathLabel = raw.startsWith("/") ? raw : "/" + raw;
      fullUrl = BASE_URL + pathLabel;
    }
    const slug = pathLabel.replace(/[^a-z0-9_-]/gi, "-").replace(/^-+|-+$/g, "") || "link";
    return { fullUrl, pathLabel, slug };
  }

  function openQr(urlOrPath) {
    const info = resolveQrInfo(urlOrPath);
    if (!info) return;

    if (!qrModal.classList.contains("open")) {
      lastFocus = document.activeElement;
    }

    try {
      activeQrUrl = info.fullUrl;
      activeQrSlug = info.slug;
      qrTitle.textContent = info.pathLabel;
      qrUrlEl.textContent = info.fullUrl;
      qrUrlEl.href = info.fullUrl;
      drawMakerQr();
      qrModal.classList.add("open");
      document.body.classList.add("modal-open");
      if (wrapEl) wrapEl.setAttribute("aria-hidden", "true");
      qrCloseBtn.focus();
    } catch (e) {
      document.body.classList.remove("modal-open");
      if (wrapEl) wrapEl.removeAttribute("aria-hidden");
      lastFocus = null;
      showToast(e.message || "Could not generate QR");
    }
  }

  function closeQr() {
    if (!qrModal.classList.contains("open")) return;
    qrModal.classList.remove("open");
    document.body.classList.remove("modal-open");
    if (wrapEl) wrapEl.removeAttribute("aria-hidden");
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
    lastFocus = null;
  }

  qrCloseBtn.addEventListener("click", closeQr);
  qrModal.addEventListener("click", (e) => { if (e.target === qrModal) closeQr(); });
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

  document.addEventListener("keydown", (e) => {
    if (!qrModal.classList.contains("open")) {
      if (e.key === "Escape") disarmDelete();
      return;
    }
    if (e.key === "Escape") {
      closeQr();
      return;
    }
    if (e.key === "Tab") {
      const focusables = getModalFocusables();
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
  });

  // API calls
  async function apiFetch(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let res;
    let data;
    try {
      res = await fetch(path, {
        cache: "no-store",
        ...options,
        signal: controller.signal,
        headers: {
          ...(options.headers || {}),
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
      });
      data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
    } catch (err) {
      if (err && err.name === "AbortError") {
        throw new Error("Request timed out — check connection and retry.");
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok || !data.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function loadStaticLinks() {
    try {
      const res = await fetch("/routes.json", { cache: "no-cache" });
      if (!res.ok) return;
      const data = await res.json();
      staticLinks = Array.isArray(data.routes) ? data.routes : [];
      staticCount.textContent = String(staticLinks.length);
      checkStaticConflict();
      if (activeTab === "static") renderList();
    } catch {}
  }

  async function loadKvLinks(silent = false) {
    refreshBtn.disabled = true;
    refreshBtn.classList.add("spinning");
    try {
      const data = await apiFetch("/_api/links?_t=" + Date.now());
      kvLinks = data.links || [];
      kvCount.textContent = String(kvLinks.length);
      if (activeTab === "kv") renderList();
      if (!silent) showToast("Synced " + kvLinks.length + " quick links");
    } catch (err) {
      if (err.status === 401) {
        lockApp("Session expired or token changed. Please unlock again.");
      } else {
        showToast(err.message);
      }
    } finally {
      refreshBtn.disabled = false;
      refreshBtn.classList.remove("spinning");
    }
  }

  function unlockApp() {
    lockSection.classList.add("hidden");
    appSection.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
    window.DRRKM_THEME.syncMarquees(document.querySelector("header"));
    if (urlInput.value && !aliasInput.value) {
      aliasInput.focus();
    }
  }

  function lockApp(reason = "") {
    token = "";
    clearToken();
    appSection.classList.add("hidden");
    logoutBtn.classList.add("hidden");
    window.DRRKM_THEME.syncMarquees(document.querySelector("header"));
    lockSection.classList.remove("hidden");
    tokenInput.value = "";
    showBanner(loginError, reason);
  }

  // Auth events
  toggleTokenBtn.addEventListener("click", () => {
    const hidden = tokenInput.type === "password";
    tokenInput.type = hidden ? "text" : "password";
    toggleTokenBtn.textContent = hidden ? "Hide" : "Show";
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    showBanner(loginError, "");
    token = tokenInput.value.trim();
    if (!token) return;
    unlockBtn.disabled = true;
    unlockBtn.textContent = "Verifying...";
    try {
      const data = await apiFetch("/_api/links");
      saveToken(token);
      kvLinks = data.links || [];
      kvCount.textContent = String(kvLinks.length);
      unlockApp();
      renderList();
      loadStaticLinks();
    } catch (err) {
      token = "";
      showBanner(loginError, err.message);
    } finally {
      unlockBtn.disabled = false;
      unlockBtn.textContent = "Unlock";
    }
  });

  hardReloadBtn.addEventListener("click", async () => {
    hardReloadBtn.disabled = true;
    hardReloadBtn.classList.add("spinning");
    hardReloadBtn.setAttribute("aria-label", "Updating app...");
    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k.startsWith("drrkm-maker-")).map((k) => caches.delete(k)));
      }
      if ("serviceWorker" in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
    } catch {}
    window.location.reload();
  });

  logoutBtn.addEventListener("click", () => lockApp());

  // Form events
  pasteBtn.addEventListener("click", async () => {
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== "function") {
      urlInput.focus();
      urlInput.select();
      showToast("Clipboard API unavailable — paste manually");
      return;
    }
    try {
      const raw = await navigator.clipboard.readText();
      const txt = (raw || "").trim();
      if (!txt) {
        urlInput.focus();
        showToast("Clipboard has no text");
        return;
      }
      // If clipboard contains a sentence with a URL, pull out the URL cleanly
      const urlMatch = txt.match(/https?:\/\/[^\s"'<>]+/i);
      urlInput.value = urlMatch ? urlMatch[0] : txt;
      showToast("Pasted from clipboard");
      aliasInput.focus();
    } catch {
      urlInput.focus();
      urlInput.select();
      showToast("Clipboard blocked — allow site permission or paste manually");
    }
  });

  randomBtn.addEventListener("click", () => {
    aliasInput.value = randomUniqueSlug(5);
    checkStaticConflict();
  });

  aliasInput.addEventListener("input", () => {
    const clean = sanitizeAliasLive(aliasInput.value);
    if (aliasInput.value !== clean) aliasInput.value = clean;
    checkStaticConflict();
  });

  const MAX_CUSTOM_TTL_SEC = 315360000;

  function computeCustomTtlSeconds() {
    const raw = customTtlVal.value.trim();
    if (!raw) return 0;
    const num = Number(raw);
    const unit = Number(customTtlUnit.value);
    if (!Number.isFinite(num) || num < 1 || !Number.isFinite(unit) || unit <= 0) {
      return 0;
    }
    const secs = Math.floor(num * unit);
    return Number.isFinite(secs) && secs > 0 ? secs : 0;
  }

  function updateCustomTtlPreview() {
    if (selectedTtl !== "custom") {
      customTtlPreview.textContent = "";
      return;
    }
    const secs = computeCustomTtlSeconds();
    if (secs > MAX_CUSTOM_TTL_SEC) {
      customTtlPreview.textContent = "Exceeds 10-year limit — enter a shorter duration.";
      return;
    }
    if (secs < 60) {
      customTtlPreview.textContent = "Enter 1 or more (max 10 years)";
      return;
    }
    const unitNames = {
      "60": ["minute", "minutes"],
      "3600": ["hour", "hours"],
      "86400": ["day", "days"],
    };
    const val = Number(customTtlVal.value.trim());
    const [sing, plur] = unitNames[customTtlUnit.value] || ["sec", "secs"];
    const unitLabel = val === 1 ? sing : plur;
    const expDate = new Date(Date.now() + secs * 1000);
    const dateStr = formatDateDDMMYYYY(expDate.toISOString());
    const timePart = secs < 86400
      ? `, ${String(expDate.getHours()).padStart(2, "0")}:${String(expDate.getMinutes()).padStart(2, "0")}`
      : "";
    customTtlPreview.textContent = `Expires ${dateStr}${timePart} (~${val} ${unitLabel})`;
  }

  function syncCustomTtlUi(focusInput = false) {
    const isCustom = selectedTtl === "custom";
    customTtlRow.classList.toggle("hidden", !isCustom);
    customTtlVal.disabled = !isCustom;
    customTtlUnit.disabled = !isCustom;
    customTtlVal.required = isCustom;
    if (!isCustom) {
      customTtlVal.value = "";
    }
    updateCustomTtlPreview();
    showBanner(formError, "");
    if (isCustom && focusInput) {
      customTtlVal.focus();
    }
  }

  function setSelectedTtl(val, focusCustom = false) {
    selectedTtl = String(val);
    ttlChips.querySelectorAll(".chip[data-ttl]").forEach((chip) => {
      const active = chip.dataset.ttl === selectedTtl;
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-checked", String(active));
    });
    syncCustomTtlUi(focusCustom);
  }

  ttlChips.addEventListener("click", (e) => {
    const chip = e.target.closest("button.chip[data-ttl]");
    if (!chip || chip.disabled) return;
    setSelectedTtl(chip.dataset.ttl, chip.dataset.ttl === "custom");
  });
  customTtlVal.addEventListener("input", () => {
    showBanner(formError, "");
    updateCustomTtlPreview();
  });
  customTtlUnit.addEventListener("change", () => {
    showBanner(formError, "");
    updateCustomTtlPreview();
  });
  setSelectedTtl("0", false);

  function resetEditMode() {
    editingAlias = null;
    editingExpiresAt = null;
    ttlKeepChip.classList.add("hidden");
    ttlKeepChip.disabled = true;
    ttlKeepChip.textContent = "Keep";
    formHeading.textContent = "Create Link";
    saveBtn.textContent = "Create & Copy";
    if (canShare) saveShareBtn.classList.remove("hidden");
    cancelEditBtn.classList.add("hidden");
    linkForm.reset();
    customTtlVal.value = "";
    customTtlUnit.value = "86400";
    setSelectedTtl("0", false);
    showBanner(conflictBanner, "");
    showBanner(formError, "");
  }

  cancelEditBtn.addEventListener("click", resetEditMode);

  saveBtn.addEventListener("click", () => {
    shareAfterSave = false;
  });

  saveShareBtn.addEventListener("click", () => {
    if (editingAlias) return;
    if (!linkForm.reportValidity()) return;
    shareAfterSave = true;
    linkForm.requestSubmit();
  });

  linkForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const doShare = shareAfterSave;
    shareAfterSave = false;
    showBanner(formError, "");

    let dest = urlInput.value.trim();
    if (!dest) return;
    if (!/^https?:\/\//i.test(dest)) {
      dest = "https://" + dest;
    }

    let parsedDest;
    try {
      parsedDest = new URL(dest);
      if (parsedDest.protocol !== "http:" && parsedDest.protocol !== "https:") {
        throw new Error("bad protocol");
      }
    } catch {
      showBanner(formError, "Please enter a valid http:// or https:// URL.");
      urlInput.focus();
      return;
    }
    const selfHost = new URL(BASE_URL).hostname.toLowerCase();
    const destHost = parsedDest.hostname.toLowerCase().replace(/\.+$/, "");
    if (destHost === selfHost || destHost.endsWith("." + selfHost)) {
      showBanner(
        formError,
        `Cannot shorten links pointing to ${selfHost} (prevents redirect loops and reserved routes).`
      );
      urlInput.focus();
      return;
    }
    dest = parsedDest.toString();

    const alias = finalizeAlias(aliasInput.value);
    const note = noteInput.value.trim();
    const isCustomTtl = selectedTtl === "custom";
    const preserveExpiry = selectedTtl === "keep";
    let ttlSeconds = 0;
    if (isCustomTtl) {
      ttlSeconds = computeCustomTtlSeconds();
      if (ttlSeconds < 60 || ttlSeconds > MAX_CUSTOM_TTL_SEC) {
        showBanner(formError, "Enter a custom expiry between 1 minute and 10 years.");
        customTtlVal.focus();
        return;
      }
    } else if (!preserveExpiry) {
      ttlSeconds = Number(selectedTtl) || 0;
    }
    const prevAlias = editingAlias;

    saveBtn.disabled = true;
    saveShareBtn.disabled = true;
    saveBtn.textContent = prevAlias ? "Saving..." : "Creating...";

    let urlToShare = "";
    let saved = false;
    let copied = false;
    try {
      const data = await apiFetch("/_api/links", {
        method: "POST",
        body: JSON.stringify({
          alias,
          previousAlias: prevAlias || "",
          url: dest,
          note,
          ttlSeconds,
          preserveExpiry,
          existingExpiresAt: preserveExpiry ? editingExpiresAt : null,
          overwrite: Boolean(prevAlias && alias === prevAlias),
        }),
      });

      saved = true;
      lastCreatedUrl = data.link.shortUrl;
      freshlyCreatedAlias = data.link.alias;
      resultUrl.textContent = lastCreatedUrl;
      resultUrl.href = lastCreatedUrl;
      resultBox.classList.add("visible");
      if (canShare) shareResultBtn.classList.remove("hidden");

      // Update local list immediately (avoids Cloudflare KV list() eventual-consistency lag)
      kvLinks = kvLinks.filter(
        (l) => l.alias !== data.link.alias && (!prevAlias || l.alias !== prevAlias)
      );
      kvLinks.unshift(data.link);
      kvCount.textContent = String(kvLinks.length);
      if (activeTab === "kv") renderList();

      copied = await copyText(lastCreatedUrl, "");
      resetEditMode();

      if (doShare && canShare) {
        urlToShare = lastCreatedUrl;
      }
    } catch (err) {
      showBanner(formError, err.message);
    } finally {
      saveBtn.disabled = false;
      saveShareBtn.disabled = false;
      saveBtn.textContent = editingAlias ? "Save Changes" : "Create & Copy";
    }

    if (urlToShare) {
      try {
        await navigator.share({ url: urlToShare });
      } catch (err) {
        if (!err || err.name !== "AbortError") {
          showToast(copied ? "Link saved & copied — tap Share below" : "Link saved — tap Share or Copy below");
        }
      }
    } else if (saved && !copied) {
      showToast("Link saved — tap Copy below");
    }
  });

  copyResultBtn.addEventListener("click", async () => {
    if (!lastCreatedUrl) return;
    if (await copyText(lastCreatedUrl)) flashCopied(copyResultBtn);
  });

  qrResultBtn.addEventListener("click", () => {
    if (lastCreatedUrl) openQr(lastCreatedUrl);
  });

  shareResultBtn.addEventListener("click", async () => {
    if (!lastCreatedUrl || !canShare) return;
    try {
      await navigator.share({ url: lastCreatedUrl });
    } catch {}
  });

  // Tabs & Search
  tabKv.addEventListener("click", () => {
    activeTab = "kv";
    tabKv.classList.add("active");
    tabKv.setAttribute("aria-selected", "true");
    tabStatic.classList.remove("active");
    tabStatic.setAttribute("aria-selected", "false");
    renderList();
  });

  tabStatic.addEventListener("click", () => {
    activeTab = "static";
    tabStatic.classList.add("active");
    tabStatic.setAttribute("aria-selected", "true");
    tabKv.classList.remove("active");
    tabKv.setAttribute("aria-selected", "false");
    renderList();
  });

  refreshBtn.addEventListener("click", async () => {
    refreshBtn.disabled = true;
    refreshBtn.classList.add("spinning");
    try {
      if (token) {
        await Promise.all([loadKvLinks(false), loadStaticLinks()]);
      } else {
        await loadStaticLinks();
      }
    } finally {
      refreshBtn.disabled = false;
      refreshBtn.classList.remove("spinning");
    }
  });

  searchInput.addEventListener("input", () => {
    clearSearchBtn.classList.toggle("hidden", searchInput.value.length === 0);
    renderList();
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    renderList();
    searchInput.focus();
  });

  function disarmDelete(btn = armedDeleteBtn) {
    if (!btn) return;
    clearTimeout(Number(btn.dataset.timer || 0));
    btn.dataset.timer = "";
    btn.dataset.armed = "";
    btn.textContent = "Del";
    btn.classList.remove("armed");
    if (armedDeleteBtn === btn) armedDeleteBtn = null;
  }

  document.addEventListener("pointerdown", (e) => {
    if (armedDeleteBtn && !armedDeleteBtn.contains(e.target)) disarmDelete();
  });

  function renderList() {
    disarmDelete();
    const q = searchInput.value.trim().toLowerCase();

    if (activeTab === "kv") {
      const filtered = kvLinks.filter((l) => {
        if (!q) return true;
        return (
          l.alias.toLowerCase().includes(q) ||
          l.url.toLowerCase().includes(q) ||
          (l.note || "").toLowerCase().includes(q)
        );
      });

      if (!filtered.length) {
        freshlyCreatedAlias = "";
        linksList.innerHTML = `<div class="empty">${
          kvLinks.length ? "No matching quick links." : "No private quick links yet. Create your first one!"
        }</div>`;
        return;
      }

      linksList.innerHTML = filtered
        .map((l) => {
          const created = formatShortDate(l.createdAt);
          const expires = l.expiresAt ? formatExpiryBadge(l.expiresAt) : "";
          const target = formatTargetParts(l.url);
          const isNew = Boolean(freshlyCreatedAlias && l.alias === freshlyCreatedAlias);
          return `
            <article class="item${isNew ? " item-new" : ""}" data-alias="${escapeHtml(l.alias)}">
              <div class="item-top">
                <a class="item-short" href="${escapeHtml(l.shortUrl)}" target="_blank" rel="noopener">/${escapeHtml(l.alias)}</a>
                <div class="item-pills">
                  ${l.note ? `<span class="pill pill-note">${escapeHtml(l.note)}</span>` : ""}
                  ${expires ? `<span class="pill pill-exp">${escapeHtml(expires)}</span>` : ""}
                  ${created ? `<span class="pill">${escapeHtml(created)}</span>` : ""}
                </div>
              </div>
              <div class="item-target drrkm-marquee" title="${escapeHtml(target.full)}">
                ${target.host ? `<span class="target-host">${escapeHtml(target.host)}</span>` : ""}${target.path ? `<span class="target-path">${escapeHtml(target.path)}</span>` : ""}
              </div>
              <div class="item-actions">
                <button class="btn btn-danger btn-card" type="button" data-action="delete" data-alias="${escapeHtml(l.alias)}">Del</button>
                <button class="btn btn-ghost btn-card" type="button" data-action="qr" data-url="${escapeHtml(l.shortUrl)}">QR</button>
                <button class="btn btn-ghost btn-card" type="button" data-action="edit" data-alias="${escapeHtml(l.alias)}">Edit</button>
                <button class="btn btn-copy btn-card" type="button" data-action="copy" data-url="${escapeHtml(l.shortUrl)}">Copy</button>
              </div>
            </article>
          `;
        })
        .join("");
      freshlyCreatedAlias = "";
      window.DRRKM_THEME.syncMarquees(linksList);
      return;
    }

    // Permanent links tab
    const filteredStatic = staticLinks.filter((r) => {
      if (!q) return true;
      return (
        r.path.toLowerCase().includes(q) ||
        r.target.toLowerCase().includes(q) ||
        r.section.toLowerCase().includes(q)
      );
    });

    if (!filteredStatic.length) {
      linksList.innerHTML = `<div class="empty">No matching permanent links.</div>`;
      return;
    }

    linksList.innerHTML = filteredStatic
      .map((r) => {
        const full = BASE_URL + r.path;
        const target = formatTargetParts(r.target);
        return `
          <article class="item">
            <div class="item-top">
              <a class="item-short" href="${escapeHtml(full)}" target="_blank" rel="noopener">${escapeHtml(r.path)}</a>
              <div class="item-pills">
                <span class="pill">${escapeHtml(r.section)}</span>
                <span class="pill">_redirects</span>
              </div>
            </div>
            <div class="item-target drrkm-marquee" title="${escapeHtml(target.full)}">
              ${target.host ? `<span class="target-host">${escapeHtml(target.host)}</span>` : ""}${target.path ? `<span class="target-path">${escapeHtml(target.path)}</span>` : ""}
            </div>
            <div class="item-actions item-actions--2">
              <button class="btn btn-ghost btn-card" type="button" data-action="qr" data-url="${escapeHtml(full)}">QR</button>
              <button class="btn btn-copy btn-card" type="button" data-action="copy" data-url="${escapeHtml(full)}">Copy</button>
            </div>
          </article>
        `;
      })
      .join("");
    window.DRRKM_THEME.syncMarquees(linksList);
  }

  // Delegate row button clicks
  linksList.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === "copy") {
      if (await copyText(btn.dataset.url)) flashCopied(btn);
      return;
    }

    if (action === "qr") {
      openQr(btn.dataset.url);
      return;
    }

    if (action === "edit") {
      const found = kvLinks.find((l) => l.alias === btn.dataset.alias);
      if (!found) return;
      editingAlias = found.alias;
      formHeading.textContent = "Edit /" + found.alias;
      saveBtn.textContent = "Save Changes";
      saveShareBtn.classList.add("hidden");
      cancelEditBtn.classList.remove("hidden");
      urlInput.value = found.url;
      aliasInput.value = found.alias;
      noteInput.value = found.note || "";
      customTtlVal.value = "";
      customTtlUnit.value = "86400";
      if (found.expiresAt && Date.parse(found.expiresAt) > Date.now()) {
        ttlKeepChip.classList.remove("hidden");
        ttlKeepChip.disabled = false;
        ttlKeepChip.textContent = `Keep · ${formatDateDDMMYYYY(found.expiresAt)}`;
        editingExpiresAt = found.expiresAt;
        setSelectedTtl("keep", false);
      } else {
        ttlKeepChip.classList.add("hidden");
        ttlKeepChip.disabled = true;
        ttlKeepChip.textContent = "Keep";
        editingExpiresAt = null;
        setSelectedTtl("0", false);
      }
      showBanner(formError, "");
      checkStaticConflict();
      window.scrollTo({ top: 0, behavior: isReducedMotion() ? "auto" : "smooth" });
      aliasInput.focus();
      aliasInput.select();
      return;
    }

    if (action === "delete") {
      if (btn.dataset.armed !== "1") {
        disarmDelete();
        armedDeleteBtn = btn;
        btn.dataset.armed = "1";
        btn.textContent = "Confirm?";
        btn.classList.add("armed");
        btn.dataset.timer = String(setTimeout(() => disarmDelete(btn), 3500));
        return;
      }
      clearTimeout(Number(btn.dataset.timer || 0));
      btn.dataset.timer = "";
      if (armedDeleteBtn === btn) armedDeleteBtn = null;
      const alias = btn.dataset.alias;
      btn.disabled = true;
      btn.textContent = "…";
      try {
        await apiFetch("/_api/links?alias=" + encodeURIComponent(alias), { method: "DELETE" });
        // Remove immediately from UI (avoids Cloudflare KV list() eventual-consistency ghost)
        kvLinks = kvLinks.filter((l) => l.alias !== alias);
        kvCount.textContent = String(kvLinks.length);
        if (activeTab === "kv") renderList();
        showToast("Deleted /" + alias);
        if (editingAlias === alias) resetEditMode();
      } catch (err) {
        showToast(err.message);
        disarmDelete(btn);
        btn.disabled = false;
      }
    }
  });

  // Boot
  (async function init() {
    loadStaticLinks();
    if (token) {
      unlockApp();
      await loadKvLinks(true);
    }
  })();
})();
