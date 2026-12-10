// Angleshot, essai v3 : un débutant total apprend les angles en jouant (cahier des charges, section 12).
// Un angle = une PIÈCE (son ouverture). Les propriétés du cours = 3 gestes sur la pièce :
//   glisser le long du tir (correspondants, seulement si les rails sont parallèles),
//   toucher = demi-tour sur sa pointe (opposés par le sommet),
//   poser le demi-tour de 180° sur une ligne droite : ce qui reste = 180 − … (supplémentaires).
// Le « ? » est l'angle dont la porte doit tourner pour que le ballon passe.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MODELS, TEX } from "./assets.gen.js";

const $ = s => document.querySelector(s);
const D = Math.PI / 180, Y0 = 0.5, ARENA = 10, IN = 8.4;
const n360 = a => ((a % 360) + 360) % 360;
const near = (a, b, e = .5) => Math.abs(((a - b) % 360 + 540) % 360 - 180) < e; // même direction à e° près
const dir = a => new THREE.Vector3(Math.cos(a * D), 0, -Math.sin(a * D));       // 0° = droite, 90° = vers le fond
const angOf = v => n360(Math.atan2(-v.z, v.x) / D);
const V = (x, z) => new THREE.Vector3(x, Y0, z);
const SPEED = () => window.__speed || 1;
const RP = 3; // rayon d'une pièce : assez grande pour la voir et la prendre au doigt

