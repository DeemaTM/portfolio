"use strict";
// Hero: characters drift in, gather into the name, then stay alive under the
// pointer, wrapped in a small network of linked particles.
(() => {
  const { reduce, small, COLORS, MONO, fit, pointer } = window.ascii;
  const hero = document.getElementById("top"), canvas = document.getElementById("hero-canvas"), title = document.getElementById("hero-name");
  const lines = [...title.querySelectorAll("span")], rtl = document.documentElement.dir === "rtl";
  const GLYPHS = rtl ? "ديمانعل01+*:/<>=#" : "DEEMALN01+*:/<>=#%&";
  const PALETTE = [COLORS.purple, "#C4B2FF", COLORS.teal, COLORS.text, COLORS.sand];
  let box, cell = 8, glyphs = [], dots = [], atlas, aw = 0, ah = 0, dpr = 1, start = 0, formed = false, visible = true, raf = 0, last = 0, ready = false;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  function buildAtlas() {
    dpr = Math.min(2, devicePixelRatio || 1); aw = Math.ceil(cell * 1.5 * dpr); ah = Math.ceil(cell * 2.1 * dpr);
    atlas = document.createElement("canvas"); atlas.width = aw * GLYPHS.length; atlas.height = ah * PALETTE.length;
    const c = atlas.getContext("2d"); c.font = "600 " + (cell / .6 * dpr).toFixed(1) + "px " + MONO; c.textAlign = "center"; c.textBaseline = "middle";
    PALETTE.forEach((color, y) => { c.fillStyle = color; [...GLYPHS].forEach((g, x) => c.fillText(g, (x + .5) * aw, (y + .5) * ah)); });
  }

  // Sample the real heading, so the characters land exactly on the letters.
  function layout() {
    box = fit(canvas); if (!box) return;
    const style = getComputedStyle(title), size = parseFloat(style.fontSize), origin = canvas.getBoundingClientRect();
    cell = clamp(size / 27, 3.6, 8.5); buildAtlas();
    const m = document.createElement("canvas"); m.width = Math.ceil(box.w); m.height = Math.ceil(box.h);
    const c = m.getContext("2d", { willReadFrequently: true });
    c.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily; c.fillStyle = "#fff"; c.textBaseline = "alphabetic"; c.direction = rtl ? "rtl" : "ltr"; c.textAlign = "left";
    for (const line of lines) {
      const r = line.getBoundingClientRect(), text = line.textContent, t = c.measureText(text), up = t.fontBoundingBoxAscent, down = t.fontBoundingBoxDescent;
      const stretch = r.height / (line.offsetHeight || r.height); // phones use taller letters
      c.setTransform(1, 0, 0, stretch, 0, r.top - origin.top);
      c.fillText(text, r.left - origin.left, (r.height / stretch - up - down) / 2 + up);
    }
    const px = c.getImageData(0, 0, m.width, m.height).data, row = cell * 1.42, old = glyphs; glyphs = [];
    for (let y = row / 2; y < m.height; y += row) for (let x = cell / 2; x < m.width; x += cell) {
      if (px[((y | 0) * m.width + (x | 0)) * 4 + 3] < 120) continue;
      const n = glyphs.length, prev = old[n], f = x / box.w, a = Math.random() * 6.28;
      glyphs.push({ tx: x, ty: y, x: prev ? prev.x : x, y: prev ? prev.y : y,
        sx: Math.random() * box.w, sy: Math.random() * box.h, a, wait: Math.random() * .7 + f * .75, g: Math.random() * GLYPHS.length | 0,
        c: Math.random() < .07 ? 4 : Math.random() < .16 ? 3 : f + (Math.random() - .5) * .35 > .56 ? 2 : Math.random() < .3 ? 1 : 0, swap: Math.random() * 6 });
    }
    const count = small.matches ? 26 : Math.min(84, box.w * box.h / 14000 | 0);
    if (dots.length !== count) dots = Array.from({ length: count }, () => ({ x: Math.random() * box.w, y: Math.random() * box.h, vx: (Math.random() - .5) * 14, vy: (Math.random() - .5) * 14, c: Math.random() < .5 ? COLORS.purple : COLORS.teal }));
  }

  function network(ctx, px, py, near, dt, alpha) {
    const reach = small.matches ? 92 : 138;
    for (const d of dots) {
      if (near) { const dx = px - d.x, dy = py - d.y, l = Math.hypot(dx, dy) || 1; if (l < 240) { d.vx += dx / l * 16 * dt; d.vy += dy / l * 16 * dt; } }
      const s = Math.hypot(d.vx, d.vy); if (s > 30) { d.vx *= 30 / s; d.vy *= 30 / s; }
      d.x = (d.x + d.vx * dt + box.w) % box.w; d.y = (d.y + d.vy * dt + box.h) % box.h;
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j], dx = a.x - b.x, dy = a.y - b.y, l = dx * dx + dy * dy;
        if (l > reach * reach) continue;
        ctx.globalAlpha = (1 - Math.sqrt(l) / reach) * .3 * alpha; ctx.strokeStyle = a.c; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      if (near) { const l = Math.hypot(a.x - px, a.y - py); if (l < 190) { ctx.globalAlpha = (1 - l / 190) * .6 * alpha; ctx.strokeStyle = COLORS.teal; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(px, py); ctx.stroke(); } }
      ctx.globalAlpha = .75 * alpha; ctx.fillStyle = a.c; ctx.fillRect(a.x - 1.2, a.y - 1.2, 2.4, 2.4);
    }
  }

  function reveal() { if (formed) return; formed = true; hero.classList.add("is-formed"); }

  function draw(now) {
    if (!box || !atlas) return;
    const { ctx } = box, dt = Math.min(.05, (now - last) / 1000); last = now;
    const time = reduce.matches ? 99 : (now - start) / 1000, r = canvas.getBoundingClientRect();
    const px = pointer.x - r.left, py = pointer.y - r.top, near = !reduce.matches && pointer.active && py > -60 && py < box.h + 60;
    ctx.clearRect(0, 0, box.w, box.h);
    network(ctx, px, py, near, dt, clamp(time / 1.4));
    const dw = aw / dpr, dh = ah / dpr, wave = (time * 260) % (box.w * 1.9);
    for (const g of glyphs) {
      const k = clamp((time - .25 - g.wait) / 1.15), e = 1 - Math.pow(1 - k, 4);
      let tx = g.tx, ty = g.ty, hot = false;
      if (near && e > .9) {
        const dx = tx - px, dy = ty - py, d = Math.hypot(dx, dy), R = 105;
        if (d < R) { const f = Math.pow(1 - d / R, 2) * 46; tx += dx / (d || 1) * f; ty += dy / (d || 1) * f; hot = true; }
      }
      if (e < 1) {
        const o = (1 - e), sx = g.sx + Math.cos(g.a + time) * 34, sy = g.sy + Math.sin(g.a + time * 1.2) * 34;
        g.x = sx + (tx - sx) * e + Math.sin(e * 5 + g.a) * o * 46; g.y = sy + (ty - sy) * e + Math.cos(e * 5 + g.a) * o * 46;
      } else { g.x += (tx - g.x) * .16; g.y += (ty - g.y) * .16; }
      g.swap -= dt; if (g.swap < 0 || (hot && Math.random() < .08)) { g.g = Math.random() * GLYPHS.length | 0; g.swap = 1.2 + Math.random() * 7; }
      const shine = Math.abs(g.tx + g.ty * .5 - wave) < 46;
      ctx.globalAlpha = clamp((time - g.wait * .45) / .5) * (k < 1 ? .45 + .5 * e : shine || hot ? 1 : .9);
      ctx.drawImage(atlas, g.g * aw, (hot ? 2 : shine ? 3 : g.c) * ah, aw, ah, g.x - dw / 2, g.y - dh / 2, dw, dh);
    }
    // Cursor that closes the line once the name is in place.
    if (time > 2.3) {
      reveal();
      if (reduce.matches || (time * 1.7 | 0) % 2 === 0) {
        const l = lines[lines.length - 1].getBoundingClientRect(), s = parseFloat(getComputedStyle(title).fontSize);
        const w = s * .07, x = rtl ? l.left - r.left - w * 2.2 : l.right - r.left + w * 1.2;
        ctx.globalAlpha = .95; ctx.fillStyle = COLORS.teal; ctx.fillRect(x, l.top - r.top + l.height * .2, w, l.height * .66);
      }
    }
    ctx.globalAlpha = 1;
  }

  let skip = 0;
  function tick(now) {
    raf = 0; if (!visible || document.hidden) return;
    // After the name has formed, half rate is enough unless the pointer is here.
    skip ^= 1; const calm = formed && (small.matches || pointer.y > innerHeight * .95);
    if (!calm || skip) draw(now);
    raf = requestAnimationFrame(tick);
  }
  function wake() {
    if (!ready) return;
    if (reduce.matches) { draw(performance.now()); reveal(); return; }
    if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  setTimeout(reveal, 4200); // never leave the text hidden if something stalls
  const fonts = Promise.all([document.fonts.load("700 80px " + getComputedStyle(title).fontFamily, title.textContent), document.fonts.load('600 12px "IBM Plex Mono"', "DEEMA01")]);
  Promise.race([fonts, new Promise((r) => setTimeout(r, 1600))]).catch(() => {}).then(() => {
    layout(); ready = true;
    let seen = false; try { seen = sessionStorage.getItem("intro") === "1"; sessionStorage.setItem("intro", "1"); } catch {}
    start = performance.now() - (seen || scrollY > 60 ? 1500 : 0); hero.classList.add("is-live"); wake();
  });
  document.fonts.addEventListener?.("loadingdone", () => { if (ready) { layout(); wake(); } });
  new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; wake(); }).observe(hero);
  document.addEventListener("visibilitychange", wake); reduce.addEventListener("change", wake);
  let timer = 0; new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { if (ready) { layout(); wake(); } }, 160); }).observe(hero);
})();
