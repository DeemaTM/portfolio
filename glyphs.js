"use strict";
// The big titles are real letterforms, and one population of characters lives
// inside them. It gathers into whichever title is on screen; it
// lets go when the title leaves and drifts on the current until the next one.
(() => {
  const { ascii, flow } = window, { reduce, small, pointer, COLORS, MONO } = ascii, rtl = document.documentElement.dir === "rtl";
  const canvas = document.getElementById("glyphs"), hero = document.getElementById("top");
  const LETTERS = rtl ? "ديمانعل01+*:/<>=#" : "DeemAlan01+*:/<>=", DIGITS = "0123456789", SET = LETTERS + DIGITS;
  const TINT = ["#EFE8FF", "#FFFFFF", "#E2FFFA", "#FFFFFF", "#F0D9C2"], UNIT = 9;
  const heads = [...document.querySelectorAll("[data-glyph]")].map((el) => ({ el, pts: [], w: 1, cell: 6, grip: 0 }));
  const MAX = small.matches ? 900 : 1700; let W = 0, H = 0, dpr = 1, atlas, aw, ah, born = 0, current = null, last = 0, lastY = scrollY, ready = false;
  const N = MAX, x = new Float32Array(N), y = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N), size = new Float32Array(N).fill(5), alpha = new Float32Array(N), chance = new Float32Array(N), order = new Float32Array(N), next = new Float32Array(N), ch = new Uint8Array(N), tint = new Uint8Array(N);

  function buildAtlas() {
    dpr = Math.min(small.matches ? 2 : 1.75, devicePixelRatio || 1); aw = Math.ceil(UNIT * 1.5 * dpr); ah = Math.ceil(UNIT * 2.1 * dpr); atlas = document.createElement("canvas"); atlas.width = aw * SET.length; atlas.height = ah * TINT.length;
    const c = atlas.getContext("2d"); c.font = "600 " + (UNIT / .6 * dpr).toFixed(1) + "px " + MONO; c.textAlign = "center"; c.textBaseline = "middle";
    TINT.forEach((color, r) => { c.fillStyle = color; [...SET].forEach((g, i) => c.fillText(g, (i + .5) * aw, (r + .5) * ah)); });
  }

  // Sample the letters of a real heading, in its own unscaled pixels.
  function sampleHead(h) {
    const el = h.el, w = el.offsetWidth, hh = el.offsetHeight; if (!w || !hh) return; const style = getComputedStyle(el), font = parseFloat(style.fontSize);
    const pad = Math.ceil(font * .45), z = Math.min(2, Math.max(1, dpr)), sheet = document.createElement("canvas"), c = sheet.getContext("2d", { willReadFrequently: true }); sheet.width = (w + pad * 2) * z; sheet.height = (hh + pad * 2) * z; c.setTransform(z, 0, 0, z, 0, 0); c.fillStyle = "#fff"; c.textBaseline = "alphabetic"; c.direction = rtl ? "rtl" : "ltr"; c.textAlign = "left";
    c.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily; try { c.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing; } catch {}
    const box = el.getBoundingClientRect(), k = box.width / w || 1, tall = box.height / (hh * k) || 1, walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange(), m = c.measureText("H"), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent;
    while (walk.nextNode()) {
      const node = walk.currentNode, text = node.textContent; let from = 0; // one draw per visual line
      const lineTop = (i) => { range.setStart(node, i); range.setEnd(node, i + 1); return range.getBoundingClientRect(); };
      while (from < text.length) {
        if (!text[from].trim()) { from++; continue; } const top = lineTop(from).top; let to = from + 1; while (to < text.length && (!text[to].trim() || Math.abs(lineTop(to).top - top) < 4)) to++;
        range.setStart(node, from); range.setEnd(node, to); const r = range.getBoundingClientRect(), ry = (r.top - box.top) / k / tall, rh = r.height / k / tall;
        c.fillText(text.slice(from, to).trimEnd(), (r.left - box.left) / k + pad, ry + (rh - up - down) / 2 + up + pad); from = to;
      }
    }
    const iw = sheet.width, ih = sheet.height, px = c.getImageData(0, 0, iw, ih).data, limit = MAX * .97, solid = (a, b) => px[(Math.min(ih - 1, Math.max(0, b * z | 0)) * iw + Math.min(iw - 1, Math.max(0, a * z | 0))) * 4 + 3] > 150; let cell = Math.max(5, Math.min(9.5, font / 19)), pts;
    do { // a character is placed only where it fits inside the stroke
      pts = []; const row = cell * 1.5, ex = cell * .3, ey = cell * .42; for (let b = row / 2; b < hh + pad * 2; b += row) for (let a = cell / 2; a < w + pad * 2; a += cell * 1.08) if (solid(a, b) && solid(a - ex, b - ey) && solid(a + ex, b - ey) && solid(a - ex, b + ey) && solid(a + ex, b + ey)) pts.push((a - pad) / w, (b - pad) / hh);
      cell *= 1.05;
    } while (pts.length / 2 > limit);
    // The letterform itself, in deep glass colours so the texture can glow in it.
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-in"; const tone = c.createLinearGradient(pad * z, 0, iw - pad * z, ih * .25), ends = rtl ? ["#3fc4b6", "#6f93e0", "#9f80f7"] : ["#9f80f7", "#6f93e0", "#3fc4b6"]; ends.forEach((q, i) => tone.addColorStop(i / 2, q)); c.fillStyle = tone; c.fillRect(0, 0, iw, ih);
    c.globalCompositeOperation = "source-atop"; const sheen = c.createLinearGradient(0, pad * z, 0, ih - pad * z); sheen.addColorStop(0, "rgba(255,255,255,.2)"); sheen.addColorStop(.5, "rgba(255,255,255,0)"); sheen.addColorStop(1, "rgba(16,15,22,.3)"); c.fillStyle = sheen; c.fillRect(0, 0, iw, ih); h.art = sheet; h.pad = pad; h.hh = hh;
    // Shuffle, so any subset is spread evenly over the word.
    for (let i = pts.length / 2 - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; for (const o of [0, 1]) { const t = pts[i * 2 + o]; pts[i * 2 + o] = pts[j * 2 + o]; pts[j * 2 + o] = t; } }
    h.pts = pts; h.cell = cell / 1.05; h.w = w;
  }

  // The name always fits its line, whatever font ends up being used.
  function fitName() { const h = heads[0].el, p = h.parentElement, room = p.clientWidth - parseFloat(getComputedStyle(p).paddingLeft) * 2; h.style.setProperty("--fit", 1); h.style.setProperty("--fit", Math.min(1, room * .985 / h.offsetWidth).toFixed(4)); }
  fitName();
  function resize() { fitName(); W = innerWidth; H = innerHeight; dpr = Math.min(small.matches ? 2 : 1.75, devicePixelRatio || 1); canvas.width = W * dpr; canvas.height = H * dpr; }

  const smooth = (v) => { const p = v < 0 ? 0 : v > 1 ? 1 : v; return p * p * (3 - 2 * p); };
  function choose() {
    let best = null, score = .02;
    for (const h of heads) {
      const b = h.el.getBoundingClientRect(); h.box = b; if (b.bottom < -40 || b.top > H + 40 || getComputedStyle(h.el).visibility === "hidden") { h.grip = 0; h.el.style.setProperty("--grip", 0); continue; }
      const c = (b.top + b.height / 2) / H; let g = smooth((c + .04) / .2) * smooth((1 - c) / .22);
      const stop = h.el.closest(".stop"); if (stop && !ascii.reduce.matches) g *= smooth((+stop.style.opacity || 0) * 1.5 - .3);
      if (h.el.id === "hero-name") g *= 1 - smooth((scrollY / H - .08) / .5);
      h.grip = g; h.el.style.setProperty("--grip", g.toFixed(3)); if (g > score) { score = g; best = h; }
    }
    return best;
  }

  const push = [[0, 0, 0], [0, 0, 0]], v = [0, 0];
  function draw(now) {
    const dt = Math.min(.034, (now - last) / 1000) || .016; last = now; const still = reduce.matches, age = still ? 99 : (now - born) / 1000, scrolled = scrollY - lastY; lastY = scrollY;
    const before = current; current = choose(); if (current !== before && current && !still) for (let i = 0; i < N; i++) next[i] = Math.random() * .6;
    const ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const h = current, pts = h?.pts || [], held = pts.length / 2, b = h?.box, grip = h ? h.grip : 0, scale = h ? b.width / h.w : 1, cell = (h?.cell || 6) * scale;
    const p0 = push[0], p1 = push[1], her = window.companionActs?.spot; p0[2] = pointer.active && !still ? (small.matches ? 40 : 62) : 0; p0[0] = pointer.x; p0[1] = pointer.y; p1[2] = her && !still ? her.r : 0; if (her) { p1[0] = her.x; p1[1] = her.y; }
    const energy = flow.energy, drift = still ? 0 : .34, spin = now / 1000;
    const form = still ? 1 : smooth((age - 1.7) / 1.9); // letterforms surface once the characters have found them
    for (const q of heads) if (q.grip > .01 && q.art) { const k = q.box.width / q.w, t = q.box.height / q.hh; ctx.globalAlpha = q.grip * form * .92; ctx.drawImage(q.art, q.box.left - q.pad * k, q.box.top - q.pad * t, q.box.width + q.pad * 2 * k, q.box.height + q.pad * 2 * t); }
    for (let i = 0; i < N; i++) {
      const f = i * 2, px = pts[f], on = i < held && chance[i] < grip * 1.12 && (age > 2.6 || age > .35 + px * 1.15 + chance[i] * .7 || still); if (next[i] > 0) next[i] -= dt;
      let want = 0, c = tint[i], digit = false, glow = false;
      if (on && !(next[i] > 0)) {
        let tx = b.left + px * b.width, ty = b.top + pts[f + 1] * b.height + Math.sin(spin * 1.1 + px * 9 + order[i] * 3) * cell * .16; y[i] -= scrolled;
        for (const [ax, ay, R] of push) { if (!R) continue; const dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy); if (d < R) { const s = Math.pow(1 - d / R, .75) * R * .34; tx += dx / (d || 1) * s; ty += dy / (d || 1) * s; digit = d < R * .7; } }
        if (still) { x[i] = tx; y[i] = ty; } else { const k = 95 + order[i] * 85; vx[i] += ((tx - x[i]) * k - vx[i] * 15) * dt; vy[i] += ((ty - y[i]) * k - vy[i] * 15) * dt; const sp = Math.hypot(vx[i], vy[i]); if (sp > 2600) { vx[i] *= 2600 / sp; vy[i] *= 2600 / sp; } x[i] += vx[i] * dt; y[i] += vy[i] * dt; }
        c = order[i] < .06 ? 4 : order[i] < .2 ? 3 : px + (order[i] - .5) * .34 > .56 ? 2 : order[i] > .72 ? 1 : 0; size[i] += (cell - size[i]) * (still ? 1 : .14); const pass = still ? 0 : window.world.at(x[i], y[i], now); glow = pass > .25; want = Math.min(1, .78 + .16 * Math.sin(spin * .7 + px * 7 + order[i] * 6) + pass * .6 + energy * .35);
      } else if (!still) {
        // Let go: carried by the same current that moves the background.
        flow.sample(x[i], y[i], v); vx[i] += (v[0] * 1.5 - vx[i]) * 2.4 * dt; vy[i] += (v[1] * 1.5 - vy[i]) * 2.4 * dt; x[i] += vx[i] * dt; y[i] += vy[i] * dt - scrolled * .25;
        if (x[i] < -12) x[i] = W + 10; else if (x[i] > W + 12) x[i] = -10; if (y[i] < -14) y[i] = H + 12; else if (y[i] > H + 14) y[i] = -12;
        want = i % 13 === 0 ? drift * (.4 + energy * .5) + window.world.at(x[i], y[i], now) * .5 : 0; if (age < 3 && scrollY < H * .3) want = (i % 3 ? .1 : .5) * Math.min(1, age); size[i] += (5.2 - size[i]) * .05;
      }
      alpha[i] += (want - alpha[i]) * (still ? 1 : want > alpha[i] ? .1 : .035); if (alpha[i] < .02) continue;
      if (digit) { if (ch[i] < LETTERS.length || Math.random() < .07) ch[i] = LETTERS.length + Math.random() * 10 | 0; c = 1; } else if (ch[i] >= LETTERS.length || Math.random() < .0035) ch[i] = Math.random() * LETTERS.length | 0;
      const s = size[i] / UNIT, dw = aw / dpr * s, dh = ah / dpr * s; ctx.globalAlpha = glow ? 1 : alpha[i]; ctx.drawImage(atlas, ch[i] * aw, (glow && !digit ? 3 : c) * ah, aw, ah, x[i] - dw / 2, y[i] - dh / 2, dw, dh);
    }
    if (age > 2.7) hero.classList.add("is-formed");
    ctx.globalAlpha = 1;
  }

  const frame = (t) => { requestAnimationFrame(frame); if (document.hidden || document.querySelector("dialog[open]:not(.guest)")) { last = t; return; } if (t - last < (small.matches ? 24 : 14)) return; draw(t); };
  const fonts = Promise.all([...new Set(heads.map((h) => getComputedStyle(h.el).fontWeight + " 80px " + getComputedStyle(h.el).fontFamily))].map((f) => document.fonts.load(f, rtl ? "ديما" : "DeemA")).concat(document.fonts.load('600 12px "IBM Plex Mono"', "DEEMA01")));
  setTimeout(() => hero.classList.add("is-formed"), 5000);
  Promise.race([fonts, new Promise((r) => setTimeout(r, 1800))]).catch(() => {}).then(() => {
    resize(); buildAtlas(); heads.forEach(sampleHead);
    for (let i = 0; i < N; i++) { x[i] = Math.random() * W; y[i] = Math.random() * H; chance[i] = Math.random(); order[i] = Math.random(); ch[i] = Math.random() * LETTERS.length | 0; tint[i] = Math.random() < .5 ? 0 : 2; }
    ready = true; document.documentElement.classList.add("glyphs-on"); born = last = performance.now();
    if (reduce.matches) { const paint = () => { lastY = scrollY; draw(performance.now()); }; paint(); let q = 0; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(() => { q = 0; paint(); }); }, { passive: true }); } else requestAnimationFrame(frame);
  });
  let timer = 0; const redo = () => { clearTimeout(timer); timer = setTimeout(() => { if (!ready) return; resize(); heads.forEach(sampleHead); if (reduce.matches) draw(performance.now()); }, 220); };
  addEventListener("resize", redo); document.fonts.addEventListener?.("loadingdone", redo);

  // ---------- the biography: letters step aside for her ----------
  const bio = document.getElementById("bio"), text = window.portfolio.profile.bio, stage = document.createElement("span"); stage.className = "bio-letters"; stage.setAttribute("aria-hidden", "true");
  const cells = []; // Arabic letters join, so there whole words move instead
  for (const word of text.split(" ")) { const w = document.createElement("span"); w.className = "w"; for (const part of rtl ? [word] : [...word]) { const s = document.createElement("span"); s.textContent = part; w.append(s); cells.push({ el: s, text: part, x: 0, y: 0, px: 0, py: 0, on: false }); } stage.append(w, " "); }
  bio.append(stage);
  function measure() { for (const c of cells) { c.el.style.cssText = ""; if (!rtl) c.el.textContent = c.text; } const b = bio.getBoundingClientRect(); const rs = cells.map((c) => c.el.getBoundingClientRect()); cells.forEach((c, i) => { c.x = rs[i].left - b.left + rs[i].width / 2; c.y = rs[i].top - b.top + rs[i].height / 2; c.half = rtl ? rs[i].width / 2 : 0; c.px = c.py = 0; if (!rtl) c.el.style.width = rs[i].width.toFixed(2) + "px"; }); }
  let vis = false, mt = 0; new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(bio); const track = document.getElementById("bio-track");
  const later = () => { clearTimeout(mt); mt = setTimeout(measure, 300); }; addEventListener("resize", later); document.fonts.ready.then(measure); document.fonts.addEventListener?.("loadingdone", later);
  if (reduce.matches) { cells.forEach((c) => c.el.classList.add("lit")); return; }
  const part = () => {
    requestAnimationFrame(part); if (!vis || document.hidden) return; const b = bio.getBoundingClientRect(), t = track.getBoundingClientRect(), lit = (innerHeight * .75 - t.top) / (t.height * .55) * cells.length, her = window.companionActs?.spot;
    const R = [her ? her.r * 1.12 : 0, pointer.active && !small.matches ? 74 : 0], X = [her ? her.x - b.left : 0, pointer.x - b.left], Y = [her ? her.y - b.top : 0, pointer.y - b.top];
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]; let tx = 0, ty = 0, hot = 0; for (let k = 0; k < 2; k++) { const r = R[k]; if (!r) continue; const dx = c.x - X[k], dy = c.y - Y[k], d = Math.hypot(dx, dy); if (d < r + c.half * .7) { const s = (r + c.half * .7 - d) * .92; tx += dx / (d || 1) * s; ty += dy / (d || 1) * s; hot = 1 - d / r; } }
      const quick = hot ? .24 : .075; c.px += (tx - c.px) * quick; c.py += (ty - c.py) * quick; const far = Math.abs(c.px) + Math.abs(c.py);
      if (far > .25 || c.on) { c.on = far > .25; c.el.style.transform = c.on ? "translate(" + c.px.toFixed(1) + "px," + c.py.toFixed(1) + "px) rotate(" + (c.px * .35).toFixed(1) + "deg)" : ""; }
      const moved = far > 9; if (moved !== !!c.moved) { c.moved = moved; c.el.classList.toggle("moved", moved); if (!rtl && !moved) c.el.textContent = c.text; } if (moved && !rtl && Math.random() < .09) c.el.textContent = DIGITS[Math.random() * 10 | 0];
      const l = i < lit; if (l !== !!c.lit) { c.lit = l; c.el.classList.toggle("lit", l); }
    }
  };
  requestAnimationFrame(part);
})();
