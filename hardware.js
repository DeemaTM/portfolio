"use strict";
// The hardware lab as two things to touch. The words are the original ones; the
// controls act out what they describe: the alarm light, and steering.
(() => {
  const ui = window.i18n.t, { topics } = window.portfolio.lab, el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };
  const alarm = document.getElementById("alarm"), steer = document.getElementById("steer"), [light, wheel, ...others] = topics;
  if (light) {
    const words = el("div", "bench-text"), b = el("button", "button secondary", ui.alarmOn); b.type = "button"; b.setAttribute("aria-pressed", "false"); words.append(el("h3", "", light.title), el("p", "", light.text), b); alarm.append(words);
    const glow = el("span", "beacon"); alarm.querySelector(".artwork")?.append(glow);
    b.addEventListener("click", () => { const on = alarm.classList.toggle("ringing"); b.textContent = on ? ui.alarmOff : ui.alarmOn; b.setAttribute("aria-pressed", on); window.sound?.alarm(on); window.flow.scenes.lab[9] = on ? 2.4 : .6; window.flow.scenes.lab[0] = on ? .8 : .36; if (on) { const r = glow.getBoundingClientRect(); window.world.touch(r.left + r.width / 2, r.top + r.height / 2, .9, "alarm"); } window.companionActs?.react(on ? "!" : ":3"); });
  }
  if (wheel) {
    const w = el("div", "wheel"); w.tabIndex = 0; w.setAttribute("role", "slider"); w.setAttribute("aria-label", ui.wheel); w.setAttribute("aria-valuemin", -180); w.setAttribute("aria-valuemax", 180);
    w.innerHTML = '<svg viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="whA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4166"/><stop offset=".45" stop-color="#241f33"/><stop offset="1" stop-color="#15121d"/></linearGradient><linearGradient id="whB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a98e"/><stop offset="1" stop-color="#6f5544"/></linearGradient></defs><circle cx="120" cy="120" r="98" fill="none" stroke="url(#whA)" stroke-width="25"/><circle cx="120" cy="120" r="110" fill="none" stroke="#8a76c9" stroke-width="1.5" opacity=".7"/><circle cx="120" cy="120" r="86" fill="none" stroke="#0c0b11" stroke-width="2"/><path d="M27 104c30-6 48-2 62 6v24c-20 0-42 4-58 12M213 104c-30-6-48-2-62 6v24c20 0 42 4 58 12M108 148l-6 60h36l-6-60" fill="url(#whB)" stroke="#2a2030" stroke-width="2" stroke-linejoin="round"/><circle cx="120" cy="122" r="34" fill="#1b1726" stroke="#98765D" stroke-width="3"/><path d="M120 104v36M102 122h36M107.500 109.500l25 25M132.500 109.500l-25 25" stroke="#43D6C5" stroke-width="4" stroke-linecap="round"/><path d="M112 13h16v18h-16z" fill="#43D6C5"/></svg>';
    const words = el("div", "bench-text"); words.append(el("h3", "", wheel.title), el("p", "", wheel.text)); steer.append(w, words);
    let a = 0, v = 0, grab = null, raf = 0; const set = () => { w.style.setProperty("--turn", a.toFixed(1) + "deg"); w.setAttribute("aria-valuenow", Math.round(a)); window.flow.steer = a / 180 * Math.PI * .9; };
    const angle = (e) => { const b = w.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; };
    const back = () => { v += -a * .012; v *= .92; a += v; set(); raf = !grab && Math.abs(a) + Math.abs(v) > .1 ? requestAnimationFrame(back) : 0; if (!raf && !grab) { a = v = 0; set(); } }; // self-centres, like a real one
    w.addEventListener("pointerdown", (e) => { w.setPointerCapture(e.pointerId); grab = angle(e); cancelAnimationFrame(raf); v = 0; });
    w.addEventListener("pointermove", (e) => { if (grab === null) return; const n = angle(e); let d = n - grab; if (d > 180) d -= 360; if (d < -180) d += 360; grab = n; a = Math.max(-180, Math.min(180, a + d)); if (Math.abs(a) % 30 < Math.abs(d)) window.sound?.tick(520 + a); set(); });
    for (const n of ["pointerup", "pointercancel"]) w.addEventListener(n, () => { if (grab === null) return; grab = null; if (window.ascii.reduce.matches) { a = 0; set(); } else raf = requestAnimationFrame(back); });
    w.addEventListener("keydown", (e) => { const d = { ArrowLeft: -15, ArrowDown: -15, ArrowRight: 15, ArrowUp: 15, Home: -a }[e.key]; if (d === undefined) return; e.preventDefault(); a = Math.max(-180, Math.min(180, a + d)); set(); }); set();
  }
  for (const t of others) { const n = el("div", "bench-item bench-text"); n.append(el("h3", "", t.title), el("p", "", t.text)); steer.after(n); }
})();
