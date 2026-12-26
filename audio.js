"use strict";
// Music player + small synthesised interaction sounds. Nothing plays until the
// visitor presses play; volume and choices are remembered. The music is read by
// an analyser so the current, the curtains and the sculpture can breathe with it.
(() => {
  const $ = (id) => document.getElementById(id), ui = window.i18n.t, lang = window.i18n.lang, list = window.tracks || [];
  const box = $("player"), play = $("player-play"), more = $("player-more"), mute = $("player-mute"), slider = $("player-volume"), level = $("player-level"), next = $("player-next"), fxBeads = $("player-beads"), fxKeys = $("player-keys"), title = $("player-title"), wave = $("player-wave"), status = $("player-status");
  if (!list.length) { box.hidden = true; return; }
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem("sound-" + k)) ?? d; } catch { return d; } }, save = (k, v) => { try { localStorage.setItem("sound-" + k, JSON.stringify(v)); } catch {} };
  let ctx, music, duck, effects, scan, bins, track = Math.min(list.length - 1, Math.max(0, read("track", 0) | 0)), volume = Math.min(1, Math.max(0, read("volume", .6))), muted = !!read("muted", false), beadsOn = !!read("beads", true), keysOn = !!read("keys", true), wanted = false, failed = 0;
  const audio = new Audio(); audio.preload = "none"; audio.loop = true;

  function wire() { // needs a user gesture, so it is built on first use
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); music = ctx.createGain(); duck = ctx.createGain(); effects = ctx.createGain(); effects.gain.value = .9; scan = ctx.createAnalyser(); scan.fftSize = 512; scan.smoothingTimeConstant = .82; bins = new Uint8Array(scan.frequencyBinCount); ctx.createMediaElementSource(audio).connect(scan); scan.connect(duck).connect(music).connect(ctx.destination); effects.connect(ctx.destination); apply(0); }
    if (ctx.state === "suspended") ctx.resume(); return true;
  }
  // Loudness is heard on a curve, so the slider is squared.
  function apply(time = .06) { if (ctx) { music.gain.cancelScheduledValues(ctx.currentTime); music.gain.setTargetAtTime(muted ? 0 : volume * volume, ctx.currentTime, time || .001); } }
  function show() {
    const on = wanted && !audio.paused; box.classList.toggle("is-playing", on); document.documentElement.classList.toggle("music-on", on); play.setAttribute("aria-pressed", on); play.setAttribute("aria-label", on ? ui.pause : ui.play);
    box.classList.toggle("is-muted", muted || volume === 0); mute.setAttribute("aria-pressed", muted); mute.setAttribute("aria-label", muted ? ui.unmute : ui.mute);
    const pc = Math.round(volume * 100); slider.value = pc; slider.style.setProperty("--v", pc + "%"); slider.setAttribute("aria-valuetext", muted ? ui.mute : pc + "%"); level.value = muted ? "0%" : pc + "%";
    title.textContent = list[track].title[lang] || list[track].title.en; next.hidden = list.length < 2; next.setAttribute("aria-label", ui.nextTrack); more.setAttribute("aria-label", ui.openPlayer + ": " + title.textContent); fxBeads.setAttribute("aria-pressed", beadsOn); fxKeys.setAttribute("aria-pressed", keysOn); dispatchEvent(new Event("soundchange"));
  }
  function load() { const url = new URL(list[track].file, document.baseURI).href; if (audio.src !== url) audio.src = url; }
  async function begin() { status.textContent = ""; load(); wanted = true; wire(); try { await audio.play(); failed = 0; if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: title.textContent, artist: "Deema Almanea" }); } catch (e) { if (e.name !== "AbortError") { wanted = false; if (e.name === "NotSupportedError") status.textContent = ui.musicMissing; } } show(); }
  function halt() { wanted = false; audio.pause(); show(); }
  function skip() { track = (track + 1) % list.length; save("track", track); const go = wanted; audio.pause(); load(); show(); if (go) begin(); }
  audio.addEventListener("error", () => { if (!audio.src) return; status.textContent = title.textContent + ": " + ui.musicMissing; if (wanted && ++failed < list.length) skip(); else halt(); });
  audio.addEventListener("pause", show); audio.addEventListener("playing", show);

  play.addEventListener("click", () => wanted && !audio.paused ? halt() : begin());
  slider.addEventListener("input", () => { volume = slider.value / 100; if (volume > 0) muted = false; save("volume", volume); save("muted", muted); apply(); show(); });
  mute.addEventListener("click", () => { muted = !muted; if (!muted && volume === 0) { volume = .4; save("volume", volume); } save("muted", muted); apply(); show(); });
  next.addEventListener("click", skip); fxBeads.addEventListener("click", () => window.sound.setBeads(!beadsOn)); fxKeys.addEventListener("click", () => window.sound.setKeys(!keysOn));
  more.addEventListener("click", () => { const open = box.classList.toggle("is-open"); more.setAttribute("aria-expanded", open); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && box.classList.contains("is-open")) { box.classList.remove("is-open"); more.setAttribute("aria-expanded", false); more.focus(); } });
  document.addEventListener("pointerdown", (e) => { if (!box.contains(e.target)) { box.classList.remove("is-open"); more.setAttribute("aria-expanded", false); } });

  // Project videos have their own sound: step back while one plays.
  const quiet = (on) => { if (ctx) duck.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, on ? .25 : .7); };
  document.addEventListener("play", (e) => { if (e.target.tagName === "VIDEO") quiet(true); }, true); for (const n of ["pause", "ended", "emptied"]) document.addEventListener(n, (e) => { if (e.target.tagName === "VIDEO") quiet(false); }, true); $("detail").addEventListener("close", () => quiet(false));

  // ---------- interaction sounds ----------
  // Pitches come from the chords of the track that is loaded, so a touch is
  // always in tune with the music. Beads and keyboard have their own switches.
  const NOTES = [[68, 70, 72, 75, 77, 80], [64, 67, 69, 71, 74, 76]], scale = () => NOTES[track % NOTES.length], hz = (m) => 440 * 2 ** ((m - 69) / 12), live = () => ctx && ctx.state === "running"; let ring = 0;
  function voice(f, len, gain, pan, type = "sine") { const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner?.(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .002); g.gain.exponentialRampToValueAtTime(.00005, t + len); o.connect(g); if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p).connect(effects); } else g.connect(effects); o.start(t); o.stop(t + len + .02); o.onended = () => { g.disconnect(); p?.disconnect(); }; }
  // One small glass bead against another: a few uneven partials that die quickly.
  function glass(at = .5, power = .4, low = .5) { if (!beadsOn || !live() || ring > 7) return; ring++; setTimeout(() => ring--, 260); const s = scale(), f = hz(s[Math.random() * s.length | 0] + (low > .6 ? 24 : 36)) * (.994 + Math.random() * .012), v = .05 * Math.min(1, power) * (.7 + Math.random() * .5), pan = at * 1.4 - .7, soft = .7 + Math.random() * .6; voice(f, .26 * soft, v, pan); voice(f * 2.74, .11 * soft, v * .42, pan); voice(f * 5.18, .04, v * .16, pan); }
  let hiss; // a soft key: felt-covered tap plus a little body
  function key(wide) { if (!keysOn || !live()) return; const t = ctx.currentTime, f = ctx.createBiquadFilter(), g = ctx.createGain(), n = ctx.createBufferSource(); if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate * .06, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } n.buffer = hiss; n.playbackRate.value = .85 + Math.random() * .3; f.type = "bandpass"; f.frequency.value = (wide ? 900 : 1500) + Math.random() * 500; f.Q.value = .9; g.gain.setValueAtTime(.075 + Math.random() * .03, t); g.gain.exponentialRampToValueAtTime(.0002, t + .035); n.connect(f).connect(g).connect(effects); n.start(t); n.onended = () => g.disconnect(); voice((wide ? 128 : 172) + Math.random() * 26, .05, .05, 0); }
  // Browsers allow sound only after a first tap or key; music still waits for play.
  for (const n of ["pointerdown", "keydown"]) addEventListener(n, () => { if (beadsOn || keysOn) wire(); }, { passive: true });
  window.sound = {
    glass, key, sweep() { for (let i = 0; i < 5; i++) setTimeout(() => glass(i / 4, .4, i / 5), i * 95 + Math.random() * 40); }, tick() { glass(.5, .3); }, alarm(on) { if (beadsOn && live()) { voice(on ? 622 : 415, .4, .05, 0, "triangle"); voice(on ? 933 : 622, .3, .02, 0); } },
    get keysOn() { return keysOn; }, get beadsOn() { return beadsOn; }, setKeys(on) { keysOn = !!on; save("keys", keysOn); if (on) { wire(); key(); } show(); }, setBeads(on) { beadsOn = !!on; save("beads", beadsOn); if (on) { wire(); glass(.5, .5); } show(); },
    toggle() { play.click(); return wanted; }, get playing() { return wanted && !audio.paused; }, get state() { return { volume, muted, track, time: audio.currentTime, paused: audio.paused, gain: music ? music.gain.value : null, energy: window.flow.energy }; }
  };

  // ---------- listening ----------
  const bars = new Float32Array(18); let slow = 0, tock = 0;
  const listen = () => {
    requestAnimationFrame(listen); if ((tock ^= 1) || document.hidden) return; const on = scan && wanted && !audio.paused; let sum = 0, low = 0;
    if (on) { scan.getByteFrequencyData(bins); for (let i = 1; i < 90; i++) sum += bins[i]; for (let i = 1; i < 6; i++) low += bins[i]; }
    const hear = muted ? .0 : 1, e = on ? Math.min(1, sum / 89 / 150) * hear : 0; slow += (e - slow) * .02; const beat = Math.max(0, e - slow) * 2.2; // steady level plus gentle accents
    window.flow.energy += (Math.min(.8, slow * .55 + beat) - window.flow.energy) * .12; window.flow.bass += ((on ? low / 5 / 255 * hear : 0) - window.flow.bass) * .2;
    if (!on && bars[0] < .01 && bars[9] < .01 && wave.dataset.done) return; const f = window.ascii.fit(wave); if (!f) return; const c = f.ctx, w = f.w / bars.length; c.clearRect(0, 0, f.w, f.h);
    for (let i = 0; i < bars.length; i++) { const a = on ? bins[2 + i * 3] / 255 * (.55 + i * .028) * (muted ? .15 : 1) : 0; bars[i] += (a - bars[i]) * .35; const h = Math.max(2, bars[i] * f.h); c.fillStyle = i % 5 === 4 ? "#43D6C5" : "#A78BFA"; c.fillRect(i * w + 1, (f.h - h) / 2, Math.max(1.5, w - 2), h); } wave.dataset.done = on ? "" : "1";
  };
  show(); requestAnimationFrame(listen);
})();
