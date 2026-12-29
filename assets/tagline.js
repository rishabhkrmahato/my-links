// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/my-links
// Procedural human-typing tagline engine (grapheme-safe, 6.17s hold).
// Add or edit entries in TAGLINES below to automatically feed the randomized pool.
(() => {
  const TAGLINES = [
    "MBBS | Future MS OB-GYN | Forever curious",
    "Geek × Dr. | Self-taught tinkerer",
    "“ज़िंदगी नाइंसाफ़ है, शिकायत बेकार है।”",
    "Studying by day | Shipping by night",
    "Chef in the kitchen | Swimmer | Pro PC gamer",
  ];

  const EMOJI_POOL = [
    "✨", "⚡", "🔥", "👀", "🎯", "🤔", "😅", "😌", "😎", "🙂",
    "🙃", "💭", "☕", "🌙", "🌟", "🚀", "🧠", "📌", "🧭", "💡",
    "⏳", "🌊", "🩺", "💻", "💬", "🍳", "🎮", "🏊", "🎧", "📚",
  ];

  const taglineText = document.getElementById("taglineText");
  if (!taglineText) return;
  const qrModal = document.getElementById("qrModal");

  const lines = TAGLINES.map((s) => String(s).trim()).filter(Boolean);
  if (!lines.length) return;

  const reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isReducedMotion = () => Boolean(reducedMotionQuery && reducedMotionQuery.matches);

  const HOLD_MS = 6170;
  const QWERTY_NEIGHBORS = {
    q: "wa", w: "qeas", e: "wrds", r: "etfd", t: "rygf", y: "tuhg", u: "yijh", i: "uojk", o: "ipkl", p: "ol",
    a: "qwsz", s: "weadxz", d: "erfcxs", f: "rtgvcd", g: "tyhbvf", h: "yujnbg", j: "uikmnh", k: "iolmj", l: "opk",
    z: "asx", x: "zsdc", c: "xdfv", v: "cfgb", b: "vghn", n: "bhjm", m: "njk",
  };

  const segmenter = typeof Intl !== "undefined" && Intl.Segmenter
    ? new Intl.Segmenter("hi", { granularity: "grapheme" })
    : null;
  const toClusters = (s) => (segmenter ? Array.from(segmenter.segment(s), (x) => x.segment) : Array.from(s));
  const lineClusters = lines.map(toClusters);

  const rand = (min, max) => min + Math.random() * (max - min);
  const randInt = (min, max) => Math.floor(rand(min, max + 1));

  function getTypoOptions(clusters, i) {
    const ch = clusters[i];
    const opts = [];

    if (ch === "|") {
      opts.push({ kind: "pipe", wrong: ["\\"], consume: 1 });
    } else if (ch === "×") {
      opts.push({ kind: "times", wrong: ["x"], consume: 1 });
    } else if (ch === "-") {
      opts.push({ kind: "drop-dash", wrong: [], consume: 1 });
    } else if (ch === " ") {
      opts.push({ kind: "drop-sp", wrong: [], consume: 1 });
      opts.push({ kind: "dbl-sp", wrong: [" ", " "], consume: 1 });
    } else if (/[\u0900-\u097F]/.test(ch)) {
      if (ch.includes("\u093C")) {
        const stripped = ch.replace(/\u093C/g, "");
        if (stripped && stripped !== ch) {
          opts.push({ kind: "deva-nukta", wrong: [stripped], consume: 1 });
        }
      } else {
        const stripped = ch.replace(/[\u093E-\u094D\u0901-\u0903]+$/, "");
        if (stripped && stripped !== ch) {
          opts.push({ kind: "deva-matra", wrong: [stripped], consume: 1 });
        }
      }
    } else if (/^[A-Z]$/.test(ch)) {
      opts.push({ kind: "case", wrong: [ch.toLowerCase()], consume: 1 });
    } else if (/^[a-z]$/.test(ch)) {
      const neighbors = QWERTY_NEIGHBORS[ch];
      if (neighbors) {
        const pick = neighbors[randInt(0, neighbors.length - 1)];
        opts.push({ kind: `adj-${pick}`, wrong: [pick], consume: 1 });
      }
      const next = clusters[i + 1];
      if (next && /^[A-Za-z]$/.test(next) && next.toLowerCase() !== ch) {
        opts.push({ kind: "swap", wrong: [next, ch], consume: 2 });
      }
    }

    return opts;
  }

  let lastEmoji = "";
  let lastEmojiCount = -1;

  function pickEmoji(excludeSet) {
    const pool = EMOJI_POOL.filter((e) => e !== lastEmoji && !excludeSet.has(e));
    const pick = pool.length ? pool[randInt(0, pool.length - 1)] : EMOJI_POOL[randInt(0, EMOJI_POOL.length - 1)];
    lastEmoji = pick;
    return pick;
  }

  function emitEmojiHesitation(events, pos, clusters) {
    if (Math.random() < 0.65) {
      events.push({ type: "pause", ms: randInt(110, 240) });
    }
    let needSpaceBs = 0;
    if (pos === clusters.length && clusters[clusters.length - 1] !== " ") {
      events.push({ type: "char", ch: " " });
      needSpaceBs = 1;
    }
    const burst = Math.random() < 0.22 ? 2 : 1;
    const used = new Set();
    for (let k = 0; k < burst; k++) {
      const emoji = pickEmoji(used);
      used.add(emoji);
      events.push({ type: "char", ch: emoji });
    }
    events.push({ type: "pause", ms: randInt(320, 680) });
    for (let b = 0; b < burst + needSpaceBs; b++) {
      events.push({ type: "bs" });
    }
    events.push({ type: "pause", ms: randInt(90, 180) });
  }

  function buildEvents(clusters, lastSig) {
    const candidates = [];
    for (let i = 1; i <= clusters.length - 3; i++) {
      const opts = getTypoOptions(clusters, i);
      if (opts.length) candidates.push({ idx: i, opts });
    }

    const roll = Math.random();
    let targetCount = 1;
    if (roll < 0.22) {
      targetCount = 0;
    } else if (roll < 0.67) {
      targetCount = 1;
    } else if (roll < 0.95) {
      targetCount = clusters.length >= 20 ? 2 : 1;
    } else {
      targetCount = clusters.length >= 30 ? 3 : (clusters.length >= 20 ? 2 : 1);
    }

    if (targetCount === 0 && lastSig === "clean") {
      targetCount = 1;
    }

    let bestPicks = [];
    let bestSig = "clean";

    if (targetCount > 0 && candidates.length) {
      bestSig = "";
      for (let attempt = 0; attempt < 6; attempt++) {
        const pool = candidates.slice();
        const picks = [];

        while (pool.length && picks.length < targetCount) {
          const pIdx = randInt(0, pool.length - 1);
          const chosen = pool.splice(pIdx, 1)[0];
          if (picks.some((p) => Math.abs(p.idx - chosen.idx) < 5)) continue;
          const opt = chosen.opts[randInt(0, chosen.opts.length - 1)];
          picks.push({ idx: chosen.idx, ...opt });
        }

        picks.sort((a, b) => a.idx - b.idx);
        const sig = picks.map((p) => `${p.idx}:${p.kind}`).join("|");
        bestPicks = picks;
        bestSig = sig;
        if (sig !== lastSig) break;
      }
    }

    const typoPlans = bestPicks.map((mistake, m) => {
      const resumeFrom = mistake.idx + mistake.consume;
      const nextMistakeIdx = m + 1 < bestPicks.length ? bestPicks[m + 1].idx : clusters.length;
      const maxOvershoot = Math.min(3, Math.max(0, nextMistakeIdx - resumeFrom));
      const overshoot = maxOvershoot > 0 ? randInt(0, maxOvershoot) : 0;
      return { ...mistake, resumeFrom, overshoot };
    });

    const eRoll = Math.random();
    let emojiCount = eRoll < 0.25 ? 0 : eRoll < 0.80 ? 1 : 2;
    if (emojiCount === 0 && lastEmojiCount === 0) {
      emojiCount = 1;
    }
    lastEmojiCount = emojiCount;

    const emojiAnchors = [];
    if (emojiCount > 0) {
      const anchorPool = [];
      for (let pos = 2; pos <= clusters.length - 2; pos++) {
        if (clusters[pos - 1] !== " ") continue;
        const inTypoWindow = typoPlans.some(
          (t) => pos >= t.idx - 1 && pos <= t.idx + t.consume + t.overshoot + 1
        );
        if (!inTypoWindow) anchorPool.push(pos);
      }
      anchorPool.push(clusters.length);

      while (anchorPool.length && emojiAnchors.length < emojiCount) {
        const aIdx = randInt(0, anchorPool.length - 1);
        const chosenPos = anchorPool.splice(aIdx, 1)[0];
        if (emojiAnchors.some((p) => Math.abs(p - chosenPos) < 6)) continue;
        emojiAnchors.push(chosenPos);
      }
      emojiAnchors.sort((a, b) => a - b);
    }

    const events = [];
    let cursor = 0;
    let anchorIdx = 0;

    for (let m = 0; m < typoPlans.length; m++) {
      const mistake = typoPlans[m];
      while (anchorIdx < emojiAnchors.length && emojiAnchors[anchorIdx] < mistake.idx) {
        const pos = emojiAnchors[anchorIdx++];
        while (cursor < pos) {
          events.push({ type: "char", ch: clusters[cursor++] });
        }
        emitEmojiHesitation(events, pos, clusters);
      }
      while (cursor < mistake.idx) {
        events.push({ type: "char", ch: clusters[cursor++] });
      }

      for (const w of mistake.wrong) {
        events.push({ type: "char", ch: w });
      }

      for (let k = 0; k < mistake.overshoot; k++) {
        events.push({ type: "char", ch: clusters[mistake.resumeFrom + k] });
      }

      events.push({ type: "pause", ms: randInt(180, 420) });
      const bsCount = mistake.wrong.length + mistake.overshoot;
      for (let b = 0; b < bsCount; b++) {
        events.push({ type: "bs" });
      }
      events.push({ type: "pause", ms: randInt(90, 140) });
      cursor = mistake.idx;
    }

    while (anchorIdx < emojiAnchors.length) {
      const pos = emojiAnchors[anchorIdx++];
      while (cursor < pos) {
        events.push({ type: "char", ch: clusters[cursor++] });
      }
      emitEmojiHesitation(events, pos, clusters);
    }

    while (cursor < clusters.length) {
      events.push({ type: "char", ch: clusters[cursor++] });
    }

    return { events, sig: bestSig };
  }

  let bag = [];
  let lastLineIdx = -1;
  const lastSigByLine = new Map();

  function refillBag() {
    bag = Array.from({ length: lines.length }, (_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    if (lines.length > 1 && bag[0] === lastLineIdx) {
      [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
  }

  function drawNextLineIdx() {
    if (!bag.length) refillBag();
    const idx = bag.shift();
    lastLineIdx = idx;
    return idx;
  }

  let currentLineIdx = -1;
  let events = [];
  let eventIdx = 0;
  let typed = [];
  let deleteTotal = 1;
  let baseSpeed = 62;
  let phase = "boot"; // boot | typing | hold | deleting | gap
  let holdDeadline = 0;
  let remainingHoldMs = 0;
  let timer = null;
  let paused = false;

  const isBlocked = () => document.hidden || Boolean(qrModal && qrModal.classList.contains("open"));

  function render() {
    taglineText.textContent = typed.join("");
  }

  function pauseEngine() {
    if (paused) return;
    paused = true;
    clearTimeout(timer);
    timer = null;
    if (phase === "hold") {
      remainingHoldMs = Math.max(0, holdDeadline - Date.now());
    }
  }

  function schedule(fn, delay) {
    clearTimeout(timer);
    timer = null;
    if (isBlocked()) {
      pauseEngine();
      return;
    }
    paused = false;
    timer = setTimeout(() => {
      timer = null;
      if (isBlocked()) {
        pauseEngine();
        return;
      }
      fn();
    }, delay);
  }

  function charDelay(nextCh) {
    const extra = /[ |×\-]/.test(nextCh) ? randInt(60, 140) : 0;
    return Math.round(baseSpeed * rand(0.65, 1.35) + extra);
  }

  function startNextLine() {
    if (isReducedMotion()) {
      pauseEngine();
      taglineText.textContent = lines[0];
      return;
    }
    currentLineIdx = drawNextLineIdx();
    baseSpeed = rand(48, 78);
    const plan = buildEvents(lineClusters[currentLineIdx], lastSigByLine.get(currentLineIdx) || "");
    lastSigByLine.set(currentLineIdx, plan.sig);
    events = plan.events;
    eventIdx = 0;
    typed = [];
    phase = "typing";
    stepTyping();
  }

  function beginDelete() {
    phase = "deleting";
    deleteTotal = Math.max(1, typed.length);
    stepDelete();
  }

  function stepTyping() {
    const ev = events[eventIdx++];
    if (!ev) {
      phase = "hold";
      remainingHoldMs = HOLD_MS;
      holdDeadline = Date.now() + HOLD_MS;
      schedule(beginDelete, HOLD_MS);
      return;
    }

    if (ev.type === "char") {
      typed.push(ev.ch);
      render();
    } else if (ev.type === "bs") {
      typed.pop();
      render();
    } else if (ev.type === "pause") {
      schedule(stepTyping, ev.ms);
      return;
    }

    const peek = events[eventIdx];
    if (!peek) {
      phase = "hold";
      remainingHoldMs = HOLD_MS;
      holdDeadline = Date.now() + HOLD_MS;
      schedule(beginDelete, HOLD_MS);
      return;
    }
    if (peek.type === "pause") {
      eventIdx++;
      schedule(stepTyping, peek.ms);
    } else if (peek.type === "bs") {
      schedule(stepTyping, randInt(32, 62));
    } else {
      schedule(stepTyping, charDelay(peek.ch));
    }
  }

  function stepDelete() {
    if (typed.length > 0) {
      typed.pop();
      render();
      const progress = 1 - typed.length / deleteTotal;
      const delay = Math.round(28 - 14 * progress);
      schedule(stepDelete, delay);
      return;
    }
    phase = "gap";
    schedule(startNextLine, randInt(200, 320));
  }

  function resumeEngine() {
    if (isReducedMotion()) {
      pauseEngine();
      taglineText.textContent = lines[0];
      return;
    }
    if (isBlocked() || (!paused && timer !== null)) return;
    paused = false;
    if (phase === "hold") {
      const wait = Math.max(0, remainingHoldMs);
      holdDeadline = Date.now() + wait;
      schedule(beginDelete, wait);
    } else if (phase === "typing") {
      schedule(stepTyping, 80);
    } else if (phase === "deleting") {
      schedule(stepDelete, 40);
    } else {
      schedule(startNextLine, 120);
    }
  }

  window.DRRKM_TAGLINE = { pause: pauseEngine, resume: resumeEngine };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseEngine();
    else resumeEngine();
  });

  if (reducedMotionQuery) {
    const onMotionChange = () => {
      if (isReducedMotion()) {
        pauseEngine();
        taglineText.textContent = lines[0];
      } else {
        taglineText.textContent = "";
        typed = [];
        phase = "boot";
        schedule(startNextLine, 180);
      }
    };
    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", onMotionChange);
    } else if (reducedMotionQuery.addListener) {
      reducedMotionQuery.addListener(onMotionChange);
    }
  }

  if (isReducedMotion()) {
    taglineText.textContent = lines[0];
    paused = true;
    phase = "boot";
  } else {
    taglineText.textContent = "";
    typed = [];
    phase = "boot";
    schedule(startNextLine, 180);
  }
})();