/* ---------------- petits outils : hasard rejouable, son, voix ---------------- */
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
let AC;
function snd(f, d = .12, type = "sine", v = .08, when = 0) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + when;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) { }
}
const SND = {
  pick: () => snd(520, .06, "triangle"), snap: () => snd(880, .07, "triangle"),
  fit: () => { snd(660, .12); snd(990, .2, "sine", .08, .1); }, no: () => snd(200, .16, "square", .035),
  turn: () => { snd(440, .1, "triangle"); snd(660, .1, "triangle", .06, .12); }, boom: () => { for (let i = 0; i < 4; i++) snd(110 + i * 70, .3, "sawtooth", .05, i * .03); }
};
const BOLT_SVG = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3v5" stroke="#43E0FF" stroke-width="2.5"/><circle cx="16" cy="3.5" r="2.6" fill="#FFD23F"/><rect x="1" y="14" width="3.4" height="7" rx="1.6" fill="#2bb8d6"/><rect x="27.6" y="14" width="3.4" height="7" rx="1.6" fill="#2bb8d6"/><rect x="4" y="8" width="24" height="19" rx="7" fill="#43E0FF"/><rect x="8" y="12.5" width="16" height="9.5" rx="4.5" fill="#14162b"/><circle cx="12.6" cy="17.2" r="2.3" fill="#3BE37A"/><circle cx="19.4" cy="17.2" r="2.3" fill="#3BE37A"/></svg>`;
const SAY_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>`;
function speak(t) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t.replace(/«\s*\?\s*»/g, " point d'interrogation ").replace(/°/g, " degrés").replace(/−/g, " moins "));
    u.lang = "fr-FR"; speechSynthesis.speak(u);
  } catch (e) { }
}

/* ---------------- les animations : de petites promesses ---------------- */
const tweens = [];
function tween(ms, f, ease = e => 1 - Math.pow(1 - e, 3)) {
  ms *= SPEED();
  return new Promise(res => { if (ms <= 0) { f(1); return res(); } tweens.push({ t0: performance.now(), ms, f, ease, res }); });
}
const wait = ms => tween(ms, () => { });
function runTweens(now) {
  for (const tw of tweens.slice()) {
    const e = Math.min(1, (now - tw.t0) / tw.ms); tw.f(tw.ease(e));
    if (e >= 1) { tweens.splice(tweens.indexOf(tw), 1); tw.res(); }
  }
}

/* ---------------- moteur 3D (le même que l'essai de style) ---------------- */
const view = $("#view"), labelsEl = $("#labels");
const R = new THREE.WebGLRenderer({ antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
R.outputColorSpace = THREE.SRGBColorSpace;
view.prepend(R.domElement);
const scene = new THREE.Scene();
{
  const c = document.createElement("canvas"); c.width = 4; c.height = 256; const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#232a63"); gr.addColorStop(.55, "#3b3f86"); gr.addColorStop(1, "#7a5aa8");
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
}
scene.fog = new THREE.Fog(0x3b3f86, 90, 260);
const cam = new THREE.PerspectiveCamera(34, 1, .1, 300);
scene.add(new THREE.HemisphereLight(0xd8ecff, 0x40345e, 1.3));
const sun = new THREE.DirectionalLight(0xfff0d6, 2.5);
sun.position.set(9, 24, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 60 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = .02;
scene.add(sun);
const manager = new THREE.LoadingManager();
manager.setURLModifier(u => /tex\.png$/.test(u) ? TEX : u);
const loader = new GLTFLoader(manager);
const proto = {};
function M(n) { const o = proto[n].clone(true); o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; }
const put = (n, x, z, ry = 0, s = 1, y = Y0) => { const o = M(n); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); return o; };
function buildArena() {
  const base = new THREE.Mesh(new THREE.BoxGeometry(130, 1, 130), new THREE.MeshStandardMaterial({ color: 0x2b2f5c, roughness: .95 }));
  base.position.y = -0.52; base.receiveShadow = true; scene.add(base);
  for (let x = -8; x <= 8; x += 4) for (let z = -8; z <= 8; z += 4) put("Floor_Prototype", x, z, 0, 1, 0);
  for (let i = -8; i <= 8; i += 4) {
    put("Primitive_Beam", i, -ARENA - .5); put("Primitive_Beam", i, ARENA + .5);
    put("Primitive_Beam", -ARENA - .5, i, Math.PI / 2); put("Primitive_Beam", ARENA + .5, i, Math.PI / 2);
  }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put("Primitive_Cube_Small", x * (ARENA + .5), z * (ARENA + .5), 0, .5, Y0 - .5);
  put("Cube_Prototype_Large_A", -15.5, -13, 0, 1, 0); put("Cube_Prototype_Large_B", 15, -14, 0, 1, 0);
  put("Barrel_A", -14, 3, 0, 1, .5); put("Barrel_B", -13, 4.2, 0, 1, .5); put("Box_A", 13.4, 1.5, .5, 1.6, 0); put("Box_B", 14.4, 2.2, -.2, 1.6, 0);
  put("Pillar_A", -12.8, -6, 0, 1, 0); put("Pillar_A", 12.8, -4, 0, 1, 0);
}

/* ---------------- formes plates : traits, pièces, « ? » ---------------- */
const lv = new THREE.Group(); scene.add(lv);
const COL = { o: 0xff9a2e, p: 0xff4f9a, b: 0x5aa8ff, g: 0x3be37a, w: 0xffffff, r: 0xff5a3c };
const basic = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op, toneMapped: false, depthWrite: op >= 1, side: THREE.DoubleSide });
function flat(mesh, y) { mesh.rotation.x = -Math.PI / 2; const g = new THREE.Group(); g.add(mesh); g.position.y = y; return g; }
// un trait plat de A à B
function bar(A, B, w, mat, y = Y0 + .012) {
  const L = A.distanceTo(B), m = new THREE.Mesh(new THREE.PlaneGeometry(L, w), mat);
  const g = flat(m, y); g.position.x = (A.x + B.x) / 2; g.position.z = (A.z + B.z) / 2; g.rotation.y = angOf(B.clone().sub(A)) * D; return g;
}
// une ligne qui traverse l'arène (coupée aux bords)
function clipLine(p, a, lim = 9.7) {
  const u = dir(a); let t0 = -1e9, t1 = 1e9;
  for (const [pc, uc] of [[p.x, u.x], [p.z, u.z]]) {
    if (Math.abs(uc) < 1e-9) continue;
    const ta = (-lim - pc) / uc, tb = (lim - pc) / uc; t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
  }
  return [p.clone().addScaledVector(u, t0), p.clone().addScaledVector(u, t1)];
}
// le plus loin qu'on peut aller sur une ligne sans sortir du terrain
function reach(p, u, want) { let d = want; while (d > 1) { const q = p.clone().addScaledVector(u, d); if (Math.abs(q.x) < IN && Math.abs(q.z) < IN) return d; d -= .2; } return d; }
// une pièce (ou le « ? ») : secteur plein + contour ; a1 = 1er côté, s = ouverture
function wedge(o) {
  const g = new THREE.Group(), inner = new THREE.Group(); inner.rotation.x = -Math.PI / 2; g.add(inner);
  const y = o.y || 0;
  const fill = new THREE.Mesh(new THREE.CircleGeometry(o.r, Math.max(8, Math.ceil(o.s / 3)), 0, o.s * D), basic(o.col, o.op ?? .5));
  fill.position.z = y; inner.add(fill);
  const lw = o.lw || .09, lm = basic(o.line ?? o.col);
  if (o.dash) {
    for (let a = 0; a < o.s - .1; a += 8) { const e = Math.min(o.s, a + 4.5); const m = new THREE.Mesh(new THREE.RingGeometry(o.r - lw, o.r + lw, 3, 1, a * D, (e - a) * D), lm); m.position.z = y + .002; inner.add(m); }
    for (const a of [0, o.s]) for (let d = 0; d < o.r; d += .5) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.28, lw * 2), lm); const dd = d + .14; m.position.set(Math.cos(a * D) * dd, Math.sin(a * D) * dd, y + .002); m.rotation.z = a * D; inner.add(m); }
  } else {
    const ring = new THREE.Mesh(new THREE.RingGeometry(o.r - lw, o.r + lw, Math.max(8, Math.ceil(o.s / 3)), 1, 0, o.s * D), lm); ring.position.z = y + .002; inner.add(ring);
    for (const a of [0, o.s]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(o.r, lw * 2), lm); m.position.set(Math.cos(a * D) * o.r / 2, Math.sin(a * D) * o.r / 2, y + .002); m.rotation.z = a * D; inner.add(m); }
  }
  g.position.copy(o.v); g.position.y = Y0 + .014 + (o.lift || 0); g.rotation.y = o.a1 * D;
  return g;
}

/* ---------------- étiquettes (HTML posé sur la 3D, jamais l'une sur l'autre) ---------------- */
let labels = [];
function label(text, cls, posFn) { const el = document.createElement("div"); el.className = "lb " + cls; el.textContent = text; labelsEl.appendChild(el); const o = { el, posFn, on: true }; labels.push(o); return o; }
function dropLabel(o) { if (!o) return; o.el.remove(); labels = labels.filter(l => l !== o); }
function placeLabels() {
  const boxes = [];
  for (const l of labels) {
    if (!l.on) { l.el.style.display = "none"; continue; }
    l.el.style.display = "";
    const w = l.el.offsetWidth, h = l.el.offsetHeight;
    let best = null;
    for (const k of [1, 1.45, 1.9, 2.4]) { // trop près d'une autre ? on l'éloigne de sa pointe
      const s = toScreen(l.posFn(k)), b = { x: s.x - w / 2, y: s.y - h / 2, w, h };
      best = best || b;
      if (!boxes.some(o => b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h)) { best = b; break; }
    }
    boxes.push(best); l.box = best;
    l.el.style.transform = `translate(${best.x}px,${best.y}px)`;
  }
}

/* ---------------- les pièces ---------------- */
// p = {v, a1, s, r, val, col, drag, turn, slide, fan, home, mesh, lab}
function pieceMesh(p) {
  if (p.mesh) lv.remove(p.mesh);
  p.mesh = wedge({ v: p.v, a1: p.a1, s: p.s, r: p.r, col: COL[p.col], op: p.fan ? .45 : .62, lift: p.fan ? .004 : .008 });
  lv.add(p.mesh);
  if (!p.lab && p.val != null) p.lab = label(p.val + "°", "ag " + p.col, k => p.v.clone().addScaledVector(dir(p.a1 + p.s / 2), Math.max(1.05, p.r * .58) * k));
}
function setPose(p) { p.mesh.position.x = p.v.x; p.mesh.position.z = p.v.z; p.mesh.rotation.y = p.a1 * D; }
function holeMesh(h) {
  if (h.mesh) lv.remove(h.mesh);
  h.mesh = wedge({ v: h.v, a1: h.a1, s: h.s, r: h.r, col: COL.p, op: .22, dash: true, line: COL.p });
  lv.add(h.mesh);
  if (!h.lab) h.lab = label("?", "ag p", k => h.v.clone().addScaledVector(dir(h.a1 + h.s / 2), Math.max(1.05, h.r * .58) * k));
}

/* ---------------- les chapitres ---------------- */
const WORDS = {
  angle: ["ANGLE", "L'ouverture entre 2 côtés."],
  taille: ["LA TAILLE D'UN ANGLE", "Seule l'ouverture compte."],
  plat: ["ANGLE PLAT", "Une ligne droite : 180°."],
  supp: ["SUPPLÉMENTAIRES", "Collés, ils font 180°."],
  opp: ["OPPOSÉS PAR LE SOMMET", "Face à face : même mesure."],
  corr: ["CORRESPONDANTS", "Même place, même mesure si parallèles."],
  par: ["PARALLÈLES", "Ne se croisent jamais, même loin."]
};
const CH = [
  { name: "L'OUVERTURE", levels: ["1a", "1b"], power: "Poser" },
  { name: "LA LIGNE DROITE", levels: ["2a", "2x", "2g", "2g"], power: "Ligne droite" },
  { name: "LE X", levels: ["3a", "3x", "3g"], power: "Demi-tour" },
  { name: "LES RAILS", levels: ["4a", "4b", "4x", "4g"], power: "Glisse" }
];
const SERIES = 4; // 4 justes de suite, avec les 2 sortes (recopier, 180 −) : deviner au hasard ne suffit pas
let ST = load();
function load() { try { const s = JSON.parse(localStorage.getItem("angleshot-v3")); if (s && s.words) return s; } catch (e) { } return { ch: 0, li: 0, words: [], g: 1, series: 0, hist: [], help: 1 }; }
function save() { localStorage.setItem("angleshot-v3", JSON.stringify(ST)); }

/* Une figure : 1 ou 2 croisements. Secteurs autour d'un croisement (dans le sens des aiguilles inversé) :
   0 = [0, t], 1 = [t, 180], 2 = [180, 180 + t], 3 = [180 + t, 360]   (t = direction du tir, ρ = figure tournée) */
function sectors(t, rho) { return [[rho, t], [rho + t, 180 - t], [rho + 180, t], [rho + 180 + t, 180 - t]].map(([a1, s]) => ({ a1: n360(a1), s })); }
function figure(two, t, rho, h = 6) {
  const Rm = new THREE.Matrix4().makeRotationY(rho * D);
  const C1 = V(two ? -h / 2 / Math.tan(t * D) : -1.2, two ? h / 2 : 1).applyMatrix4(Rm); C1.y = Y0;
  const u = dir(t + rho);
  const C = [C1]; if (two) C.push(C1.clone().addScaledVector(u, h / Math.sin(t * D)));
  const lines = C.map(c => ({ p: c, a: rho }));
  const S = C[0].clone().addScaledVector(u, -reach(C[0], u.clone().negate(), 6.5));
  const last = C[C.length - 1], T = last.clone().addScaledVector(u, reach(last, u, 6));
  return { C, lines, u, t: t + rho, rho, S, T, sec: sectors(t, rho) };
}
// une place libre pour une pièce du « plateau »
function freeSpot(F, r, taken) {
  let best = null, bs = -1;
  for (let x = -7; x <= 7; x += .5) for (let z = -7; z <= 7; z += .5) {
    const q = V(x, z); let m = 99;
    for (const L of F.lines) { const w = dir(L.a), d = q.clone().sub(L.p); m = Math.min(m, Math.abs(d.x * w.z - d.z * w.x)); }
    { const d = q.clone().sub(F.C[0]); m = Math.min(m, Math.abs(d.x * F.u.z - d.z * F.u.x)); }
    for (const c of F.C) m = Math.min(m, q.distanceTo(c) - 1);
    for (const p of [F.S, F.T]) m = Math.min(m, q.distanceTo(p) - 1.5);
    for (const p of taken) m = Math.min(m, q.distanceTo(p) - r - 2);
    m = Math.min(m, 8.6 - Math.max(Math.abs(x), Math.abs(z)) + 1);
    const sc = m - Math.hypot(x, z) * .02;
    if (sc > bs) { bs = sc; best = q; }
  }
  return best;
}
// pointe de la pièce, pour que la pièce soit centrée sur la place libre
const vAt = (spot, a1, s, r) => spot.clone().addScaledVector(dir(a1 + s / 2), -r * .45);

// type d'un cas : « copie » (même mesure) ou « supp » (180 − …)
const CASES = { 2: ["vois"], 3: ["opp", "vois"], 4: ["corr", "opp2", "vois1", "vois2"] };
const KIND = { opp: "copy", corr: "copy", opp2: "copy", vois: "supp", vois1: "supp", vois2: "supp" };
let forceCase = null;
function pickCase(ch, r) {
  const x = r(); // toujours un seul tirage : la même graine redonne la même figure (pour « Revoir »)
  if (forceCase && CASES[ch].includes(forceCase)) return forceCase; // « Revoir » : la même figure
  // la sorte (recopier ou 180 −) est tirée à pile ou face, jamais d'après ce qui s'est passé avant :
  // rien ne permet de la deviner, sauf en regardant la figure
  const kind = x < .5 ? "copy" : "supp", ok = CASES[ch].filter(c => KIND[c] === kind);
  return ok[Math.floor((x * 2 % 1) * ok.length)];
}

function mkLevel(code, seed) {
  const r = rng(seed * 7919 + code.charCodeAt(0) * 31 + code.charCodeAt(1));
  const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  const ch = +code[0], kind = code[1] === "g" ? "guess" : code[1] === "x" ? "bolt" : "move", gs = kind !== "move";
  const L = { code, ch, kind, seed, pieces: [], hint: null };
  if (ch === 1) {
    const t = ri(50, 72), F = figure(false, t, 0); Object.assign(L, { F });
    L.hole = { c: 0, ...F.sec[0], r: RP };
    if (code === "1a") {
      const spot = freeSpot(F, RP, []), p = { a1: 0, s: t, r: RP, val: t, col: "o", drag: 1 }; p.v = vAt(spot, 0, t, RP); L.pieces.push(p);
      L.bub = "Pose la pièce sur le « ? »."; L.word = "angle"; L.hint = { g: "drag", p: 0 };
    } else {
      const s1 = freeSpot(F, 4.2, []), s2 = freeSpot(F, 1.8, [s1]);
      const long = { a1: 0, s: t - 22, r: 4.2, val: t - 22, col: "o", drag: 1 }, short = { a1: 0, s: t, r: 1.8, val: t, col: "o", drag: 1 };
      long.v = vAt(s1, 0, long.s, 4.2); short.v = vAt(s2, 0, t, 1.8);
      L.pieces.push(long, short);
      L.bub = "Laquelle va sur le « ? » ?"; L.word = "taille"; L.hint = { g: "drag", p: 0 };
    }
    L.proof = [{ k: "fly", p: code === "1a" ? 0 : 1 }];
    L.ans = t;
    return finish(L);
  }
  if (ch === 2 || ch === 3) {
    const t = ri(55, 80), rho = gs ? ri(-25, 25) : 0, F = figure(false, t, rho); L.F = F;
    const kj = gs ? ri(0, 3) : 0;
    let cs = ch === 2 ? "vois" : (kind === "move" ? "opp" : pickCase(3, r));
    const side = r() < .5 ? 1 : 3; // toujours tiré : la même graine redonne la même figure
    const hj = cs === "opp" ? (kj + 2) % 4 : code === "2a" ? 1 : (kj + side) % 4; // 2-1 : la ligne droite est la ligne posée à plat
    const K = F.sec[kj], H = F.sec[hj];
    L.case = cs; L.hole = { c: 0, ...H, r: RP }; L.ans = H.s;
    const k = { v: F.C[0].clone(), a1: K.a1, s: K.s, r: RP, val: K.s, col: "o" };
    L.pieces.push(k);
    if (code === "2a") {
      const a1 = (hj - kj + 4) % 4 === 1 ? K.a1 : H.a1, spot = freeSpot(F, RP, []);
      const fan = { a1, s: 180, r: RP, col: "b", drag: 1, fan: 1 }; fan.v = vAt(spot, a1, 180, RP);
      L.pieces.push(fan); L.bub = "Pose le demi-tour sur la ligne."; L.word = "plat"; L.hint = { g: "drag", p: 1 };
    }
    if (code === "3a") { k.turn = 1; L.bub = "Touche la pièce orange."; L.word = "opp"; L.hint = { g: "tap", p: 0 }; }
    if (gs) { L.bub = "Le « ? » fait combien ?"; L.word = ch === 2 ? "supp" : null; }
    L.proof = cs === "opp" ? [{ k: "turn", p: 0 }] : [{ k: "fan", p: 0 }];
    if (kind === "bolt") boltOf(L, r);
    return finish(L);
  }
  // chapitre 4 : 2 rails
  const t = gs ? ri(55, 85) * (r() < .5 ? 1 : -1) : ri(58, 72), tt = t < 0 ? 180 + t : t;
  const rho = gs ? ri(-20, 20) : 0, F = figure(true, tt, rho); L.F = F;
  let cs = gs ? pickCase(4, r) : "corr";
  const kc = gs ? ri(0, 1) : 0, kj = gs ? ri(0, 3) : 0;
  const hc = cs === "vois1" ? kc : 1 - kc;
  const hj = cs === "corr" ? kj : cs === "opp2" ? (kj + 2) % 4 : (kj + (r() < .5 ? 1 : 3)) % 4;
  const K = F.sec[kj], H = F.sec[hj];
  L.case = cs; L.hole = { c: hc, ...H, r: RP }; L.ans = H.s;
  const k = { v: F.C[kc].clone(), a1: K.a1, s: K.s, r: RP, val: K.s, col: "o" };
  L.pieces.push(k);
  if (kind === "move") {
    k.drag = 1; k.slide = 1; L.bub = "Fais glisser la pièce."; L.hint = { g: "drag", p: 0 }; L.word = "corr";
    if (code === "4b") { L.tilt = (r() < .5 ? -1 : 1) * ri(17, 22); L.word = "par"; } // assez tordu pour voir le trou ; le croisement pas trop loin
  } else L.bub = "Le « ? » fait combien ?";
  L.proof = [];
  if (hc !== kc) L.proof.push({ k: "slide", p: 0, to: hc });
  const d = (hj - kj + 4) % 4;
  if (d === 2) L.proof.push({ k: "turn", p: 0 }); else if (d) L.proof.push({ k: "fan", p: 0 });
  if (kind === "bolt") boltOf(L, r);
  return finish(L);
}
// Bolt tape un nombre : 2 fois sur 3, une vraie erreur d'élève (il recopie quand il fallait 180 −, ou l'inverse)
function boltOf(L, r) {
  const k = L.pieces[0].s, copy = KIND[L.case] === "copy", wrong = r() < 2 / 3;
  const e = (copy !== wrong) ? String(k) : "180−" + k;
  L.bolt = { e, v: calc(e), wrong: calc(e) !== L.ans };
  L.bub = "Bolt a tapé ça. Juste ?";
}
function finish(L) {
  const F = L.F, h = L.hole; h.v = F.C[h.c].clone();
  // la porte : posée sur le côté du « ? » qui est une ligne (pas le tir), elle tourne de la taille du « ? »
  const shotSide = near(h.a1, F.t, .5) || near(h.a1, F.t + 180, .5);
  L.gate = { v: h.v, rest: shotSide ? h.a1 + h.s : h.a1, sign: shotSide ? -1 : 1 };
  return L;
}

/* ---------------- construire un niveau ---------------- */
let L = null, gate, gatePivot, ball, target, coins = [], pieces3 = [], busy = false, handle = null, gapMesh = null, railMesh = [], chev = [], t0 = 0, sim = null, shake = 0;
function clearLevel() {
  lv.clear(); labels.forEach(l => l.el.remove()); labels = []; pieces3.forEach(p => scene.remove(p.o)); pieces3 = [];
  railMesh = []; chev = []; handle = null; gapMesh = null; $("#chips").innerHTML = ""; hideHand();
}
function drawLines() {
  const F = L.F;
  railMesh.forEach(m => lv.remove(m)); railMesh = []; chev.forEach(m => lv.remove(m)); chev = [];
  F.lines.forEach((ln, i) => { const [A, B] = clipLine(ln.p, ln.a); const m = bar(A, B, .16, basic(COL.w)); lv.add(m); railMesh.push(m); });
  // 2 rails parallèles : une flèche sur chacun (le codage du cours)
  if (F.lines.length === 2 && near(F.lines[0].a, F.lines[1].a, .01)) for (const ln of F.lines) {
    const c = ln.p.clone().addScaledVector(dir(ln.a), 5.2), cone = new THREE.Mesh(new THREE.ConeGeometry(.32, .7, 3), basic(COL.w));
    cone.rotation.z = -Math.PI / 2; const g = flat(cone, Y0 + .02); g.position.x = c.x; g.position.z = c.z; g.rotation.y = ln.a * D; lv.add(g); chev.push(g);
  }
}
function setLevel(code, seed, o = {}) {
  clearLevel(); busy = false; sim = null; $("#res").classList.remove("on"); extG = null; focusX = [];
  L = mkLevel(code, seed);
  const F = L.F;
  if (L.tilt) F.lines[1].a = F.rho + L.tilt;
  drawLines();
  // le tir (pointillés) de la rampe à la cible
  const len = F.S.distanceTo(F.T);
  for (let s = .6; s < len; s += 1) { const q = F.S.clone().addScaledVector(F.u, s); lv.add(bar(q, q.clone().addScaledVector(F.u, .55), .1, basic(COL.w, .5), Y0 + .011)); }
  // le « ? » et les pièces
  if (L.tilt) { L.hole.a1 = F.lines[1].a; L.hole.s = F.t - L.hole.a1; }
  holeMesh(L.hole);
  for (const p of L.pieces) { p.home = p.v.clone(); p.a0 = p.a1; pieceMesh(p); }
  // la porte : couchée sur la ligne, elle ne tourne qu'au tir
  gatePivot = new THREE.Group(); gatePivot.position.copy(L.gate.v); gatePivot.rotation.y = L.gate.rest * D; lv.add(gatePivot);
  gate = new THREE.Mesh(new THREE.BoxGeometry(3.4, .7, .16), new THREE.MeshStandardMaterial({ color: 0x43e0ff, emissive: 0x1aa7c4, emissiveIntensity: .7, roughness: .3 }));
  gate.position.y = .36; gate.castShadow = true; gatePivot.add(gate);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 1.05, 20), new THREE.MeshStandardMaterial({ color: 0xffc93c, roughness: .4 })); pin.position.y = .52; gatePivot.add(pin);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(.95, 1.05, .16, 32), new THREE.MeshStandardMaterial({ color: 0xffc93c, roughness: .5 }));
  pad.position.set(F.S.x, Y0 + .08, F.S.z); lv.add(pad);
  target = M("target_stand_A"); target.position.copy(F.T); target.position.y = Y0; target.rotation.y = Math.atan2(-F.u.x, -F.u.z); lv.add(target);
  coins = [];
  for (let i = 0; i < 3; i++) { const c = M("Coin_A"); c.scale.setScalar(.7); c.position.set(F.T.x + (i - 1) * 1.1, Y0 + 3.1 + (i % 2) * .35, F.T.z); lv.add(c); coins.push(c); }
  ball = new THREE.Mesh(new THREE.SphereGeometry(.42, 32, 18), new THREE.MeshStandardMaterial({ color: 0xff8a1f, emissive: 0xff4d00, emissiveIntensity: .35, roughness: .3 }));
  ball.castShadow = true; ball.position.set(F.S.x, Y0 + .58, F.S.z); lv.add(ball);
  ball.add(new THREE.PointLight(0xff7a1a, 6, 6, 2));
  // rail tordu (4-2) : une poignée pour le redresser, cachée tant qu'on n'a pas vu le problème
  if (L.tilt) {
    handle = new THREE.Mesh(new THREE.SphereGeometry(.5, 24, 16), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffaa00, emissiveIntensity: .6 }));
    handle.visible = false; lv.add(handle); placeHandle();
  }
  // en-tête
  const c = CH[ST.ch];
  $("#chap").textContent = (ST.ch + 1) + " · " + c.name;
  dotsUI();
  document.body.classList.toggle("guess", L.kind !== "move");
  document.body.classList.remove("proof");
  $("#panel").classList.remove("bolt"); panelMode(null);
  let demoNow = false;
  if (o.replay) bubble("");
  else if (L.kind === "bolt" && !o.fix) { panelMode("judge"); $("#panel").classList.add("bolt"); bubble(L.bub, true); }
  else if (L.kind !== "move") demoNow = typedStart();
  else bubble(L.bub); // avant fit : la figure se place sous la bulle
  if (o.fix) chip(`<span class="bi">${BOLT_SVG}</span><s>${L.bolt.e.replace("−", " − ")}</s>`);
  setExpr(""); focusOn(); fit();
  t0 = performance.now(); idleT = performance.now();
  if (L.kind === "bolt" && !o.fix && !o.replay) typeBolt();
  if (demoNow) demo();
  if (L.hint && !ST.words.includes(L.word)) setTimeout(() => { if (L && !busy) showHint(); }, 700 * SPEED());
}
function dotsUI() {
  const c = CH[ST.ch], g = c.levels.findIndex(x => x[1] === "g" && x !== "2g");
  let h = "";
  c.levels.forEach((x, i) => { if (g === i) return; h += `<i class="${i < ST.li ? "f" : ""}"></i>`; });
  if (g >= 0) for (let i = 0; i < SERIES; i++) h += `<i class="s${i < ST.series ? " f" : ""}"></i>`;
  $("#dots").innerHTML = h;
}

/* ---------------- bulle, main fantôme ---------------- */
let bubText = "";
function bubble(t, bolt) { bubText = t || ""; $("#bubT").textContent = bubText; $("#bub").classList.toggle("off", !t); $("#bub").classList.toggle("bolt", !!bolt); }
$("#bubS").innerHTML = SAY_SVG; document.querySelectorAll(".bolt-ico").forEach(e => e.innerHTML = BOLT_SVG); $("#bubS").onclick = () => speak(bubText);
let handRun = 0, idleT = 0;
function hideHand() { handRun++; $("#hand").style.opacity = 0; }
function pieceCenter(p) { return p.v.clone().addScaledVector(dir(p.a1 + p.s / 2), p.r * .55); }
function showHint() {
  const h = L && L.hint; if (!h || busy || sim) return;
  const id = ++handRun, el = $("#hand");
  const pos = (s, sc = 1) => { el.style.transform = `translate(${s.x - 14}px,${s.y - 4}px) scale(${sc})`; };
  (async () => {
    for (let k = 0; k < 2 && id === handRun; k++) {
      let from, to;
      if (h.g === "handle") { from = handle.position.clone(); to = L.F.C[1].clone().addScaledVector(dir(L.F.lines[0].a), 5.5); }
      else { const p = L.pieces[h.p]; from = pieceCenter(p); to = p.slide ? pieceCenter({ ...p, v: L.F.C[1] }) : L.hole.v.clone().addScaledVector(dir(L.hole.a1 + L.hole.s / 2), p.r * .55); }
      el.style.transition = "none"; pos(toScreen(from)); el.style.opacity = 1;
      await wait(250);
      if (h.g === "tap") { for (let i = 0; i < 2; i++) { pos(toScreen(from), .8); await wait(180); pos(toScreen(from), 1); await wait(260); } }
      else { const a = toScreen(from), b = toScreen(to); await tween(1100, e => pos({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }), e => e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2); }
      await wait(300); el.style.opacity = 0; await wait(350);
    }
  })();
}

/* ---------------- toucher et glisser ---------------- */
const ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -Y0);
function floorAt(x, y) { const r = view.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1), cam); const p = new THREE.Vector3(); return ray.ray.intersectPlane(floor, p) ? p : null; }
function toScreen(v) { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H }; }
function hitPiece(q) {
  for (let i = L.pieces.length - 1; i >= 0; i--) {
    const p = L.pieces[i]; if (!p.drag && !p.turn) continue;
    const d = q.clone().sub(p.v), dist = Math.hypot(d.x, d.z), a = angOf(d);
    const inA = n360(a - p.a1 + 14) <= p.s + 28;
    if (dist <= p.r + .7 && (dist < 1 || inA)) return p;
  }
  return null;
}
let drag = null;
view.addEventListener("pointerdown", e => {
  if (!L || busy || L.kind !== "move") return;
  const q = floorAt(e.clientX, e.clientY); if (!q) return;
  idleT = performance.now(); hideHand();
  if (handle && handle.visible && q.distanceTo(handle.position) < 1.6) { drag = { h: 1 }; view.setPointerCapture(e.pointerId); return; }
  const p = hitPiece(q); if (!p) return;
  drag = { p, off: p.v.clone().sub(q), q0: q.clone(), t: performance.now(), moved: 0 };
  view.setPointerCapture(e.pointerId); SND.pick();
});
view.addEventListener("pointermove", e => {
  if (!drag) return;
  const q = floorAt(e.clientX, e.clientY); if (!q) return;
  idleT = performance.now();
  if (drag.h) { tilt(q); return; }
  drag.moved = Math.max(drag.moved, q.distanceTo(drag.q0));
  if (drag.moved < .3) return;
  const p = drag.p; let v = q.clone().add(drag.off);
  if (p.slide) { const C = L.F.C[0], k = v.clone().sub(C).dot(L.F.u); v = C.clone().addScaledVector(L.F.u, Math.max(-1.5, Math.min(L.F.C[1].distanceTo(C) + 1.5, k))); }
  v.x = Math.max(-9, Math.min(9, v.x)); v.z = Math.max(-9, Math.min(9, v.z));
  p.v.copy(v); setPose(p);
});
view.addEventListener("pointerup", () => {
  if (!drag) return; const d = drag; drag = null;
  if (d.h) { afterTilt(); return; }
  const p = d.p;
  if (d.moved < .3) { // un toucher
    if (p.turn) turnPiece(p).then(check);
    else { wiggle(p); setTimeout(() => showHint(), 300); }
    return;
  }
  // lâchée près d'un croisement : sa pointe s'y pose
  let best = null, bd = 2;
  for (const c of L.F.C) { const dd = p.v.distanceTo(c); if (dd < bd) { bd = dd; best = c; } }
  if (best) { const a = p.v.clone(); tween(140, e => { p.v.lerpVectors(a, best, e); setPose(p); }).then(() => { SND.snap(); check(); }); }
});
async function turnPiece(p) { busy = true; SND.turn(); const a = p.a1; await tween(650, e => { p.a1 = a + 180 * e; setPose(p); }); p.a1 = n360(p.a1); busy = false; }
function wiggle(p) { const a = p.a1; tween(380, e => { p.a1 = a + Math.sin(e * Math.PI * 4) * 6 * (1 - e); setPose(p); }).then(() => { p.a1 = a; setPose(p); }); }
async function goHome(p) { const a = p.v.clone(), b = p.home; await tween(450, e => { p.v.lerpVectors(a, b, e); setPose(p); }); }

/* ---------------- la pièce est-elle exactement sur le « ? » ? ---------------- */
const onHole = p => p.v.distanceTo(L.hole.v) < .05;
const fits = p => onHole(p) && near(p.a1, L.hole.a1) && Math.abs(p.s - L.hole.s) < .5;
async function check() {
  if (!L || busy) return;
  const h = L.hole;
  if (L.code === "2a") {
    const fan = L.pieces[1];
    if (onHole(fan)) { busy = true; await proofFan(fan); return win(); }
    return;
  }
  for (const p of L.pieces) if (fits(p)) { busy = true; return win(p); }
  const p = L.pieces.find(onHole);
  if (!p) return;
  if (L.tilt && near(p.a1, L.F.rho)) { // rails pas parallèles : la pièce ne tombe pas juste
    busy = true; SND.no(); bubble("Il reste un trou."); showGap(true);
    await wait(1300);
    // pourquoi : prolongés, ces 2 rails se croisent (des parallèles, jamais)
    const X = extLines("cross"); focusX = [-2.4, 2.4].flatMap(e => [X.clone().add(V(e, 0)).setY(Y0), X.clone().add(V(0, e)).setY(Y0)]); bubble("Ces 2 rails se croisent, là-bas."); await camFit(700); await wait(1700);
    focusX = []; await camFit(600);
    handle.visible = true; bubble("Redresse le rail."); L.hint = { g: "handle" }; busy = false; showHint();
    return;
  }
  if (Math.abs(p.s - h.s) > .5) { SND.no(); bubble("Pas la même ouverture."); busy = true; await wait(700); await goHome(p); busy = false; return; }
  if (p.turn && !near(p.a1, h.a1)) { bubble("Touche-la pour la tourner."); return; }
}

/* ---------------- 4-2 : redresser le rail ---------------- */
function placeHandle() { const ln = L.F.lines[1]; handle.position.copy(L.F.C[1].clone().addScaledVector(dir(ln.a), 5.5)); handle.position.y = Y0 + .5; }
function tilt(q) {
  const C = L.F.C[1]; let a = angOf(q.clone().sub(C)); if (a > 90 && a < 270) a -= 180; if (a >= 270) a -= 360;
  a = Math.max(-35, Math.min(35, a)); if (Math.abs(a - L.F.rho) < 3) a = L.F.rho; // aimant : parallèle
  L.F.lines[1].a = a; L.hole.a1 = n360(a); L.hole.s = L.F.t - a; L.gate.rest = a; gatePivot.rotation.y = a * D;
  drawLines(); holeMesh(L.hole); placeHandle(); showGap(false); extLines(null);
}
async function afterTilt() {
  if (!near(L.F.lines[1].a, L.F.rho, .01)) return;
  handle.visible = false; L.tilt = 0; L.hint = null; SND.snap(); busy = true;
  // juste, étape par étape : prolongés, ils ne se croisent jamais ; le même écart partout
  focusX = extLines("par"); bubble("Ils ne se croisent jamais."); await camFit(700); await wait(1500);
  extG.children.forEach(m => { if (m.userData.gap) m.visible = true; }); SND.snap(); bubble("Même écart partout : parallèles !"); await wait(1700);
  extLines(null); focusX = []; await camFit(600); busy = false;
  const p = L.pieces[0]; if (fits(p)) { busy = true; win(p); } else { L.hint = { g: "drag", p: 0 }; bubble("Fais glisser la pièce."); }
}
// les rails prolongés en pointillés : « cross » = jusqu'à leur croisement (croix rouge) ; « par » = très loin, + l'écart
let extG = null, focusX = [];
function dashes(A, B, col, w = .24) { const u = B.clone().sub(A), n = u.length(); u.normalize(); const g = new THREE.Group(); for (let d = 0; d < n - .2; d += 1.2) g.add(bar(A.clone().addScaledVector(u, d), A.clone().addScaledVector(u, Math.min(n, d + .7)), w, basic(col), Y0 + .013)); return g; }
function extLines(mode) {
  if (extG) { lv.remove(extG); extG = null; }
  if (!mode) return null;
  extG = new THREE.Group(); lv.add(extG);
  const [l0, l1] = L.F.lines, u0 = dir(l0.a), u1 = dir(l1.a);
  if (mode === "cross") {
    const d = l1.p.clone().sub(l0.p), den = u0.x * u1.z - u0.z * u1.x, s = (d.x * u1.z - d.z * u1.x) / den, X = l0.p.clone().addScaledVector(u0, s);
    for (const ln of [l0, l1]) { const [A, B] = clipLine(ln.p, ln.a), E = A.distanceTo(X) < B.distanceTo(X) ? A : B; extG.add(dashes(E, X, COL.w)); }
    for (const a of [45, 135]) extG.add(bar(X.clone().addScaledVector(dir(a), -1.6), X.clone().addScaledVector(dir(a), 1.6), .5, basic(COL.r), Y0 + .02));
    return X;
  }
  const far = [];
  for (const ln of [l0, l1]) { const [A, B] = clipLine(ln.p, ln.a); for (const [E, o] of [[A, B], [B, A]]) { const v = E.clone().sub(o).normalize(), F = E.clone().addScaledVector(v, 22); extG.add(dashes(E, F, COL.w)); far.push(E.clone().addScaledVector(v, 5)); } }
  // le même écart à 3 endroits (des traits jaunes de même longueur, de rail à rail)
  const O = l0.p.clone().addScaledVector(u0, -l0.p.clone().setY(0).dot(u0)); // le point du rail le plus près du centre
  for (const k of [-12.5, 0, 12.5]) {
    const P = O.clone().addScaledVector(u0, k), q = P.clone().sub(l1.p), Q = l1.p.clone().addScaledVector(u1, q.dot(u1));
    const m = bar(P, Q, .42, basic(0xffd23f), Y0 + .03); m.userData.gap = 1; m.visible = false; extG.add(m);
  }
  return far;
}
function showGap(on) {
  if (gapMesh) { lv.remove(gapMesh); gapMesh = null; }
  if (!on || !L.tilt) return;
  const a = Math.min(L.hole.a1 > 180 ? L.hole.a1 - 360 : L.hole.a1, L.F.rho), b = Math.max(L.hole.a1 > 180 ? L.hole.a1 - 360 : L.hole.a1, L.F.rho);
  gapMesh = wedge({ v: L.F.C[1], a1: a, s: b - a, r: 3.3, col: COL.r, op: .8, lift: .04 }); lv.add(gapMesh);
}

/* ---------------- les preuves : la pièce montre pourquoi ---------------- */
function chip(html) { const d = document.createElement("div"); d.className = "chip"; d.innerHTML = html; $("#chips").appendChild(d); return d; }
async function proofFan(fan, o = {}) { // le demi-tour posé sur le croisement : ce qui reste = 180 − la pièce
  const K = L.pieces[0], h = L.hole;
  chip(`Ligne droite : <span class="b">180°</span>`);
  await wait(700);
  fan.mesh.visible = false;
  const rest = { v: h.v.clone(), a1: h.a1, s: h.s, r: fan.r, col: "p", val: null }; pieceMesh(rest); rest.mesh.position.y += .006;
  const k2 = { v: K.v.clone(), a1: K.a1, s: K.s, r: fan.r + .25, col: "o" }; pieceMesh(k2);
  await tween(600, e => { k2.mesh.position.y = Y0 + .03 + e * 1.4; k2.mesh.traverse(m => { if (m.material) { m.material.opacity = (1 - e) * .7; m.material.transparent = true; } }); });
  lv.remove(k2.mesh);
  // la barre : 180 = la pièce + le « ? » ; puis on avance de la pièce jusqu'à 180
  const B = barModel(K.s, h.s); await camFit(); await B.fill();
  if (o.short) { chip(`<span class="b">180</span> − <span class="o">${K.s}</span> = <span class="p">?</span>`); await camFit(); return; }
  await B.count();
  chip(`<span class="b">180</span> − <span class="o">${K.s}</span> = <span class="p">${h.s}</span>`); SND.fit(); await camFit();
  await wait(900);
}
// le modèle en barre (Singapour) : une barre de 180, la pièce orange, le reste rose = « ? » ; « on avance » 118 → 120 → 180
function barModel(k, q) {
  const el = document.createElement("div"); el.className = "barm";
  el.innerHTML = `<div class="t180"><b>180</b></div><div class="bar"><i class="o" style="flex:${k}">${k}</i><i class="p" style="flex:${q}"><span class="q">?</span></i></div><div class="run"></div>`;
  $("#chips").appendChild(el);
  const P = el.querySelector(".p"), run = el.querySelector(".run");
  return {
    async fill() { el.querySelector(".bar").classList.add("on"); SND.snap(); await wait(900); },
    async count() {
      const hops = [], n10 = Math.ceil(k / 10) * 10; let a = k;
      if (n10 > k) { hops.push([a, n10]); a = n10; } hops.push([a, 180]);
      P.innerHTML = ""; P.classList.add("split"); run.textContent = k;
      for (const [x, y] of hops) {
        const j = document.createElement("i"); j.className = "j"; j.style.flex = y - x; j.innerHTML = `<em>+${y - x}</em>`; P.appendChild(j);
        SND.pick(); await tween(500, () => { }); run.textContent += ` → ${y}`; SND.snap(); await wait(450);
      }
      P.insertAdjacentHTML("beforeend", `<span class="q in">${hops.map(([x, y]) => y - x).join(" + ")}${hops.length > 1 ? " = " + q : ""}</span>`);
      await wait(900);
    }
  };
}
async function proof(o = {}) { // rejoue la preuve sur une copie de la pièce (o.short : on ne montre pas le résultat)
  const steps = L.proof, K = L.pieces[steps[0].p] || L.pieces[0];
  document.body.classList.add("proof"); // la calculette s'efface : toute la place pour la figure et les étiquettes
  if (K.lab) K.lab.on = false; // une seule étiquette : celle de la copie qui bouge
  const c = { v: K.v.clone(), a1: K.a1, s: K.s, r: K.r, col: "o", val: K.val }; pieceMesh(c); c.mesh.position.y += .02; // posée juste au-dessus du « ? », jamais plus haut (sinon la caméra penchée la montre décalée)
  await camFit(300);
  for (const st of steps) {
    if (st.k === "fly") { const a = c.v.clone(); chip(`Même ouverture`); await tween(900, e => { c.v.lerpVectors(a, L.hole.v, e); setPose(c); }); }
    if (st.k === "slide") { const a = c.v.clone(), b = L.F.C[st.to]; chip(`Glisse : même place`); await camFit(250); await tween(1200, e => { c.v.lerpVectors(a, b, e); setPose(c); }); }
    if (st.k === "turn") { const a = c.a1; chip(`Demi-tour : face à face`); await camFit(250); SND.turn(); await tween(900, e => { c.a1 = a + 180 * e; setPose(c); }); c.a1 = n360(c.a1); }
    if (st.k === "fan") {
      const h = L.hole, a1 = near(n360(c.a1 + c.s), h.a1) ? c.a1 : h.a1;
      const fan = { v: h.v.clone(), a1, s: 180, r: c.r + .3, col: "b" }; pieceMesh(fan);
      await tween(700, e => { fan.mesh.scale.setScalar(.2 + .8 * e); });
      const save = L.pieces[0]; L.pieces[0] = c; await proofFan(fan, o); L.pieces[0] = save;
    }
    await wait(400);
  }
  // la copie garde son nombre seulement si elle est arrivée sur le « ? » (même mesure) ; sinon 2 fois le même nombre au même endroit
  if (c.lab && (!o.short || steps[steps.length - 1].k === "fan")) c.lab.on = false;
  if (K.lab) K.lab.on = true;
  document.body.classList.remove("proof");
  return c;
}

/* ---------------- l'aide qui s'adapte (et s'en va) : 0 seul, 1 la raison d'abord, 2 le jeu fait le geste ---------------- */
function panelMode(m) { const pn = $("#panel"); pn.classList.remove("m-judge", "m-why", "m-watch"); if (m) pn.classList.add("m-" + m); }
const canType = () => L && (L.kind === "guess" || (L.kind === "bolt" && L.typing)) && !/m-/.test($("#panel").className) && !$("#res").classList.contains("on");
function typedStart() { // un tir à taper : renvoie vrai s'il faut d'abord montrer le geste
  L.typing = true; L.helpUsed = Math.min(2, ST.help | 0);
  if (L.helpUsed >= 2) { bubble("Regarde le geste."); return true; }
  if (L.helpUsed === 1) { panelMode("why"); bubble("Même mesure, ou 180 − ?"); return false; }
  bubble(L.kind === "bolt" ? "Aide Bolt : le « ? » fait ?" : L.bub); return false;
}
async function demo() { // exemple travaillé : le jeu fait le geste sur cette figure, l'élève tape ensuite
  busy = true; panelMode(null); bubble("Regarde le geste.");
  const me = L; await wait(500); if (L !== me) return; await proof({ short: true });
  if (L !== me) return; afterReason(); await camFit();
}
function afterReason() {
  [...$("#chips").children].slice(0, -1).forEach(e => e.remove()); // on garde la dernière étiquette : la place va à la figure
  setExpr(KIND[L.case] === "supp" ? "180−" : ""); bubble("Tape le nombre orange."); busy = false; t0 = performance.now() - 2000;
}
$("#why").addEventListener("click", async e => {
  const b = e.target.closest("[data-why]"); if (!b || busy || !L || !L.typing) return;
  if (b.dataset.why === KIND[L.case]) { // la bonne raison : elle s'écrit, la calculette commence le calcul
    SND.snap(); panelMode(null); chip(KIND[L.case] === "copy" ? `Même mesure` : `Ligne droite : <span class="b">180</span> − …`); afterReason(); await camFit();
  } else { SND.no(); L.helpUsed = 2; await demo(); } // pas la bonne : le jeu montre le geste (sans le dire « faux »)
});

/* ---------------- Bolt, le robot régleur : il se trompe, l'élève le corrige ---------------- */
async function typeBolt() { // Bolt tape son calcul, touche par touche (s'arrête si on a changé de niveau)
  const me = L, e = L.bolt.e; busy = true; await wait(600);
  for (let i = 1; i <= e.length; i++) { if (L !== me) return; setExpr(e.slice(0, i)); snd(700 + i * 40, .04, "square", .03); await wait(160); }
  if (L === me) busy = false;
}
$("#judge").addEventListener("click", async e => {
  const b = e.target.closest("[data-j]"); if (!b || busy || !L || !L.bolt || L.typing) return;
  const said = b.dataset.j === "y", B = L.bolt, good = said === !B.wrong;
  busy = true; panelMode("watch"); bubble("Bolt tire !", true);
  const me = L; await shoot(B.v); if (L !== me) return;
  if (!B.wrong) { // Bolt avait raison
    bubble(good ? "Bien vu : Bolt avait raison !" : "Bolt avait raison, regarde.", true); await wait(900); if (L !== me) return;
    return boltRight(good);
  }
  bubble(good ? "Bien vu ! Aide-le." : "Ricochet ! Aide Bolt.", true); await wait(1300); if (L !== me) return;
  const code = L.code, seed = L.seed; forceCase = L.case; setLevel(code, seed, { fix: true }); forceCase = null;
});
function boltRight(good) {
  ST.li++; const done = ST.li >= CH[ST.ch].levels.length; save(); dotsUI();
  $("#resbox").innerHTML = `<h1>${good ? "BIEN VU !" : "BOLT A RAISON"}</h1><p class="next"><span class="bi">${BOLT_SVG}</span> ${good ? "Tu as bien jugé." : "Ce tir était juste."}</p><div class="btns"><button class="${good ? "go2" : "go glow"}" id="again">▶ Voir pourquoi</button><button class="${good ? "go glow" : "go2"}" id="next">Suivant</button></div>`;
  $("#res").classList.add("on");
  $("#again").onclick = () => replay(true, null, done);
  $("#next").onclick = () => { $("#res").classList.remove("on"); done ? chapterEnd() : nextLevel(); };
}

/* ---------------- le tir ---------------- */
async function shoot(v) { // la porte tourne de v (tapé ou trouvé), puis le ballon part
  await zoomOut();
  return new Promise(res => { sim = { v, ok: Math.abs(v - L.ans) < .01, vel: L.F.u.clone().multiplyScalar(10.5), hit: false, done: false, tg: 0, res }; });
}
function step(dt) {
  if (!sim) return;
  if (sim.tg < 1) { sim.tg = Math.min(1, sim.tg + dt * 1.6 / SPEED()); const e = 1 - Math.pow(1 - sim.tg, 3); gatePivot.rotation.y = (L.gate.rest + L.gate.sign * sim.v * e) * D; if (sim.tg >= 1 && sim.ok) { gate.material.color.set(0x3be37a); gate.material.emissive.set(0x1f9e52); } return; }
  const H = dt / SPEED(), n = Math.max(1, Math.ceil(sim.vel.length() * H / .2));
  for (let i = 0; i < n && sim; i++) sub(H / n);
}
function sub(h) {
  const b = ball.position, r = .42;
  b.x += sim.vel.x * h; b.z += sim.vel.z * h;
  if (!sim.ok && !sim.hit && Math.hypot(b.x - L.gate.v.x, b.z - L.gate.v.z) < r + .3) {
    sim.hit = true; const f = dir(L.gate.rest + L.gate.sign * sim.v), v = sim.vel, out = f.clone().multiplyScalar(2 * v.dot(f)).sub(v);
    let a = Math.atan2(-out.z, out.x) - Math.atan2(-v.z, v.x); a = Math.atan2(Math.sin(a), Math.cos(a));
    if (Math.abs(a) < 35 * D) out.copy(v).applyAxisAngle(new THREE.Vector3(0, 1, 0), (sim.v > L.ans ? 1 : -1) * 35 * D);
    sim.vel.copy(out.multiplyScalar(.8)); spark(b, 0x43e0ff); shake = .35; SND.no();
  }
  const lim = ARENA - r;
  if (Math.abs(b.x) > lim) { b.x = Math.sign(b.x) * lim; sim.vel.x *= -.75; }
  if (Math.abs(b.z) > lim) { b.z = Math.sign(b.z) * lim; sim.vel.z *= -.75; }
  if (sim.hit) sim.vel.multiplyScalar(Math.pow(.55, h));
  ball.rotation.x += sim.vel.z * h / r; ball.rotation.z -= sim.vel.x * h / r;
  if (sim.done) { sim.vel.multiplyScalar(.9); return; }
  if (sim.ok && Math.hypot(b.x - L.F.T.x, b.z - L.F.T.z) < 1.1) { sim.done = true; shatter(); const s = sim; setTimeout(() => { if (sim === s) sim = null; s.res(true); }, 1300 * SPEED()); }
  else if (sim.hit && sim.vel.length() < .35) { sim.done = true; const s = sim; setTimeout(() => { if (sim === s) sim = null; s.res(false); }, 400 * SPEED()); }
}
function spark(p, color) { for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .12), basic(color)); m.position.copy(p); scene.add(m); pieces3.push({ o: m, v: new THREE.Vector3((Math.random() - .5) * 8, 3 + Math.random() * 5, (Math.random() - .5) * 8), life: .7, spin: 8 }); } }
function shatter() {
  const tp = target.position.clone(); target.visible = false; shake = .5; SND.boom();
  ["A", "B", "C", "D", "E", "F"].forEach((n, i) => { const o = M("target_pieces_" + n); o.position.set(tp.x, Y0 + 1.5, tp.z); scene.add(o); const a = i / 6 * Math.PI * 2; pieces3.push({ o, v: new THREE.Vector3(Math.cos(a) * 4 + L.F.u.x * 5, 5 + Math.random() * 3, Math.sin(a) * 4 + L.F.u.z * 5), life: 6, spin: 6, floor: true }); });
  const cols = [0xffd23f, 0x43e0ff, 0xff4f9a, 0x3be37a, 0xffffff];
  for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.16, .04, .1), basic(cols[i % 5])); m.position.set(tp.x, Y0 + 2, tp.z); scene.add(m); pieces3.push({ o: m, v: new THREE.Vector3((Math.random() - .5) * 10, 6 + Math.random() * 7, (Math.random() - .5) * 10), life: 3, spin: 10, drag: 1 }); }
  coins.forEach((c, i) => pieces3.push({ o: c, v: new THREE.Vector3((i - 1) * 2.5, 7, 1.5), life: 5, spin: 9, floor: true }));
  const fl = $("#flash"); fl.style.transition = "none"; fl.style.opacity = .5; requestAnimationFrame(() => { fl.style.transition = "opacity .6s"; fl.style.opacity = 0; });
}
function updPieces(dt) {
  for (const p of pieces3) {
    p.v.y -= 18 * dt; if (p.drag) p.v.multiplyScalar(Math.pow(.25, dt));
    p.o.position.addScaledVector(p.v, dt); p.o.rotation.x += p.spin * dt; p.o.rotation.z += p.spin * .7 * dt;
    if (p.floor && p.o.position.y < Y0 + .15) { p.o.position.y = Y0 + .15; p.v.y *= -.35; p.v.x *= .7; p.v.z *= .7; }
    p.life -= dt; if (p.life < 0 && p.o.parent) p.o.parent.remove(p.o);
  }
  pieces3 = pieces3.filter(p => p.life >= 0);
}

/* ---------------- gagner, rater, revoir ---------------- */
async function win(p) {
  busy = true; hideHand(); bubble(""); SND.fit();
  if (p) { p.mesh.traverse(m => { if (m.material && m.material.color) m.material.color.set(COL.g); }); }
  L.hole.lab.el.textContent = L.ans + "°"; L.hole.lab.el.className = "lb ag g";
  await wait(500);
  await shoot(L.ans);
  result(true);
}
function result(ok, typed) {
  const first = L.word && !ST.words.includes(L.word) && ok;
  if (first) ST.words.push(L.word);
  const c = CH[ST.ch], typedShot = typed != null, help = typedShot ? (L.helpUsed | 0) : 0, isSeries = L.kind === "guess" && L.code !== "2g";
  let done = false;
  if (isSeries) {
    // la série en cours : les sortes réussies SANS aide (un raté la remet à zéro ; une réussite aidée ne compte pas)
    if (!ok) ST.hist = []; else if (!help) ST.hist = [...ST.hist, KIND[L.case]];
    ST.series = Math.min(ST.hist.length, SERIES);
    if (ST.hist.length >= SERIES && new Set(ST.hist).size === 2) done = true;
  } else if (ok && (L.kind !== "guess" || !help)) { ST.li++; if (ST.li >= c.levels.length) done = true; }
  // l'aide suit l'élève : réussi = un cran de moins, raté = un cran de plus
  if (typedShot) ST.help = ok ? Math.max(0, help - 1) : Math.min(2, help + 1);
  ST.g++; save(); dotsUI(); $("#carnetN").textContent = ST.words.length;
  const W = first ? WORDS[L.word] : null;
  const word = W ? `<div class="word"><small>NOUVEAU MOT</small><b>${W[0]}</b><div class="l">${W[1]}<button class="say" id="wsay" aria-label="Écouter">${SAY_SVG}</button></div></div>` : "";
  const sd = isSeries ? `<div class="sdots">${Array.from({ length: SERIES }, (_, i) => `<i class="${i < ST.series ? "f" : ""}"></i>`).join("")}</div>` : "";
  const nxt = !typedShot || done ? "" : ok ? (help ? `<p class="next">Avec un coup de pouce. Prochain tir : ${ST.help ? "moins d'aide" : "tout seul"}.</p>` : "")
    : `<p class="next">Prochain tir : un coup de pouce.</p>`;
  const bolt = L.kind === "bolt" && ok ? `<p class="next"><span class="bi">${BOLT_SVG}</span> Bolt a compris grâce à toi.</p>` : "";
  const head = ok ? `<h1>${help ? "RÉUSSI !" : "PARFAIT !"}</h1>` : `<h1 class="miss">RICOCHET</h1><div class="cmp"><span>Toi : ${typed}°</span><span>Le <b class="p">?</b> : ${L.ans}°</span></div>`;
  const btns = ok ? `<button class="go2" id="again">▶ Revoir</button><button class="go glow" id="next">Suivant</button>`
    : `<button class="go glow" id="again">▶ Voir pourquoi</button><button class="go2" id="next">Suivant</button>`;
  $("#resbox").innerHTML = head + sd + bolt + nxt + word + `<div class="btns">${btns}</div>`;
  if (W) $("#wsay").onclick = () => speak(W[0] + ". " + W[1]);
  $("#res").classList.add("on");
  $("#again").onclick = () => replay(ok, typed, done);
  $("#next").onclick = () => { $("#res").classList.remove("on"); done ? chapterEnd() : nextLevel(); };
}
async function replay(ok, typed, done) {
  $("#res").classList.remove("on");
  const code = L.code, seed = L.seed, cs = L.case, tl = L.tilt;
  forceCase = cs; setLevel(code, seed, { replay: true }); forceCase = null; // la même figure
  if (tl) { L.F.lines[1].a = L.F.rho; L.hole.a1 = n360(L.F.rho); L.hole.s = L.F.t - L.F.rho; drawLines(); holeMesh(L.hole); L.tilt = 0; }
  busy = true; bubble(""); hideHand();
  await wait(400); await proof();
  L.hole.lab.el.textContent = L.ans + "°"; L.hole.lab.el.className = "lb ag g";
  await shoot(L.ans);
  // la carte revient, « Suivant » brille
  $("#res").classList.add("on"); const n = $("#next"); n.className = "go glow"; const a = $("#again"); a.className = "go2"; a.textContent = "▶ Revoir";
}
function nextLevel() { const c = CH[ST.ch]; const code = c.levels[Math.min(ST.li, c.levels.length - 1)]; setLevel(code, ST.g); }
function chapterEnd() {
  const c = CH[ST.ch], nx = CH[ST.ch + 1];
  $("#resbox").innerHTML = `<h1>CHAPITRE ${ST.ch + 1} FINI</h1><div class="word"><small>NOUVEAU POUVOIR</small><b>${c.power}</b></div>` +
    (ST.ch ? `<p class="next"><span class="bi">${BOLT_SVG}</span> Bolt l'a appris avec toi.</p>` : "") +
    (nx ? `<p class="next">Ensuite : <span class="lock">${nx.name}</span></p><div class="btns"><button class="go glow" id="next">Chapitre suivant</button></div>`
      : `<p class="next">Fin de l'essai. Bientôt : l'atelier, où tu crées tes tirs.</p><div class="btns"><button class="go" id="next">Écran titre</button></div>`);
  $("#res").classList.add("on");
  $("#next").onclick = () => { $("#res").classList.remove("on"); if (nx) { ST.ch++; ST.li = 0; ST.series = 0; ST.hist = []; ST.help = 1; save(); nextLevel(); } else { ST.ch = 0; ST.li = 0; save(); $("#intro").classList.remove("off"); } };
}

