// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/my-links
/* Pure-JS ISO/IEC 18004 QR Code Generator (Byte mode, EC Level H, V1–V10) */
(() => {
  const PARAMS = [
    null,
    [26, 17, 1, 9, 0, 0],     [44, 28, 1, 16, 0, 0],
    [70, 22, 2, 13, 0, 0],    [100, 16, 4, 9, 0, 0],
    [134, 22, 2, 11, 2, 12],  [172, 28, 4, 15, 0, 0],
    [196, 26, 4, 13, 1, 14],  [242, 26, 4, 14, 2, 15],
    [292, 24, 4, 12, 4, 13],  [346, 28, 6, 15, 2, 16],
  ];

  const ALIGN = [
    [], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
  ];

  const VER_INFO = { 7: 0x07c94, 8: 0x085bc, 9: 0x09a99, 10: 0x0a4d3 };
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);

  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  const gfMul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

  function rsEncode(data, ecLen) {
    let poly = [1];
    for (let i = 0; i < ecLen; i++) {
      const nxt = new Array(poly.length + 1).fill(0);
      const f = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        nxt[j] ^= poly[j];
        nxt[j + 1] ^= gfMul(poly[j], f);
      }
      poly = nxt;
    }
    const rem = new Array(ecLen).fill(0);
    for (const b of data) {
      const factor = b ^ rem.shift();
      rem.push(0);
      if (factor) {
        for (let i = 0; i < ecLen; i++) rem[i] ^= gfMul(poly[i + 1], factor);
      }
    }
    return rem;
  }

  function formatBits(mask) {
    const data = (0b10 << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >> 9) & 1) * 0x537);
    return ((data << 10) | rem) ^ 0x5412;
  }

  function encode(text) {
    const raw = new TextEncoder().encode(text);
    const n = raw.length;
    let ver = 0;
    for (let v = 1; v <= 10; v++) {
      const [, , g1b, g1d, g2b, g2d] = PARAMS[v];
      const cap = g1b * g1d + g2b * g2d;
      const cb = v < 10 ? 8 : 16;
      if (4 + cb + n * 8 <= cap * 8) {
        ver = v;
        break;
      }
    }
    if (!ver) throw new Error("URL too long for QR");

    const [, ecLen, g1b, g1d, g2b, g2d] = PARAMS[ver];
    const cap = g1b * g1d + g2b * g2d;
    const cb = ver < 10 ? 8 : 16;
    const bits = [];
    const push = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    push(0b0100, 4);
    push(n, cb);
    for (const b of raw) push(b, 8);
    push(0, Math.min(4, cap * 8 - bits.length));
    while (bits.length % 8) bits.push(0);

    const cw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      cw.push(v);
    }
    for (let tog = 0; cw.length < cap; tog ^= 1) cw.push(tog ? 0x11 : 0xec);

    const bData = [];
    const bEc = [];
    let idx = 0;
    for (let i = 0; i < g1b; i++) {
      const blk = cw.slice(idx, idx + g1d);
      idx += g1d;
      bData.push(blk);
      bEc.push(rsEncode(blk, ecLen));
    }
    for (let i = 0; i < g2b; i++) {
      const blk = cw.slice(idx, idx + g2d);
      idx += g2d;
      bData.push(blk);
      bEc.push(rsEncode(blk, ecLen));
    }

    const finalCw = [];
    const maxD = Math.max(...bData.map((b) => b.length));
    for (let i = 0; i < maxD; i++) {
      for (const b of bData) if (i < b.length) finalCw.push(b[i]);
    }
    for (let i = 0; i < ecLen; i++) {
      for (const b of bEc) finalCw.push(b[i]);
    }

    const size = 17 + 4 * ver;
    const grid = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const setFunc = (r, c, val) => {
      grid[r][c] = val ? 1 : 0;
      isFunc[r][c] = 1;
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r >= 0 && r < size && c >= 0 && c < size) {
            const inOut = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
            const onB = dr === 0 || dr === 6 || dc === 0 || dc === 6;
            const inC = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
            setFunc(r, c, inOut && (onB || inC));
          }
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    const pos = ALIGN[ver];
    if (pos.length) {
      const last = pos[pos.length - 1];
      for (const r0 of pos) {
        for (const c0 of pos) {
          if ((r0 === 6 && c0 === 6) || (r0 === 6 && c0 === last) || (r0 === last && c0 === 6)) continue;
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
              setFunc(r0 + dr, c0 + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
            }
          }
        }
      }
    }

    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        setFunc(8, i, 0);
        setFunc(i, 8, 0);
      }
    }
    for (let i = 0; i < 8; i++) {
      setFunc(8, size - 1 - i, 0);
      setFunc(size - 1 - i, 8, 0);
    }
    setFunc(size - 8, 8, 1);

    if (ver >= 7) {
      const vb = VER_INFO[ver];
      for (let i = 0; i < 18; i++) {
        const bit = (vb >> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setFunc(r, c, bit);
        setFunc(c, r, bit);
      }
    }

    const dataBits = [];
    for (const byte of finalCw) {
      for (let i = 7; i >= 0; i--) dataBits.push((byte >> i) & 1);
    }

    let bi = 0;
    let up = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = up ? size - 1 - step : step;
        for (let dc = 0; dc >= -1; dc--) {
          const c = col + dc;
          if (!isFunc[r][c]) grid[r][c] = bi < dataBits.length ? dataBits[bi++] : 0;
        }
      }
      up = !up;
    }

    const maskCond = (m, r, c) => {
      switch (m) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
        case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
        default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      }
    };

    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    ];

    const score = (mat) => {
      let pen = 0;
      let dark = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        dark += mat[r][0];
        for (let c = 1; c < size; c++) {
          dark += mat[r][c];
          if (mat[r][c] === mat[r][c - 1]) run++;
          else {
            if (run >= 5) pen += run - 2;
            run = 1;
          }
        }
        if (run >= 5) pen += run - 2;
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (mat[r][c] === mat[r - 1][c]) run++;
          else {
            if (run >= 5) pen += run - 2;
            run = 1;
          }
        }
        if (run >= 5) pen += run - 2;
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const v = mat[r][c];
          if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) pen += 3;
        }
      }
      pen += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
      return pen;
    };

    let bestMat = null;
    let bestPen = Infinity;
    for (let m = 0; m < 8; m++) {
      const mat = grid.map((row) => new Uint8Array(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && maskCond(m, r, c)) mat[r][c] ^= 1;
        }
      }
      const fb = formatBits(m);
      for (let i = 0; i < 15; i++) {
        const [r, c] = coords1[i];
        mat[r][c] = (fb >> (14 - i)) & 1;
      }
      for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = (fb >> (14 - i)) & 1;
      for (let i = 0; i < 8; i++) mat[8][size - 8 + i] = (fb >> (7 - i)) & 1;
      const p = score(mat);
      if (p < bestPen) {
        bestPen = p;
        bestMat = mat;
      }
    }
    return bestMat;
  }

  function traceRoundRect(ctx, x, y, w, h, radius) {
    const r = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawTrackedText(ctx, text, cx, cy, letterSpacing) {
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + letterSpacing * Math.max(0, chars.length - 1);
    const sample = ctx.measureText(text);
    const ascent = sample.actualBoundingBoxAscent || 0;
    const descent = sample.actualBoundingBoxDescent || 0;
    const baselineY = ascent || descent ? cy + (ascent - descent) / 2 : cy;

    let cursorX = cx - totalW / 2;
    ctx.textAlign = "left";
    ctx.textBaseline = ascent || descent ? "alphabetic" : "middle";
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], cursorX, baselineY);
      cursorX += widths[i] + letterSpacing;
    }
  }

  function drawToCanvas(canvas, text, opts = {}) {
    const {
      bg = "#FFFFFF",
      fg = "#0A0A0C",
      badge = "RKM",
      sizePx = 448,
    } = opts;

    const mat = encode(text);
    const n = mat.length;
    const quiet = 3;
    const total = n + quiet * 2;
    const scale = Math.max(2, Math.floor(sizePx / total));
    const actual = scale * total;

    canvas.width = actual;
    canvas.height = actual;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, actual, actual);

    const qrSpan = n * scale;
    const clearW = badge ? Math.floor(qrSpan * 0.26) : 0;
    const clearH = badge ? Math.floor(qrSpan * 0.16) : 0;
    const clearX = (actual - clearW) / 2;
    const clearY = (actual - clearH) / 2;

    const isFinder = (r, c) =>
      (r <= 6 && c <= 6) ||
      (r <= 6 && c >= n - 7) ||
      (r >= n - 7 && c <= 6);

    ctx.fillStyle = fg;
    const modRadius = scale * 0.22;

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!mat[r][c]) continue;
        const px = (c + quiet) * scale;
        const py = (r + quiet) * scale;
        if (badge && !isFinder(r, c)) {
          const overlapsBadge =
            px + scale > clearX &&
            px < clearX + clearW &&
            py + scale > clearY &&
            py < clearY + clearH;
          if (overlapsBadge) continue;
        }
        if (isFinder(r, c)) {
          ctx.fillRect(px, py, scale, scale);
        } else {
          traceRoundRect(ctx, px, py, scale, scale, modRadius);
          ctx.fill();
        }
      }
    }

    if (badge) {
      const label = String(badge).trim();
      if (label) {
        const haloPad = Math.max(2, Math.round(scale * 0.22));
        const pillW = Math.max(24, clearW - haloPad * 2);
        const pillH = Math.max(16, clearH - haloPad * 2);
        const pillX = (actual - pillW) / 2;
        const pillY = (actual - pillH) / 2;
        const pillR = Math.min(pillH / 2, Math.max(6, Math.round(pillH * 0.28)));

        traceRoundRect(ctx, clearX, clearY, clearW, clearH, pillR + haloPad);
        ctx.fillStyle = bg;
        ctx.fill();

        traceRoundRect(ctx, pillX, pillY, pillW, pillH, pillR);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(10, 10, 12, 0.16)";
        ctx.stroke();

        const fontSize = Math.max(10, Math.round(pillH * 0.48));
        const track = Math.max(1, Math.round(fontSize * 0.16));
        ctx.fillStyle = fg;
        ctx.font = `700 ${fontSize}px "JetBrains Mono", ui-monospace, Consolas, monospace`;
        drawTrackedText(ctx, label, actual / 2, actual / 2, track);
      }
    }
  }

  window.DRRKM_QR = { drawToCanvas };
})();
