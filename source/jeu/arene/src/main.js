// Essai de style du jeu des angles : « la porte dans l'axe du tir ».
// Ce n'est pas le jeu : c'est une scène pour juger le look (3D, modèles d'un vrai pack de jeu)
// et 4 règles du cahier des charges : un seul tir compte, pas de réglage à l'œil (la porte ne bouge
// qu'au tir, le croquis n'est pas à l'échelle), un outil de calcul, une rédaction en phrases.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MODELS, TEX } from "./assets.gen.js";

const $ = s => document.querySelector(s);
const D = Math.PI / 180;
const Y0 = 0.5; // dessus du sol (Floor_Prototype fait 0,5 de haut)

/* ---------------- tirage d'un niveau (le même numéro donne le même niveau) ---------------- */
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function mkLevel(n) {
  if (n === 12) return { n, t: 62, v: 2, dz: 14 };
  const r = rng(n * 7919);
  const t = 48 + Math.floor(r() * 28);           // angle vrai entre la trajectoire et (d), 48° à 75°
  const v = 1 + Math.floor(r() * 3);             // 1 correspondants, 2 voisin + correspondants, 3 opposés + correspondants
  const dz = (r() < .5 ? -1 : 1) * (11 + Math.floor(r() * 8)); // le croquis ment de 11° à 18°
  return { n, t, v, dz };
}
const given = L => L.v === 2 ? 180 - L.t : L.t;

/* ---------------- moteur 3D ---------------- */
const view = $("#view"), labelsEl = $("#labels");
const R = new THREE.WebGLRenderer({ antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
R.outputColorSpace = THREE.SRGBColorSpace;
view.prepend(R.domElement);
const scene = new THREE.Scene();
{ // ciel en dégradé
  const c = document.createElement("canvas"); c.width = 4; c.height = 256; const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#232a63"); gr.addColorStop(.55, "#3b3f86"); gr.addColorStop(1, "#7a5aa8");
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
}
scene.fog = new THREE.Fog(0x3b3f86, 45, 110);
const cam = new THREE.PerspectiveCamera(38, 1, .1, 300);
scene.add(new THREE.HemisphereLight(0xd8ecff, 0x40345e, 1.25));
const sun = new THREE.DirectionalLight(0xfff0d6, 2.7);
sun.position.set(9, 22, 12); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 60 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = .02;
scene.add(sun);

const manager = new THREE.LoadingManager();
manager.setURLModifier(u => /tex\.png$/.test(u) ? TEX : u);
const loader = new GLTFLoader(manager);
const proto = {};
function M(n) {
  const o = proto[n].clone(true);
  o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return o;
}
const put = (n, x, z, ry = 0, s = 1, y = Y0) => { const o = M(n); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); return o; };

/* ---------------- l'arène ---------------- */
const ARENA = 10;
function buildArena() {
  // le socle sombre sous l'arène
  const base = new THREE.Mesh(new THREE.BoxGeometry(60, 1, 60), new THREE.MeshStandardMaterial({ color: 0x2b2f5c, roughness: .95 }));
  base.position.y = -0.52; base.receiveShadow = true; scene.add(base);
  for (let x = -8; x <= 8; x += 4) for (let z = -8; z <= 8; z += 4) put("Floor_Prototype", x, z, 0, 1, 0);
  // bordures jaunes (poutres) et piliers aux coins
  for (let i = -8; i <= 8; i += 4) {
    put("Primitive_Beam", i, -ARENA - .5); put("Primitive_Beam", i, ARENA + .5);
    put("Primitive_Beam", -ARENA - .5, i, Math.PI / 2); put("Primitive_Beam", ARENA + .5, i, Math.PI / 2);
  }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put("Primitive_Cube_Small", x * (ARENA + .5), z * (ARENA + .5), 0, .5, Y0 - .5);
  // décor autour (hors du jeu)
  put("Cube_Prototype_Large_A", -15.5, -13, 0, 1, 0); put("Cube_Prototype_Large_B", -15.5, -9, 0, .5, 0);
  put("Cube_Prototype_Large_B", 15, -14, 0, 1, 0); put("Cube_Prototype_Large_A", 15.5, -9.5, 0, .5, 0);
  put("Pallet_Small_Decorated_A", 14.5, 5, .4, 1, 0); put("Pallet_Small", -14.5, 7, -.3, 1, 0);
  put("Barrel_A", -14, 3, 0, 1, .5); put("Barrel_B", -13, 4.2, 0, 1, .5); put("Barrel_A", 14, 10, 0, 1, .5);
  put("Box_A", 13.4, 1.5, .5, 1.6, 0); put("Box_B", 14.4, 2.2, -.2, 1.6, 0); put("Box_A", -13.5, 11, .2, 1.6, 0);
  put("Pillar_A", -12.8, -6, 0, 1, 0); put("Pillar_A", 12.8, -4, 0, 1, 0);
  put("Dummy_Base", -12.6, 13, .6, 1.2, .35);
}

/* ---------------- ce qui change à chaque niveau ---------------- */
const lv = new THREE.Group(); scene.add(lv);
let L, P, gate, gatePivot, ball, ballLight, target, labels = [], trail = [], pieces = [], coins = [];
function flatMesh(geo, mat, x, z, y = Y0 + .012) { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; return m; }
const MAT = {
  line: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
  dash: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, toneMapped: false }),
  or: new THREE.MeshBasicMaterial({ color: 0xff9a2e, transparent: true, opacity: .45, toneMapped: false, depthWrite: false }),
  orL: new THREE.MeshBasicMaterial({ color: 0xff9a2e, toneMapped: false }),
  pk: new THREE.MeshBasicMaterial({ color: 0xff4f9a, transparent: true, opacity: .4, toneMapped: false, depthWrite: false }),
  pkL: new THREE.MeshBasicMaterial({ color: 0xff4f9a, toneMapped: false }),
};
function label(text, cls, x, z, y = Y0 + .3) {
  const el = document.createElement("div"); el.className = "lb " + cls; el.textContent = text; labelsEl.appendChild(el);
  const o = { el, p: new THREE.Vector3(x, y, z) }; labels.push(o); return o;
}
// directions « maths » : 0° = vers la droite, 90° = vers le fond de l'arène (−z)
const dir = a => new THREE.Vector3(Math.cos(a * D), 0, -Math.sin(a * D));
function sector(c, a1, a2, fill, line, r = 1.7) {
  lv.add(flatMesh(new THREE.CircleGeometry(r, 40, a1 * D, (a2 - a1) * D), fill, c.x, c.z, Y0 + .014));
  lv.add(flatMesh(new THREE.RingGeometry(r - .07, r + .06, 40, 1, a1 * D, (a2 - a1) * D), line, c.x, c.z, Y0 + .016));
}