/* ---------------- devine d'abord : la calculette ---------------- */
let expr = "";
const KEYS = ["1", "2", "3", "4", "5", "−", "6", "7", "8", "9", "0", "+", "(", ")", "⌫"];
$("#keys").innerHTML = KEYS.map(k => `<button class="k${/[−+()⌫]/.test(k) ? " op" : ""}" data-k="${k}">${k}</button>`).join("") + `<button class="fire" id="fire">TIRER</button>`;
$("#keys").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) addKey(b.dataset.k); });
addEventListener("keydown", e => {
  if (!canType()) return;
  if (/^[0-9()+]$/.test(e.key)) addKey(e.key); else if (e.key === "-") addKey("−"); else if (e.key === "Backspace") addKey("⌫"); else if (e.key === "Enter") fire();
});
function addKey(k) { if (busy || !canType()) return; idleT = performance.now(); if (k === "⌫") expr = expr.slice(0, -1); else if (expr.length < 16) expr += k; setExpr(expr); }
function calc(s) {
  const t = s.replace(/\s/g, "").replace(/−/g, "-"); let i = 0;
  const num = () => { const m = /^\d+/.exec(t.slice(i)); if (!m) throw 0; i += m[0].length; return +m[0]; };
  const atom = () => { if (t[i] === "(") { i++; const v = sum(); if (t[i] !== ")") throw 0; i++; return v; } if (t[i] === "-") { i++; return -atom(); } return num(); };
  const sum = () => { let v = atom(); while (t[i] === "+" || t[i] === "-") { const o = t[i++]; const w = atom(); v = o === "+" ? v + w : v - w; } return v; };
  const v = sum(); if (i !== t.length) throw 0; return v;
}
function setExpr(s) { expr = s; $("#expr").textContent = s; let eq = ""; if (/[−+()]/.test(s)) { try { eq = "= " + calc(s); } catch (e) { } } $("#eq").textContent = eq; }
$("#fire").onclick = () => fire();
async function fire() {
  if (!canType() || busy) return;
  let v; try { v = calc(expr); } catch (e) { return bubble("Tape un nombre."); }
  if (!(v > 0 && v < 180)) return bubble("Entre 1 et 179.");
  if (performance.now() - t0 < 2000 && !window.__fast) return bubble("Regarde bien la figure.");
  busy = true; bubble(""); ST.g++; save(); // recharger ne redonne pas ce tir
  const ok = await shoot(v);
  result(ok, v);
}

