"use strict";
// What ties the page together. Anything the visitor touches calls world.touch():
// a ripple leaves that point and the silk lines bend, characters light up as it
// passes, and she looks over. One gesture, one answer, everywhere.
window.world = (() => {
  const ripples = [], ears = [], calm = matchMedia("(prefers-reduced-motion: reduce)"), SPEED = 430;
  return {
    ripples, SPEED, on(f) { ears.push(f); },
    // power 0–1: a bead is about .1, a key .15, opening a project 1.
    touch(x, y, power = .3, kind = "") {
      if (calm.matches) return; const born = performance.now(), last = ripples[ripples.length - 1];
      if (!last || power > .5 || born - last.born > 260) { ripples.push({ x, y, power, born }); if (ripples.length > 5) ripples.shift(); }
      window.flow?.burst(x, y, 60 + power * 260, 90 + power * 260); for (const f of ears) f(x, y, power, kind);
    },
    // How brightly a ripple is passing over a point right now.
    at(x, y, now) { let sum = 0; for (const r of ripples) { const age = (now - r.born) / 1000, life = .7 + r.power * 1.9; if (age > life) continue; const d = Math.hypot(x - r.x, y - r.y) - age * SPEED; if (d < 60 && d > -130) sum += (1 - Math.abs(d + 35) / 95) * (1 - age / life) * (.35 + r.power * .65); } return sum > 1 ? 1 : sum < 0 ? 0 : sum; },
    clean(now) { while (ripples.length && now - ripples[0].born > 2800) ripples.shift(); }
  };
})();
