// 3D Studio. Shows the models listed in studio-models.js; until there are any,
// a decorative sculpture. Loaded only when the visitor comes near.
import * as THREE from "./vendor/three/three.module.min.js";
const $ = (id) => document.getElementById(id), ui = window.i18n.t, lang = window.i18n.lang, { ascii, flow } = window;
const canvas = $("studio-canvas"), stage = $("studio-stage"), tools = $("studio-tools"), note = $("studio-note"), phone = matchMedia("(max-width: 860px)"), calm = ascii.reduce;
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };

function fallback() { // no WebGL: the same place, drawn in characters
  const plain = el("canvas", "studio-plain"); plain.setAttribute("aria-hidden", "true"); canvas.replaceWith(plain); note.textContent = ui.studioFail; tools.replaceChildren(); ascii.mountScene(plain, "torus", { cell: 8 });
}
window.studioFallback = fallback;

function build() {
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch { return fallback(); }
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.shadowMap.enabled = !phone.matches; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, .1, 60);

  // Soft boxes in the site's colours, turned into reflections.
  { const room = new THREE.Scene(), panel = (color, power, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    room.background = new THREE.Color("#0b0910"); panel("#cbb8ff", 7, -6, 5, 3, 5, 6); panel("#43D6C5", 5, 7, 1, 2, 3, 7); panel("#f1d3b4", 4, 1, 7, -4, 7, 3); panel("#A78BFA", 3, 0, -5, 5, 8, 2); panel("#ffffff", 5, -2, 3, 7, 1.2, 4);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(room, .035).texture; pm.dispose(); }
  const key = new THREE.DirectionalLight("#efe4ff", 2.3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); key.shadow.radius = 7; key.shadow.bias = -.0006; const rim = new THREE.PointLight("#43D6C5", 26, 14), warm = new THREE.PointLight("#d89a6a", 14, 12); warm.position.set(1.5, -1.4, 2.2); scene.add(key, rim, warm);

  const turn = new THREE.Group(); scene.add(turn);
  // ---------- the sculpture: a bloom of blades around a lit core ----------
  const sculpture = new THREE.Group(), COUNT = phone.matches ? 72 : 108; let blades, core, ring, dust;
  { // One petal: a smooth sheet, wide in the middle, cupped across and curling along its length.
    const geo = new THREE.PlaneGeometry(1, 1, 8, 26), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getX(i) * 2, u = p.getY(i) + .5, w = Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .8) * .23 * (1 - u * .12) + .004; p.setXYZ(i, v * w, u * 1.34, Math.sin(u * 2.3) * .2 - v * v * w * .62 - u * u * .1); } geo.computeVertexNormals();
    blades = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ color: "#ffffff", metalness: .42, roughness: .27, clearcoat: 1, clearcoatRoughness: .22, iridescence: .55, iridescenceIOR: 1.35, side: THREE.DoubleSide }), COUNT); blades.castShadow = blades.receiveShadow = true;
    const a = new THREE.Color("#6d4fd0"), b = new THREE.Color("#A78BFA"), c = new THREE.Color("#43D6C5"), d = new THREE.Color("#98765D"), q = new THREE.Color(); for (let i = 0; i < COUNT; i++) { const t = i / COUNT; q.copy(a).lerp(b, Math.min(1, t * 2)).lerp(c, Math.max(0, t * 1.9 - 1)); if (i % 9 === 4) q.copy(d); blades.setColorAt(i, q); }
    core = new THREE.Mesh(new THREE.IcosahedronGeometry(.3, 5), new THREE.MeshStandardMaterial({ color: "#0f3b37", emissive: "#43D6C5", emissiveIntensity: 1.5, roughness: .3 }));
    ring = new THREE.Mesh(new THREE.TorusGeometry(1.02, .055, 22, 120), new THREE.MeshStandardMaterial({ color: "#98765D", metalness: .85, roughness: .3 })); ring.rotation.x = Math.PI / 2; ring.position.y = -1.18; ring.castShadow = ring.receiveShadow = true;
    const n = phone.matches ? 900 : 2200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * 6.283, w = Math.acos(2 * Math.random() - 1), r = 1.15 + Math.random() * .7; pos.set([Math.sin(w) * Math.cos(u) * r, Math.cos(w) * r, Math.sin(w) * Math.sin(u) * r], i * 3); q.copy(b).lerp(c, Math.random()).toArray(col, i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); dust = new THREE.Points(g, new THREE.PointsMaterial({ size: .018, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sculpture.add(blades, core, ring, dust); }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.4, 64), new THREE.ShadowMaterial({ opacity: .42 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.26; floor.receiveShadow = true; scene.add(floor);

  // ---------- state ----------
  let clock = 0, camX = 0, camY = 0, last = 0;
  const S = { bloom: .42, bloomTo: .42, light: .35, spinX: .18, spinY: 0, vx: 0, vy: .0, look: "solid", arrive: 0, model: null, tx: 0, ty: 0 };
  const dummy = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), quat = new THREE.Quaternion(), roll = new THREE.Quaternion();
  function pose(t) {
    const o = S.bloom, e = calm.matches ? 0 : flow.energy;
    for (let i = 0; i < COUNT; i++) {
      const f = (i + .5) / COUNT, ang = i * 2.399963, tier = Math.sqrt(f), late = Math.min(1, Math.max(0, S.arrive * 1.7 - f * .7)), grow = late * late * (3 - 2 * late), breathe = Math.sin(t * .8 + i * .21) * (.022 + e * .07);
      const lean = (.1 + tier * 1.5) * (.24 + o * 1.12) + breathe; dir.set(Math.sin(lean) * Math.cos(ang), Math.cos(lean), Math.sin(lean) * Math.sin(ang)); quat.setFromUnitVectors(up, dir); roll.setFromAxisAngle(up, -ang + Math.PI / 2 + (1 - grow) * 2.5);
      dummy.quaternion.copy(quat).multiply(roll); dummy.position.copy(dir).multiplyScalar(.13 + o * .12 + (1 - grow) * 1.5); dummy.position.y -= .62 - o * .3; dummy.scale.setScalar((.62 + tier * .5) * grow + .0001); dummy.updateMatrix(); blades.setMatrixAt(i, dummy.matrix);
    }
    blades.instanceMatrix.needsUpdate = true; core.position.y = -.42 + o * .26; core.scale.setScalar((.6 + o * .5 + e * .22) * S.arrive + .001); core.material.emissiveIntensity = 1.2 + e * 2.4; dust.scale.setScalar(1 + (1 - S.arrive) * 1.9); dust.rotation.y = t * .07; dust.material.opacity = .3 + (1 - S.arrive) * .6; ring.scale.setScalar(.3 + S.arrive * .7);
  }
  const clay = new THREE.MeshStandardMaterial({ color: "#cdbfb2", roughness: .92, side: THREE.DoubleSide }), wire = new THREE.MeshBasicMaterial({ color: "#A78BFA", wireframe: true, transparent: true, opacity: .55 });
  function surface(kind) { S.look = kind; const root = S.model || sculpture; root.traverse((n) => { if (!n.isMesh) return; n.userData.own ??= n.material; n.material = kind === "clay" ? clay : kind === "wire" ? wire : n.userData.own; }); draw(); }

  // ---------- models ----------
  const list = [{ sculpture: true, name: { en: ui.studio.sculpture, ar: ui.studio.sculpture }, note: { en: ui.studioNote, ar: ui.studioNote } }, ...(window.studioModels || [])]; let loader;
  async function choose(i) {
    const m = list[i]; note.textContent = m.note?.[lang] || m.note?.en || ""; if (S.model) { turn.remove(S.model); S.model = null; } sculpture.visible = !!m.sculpture; range.hidden = !m.sculpture;
    if (!m.sculpture) { try { loader ??= new (await import("./vendor/three/GLTFLoader.js")).GLTFLoader(); const g = m.scene ??= (await loader.loadAsync(m.file)).scene; const b = new THREE.Box3().setFromObject(g), size = b.getSize(new THREE.Vector3()), mid = b.getCenter(new THREE.Vector3()); if (!m.fitted) { const k = 2.4 / Math.max(size.x, size.y, size.z); g.scale.multiplyScalar(k); g.position.sub(mid.multiplyScalar(k)); m.fitted = true; } g.traverse((n) => { if (n.isMesh) n.castShadow = n.receiveShadow = true; }); const holder = new THREE.Group(); holder.add(g); S.model = holder; turn.add(holder); } catch (e) { console.error(e); note.textContent = (m.name?.[lang] || m.file) + ": " + ui.musicMissing; sculpture.visible = true; } }
    surface(S.look);
  }
  turn.add(sculpture);

  // ---------- controls ----------
  const slider = (label, value, on) => { const l = el("label", "studio-range"), i = el("input"); i.type = "range"; i.min = 0; i.max = 100; i.value = value * 100; i.style.setProperty("--v", i.value + "%"); i.addEventListener("input", () => { i.style.setProperty("--v", i.value + "%"); on(i.value / 100); if (calm.matches) draw(); }); l.append(el("span", "", label), i); return l; };
  const range = slider(ui.studio.form, S.bloomTo, (v) => { S.bloomTo = v; if (calm.matches) S.bloom = v; }), choices = (items, now, on) => { const g = el("div", "choices"); g.setAttribute("role", "group"); items.forEach(([k, label]) => { const b = el("button", "", label); b.type = "button"; b.setAttribute("aria-pressed", k === now); b.addEventListener("click", () => { for (const n of g.children) n.setAttribute("aria-pressed", n === b); on(k); window.sound?.tick(); }); g.append(b); }); return g; };
  tools.append(range, slider(ui.studio.light, S.light, (v) => { S.light = v; }), choices([["solid", ui.studio.solid], ["clay", ui.studio.clay], ["wire", ui.studio.wire]], "solid", surface)); if (list.length > 1) tools.prepend(choices(list.map((m, i) => [i, m.name?.[lang] || m.name?.en || m.file]), 0, choose));

  let hold = null, moved = 0;
  canvas.addEventListener("pointerdown", (e) => { hold = { x: e.clientX, y: e.clientY }; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { const b = canvas.getBoundingClientRect(); S.tx = ((e.clientX - b.left) / b.width - .5) * 2; S.ty = ((e.clientY - b.top) / b.height - .5) * 2; if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold.x = e.clientX; hold.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); S.vy = dx * .0085; S.vx = dy * .005; S.spinY += S.vy; S.spinX += S.vx; if (calm.matches) draw(); });
  const drop = () => { if (hold && moved < 6 && !S.model) { S.bloomTo = S.bloomTo > .5 ? .12 : 1; const i = range.querySelector("input"); i.value = S.bloomTo * 100; i.style.setProperty("--v", i.value + "%"); if (calm.matches) { S.bloom = S.bloomTo; draw(); } window.sound?.sweep(); window.companionActs?.react("✦"); } hold = null; };
  canvas.addEventListener("pointerup", drop); canvas.addEventListener("pointercancel", () => { hold = null; }); canvas.addEventListener("pointerleave", () => { S.tx = S.ty = 0; });
  canvas.addEventListener("keydown", (e) => { const k = { ArrowLeft: [0, -.2], ArrowRight: [0, .2], ArrowUp: [-.12, 0], ArrowDown: [.12, 0] }[e.key]; if (k) { e.preventDefault(); S.spinX += k[0]; S.spinY += k[1]; if (calm.matches) draw(); } if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hold = {}; moved = 0; drop(); } });

  function draw(dt = 0) {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const dpr = Math.min(phone.matches ? 1.6 : 1.75, devicePixelRatio || 1); if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    clock += dt; const b = stage.getBoundingClientRect(), seen = calm.matches ? 1 : Math.min(1, Math.max(0, (innerHeight * .95 - b.top) / (innerHeight * .95))); S.arrive += (seen - S.arrive) * (calm.matches ? 1 : .08); S.bloom += (S.bloomTo - S.bloom) * (calm.matches ? 1 : Math.min(1, dt * 3.4));
    if (!hold) { S.vy += ((calm.matches ? 0 : .0032 + flow.energy * .006) - S.vy) * .03; S.vx *= .93; S.spinY += S.vy; S.spinX += S.vx + (.18 - S.spinX) * .012; } S.spinX = Math.max(-.7, Math.min(1, S.spinX));
    camX += (S.tx * .5 - camX) * .05; camY += (-S.ty * .3 - camY) * .05; const far = Math.max(6.9, 5.2 / Math.min(1.25, camera.aspect)) + (1 - S.arrive) * 4; camera.position.set(camX * 1.5, .75 + camY, far); camera.lookAt(0, phone.matches ? -.3 : -.42, 0);
    turn.rotation.set(S.spinX, S.spinY, 0); const a = -1.5 + S.light * 3; key.position.set(Math.sin(a) * 5, 4.2, Math.cos(a) * 4 + 1); rim.position.set(-Math.sin(a) * 3.4, 1.1, -2.2); pose(clock); renderer.render(scene, camera);
  }
  ascii.loop(stage, 60, (t) => { if (document.querySelector("dialog[open]")) return; const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t; draw(dt); });
  addEventListener("scroll", () => { if (calm.matches) draw(); }, { passive: true }); choose(0); stage.classList.add("ready"); window.studioState = S;
}
build();