function setLevel(n) {
  L = mkLevel(n);
  lv.clear(); labels.forEach(l => l.el.remove()); labels = []; pieces.forEach(p => scene.remove(p.o)); pieces = [];
  const t = L.t, k = 1 / Math.tan(t * D);
  const x1 = -3 * k;
  P = {
    C1: new THREE.Vector3(x1, Y0, 3), C2: new THREE.Vector3(x1 + 6 * k, Y0, -3),
    S: new THREE.Vector3(x1 - 5.4 * k, Y0, 8.4), T: new THREE.Vector3(x1 + 11.2 * k, Y0, -8.2), u: dir(t)
  };
  // (d), (d') et la trajectoire (∆) en pointillés
  for (const z of [3, -3]) lv.add(flatMesh(new THREE.PlaneGeometry(2 * ARENA - .4, .16), MAT.line, 0, z));
  const len = P.S.distanceTo(P.T) + 1.5;
  for (let s = -1; s < len; s += 1) {
    const g = new THREE.Group(); const m = flatMesh(new THREE.PlaneGeometry(.55, .1), MAT.dash, 0, 0, 0); g.add(m);
    const q = P.S.clone().addScaledVector(P.u, s); g.position.set(q.x, Y0 + .011, q.z); g.rotation.y = t * D; lv.add(g);
  }
  label("(d)", "ln", -ARENA + 1, 3.75); label("(d')", "ln", -ARENA + 1, -2.25);
  // (∆) à côté de la rampe de départ, à droite : loin de tous les angles et de leurs nombres
  const lp = P.S.clone().addScaledVector(P.u, .3).addScaledVector(dir(t - 90), 1.9); label("(∆)", "ln", lp.x, lp.z);
  // l'angle donné (orange) et l'angle de la porte (« ? », rose)
  const gs = L.v === 1 ? [0, t] : L.v === 2 ? [t, 180] : [180, 180 + t];
  P.gs = gs; P.ps = [0, t]; // pour le test : les angles vraiment dessinés
  sector(P.C1, gs[0], gs[1], MAT.or, MAT.orL);
  const gm = (gs[0] + gs[1]) / 2, gp = P.C1.clone().addScaledVector(dir(gm), 2.7);
  label(given(L) + "°", "ag o", gp.x, gp.z);
  sector(P.C2, 0, t, MAT.pk, MAT.pkL);
  const qp = P.C2.clone().addScaledVector(dir(t / 2), 2.7); label("?", "ag p", qp.x, qp.z);
  // la porte : posée à plat le long de (d'), elle ne tourne qu'au moment du tir
  gatePivot = new THREE.Group(); gatePivot.position.copy(P.C2); lv.add(gatePivot);
  const gMat = new THREE.MeshStandardMaterial({ color: 0x43e0ff, emissive: 0x1aa7c4, emissiveIntensity: .7, roughness: .3, metalness: .1 });
  gate = new THREE.Mesh(new THREE.BoxGeometry(3.2, .75, .16), gMat); gate.position.y = .38; gate.castShadow = true; gatePivot.add(gate);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 1.1, 20), new THREE.MeshStandardMaterial({ color: 0xffc93c, roughness: .4 }));
  pin.position.y = .55; pin.castShadow = true; gatePivot.add(pin);
  gatePivot.rotation.y = 0; gatePivot.userData.phi = 0;
  // la rampe de lancement
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(.95, 1.05, .16, 32), new THREE.MeshStandardMaterial({ color: 0xffc93c, roughness: .5 }));
  pad.position.set(P.S.x, Y0 + .08, P.S.z); pad.receiveShadow = true; lv.add(pad);
  const chev = new THREE.Mesh(new THREE.ConeGeometry(.35, .7, 3), new THREE.MeshStandardMaterial({ color: 0x14162b }));
  chev.rotation.x = -Math.PI / 2; const cg = new THREE.Group(); cg.add(chev); cg.position.copy(P.S).addScaledVector(P.u, 1.35); cg.position.y = Y0 + .2; cg.rotation.y = t * D - Math.PI / 2; lv.add(cg);
  // la cible, tournée vers le tir
  target = M("target_stand_A"); target.position.copy(P.T); target.rotation.y = Math.atan2(-P.u.x, -P.u.z); lv.add(target);
  coins = [];
  for (let i = 0; i < 3; i++) { const c = M("Coin_A"); c.scale.setScalar(.7); c.position.set(P.T.x + (i - 1) * 1.1, Y0 + 3.1 + (i % 2) * .35, P.T.z); lv.add(c); coins.push(c); }
  // la balle
  ball = new THREE.Mesh(new THREE.SphereGeometry(.42, 32, 18), new THREE.MeshStandardMaterial({ color: 0xff8a1f, emissive: 0xff4d00, emissiveIntensity: .35, roughness: .3 }));
  ball.castShadow = true; ball.position.set(P.S.x, Y0 + .42 + .16, P.S.z); lv.add(ball);
  ballLight = new THREE.PointLight(0xff7a1a, 6, 6, 2); ball.add(ballLight);
  trail = [];
  for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.42 * (1 - i / 20), 12, 8), new THREE.MeshBasicMaterial({ color: 0xffb35c, transparent: true, opacity: .0, toneMapped: false, depthWrite: false })); lv.add(m); trail.push(m); }
  sim = null; shotDone = false; t0 = performance.now();
  $(".badge span").textContent = "NIV. " + n;
  drawSketch(); setExpr(""); msg("");
  fit();
}

