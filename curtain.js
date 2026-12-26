"use strict";
// A beaded curtain, simulated: every strand is a hanging chain of beads fixed to
// a rod. It hangs still until someone touches it. A touch arrives slowly, like a
// hand; strands lean on their neighbours, and everything sinks back through
// thick air. The beads are woven from the project's own image, which waits behind.
window.Curtain = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), phone = matchMedia("(max-width: 860px)");
  const SIDE = 190, TOP = 30, FOOT = 130, GRAVITY = 1450, DRAG = Math.exp(-6.6 / 120), STEP = 1 / 120, SHADES = 30;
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
      this.gather = 0; this.goal = 0; this.hand = null; this.running = false; this.ready = false; this.lit = .2; this.asleep = true; this.settled = true; this.grip = { x: 0, y: 0, r: 0 }; this.hits = this.hard = this.quiet = this.ping = this.rest = this.still = 0;
      const point = (e) => { const b = host.getBoundingClientRect(), k = b.width / (host.offsetWidth || 1); return [(e.clientX - b.left) / k, (e.clientY - b.top) / k]; };
      host.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") this.touch(...point(e)); }, { passive: true });
      host.addEventListener("pointerleave", () => { this.hand = null; });
      // Touch keeps working while the page scrolls under the finger.
      host.addEventListener("touchstart", (e) => { this.touch(...point(e.touches[0])); }, { passive: true });
      host.addEventListener("touchmove", (e) => this.touch(...point(e.touches[0])), { passive: true });
      for (const n of ["touchend", "touchcancel"]) host.addEventListener(n, () => { this.hand = null; }, { passive: true });
      host.addEventListener("focus", () => { if (host.matches(":focus-visible")) { this.goal = Math.max(this.goal, .5); this.wake(); } }); host.addEventListener("blur", () => { if (this.goal === .5) { this.goal = 0; this.wake(); } });
      let timer = 0; new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { if (this.ready && Math.abs(host.offsetWidth - this.w) + Math.abs(host.offsetHeight - this.h) > 2) this.build(); }, 160); }).observe(host);
    }

    // The visitor's hand. The curtain follows it a little behind (see step).
    touch(x, y) { this.hand = { x, y }; if (calm.matches || !this.ready) return; const g = this.grip; if (g.r < .02) { g.x = x; g.y = y; } this.wake(); }
    wake() { this.rest = 0; if (!this.running) this.start(); }

    build() {
      const w = this.w = this.host.offsetWidth, h = this.h = this.host.offsetHeight; if (!w || !h) return false;
      const d = this.d = phone.matches ? Math.max(7.6, w / 42) : Math.max(9.5, Math.min(12.5, w / 74));
      const n = this.n = Math.round(w / d), rows = this.rows = Math.round((h + 14) / d) + 1, size = n * rows; this.gap = w / n; this.len = d;
      this.x = new Float32Array(size); this.y = new Float32Array(size); this.ox = new Float32Array(size); this.oy = new Float32Array(size); this.shade = new Uint8Array(size); 
      this.sides = new Int8Array(n); this.anchor = Float32Array.from({ length: n }, (_, i) => (i + .5) * this.gap);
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
      const { n, rows, x, y, ox, oy, w, len, hand, grip } = this, g = GRAVITY * STEP * STEP;
      this.gather += Math.max(-dt * .42, Math.min(dt * .72, this.goal - this.gather)); const o = this.gather, ease = o * o * o * (o * (o * 6 - 15) + 10);
      // The hand sinks in over half a second and withdraws over a second or so.
      grip.r += ((hand ? 1 : 0) - grip.r) * dt * (hand ? 2.4 : .95);
      if (hand) { const k = Math.min(1, dt * 5.5); let dx = (hand.x - grip.x) * k, dy = (hand.y - grip.y) * k; const d = Math.hypot(dx, dy), top = 760 * dt; if (d > top) { dx *= top / d; dy *= top / d; } grip.x += dx; grip.y += dy; }
      const full = Math.max(phone.matches ? 44 : 56, Math.min(98, w * .115)), R = grip.r > .02 ? full * grip.r : 0, hx = grip.x, hy = grip.y, tall = R * 1.7, sides = this.sides;
      const half = n / 2, tight = this.gap * .17, near = this.gap * (.4 - .27 * ease); let moving = 0;
      for (let s = 0; s < n; s++) {
        const a = s * rows, shut = this.anchor[s], open = s < half ? s * tight + 5 : w - (n - 1 - s) * tight - 5;
        x[a] = ox[a] = shut + (open - shut) * ease; y[a] = oy[a] = 0;
        // A strand passes on one side of the hand as a whole; dragged too far, it slips round.
        let side = 0; if (R) { const at = x[a + Math.max(1, Math.min(rows - 1, hy / len | 0))] - hx; if (!sides[s] || Math.abs(at) > R * 1.08) sides[s] = at < 0 ? -1 : 1; if ((hx + sides[s] * R - x[a]) * sides[s] > R * 2.1) sides[s] = -sides[s]; side = sides[s]; } else sides[s] = 0;
        for (let r = 1; r < rows; r++) {
          const k = a + r, px = x[k], py = y[k]; let nx = px + (px - ox[k]) * DRAG, ny = py + (py - oy[k]) * DRAG + g, lag = 0;
          if (side) { // eased aside along the shape of a hand, never thrown
            const dy = (ny - hy) / tall; if (dy > -1 && dy < 1) { const want = hx + side * R * Math.sqrt(1 - dy * dy), miss = (want - nx) * side; if (miss > 0) { const p = side * Math.min(1.5, miss * .045); nx += p; lag = p * .75; } }
          }
          // Keep the exact distance to the bead above; hand the reaction upwards.
          const qx = nx - x[k - 1], qy = ny - y[k - 1], f = len / (Math.hypot(qx, qy) || 1), cx = x[k - 1] + qx * f, cy = y[k - 1] + qy * f;
          if (r > 1) { ox[k - 1] += (cx - nx) * .82; oy[k - 1] += (cy - ny) * .82; }
          ox[k] = px + lag; oy[k] = py; x[k] = cx; y[k] = cy; const m = Math.abs(cx - px); if (m > moving) moving = m;
        }
      }
      // Neighbours touch: a strand pushed into the next one leans on it.
      for (let pass = 0; pass < 2; pass++) for (let q = 1; q < n; q++) {
        const s = pass ? n - q : q, a = (s - 1) * rows, b = s * rows;
        for (let r = 2; r < rows; r++) { const i = a + r, j = b + r, gapx = x[j] - x[i]; if (gapx >= near) continue; const e = Math.min(.35, (near - gapx) * .3), hit = (x[i] - ox[i]) - (x[j] - ox[j]); x[i] -= e; x[j] += e; ox[i] -= e * .85; ox[j] += e * .85; if (!pass && hit > .07 && gapx > near * .2) { this.hits++; if (hit > this.hard) { this.hard = hit; this.hitAt = s / n; this.hitY = r / rows; } } }
      }
      this.still = moving;
    }
    settle() { for (let i = 0; i < 900; i++) this.step(STEP); this.hits = this.hard = 0; }

    draw() {
      const { canvas, dpr, n, rows, x, y, ox, shade, sprite, q, d, w } = this, c = canvas.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.setTransform(dpr, 0, 0, dpr, SIDE * dpr, TOP * dpr);
      // Soft shadow the beads throw on the picture.
      c.strokeStyle = "rgba(6,5,10,.42)"; c.lineWidth = d * .9; c.lineJoin = "round"; c.beginPath();
      for (let s = 0; s < n; s++) { const a = s * rows; c.moveTo(x[a] + 4, y[a] + 6); for (let r = 2; r < rows; r += 2) c.lineTo(x[a + r] + 4, y[a + r] + 7); } c.stroke();
      let parted = 0;
      for (let layer = 0; layer < 2; layer++) for (let s = layer; s < n; s += 2) {
        const a = s * rows, size = d * (layer ? 1.05 : .97), dim = layer ? 0 : 2;
        for (let r = 0; r < rows; r++) { const k = a + r, v = Math.abs(x[k] - ox[k]), i = Math.max(0, Math.min(SHADES - 1, shade[k] - dim + Math.min(4, v * 3.2) | 0)); c.drawImage(sprite, i * q, 0, q, q, x[k] - size / 2, y[k] - size / 2, size, size); }
        parted += Math.abs(x[a + (rows * .55 | 0)] - this.anchor[s]) > d * 2.1 ? 1 : 0;
      }
      // Rod with turned ends.
      const rod = c.createLinearGradient(0, -13, 0, 1); rod.addColorStop(0, "#5a4335"); rod.addColorStop(.28, "#d9b899"); rod.addColorStop(.5, "#98765D"); rod.addColorStop(1, "#3a2b24"); c.fillStyle = rod; c.beginPath(); c.roundRect(-22, -13, w + 44, 14, 7); c.fill();
      for (const e of [-24, w + 24]) { const f = c.createRadialGradient(e - 3, -10, 1, e, -6, 11); f.addColorStop(0, "#f0d6bd"); f.addColorStop(.5, "#98765D"); f.addColorStop(1, "#33251f"); c.fillStyle = f; c.beginPath(); c.arc(e, -6, 10, 0, 7); c.fill(); }
      const aim = Math.min(1, .2 + parted / n * 2.6 + this.gather * 1.1); this.lit += (aim - this.lit) * (calm.matches ? 1 : .06); this.settled = Math.abs(aim - this.lit) < .01; this.host.style.setProperty("--lit", this.lit.toFixed(3));
    }

    // Glass on glass: only real contacts are heard, softly, never in a stream.
    listen() {
      if (!this.hits) return; const t = performance.now(), force = Math.min(1, this.hard * 1.15);
      if (t > this.quiet && (this.hand || this.goal || force > .12)) { const b = this.host.getBoundingClientRect(), px = b.left + b.width * this.hitAt, py = b.top + b.height * this.hitY; this.quiet = t + 85 + Math.random() * 190; window.sound?.glass(px / innerWidth, .16 + force * .6, this.hitY); if (t > this.ping) { this.ping = t + 700; window.world?.touch(px, py, .1 + force * .12, "bead"); } }
      this.hits = this.hard = 0;
    }

    // Shown: draw once and hang still. Simulating starts with a touch and ends at rest.
    show() { if (this.ready || this.build()) { if (!calm.matches && !this.asleep) this.start(); } }
    start() {
      if (this.running || calm.matches) return; if (!this.ready && !this.build()) return; this.running = true; this.asleep = false; let last = performance.now(), acc = 0;
      const tick = (t) => {
        if (!this.running) return; requestAnimationFrame(tick); if (document.hidden) { last = t; return; }
        const gap = t - last; if (gap < 14) return; last = t; acc = Math.min(.05, acc + gap / 1000); while (acc >= STEP) { this.step(STEP); acc -= STEP; } this.draw(); this.listen();
        this.rest = !this.hand && this.gather === this.goal && this.still < .006 && this.settled ? this.rest + 1 : 0; if (this.rest > 20) { this.running = false; this.asleep = true; }
      };
      requestAnimationFrame(tick);
    }
    stop() { this.running = false; this.hand = null; }
    open() { this.goal = 1; this.hand = null; if (calm.matches) { this.gather = 1; this.settle(); this.draw(); return Promise.resolve(); } this.wake(); return new Promise((r) => setTimeout(r, 1350)); }
    close() { this.goal = calm.matches ? .42 : 0; if (calm.matches) { this.gather = .42; this.settle(); this.draw(); } else this.wake(); }
  };
})();
