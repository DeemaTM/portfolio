"use strict";
// A beaded curtain, simulated: every strand is a hanging chain of beads fixed to
// a rod. Beads cannot stretch away from the one above, so pushing one bends the
// whole strand and it swings back under gravity. The beads are woven from the
// project's own image; the image itself waits behind them.
window.Curtain = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), phone = matchMedia("(max-width: 860px)");
  const SIDE = 190, TOP = 30, FOOT = 130, GRAVITY = 1500, STEP = 1 / 120, SHADES = 30;
  // Thread palettes, dark to light. Every curtain keeps to the site's colours.
  const DYES = {
    dusk: ["#1b1630", "#4b3a86", "#8f74e6", "#A78BFA", "#8fe6dc", "#EAE5F2"], tide: ["#101f26", "#1f5f5d", "#33ab9f", "#43D6C5", "#b7a3fb", "#EAE5F2"],
    amber: ["#1f1720", "#5a4338", "#98765D", "#c9a98e", "#A78BFA", "#EAE5F2"], bloom: ["#1a1430", "#5b3f8c", "#a27be0", "#d7b6ef", "#43D6C5", "#f4e8dc"]
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (stops, t) => { const p = Math.min(.9999, Math.max(0, t)) * (stops.length - 1), i = p | 0, f = p - i, a = hex(stops[i]), b = hex(stops[i + 1]); return a.map((v, k) => v + (b[k] - v) * f); };

  return class Curtain {
    constructor(host, { image, scene, fit = "cover", bg, dye = "dusk" }) {
      Object.assign(this, { host, image, scene, fit, bg, dye: DYES[dye] || DYES.dusk });
      this.canvas = document.createElement("canvas"); this.canvas.className = "beads"; this.canvas.setAttribute("aria-hidden", "true"); host.append(this.canvas);
      this.gather = 0; this.goal = 0; this.hand = null; this.running = false; this.time = Math.random() * 50; this.ready = false; this.lit = .25; this.sweep = -1;
      const point = (e) => { const b = host.getBoundingClientRect(), k = b.width / (host.offsetWidth || 1); return [(e.clientX - b.left) / k, (e.clientY - b.top) / k]; };
      host.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") this.touch(...point(e)); }, { passive: true });
      host.addEventListener("pointerleave", () => { this.hand = null; });
      // Touch keeps working while the page scrolls under the finger.
      host.addEventListener("touchstart", (e) => { this.sweep = -1; this.touch(...point(e.touches[0])); }, { passive: true });
      host.addEventListener("touchmove", (e) => this.touch(...point(e.touches[0])), { passive: true });
      for (const n of ["touchend", "touchcancel"]) host.addEventListener(n, () => { this.hand = null; }, { passive: true });
      host.addEventListener("focus", () => { if (host.matches(":focus-visible")) this.goal = Math.max(this.goal, .5); }); host.addEventListener("blur", () => { if (this.goal === .5) this.goal = 0; });
      let timer = 0; new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { if (this.ready && Math.abs(host.offsetWidth - this.w) + Math.abs(host.offsetHeight - this.h) > 2) this.build(); }, 160); }).observe(host);
    }

    touch(x, y) { const h = this.hand; this.hand = { x, y, vx: h ? (x - h.x) * .5 + h.vx * .5 : 0, vy: h ? (y - h.y) * .5 + h.vy * .5 : 0 }; this.lively = 90; if (calm.matches) return; if (!this.running) this.start(); }

    build() {
      const w = this.w = this.host.offsetWidth, h = this.h = this.host.offsetHeight; if (!w || !h) return false;
      const d = this.d = phone.matches ? Math.max(7.6, w / 42) : Math.max(9.5, Math.min(12.5, w / 74));
      const n = this.n = Math.round(w / d), rows = this.rows = Math.round((h + 14) / d) + 1, size = n * rows; this.gap = w / n; this.len = d;
      this.x = new Float32Array(size); this.y = new Float32Array(size); this.ox = new Float32Array(size); this.oy = new Float32Array(size); this.shade = new Uint8Array(size); this.pushed = new Uint8Array(n);
      this.anchor = Float32Array.from({ length: n }, (_, i) => (i + .5) * this.gap);
      for (let s = 0; s < n; s++) for (let r = 0; r < rows; r++) { const k = s * rows + r; this.x[k] = this.ox[k] = this.anchor[s]; this.y[k] = this.oy[k] = r * d; }
      this.weave(); this.atlas();
      this.dpr = Math.min(phone.matches ? 2 : 1.75, devicePixelRatio || 1); this.canvas.width = (w + SIDE * 2) * this.dpr; this.canvas.height = (h + TOP + FOOT) * this.dpr;
      Object.assign(this.canvas.style, { width: w + SIDE * 2 + "px", height: h + TOP + FOOT + "px", left: -SIDE + "px", top: -TOP + "px" });
      this.ready = true; if (calm.matches) { this.gather = this.goal || .42; this.settle(); } this.draw(); return true;
    }

    // Read the picture at one pixel per bead and spread its tones over the dye.
    weave() {
      const { n, rows, w, h } = this, c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); c.canvas.width = n; c.canvas.height = rows; c.imageSmoothingQuality = "high";
      c.fillStyle = this.bg || "#14111d"; c.fillRect(0, 0, n, rows);
      const tone = new Float32Array(n * rows); let px = null;
      try {
        if (this.image?.naturalWidth) { const i = this.image, k = (this.fit === "contain" ? Math.min : Math.max)(w / i.naturalWidth, h / i.naturalHeight), iw = i.naturalWidth * k / w * n, ih = i.naturalHeight * k / h * rows; c.drawImage(i, (n - iw) / 2, (rows - ih) / 2, iw, ih); px = c.getImageData(0, 0, n, rows).data; }
        else if (this.scene) { c.setTransform(n / w, 0, 0, rows / h, 0, 0); c.fillStyle = "#000"; c.fillRect(0, 0, w, h); window.ascii.scenes[this.scene](c, w, h, 1.1, { x: 0, y: 0 }); px = c.getImageData(0, 0, n, rows).data; }
      } catch { px = null; }
      for (let i = 0; i < tone.length; i++) tone[i] = px ? (px[i * 4] * .32 + px[i * 4 + 1] * .52 + px[i * 4 + 2] * .16) / 255 : .5 + .4 * Math.sin(i % n * .3) * Math.cos((i / n | 0) * .3);
      const sorted = Float32Array.from(tone).sort(), lo = sorted[tone.length * .03 | 0], hi = Math.max(lo + .08, sorted[tone.length * .97 | 0]);
      let mean = 0; for (const v of tone) mean += Math.min(1, Math.max(0, (v - lo) / (hi - lo))); mean /= tone.length;
      const curve = Math.min(3.2, Math.max(.6, Math.log(.4) / Math.log(Math.min(.96, Math.max(.04, mean))))); // bright pictures still give a deep, coloured weave
      for (let s = 0; s < n; s++) for (let r = 0; r < rows; r++) {
        let t = Math.pow(Math.min(1, Math.max(0, (tone[r * n + s] - lo) / (hi - lo))), curve) * .86 + .06;
        // A woven border at the top and hem, like a real curtain.
        if (r < 2 || r === 4) t = .62; else if (r === 3) t = (s >> 1) % 4 < 2 ? .92 : .34; else if (r > rows - 4) t = r === rows - 1 ? .95 : (s + r) % 4 < 2 ? .62 : .3;
        this.shade[s * rows + r] = Math.min(SHADES - 1, t * SHADES);
      }
    }

    atlas() {
      const q = this.q = Math.ceil(this.d * 2.4), c = document.createElement("canvas"); c.width = q * SHADES; c.height = q; const g = c.getContext("2d");
      for (let i = 0; i < SHADES; i++) {
        const [r, gr, b] = mix(this.dye, i / (SHADES - 1)), x = (i + .5) * q, y = q / 2, R = q * .485, f = g.createRadialGradient(x - R * .34, y - R * .4, R * .05, x, y, R);
        const on = (k, a = 0) => "rgb(" + [r, gr, b].map((v) => Math.min(255, v * k + a) | 0) + ")";
        f.addColorStop(0, on(1.15, 105)); f.addColorStop(.2, on(1.12, 34)); f.addColorStop(.58, on(.94)); f.addColorStop(.86, on(.52)); f.addColorStop(1, on(.3, 8)); g.fillStyle = f; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
        g.strokeStyle = "rgba(190,170,255,.34)"; g.lineWidth = R * .1; g.beginPath(); g.arc(x, y, R * .84, .5, 1.9); g.stroke(); // light bouncing back from the field
      }
      this.sprite = c;
    }

    step(dt) {
      const { n, rows, x, y, ox, oy, w, len, hand } = this; this.time += dt; const t = this.time;
      this.gather += Math.max(-dt * 1.05, Math.min(dt * 1.25, this.goal - this.gather));
      const o = this.gather, ease = o * o * (3 - 2 * o), damp = .9918, g = GRAVITY * STEP * STEP;
      let hx = 0, hy = 0, R = 0, mx = 0, my = 0;
      if (hand) { hx = hand.x; hy = hand.y; R = Math.max(phone.matches ? 46 : 62, Math.min(118, w * .135)); mx = Math.max(-34, Math.min(34, hand.vx)); my = Math.max(-20, Math.min(20, hand.vy)); hand.vx *= .8; hand.vy *= .8; }
      else if (this.sweep >= 0) { this.sweep += dt * .55; if (this.sweep > 1) this.sweep = -1; else { hx = w * (.08 + .84 * this.sweep); hy = this.h * (.5 + .16 * Math.sin(this.sweep * 6)); R = Math.max(44, w * .11); mx = w * .008; } }
      const breeze = 34 + (window.flow?.energy || 0) * 150, slip = R * 1.35;
      for (let s = 0; s < n; s++) {
        const a = s * rows, half = n / 2, tight = this.gap * .17, shut = this.anchor[s], open = s < half ? s * tight + 5 : w - (n - 1 - s) * tight - 5;
        x[a] = ox[a] = shut + (open - shut) * ease; y[a] = oy[a] = 0;
        const wind = (Math.sin(t * 1.15 + s * .19) + Math.sin(t * .63 + s * .07 + 2) * .8) * breeze * STEP * STEP;
        for (let r = 1; r < rows; r++) {
          const k = a + r, px = x[k], py = y[k]; let nx = px + (px - ox[k]) * damp + wind * (r / rows), ny = py + (py - oy[k]) * damp + g;
          if (R) {
            const dx = nx - hx, dy = (ny - hy) * .72, d2 = dx * dx + dy * dy;
            if (d2 < R * R) {
              const d = Math.sqrt(d2) || .01, off = nx - x[a], free = Math.max(0, 1 - Math.abs(off) / slip), side = dx === 0 ? (s & 1 ? 1 : -1) : dx / d, hold = Math.sign(side) === Math.sign(off) ? free : 1;
              nx += side * (R - d) * .34 * hold + mx * .05 * (1 - d / R); ny += my * .03 * (1 - d / R);
            }
          }
          // Keep the exact distance to the bead above; hand the reaction upwards.
          const qx = nx - x[k - 1], qy = ny - y[k - 1], f = len / (Math.hypot(qx, qy) || 1), cx = x[k - 1] + qx * f, cy = y[k - 1] + qy * f;
          if (r > 1) { ox[k - 1] += (cx - nx) * .82; oy[k - 1] += (cy - ny) * .82; }
          ox[k] = px; oy[k] = py; x[k] = cx; y[k] = cy;
        }
      }
    }
    settle() { for (let i = 0; i < 240; i++) this.step(STEP); }

    // Sideways shove, used by scrolling, the character's landings and opening.
    shake(power, at = null) { if (!this.ready || calm.matches) return; const { n, rows, ox } = this; for (let s = 0; s < n; s++) { const f = at === null ? 1 : Math.exp(-(((s / n - at) / .14) ** 2)); if (f < .02) continue; for (let r = 1; r < rows; r++) ox[s * rows + r] -= power * f * (r / rows) * (at === null ? 1 : Math.sin(r * .35 + s)); } this.lively = 80; }

    draw() {
      const { canvas, dpr, n, rows, x, y, ox, shade, sprite, q, d, w } = this, c = canvas.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.setTransform(dpr, 0, 0, dpr, SIDE * dpr, TOP * dpr);
      // Soft shadow the beads throw on the picture.
      c.strokeStyle = "rgba(6,5,10,.42)"; c.lineWidth = d * .9; c.lineJoin = "round"; c.beginPath();
      for (let s = 0; s < n; s++) { const a = s * rows; c.moveTo(x[a] + 4, y[a] + 6); for (let r = 2; r < rows; r += 2) c.lineTo(x[a + r] + 4, y[a + r] + 7); } c.stroke();
      let parted = 0, crossed = 0, where = 0;
      for (let layer = 0; layer < 2; layer++) for (let s = layer; s < n; s += 2) {
        const a = s * rows, size = d * (layer ? 1.05 : .97), dim = layer ? 0 : 2;
        for (let r = 0; r < rows; r++) { const k = a + r, v = Math.abs(x[k] - ox[k]), i = Math.max(0, Math.min(SHADES - 1, shade[k] - dim + (v > .35 ? Math.min(5, v * 2.4) : 0) | 0)); c.drawImage(sprite, i * q, 0, q, q, x[k] - size / 2, y[k] - size / 2, size, size); }
        const mid = Math.abs(x[a + (rows * .55 | 0)] - this.anchor[s]) > d * 2.1 ? 1 : 0; parted += mid; if (mid && !this.pushed[s]) { crossed++; where += s / n; } this.pushed[s] = mid;
      }
      // Rod with turned ends.
      const rod = c.createLinearGradient(0, -13, 0, 1); rod.addColorStop(0, "#5a4335"); rod.addColorStop(.28, "#d9b899"); rod.addColorStop(.5, "#98765D"); rod.addColorStop(1, "#3a2b24"); c.fillStyle = rod; c.beginPath(); c.roundRect(-22, -13, w + 44, 14, 7); c.fill();
      for (const e of [-24, w + 24]) { const f = c.createRadialGradient(e - 3, -10, 1, e, -6, 11); f.addColorStop(0, "#f0d6bd"); f.addColorStop(.5, "#98765D"); f.addColorStop(1, "#33251f"); c.fillStyle = f; c.beginPath(); c.arc(e, -6, 10, 0, 7); c.fill(); }
      const aim = Math.min(1, .2 + parted / n * 2.6 + this.gather * 1.1); this.lit += (aim - this.lit) * (calm.matches ? 1 : .1); this.host.style.setProperty("--lit", this.lit.toFixed(3));
      if (crossed) window.sound?.beads(where / crossed, crossed);
    }

    start() {
      if (this.running || calm.matches) return; if (!this.ready && !this.build()) return; this.running = true; let last = performance.now(), acc = 0, skip = 0;
      const tick = (t) => {
        if (!this.running) return; requestAnimationFrame(tick); if (document.hidden) { last = t; return; }
        const gap = t - last; if (gap < 14) return;
        // Idle strands only breathe: half rate is enough until someone touches them.
        const idle = !this.hand && this.sweep < 0 && this.gather === this.goal && !(this.lively-- > 0); if (idle && (skip ^= 1) && gap < 30) return;
        last = t; acc = Math.min(.05, acc + gap / 1000); while (acc >= STEP) { this.step(STEP); acc -= STEP; } this.draw();
      };
      requestAnimationFrame(tick);
    }
    stop() { this.running = false; this.hand = null; }
    open() { this.goal = 1; this.hand = null; this.sweep = -1; this.lively = 200; if (calm.matches) { this.gather = 1; this.settle(); this.draw(); return Promise.resolve(); } this.start(); this.shake(1.2); return new Promise((r) => setTimeout(r, 900)); }
    close() { this.goal = calm.matches ? .42 : 0; this.lively = 240; if (calm.matches) { this.gather = .42; this.settle(); this.draw(); } }
    invite() { if (!calm.matches && !this.hand) { this.sweep = 0; this.lively = 200; } }
  };
})();
