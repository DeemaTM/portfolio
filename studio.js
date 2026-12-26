// 3D Studio. Shows the models listed in studio-models.js; until there are any,
// a decorative sculpture (not one of the owner's projects). Loaded only when the visitor comes near.
import * as THREE from "./vendor/three/three.module.min.js";
const $ = (id) => document.getElementById(id), ui = window.i18n.t, lang = window.i18n.lang, { ascii, flow } = window;
const canvas = $("studio-canvas"), stage = $("studio-stage"), tools = $("studio-tools"), note = $("studio-note"), phone = matchMedia("(max-width: 860px)"), calm = ascii.reduce;
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };

function fallback() { // no WebGL: the same place, drawn in characters
  const plain = el("canvas", "studio-plain"); plain.setAttribute("aria-hidden", "true"); canvas.replaceWith(plain); note.hidden = false; note.textContent = ui.studioFail; tools.replaceChildren(); ascii.mountScene(plain, "torus", { cell: 8 });
}
window.studioFallback = fallback;

const breath = () => new Promise((r) => setTimeout(r, 30)); // let the page draw between the heavy steps
async function build() {
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch { return fallback(); }
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.shadowMap.enabled = !phone.matches; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, .1, 60);

  await breath();
  // Soft boxes in the site's colours, turned into reflections.
  { const room = new THREE.Scene(), panel = (color, power, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    room.background = new THREE.Color("#0b0910"); panel("#cbb8ff", 7, -6, 5, 3, 5, 6); panel("#43D6C5", 5, 7, 1, 2, 3, 7); panel("#f1d3b4", 4, 1, 7, -4, 7, 3); panel("#A78BFA", 3, 0, -5, 5, 8, 2); panel("#ffffff", 5, -2, 3, 7, 1.2, 4);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(room, .035).texture; pm.dispose(); }
  await breath();
  const key = new THREE.DirectionalLight("#efe4ff", 2.3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); key.shadow.radius = 7; key.shadow.bias = -.0006; const rim = new THREE.PointLight("#43D6C5", 26, 14), warm = new THREE.PointLight("#d89a6a", 14, 12); warm.position.set(1.5, -1.4, 2.2); scene.add(key, rim, warm);

  const turn = new THREE.Group(); scene.add(turn);
  // ---------- the sculpture: one satin band that turns once around itself, and a sphere at rest ----------
  const sculpture = new THREE.Group(), U = phone.matches ? 150 : 260, V = 30; let band, pearl;
  { const pos = new Float32Array((U + 1) * (V + 1) * 3), col = new Float32Array(pos.length), idx = [], a = new THREE.Color("#7a5be0"), b = new THREE.Color("#A78BFA"), c = new THREE.Color("#43D6C5"), q = new THREE.Color();
    for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) { const t = .5 - .5 * Math.cos(i / U * 6.28318), k = (i * (V + 1) + j) * 3; q.copy(a).lerp(b, Math.min(1, t * 2)).lerp(c, Math.max(0, t * 1.7 - .7)); q.toArray(col, k); if (i < U && j < V) { const n = i * (V + 1) + j; idx.push(n, n + V + 1, n + 1, n + 1, n + V + 1, n + V + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    band = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .18, roughness: .36, clearcoat: .7, clearcoatRoughness: .3, side: THREE.DoubleSide })); band.castShadow = band.receiveShadow = true;
    pearl = new THREE.Mesh(new THREE.SphereGeometry(.27, 64, 48), new THREE.MeshPhysicalMaterial({ color: "#a9805f", metalness: .75, roughness: .24, clearcoat: 1 })); pearl.castShadow = pearl.receiveShadow = true; sculpture.add(band, pearl); }
  // The cross-section is a soft lens shape. "breath" opens and narrows it a little.
  function mould(width, breath) {
    const p = band.geometry.attributes.position, A = p.array; let k = 0;
    for (let i = 0; i <= U; i++) { const u = i / U * 6.283185, turn_ = u * .5 + .5 + breath * .1, R = 1.02 + .07 * Math.cos(u * 2 + .6), cu = Math.cos(u), su = Math.sin(u), ct = Math.cos(turn_), st = Math.sin(turn_), w = width * (1 + .2 * Math.sin(u + 1)), h = .07; for (let j = 0; j <= V; j++) { const v = j / V * 6.283185, a = Math.cos(v) * w, b = Math.sin(v) * h, r = R + a * ct - b * st, y = a * st + b * ct; A[k++] = r * cu; A[k++] = r * su; A[k++] = y; } }
    p.needsUpdate = true; band.geometry.computeVertexNormals(); const n = band.geometry.attributes.normal; // one seam: average it away
    for (let j = 0; j <= V; j++) { const m = U * (V + 1) + (j + V / 2) % V; const x = n.getX(j) + n.getX(m), y = n.getY(j) + n.getY(m), z = n.getZ(j) + n.getZ(m), l = Math.hypot(x, y, z) || 1; n.setXYZ(j, x / l, y / l, z / l); n.setXYZ(m, x / l, y / l, z / l); }
  }
  const plinth = new THREE.Group(); { const slab = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.36, .13, 96), new THREE.MeshPhysicalMaterial({ color: "#1d1928", roughness: .5, clearcoat: .5, clearcoatRoughness: .4 })), rim = new THREE.Mesh(new THREE.TorusGeometry(1.33, .014, 12, 140), new THREE.MeshStandardMaterial({ color: "#c49a78", metalness: .9, roughness: .3 })); rim.rotation.x = Math.PI / 2; rim.position.y = .065; slab.receiveShadow = true; plinth.add(slab, rim); plinth.position.y = -1.62; scene.add(plinth); }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(4, 64), new THREE.ShadowMaterial({ opacity: .16 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.69; floor.receiveShadow = true; scene.add(floor);

  // ---------- state ----------
  let clock = 0, camX = 0, camY = 0, last = 0;
  const S = { wide: 0, wideTo: 0, light: .35, spinX: .18, spinY: 0, vx: 0, vy: .0, look: "solid", arrive: 0, model: null, tx: 0, ty: 0 };
  function pose(t) {
    const e = calm.matches ? 0 : flow.energy, g = S.arrive * S.arrive * (3 - 2 * S.arrive); mould((.36 + S.wide * .12 + e * .05) * (.35 + .65 * g), calm.matches ? 0 : Math.sin(t * .45)); sculpture.scale.setScalar(.72 + .28 * g); sculpture.position.y = .02 + (calm.matches ? 0 : Math.sin(t * .6) * .035); pearl.position.set(0, -.12 + Math.sin(t * .6 + 1) * (calm.matches ? 0 : .05), 0);
  }
  const clay = new THREE.MeshStandardMaterial({ color: "#cdbfb2", roughness: .92, side: THREE.DoubleSide }), wire = new THREE.MeshBasicMaterial({ color: "#A78BFA", wireframe: true, transparent: true, opacity: .55 });
  function surface(kind) { S.look = kind; const root = S.model || sculpture; root.traverse((n) => { if (!n.isMesh) return; n.userData.own ??= n.material; n.material = kind === "clay" ? clay : kind === "wire" ? wire : n.userData.own; }); draw(); }

  // ---------- models ----------
  const list = [{ sculpture: true, name: { en: ui.studio.sculpture, ar: ui.studio.sculpture } }, ...(window.studioModels || [])]; let loader;
  async function choose(i) {
    const m = list[i]; note.textContent = m.note?.[lang] || m.note?.en || ""; if (S.model) { turn.remove(S.model); S.model = null; } sculpture.visible = !!m.sculpture; note.hidden = !note.textContent;
    if (!m.sculpture) { try { loader ??= new (await import("./vendor/three/GLTFLoader.js")).GLTFLoader(); const g = m.scene ??= (await loader.loadAsync(m.file)).scene; const b = new THREE.Box3().setFromObject(g), size = b.getSize(new THREE.Vector3()), mid = b.getCenter(new THREE.Vector3()); if (!m.fitted) { const k = 2.4 / Math.max(size.x, size.y, size.z); g.scale.multiplyScalar(k); g.position.sub(mid.multiplyScalar(k)); m.fitted = true; } g.traverse((n) => { if (n.isMesh) n.castShadow = n.receiveShadow = true; }); const holder = new THREE.Group(); holder.add(g); S.model = holder; turn.add(holder); } catch (e) { console.error(e); note.hidden = false; note.textContent = (m.name?.[lang] || m.file) + ": " + ui.musicMissing; sculpture.visible = true; } }
    surface(S.look);
  }
  turn.add(sculpture);

  // ---------- controls ----------
  const choices = (items, now, on) => { const g = el("div", "choices"); g.setAttribute("role", "group"); items.forEach(([k, label]) => { const b = el("button", "", label); b.type = "button"; b.setAttribute("aria-pressed", k === now); b.addEventListener("click", () => { for (const n of g.children) n.setAttribute("aria-pressed", n === b); on(k); window.sound?.tick(); }); g.append(b); }); return g; };
  tools.append(choices([["solid", ui.studio.solid], ["clay", ui.studio.clay], ["wire", ui.studio.wire]], "solid", surface)); if (list.length > 1) tools.prepend(choices(list.map((m, i) => [i, m.name?.[lang] || m.name?.en || m.file]), 0, choose));

  let hold = null, moved = 0;
  canvas.addEventListener("pointerdown", (e) => { hold = { x: e.clientX, y: e.clientY }; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { const b = canvas.getBoundingClientRect(); S.tx = ((e.clientX - b.left) / b.width - .5) * 2; S.ty = ((e.clientY - b.top) / b.height - .5) * 2; if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold.x = e.clientX; hold.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); S.vy = dx * .0085; S.vx = dy * .005; S.spinY += S.vy; S.spinX += S.vx; if (calm.matches) draw(); });
  const drop = (e) => { if (hold && moved < 6 && !S.model) { S.wideTo = S.wideTo ? 0 : 1; if (calm.matches) draw(); const b = stage.getBoundingClientRect(); window.world.touch(e?.clientX || b.left + b.width / 2, e?.clientY || b.top + b.height / 2, .7, "studio"); window.sound?.sweep(); window.companionActs?.react("✦"); } hold = null; };
  canvas.addEventListener("pointerup", drop); canvas.addEventListener("pointercancel", () => { hold = null; }); canvas.addEventListener("pointerleave", () => { S.tx = S.ty = 0; });
  canvas.addEventListener("keydown", (e) => { const k = { ArrowLeft: [0, -.2], ArrowRight: [0, .2], ArrowUp: [-.12, 0], ArrowDown: [.12, 0] }[e.key]; if (k) { e.preventDefault(); S.spinX += k[0]; S.spinY += k[1]; if (calm.matches) draw(); } if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hold = {}; moved = 0; drop(); } });

  function draw(dt = 0) {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const dpr = Math.min(phone.matches ? 1.6 : 1.75, devicePixelRatio || 1); if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; if (!phone.matches) camera.setViewOffset(w, h, w * (lang === "ar" ? .08 : -.08), 0, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); }
    clock += dt; const b = stage.getBoundingClientRect(), seen = calm.matches ? 1 : Math.min(1, Math.max(0, (innerHeight * .95 - b.top) / (innerHeight * .95))); S.arrive += (seen - S.arrive) * (calm.matches ? 1 : .08); S.wide += (S.wideTo - S.wide) * (calm.matches ? 1 : Math.min(1, dt * 1.8)); S.light += (.35 + S.tx * .16 - S.light) * .03;
    if (!hold) { S.vy += ((calm.matches ? 0 : .0021 + flow.energy * .003) - S.vy) * .025; S.vx *= .93; S.spinY += S.vy; S.spinX += S.vx + (.18 - S.spinX) * .012; } S.spinX = Math.max(-.7, Math.min(1, S.spinX));
    camX += (S.tx * .5 - camX) * .05; camY += (-S.ty * .3 - camY) * .05; const far = Math.max(8.1, 5.4 / Math.min(1.25, camera.aspect)) + (1 - S.arrive) * 4; camera.position.set(camX * 1.5, .75 + camY, far); camera.lookAt(0, phone.matches ? -.2 : -.36, 0);
    turn.rotation.set(S.spinX, S.spinY, 0); const a = -1.5 + S.light * 3; key.position.set(Math.sin(a) * 5, 4.2, Math.cos(a) * 4 + 1); rim.position.set(-Math.sin(a) * 3.4, 1.1, -2.2); pose(clock); renderer.render(scene, camera);
  }
  camera.position.set(0, .75, 8); mould(.3, 0); try { await renderer.compileAsync(scene, camera); } catch {} await breath();
  ascii.loop(stage, 60, (t) => { if (document.querySelector("dialog[open]")) return; const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t; draw(dt); });
  addEventListener("scroll", () => { if (calm.matches) draw(); }, { passive: true }); choose(0); stage.classList.add("ready"); window.studioState = S;
}
build().catch((e) => { console.error(e); fallback(); });
