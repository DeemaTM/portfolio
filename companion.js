"use strict";
// Animated chibi cat companion. Follows the scroll, blinks, wags her tail,
// sways her twin tails with scroll speed, watches the cursor, fixes her hair
// when idle, and reacts to hover and taps. Turn off with `companion: false`
// in content.js.
(() => {
  const data = window.portfolio;
  const companion = document.getElementById("companion");
  const portrait = document.getElementById("portrait");
  if (!data || !data.companion || data.profile.portrait || !companion || !portrait) return;

  const OUT = "#3b2340";
  const MARKUP = `
<svg class="chibi" viewBox="0 0 220 270" xmlns="http://www.w3.org/2000/svg" focusable="false">
  <defs>
    <linearGradient id="cHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ff3e6"/><stop offset=".5" stop-color="#3fc9bd"/><stop offset="1" stop-color="#8a6cf0"/></linearGradient>
    <linearGradient id="cHairLong" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fdccf"/><stop offset=".45" stop-color="#36b9ae"/><stop offset=".8" stop-color="#7b62e6"/><stop offset="1" stop-color="#9b7bff"/></linearGradient>
    <radialGradient id="cFace" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#fff7f3"/><stop offset="1" stop-color="#f9e0d8"/></radialGradient>
    <linearGradient id="cIris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1d26"/><stop offset=".5" stop-color="#249c93"/><stop offset="1" stop-color="#ad90ff"/></linearGradient>
    <linearGradient id="cCloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26232d"/><stop offset="1" stop-color="#141218"/></linearGradient>
    <clipPath id="cClipL"><ellipse cx="105" cy="125" rx="10.5" ry="13"/></clipPath>
    <clipPath id="cClipR"><ellipse cx="145" cy="125" rx="10.5" ry="13"/></clipPath>
  </defs>
  <g id="c-char" stroke-linejoin="round" stroke-linecap="round">
    <g id="c-tail">
      <path d="M146 222 C172 226 196 206 192 178 C189 160 199 146 210 150" fill="none" stroke="${OUT}" stroke-width="13"/>
      <path d="M146 222 C172 226 196 206 192 178 C189 160 199 146 210 150" fill="none" stroke="#3fc9bd" stroke-width="8.5"/>
      <path d="M195 162 C198 152 204 148 210 150" fill="none" stroke="#8a6cf0" stroke-width="8.5"/>
      <path d="M186.5 170 L197.5 166.5" stroke="#dcff53" stroke-width="3"/>
      <path d="M150 220 C170 222 188 208 188 186" fill="none" stroke="#a7f7ed" stroke-width="1.6" opacity=".7"/>
      <path d="M164 216 L156 206 L172 210 Z M164 216 L176 222 L168 228 Z" fill="#b99af8" stroke="${OUT}" stroke-width="1.6"/>
      <circle cx="166" cy="216" r="3.2" fill="#9b78ec" stroke="${OUT}" stroke-width="1.4"/>
    </g>
    <g id="c-body">
      <rect x="119" y="154" width="12" height="26" rx="4" fill="#f2d2c9"/>
      <path d="M108 176 L142 176 C150 190 156 214 162 234 Q125 244 88 234 C94 214 100 190 108 176 Z" fill="url(#cCloth)" stroke="${OUT}" stroke-width="2.2"/>
      <path d="M91 229 Q125 239 159 229" fill="none" stroke="#b99af8" stroke-width="3"/>
      <path d="M93 233.5 Q125 243 157 233.5" fill="none" stroke="#dcff53" stroke-width="1.2" opacity=".9"/>
      <path d="M131 197 L131 206 L135 206 M115 216 L115 223 L108 223 M144 216 L148 221 L148 228" fill="none" stroke="#3fc9bd" stroke-width="1.1"/>
      <circle cx="131" cy="197" r="1.4" fill="#3fc9bd"/><circle cx="115" cy="216" r="1.4" fill="#3fc9bd"/><circle cx="108" cy="223" r="1.4" fill="#dcff53"/><circle cx="148" cy="228" r="1.4" fill="#dcff53"/>
      <path d="M110 176 L125 195 L140 176 Z" fill="#f7f4ef" stroke="${OUT}" stroke-width="1.6"/>
      <path d="M121 189 L129 189 L127.5 203 L125 206 L122.5 203 Z" fill="#b99af8" stroke="${OUT}" stroke-width="1.3"/>
      <rect x="108" y="207" width="5.5" height="5.5" rx="1.2" fill="#8f5fe8"/><rect x="115" y="207" width="5.5" height="5.5" rx="1.2" fill="#b99af8"/>
      <path d="M140 200.5 L141.4 204.6 L145.5 206 L141.4 207.4 L140 211.5 L138.6 207.4 L134.5 206 L138.6 204.6 Z" fill="#dcff53"/>
      <rect x="110" y="235" width="10" height="13" fill="#f7f4ef" stroke="${OUT}" stroke-width="1.6"/>
      <rect x="130" y="235" width="10" height="13" fill="#f7f4ef" stroke="${OUT}" stroke-width="1.6"/>
      <rect x="105" y="245" width="17" height="12" rx="5.5" fill="#19171e" stroke="${OUT}" stroke-width="1.8"/>
      <rect x="128" y="245" width="17" height="12" rx="5.5" fill="#19171e" stroke="${OUT}" stroke-width="1.8"/>
      <path d="M106 182 C98 190 92 202 92 212 L102 214 C103 204 107 196 112 190 Z" fill="url(#cCloth)" stroke="${OUT}" stroke-width="2"/>
      <circle cx="96" cy="216" r="6" fill="#fbe6de" stroke="${OUT}" stroke-width="1.8"/>
    </g>
    <g id="c-head">
      <g id="c-twinL">
        <path d="M74 80 C50 92 40 125 48 158 C52 175 44 188 36 196 C58 194 72 178 74 160 C77 135 80 110 86 92 Z" fill="url(#cHairLong)" stroke="${OUT}" stroke-width="2.2"/>
        <path d="M64 104 C56 126 58 150 52 176" fill="none" stroke="#2a9f97" stroke-width="1.8"/>
      </g>
      <g id="c-twinR">
        <path d="M176 80 C200 92 210 125 202 158 C198 175 206 188 214 196 C192 194 178 178 176 160 C173 135 170 110 164 92 Z" fill="url(#cHairLong)" stroke="${OUT}" stroke-width="2.2"/>
        <path d="M186 104 C194 126 192 150 198 176" fill="none" stroke="#2a9f97" stroke-width="1.8"/>
      </g>
      <g id="c-earL">
        <path d="M80 76 L84 26 Q86 21 91 25 L116 52 Z" fill="url(#cHair)" stroke="${OUT}" stroke-width="2.2"/>
        <path d="M87 64 L89 37 L106 54 Z" fill="#c9b2ff"/>
      </g>
      <g id="c-earR">
        <path d="M170 76 L166 26 Q164 21 159 25 L134 52 Z" fill="url(#cHair)" stroke="${OUT}" stroke-width="2.2"/>
        <path d="M163 64 L161 37 L144 54 Z" fill="#c9b2ff"/>
      </g>
      <path d="M66 112 C62 66 96 46 125 46 C154 46 188 66 184 112 C186 134 182 150 176 156 Q125 140 74 156 C68 150 64 134 66 112 Z" fill="url(#cHair)" stroke="${OUT}" stroke-width="2.2"/>
      <rect x="64" y="79" width="16" height="13" rx="4.5" fill="#19171e" stroke="${OUT}" stroke-width="1.6"/>
      <path d="M67.5 85.5 L76.5 85.5" stroke="#dcff53" stroke-width="2.2"/>
      <rect x="170" y="79" width="16" height="13" rx="4.5" fill="#19171e" stroke="${OUT}" stroke-width="1.6"/>
      <path d="M173.5 85.5 L182.5 85.5" stroke="#dcff53" stroke-width="2.2"/>
      <ellipse cx="125" cy="118" rx="49" ry="44" fill="url(#cFace)" stroke="${OUT}" stroke-width="2.2"/>
      <path d="M74 112 C72 80 96 62 125 62 C154 62 178 80 176 112 Q171 99 166 94 Q163 104 158 110 Q154 96 148 90 Q145 100 140 106 Q136 94 131 88 Q129 95 125 100 Q121 95 119 88 Q114 94 110 106 Q105 100 102 90 Q96 96 92 110 Q87 104 84 94 Q79 99 74 112 Z" fill="url(#cHair)" stroke="${OUT}" stroke-width="2.2"/>
      <path d="M100 73 Q125 64 150 73" fill="none" stroke="#e6fffb" stroke-width="3" opacity=".85"/>
      <path d="M78 100 C70 124 72 150 80 172 C86 160 88 140 90 118 Z" fill="url(#cHair)" stroke="${OUT}" stroke-width="2"/>
      <path d="M172 100 C180 124 178 150 170 172 C164 160 162 140 160 118 Z" fill="url(#cHair)" stroke="${OUT}" stroke-width="2"/>
      <ellipse cx="96" cy="142" rx="8" ry="4.5" fill="#ff9fb6" opacity=".55"/>
      <ellipse cx="154" cy="142" rx="8" ry="4.5" fill="#ff9fb6" opacity=".55"/>
      <path d="M92 142 l3 -3 M97 142 l3 -3 M150 142 l3 -3 M155 142 l3 -3" stroke="#ff7f9c" stroke-width="1.2"/>
      <g id="c-eyeL">
        <ellipse cx="105" cy="125" rx="10.5" ry="13" fill="#fff"/>
        <g clip-path="url(#cClipL)"><g id="c-lookL">
          <ellipse cx="105" cy="126" rx="9" ry="11.5" fill="url(#cIris)"/>
          <ellipse cx="105" cy="127" rx="4" ry="5.5" fill="#1a0d1f"/>
          <path d="M105 121.5 L106.3 125.7 L110.5 127 L106.3 128.3 L105 132.5 L103.7 128.3 L99.5 127 L103.7 125.7 Z" fill="#fff"/>
          <circle cx="101" cy="120" r="3" fill="#fff"/><circle cx="108.5" cy="131.5" r="1.5" fill="#fff" opacity=".8"/>
        </g></g>
        <path d="M93.5 120 Q105 107.5 116.5 119 M93.5 120 L89.5 117.5" fill="none" stroke="${OUT}" stroke-width="3.4"/>
        <path d="M99 138.5 Q105 140.5 111 138.5" fill="none" stroke="${OUT}" stroke-width="1.2" opacity=".5"/>
      </g>
      <g id="c-eyeR">
        <ellipse cx="145" cy="125" rx="10.5" ry="13" fill="#fff"/>
        <g clip-path="url(#cClipR)"><g id="c-lookR">
          <ellipse cx="145" cy="126" rx="9" ry="11.5" fill="url(#cIris)"/>
          <ellipse cx="145" cy="127" rx="4" ry="5.5" fill="#1a0d1f"/>
          <path d="M145 121.5 L146.3 125.7 L150.5 127 L146.3 128.3 L145 132.5 L143.7 128.3 L139.5 127 L143.7 125.7 Z" fill="#fff"/>
          <circle cx="141" cy="120" r="3" fill="#fff"/><circle cx="148.5" cy="131.5" r="1.5" fill="#fff" opacity=".8"/>
        </g></g>
        <path d="M133.5 119 Q145 107.5 156.5 120 M156.5 120 L160.5 117.5" fill="none" stroke="${OUT}" stroke-width="3.4"/>
        <path d="M139 138.5 Q145 140.5 151 138.5" fill="none" stroke="${OUT}" stroke-width="1.2" opacity=".5"/>
      </g>
      <path id="c-happy" d="M95 128 Q105 116 115 128 M135 128 Q145 116 155 128" fill="none" stroke="${OUT}" stroke-width="3.4"/>
      <path d="M118 145 Q121.5 149.5 125 145 Q128.5 149.5 132 145" fill="none" stroke="${OUT}" stroke-width="2"/>
      <g id="c-clipL">
        <circle cx="85.5" cy="61" r="4" fill="#fff" stroke="${OUT}" stroke-width="1.6"/><circle cx="98.5" cy="61" r="4" fill="#fff" stroke="${OUT}" stroke-width="1.6"/>
        <circle cx="92" cy="69" r="8.5" fill="#fff" stroke="${OUT}" stroke-width="1.8"/>
        <ellipse cx="92" cy="72" rx="3.2" ry="2.3" fill="#f3d6dd"/>
        <circle cx="89" cy="67.5" r="1.2" fill="${OUT}"/><circle cx="95" cy="67.5" r="1.2" fill="${OUT}"/><circle cx="92" cy="71.2" r=".9" fill="${OUT}"/>
      </g>
      <g id="c-clipR">
        <circle cx="153.5" cy="59" r="4" fill="#19171e" stroke="${OUT}" stroke-width="1.6"/><circle cx="166.5" cy="59" r="4" fill="#19171e" stroke="${OUT}" stroke-width="1.6"/>
        <circle cx="160" cy="67" r="8.5" fill="#19171e" stroke="${OUT}" stroke-width="1.8"/>
        <ellipse cx="160" cy="70.2" rx="3.4" ry="2.5" fill="#f7f4ef"/>
        <circle cx="157" cy="65.2" r="1.3" fill="#f7f4ef"/><circle cx="163" cy="65.2" r="1.3" fill="#f7f4ef"/><circle cx="160" cy="69.4" r=".9" fill="#19171e"/>
      </g>
      <g class="c-light" fill="none" stroke-linecap="round"><path d="M182 108 C184 130 181 144 176 152" stroke="#c9b6ff" stroke-width="2.6" opacity=".85"/><path d="M68 108 C66 128 69 144 73 151" stroke="#c8fff6" stroke-width="2.2" opacity=".8"/><path d="M201 118 C206 138 200 154 199 164" stroke="#d9ccff" stroke-width="2" opacity=".75"/><path d="M50 118 C45 136 49 150 50 162" stroke="#c8fff6" stroke-width="1.8" opacity=".7"/><path d="M93 60 C108 51 140 51 156 60" stroke="#f2fffd" stroke-width="2.4" opacity=".6"/></g>
      <g id="c-phones"><path d="M69 106 C66 52 98 38 125 38 C152 38 184 52 181 106" fill="none" stroke="${OUT}" stroke-width="8"/><path d="M69 106 C66 52 98 38 125 38 C152 38 184 52 181 106" fill="none" stroke="#98765D" stroke-width="4.4"/><rect x="58" y="96" width="19" height="33" rx="9" fill="#241f33" stroke="${OUT}" stroke-width="2"/><rect x="173" y="96" width="19" height="33" rx="9" fill="#241f33" stroke="${OUT}" stroke-width="2"/><rect class="c-led" x="64" y="104" width="6" height="17" rx="3" fill="#43D6C5"/><rect class="c-led" x="180" y="104" width="6" height="17" rx="3" fill="#43D6C5"/></g>
    </g>
    <g id="c-armR">
      <path d="M144 182 C152 190 158 202 158 212 L148 214 C147 204 143 196 138 190 Z" fill="url(#cCloth)" stroke="${OUT}" stroke-width="2"/>
      <circle cx="154" cy="216" r="6" fill="#fbe6de" stroke="${OUT}" stroke-width="1.8"/>
    </g>
  </g>
  <g id="c-bubble" class="c-bubble" opacity="0">
    <path d="M46 37 L62 51 L36 40 Z" fill="#17151b" stroke="#b99af8" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="4" y="8" width="62" height="32" rx="16" fill="#17151b" stroke="#b99af8" stroke-width="1.6"/>
    <path d="M37 40 L45.5 40" stroke="#17151b" stroke-width="2.6"/>
    <text id="c-say" x="35" y="29.5" text-anchor="middle" font-family="Consolas, 'IBM Plex Sans Arabic', Tahoma, monospace" font-weight="700" font-size="15" fill="#f1eee8">:3</text>
  </g>
  <ellipse class="hit" cx="125" cy="150" rx="74" ry="106" fill="transparent"/>
</svg>`;

  companion.innerHTML = MARKUP;
  const svg = companion.querySelector("svg");
  const part = (id) => svg.querySelector("#" + id);
  const P = {
    char: part("c-char"), head: part("c-head"), tail: part("c-tail"),
    twinL: part("c-twinL"), twinR: part("c-twinR"), earL: part("c-earL"), earR: part("c-earR"),
    armR: part("c-armR"), eyeL: part("c-eyeL"), eyeR: part("c-eyeR"),
    lookL: part("c-lookL"), lookR: part("c-lookR"), clipR: part("c-clipR"),
    bubble: part("c-bubble"), say: part("c-say"), hit: svg.querySelector(".hit")
  };
  const RATIO = 270 / 220;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  // ---------- state + tweens ----------
  const s = { head: 0, headTilt: 0, tail: 0, phase: 0, twin: 0, twinV: 0, earL: 0, earR: 0, arm: 0,
    hop: 0, blink: 1, lookX: 0, lookY: 0, lookTX: 0, lookTY: 0, bubble: 0, clip: 0 };
  let tweens = [];
  const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  function tween(key, to, ms) {
    tweens = tweens.filter((t) => { if (t.key === key) { t.resolve(); return false; } return true; });
    return new Promise((resolve) => tweens.push({ key, from: s[key], to, ms, start: performance.now(), resolve }));
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function render() {
    P.char.setAttribute("transform", `translate(0 ${-s.hop})`);
    P.head.setAttribute("transform", `rotate(${s.head} 125 165)`);
    P.tail.setAttribute("transform", `rotate(${s.tail} 148 222)`);
    P.twinL.setAttribute("transform", `rotate(${s.twin} 76 84)`);
    P.twinR.setAttribute("transform", `rotate(${-s.twin} 174 84)`);
    P.earL.setAttribute("transform", `rotate(${-s.earL} 96 60)`);
    P.earR.setAttribute("transform", `rotate(${s.earR} 154 60)`);
    P.armR.setAttribute("transform", `rotate(${s.arm} 146 186)`);
    P.clipR.setAttribute("transform", `rotate(${s.clip} 160 67)`);
    const lid = `translate(0 ${125 * (1 - s.blink)}) scale(1 ${s.blink})`;
    P.eyeL.setAttribute("transform", lid);
    P.eyeR.setAttribute("transform", lid);
    const look = `translate(${s.lookX} ${s.lookY})`;
    P.lookL.setAttribute("transform", look);
    P.lookR.setAttribute("transform", look);
    const b = .6 + .4 * s.bubble;
    P.bubble.setAttribute("opacity", s.bubble.toFixed(3));
    P.bubble.setAttribute("transform", `translate(${62 * (1 - b)} ${51 * (1 - b)}) scale(${b})`);
  }

  // ---------- actions ----------
  let busy = false, happyOn = false, lookOverride = false, sayTimer = 0;
  async function blink() {
    await tween("blink", .08, 70); await tween("blink", 1, 120);
    if (Math.random() < .2) { await wait(90); await tween("blink", .08, 70); await tween("blink", 1, 120); }
  }
  function say(text, ms = 1500) {
    P.say.textContent = text;
    tween("bubble", 1, 170);
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => tween("bubble", 0, 220), ms);
  }
  async function flick(key) { await tween(key, 20, 90); await tween(key, 0, 160); }
  function happy(ms = 1100) {
    happyOn = true; svg.classList.add("is-happy");
    setTimeout(() => { happyOn = false; svg.classList.remove("is-happy"); }, ms);
  }
  async function hop() { await tween("hop", 11, 170); await tween("hop", 0, 230); }
  async function fixHair() {
    busy = true;
    tween("headTilt", 7, 380);
    await tween("arm", -145, 380);
    for (let i = 0; i < 2; i++) {
      tween("clip", -14, 130);
      await tween("arm", -133, 140);
      tween("clip", 0, 130);
      await tween("arm", -148, 140);
    }
    happy(700);
    await wait(250);
    tween("headTilt", 0, 420);
    await tween("arm", 0, 420);
    busy = false;
  }
  async function lookAround() {
    busy = true; lookOverride = true;
    s.lookTX = -2.8; s.lookTY = .4; await wait(650);
    s.lookTX = 2.8; await wait(650);
    lookOverride = false; busy = false;
  }
  function idleAction() {
    const r = Math.random();
    if (r < .4) fixHair();
    else if (r < .65) lookAround();
    else if (r < .85) { flick("earL"); setTimeout(() => flick("earR"), 160); say(chat.idle[1]); }
    else { flick("earR"); say(chat.idle[0]); }
  }

  // ---------- interaction ----------
  const chat = (window.i18n && window.i18n.t.chatter) || { hover: ":3", idle: ["nya~", ":3"], tap: ["nya~", "hi!", ":3", "♡", "✦"] };
  let pointer = null;
  addEventListener("pointermove", (e) => { pointer = { x: e.clientX, y: e.clientY }; }, { passive: true });
  document.addEventListener("pointerleave", () => { pointer = null; });
  P.hit.addEventListener("pointerenter", () => {
    flick("earL"); setTimeout(() => flick("earR"), 120);
    if (s.bubble < .5) say(chat.hover, 1300);
  });
  const phrases = chat.tap;
  let lastPhrase = "";
  P.hit.addEventListener("click", (e) => {
    e.stopPropagation();
    let p; do { p = phrases[Math.floor(Math.random() * phrases.length)]; } while (p === lastPhrase);
    lastPhrase = p;
    happy(); hop(); say(p, 1400);
  });

  // ---------- main loop ----------
  let running = false, last = 0, lastScroll = scrollY, vel = 0, idleSince = 0, nextBlink = 0, nextIdle = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const dy = scrollY - lastScroll; lastScroll = scrollY;
    vel += (dy / dt - vel) * Math.min(1, dt * 9);
    if (Math.abs(dy) > .5) idleSince = now;

    tweens = tweens.filter((t) => {
      const p = Math.min(1, (now - t.start) / t.ms);
      s[t.key] = t.from + (t.to - t.from) * ease(p);
      if (p === 1) { t.resolve(); return false; }
      return true;
    });

    const speed = Math.min(Math.abs(vel), 2600);
    s.phase += dt * (3.2 + speed / 300);
    s.tail = Math.sin(s.phase) * (11 + speed / 140);

    const twinTarget = Math.max(-24, Math.min(24, vel / 55)) + Math.sin(now / 650) * 2;
    s.twinV += (120 * (twinTarget - s.twin) - 12 * s.twinV) * dt;
    s.twin += s.twinV * dt;

    const headTarget = s.headTilt + Math.max(-6, Math.min(6, -vel / 260)) + Math.sin(now / 1300) * 1.2;
    s.head += (headTarget + (window.flow?.energy || 0) * Math.sin(now / 405) * 9 - s.head) * Math.min(1, dt * 6);

    if (!lookOverride) {
      if (pointer) {
        const box = svg.getBoundingClientRect();
        const dx = pointer.x - (box.left + box.width * 125 / 220);
        const dyp = pointer.y - (box.top + box.height * 125 / 270);
        const d = Math.hypot(dx, dyp) || 1, f = Math.min(1, d / 220);
        s.lookTX = dx / d * 2.8 * f; s.lookTY = dyp / d * 2.2 * f;
      } else { s.lookTX = 0; s.lookTY = 0; }
    }
    s.lookX += (s.lookTX - s.lookX) * Math.min(1, dt * 10);
    s.lookY += (s.lookTY - s.lookY) * Math.min(1, dt * 10);

    if (now > nextBlink) { if (!happyOn) blink(); nextBlink = now + 2200 + Math.random() * 3300; }
    if (!busy && now > nextIdle && now - idleSince > 1200) { idleAction(); nextIdle = now + 6500 + Math.random() * 4500; }

    render();
    requestAnimationFrame(frame);
  }
  function start() {
    if (running) return;
    running = true; last = performance.now(); lastScroll = scrollY;
    nextBlink = last + 1500; nextIdle = last + 5000; idleSince = last;
    requestAnimationFrame(frame);
  }
  function stop() { running = false; }

  // ---------- her route ----------
  // A list of places along the page: a point to stand on, and the scroll position
  // that belongs to it. Between two places she crosses in an arc, driven by the
  // scroll itself, so she travels exactly as fast as the visitor does.
  const small = matchMedia("(max-width: 860px)"), $ = (id) => document.getElementById(id), rtl = document.documentElement.dir === "rtl";
  const CARD_ANGLE = -8; // matches .id-card rotate(-8deg) in styles.css
  const smooth = (v) => { const p = Math.min(1, Math.max(0, v)); return p * p * (3 - 2 * p); };
  const spot = { x: -999, y: -999, r: 0 };
  let route = [], placeFrame = 0, leg = 0, leaning = 0;
  const top = (n) => n.getBoundingClientRect().top + scrollY;
  // Stand on the top edge of an element, f of the way along it (mirrored in Arabic).
  const on = (n, f, drop = 0) => () => { const b = n.getBoundingClientRect(); return { x: b.left + b.width * (rtl ? 1 - f : f), y: b.top + drop }; };

  function plan() {
    const info = window.journeyInfo, vh = innerHeight, list = [], add = (at, get, more) => list.push({ at, get, ...more }); if (!info) return;
    const last = $("hero-name").lastElementChild; add(0, () => { if (small.matches) { const b = $("hero-name").getBoundingClientRect(), f = parseFloat(getComputedStyle($("hero-name")).fontSize); return { x: b.left + b.width * (rtl ? .2 : .78), y: b.top + f * (rtl ? .3 : .16) }; } const b = last.getBoundingClientRect(), up = parseFloat(getComputedStyle(last).fontSize) * (b.height / (last.offsetHeight || 1)) * .13; return { x: rtl ? b.left + b.width * .2 : b.left + b.width * .86, y: b.top + up }; });
    info.stops.forEach((stop, i) => {
      if (info.flat()) { if (stop.host) add(info.scrollOf(i), on(stop.host, i % 2 ? .1 : .9, -12)); return; }
      const v = $("journey-view"), base = stop.host || stop.querySelector("h2"), side = stop.host ? (stop.classList.contains("flip") ? .12 : .88) : .8;
      const spotOn = () => { let x = 0, y = 0, n = base; while (n && n !== v) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } const b = v.getBoundingClientRect(), w = base.offsetWidth; const f = rtl ? 1 - side : side; return { x: b.left + x + Math.min(w * f, innerWidth * .9), y: b.top + y + (stop.host ? -13 : base.offsetHeight * .02) }; };
      add(info.scrollOf(i), spotOn, { stop, along: side });
    });
    add(top($("studio")) + $("studio").offsetHeight - vh, on($("studio-panel"), small.matches ? .86 : .9));
    add(Math.max(top($("id-desk")) + $("id-desk").offsetHeight / 2 - vh * .52, 0), dock, { dock: true });
    const t = $("bio-track"), bio = $("bio"), y0 = top(t), run = t.offsetHeight - vh;
    // Through the biography: the letters make room for her (see glyphs.js).
    const walk = (p) => () => { const b = bio.getBoundingClientRect(), f = rtl ? 1 - p : p; return { x: b.left + b.width * (-.02 + f * 1.04), y: b.top + b.height * (.24 + .62 * p) + Math.sin(p * 7.5) * b.height * .16 + 46 }; };
    for (let i = 0; i <= 6; i++) add(y0 + run * (.06 + i / 6 * .88), walk(i / 6), { line: i > 0, wade: true });
    const art = $("lab-art") || $("alarm"); add(top(art) - vh * .36, on(art, .84)); add(top($("steer")) - vh * .3, on($("steer").querySelector(".wheel") || $("steer"), .5, 6)); add(top($("guest-home")) - vh * .3, on($("guest-home"), .5, $("guest-home").offsetWidth * .06));
    add(top($("contact")) - vh * .1, on($("contact-title"), small.matches ? .84 : .72, 8)); add(top($("contact-links") || $("contact-actions")) - vh * .55, on($("contact-actions"), .93));
    route = list.sort((a, b) => a.at - b.at);
  }
  function dock() {
    const b = portrait.getBoundingClientRect(), fh = portrait.offsetHeight, fw = portrait.offsetWidth, h = Math.min(fh * 1.02, fw * .95 * RATIO), w = h / RATIO, a = CARD_ANGLE * Math.PI / 180, ly = fh / 2 - h * .013;
    return { x: b.left + b.width / 2 - ly * Math.sin(a), y: b.top + b.height / 2 + ly * Math.cos(a), w, turn: CARD_ANGLE };
  }

  function placeCompanion() {
    placeFrame = 0; if (!route.length) return; const y = scrollY; let i = 0; while (i < route.length - 2 && route[i + 1].at <= y) i++;
    const A = route[i], B = route[i + 1], u = (y - A.at) / Math.max(1, B.at - A.at), t = reducedMotion.matches ? (u > .5 ? 1 : 0) : B.line ? Math.min(1, Math.max(0, u)) : smooth((u - .28) / .44), a = A.get(), b = B.get(), size = small.matches ? 62 : Math.min(112, innerHeight * .128);
    const wa = a.w || size, wb = b.w || size, w = wa + (wb - wa) * t, arc = B.line ? Math.abs(Math.sin(t * Math.PI)) * 5 : Math.sin(t * Math.PI) * Math.min(90, innerHeight * .1), turn = (a.turn || 0) * (1 - t) + (b.turn || 0) * t;
    let fx = a.x + (b.x - a.x) * t, fy = a.y + (b.y - a.y) * t - arc; const h = w * RATIO, free = !(A.dock && t < .5) && !(B.dock && t > .5);
    if (free) { fx = Math.min(innerWidth - w * .46, Math.max(w * .46, fx)); fy = Math.min(innerHeight - 6, Math.max((small.matches ? 58 : 62) + h * .93, fy)); }
    const lean = B.line || reducedMotion.matches ? 0 : Math.sin(t * Math.PI) * Math.sign(b.x - a.x) * 9; leaning += (lean - leaning) * .2;
    // feet are at 257/270 of the drawing, her middle at 125/220
    companion.style.width = w + "px"; companion.style.transform = "translate3d(" + (fx - w * .568) + "px," + (fy - h * .952) + "px,0) rotate(" + (turn + leaning) + "deg)"; companion.style.transformOrigin = "56.8% 95.2%";
    companion.dataset.pose = t > .03 && t < .97 || B.line ? "travel" : A.dock || B.dock ? "peek" : "idle"; companion.classList.toggle("wading", !!(A.wade && B.wade) || !!(B.wade && t > .6) || !!(A.wade && t < .4));
    spot.x = fx; spot.y = fy - h * .5; spot.r = w * (small.matches ? .78 : .74);
    const now = t > .5 ? i + 1 : i; if (now !== leg) { leg = now; const place = route[leg]; if (!reducedMotion.matches && !place.line) setTimeout(() => { if (route[leg] !== place) return; hop(); }, 260); }
  }
  const schedule = () => { if (!placeFrame) placeFrame = requestAnimationFrame(placeCompanion); };
  let planTimer = 0; const replan = () => { clearTimeout(planTimer); planTimer = setTimeout(() => { plan(); placeCompanion(); }, 120); };
  new ResizeObserver(replan).observe(document.body); addEventListener("resize", replan); document.fonts.ready.then(replan);
  // The places move while curtains settle and pages load, so follow gently too.
  setInterval(() => { if (!document.hidden) schedule(); }, 400);

  function syncMotion() {
    companion.classList.toggle("is-still", reducedMotion.matches);
    if (reducedMotion.matches) { stop(); Object.assign(s, { head: 0, tail: 0, twin: 0, arm: 0, hop: 0, blink: 1, lookX: 0, lookY: 0, bubble: 0, clip: 0 }); render(); } else start();
    companion.hidden = false; plan(); placeCompanion();
  }

  // She notices things: arriving somewhere, a curtain being opened, the music.
  const greetings = { work: "✦", archive: "♡", studio: "3D!", lab: "+*+", contact: chat.tap[1] };
  const react = (text) => { if (reducedMotion.matches) return; happy(1000); hop(); say(text, 1500); };
  addEventListener("sectionchange", (e) => { if (!reducedMotion.matches && greetings[e.detail]) setTimeout(() => say(greetings[e.detail], 1500), 420); });
  addEventListener("projectopen", () => react("♪"));
  new MutationObserver(() => { const on = document.documentElement.classList.contains("music-on"); if (on !== svg.classList.contains("listening")) { svg.classList.toggle("listening", on); if (on) react("♪"); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  window.companionActs = { say, hop, happy, react, svg, spot, route: () => route };
  reducedMotion.addEventListener("change", syncMotion);
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (!reducedMotion.matches) start(); });
  render();
  syncMotion();
})();
