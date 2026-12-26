"use strict";
// Shared character-drawing engine: turns any drawing or image into text on a
// canvas. Used by illustrations and by the studio when 3D is unavailable.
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

  return { reduce, small, COLORS, MONO, RAMP, fit, toText, loop, pointer, scenes, lookFrom, mountScene, scramble };
})();
