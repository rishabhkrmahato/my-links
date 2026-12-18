/* Obsidian Atelier — Depth-Layered "Beams & Nodes" Constellation Canvas */
(() => {
  const MAX_DPR = 2;
  const MOBILE_BREAKPOINT = 768;
  const WRAP_PAD = 28;
  const TIERS = {
    desktop: { farCount: 32, nearCount: 36 },
    mobile: { farCount: 12, nearCount: 16 },
  };
  const FOCAL_RATIO = 0.3;
  const FLANK_RATIO = 0.65;
  const MOUSE_MAX_DIST = 175;
  const MOUSE_MAX_ALPHA = 0.34;

  const PALETTES = {
    dark: {
      beamRgb: "244, 241, 234",
      vertexRgb: "244, 241, 234",
      focalCoreRgb: "255, 206, 148",
      focalHaloRgb: "234, 128, 48",
      nearBeamAlpha: 0.36,
      farBeamAlpha: 0.14,
      nearVertexAlpha: 0.62,
      farVertexAlpha: 0.28,
      nearFocalCoreAlpha: 0.98,
      farFocalCoreAlpha: 0.64,
      nearHaloAlpha: 0.56,
      farHaloAlpha: 0.28,
      focalBeamCap: 0.52,
    },
    light: {
      beamRgb: "76, 72, 65",
      vertexRgb: "76, 72, 65",
      focalCoreRgb: "143, 94, 50",
      focalHaloRgb: "168, 102, 42",
      nearBeamAlpha: 0.24,
      farBeamAlpha: 0.1,
      nearVertexAlpha: 0.5,
      farVertexAlpha: 0.22,
      nearFocalCoreAlpha: 0.94,
      farFocalCoreAlpha: 0.58,
      nearHaloAlpha: 0.32,
      farHaloAlpha: 0.16,
      focalBeamCap: 0.34,
    },
  };

  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
  const finePointerQuery = window.matchMedia
    ? window.matchMedia("(hover: hover) and (pointer: fine)")
    : null;

  const canvas = document.createElement("canvas");
  canvas.className = "bg-mesh";
  canvas.setAttribute("aria-hidden", "true");

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let isMobileTier = null;
  let farNodes = [];
  let nearNodes = [];
  let farLinkDist = 175;
  let nearLinkDist = 220;
  let rafId = null;
  let lastFrameTs = 0;
  let resizeTimer = null;
  let activeTheme = readTheme();

  const mouse = {
    x: 0,
    y: 0,
    active: false,
  };

  function readTheme() {
    if (window.DRRKM_THEME && typeof window.DRRKM_THEME.getTheme === "function") {
      return window.DRRKM_THEME.getTheme();
    }
    return document.documentElement.dataset.theme === "light" ? "light" : "dark";
  }

  function isReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function isFinePointer() {
    return Boolean(finePointerQuery && finePointerQuery.matches);
  }

  function isPaused() {
    return (
      document.hidden ||
      Boolean(document.body && document.body.classList.contains("modal-depth-open"))
    );
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function buildShuffledFlags(count, trueCount) {
    const flags = Array.from({ length: count }, (_, i) => i < trueCount);
    return shuffle(flags);
  }

  function buildInitialXs(count, w, mobileTier) {
    if (mobileTier) {
      return Array.from({ length: count }, () => Math.random() * w);
    }

    const flankCount = Math.round(count * FLANK_RATIO);
    const leftCount = Math.ceil(flankCount / 2);
    const rightCount = flankCount - leftCount;
    const xs = [];

    for (let i = 0; i < leftCount; i++) {
      xs.push(Math.random() * 0.24 * w);
    }
    for (let i = 0; i < rightCount; i++) {
      xs.push((0.76 + Math.random() * 0.24) * w);
    }
    for (let i = flankCount; i < count; i++) {
      xs.push((0.24 + Math.random() * 0.52) * w);
    }
    return shuffle(xs);
  }

  function makeLayerNodes(count, layer, w, h, mobileTier) {
    const isNear = layer === "near";
    const focalFlags = buildShuffledFlags(count, Math.round(count * FOCAL_RATIO));
    const xs = buildInitialXs(count, w, mobileTier);
    const minSpeed = isNear ? 0.16 : 0.1;
    const maxSpeed = isNear ? 0.26 : 0.16;
    const nodes = [];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
      const isFocal = focalFlags[i];
      const radius = isNear
        ? (isFocal ? 2.0 + Math.random() * 0.45 : 1.35 + Math.random() * 0.5)
        : (isFocal ? 1.35 + Math.random() * 0.35 : 0.95 + Math.random() * 0.4);

      nodes.push({
        x: xs[i],
        y: Math.random() * h,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: radius,
        focal: isFocal,
      });
    }
    return nodes;
  }

  function updateLinkThresholds(w, h, mobileTier) {
    const diag = Math.hypot(w, h);
    nearLinkDist = mobileTier
      ? Math.max(130, Math.min(168, Math.round(diag * 0.165)))
      : Math.max(200, Math.min(275, Math.round(diag * 0.145)));
    farLinkDist = Math.round(nearLinkDist * 0.8);
  }

  function seedNodes(w, h, mobileTier) {
    const tier = mobileTier ? TIERS.mobile : TIERS.desktop;
    farNodes = makeLayerNodes(tier.farCount, "far", w, h, mobileTier);
    nearNodes = makeLayerNodes(tier.nearCount, "near", w, h, mobileTier);
    updateLinkThresholds(w, h, mobileTier);
  }

  function wrapNode(n, w, h) {
    if (n.x < -WRAP_PAD) n.x = w + WRAP_PAD;
    else if (n.x > w + WRAP_PAD) n.x = -WRAP_PAD;
    if (n.y < -WRAP_PAD) n.y = h + WRAP_PAD;
    else if (n.y > h + WRAP_PAD) n.y = -WRAP_PAD;
  }

  function resizeCanvas(forceReseed = false) {
    const prevW = width;
    const prevH = height;
    width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1);
    height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 1);
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nextMobileTier = width <= MOBILE_BREAKPOINT;
    const tierChanged = nextMobileTier !== isMobileTier;
    isMobileTier = nextMobileTier;

    if (forceReseed || tierChanged || !farNodes.length || !nearNodes.length) {
      seedNodes(width, height, isMobileTier);
    } else {
      const sx = prevW ? width / prevW : 1;
      const sy = prevH ? height / prevH : 1;
      for (let i = 0; i < farNodes.length; i++) {
        farNodes[i].x *= sx;
        farNodes[i].y *= sy;
        wrapNode(farNodes[i], width, height);
      }
      for (let i = 0; i < nearNodes.length; i++) {
        nearNodes[i].x *= sx;
        nearNodes[i].y *= sy;
        wrapNode(nearNodes[i], width, height);
      }
      updateLinkThresholds(width, height, isMobileTier);
    }
  }

  function advanceLayer(nodes, dt) {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      wrapNode(n, width, height);
    }
  }

  function drawLayer(nodes, maxDist, layer, palette, allowMouseLinks) {
    const isNear = layer === "near";
    const maxBeamAlpha = isNear ? palette.nearBeamAlpha : palette.farBeamAlpha;
    const vertexAlpha = isNear ? palette.nearVertexAlpha : palette.farVertexAlpha;
    const focalCoreAlpha = isNear ? palette.nearFocalCoreAlpha : palette.farFocalCoreAlpha;
    const haloAlpha = isNear ? palette.nearHaloAlpha : palette.farHaloAlpha;
    const maxDistSq = maxDist * maxDist;
    const baseLineWidth = isNear ? 1.35 : 0.7;
    const focalLineWidth = isNear ? 1.65 : 0.9;

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > maxDistSq) continue;

        let alpha = (1 - Math.sqrt(distSq) / maxDist) * maxBeamAlpha;
        const dualFocal = a.focal && b.focal;
        if (dualFocal) {
          alpha = Math.min(palette.focalBeamCap, alpha * 1.25);
        }
        if (alpha <= 0.004) continue;

        ctx.lineWidth = dualFocal ? focalLineWidth : baseLineWidth;
        ctx.strokeStyle = `rgba(${palette.beamRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    if (allowMouseLinks && mouse.active) {
      const mouseDistSq = MOUSE_MAX_DIST * MOUSE_MAX_DIST;
      ctx.lineWidth = 1.35;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > mouseDistSq) continue;
        const alpha = (1 - Math.sqrt(distSq) / MOUSE_MAX_DIST) * MOUSE_MAX_ALPHA;
        if (alpha <= 0.004) continue;
        ctx.strokeStyle = `rgba(${palette.beamRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.focal) {
        const haloR = isNear ? n.r * 7.5 : n.r * 5.8;
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, haloR);
        grad.addColorStop(0, `rgba(${palette.focalHaloRgb}, ${haloAlpha})`);
        grad.addColorStop(0.45, `rgba(${palette.focalHaloRgb}, ${(haloAlpha * 0.34).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${palette.focalHaloRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${palette.focalCoreRgb}, ${focalCoreAlpha})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 1.15, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(${palette.vertexRgb}, ${vertexAlpha})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function renderFrame() {
    const palette = PALETTES[activeTheme] || PALETTES.dark;
    ctx.clearRect(0, 0, width, height);
    drawLayer(farNodes, farLinkDist, "far", palette, false);
    drawLayer(nearNodes, nearLinkDist, "near", palette, isFinePointer());
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrameTs = 0;
  }

  function tick(now) {
    if (isReducedMotion() || isPaused()) {
      stopLoop();
      return;
    }
    const dt = lastFrameTs ? Math.min(2.5, Math.max(0.2, (now - lastFrameTs) / 16.6667)) : 1;
    lastFrameTs = now;
    advanceLayer(farNodes, dt);
    advanceLayer(nearNodes, dt);
    renderFrame();
    rafId = requestAnimationFrame(tick);
  }

  function syncLoopState() {
    if (isReducedMotion() || isPaused()) {
      stopLoop();
      return;
    }
    if (rafId === null) {
      lastFrameTs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function refreshScene(forceReseed = false) {
    resizeCanvas(forceReseed);
    renderFrame();
    syncLoopState();
  }

  function mount() {
    if (!document.body) return;
    if (!canvas.parentNode) {
      document.body.insertBefore(canvas, document.body.firstChild);
    }

    refreshScene(true);

    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        refreshScene(false);
      }, 120);
    }, { passive: true });

    window.addEventListener("pointermove", (e) => {
      if (!isFinePointer() || e.pointerType !== "mouse") {
        mouse.active = false;
        return;
      }
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    }, { passive: true });

    document.documentElement.addEventListener("mouseleave", () => {
      mouse.active = false;
    }, { passive: true });

    window.addEventListener("blur", () => {
      mouse.active = false;
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        mouse.active = false;
        stopLoop();
      } else {
        syncLoopState();
      }
    });

    if (typeof MutationObserver === "function") {
      const bodyObserver = new MutationObserver(() => {
        syncLoopState();
      });
      bodyObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });
    }

    if (reducedMotionQuery) {
      const onMotionChange = () => {
        renderFrame();
        syncLoopState();
      };
      if (reducedMotionQuery.addEventListener) {
        reducedMotionQuery.addEventListener("change", onMotionChange);
      } else if (reducedMotionQuery.addListener) {
        reducedMotionQuery.addListener(onMotionChange);
      }
    }

    if (finePointerQuery) {
      const onPointerChange = () => {
        if (!isFinePointer()) {
          mouse.active = false;
        }
        renderFrame();
      };
      if (finePointerQuery.addEventListener) {
        finePointerQuery.addEventListener("change", onPointerChange);
      } else if (finePointerQuery.addListener) {
        finePointerQuery.addListener(onPointerChange);
      }
    }

    if (window.DRRKM_THEME && typeof window.DRRKM_THEME.onChange === "function") {
      window.DRRKM_THEME.onChange((theme) => {
        activeTheme = theme === "light" ? "light" : "dark";
        renderFrame();
      });
    }
  }

  if (document.body) {
    mount();
  } else {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  }
})();
