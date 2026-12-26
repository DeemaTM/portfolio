"use strict";
// Shared character-drawing engine: turns any drawing or image into text on a
// canvas. Used by the background, covers, illustrations and lab experiments.
window.ascii = (() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 760px)");
  const COLORS = { purple: "#A78BFA", teal: "#43D6C5", brown: "#98765D", sand: "#C9A98E", text: "#EAE5F2", bg: "#100F16", bg2: "#191620" };
  const MONO = '"IBM Plex Mono", Consolas, monospace';
  const RAMP = " .:-=+*#%@";
  const TAU = Math.PI * 2;

  // Size a canvas to its CSS box. Returns null when it has no size yet.
  function fit(canvas, maxDpr = 2) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return null;
    const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  // Draw whatever `paint` paints as characters. `paint` works in normal pixels.
  const small2d = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  function toText(ctx, w, h, cell, paint, opts = {}) {
    const ramp = opts.ramp || RAMP, row = cell * 1.72;
    const cols = Math.max(1, Math.ceil(w / cell)), rows = Math.max(1, Math.ceil(h / row));
    const c = small2d.canvas;
    c.width = cols; c.height = rows;
    small2d.setTransform(cols / (cols * cell), 0, 0, rows / (rows * row), 0, 0);
    small2d.imageSmoothingQuality = "high";
    paint(small2d);
    const px = small2d.getImageData(0, 0, cols, rows).data;
    ctx.font = "500 " + (cell / .6).toFixed(2) + "px " + MONO;
    ctx.textBaseline = "top"; ctx.textAlign = "left"; ctx.direction = "ltr";
    const lift = opts.lift ?? 1.35, floor = opts.floor ?? 0;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4, r = px[i], g = px[i + 1], b = px[i + 2];
      const lum = Math.max(floor, (r * .3 + g * .59 + b * .11) / 255);
      const ch = ramp[Math.min(ramp.length - 1, Math.floor(Math.pow(lum, .8) * ramp.length))];
      if (ch === " ") continue;
      ctx.fillStyle = "rgb(" + Math.min(255, r * lift + 26 | 0) + "," + Math.min(255, g * lift + 22 | 0) + "," + Math.min(255, b * lift + 34 | 0) + ")";
      ctx.fillText(ch, x * cell, y * row);
    }
  }

  // Run fn(now, dt) at a capped rate, only while the element is on screen.
  function loop(el, fps, fn) {
    let visible = false, id = 0, last = 0;
    const step = (now) => {
      id = 0;
      if (!visible || document.hidden) return;
      if (now - last >= 1000 / fps - 3) { fn(now, Math.min(.1, (now - last) / 1000)); last = now; }
      id = requestAnimationFrame(step);
    };
    const wake = () => {
      if (reduce.matches) { if (visible) fn(1400, 0); return; }
      if (visible && !id) id = requestAnimationFrame(step);
    };
    new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: "80px" }).observe(el);
    document.addEventListener("visibilitychange", wake);
    addEventListener("resize", () => { if (reduce.matches) wake(); });
    return { wake };
  }

  const pointer = { x: innerWidth / 2, y: innerHeight / 2, active: false };
  addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });

  // ---------- illustrations ----------
  // Each paints on a black stage of w x h. look = {x,y} from -1 to 1, spin in radians.
  const scenes = {
    eye(c, w, h, t, look) {
      const s = Math.min(w / 2.5, h / 1.7), cx = w / 2, cy = h / 2;
      const blink = Math.max(.06, 1 - Math.pow(Math.max(0, Math.sin(t * .9)), 60));
      c.save(); c.translate(cx, cy);
      for (let i = 3; i > 0; i--) {
        c.strokeStyle = i % 2 ? "#5b4a86" : "#2c6f69"; c.lineWidth = s * .025;
        c.beginPath(); c.ellipse(0, 0, s * (1 + i * .08), s * (.62 + i * .075), 0, 0, TAU); c.stroke();
      }
      c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 1.1 * blink, s, 0); c.quadraticCurveTo(0, s * 1.1 * blink, -s, 0); c.closePath();
      c.fillStyle = "#3d3752"; c.fill(); c.strokeStyle = "#EAE5F2"; c.lineWidth = s * .045; c.stroke(); c.clip();
      const ix = look.x * s * .32, iy = look.y * s * .14, g = c.createRadialGradient(ix, iy, s * .1, ix, iy, s * .46);
      g.addColorStop(0, "#43D6C5"); g.addColorStop(.55, "#A78BFA"); g.addColorStop(1, "#4b3b80");
      c.fillStyle = g; c.beginPath(); c.arc(ix, iy, s * .46, 0, TAU); c.fill();
      c.strokeStyle = "#1b1530"; c.lineWidth = s * .02;
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + t * .15; c.beginPath(); c.moveTo(ix + Math.cos(a) * s * .24, iy + Math.sin(a) * s * .24); c.lineTo(ix + Math.cos(a) * s * .46, iy + Math.sin(a) * s * .46); c.stroke(); }
      c.fillStyle = "#000"; c.beginPath(); c.arc(ix, iy, s * (.19 + Math.sin(t) * .012), 0, TAU); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(ix - s * .14, iy - s * .15, s * .075, 0, TAU); c.fill();
      c.restore();
    },
    headset(c, w, h, t, look) {
      const s = Math.min(w / 2.7, h / 1.9), sway = look.x * .12;
      c.save(); c.translate(w / 2 + look.x * s * .1, h / 2 + s * .12 + Math.sin(t * 1.1) * s * .03); c.transform(1, sway * .4, 0, 1, 0, 0);
      c.strokeStyle = "#98765D"; c.lineWidth = s * .15;
      c.beginPath(); c.ellipse(0, -s * .1, s * 1.08, s * .72, 0, Math.PI * 1.02, Math.PI * 1.98); c.stroke();
      c.strokeStyle = "#6f5544"; c.lineWidth = s * .1; c.beginPath(); c.moveTo(0, -s * .82); c.lineTo(0, -s * .4); c.stroke();
      const g = c.createLinearGradient(-s, -s * .4, s, s * .5); g.addColorStop(0, "#A78BFA"); g.addColorStop(1, "#4d3f8a");
      c.fillStyle = g; c.beginPath(); c.roundRect(-s, -s * .42, s * 2, s * .98, s * .3); c.fill();
      c.fillStyle = "#12101c"; c.beginPath(); c.roundRect(-s * .84, -s * .28, s * 1.68, s * .68, s * .2); c.fill();
      c.save(); c.clip();
      const p = ((t * .35) % 1.6 - .3) * s * 2 - s, l = c.createLinearGradient(p - s * .35, 0, p + s * .35, s * .25);
      l.addColorStop(0, "#43D6C500"); l.addColorStop(.5, "#43D6C5"); l.addColorStop(1, "#43D6C500");
      c.fillStyle = l; c.fillRect(-s, -s, s * 2, s * 2);
      c.fillStyle = "#c9fff7"; for (const x of [-.42, .42]) { c.beginPath(); c.arc(x * s + look.x * s * .08, s * .05 + look.y * s * .06, s * .1, 0, TAU); c.fill(); }
      c.restore();
      c.fillStyle = "#000"; c.beginPath(); c.moveTo(-s * .22, s * .58); c.quadraticCurveTo(0, s * .28, s * .22, s * .58); c.fill();
      c.restore();
    },
    robot(c, w, h, t, look) {
      const s = Math.min(w / 2.5, h / 2.75), bob = Math.sin(t * 1.6) * s * .035;
      c.save(); c.translate(w / 2, h / 2 + s * .1 + bob);
      c.strokeStyle = "#98765D"; c.lineWidth = s * .07; c.beginPath(); c.moveTo(0, -s * .85); c.lineTo(0, -s * 1.1); c.stroke();
      c.fillStyle = Math.sin(t * 3) > 0 ? "#43D6C5" : "#20635c"; c.beginPath(); c.arc(0, -s * 1.17, s * .1, 0, TAU); c.fill();
      c.save(); c.translate(look.x * s * .05, 0); c.rotate(look.x * .05);
      c.fillStyle = "#7d68c4"; c.beginPath(); c.roundRect(-s * .92, -s * .5, s * .2, s * .4, s * .06); c.roundRect(s * .72, -s * .5, s * .2, s * .4, s * .06); c.fill();
      const g = c.createLinearGradient(0, -s * .85, 0, s * .2); g.addColorStop(0, "#c5b2ff"); g.addColorStop(1, "#6a55b5");
      c.fillStyle = g; c.beginPath(); c.roundRect(-s * .74, -s * .85, s * 1.48, s * 1.05, s * .24); c.fill();
      c.fillStyle = "#0b0a12"; c.beginPath(); c.roundRect(-s * .56, -s * .66, s * 1.12, s * .68, s * .16); c.fill();
      const lid = Math.sin(t * 1.3) > .985 ? .12 : 1; c.fillStyle = "#6ff5e4";
      for (const x of [-.26, .26]) { c.beginPath(); c.ellipse(x * s + look.x * s * .1, -s * .38 + look.y * s * .07, s * .11, s * .15 * lid, 0, 0, TAU); c.fill(); }
      c.strokeStyle = "#6ff5e4"; c.lineWidth = s * .05; c.beginPath(); c.arc(look.x * s * .08, -s * .17, s * .13, .15 * Math.PI, .85 * Math.PI); c.stroke();
      c.restore();
      c.fillStyle = "#98765D"; c.beginPath(); c.roundRect(-s * .48, s * .32, s * .96, s * .72, s * .14); c.fill();
      c.fillStyle = "#1a1420"; c.beginPath(); c.roundRect(-s * .3, s * .46, s * .6, s * .3, s * .05); c.fill();
      c.fillStyle = "#43D6C5"; for (let i = 0; i < 5; i++) { const b = (.25 + .75 * Math.abs(Math.sin(t * 2.2 + i))) * s * .2; c.fillRect(-s * .24 + i * s * .105, s * .71 - b, s * .06, b); }
      c.strokeStyle = "#7d68c4"; c.lineWidth = s * .13; c.lineCap = "round";
      c.beginPath(); c.moveTo(-s * .55, s * .45); c.lineTo(-s * .85, s * .85); c.stroke();
      c.beginPath(); c.moveTo(s * .55, s * .45); c.lineTo(s * .86, s * .22); c.lineTo(s * (.98 + Math.sin(t * 4) * .09), -s * .04 + s * .02); c.stroke();
      c.restore();
    },
    torus(c, w, h, t, look, spin = 0) {
      const s = Math.min(w, h) * .3, A = t * .5 + look.y * .8, B = t * .28 + spin, ca = Math.cos(A), sa = Math.sin(A), cb = Math.cos(B), sb = Math.sin(B);
      const pts = [];
      for (let u = 0; u < TAU; u += .16) for (let v = 0; v < TAU; v += .085) {
        const cu = Math.cos(u), su = Math.sin(u), cv = Math.cos(v), sv = Math.sin(v), R = 1.15 + .48 * cu;
        let x = R * cv, y = R * sv, z = .48 * su, nx = cu * cv, ny = cu * sv, nz = su, y2 = y * ca - z * sa, z2 = y * sa + z * ca, ny2 = ny * ca - nz * sa, nz2 = ny * sa + nz * ca;
        const x3 = x * cb + z2 * sb, z3 = -x * sb + z2 * cb, nx3 = nx * cb + nz2 * sb, nz3 = -nx * sb + nz2 * cb;
        if (nz3 > -.15) pts.push([z3, x3, y2, Math.max(.1, nx3 * -.45 + ny2 * -.6 + nz3 * .62), v]);
      }
      pts.sort((a, b) => a[0] - b[0]);
      const d = s * .19;
      for (const [z, x, y, l, v] of pts) {
        const k = 3.4 / (4 - z), m = .5 + .5 * Math.sin(v * 2 + t * .4);
        c.fillStyle = "rgb(" + ((167 * m + 67 * (1 - m)) * l | 0) + "," + ((139 * m + 214 * (1 - m)) * l | 0) + "," + ((250 * m + 197 * (1 - m)) * l | 0) + ")";
        c.fillRect(w / 2 + x * s * k - d / 2, h / 2 + y * s * k - d / 2, d, d);
      }
    },
    // Decorative coin trail for the project that has no screenshot.
    rings(c, w, h, t, look) {
      const n = 7;
      for (let i = 0; i < n; i++) {
        const p = i / (n - 1), x = w * (.1 + p * .8), y = h * (.68 - Math.sin(p * Math.PI) * .38) + Math.sin(t * 1.4 + i * .7) * h * .025, r = Math.min(w * .055, h * .13) * (.8 + p * .5);
        const turn = Math.abs(Math.cos(t * 1.5 + i * .55 + look.x)) * .85 + .15;
        c.strokeStyle = i % 3 === 1 ? "#43D6C5" : "#d8b18f"; c.lineWidth = r * .42; c.beginPath(); c.ellipse(x, y, r * turn, r, 0, 0, TAU); c.stroke();
      }
      c.strokeStyle = "#4a3e70"; c.lineWidth = Math.max(4, h * .018);
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, h * (.86 + i * .045)); c.lineTo(w, h * (.86 + i * .045)); c.stroke(); }
    }
  };

  const eased = new WeakMap();
  function lookFrom(el) {
    const b = el.getBoundingClientRect(), v = eased.get(el) || { x: 0, y: 0 };
    const tx = pointer.active ? Math.max(-1, Math.min(1, (pointer.x - b.left - b.width / 2) / (innerWidth * .4))) : 0;
    const ty = pointer.active ? Math.max(-1, Math.min(1, (pointer.y - b.top - b.height / 2) / (innerHeight * .4))) : 0;
    v.x += (tx - v.x) * .18; v.y += (ty - v.y) * .18; eased.set(el, v);
    return v;
  }

  function mountScene(canvas, name, opts = {}) {
    return loop(canvas, opts.fps || 14, (now) => {
      const box = fit(canvas); if (!box) return;
      const { ctx, w, h } = box; ctx.clearRect(0, 0, w, h);
      const look = lookFrom(canvas);
      toText(ctx, w, h, opts.cell || Math.max(5, Math.min(8.5, w / 58)), (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); scenes[name](c, w, h, now / 1000, look); }, opts);
    });
  }

  // ---------- live background ----------
  function field(canvas) {
    const set = " .\u00b7:+*\u2726";
    let shift = 0;
    const draw = (now) => {
      const box = fit(canvas, 1); if (!box) return;
      const { ctx, w, h } = box, step = small.matches ? 26 : 24, t = now / 1000;
      ctx.clearRect(0, 0, w, h); ctx.font = "12px " + MONO; ctx.textBaseline = "top";
      shift = scrollY * .12;
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
        const u = x * .0052, v = (y + shift) * .0062;
        const n = Math.sin(u * 2.1 + t * .11) + Math.sin(v * 2.4 - t * .09) + Math.sin((u + v) * 1.7 + t * .07) + Math.sin(Math.hypot(u - 2, v - 1) * 3 - t * .16);
        if (n < .75) continue;
        const k = Math.min(1, (n - .75) / 2.6);
        ctx.globalAlpha = .07 + k * .17;
        ctx.fillStyle = Math.sin(u * 1.3 - v + t * .05) > .1 ? COLORS.purple : Math.sin(v * 3 + u) > .6 ? COLORS.brown : COLORS.teal;
        ctx.fillText(set[1 + Math.floor(k * (set.length - 1.01))], x, y);
      }
      ctx.globalAlpha = 1;
    };
    loop(canvas, small.matches ? 5 : 9, draw);
  }

  // ---------- project covers: image drawn in the project's own characters ----------
  function cover(art, img, ramp, onReady) {
    if (reduce.matches) return;
    const canvas = document.createElement("canvas");
    canvas.className = "cover-text"; canvas.setAttribute("aria-hidden", "true");
    art.append(canvas);
    const draw = () => {
      const box = fit(canvas); if (!box || !img.naturalWidth) return false;
      const { ctx, w, h } = box, contain = img.style.objectFit === "contain";
      const k = (contain ? Math.min : Math.max)(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k;
      ctx.fillStyle = COLORS.bg; ctx.fillRect(0, 0, w, h);
      try {
        toText(ctx, w, h, Math.max(5, Math.min(8, w / 120)), (c) => { c.fillStyle = contain ? "#2b2320" : "#000"; c.fillRect(0, 0, w, h); c.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih); }, { ramp, lift: 1.7, floor: .1 });
      } catch { canvas.remove(); return false; } // opened straight from disk: keep the plain image
      return true;
    };
    // Draw shortly before the card arrives, so ten covers never render at once.
    const near = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      near.disconnect(); img.loading = "eager";
      const go = () => { if (draw()) onReady(canvas); };
      if (img.complete && img.naturalWidth) go(); else img.addEventListener("load", go, { once: true });
    }, { rootMargin: "500px" });
    near.observe(art);
    let timer = 0, width = 0;
    addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => { if (canvas.clientWidth !== width) { width = canvas.clientWidth; draw(); } }, 250); });
  }

  // ---------- pixel dissolve between sections ----------
  function dissolve(canvas) {
    const draw = () => {
      const box = fit(canvas, 1); if (!box) return;
      const { ctx, w, h } = box, s = 8, rows = Math.round(h / s), flip = canvas.classList.contains("flip");
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = COLORS.bg2;
      for (let y = 0; y < rows; y++) for (let x = 0; x < w / s; x++) {
        const r = Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5) % 1, p = (y + .5) / rows;
        if (r < (flip ? 1 - p : p)) ctx.fillRect(x * s, y * s, s, s);
      }
    };
    draw(); let timer = 0;
    addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(draw, 200); });
  }

  // Scramble short monospaced labels (same width per character, so nothing moves).
  function scramble(el) {
    if (reduce.matches || el.children.length || document.documentElement.lang === "ar" || el.dataset.busy) return;
    const text = el.textContent, set = "/\\<>*+=#01"; let i = 0;
    el.dataset.busy = "1"; el.setAttribute("aria-label", text);
    const id = setInterval(() => {
      i += Math.max(1, text.length / 14);
      el.textContent = [...text].map((c, n) => n < i || c === " " ? c : set[Math.random() * set.length | 0]).join("");
      if (i >= text.length) { clearInterval(id); el.textContent = text; el.removeAttribute("aria-label"); delete el.dataset.busy; }
    }, 32);
  }

  return { reduce, small, COLORS, MONO, RAMP, fit, toText, loop, pointer, scenes, lookFrom, mountScene, field, cover, dissolve, scramble };
})();