/* ---------------- carnet ---------------- */
$("#carnetB").onclick = () => {
  $("#cw").innerHTML = ST.words.length ? ST.words.map(k => `<div><p><b>${WORDS[k][0]}</b><span>${WORDS[k][1]}</span></p><button class="say" data-w="${k}" aria-label="Écouter">${SAY_SVG}</button></div>`).join("") : `<div class="empty">Joue : les mots arrivent ici.</div>`;
  $("#carnet").classList.add("on");
};
$("#cw").addEventListener("click", e => { const b = e.target.closest("[data-w]"); if (b) speak(WORDS[b.dataset.w].join(". ")); });
$("#carnetX").onclick = () => $("#carnet").classList.remove("on");

/* ---------------- caméra (vue presque du dessus : les angles se voient vrais) ---------------- */
let W = 1, H = 1;
const EL = 72 * D;
// la caméra cadre ce qui compte (croisements, pièces, « ? », départ, cible) dans la place libre de l'écran
let focus = [];
function focusOn(wide) { // de près : ce qu'on touche ; large (au tir) : la rampe et la cible aussi
  const pts = [...L.F.C];
  if (wide) { pts.push(L.F.T, L.F.T.clone().add(new THREE.Vector3(0, 0, -2.2))); for (let a = 0; a < 360; a += 45) pts.push(L.F.S.clone().addScaledVector(dir(a), 1.5)); }
  for (const p of [...L.pieces, L.hole]) { pts.push(p.v); for (let a = 0; a <= p.s; a += Math.max(10, p.s / 6)) pts.push(p.v.clone().addScaledVector(dir(p.a1 + a), p.r + .5)); }
  if (handle) pts.push(L.F.C[1].clone().addScaledVector(dir(L.F.rho), 6.3));
  pts.push(...focusX);
  focus = pts.map(p => V(p.x, p.z));
}
function setCam(c, d) { cam.position.set(c.x, Y0 + d * Math.sin(EL), c.z + d * Math.cos(EL)); cam.lookAt(c.x, Y0, c.z); cam.updateMatrixWorld(); }
function fit(only) { // only : calcule la place de la caméra sans la poser
  const guess = document.body.classList.contains("guess"), pn = $("#panel").getBoundingClientRect(), land = innerWidth > innerHeight && innerWidth >= 700;
  W = guess && land ? innerWidth - pn.width : innerWidth; H = guess && !land ? innerHeight - pn.height : innerHeight;
  view.style.width = W + "px"; view.style.height = H + "px";
  R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  const pts = focus.length ? focus : [V(-10, -10), V(10, 10)];
  // ce qui est posé sur l'écran : la bulle en haut ; les étiquettes de preuve en haut (debout) ou à gauche (couché)
  const ch = $("#chips").getBoundingClientRect(), hasCh = $("#chips").children.length > 0, side = hasCh && innerWidth > innerHeight;
  const top = Math.max(120, $("#bub").getBoundingClientRect().bottom + 10, hasCh && !side ? ch.bottom + 10 : 0), m = 14, lft = side ? ch.right + 10 : m, box = () => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { const s = toScreen(p); x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y); } return { x0, x1, y0, y1 }; };
  const c = V(0, 0); for (const p of pts) c.add(p); c.divideScalar(pts.length); c.y = Y0;
  let lo = 4, hi = 160, d = 40;
  for (let k = 0; k < 4; k++) { // la bonne distance, puis on recentre (4 fois suffit)
    lo = 4; hi = 160;
    for (let i = 0; i < 26; i++) { d = (lo + hi) / 2; setCam(c, d); const b = box(); if (b.x1 - b.x0 < W - lft - m && b.y1 - b.y0 < H - top - m) hi = d; else lo = d; }
    d = hi; setCam(c, d); const b = box();
    const wpx = (b.x1 - b.x0) || 1, dx = (b.x0 + b.x1) / 2 - (lft + W - m) / 2, dy = (b.y0 + b.y1) / 2 - (top + H - m) / 2;
    const k2 = d * 2 * Math.tan(cam.fov * D / 2) / H; // monde par pixel (à peu près)
    c.x += dx * k2; c.z += dy * k2 / Math.sin(EL); void wpx;
  }
  if (only) { const r = { c, d }; setCam(only.c, only.d); return r; }
  setCam(c, d); camNow = { c, d };
}
let camNow = null;
async function zoomOut() { // au tir, la caméra recule doucement pour montrer la rampe et la cible
  if (!camNow) return; const a = camNow; focusOn(true); const b = fit(a); focusOn();
  await tween(500, e => { const c = a.c.clone().lerp(b.c, e); setCam(c, a.d + (b.d - a.d) * e); });
  camNow = b;
}
// la caméra glisse vers sa nouvelle place (quand des étiquettes arrivent, ou au tir)
async function camFit(ms = 450) {
  if (!camNow) return; focusOn(); const a = camNow, b = fit(a);
  await tween(ms, e => setCam(a.c.clone().lerp(b.c, e), a.d + (b.d - a.d) * e)); camNow = b;
}
addEventListener("resize", () => fit());
let last = performance.now(), clockT = 0, camBase = new THREE.Vector3();
function loop(now) {
  const dt = Math.min(.033, (now - last) / 1000); last = now; clockT += dt;
  runTweens(now); step(dt); updPieces(dt);
  coins.forEach((c, i) => { if (c.parent === lv) c.rotation.y = clockT * 2 + i; });
  if (handle && handle.visible) handle.scale.setScalar(1 + Math.sin(clockT * 6) * .12);
  // la pièce à prendre pulse ; 4 s sans rien faire : la main revient
  if (L && !busy && !sim && L.hint && L.hint.g !== "handle") { const p = L.pieces[L.hint.p]; if (p && p.mesh) p.mesh.position.y = Y0 + .014 + (Math.sin(clockT * 5) + 1) * .03; }
  if (L && !busy && !sim && L.kind === "move" && now - idleT > 4000 * SPEED() && !$("#res").classList.contains("on") && $("#intro").classList.contains("off")) { idleT = now; showHint(); }
  camBase.copy(cam.position);
  if (shake > 0) { cam.position.x += (Math.random() - .5) * shake; cam.position.y += (Math.random() - .5) * shake; shake = Math.max(0, shake - dt * 1.5); }
  R.render(scene, cam); cam.position.copy(camBase);
  placeLabels();
  requestAnimationFrame(loop);
}

