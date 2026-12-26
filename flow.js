"use strict";
// One continuous flow field behind the whole site.
//   - A coarse velocity grid is rebuilt every frame from drifting waves, plus a
//     "wake" layer that the pointer, touch, curtains and character stir. The
//     wake spreads and fades, so disturbances ripple out and settle.
//   - Thousands of particles ride that grid and leave trails on the GPU.
//   - Each scene only sets targets; everything eases, so it is one system
//     changing mood, never a background being swapped.
window.flow = (() => {
  const canvas = document.getElementById("field");
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), phone = matchMedia("(max-width: 860px)");
  //            speed  amount  detail curl  trail  light  haze   depth  links warm
  const SCENES = {
    top:     [1.25, 1.00, 1.00, 0.35, 0.955, 1.00, 1.00, 0.00, 1.0, 0.12],
    work:    [0.80, 0.72, 0.80, 0.20, 0.965, 0.62, 0.72, 0.15, 0.4, 0.18],
    archive: [0.95, 0.80, 1.60, 0.95, 0.950, 0.66, 0.70, 0.10, 0.5, 0.40],
    studio:  [0.85, 0.85, 0.70, 0.55, 0.972, 0.70, 0.85, 1.00, 0.8, 0.30],
    about:   [0.38, 0.34, 0.60, 0.10, 0.970, 0.38, 0.50, 0.00, 0.2, 0.22],
    lab:     [0.75, 0.62, 1.30, 0.45, 0.960, 0.55, 0.62, 0.05, 0.6, 0.65],
    contact: [0.30, 0.42, 0.50, 0.05, 0.978, 0.55, 0.80, 0.00, 0.3, 0.15],
    detail:  [0.25, 0.30, 0.60, 0.10, 0.970, 0.22, 0.30, 0.00, 0.0, 0.10]
  };
  const now = [...SCENES.top]; let goal = SCENES.top, scene = "top", override = null;
  const GW = 72, GH = 46, cells = GW * GH;
  const vx = new Float32Array(cells), vy = new Float32Array(cells), wx = new Float32Array(cells), wy = new Float32Array(cells), tmp = new Float32Array(cells), block = new Float32Array(cells);
  const api = { energy: 0, bass: 0, steer: 0, blockAmount: 0, set, stir, burst, sample, setBlock, scenes: SCENES, hold(name) { override = name; goal = SCENES[name || scene] || goal; }, ok: false };

  let W = innerWidth, H = innerHeight, T = 0;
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
  // Solid shapes (the name) that the current should run around.
  function setBlock(points) {
    block.fill(0);
    for (let i = 0; i < points.length; i += 2) { const a = points[i] / W * GW | 0, b = points[i + 1] / H * GH | 0; if (a >= 0 && b >= 0 && a < GW && b < GH) block[b * GW + a] = Math.min(1, block[b * GW + a] + .12); }
  }
  function sample(x, y, out) {
    const a = Math.min(GW - 1.001, Math.max(0, x / W * GW - .5)), b = Math.min(GH - 1.001, Math.max(0, y / H * GH - .5)), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * GW + i;
    out[0] = (vx[k] * (1 - u) + vx[k + 1] * u) * (1 - v) + (vx[k + GW] * (1 - u) + vx[k + GW + 1] * u) * v;
    out[1] = (vy[k] * (1 - u) + vy[k + 1] * u) * (1 - v) + (vy[k + GW] * (1 - u) + vy[k + GW + 1] * u) * v;
    return out;
  }

  function buildGrid(dt) {
    const [speed, , detail, curl, , , , depth] = now, t = T * .16, base = 62 * speed * (1 + api.energy * .7), asp = W / H, st = Math.sin(api.steer), ct = Math.cos(api.steer);
    // Diffuse and fade the wake.
    const keep = Math.exp(-dt * 1.55);
    for (const g of [wx, wy]) {
      for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) { const k = j * GW + i; tmp[k] = (g[k] * .72 + (g[k - 1] + g[k + 1] + g[k - GW] + g[k + GW]) * .07) * keep; }
      g.set(tmp);
    }
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i, x = i / GW * asp * 3.1 * detail, y = j / GH * 3.1 * detail;
      const a = Math.sin(x * 1.25 + t * 1.1) + Math.sin(y * 1.7 - t * .9) + Math.sin((x + y) * .85 + t * .6) + curl * (Math.sin(x * 3.1 - t * 1.7) * Math.cos(y * 2.8 + t * 1.3)) * 2.2;
      const ang = a * 1.15 + .25; let u = Math.cos(ang) * base, v = Math.sin(ang) * base * .85;
      if (depth > .02) { // the studio: the current turns around a centre, faster further in
        const dx = (i / GW - .5) * asp, dy = (j / GH - .5), r = Math.hypot(dx, dy) + .12, s = base * 1.25 / (.55 + r * 1.5);
        u += (-dy / r * s - dx * 22 - u * .55) * depth; v += (dx / r * s * .62 - dy * 22 - v * .55) * depth;
      }
      if (api.steer) { const q = u * ct - v * st; v = u * st + v * ct; u = q; }
      if (api.blockAmount > .01 && i > 0 && j > 0 && i < GW - 1 && j < GH - 1) {
        const gx = block[k + 1] - block[k - 1], gy = block[k + GW] - block[k - GW], b = api.blockAmount;
        u -= gx * 210 * b; v -= gy * 210 * b; const slow = 1 - block[k] * .55 * b; u *= slow; v *= slow;
      }
      vx[k] = u + wx[k]; vy[k] = v + wy[k];
    }
  }

  // ---------- GPU ----------
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) { document.documentElement.classList.add("no-gl"); return api; }
  const make = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, "precision mediump float;" + fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh); } gl.linkProgram(p); return new Proxy({}, { get: (c, k) => k === "p" ? p : (c[k] ??= gl.getUniformLocation(p, k)) }); };
  const quad = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
  const lines = make("attribute vec4 a;uniform vec2 r;varying vec2 c;uniform float s;void main(){c=a.zw;gl_Position=vec4(a.x/r.x*2.-1.,1.-a.y/r.y*2.,0.,1.);gl_PointSize=s;}",
    "varying vec2 c;uniform float dot;void main(){vec3 p=vec3(.655,.545,.98),t=vec3(.263,.839,.773),b=vec3(.79,.62,.48);vec3 k=c.x<1.?mix(p,t,c.x):b;float a=c.y;if(dot>.5){float d=length(gl_PointCoord-.5)*2.;a*=smoothstep(1.,.0,d);}gl_FragColor=vec4(k*a,a);}");
  const fade = make(quad, "uniform float k;void main(){gl_FragColor=vec4(vec3(k),0.);}");
  const show = make(quad, `varying vec2 v;uniform sampler2D tex;uniform float t,haze,warm,light,depth,energy,asp;uniform vec2 m;
    float n(vec2 p){return sin(p.x*1.7+t*.21)*.5+sin(p.y*2.1-t*.17+p.x)*.3+sin((p.x+p.y)*3.1+t*.13)*.2;}
    float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}
    void main(){vec2 p=vec2(v.x*asp,v.y);vec2 q=p+.28*vec2(n(p*1.3),n(p.yx*1.5+4.));
      float a=smoothstep(.95,.0,length(q-vec2(asp*.24,.68+.08*sin(t*.11))));float b=smoothstep(.9,.0,length(q-vec2(asp*.8,.34+.09*cos(t*.09))));float c=smoothstep(.65,.0,length(q-vec2(asp*(.5+.14*sin(t*.07)),.02)));
      vec3 bg=vec3(.0627,.0588,.0863);float z=haze*(1.+energy*.5);
      bg+=vec3(.36,.27,.62)*a*a*.30*z+vec3(.10,.40,.37)*b*b*.26*z+vec3(.42,.29,.20)*c*c*(.10+warm*.34)*z;
      bg+=vec3(.20,.16,.36)*smoothstep(.55,.0,length(p-vec2(asp*.5,.5)))*depth*.38;
      bg+=vec3(.12,.2,.24)*smoothstep(.22,.0,length(p-vec2(m.x*asp,m.y)))*.30*haze;
      vec3 l=texture2D(tex,v).rgb;l=l*light*(1.+energy*.45);
      vec3 o=bg+l;o*=1.-.34*smoothstep(.45,1.15,length((v-.5)*vec2(1.05,1.)));
      gl_FragColor=vec4(o+(h(gl_FragCoord.xy)-.5)/200.,1.);}`);
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const lb = gl.createBuffer(), tex = gl.createTexture(), fbo = gl.createFramebuffer();
  const MAX = phone.matches ? 1200 : 6400, px = new Float32Array(MAX), py = new Float32Array(MAX), hue = new Float32Array(MAX), life = new Float32Array(MAX), data = new Float32Array(MAX * 8), NODES = phone.matches ? 26 : 54, link = new Float32Array(NODES * NODES * 4), dots = new Float32Array(NODES * 4);
  const spawn = (i) => { px[i] = Math.random() * W; py[i] = Math.random() * H; life[i] = 2 + Math.random() * 9; };
  for (let i = 0; i < MAX; i++) { spawn(i); hue[i] = Math.random(); }

  function resize() {
    const ow = W, oh = H; W = innerWidth; H = innerHeight;
    const s = Math.min(phone.matches ? 1.25 : 1.35, devicePixelRatio || 1, 2200 / W); canvas.width = W * s; canvas.height = H * s;
    for (let i = 0; i < MAX; i++) { px[i] *= W / ow; py[i] *= H / oh; }
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  }
  const attr = (buf, size) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0); };
  const v = [0, 0], mouse = { x: .5, y: .5 };

  function step(dt) {
    T += dt;
    for (let i = 0; i < now.length; i++) now[i] += (goal[i] - now[i]) * Math.min(1, dt * .95);
    buildGrid(dt);
    const [, amount, , , trail, , , depth, links] = now, count = Math.min(MAX, MAX * amount * (1 + api.energy * .3)) | 0; let n = 0;
    for (let i = 0; i < count; i++) {
      life[i] -= dt; const x = px[i], y = py[i]; sample(x, y, v);
      const z = depth ? 1 + (i % 7 - 3) * .16 * depth : 1; const nx = x + v[0] * dt * z, ny = y + v[1] * dt * z;
      if (life[i] < 0 || nx < -20 || ny < -20 || nx > W + 20 || ny > H + 20) { spawn(i); continue; }
      px[i] = nx; py[i] = ny; const sp = Math.hypot(v[0], v[1]), warm = hue[i] > 1 - now[9] * .3, c = warm ? 2 : Math.min(.99, Math.max(0, x / W * .75 + hue[i] * .5 - .12)), a = Math.min(phone.matches ? .3 : .55, .10 + sp * (phone.matches ? .0009 : .0017)) * (z > 1.2 ? 1.5 : 1) * Math.min(1, life[i]);
      data[n++] = x; data[n++] = y; data[n++] = c; data[n++] = a; data[n++] = nx; data[n++] = ny; data[n++] = c; data[n++] = a;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, canvas.width, canvas.height); gl.enable(gl.BLEND);
    // Trails: multiply down, then subtract one step so they reach true black.
    gl.useProgram(fade.p); attr(qb, 2); gl.blendEquation(gl.FUNC_ADD); gl.blendColor(0, 0, 0, 1); const k = Math.pow(trail, dt * 60);
    gl.blendColor(k, k, k, 1); gl.blendFunc(gl.ZERO, gl.CONSTANT_COLOR); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(fade.k, 1.2 / 255); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.blendEquation(gl.FUNC_ADD);
    gl.useProgram(lines.p); gl.uniform2f(lines.r, W, H); gl.uniform1f(lines.dot, 0); gl.bindBuffer(gl.ARRAY_BUFFER, lb); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n), gl.DYNAMIC_DRAW); attr(lb, 4); gl.drawArrays(gl.LINES, 0, n / 4);
    // Screen: atmosphere + trails, then the fine connections on top.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.useProgram(show.p); attr(qb, 2); gl.bindTexture(gl.TEXTURE_2D, tex);
    mouse.x += (window.ascii.pointer.x / W - mouse.x) * .08; mouse.y += (1 - window.ascii.pointer.y / H - mouse.y) * .08;
    gl.uniform1f(show.t, T); gl.uniform1f(show.asp, W / H); gl.uniform1f(show.haze, now[6]); gl.uniform1f(show.warm, now[9]); gl.uniform1f(show.light, now[5]); gl.uniform1f(show.depth, depth); gl.uniform1f(show.energy, api.energy); gl.uniform2f(show.m, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (links > .03) {
      let l = 0; const reach = phone.matches ? 95 : 140;
      for (let i = 0; i < NODES; i++) for (let j = i + 1; j < NODES; j++) { const d = Math.hypot(px[i] - px[j], py[i] - py[j]); if (d > reach) continue; const a = (1 - d / reach) * .34 * links; link[l++] = px[i]; link[l++] = py[i]; link[l++] = hue[i] * .99; link[l++] = a; link[l++] = px[j]; link[l++] = py[j]; link[l++] = hue[j] * .99; link[l++] = a; if (l > link.length - 8) break; }
      for (let i = 0; i < NODES; i++) { dots[i * 4] = px[i]; dots[i * 4 + 1] = py[i]; dots[i * 4 + 2] = hue[i] * .99; dots[i * 4 + 3] = .85 * links * Math.min(1, life[i]); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(lines.p); gl.bindBuffer(gl.ARRAY_BUFFER, lb); gl.bufferData(gl.ARRAY_BUFFER, link.subarray(0, l), gl.DYNAMIC_DRAW); attr(lb, 4); gl.drawArrays(gl.LINES, 0, l / 4);
      gl.uniform1f(lines.dot, 1); gl.uniform1f(lines.s, 6 * canvas.width / W); gl.bufferData(gl.ARRAY_BUFFER, dots, gl.DYNAMIC_DRAW); attr(lb, 4); gl.drawArrays(gl.POINTS, 0, NODES);
    }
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
  const drag = (x, y) => { const t = performance.now(), dt = Math.max(8, t - lt) / 1000; if (lx !== null && t - lt < 160 && !calm.matches) { const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy); if (d > .5) stir(x, y, lim(dx / dt * .24), lim(dy / dt * .24), 90 + Math.min(90, d * 2)); } lx = x; ly = y; lt = t; };
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") drag(e.clientX, e.clientY); }, { passive: true });
  addEventListener("touchmove", (e) => { for (const q of e.touches) { window.ascii.pointer.x = q.clientX; window.ascii.pointer.y = q.clientY; drag(q.clientX, q.clientY); } }, { passive: true });
  addEventListener("touchend", () => { lx = null; }, { passive: true });
  addEventListener("pointerdown", (e) => { if (!calm.matches && !document.querySelector("dialog[open]")) burst(e.clientX, e.clientY, 200, 170); }, { passive: true });

  resize(); api.ok = true; api.size = () => [W, H]; start();
  return api;
})();