/* ---------------- le croquis (pas à l'échelle, exprès) ---------------- */
// marks = false : le croquis du tir (nombre à toucher, « ? ») ; true : la correction (lettres â, ĉ, b̂)
function sketchSVG(marks) {
  const td = Math.max(32, Math.min(84, L.t + L.dz)), k = 1 / Math.tan(td * D);
  const yD = 92, yP = 40, cx1 = 100 - 26 * k, cx2 = cx1 + 52 * k;
  const pt = (cx, cy, r, a) => [cx + r * Math.cos(a * D), cy - r * Math.sin(a * D)];
  const arc = (cx, cy, r, a1, a2, col) => { const [x1, y1] = pt(cx, cy, r, a1), [x2, y2] = pt(cx, cy, r, a2); return `<path d="M${cx},${cy}L${x1},${y1}A${r},${r} 0 0 0 ${x2},${y2}Z" fill="${col}" fill-opacity=".35" stroke="${col}" stroke-width="2"/>`; };
  const wob = (x1, y1, x2, y2) => `M${x1},${y1}Q${(x1 + x2) / 2 + 1.5},${(y1 + y2) / 2 - 1.2} ${x2},${y2}`;
  // lettre d'angle avec son chapeau dessiné (la police n'a pas toujours l'accent)
  const hat = (x, y, l, col) => `<g data-ang="${l}"><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" fill="${col}">${l}</text><path d="M${x - 3.5},${y - 6}L${x},${y - 9.5}L${x + 3.5},${y - 6}" stroke="${col}" stroke-width="1.6" fill="none"/></g>`;
  const gs = L.v === 1 ? [0, td] : L.v === 2 ? [td, 180] : [180, 180 + td];
  const gm = (gs[0] + gs[1]) / 2, [gx, gy] = pt(cx1, yD, 27, gm), [qx, qy] = pt(cx2, yP, 25, td / 2);
  const [ax, ay] = pt(cx1, yD, 40, 180 + td), [bx, by] = pt(cx2, yP, 40, td);
  let mid;
  if (!marks) mid = `<g data-num="${given(L)}" style="cursor:pointer"><rect x="${gx - 19}" y="${gy - 11}" width="38" height="21" rx="5" fill="#fff" stroke="#e07400" stroke-width="2"/><text x="${gx}" y="${gy + 5}" text-anchor="middle" font-size="14" fill="#e07400">${given(L)}°</text></g>
    <text x="${qx}" y="${qy + 5}" text-anchor="middle" font-size="16" fill="#d62f78">?</text>`;
  else {
    const [ax2, ay2] = pt(cx1, yD, 25, gm);
    mid = hat(ax2, ay2, "a", "#e07400") + hat(qx, qy, "b", "#d62f78");
    if (L.v !== 1) { const [cx3, cy3] = pt(cx1, yD, 25, td / 2); mid = arc(cx1, yD, 15, 0, td, "#2f7be0") + mid + hat(cx3, cy3, "c", "#2f7be0"); }
  }
  return `<svg viewBox="0 0 200 126" font-family="'Comic Sans MS','Chalkboard SE','Segoe Print',cursive" font-weight="700">
    <path d="${wob(8, yD, 192, yD)}" stroke="#2b2b3a" stroke-width="2.2" fill="none"/>
    <path d="${wob(8, yP, 192, yP)}" stroke="#2b2b3a" stroke-width="2.2" fill="none"/>
    <path d="${wob(ax, ay, bx, by)}" stroke="#2b2b3a" stroke-width="2" fill="none" stroke-dasharray="5 3"/>
    ${arc(cx1, yD, 15, gs[0], gs[1], "#e07400")}${arc(cx2, yP, 15, 0, td, "#d62f78")}
    ${mid}
    <text x="190" y="${yD - 6}" text-anchor="end" font-size="12" fill="#2b2b3a">(d)</text><text x="10" y="${yP - 6}" font-size="12" fill="#2b2b3a">(d')</text>
    <text x="${bx - 4}" y="${Math.max(10, by - 3)}" text-anchor="end" font-size="11" fill="#2b2b3a">(∆)</text>
    <g data-stamp transform="rotate(-4 42 11)"><rect x="4" y="3" width="78" height="15" rx="2" fill="none" stroke="#c23b3b" stroke-width="1.4"/><text x="43" y="14" text-anchor="middle" font-family="system-ui,sans-serif" font-size="8.5" font-weight="900" fill="#c23b3b">PAS À L'ÉCHELLE</text></g>
  </svg>`;
}
function drawSketch() { $("#sketch").innerHTML = sketchSVG(false); }
$("#sketch").addEventListener("click", e => { const g = e.target.closest("[data-num]"); if (g) addKey(g.dataset.num); });

