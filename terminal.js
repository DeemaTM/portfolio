"use strict";
// Hidden terminal: click the old computer or the footer prompt, press the
// backquote key, or simply type a command anywhere on the page.
(() => {
  const all = window.i18n.t, ui = all.term, data = window.portfolio, { ascii } = window;
  const box = document.getElementById("terminal"), log = document.getElementById("term-log"), form = document.getElementById("term-form"), input = document.getElementById("term-input"), rain = document.getElementById("term-rain");
  const past = []; let at = 0, falling = 0;

  function print(text, cls) { const p = document.createElement("p"); p.textContent = text; p.dir = "auto"; if (cls) p.className = cls; log.append(p); log.scrollTop = log.scrollHeight; return p; }
  function pairs(rows) { const dl = document.createElement("dl"); for (const [a, b] of rows) { const dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = a; dt.dir = "ltr"; dd.textContent = b; dl.append(dt, dd); } log.append(dl); log.scrollTop = log.scrollHeight; }
  function go(id) { print(ui.going); setTimeout(() => { box.close(); document.getElementById(id).scrollIntoView(); }, 450); }

  // The name drawn in characters, made on the spot from the heading font.
  function banner() {
    const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), W = 62, H = 11; c.canvas.width = W; c.canvas.height = H;
    const name = document.documentElement.lang === "ar" ? "ديما" : "DEEMA"; c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.setTransform(1, 0, 0, .5, 0, 0);
    c.font = '700 21px "Space Grotesk", "Cairo", sans-serif'; c.fillText(name, W / 2, H + 1.5);
    const d = c.getImageData(0, 0, W, H).data; let out = "";
    for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) { const a = d[(y * W + x) * 4 + 3]; out += a > 190 ? "#" : a > 110 ? "+" : a > 45 ? "." : " "; } out += "\n"; }
    const pre = document.createElement("pre"); pre.textContent = out; pre.dir = "ltr"; pre.setAttribute("aria-hidden", "true"); log.append(pre);
  }

  function celebrate() {
    const acts = window.companionActs;
    if (acts) {
      const twin = acts.svg.cloneNode(true); twin.classList.add("is-happy", "term-friend"); twin.querySelector(".hit")?.remove(); twin.querySelector(".c-bubble")?.remove(); twin.setAttribute("aria-hidden", "true");
      log.append(twin); acts.happy(4000); acts.say("♡", 4000);
    }
    log.scrollTop = log.scrollHeight;
    if (ascii.reduce.matches) return;
    const set = "✦♡*+♪.", bits = Array.from({ length: 70 }, () => ({ x: Math.random(), y: -Math.random(), v: .18 + Math.random() * .3, g: set[Math.random() * set.length | 0], c: Math.random() }));
    const end = performance.now() + 6500; let last = performance.now(); cancelAnimationFrame(falling);
    const step = (now) => {
      const f = ascii.fit(rain); if (!f) return; const dt = (now - last) / 1000; last = now;
      f.ctx.clearRect(0, 0, f.w, f.h); f.ctx.font = "18px " + ascii.MONO; f.ctx.globalAlpha = Math.min(1, Math.max(0, (end - now) / 1500)) * .8;
      for (const b of bits) { b.y += b.v * dt; if (b.y > 1.05) b.y = -.05; f.ctx.fillStyle = b.c < .45 ? ascii.COLORS.purple : b.c < .8 ? ascii.COLORS.teal : ascii.COLORS.sand; f.ctx.fillText(b.g, (b.x + Math.sin(now / 900 + b.c * 9) * .02) * f.w, b.y * f.h); }
      if (now < end && box.open) falling = requestAnimationFrame(step); else f.ctx.clearRect(0, 0, f.w, f.h);
    };
    falling = requestAnimationFrame(step);
  }

  const places = { "3d": "studio", sculpture: "studio" };
  const commands = {
    help() { pairs(ui.help); print(ui.hint, "quiet"); },
    about() { print(data.intro); print(data.profile.bio); go("about"); },
    projects() { pairs(data.projects.map((p, i) => ["open " + (i + 1), p.name])); },
    open(n) { box.close(); if (!window.openProject(parseInt(n, 10) - 1)) { show(); print(ui.noProject); } },
    archive: () => go("archive"), lab: () => go("lab"), studio: () => go("studio"),
    say(words) { const w = words.trim(); if (!w) return print("say hello", "quiet"); print(ui.going); setTimeout(() => { box.close(); scrollTo({ top: 0 }); setTimeout(() => window.sayWithGlyphs(w.toUpperCase()), scrollY > 200 ? 900 : 100); }, 350); },
    music() { window.sound?.toggle(); print("♪"); },
    contact() { pairs([[data.contact.email, all.email], [data.contact.phone, all.phone], ...data.contact.links.map((l) => [l.url.replace("https://", ""), l.label])]); go("contact"); },
    cv() { print(data.profile.cv.split("/").pop()); window.open(data.profile.cv, "_blank", "noopener"); },
    lang() { location.href = document.getElementById("lang-toggle").href; },
    clear() { log.replaceChildren(); }, exit() { box.close(); },
    sudo(rest) { if (rest.trim() !== "deema") return print(ui.denied); banner(); ui.sudo.forEach((l, i) => print(l, i ? "" : "ok")); celebrate(); }
  };
  const alias = { ...places, play: "music", home: "clear", work: "projects", ls: "projects", quit: "exit", close: "exit", cls: "clear", "?": "help" };

  function run(line) {
    const text = line.trim(); if (!text) return;
    past.push(text); at = past.length; print("~ $ " + text, "typed").dir = "ltr";
    const [name, ...rest] = text.toLowerCase().split(/\s+/), key = Object.hasOwn(alias, name) ? alias[name] : name;
    if (Object.hasOwn(commands, key)) commands[key](rest.join(" ")); else print(ui.unknown + name + ". " + ui.tryHelp);
  }
  function show() { if (!box.open) box.showModal(); if (!log.children.length) print(ui.hello, "quiet"); input.focus(); }

  form.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
  input.addEventListener("keydown", (e) => { if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return; e.preventDefault(); at = Math.max(0, Math.min(past.length, at + (e.key === "ArrowUp" ? -1 : 1))); input.value = past[at] || ""; });
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
  document.getElementById("crt").addEventListener("click", show); document.getElementById("footer-prompt").addEventListener("click", show);

  // Typing on the page itself. "sudo deema" and "help" are the obvious guesses.
  const spoken = ["sudo deema", "projects", "about", "help", "lab"]; let heard = "", timer = 0;
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") || e.target.closest?.("input,textarea,video")) return;
    if (e.key === "`" || e.key === "~") { e.preventDefault(); return show(); }
    if (e.key.length !== 1) return;
    heard = (heard + e.key.toLowerCase()).slice(-12); clearTimeout(timer); timer = setTimeout(() => { heard = ""; }, 1800);
    if (heard.endsWith(" ") && heard.includes("sudo")) e.preventDefault(); // keep the space from scrolling
    const hit = spoken.find((w) => heard.endsWith(w)); if (hit) { e.preventDefault(); heard = ""; show(); run(hit); }
  });
})();
