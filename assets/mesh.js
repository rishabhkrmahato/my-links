// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/my-links
/* Obsidian Atelier — Depth-Layered "Beams & Nodes" Constellation Canvas */
(() => {
  const MAX_DPR = 2;
  const MOBILE_BREAKPOINT = 768;
  const EDGE_PAD = 36;
  const ALPHA_BINS = 8;
  const HALO_SPRITE_SIZE = 64;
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
  let contextLost = false;
  let activeTheme = readTheme();
  let haloSprites = { near: null, far: null };

  const baseBuckets = Array.from({ length: ALPHA_BINS }, () => []);
  const focalBuckets = Array.from({ length: ALPHA_BINS }, () => []);
  const mouseBuckets = Array.from({ length: ALPHA_BINS }, () => []);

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
      contextLost ||
      document.hidden ||
      document.documentElement.classList.contains("vt-running") ||
      Boolean(document.body && document.body.classList.contains("modal-depth-open"))
    );
  }

  function makeHaloSprite(rgb, haloAlpha) {
    const sprite = document.createElement("canvas");
    sprite.width = HALO_SPRITE_SIZE;
    sprite.height = HALO_SPRITE_SIZE;
    const sctx = sprite.getContext("2d");
    if (!sctx) return null;
    const half = HALO_SPRITE_SIZE / 2;
    const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, `rgba(${rgb}, ${haloAlpha})`);
    grad.addColorStop(0.45, `rgba(${rgb}, ${(haloAlpha * 0.34).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, HALO_SPRITE_SIZE, HALO_SPRITE_SIZE);
    return sprite;
  }

  function buildHaloSprites(palette) {
    haloSprites = {
      near: makeHaloSprite(palette.focalHaloRgb, palette.nearHaloAlpha),
      far: makeHaloSprite(palette.focalHaloRgb, palette.farHaloAlpha),
    };
  }

  function clearBuckets(buckets) {
    for (let i = 0; i < ALPHA_BINS; i++) {
      buckets[i].length = 0;
    }
  }

  function strokeBuckets(buckets, rgb, maxAlpha, lineWidth) {
    ctx.lineWidth = lineWidth;
    for (let b = 0; b < ALPHA_BINS; b++) {
      const segs = buckets[b];
      if (!segs.length) continue;
      const alpha = ((b + 0.5) / ALPHA_BINS) * maxAlpha;
      if (alpha <= 0.004) continue;
      ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      for (let i = 0; i < segs.length; i += 4) {
        ctx.moveTo(segs[i], segs[i + 1]);
        ctx.lineTo(segs[i + 2], segs[i + 3]);
      }
      ctx.stroke();
    }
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

  function bounceNode(n, w, h) {
    const minX = -EDGE_PAD;
    const maxX = w + EDGE_PAD;
    const minY = -EDGE_PAD;
    const maxY = h + EDGE_PAD;
    if (n.x < minX) {
      n.x = minX;
      if (n.vx < 0) n.vx = -n.vx;
    } else if (n.x > maxX) {
      n.x = maxX;
      if (n.vx > 0) n.vx = -n.vx;
    }
    if (n.y < minY) {
      n.y = minY;
      if (n.vy < 0) n.vy = -n.vy;
    } else if (n.y > maxY) {
      n.y = maxY;
      if (n.vy > 0) n.vy = -n.vy;
    }
  }

  function reconcileLayer(nodes, targetCount, layer, w, h, mobileTier) {
    if (nodes.length > targetCount) {
      nodes.length = targetCount;
    } else if (nodes.length < targetCount) {
      const extras = makeLayerNodes(targetCount - nodes.length, layer, w, h, mobileTier);
      for (let i = 0; i < extras.length; i++) {
        nodes.push(extras[i]);
      }
    }
    const desiredFocal = Math.round(targetCount * FOCAL_RATIO);
    let currentFocal = 0;
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].focal) currentFocal++;
    }
    if (currentFocal < desiredFocal) {
      for (let i = nodes.length - 1; i >= 0 && currentFocal < desiredFocal; i--) {
        if (!nodes[i].focal) {
          nodes[i].focal = true;
          currentFocal++;
        }
      }
    } else if (currentFocal > desiredFocal) {
      for (let i = nodes.length - 1; i >= 0 && currentFocal > desiredFocal; i--) {
        if (nodes[i].focal) {
          nodes[i].focal = false;
          currentFocal--;
        }
      }
    }
  }

  function resizeCanvas(forceReseed = false) {
    const rect = canvas.getBoundingClientRect();
    const nextW = Math.max(1, Math.round(rect.width || window.innerWidth || document.documentElement.clientWidth || 1));
    const nextH = Math.max(1, Math.round(rect.height || window.innerHeight || document.documentElement.clientHeight || 1));
    const nextMaxDpr = !isFinePointer() && Math.max(nextW, nextH) >= 900 ? 1.5 : MAX_DPR;
    const nextDpr = Math.min(window.devicePixelRatio || 1, nextMaxDpr);
    const dprChanged = Math.abs(nextDpr - dpr) > 0.001;

    if (!forceReseed && width > 0 && height > 0 && !dprChanged) {
      const dw = Math.abs(nextW - width);
      const dh = Math.abs(nextH - height);
      if (dw < 2 && dh < 2) return false;
      if (!isFinePointer() && dw < 2 && dh < 160) return false;
    }

    const prevW = width;
    const prevH = height;
    width = nextW;
    height = nextH;
    dpr = nextDpr;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nextMobileTier = width <= MOBILE_BREAKPOINT;
    const tierChanged = isMobileTier !== null && nextMobileTier !== isMobileTier;
    isMobileTier = nextMobileTier;

    if (forceReseed || !farNodes.length || !nearNodes.length) {
      seedNodes(width, height, isMobileTier);
    } else {
      const sx = prevW ? width / prevW : 1;
      const sy = prevH ? height / prevH : 1;
      for (let i = 0; i < farNodes.length; i++) {
        farNodes[i].x *= sx;
        farNodes[i].y *= sy;
        bounceNode(farNodes[i], width, height);
      }
      for (let i = 0; i < nearNodes.length; i++) {
        nearNodes[i].x *= sx;
        nearNodes[i].y *= sy;
        bounceNode(nearNodes[i], width, height);
      }
      if (tierChanged) {
        const tier = isMobileTier ? TIERS.mobile : TIERS.desktop;
        reconcileLayer(farNodes, tier.farCount, "far", width, height, isMobileTier);
        reconcileLayer(nearNodes, tier.nearCount, "near", width, height, isMobileTier);
      }
      updateLinkThresholds(width, height, isMobileTier);
    }
    return true;
  }

  function advanceLayer(nodes, dt) {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      bounceNode(n, width, height);
    }
  }

  function drawLayer(nodes, maxDist, layer, palette, allowMouseLinks) {
    const isNear = layer === "near";
    const maxBeamAlpha = isNear ? palette.nearBeamAlpha : palette.farBeamAlpha;
    const vertexAlpha = isNear ? palette.nearVertexAlpha : palette.farVertexAlpha;
    const focalCoreAlpha = isNear ? palette.nearFocalCoreAlpha : palette.farFocalCoreAlpha;
    const maxDistSq = maxDist * maxDist;
    const baseLineWidth = isNear ? 1.35 : 0.7;
    const focalLineWidth = isNear ? 1.65 : 0.9;

    clearBuckets(baseBuckets);
    clearBuckets(focalBuckets);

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
          if (alpha <= 0.004) continue;
          const bin = Math.min(ALPHA_BINS - 1, Math.floor((alpha / palette.focalBeamCap) * ALPHA_BINS));
          focalBuckets[bin].push(a.x, a.y, b.x, b.y);
        } else {
          if (alpha <= 0.004) continue;
          const bin = Math.min(ALPHA_BINS - 1, Math.floor((alpha / maxBeamAlpha) * ALPHA_BINS));
          baseBuckets[bin].push(a.x, a.y, b.x, b.y);
        }
      }
    }

    strokeBuckets(baseBuckets, palette.beamRgb, maxBeamAlpha, baseLineWidth);
    strokeBuckets(focalBuckets, palette.beamRgb, palette.focalBeamCap, focalLineWidth);

    if (allowMouseLinks && mouse.active) {
      clearBuckets(mouseBuckets);
      const mouseDistSq = MOUSE_MAX_DIST * MOUSE_MAX_DIST;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > mouseDistSq) continue;
        const alpha = (1 - Math.sqrt(distSq) / MOUSE_MAX_DIST) * MOUSE_MAX_ALPHA;
        if (alpha <= 0.004) continue;
        const bin = Math.min(ALPHA_BINS - 1, Math.floor((alpha / MOUSE_MAX_ALPHA) * ALPHA_BINS));
        mouseBuckets[bin].push(n.x, n.y, mouse.x, mouse.y);
      }
      strokeBuckets(mouseBuckets, palette.beamRgb, MOUSE_MAX_ALPHA, 1.35);
    }

    const haloSprite = isNear ? haloSprites.near : haloSprites.far;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.focal) {
        const haloR = isNear ? n.r * 7.5 : n.r * 5.8;
        if (haloSprite) {
          ctx.drawImage(haloSprite, n.x - haloR, n.y - haloR, haloR * 2, haloR * 2);
        }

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
    if (contextLost || !width || !height) return;
    const palette = PALETTES[activeTheme] || PALETTES.dark;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
    const resized = resizeCanvas(forceReseed);
    if (resized || forceReseed) {
      renderFrame();
    }
    syncLoopState();
  }

  function mount() {
    if (!document.body) return;
    if (!canvas.parentNode) {
      document.body.insertBefore(canvas, document.body.firstChild);
    }

    buildHaloSprites(PALETTES[activeTheme] || PALETTES.dark);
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

    canvas.addEventListener("contextlost", (e) => {
      e.preventDefault();
      contextLost = true;
      mouse.active = false;
      stopLoop();
    });

    canvas.addEventListener("contextrestored", () => {
      contextLost = false;
      buildHaloSprites(PALETTES[activeTheme] || PALETTES.dark);
      resizeCanvas(false);
      renderFrame();
      syncLoopState();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        mouse.active = false;
        stopLoop();
      } else {
        renderFrame();
        syncLoopState();
      }
    });

    window.addEventListener("pageshow", (e) => {
      if (!e.persisted) return;
      mouse.active = false;
      renderFrame();
      syncLoopState();
    });

    if (typeof MutationObserver === "function") {
      const classObserver = new MutationObserver(() => {
        syncLoopState();
      });
      classObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });
      classObserver.observe(document.documentElement, {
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
        buildHaloSprites(PALETTES[activeTheme] || PALETTES.dark);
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