/* ---------------- clavier et calcul ---------------- */
let expr = "";
const KEYS = ["1", "2", "3", "4", "5", "−", "6", "7", "8", "9", "0", "+", "(", ")", "⌫"];
$("#keys").innerHTML = KEYS.map(k => `<button class="k${/[−+()⌫]/.test(k) ? " op" : ""}" data-k="${k}">${k}</button>`).join("") + `<button class="fire" id="fire">TIRER</button>`;
$("#keys").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) addKey(b.dataset.k); });
addEventListener("keydown", e => {
  if (!$("#intro").classList.contains("off")) return;
  if (/^[0-9()+]$/.test(e.key)) addKey(e.key); else if (e.key === "-") addKey("−");
  else if (e.key === "Backspace") addKey("⌫"); else if (e.key === "Enter") fire();
});
function addKey(k) {
  if (sim) return;
  if (k === "⌫") expr = expr.slice(0, -1);
  else if (expr.length < 18) expr += k;
  setExpr(expr); msg("");
}
function calc(s) { // nombres, + − ( ) seulement
  const t = s.replace(/\s/g, "").replace(/−/g, "-"); let i = 0;
  const num = () => { const m = /^\d+/.exec(t.slice(i)); if (!m) throw 0; i += m[0].length; return +m[0]; };
  const atom = () => { if (t[i] === "(") { i++; const v = sum(); if (t[i] !== ")") throw 0; i++; return v; } if (t[i] === "-") { i++; return -atom(); } return num(); };
  const sum = () => { let v = atom(); while (t[i] === "+" || t[i] === "-") { const o = t[i++]; const w = atom(); v = o === "+" ? v + w : v - w; } return v; };
  const v = sum(); if (i !== t.length) throw 0; return v;
}
function setExpr(s) {
  expr = s; $("#expr").textContent = s;
  let eq = ""; if (/[−+()]/.test(s)) { try { eq = "= " + calc(s); } catch (e) { eq = ""; } }
  $("#eq").textContent = eq;
}
const msg = s => $("#msg").textContent = s;

