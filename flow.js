"use strict";
// One continuous current behind the whole site, drawn as a few silk lines.
//   - Ribbons of long curves drift on slow waves; neighbouring lines share a
//     ribbon, so they fan out and gather like threads instead of crossing.
//   - Pointer, touch, curtains and typing leave a "wake" that spreads and fades.
//     Lines lean with it and ease back.
//   - Each scene only sets targets; everything eases, so it is one system
//     changing mood, never a background being swapped.
window.flow = (() => {
  const canvas = document.getElementById("field");
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), phone = matchMedia("(max-width: 860px)");
  //              speed amount wave  twist fan   light haze  orbit beads warm
  const SCENES = {
    top:       [0.62, 1.00, 1.00, 0.60, 1.00, 0.62, 0.95, 0.00, 1.0, 0.12],
    work:      [0.40, 0.62, 0.80, 0.35, 1.15, 0.40, 0.72, 0.00, 0.5, 0.18],
    archive:   [0.42, 0.62, 0.95, 0.80, 1.10, 0.42, 0.70, 0.00, 0.6, 0.40],
    studio:    [0.46, 0.80, 0.70, 0.40, 1.00, 0.46, 0.85, 1.00, 0.8, 0.30],
    about:     [0.20, 0.30, 0.45, 0.15, 1.20, 0.22, 0.50, 0.00, 0.0, 0.22],
    lab:       [0.36, 0.52, 0.85, 0.45, 1.00, 0.36, 0.62, 0.00, 0.5, 0.60],
    guestbook: [0.24, 0.40, 0.55, 0.15, 1.10, 0.30, 0.78, 0.00, 0.3, 0.20],
    contact:   [0.14, 0.28, 0.40, 0.05, 1.25, 0.20, 0.80, 0.00, 0.0, 0.15],
    detail:    [0.14, 0.20, 0.45, 0.10, 1.20, 0.14, 0.30, 0.00, 0.0, 0.10]
  };
  const now = [...SCENES.top]; let goal = SCENES.top, scene = "top", override = null;
  const GW = 72, GH = 46, cells = GW * GH;
  const vx = new Float32Array(cells), vy = new Float32Array(cells), wx = new Float32Array(cells), wy = new Float32Array(cells), tmp = new Float32Array(cells);
  const api = { energy: 0, bass: 0, steer: 0, set, stir, burst, sample, scenes: SCENES, hold(name) { override = name; goal = SCENES[name || scene] || goal; }, ok: false };

  let W = innerWidth, H = innerHeight, T = 0, drift = 0;
  function set(name) { scene = name; if (!override && SCENES[name]) goal = SCENES[name]; }

  // Push the field at a point (pixels). Used by every interaction on the page.
  function stir(x, y, dx, dy, radius = 120) {
    const cx = x / W * GW, cy = y / H * GH, rx = radius / W * GW, ry = radius / H * GH;
    for (let j = Math.max(0, cy - ry * 2 | 0); j <= Math.min(GH - 1, cy + ry * 2); j++) for (let i = Math.max(0, cx - rx * 2 | 0); i <= Math.min(GW - 1, cx + rx * 2); i++) {
      const f = Math.exp(-((i - cx) ** 2 / (rx * rx) + (j - cy) ** 2 / (ry * ry))); if (f < .02) continue;
      const k = j * GW + i, swirl = (i - cx) / rx * dy - (j - cy) / ry * dx;
      wx[k] = lim(wx[k] + dx * f - (j - cy) / ry * swirl * f * .25); wy[k] = lim(wy[k] + dy * f + (i - cx) / rx * swirl * f * .25);
    }
  }
  const lim = (v) => v > 900 ? 900 : v < -900 ? -900 : v;
  function burst(x, y, power = 260, radius = 220) {
    const cx = x / W * GW, cy = y / H * GH, rx = radius / W * GW, ry = radius / H * GH;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const a = (i - cx) / rx, b = (j - cy) / ry, d = Math.hypot(a, b); if (d > 2.2 || d < .01) continue; const f = Math.exp(-d * d) * power / d, k = j * GW + i; wx[k] = lim(wx[k] + a * f); wy[k] = lim(wy[k] + b * f); }
  }
  function sample(x, y, out) {
    const a = Math.min(GW - 1.001, Math.max(0, x / W * GW - .5)), b = Math.min(GH - 1.001, Math.max(0, y / H * GH - .5)), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * GW + i;
    out[0] = (vx[k] * (1 - u) + vx[k + 1] * u) * (1 - v) + (vx[k + GW] * (1 - u) + vx[k + GW + 1] * u) * v;
    out[1] = (vy[k] * (1 - u) + vy[k + 1] * u) * (1 - v) + (vy[k + GW] * (1 - u) + vy[k + GW + 1] * u) * v;
    return out;
  }

  // The wake fades over a second or two; loose characters ride its slope.
  function buildGrid(dt) {
    const keep = Math.exp(-dt * 1.25), base = 46 * now[0];
    for (const g of [wx, wy]) {
      for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) { const k = j * GW + i; tmp[k] = (g[k] * .6 + (g[k - 1] + g[k + 1] + g[k - GW] + g[k + GW]) * .1) * keep; }
      g.set(tmp);
    }
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i, slope = Math.cos(i / GW * 5 + j / GH * 2 - drift * .6) * .55 * now[2] + api.steer * .6; vx[k] = base + wx[k]; vy[k] = base * slope + wy[k]; }
  }
  function wakeAt(x, y, out) {
    const a = Math.min(GW - 1.001, Math.max(0, x / W * GW - .5)), b = Math.min(GH - 1.001, Math.max(0, y / H * GH - .5)), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * GW + i;
    out[0] = (wx[k] * (1 - u) + wx[k + 1] * u) * (1 - v) + (wx[k + GW] * (1 - u) + wx[k + GW + 1] * u) * v; out[1] = (wy[k] * (1 - u) + wy[k + 1] * u) * (1 - v) + (wy[k + GW] * (1 - u) + wy[k + GW + 1] * u) * v; return out;
  }

  // ---------- the lines ----------
  const RIBBONS = phone.matches ? 2 : 3, PER = phone.matches ? 6 : 8, LINES = RIBBONS * PER, P = phone.matches ? 56 : 96;
  const X = new Float32Array(LINES * P), Y = new Float32Array(LINES * P), lx_ = new Float32Array(LINES * P), ly_ = new Float32Array(LINES * P), shown = new Float32Array(LINES), order = Array.from({ length: LINES }, (_, i) => (i % PER) / PER + (i / PER | 0) * .07);
  const w2 = [0, 0], rtl = document.documentElement.dir === "rtl";
  function shape(dt) {
    const [, amount, wave, twist, fan, , , orbit] = now, t = drift, e = api.energy, sa = Math.sin(api.steer * .5), ca = Math.cos(api.steer * .5), ease = 1 - Math.exp(-dt * 3.2);
    for (let l = 0; l < LINES; l++) {
      const r = l / PER | 0, f = (l % PER) / (PER - 1) - .5, home = RIBBONS === 3 ? [.24, .56, .84][r] : [.3, .74][r], ph = r * 2.1; shown[l] += ((order[l] < amount ? 1 : 0) - shown[l]) * Math.min(1, dt * 1.1);
      for (let i = 0; i < P; i++) {
        const k = l * P + i, u = i / (P - 1), a = u * 4.4 + ph, breath = .5 + .5 * Math.sin(u * 5.1 + ph * 1.7 - t * .42);
        // Threads of one ribbon spread and close along the way.
        const open = f * fan * (.035 + .19 * breath) * (1 + e * .35) + twist * .035 * Math.sin(f * 5 + u * 6.3 - t * .5);
        let x = (u * 1.16 - .08) * W, y = (home + wave * (.105 * Math.sin(a - t * .5) + .05 * Math.sin(a * 1.9 + t * .31 + r)) + open) * H;
        if (orbit > .003) { // the studio: the same threads wrap around the sculpture
          const g = u * 6.283 + l * .11 + t * .22, R = Math.min(W * .46, H * .52) * (.8 + r * .24 + f * .16 * (1 + .6 * Math.sin(g * 2 + t * .3))); x += (W * (phone.matches ? .5 : rtl ? .42 : .58) + Math.cos(g) * R * 1.25 - x) * orbit; y += (H * .53 + Math.sin(g) * R * (.34 + r * .2) + Math.cos(g) * R * .16 * (r - 1) - y) * orbit;
        }
        if (api.steer) { const dx = x - W / 2, dy = y - H / 2; x = W / 2 + dx * ca - dy * sa; y = H / 2 + dx * sa + dy * ca; }
        wakeAt(x, y, w2); lx_[k] += (w2[0] * .2 - lx_[k]) * ease; ly_[k] += (w2[1] * .26 - ly_[k]) * ease; X[k] = x + lx_[k]; Y[k] = y + ly_[k];
      }
    }
  }

  // ---------- GPU ----------
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) { document.documentElement.classList.add("no-gl"); return api; }
  const make = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, "precision mediump float;" + fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh); } gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); return new Proxy({}, { get: (c, k) => k === "p" ? p : (c[k] ??= gl.getUniformLocation(p, k)) }); };
  const quad = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
  const lines = make("attribute vec4 a;attribute float e;uniform vec2 r;varying vec3 c;uniform float s;void main(){c=vec3(a.zw,e);gl_Position=vec4(a.x/r.x*2.-1.,1.-a.y/r.y*2.,0.,1.);gl_PointSize=s;}",
    "varying vec3 c;uniform float dot;void main(){vec3 p=vec3(.655,.545,.98),t=vec3(.263,.839,.773),b=vec3(.79,.62,.48);vec3 k=c.x<1.?mix(p,t,c.x):b;float a=c.y;if(dot>.5){float d=length(gl_PointCoord-.5)*2.;a*=smoothstep(1.,.0,d);}else a*=smoothstep(1.,.25,abs(c.z));gl_FragColor=vec4(k*a,a);}");
  const show = make(quad, `varying vec2 v;uniform float t,haze,warm,depth,energy,asp;uniform vec2 m;
    float n(vec2 p){return sin(p.x*1.7+t*.21)*.5+sin(p.y*2.1-t*.17+p.x)*.3+sin((p.x+p.y)*3.1+t*.13)*.2;}
    float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}
    void main(){vec2 p=vec2(v.x*asp,v.y);vec2 q=p+.28*vec2(n(p*1.3),n(p.yx*1.5+4.));
      float a=smoothstep(.95,.0,length(q-vec2(asp*.24,.68+.08*sin(t*.11))));float b=smoothstep(.9,.0,length(q-vec2(asp*.8,.34+.09*cos(t*.09))));float c=smoothstep(.65,.0,length(q-vec2(asp*(.5+.14*sin(t*.07)),.02)));
      vec3 bg=vec3(.0627,.0588,.0863);float z=haze*(1.+energy*.5);
      bg+=vec3(.36,.27,.62)*a*a*.30*z+vec3(.10,.40,.37)*b*b*.26*z+vec3(.42,.29,.20)*c*c*(.10+warm*.34)*z;
      bg+=vec3(.20,.16,.36)*smoothstep(.55,.0,length(p-vec2(asp*.5,.5)))*depth*.38;
      bg+=vec3(.12,.2,.24)*smoothstep(.22,.0,length(p-vec2(m.x*asp,m.y)))*.30*haze;
      vec3 o=bg;o*=1.-.34*smoothstep(.45,1.15,length((v-.5)*vec2(1.05,1.)));
      gl_FragColor=vec4(o+(h(gl_FragCoord.xy)-.5)/200.,1.);}`);
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const lb = gl.createBuffer(), VERTS = P * 2 + 2, data = new Float32Array(LINES * VERTS * 5), BEADS = phone.matches ? 10 : 26, dots = new Float32Array(BEADS * 5);
  const beads = Array.from({ length: BEADS }, (_, i) => ({ l: i * 7 % LINES, u: Math.random(), v: .012 + Math.random() * .02 }));
  const mouse = { x: .5, y: .5 };
  function resize() { W = innerWidth; H = innerHeight; const s = Math.min(phone.matches ? 1.75 : 1.5, devicePixelRatio || 1, 2600 / W); canvas.width = W * s; canvas.height = H * s; }
  const attr = (stride, edge) => { gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, stride === 2 ? 2 : 4, gl.FLOAT, false, stride * 4, 0); if (edge >= 0) { if (stride === 5) { gl.enableVertexAttribArray(edge); gl.vertexAttribPointer(edge, 1, gl.FLOAT, false, 20, 16); } else gl.disableVertexAttribArray(edge); } };
  const edge = gl.getAttribLocation(lines.p, "e");

  function step(dt) {
    T += dt; for (let i = 0; i < now.length; i++) now[i] += (goal[i] - now[i]) * Math.min(1, dt * .8);
    drift += dt * now[0] * (1 + api.energy * .35); buildGrid(dt); shape(dt); const [, , , , , light, haze, orbit, glow, warm] = now, t = performance.now(), lift = 1 + api.energy * .5, thin = 1.15; let n = 0;
    const put = (x, y, c, a, e) => { data[n++] = x; data[n++] = y; data[n++] = c; data[n++] = a; data[n++] = e; };
    for (let l = 0; l < LINES; l++) {
      if (shown[l] < .01) continue; const f = (l % PER) / (PER - 1), r = l / PER | 0, tone = l % 7 === 3 && warm > .15 ? 1.5 : -1;
      for (let i = 0; i < P; i++) {
        const k = l * P + i, u = i / (P - 1), p = i ? k - 1 : k, q = i < P - 1 ? k + 1 : k; let tx = X[q] - X[p], ty = Y[q] - Y[p]; const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
        // Light travels slowly along each thread; the ends dissolve.
        const run = .5 + .5 * Math.sin(u * 6.283 * 1.2 - T * .32 * (1 + r * .3) + f * 2.2 + r * 2), ends = Math.sin(Math.PI * u), pass = window.world ? window.world.at(X[k], Y[k], t) : 0;
        const a = Math.min(.85, light * shown[l] * (.10 + .62 * run * run * run) * Math.min(1, ends * 1.8) * lift + pass * .42 * ends), w = thin + pass * .7, c = tone > 0 ? 1.5 : Math.min(.99, Math.max(0, u * .8 + f * .3 - .05));
        if (!i) put(X[k] - ty * w, Y[k] + tx * w, c, 0, -1); put(X[k] - ty * w, Y[k] + tx * w, c, a, -1); put(X[k] + ty * w, Y[k] - tx * w, c, a, 1); if (i === P - 1) put(X[k] + ty * w, Y[k] - tx * w, c, 0, 1); // doubled ends join the strips invisibly
      }
    }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.BLEND); gl.useProgram(show.p); gl.bindBuffer(gl.ARRAY_BUFFER, qb); attr(2, edge);
    mouse.x += (window.ascii.pointer.x / W - mouse.x) * .05; mouse.y += (1 - window.ascii.pointer.y / H - mouse.y) * .05;
    gl.uniform1f(show.t, T); gl.uniform1f(show.asp, W / H); gl.uniform1f(show.haze, haze); gl.uniform1f(show.warm, warm); gl.uniform1f(show.depth, orbit); gl.uniform1f(show.energy, api.energy); gl.uniform2f(show.m, mouse.x, mouse.y); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(lines.p); gl.uniform2f(lines.r, W, H); gl.uniform1f(lines.dot, 0); gl.bindBuffer(gl.ARRAY_BUFFER, lb); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n), gl.DYNAMIC_DRAW); attr(5, edge); if (n) gl.drawArrays(gl.TRIANGLE_STRIP, 0, n / 5);
    if (glow > .03) { // a few beads of light threaded on the lines
      let m = 0; for (const b of beads) { b.u += b.v * dt * now[0] * 2.4; if (b.u > 1) b.u -= 1; const g = b.u * (P - 1), i = Math.min(P - 2, g | 0), k = b.l * P + i, h = g - i; dots[m++] = X[k] + (X[k + 1] - X[k]) * h; dots[m++] = Y[k] + (Y[k + 1] - Y[k]) * h; dots[m++] = Math.min(.99, b.u); dots[m++] = .6 * glow * shown[b.l] * Math.sin(Math.PI * b.u); dots[m++] = 0; }
      gl.uniform1f(lines.dot, 1); gl.uniform1f(lines.s, 5.5 * canvas.width / W); gl.bufferData(gl.ARRAY_BUFFER, dots, gl.DYNAMIC_DRAW); attr(5, edge); gl.drawArrays(gl.POINTS, 0, BEADS);
    }
    window.world?.clean(t);
  }

  // ---------- running, with a load-aware rate ----------
  let raf = 0, last = 0, slow = 0, half = phone.matches, tock = 0, lost = false;
  function frame(t) {
    raf = requestAnimationFrame(frame); if (document.hidden || lost) return;
    const gap = t - last; if (gap < (half ? 30 : 15)) return; // 60 or 30 fps, never more
    last = t; slow += ((gap > 24 && !half ? 1 : 0) - slow) * .03; if (slow > .55) half = true; // struggling device: settle at 30
    step(Math.min(.05, gap / 1000)); tock++;
  }
  function start() { cancelAnimationFrame(raf); if (calm.matches) { now.splice(0, 10, ...goal); for (let i = 0; i < 80; i++) step(.03); } else { last = performance.now(); raf = requestAnimationFrame(frame); } }
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; document.documentElement.classList.add("no-gl"); });
  let timer = 0; addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => { if (Math.abs(innerWidth - W) > 1 || Math.abs(innerHeight - H) > 120) { resize(); if (calm.matches) start(); } }, 180); });
  calm.addEventListener("change", start);

  // Pointer and touch both stir it. Passive, so scrolling is never blocked.
  let lx = null, ly = null, lt = 0;
  const drag = (x, y) => { const t = performance.now(), dt = Math.max(8, t - lt) / 1000; if (lx !== null && t - lt < 160 && !calm.matches) { const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy); if (d > .5) stir(x, y, lim(dx / dt * .09), lim(dy / dt * .11), 110 + Math.min(70, d * 2)); } lx = x; ly = y; lt = t; };
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") drag(e.clientX, e.clientY); }, { passive: true });
  addEventListener("touchmove", (e) => { for (const q of e.touches) { window.ascii.pointer.x = q.clientX; window.ascii.pointer.y = q.clientY; drag(q.clientX, q.clientY); } }, { passive: true });
  addEventListener("touchend", () => { lx = null; }, { passive: true });
  addEventListener("pointerdown", (e) => { if (!calm.matches && !document.querySelector("dialog[open]")) window.world.touch(e.clientX, e.clientY, .34, "tap"); }, { passive: true });

  resize(); step(.016); api.ok = true; api.size = () => [W, H]; start();
  return api;
})();
