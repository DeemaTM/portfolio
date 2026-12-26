"use strict";
// The guestbook. The computer on the page comes forward, its screen lights up and
// the visitor writes inside it. Its keyboard follows what is really typed.
(() => {
  const $ = (id) => document.getElementById(id), all = window.i18n.t, ui = all.guest, rtl = window.i18n.lang === "ar", calm = matchMedia("(prefers-reduced-motion: reduce)"), phone = matchMedia("(max-width: 860px)");
  const home = $("guest-home"), box = $("guest"), stage = $("guest-stage"), machine = $("machine"), screen = $("screen"), keys = $("keys"), form = $("guest-form"), name = $("guest-name"), message = $("guest-message"), error = $("guest-error"), done = $("guest-done"), status = $("guest-status"), list = $("guest-list"), mail = $("guest-mail"), idle = $("screen-idle");
  const QUAD = [[334, 106], [801, 184], [836, 611], [374, 611]], MID = 575; // the glass, in the picture's own pixels
  let isOpen = false, busy = false, field = message, friend = null;

  // Lay a flat w × h box exactly onto the tilted glass.
  function onGlass(w, h) {
    const [[a0, b0], [a1, b1], [a2, b2], [a3, b3]] = QUAD, sx = a0 - a1 + a2 - a3, sy = b0 - b1 + b2 - b3, x1 = a1 - a2, x2 = a3 - a2, y1 = b1 - b2, y2 = b3 - b2, q = x1 * y2 - x2 * y1, g = (sx * y2 - x2 * sy) / q, k = (x1 * sy - sx * y1) / q;
    screen.style.width = w + "px"; screen.style.height = h + "px"; screen.style.transform = "matrix3d(" + [(a1 - a0 + g * a1) / w, (b1 - b0 + g * b1) / w, 0, g / w, (a3 - a0 + k * a3) / h, (b3 - b0 + k * b3) / h, 0, k / h, 0, 0, 1, 0, a0, b0, 0, 1].join(",") + ")";
  }
  const near = () => { // how the machine sits when it is being written on
    const w = innerWidth, h = innerHeight, k = phone.matches ? Math.min(w * .94 / 478, (h - 70) / 860) : Math.min(1.14, (h - 74) / 850, w * .62 / 700); return { k, x: w / 2 - MID * k, y: phone.matches ? 62 - 96 * k : Math.max(58 - 90 * k, (h - 905 * k) / 2 - 20 * k) };
  };
  const far = (b) => ({ k: b.width / 950, x: b.left, y: b.top });
  const put = (p) => { machine.style.transform = "translate(" + p.x + "px," + p.y + "px) scale(" + p.k + ")"; };
  function fit() {
    const n = near(); machine.style.setProperty("--kw", (isOpen ? Math.min(790, innerWidth * .89 / n.k) : 790) + "px"); onGlass(Math.round(467 * n.k), Math.round(466 * n.k)); idle.style.fontSize = 34 * n.k + "px";
    put(isOpen ? n : { k: home.clientWidth / 950, x: 0, y: 0 });
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, calm.matches ? 0 : ms));

  async function open() {
    if (isOpen || busy) return; busy = true; const b = home.getBoundingClientRect(); isOpen = true; began = performance.now(); dispatchEvent(new Event("guestbookopen")); box.showModal(); stage.append(machine); machine.classList.remove("moving"); put(far(b)); machine.offsetWidth; machine.classList.add("moving", "lit"); box.classList.add("on");
    window.sound?.glass(.5, .5, .2); window.world.touch(b.left + b.width / 2, b.top + b.height / 2, .9, "guestbook"); fit(); $("guest-close").focus({ preventScroll: true });
    if (!friend && window.companionActs) { friend = window.companionActs.svg.cloneNode(true); friend.querySelector(".hit")?.remove(); friend.querySelector(".c-bubble")?.remove(); friend.setAttribute("aria-hidden", "true"); friend.classList.add("guest-friend"); stage.append(friend); }
    await wait(620); if (!isOpen) return; machine.classList.add("writing"); await wait(420); machine.classList.remove("moving"); if (matchMedia("(hover: hover)").matches && !done.classList.contains("on")) message.focus({ preventScroll: true }); busy = false;
  }
  async function shut() {
    if (!isOpen || busy) return; busy = true; isOpen = false; machine.classList.add("moving"); machine.classList.remove("writing", "lit"); box.classList.remove("on"); document.activeElement?.blur(); put(far(home.getBoundingClientRect())); await wait(860);
    home.append(machine); machine.classList.remove("moving"); fit(); box.close(); busy = false; $("guest-open").focus({ preventScroll: true });
  }
  $("guest-open").addEventListener("click", open); home.addEventListener("click", open); $("guest-close").addEventListener("click", shut); box.addEventListener("cancel", (e) => { e.preventDefault(); shut(); }); box.addEventListener("click", (e) => { if (e.target === box || e.target === stage) shut(); });

  // ---------- the keyboard ----------
  const ROWS = [
    [["Backquote", "`", "ذ"], ..."1234567890".split("").map((d) => ["Digit" + d, d, d]), ["Minus", "-", "-"], ["Equal", "=", "="], ["Backspace", "←", "←", 1.7]],
    [["Tab", "", "", 1.5], ...[..."QWERTYUIOP"].map((c, i) => ["Key" + c, c, "ضصثقفغعهخح"[i]]), ["BracketLeft", "[", "ج"], ["BracketRight", "]", "د"], ["Backslash", "\\", "\\", 1.2]],
    [["CapsLock", "", "", 1.8], ...[..."ASDFGHJKL"].map((c, i) => ["Key" + c, c, "شسيبلاتنم"[i]]), ["Semicolon", ";", "ك"], ["Quote", "'", "ط"], ["Enter", "↵", "↵", 1.9]],
    [["ShiftLeft", "⇧", "⇧", 2.3], ...[..."ZXCVBNM"].map((c, i) => ["Key" + c, c, ["ئ", "ء", "ؤ", "ر", "لا", "ى", "ة"][i]]), ["Comma", ",", "و"], ["Period", ".", "ز"], ["Slash", "/", "ظ"], ["ShiftRight", "⇧", "⇧", 2.4]],
    [["ControlLeft", "", "", 1.6], ["AltLeft", "", "", 1.6], ["Space", "", "", 7.4], ["AltRight", "", "", 1.6], ["ControlRight", "", "", 1.6]]
  ];
  const caps = new Map(), byChar = new Map([[" ", "Space"], ["\n", "Enter"], ["أ", "KeyH"], ["إ", "KeyH"], ["آ", "KeyH"], ["؟", "Slash"], ["?", "Slash"], ["!", "Digit1"], ["،", "KeyK"], [":", "Semicolon"]]); let shift = false;
  for (const row of ROWS) { const line = document.createElement("div"); for (const [code, en, ar, w = 1] of row) { const k = document.createElement("span"), t = document.createElement("b"); k.className = "key"; k.style.flexGrow = w; k.style.flexBasis = w * 10 + "px"; k.dataset.code = code; t.textContent = rtl ? ar : en; k.append(t); line.append(k); caps.set(code, k); if (en) byChar.set(en.toLowerCase(), code); if (ar) byChar.set(ar, code); } keys.append(line); }
  const held = new Map();
  function press(code) {
    const k = caps.get(code); if (!k) return; clearTimeout(held.get(code)); k.classList.add("down"); held.set(code, setTimeout(() => lift(code), 900)); k.dataset.at = performance.now(); window.sound?.key(code === "Space" || code === "Enter" || code === "Backspace");
    if (calm.matches || !isOpen) return; const b = k.getBoundingClientRect(); window.world.touch(b.left + b.width / 2, b.top, .08, "key");
  }
  function lift(code) { const k = caps.get(code); if (!k) return; const left = 85 - (performance.now() - k.dataset.at); clearTimeout(held.get(code)); held.set(code, setTimeout(() => k.classList.remove("down"), Math.max(0, left))); }
  let handled = 0;
  box.addEventListener("keydown", (e) => { if (!caps.has(e.code)) return; handled = 1; if (!e.repeat) press(e.code); }); box.addEventListener("keyup", (e) => { handled = 0; lift(e.code); });
  // Phone keyboards do not say which key it was, so read it from the text.
  form.addEventListener("input", (e) => { error.textContent = ""; if (handled || !e.inputType) return; const c = e.inputType.startsWith("delete") ? "Backspace" : byChar.get(((e.data || "\n").slice(-1)).toLowerCase()); if (c) { press(c); lift(c); } });
  for (const f of [name, message]) f.addEventListener("focus", () => { field = f; });
  // The drawn keys work too.
  keys.addEventListener("pointerdown", (e) => {
    const k = e.target.closest(".key"); if (!k || !machine.classList.contains("writing") || done.classList.contains("on")) return; e.preventDefault(); const code = k.dataset.code; press(code); lift(code);
    if (code.startsWith("Shift")) { shift = !shift; keys.classList.toggle("shift", shift); return; } let c = code === "Space" ? " " : code === "Enter" ? "\n" : code === "Backspace" ? "" : k.textContent; if (code !== "Backspace" && !c) return; if (!shift) c = c.toLowerCase(); shift = false; keys.classList.remove("shift");
    if (c === "\n" && field === name) return; const a = field.selectionStart, z = field.selectionEnd; if (code === "Backspace") field.setRangeText("", a === z ? Math.max(0, a - 1) : a, z, "end"); else if (field.value.length - (z - a) + c.length <= field.maxLength) field.setRangeText(c, a, z, "end"); error.textContent = "";
  });

  // ---------- notes ----------
  const KEY = "guestbook-notes", read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }, write = (n) => { try { localStorage.setItem(KEY, JSON.stringify(n)); return true; } catch { return false; } };
  const topic = () => form.elements.topic.value, topicName = (t) => ui.topics[t] || ui.topics.general;
  function mailTo(n) { mail.href = "mailto:" + window.portfolio.contact.email + "?subject=" + encodeURIComponent(ui.subject + ": " + topicName(n.topic)) + "&body=" + encodeURIComponent(n.message + (n.name ? "\n\n" + n.name : "")); }
  function pages() {
    list.replaceChildren(...read().map((n, i) => { const li = document.createElement("li"), p = document.createElement("p"), small = document.createElement("small"), x = document.createElement("button"); p.textContent = n.message; p.dir = "auto"; small.textContent = [n.name, topicName(n.topic)].filter(Boolean).join(" · "); x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", ui.remove); x.addEventListener("click", () => { const all = read(); all.splice(i, 1); write(all); pages(); }); li.append(p, small, x); return li; }));
  }
  function celebrate(text) { // the words leave the screen and join the current
    if (calm.matches) return; const b = screen.getBoundingClientRect(); window.world.touch(b.left + b.width / 2, b.top + b.height / 2, 1, "note"); window.sound?.sweep();
    const cloud = document.createElement("div"); cloud.className = "letters"; cloud.setAttribute("aria-hidden", "true"); (rtl ? text.split(/\s+/) : [...text.replace(/\s+/g, "")]).slice(0, 70).forEach((c, i) => { const s = document.createElement("span"); s.textContent = c; s.style.cssText = "left:" + (12 + Math.random() * 76) + "%;top:" + (30 + Math.random() * 45) + "%;--x:" + (Math.random() * 260 - 130 | 0) + "px;--r:" + (Math.random() * 90 - 45 | 0) + "deg;animation-delay:" + i * 14 + "ms"; cloud.append(s); }); screen.append(cloud); setTimeout(() => cloud.remove(), 3600);
    [...keys.children].forEach((row, r) => [...row.children].forEach((k, i) => setTimeout(() => { k.classList.add("down"); setTimeout(() => k.classList.remove("down"), 160); }, 120 + i * 42 + r * 30)));
    friend?.classList.add("is-happy"); setTimeout(() => friend?.classList.remove("is-happy"), 3600);
  }
  // Hand a note to the shared guestbook. Returns "sent", "local" (nothing to send to), "down", or why it was refused.
  let began = 0; const retry = $("guest-retry"); let pending = null;
  async function deliver(note) {
    if (!window.cloud.ready) return "local";
    try { const r = await window.cloud.rpc("leave_note", { p_message: note.message, p_name: note.name, p_topic: note.topic, p_lang: note.lang, p_website: form.elements.website.value, p_took: Math.round(Math.min(9e6, performance.now() - began)) }); return r?.ok ? "sent" : ui.refused[r?.reason] ? r.reason : "down"; } catch { return "down"; }
  }
  function report(note, how, kept) {
    status.textContent = how === "sent" ? ui.sent : !kept ? ui.notKept : how === "down" ? ui.down : ui.refused[how] || ui.kept; mail.hidden = how === "sent"; retry.hidden = how === "sent" || how === "local"; pending = how === "sent" ? null : note; if (how === "sent") dispatchEvent(new Event("guestbooksent"));
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); if ($("guest-send").disabled) return; const text = message.value.trim(); if (!text) { error.textContent = ui.empty; message.focus(); return; }
    const note = { name: name.value.trim(), topic: topic(), message: text, lang: window.i18n.lang, at: new Date().toISOString() }; $("guest-send").disabled = true; machine.classList.add("sending"); const how = await deliver(note); $("guest-send").disabled = false; machine.classList.remove("sending");
    if (ui.refused[how]) { error.textContent = ui.refused[how]; message.focus({ preventScroll: true }); return; } // the words stay on the screen
    note.sent = how === "sent"; const kept = write([note, ...read()].slice(0, 30)); $("guest-thanks").textContent = how === "down" ? "" : note.name ? ui.thanksName.replace("{name}", note.name) : ui.thanks; mailTo(note); report(note, how, kept); pages();
    if (how !== "down") celebrate(text); form.classList.add("gone"); form.inert = true; done.classList.add("on"); done.inert = false; form.reset(); done.focus({ preventScroll: true });
  });
  retry.addEventListener("click", async () => {
    if (!pending || retry.disabled) return; const note = pending; retry.disabled = true; const how = await deliver(note); retry.disabled = false; const mine = read().map((n) => n.at === note.at ? { ...n, sent: how === "sent" } : n); report(note, how, write(mine)); if (how === "sent") { $("guest-thanks").textContent = note.name ? ui.thanksName.replace("{name}", note.name) : ui.thanks; celebrate(note.message); } pages();
  });

  // ---------- notes from everyone, once approved ----------
  const wall = $("wall"), wallList = $("wall-list"), more = $("wall-more"); let shared = [], shown = 6;
  const day = new Intl.DateTimeFormat(rtl ? "ar" : "en", { day: "numeric", month: "long", year: "numeric" });
  function paint() {
    wallList.replaceChildren(...shared.slice(0, shown).map((n) => { const li = document.createElement("li"), p = document.createElement("p"), small = document.createElement("small"), who = document.createElement("bdi"); p.textContent = n.message; p.dir = "auto"; who.textContent = n.name; if (n.name) small.append(who, " · "); small.append(topicName(n.topic) + " · " + day.format(new Date(n.created_at))); li.append(p, small); return li; })); more.hidden = shared.length <= shown;
  }
  async function gather() { try { const r = await window.cloud.rpc("approved_notes", { p_limit: 60 }); shared = Array.isArray(r) ? r : []; $("wall-error").hidden = true; wall.hidden = !shared.length; paint(); } catch { wall.hidden = false; $("wall-error").hidden = false; } }
  more.addEventListener("click", () => { shown += 12; paint(); }); $("wall-retry").addEventListener("click", gather);
  if (window.cloud.ready) new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); gather(); } }, { rootMargin: "900px" }).observe($("guestbook"));
  $("guest-again").addEventListener("click", () => { began = performance.now(); done.classList.remove("on"); done.inert = true; form.classList.remove("gone"); form.inert = false; message.focus({ preventScroll: true }); });
  const hush = $("guest-sound"), label = () => { const on = window.sound?.keysOn; hush.setAttribute("aria-pressed", !!on); }; hush.addEventListener("click", () => { window.sound?.setKeys(!window.sound.keysOn); label(); }); addEventListener("soundchange", label); label();
  done.inert = true; addEventListener("resize", fit); new ResizeObserver(() => { if (!isOpen && !busy) fit(); }).observe(home); fit(); machine.classList.add("ready");
  window.guestbook = { open, shut };
})();