/* ---------------- le tir ---------------- */
let sim = null, shotDone = false, t0 = 0, slow = 1, series = +(localStorage.getItem("arene-serie") || 0);
function seriesUI() { document.querySelectorAll(".series i").forEach((e, i) => e.classList.toggle("f", i < series)); }
seriesUI();
$("#fire").onclick = () => fire();
function fire() {
  if (sim || shotDone) return;
  if (!expr) return msg("Tape l'angle de la porte (un nombre ou un calcul).");
  let v; try { v = calc(expr); } catch (e) { return msg("Écris un nombre, ou un calcul comme 180 − 40."); }
  if (!(v > 0 && v < 180)) return msg("La porte se règle entre 1° et 179°.");
  if (performance.now() - t0 < 2500 && !window.__fast) return msg("Prends le temps de regarder le croquis.");
  const phi = v, ok = phi === L.t;
  sim = { phi, ok, v: P.u.clone().multiplyScalar(10.5), hit: false, done: 0, tGate: 0 };
  sim.gate0 = gatePivot.rotation.y;
  localStorage.setItem("arene-niv", level + 1); // dès le tir : recharger ne redonne pas ce niveau
}
function gateTurn(dt) { // la porte tourne vers l'angle tapé (on la voit tourner : c'est le tir qui commence)
  sim.tGate = Math.min(1, sim.tGate + dt * 2.2);
  const e = 1 - Math.pow(1 - sim.tGate, 3);
  gatePivot.rotation.y = sim.gate0 + (sim.phi * D - sim.gate0) * e;
  return sim.tGate >= 1;
}
function step(dt) {
  if (!sim) return;
  if (!gateTurn(dt)) return;
  if (sim.ok && !sim.lit) { sim.lit = true; gate.material.color.set(0x3be37a); gate.material.emissive.set(0x1f9e52); }
  const b = ball.position, r = .42;
  const toGate = Math.hypot(b.x - P.C2.x, b.z - P.C2.z);
  const toT = Math.hypot(b.x - P.T.x, b.z - P.T.z);
  slow = (!sim.hit && toGate < 2.4) || (sim.ok && toT < 2.5 && !sim.done) ? .28 : 1;
  const h = dt * slow;
  b.x += sim.v.x * h; b.z += sim.v.z * h;
  // la porte : dans l'axe, la balle passe ; sinon, elle rebondit dessus
  if (!sim.ok && !sim.hit && Math.hypot(b.x - P.C2.x, b.z - P.C2.z) < r + .25) {
    sim.hit = true;
    const f = new THREE.Vector3(Math.cos(sim.phi * D), 0, -Math.sin(sim.phi * D));
    const v = sim.v, out = f.clone().multiplyScalar(2 * v.dot(f)).sub(v); // miroir sur la porte
    let a = Math.atan2(-out.z, out.x) - Math.atan2(-v.z, v.x); a = Math.atan2(Math.sin(a), Math.cos(a));
    if (Math.abs(a) < 35 * D) { const s = (sim.phi > L.t ? 1 : -1) * 35 * D; out.copy(v).applyAxisAngle(new THREE.Vector3(0, 1, 0), s); }
    sim.v.copy(out.multiplyScalar(.8)); spark(b, 0x43e0ff); shake = .35;
    b.x += sim.v.x * .04; b.z += sim.v.z * .04;
  }
  // bords de l'arène
  const lim = ARENA - r;
  if (b.x < -lim || b.x > lim) { b.x = Math.max(-lim, Math.min(lim, b.x)); sim.v.x *= -.75; if (sim.hit) spark(b, 0xffd23f); }
  if (b.z < -lim || b.z > lim) { b.z = Math.max(-lim, Math.min(lim, b.z)); sim.v.z *= -.75; if (sim.hit) spark(b, 0xffd23f); }
  if (sim.hit) sim.v.multiplyScalar(Math.pow(.55, h));
  ball.rotation.x += sim.v.z * h / r; ball.rotation.z -= sim.v.x * h / r;
  // la cible
  if (sim.ok && !sim.done && toT < 1.1) { sim.done = 1; shatter(); setTimeout(() => result(true), 1500); }
  if (sim.hit && !sim.done && sim.v.length() < .35) { sim.done = 1; setTimeout(() => result(false), 500); }
}
let shake = 0;
function spark(p, color) {
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .12), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    m.position.copy(p); scene.add(m);
    pieces.push({ o: m, v: new THREE.Vector3((Math.random() - .5) * 8, 3 + Math.random() * 5, (Math.random() - .5) * 8), life: .7, spin: 8 });
  }
}
function shatter() {
  const tp = target.position.clone(); target.visible = false; shake = .6;
  ["target_pieces_A", "target_pieces_B", "target_pieces_C", "target_pieces_D", "target_pieces_E", "target_pieces_F"].forEach((n, i) => {
    const o = M(n); o.position.set(tp.x, Y0 + 1.5, tp.z); o.rotation.y = target.rotation.y; scene.add(o);
    const a = i / 6 * Math.PI * 2;
    pieces.push({ o, v: new THREE.Vector3(Math.cos(a) * 4 + P.u.x * 5, 5 + Math.random() * 3, Math.sin(a) * 4 + P.u.z * 5), life: 9, spin: 6, floor: true });
  });
  const cols = [0xffd23f, 0x43e0ff, 0xff4f9a, 0x3be37a, 0xffffff];
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(.16, .04, .1), new THREE.MeshBasicMaterial({ color: cols[i % 5], toneMapped: false }));
    m.position.set(tp.x, Y0 + 2, tp.z); scene.add(m);
    pieces.push({ o: m, v: new THREE.Vector3((Math.random() - .5) * 10, 6 + Math.random() * 7, (Math.random() - .5) * 10), life: 3, spin: 10, drag: 1 });
  }
  coins.forEach((c, i) => pieces.push({ o: c, v: new THREE.Vector3((i - 1) * 2.5, 7, 1.5), life: 6, spin: 9, floor: true }));
  const fl = $("#flash"); fl.style.transition = "none"; fl.style.opacity = .55; requestAnimationFrame(() => { fl.style.transition = "opacity .6s"; fl.style.opacity = 0; });
}
function updPieces(dt) {
  for (const p of pieces) {
    p.v.y -= 18 * dt; if (p.drag) p.v.multiplyScalar(Math.pow(.25, dt));
    p.o.position.addScaledVector(p.v, dt); p.o.rotation.x += p.spin * dt; p.o.rotation.z += p.spin * .7 * dt;
    if (p.floor && p.o.position.y < Y0 + .15) { p.o.position.y = Y0 + .15; p.v.y *= -.35; p.v.x *= .7; p.v.z *= .7; p.spin *= .6; }
    p.life -= dt; if (p.life < 0 && p.o.parent) p.o.parent.remove(p.o);
  }
  pieces = pieces.filter(p => p.life >= 0);
}