/* ---------------- départ ---------------- */
$("#adult").innerHTML = "Chapitre : " + CH.map((c, i) => `<button data-ch="${i}" aria-label="Chapitre ${i + 1}">${i + 1}</button>`).join("");
$("#adult").addEventListener("click", e => { const b = e.target.closest("[data-ch]"); if (!b) return; ST.ch = +b.dataset.ch; ST.li = 0; ST.series = 0; ST.hist = []; ST.help = 1; save(); go(); });
function go() { $("#intro").classList.add("off"); snd(0, .01); nextLevel(); }
$("#play").onclick = go;
if (ST.ch || ST.li || ST.words.length) $("#play").textContent = "CONTINUER";
$("#carnetN").textContent = ST.words.length;
Promise.all(Object.keys(MODELS).map(n => new Promise((ok, ko) => loader.parse(MODELS[n], "", g => { proto[n] = g.scene; ok(); }, ko)))).then(() => {
  buildArena(); fit(); requestAnimationFrame(loop);
  document.body.dataset.ready = "1";
});
// pour les tests
window.__a = {
  get L() { return L; }, get ST() { return ST; }, get busy() { return busy; }, get sim() { return sim; }, mkLevel, calc, setExpr, fire, toScreen, pieceCenter, labels: () => labels,
  start(ch, li, seed = 1, help = 0) { ST.ch = ch; ST.li = li; ST.series = 0; ST.hist = []; ST.help = help; $("#intro").classList.add("off"); setLevel(CH[ch].levels[li], seed); },
  screenOf: v => toScreen(v), handlePos: () => handle && toScreen(handle.position), holeCenter: () => toScreen(L.hole.v.clone().addScaledVector(dir(L.hole.a1 + L.hole.s / 2), 1.2)),
  async proofCheck() { // la copie de la preuve finit-elle exactement sur le « ? » ? (même sommet, même côté, posée à plat)
    busy = true; const c = await proof(); busy = false;
    return { d: c.v.distanceTo(L.hole.v), a: Math.abs(((c.a1 - L.hole.a1) % 360 + 540) % 360 - 180), s: c.s - L.hole.s, y: c.mesh.position.y - Y0, fan: L.proof[L.proof.length - 1].k === "fan" };
  },
  cam: () => ({ y: cam.position.y, H, W, top: $("#chips").getBoundingClientRect().bottom }), bubble: () => bubText, why: k => $(`[data-why="${k}"]`).click(), judge: y => $(`[data-j="${y ? "y" : "n"}"]`).click(), canType: () => canType(),
  reset() { localStorage.removeItem("angleshot-v3"); ST = load(); }
};
