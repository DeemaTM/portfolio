"use strict";
// Playground: four experiments sharing one stage, so only one ever runs.
(() => {
  const { ascii } = window, ui = window.i18n.t.play, data = window.portfolio;
  const canvas = document.getElementById("play-canvas"), tabs = document.getElementById("play-tabs"), panel = document.getElementById("play-panel"), note = document.getElementById("play-note"), bar = document.getElementById("play-controls");
  const ptr = { x: 0, y: 0, dx: 0, dy: 0, over: false, down: false };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  let current = null, runner = null;
  const redraw = () => runner && runner.wake();

  function choices(items, picked, onPick) {
    const group = el("div", "choices"); group.setAttribute("role", "group");
    for (const [key, label] of items) {
      const b = el("button", "", label); b.type = "button"; b.setAttribute("aria-pressed", key === picked);
      b.addEventListener("click", () => { for (const n of group.children) n.setAttribute("aria-pressed", n === b); onPick(key); redraw(); });
      group.append(b);
    }
    return group;
  }

  const experiments = {
    forms: (() => {
      let shape = "torus", spin = 0, vel = 0; const look = { x: 0, y: 0 };
      return {
        controls: () => [choices([["torus", ui.forms.torus], ["headset", ui.forms.headset], ["robot", ui.forms.robot], ["eye", ui.forms.eye]], shape, (k) => { shape = k; })],
        frame(ctx, w, h, t) {
          if (ptr.down) vel = ptr.dx * .012; else vel *= .94; ptr.dx = 0; spin += vel;
          const tx = ptr.over ? ptr.x / w * 2 - 1 : Math.sin(t * .6) * .5, ty = ptr.over ? ptr.y / h * 2 - 1 : 0;
          look.x += (tx - look.x) * .15; look.y += (ty - look.y) * .15;
          ctx.clearRect(0, 0, w, h);
          ascii.toText(ctx, w, h, Math.max(5.5, Math.min(9, w / 105)), (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); ascii.scenes[shape](c, w, h, t, look, spin); });
        }
      };
    })(),
    signal: (() => {
      const sources = { computer: data.heroImage, rhythm: data.projects[1]?.image, truck: "assets/firefighters-truck-night.webp" }, images = {};
      let pick = "computer", size = 8, made = "", still = document.createElement("canvas");
      return {
        controls: () => {
          const label = el("label", "range", ui.signal.size), input = el("input"); input.type = "range"; input.min = 5; input.max = 18; input.value = size;
          input.addEventListener("input", () => { size = +input.value; redraw(); }); label.append(input);
          return [choices(Object.keys(sources).filter((k) => sources[k]).map((k) => [k, ui.signal[k]]), pick, (k) => { pick = k; }), label];
        },
        frame(ctx, w, h) {
          let img = images[pick];
          if (!img) { img = images[pick] = new Image(); img.onload = redraw; img.src = sources[pick]; }
          if (!img.complete || !img.naturalWidth) return;
          const k = pick === "computer" ? Math.min(w / img.naturalWidth, h / img.naturalHeight) * .94 : Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k;
          const paint = (c) => { c.fillStyle = "#08070c"; c.fillRect(0, 0, w, h); c.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih); };
          const key = [pick, size, w, h].join();
          if (key !== made) { // text layer is only rebuilt when something changes
            made = key; still.width = canvas.width; still.height = canvas.height;
            const c = still.getContext("2d"); c.scale(canvas.width / w, canvas.height / h); ascii.toText(c, w, h, size, paint, { lift: 1.6 });
          }
          ctx.clearRect(0, 0, w, h); ctx.drawImage(still, 0, 0, w, h);
          if (ptr.over) {
            const r = Math.min(w, h) * .24; ctx.save(); ctx.beginPath(); ctx.arc(ptr.x, ptr.y, r, 0, 7); ctx.clip(); paint(ctx); ctx.restore();
            ctx.strokeStyle = ascii.COLORS.teal; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ptr.x, ptr.y, r, 0, 7); ctx.stroke();
          }
        }
      };
    })(),
    flow: (() => {
      let bits = [], wild = "calm", wipe = true, stir = { x: 0, y: 0, vx: 0, vy: 0, on: 0 };
      return {
        controls: () => { const b = el("button", "", ui.flow.clear); b.type = "button"; b.addEventListener("click", () => { wipe = true; redraw(); }); return [choices([["calm", ui.flow.calm], ["wild", ui.flow.wild]], wild, (k) => { wild = k; }), b]; },
        reset() { wipe = true; bits = []; },
        frame(ctx, w, h, t, dt) {
          const count = ascii.small.matches ? 260 : 620;
          if (!bits.length) bits = Array.from({ length: count }, () => ({ x: Math.random() * w, y: Math.random() * h, c: Math.random() }));
          if (wipe) { ctx.fillStyle = "#0B0A10"; ctx.fillRect(0, 0, w, h); wipe = false; }
          ctx.fillStyle = "rgba(11,10,16,.035)"; ctx.fillRect(0, 0, w, h);
          if (ptr.down) stir = { x: ptr.x, y: ptr.y, vx: ptr.dx, vy: ptr.dy, on: 1 }; else stir.on *= .97; ptr.dx = ptr.dy = 0;
          const f = wild === "wild" ? .011 : .0042, steps = dt ? 1 : 90; ctx.lineWidth = 1.1;
          for (let s = 0; s < steps; s++) for (const p of bits) {
            const a = (Math.sin(p.x * f + t * .18) + Math.cos(p.y * f * 1.3 - t * .13) + Math.sin((p.x + p.y) * f * .6)) * 2.1;
            let vx = Math.cos(a) * 1.7, vy = Math.sin(a) * 1.7;
            if (stir.on > .02) { const dx = p.x - stir.x, dy = p.y - stir.y, d = Math.hypot(dx, dy); if (d < 150) { const k = (1 - d / 150) * stir.on; vx += -dy / (d + 8) * 7 * k + stir.vx * .25 * k; vy += dx / (d + 8) * 7 * k + stir.vy * .25 * k; } }
            const nx = p.x + vx, ny = p.y + vy;
            ctx.strokeStyle = p.c < .46 ? "rgba(167,139,250,.5)" : p.c < .86 ? "rgba(67,214,197,.45)" : "rgba(201,169,142,.5)";
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
            p.x = nx; p.y = ny; if (nx < 0 || ny < 0 || nx > w || ny > h || Math.random() < .004) { p.x = Math.random() * w; p.y = Math.random() * h; }
          }
        }
      };
    })(),
    type: (() => {
      let text = ui.type.value;
      return {
        controls: () => { const label = el("label", "field-text", ui.type.label), input = el("input"); input.maxLength = 14; input.value = text; input.dir = "auto"; input.autocomplete = "off"; input.addEventListener("input", () => { text = input.value; redraw(); }); label.append(input); return [label]; },
        frame(ctx, w, h, t) {
          ctx.clearRect(0, 0, w, h);
          const word = text.trim() || " ";
          ascii.toText(ctx, w, h, Math.max(5, Math.min(8, w / 125)), (c) => {
            c.fillStyle = "#000"; c.fillRect(0, 0, w, h);
            c.font = '700 100px "Space Grotesk", "Cairo", Tahoma, sans-serif'; c.textAlign = "center"; c.textBaseline = "middle";
            const size = Math.min(h * .62, w * .88 / c.measureText(word).width * 100); c.font = c.font.replace("100px", size + "px");
            // Draw the word in thin slices, each riding the wave.
            const slice = Math.max(5, w / 90);
            for (let x = 0; x < w; x += slice) {
              const f = x / w, pull = ptr.over ? Math.exp(-Math.pow((x - ptr.x) / (w * .16), 2)) * (ptr.y / h - .5) * h * .6 : 0;
              c.save(); c.beginPath(); c.rect(x, 0, slice + .5, h); c.clip();
              const m = .5 + .5 * Math.sin(f * 5 + t * .9); c.fillStyle = "rgb(" + (167 * m + 67 * (1 - m)) + "," + (139 * m + 214 * (1 - m)) + "," + (250 * m + 197 * (1 - m)) + ")";
              c.fillText(word, w / 2, h / 2 + Math.sin(f * 7 + t * 2) * h * .07 + pull); c.restore();
            }
          }, { ramp: " .:/+*#%@" });
        }
      };
    })()
  };

  function select(key, focus) {
    current = experiments[key]; current.reset?.();
    for (const tab of tabs.children) { const on = tab.dataset.key === key; tab.setAttribute("aria-selected", on); tab.tabIndex = on ? 0 : -1; if (on) { panel.setAttribute("aria-labelledby", tab.id); if (focus) tab.focus(); } }
    note.textContent = ui[key].note; bar.replaceChildren(...current.controls()); redraw();
  }
  const keys = Object.keys(experiments);
  for (const key of keys) {
    const tab = el("button", "", ui[key].tab); tab.type = "button"; tab.id = "tab-" + key; tab.dataset.key = key; tab.setAttribute("role", "tab"); tab.setAttribute("aria-controls", "play-panel");
    tab.addEventListener("click", () => select(key)); tabs.append(tab);
  }
  tabs.addEventListener("keydown", (e) => {
    const flip = document.documentElement.dir === "rtl" ? -1 : 1, step = e.key === "ArrowRight" ? flip : e.key === "ArrowLeft" ? -flip : 0; if (!step) return;
    e.preventDefault(); select(keys[(keys.findIndex((k) => experiments[k] === current) + step + keys.length) % keys.length], true);
  });

  const track = (e) => { const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (ptr.over) { ptr.dx += x - ptr.x; ptr.dy += y - ptr.y; } ptr.x = x; ptr.y = y; ptr.over = true; if (ascii.reduce.matches) redraw(); };
  canvas.addEventListener("pointermove", track);
  canvas.addEventListener("pointerdown", (e) => { ptr.over = false; track(e); ptr.down = true; canvas.setPointerCapture?.(e.pointerId); });
  addEventListener("pointerup", (e) => { ptr.down = false; if (e.pointerType !== "mouse") ptr.over = false; });
  addEventListener("pointercancel", () => { ptr.down = ptr.over = false; });
  canvas.addEventListener("pointerleave", () => { if (!ptr.down) ptr.over = false; });

  runner = ascii.loop(canvas, 30, (now, dt) => {
    if (document.getElementById("detail").open) return;
    const before = canvas.width + "x" + canvas.height, box = ascii.fit(canvas); if (!box) return;
    if (before !== canvas.width + "x" + canvas.height) current.reset?.();
    current.frame(box.ctx, box.w, box.h, now / 1000, dt);
  });
  select("forms");
})();