/* ---------------- la rédaction : en phrases d'abord, le code du contrôle ensuite ----------------
   Une étape par angle trouvé (comme le prof : 1. on trouve ĉ, 2. on en déduit b̂).
   Chaque ligne : [titre, en phrases, comme au contrôle]. h = le sens des mots (💡, pas à recopier). */
const CORR = "deux angles correspondants ont la même mesure";
function redaction() {
  const t = L.t, g = given(L);
  const corr = (x, xn) => ({ lines: [
    ["On sait que", `(d) est parallèle à (d'). L'angle ${xn} fait ${t}°.`, `(d) // (d') et ${x} = ${t}°.`],
    ["Le lien", `${x} et la porte b̂ sont à la même place, chacun à son croisement : on dit qu'ils sont correspondants.`, `${x} et b̂ sont correspondants.`],
    ["Donc", `(d) et (d') sont parallèles, donc ${CORR} : b̂ = ${t}°.`, `b̂ = ${x} = ${t}°.`]],
    h: `Correspondants : du même côté de la sécante (∆), l'un entre (d) et (d'), l'autre dehors. Avec des droites parallèles, ${CORR}.` });
  if (L.v === 1) return { steps: [corr("â", "orange â")], alt: "" };
  if (L.v === 2) return { steps: [{ title: "1. On trouve ĉ", lines: [
      ["On sait que", `L'angle orange â fait ${g}°.`, `â = ${g}°.`],
      ["Le lien", `ĉ est collé à â. À eux deux, ils font la droite (d), donc 180° : on dit qu'ils sont supplémentaires.`, `â et ĉ sont supplémentaires.`],
      ["Donc", `ĉ = 180° − ${g}° = ${t}°.`, `ĉ = 180° − ${g}° = ${t}°.`]],
      h: "Supplémentaires : à eux deux, ils font 180°. Ici, ils forment la droite (d)." },
      Object.assign(corr("ĉ", "ĉ"), { title: "2. On en déduit b̂" })],
    alt: `Un autre chemin marche aussi : l'orange â a son correspondant à l'autre croisement, collé à la porte. Lui aussi fait ${g}°. Donc la porte fait 180° − ${g}° = ${t}°.` };
  return { steps: [{ title: "1. On trouve ĉ", lines: [
      ["On sait que", `L'angle orange â fait ${t}°.`, `â = ${t}°.`],
      ["Le lien", `ĉ est face à â, de l'autre côté du croisement : on dit qu'ils sont opposés par le sommet. Ils ont toujours la même mesure.`, `â et ĉ sont opposés par le sommet.`],
      ["Donc", `ĉ = ${t}°.`, `ĉ = â = ${t}°.`]],
      h: "Opposés par le sommet : même sommet, leurs côtés se prolongent. Ils ont toujours la même mesure." },
      Object.assign(corr("ĉ", "ĉ"), { title: "2. On en déduit b̂" })],
    alt: `Un autre chemin marche aussi : l'orange â a son correspondant à l'autre croisement, en bas. Lui aussi fait ${t}°. La porte est face à lui : opposés par le sommet, donc ${t}°.` };
}
// pourquoi ce n'est pas encore juste, d'après le nombre tapé (règle n° 1 : jamais « faux » tout seul)
function whyMiss(v) {
  const t = L.t, g = given(L), td = L.t + L.dz;
  if (L.v === 2 && v === g) return `Tu as recopié l'orange (${g}°). Il est de l'autre côté de (∆) : pas à la même place que la porte.`;
  if (v === 180 - t) return `${v}°, c'est l'angle collé à la porte. À eux deux, ils font 180°.`;
  if (Math.abs(v - t) <= 3) return `Presque : ${Math.abs(v - t)}° d'écart. Au degré près, c'est le calcul qui le donne.`;
  if (Math.abs(v - td) <= 4 || Math.abs(v - (180 - td)) <= 4) return `Tu as lu le croquis à l'œil ? Il n'est pas à l'échelle, exprès.`;
  return `La porte était à ${v}°.`;
}
let codeMode = false;
function result(ok) {
  shotDone = true;
  if (ok) series = Math.min(3, series + 1); else series = 0;
  localStorage.setItem("arene-serie", series); seriesUI();
  const rd = redaction();
  const step = st => (st.title ? `<b class="st">${st.title}</b>` : "") + st.lines.map(([h, s, c]) => `<div><i>${h.toUpperCase()}</i>${codeMode ? c : s}${codeMode && h === "On sait que" && /\/\//.test(c) ? `<div class="code">// veut dire « est parallèle à ».</div>` : ""}</div>`).join("") + (codeMode ? `<div class="aide">💡 ${st.h}</div>` : "");
  const body = () => `<div class="fig">${sketchSVG(true)}</div>` + rd.steps.map(step).join("") + (rd.alt ? `<div class="alt">${rd.alt}</div>` : "");
  const head = ok
    ? `<h1>PARFAIT !</h1><p class="sub">Dans l'axe, du premier coup. ${series >= 3 ? "3 de suite : <b>correspondants prouvés</b>." : `Série : ${series} sur 3.`}</p>`
    : `<h1 class="miss">RICOCHET</h1><p class="sub">${whyMiss(sim.phi)} La porte : ${L.t}°. Voici comment le trouver :</p>`;
  const draw = () => {
    $("#resbox").innerHTML = head + `<button class="tg" aria-pressed="${codeMode}" id="tg">Écrire comme au contrôle</button><div class="red">${body()}</div><button class="go" id="next">${ok ? "TIR SUIVANT" : "NOUVEAU TIR (autres nombres)"}</button>`;
    $("#tg").onclick = () => { codeMode = !codeMode; draw(); };
    $("#next").onclick = () => { $("#res").classList.remove("on"); level++; setLevel(level); };
  };
  draw(); $("#resbox").scrollTop = 0; $("#res").classList.add("on");
}

/* ---------------- caméra, étiquettes, boucle ---------------- */
let W = 1, H = 1, base = { d: 30, c: new THREE.Vector3() }, camC = new THREE.Vector3(), camD = 30;
const EL = 54 * D;
function fit() {
  const pn = $("#panel").getBoundingClientRect(), land = innerWidth > innerHeight && innerWidth >= 700;
  W = land ? innerWidth - pn.width : innerWidth; H = land ? innerHeight : innerHeight - pn.height;
  view.style.width = W + "px"; view.style.height = H + "px";
  R.setSize(W, H, false); cam.aspect = W / H;
  // la caméra cadre l'arène entière, sous la barre du haut
  const vf = cam.fov * D, hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect);
  const need = Math.max(11.2 / Math.tan(hf / 2), 12.2 / Math.tan(vf / 2) * .92);
  base.d = need; base.c.set(0, Y0, .6);
  if (!sim) { camD = base.d; camC.copy(base.c); }
  cam.updateProjectionMatrix();
}
addEventListener("resize", fit);
let last = performance.now(), clockT = 0;
function loop(now) {
  const dt = Math.min(.033, (now - last) / 1000); last = now; clockT += dt;
  if (sim) step(dt);
  updPieces(dt * (slow < 1 ? .5 : 1));
  // traînée de la balle
  if (ball) {
    const moving = sim && sim.tGate >= 1 && sim.v.length() > .5;
    for (let i = trail.length - 1; i > 0; i--) { trail[i].position.copy(trail[i - 1].position); trail[i].material.opacity = trail[i - 1].material.opacity * .86; }
    trail[0].position.copy(ball.position); trail[0].material.opacity = moving ? .5 : trail[0].material.opacity * .8;
  }
  coins.forEach((c, i) => { if (c.parent === lv) c.rotation.y = clockT * 2 + i; });
  // caméra : suit la balle pendant le tir
  const follow = sim && sim.tGate >= 1 && !(sim.done && !sim.ok);
  const wantC = follow ? ball.position.clone().lerp(base.c, .35) : base.c, wantD = follow ? base.d * .62 : base.d;
  camC.lerp(wantC, 1 - Math.pow(.02, dt)); camD += (wantD - camD) * (1 - Math.pow(.05, dt));
  cam.position.set(camC.x, camC.y + camD * Math.sin(EL), camC.z + camD * Math.cos(EL));
  if (shake > 0) { cam.position.x += (Math.random() - .5) * shake; cam.position.y += (Math.random() - .5) * shake; shake = Math.max(0, shake - dt * 1.5); }
  cam.lookAt(camC);
  R.render(scene, cam);
  for (const l of labels) {
    const v = l.p.clone().project(cam);
    if (v.z > 1) { l.el.style.display = "none"; continue; }
    l.el.style.display = ""; l.el.style.transform = `translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * H}px) translate(-50%,-50%)`;
  }
  requestAnimationFrame(loop);
}

/* ---------------- départ ---------------- */
let level = +(localStorage.getItem("arene-niv") || 12) || 12;
Promise.all(Object.keys(MODELS).map(n => new Promise((ok, ko) => loader.parse(MODELS[n], "", g => { proto[n] = g.scene; ok(); }, ko)))).then(() => {
  buildArena(); setLevel(level); requestAnimationFrame(loop);
  document.body.dataset.ready = "1";
});
$("#play").onclick = () => { $("#intro").classList.add("off"); t0 = performance.now(); };
window.__arene = { setLevel: n => { level = n; setLevel(n); }, get L() { return L; }, get P() { return P; }, redaction, whyMiss, sketchSVG, get level() { return level; }, setExpr, fire, calc, get sim() { return sim; }, get gate() { return gatePivot.rotation.y / D; }, mkLevel };
