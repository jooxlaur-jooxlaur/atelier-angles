/* ================= LE DÉBUT : LES PLATEAUX =================
   Un plateau = un rond où le rider s'arrête. Le joueur le fait tourner (le phare suit le doigt), puis ROULE.
   Le virage se compte depuis « tout droit » (le pointillé) : à droite = dans le sens des aiguilles d'une montre.
   Une seule chose nouvelle par moment (le robot le vérifie avec le garde-fou) :
     geste       : tourner, la trace jaune du virage (née du geste), ROULE
     choix       : une barrière = cul-de-sac
     figures     : le compteur (ramassé sur le rail) ; demi-tour = 180, tour complet = 360, quart de tour = 90 et son petit carré
     bulle       : un rider tombé dit le virage (un sens, un nombre) ; les rails se voient encore : l'œil vérifie
     brouillard1 : plus de rails visibles : seul le nombre fait passer
     brouillard2 : pareil, un autre nombre (rien de nouveau : la règle ressert)
     carre       : la bulle montre le petit carré (rien de nouveau : il faut se souvenir que c'est 90)
     coin        : la peinture d'un autre rider prend une part du coin : mon virage + sa peinture = le coin (l'œil vérifie)
     defi        : le croquis (pas à l'échelle) : ? + 25 = le coin, dans le brouillard : il faut calculer */
const R0 = 120, LEG = 560, PAS = 5, GAD = 2;
const LOOKS = [{ body: "#ff9a3c", cap: "#3ee8ff" }, { body: "#7dff9a", cap: "#ffd23f" }, { body: "#ff4fa3", cap: "#f4f1ff" }, { body: "#3ee8ff", cap: "#ff9a3c" }, { body: "#ffd23f", cap: "#6a4cff" }, { body: "#c08bff", cap: "#7dff9a" }];
const PL = [
  { id: "geste", exit: 60, cap: "TOURNE VERS LE RAIL, PUIS ROULE", hand: true },
  { id: "choix", exit: -110, dead: [40] },
  { id: "figures", tricks: true },
  { id: "bulle", exit: 40, dead: [100], hideBar: true, say: 40, rider: true, cap: "IL CONNAÎT LE CHEMIN" },
  { id: "brouillard1", exit: -70, say: -70, fog: true, rider: true, cap: "LE BROUILLARD CACHE LES RAILS" },
  { id: "brouillard2", exit: 130, say: 130, fog: true, rider: true },
  { id: "carre", exit: -90, say: "sq", fog: true, rider: true },
  { id: "coin", exit: 55, coin: 35, rider: true, cap: "TOURNE JUSQU'À LA PEINTURE" },
  { id: "defi", exit: -65, coin: 25, fog: true, sketch: true, rider: true, cap: "TROUVE TON VIRAGE" },
];
const TRICK = { demi: ["FAIS DEMI-TOUR", "DEMI-TOUR : 180", "tour"], tour: ["FAIS UN TOUR COMPLET", "TOUR COMPLET : 360", "quart"], quart: ["FAIS UN QUART DE TOUR", "QUART DE TOUR : 90", "exit"] };
const G = { ph: "title" }, CAM = { x: 0, y: 0, z: 1 }, R = { x: 0, y: 0, a: 0 };
let VW = { cx: 0, cy: 0, w: 1, h: 1 };
const sg = v => v < 0 ? -1 : 1, same = (a, b) => ((a - b) % 360 + 360) % 360 === 0;
const at = () => G.ph === "play" && G.mode !== "ride" && G.k >= 0 && G.k < PL.length ? PL[G.k] : null;
const cen = k => G.path[k + 1];
const S2 = p => [VW.cx + (p[0] - CAM.x) * CAM.z, VW.cy + (p[1] - CAM.y) * CAM.z];
const pol = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const seen = pl => !pl.fog || (pl.coin && G.lift);   // la peinture et le mur du coin se voient-ils ?

function ui() {
  const land = W > H * 1.2 && H < 600, m = 12, pl = at(), big = !!(pl && pl.sketch);
  if (land) { const w = 204, x = W - w - m; return { land, V: { x: 0, y: 0, w: W - w - 2 * m, h: H }, go: [x, H - m - 56, w, 56], sk: [x + (w - 104) / 2, 58, 104, 92], cap: [x + w / 2, big ? 156 : 118, w, H - m - 56 - 8], colx: x - m }; }
  const top = big ? 176 : 132;
  return { land, V: { x: 0, y: top, w: W, h: H - top - 80 }, go: [m, H - m - 56, W - 2 * m, 56], sk: [8, 62, 112, 104], cap: big ? [128 + (W - 136) / 2, 64, W - 138, 170] : [W / 2, 66, W - 24, 128], top };
}
function music() {
  if (!AC || SAVE.mute || G.ph === "title") return;
  const fog = at() && at().fog, bass = fog ? [46.25, 43.65, 41.2, 38.89] : [55, 49, 41.2, 61.74], spb = 60 / 112 / 4, fast = G.mode === "ride";
  while (nextBeat < AC.currentTime + 0.25) {
    const t = nextBeat, s = step % 16, bar = Math.floor(step / 16) % 4;
    if (s === 0 || s === 7 || s === 10) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(g); g.connect(musicG); o.start(t); o.stop(t + 0.3); }
    if (s === 4 || s === 12) SND.hiss(t, 0.16, 1500, 0.35, musicG);
    if (s % 2 === 0 || (fast && s % 2 === 1)) SND.hiss(t, 0.04, 7000, 0.12, musicG);
    if (s === 0 || s === 6 || s === 8 || s === 14) { const o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = fast ? 900 : 380; o.type = "sawtooth"; o.frequency.value = bass[bar] * (s === 14 ? 1.5 : 1); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + spb * 2.5); o.connect(f); f.connect(g); g.connect(musicG); o.start(t); o.stop(t + spb * 3); }
    nextBeat += spb; step++;
  }
}
function burst(p, cols, n = 16, sp = 170) { if (calm()) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.4 + Math.random()); G.parts.push({ x: p[0], y: p[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.5 + Math.random() * 0.4, col: cols[i % cols.length] }); } }
function how(m) { G.how = G.how || []; if (!G.how.includes(m)) G.how.push(m); }

/* ================= LE DÉROULEMENT ================= */
function reset() {
  KNOWN.clear(); INTROS.length = 0;
  Object.assign(G, { ph: "title", k: 0, mode: "ride", u: 0, s: 0, t: 0, parts: [], msg: null, wait: null, crew: [], path: [[0, LEG], [0, 0]], hd: [-Math.PI / 2], raw: 0, turn: 0, falls: 0, given: false, grad: false, lift: false, step: null, still: 0, idle: 0, go: null, shake: 0, gad: false, gapB: 0, paint: 1, fa: null, how: [], et: 0, build: 0, ever: false });
  PL.forEach(p => { p.exitNow = p.exit; p.seenBar = false; });
  R.x = 0; R.y = LEG; R.a = -Math.PI / 2; CAM.x = 0; CAM.y = LEG;
}
function start() { audioOn(); G.ph = "play"; G.mode = "ride"; G.u = 0; jlog("DÉPART", { ecran: W + "×" + H, heure: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) }); }
function posAt(s) { const n = G.path.length - 1; s = clamp(s, 0, n * LEG); const i = Math.min(n - 1, Math.floor(s / LEG)), f = s / LEG - i, A = G.path[i], B = G.path[i + 1]; return [lerp(A[0], B[0], f), lerp(A[1], B[1], f), Math.atan2(B[1] - A[1], B[0] - A[0])]; }
function arrive() {
  const pl = PL[G.k]; Object.assign(G, { mode: "turn", raw: 0, turn: 0, falls: 0, given: false, grad: false, lift: false, msg: null, still: 0, idle: 0, how: [], tries: [], first: null, fa: null, t0: performance.now(), st0: performance.now(), step: pl.tricks ? "demi" : null, build: 0 });
  SND.land(); burst(S2(cen(G.k)), [C.rail, C.wht], 10, 120); G.paint = pl.coin && !pl.fog ? 0 : 1;
  if (pl.dead && !pl.hideBar) intro("barriere", pl.id);
  if (pl.tricks) intro("compteur", pl.id + "-demi");
  if (pl.say !== undefined) intro("bulle", "bulle");
  if (pl.fog) intro("brouillard", "brouillard1");
  if (pl.coin && !pl.sketch) intro("peinture", pl.id);
  if (pl.sketch) intro("croquis", pl.id);
  jlog("plateau", { n: G.k + 1, nom: pl.id, attendu: pl.exit === undefined ? "" : pl.exit });
}
function setT() {
  const pl = at(), t = PAS * Math.round(G.raw / PAS); if (t === G.turn) return;
  if (!KNOWN.has("trace")) intro("trace", pl.id); G.ever = true;
  G.turn = t; G.still = 0; if (t % 10 === 0) SND.tick();
  if (KNOWN.has("carre") && Math.abs(t) === 90) SND.clack();
  if (pl.coin && seen(pl) && t === pl.exitNow) SND.spray();
}
function addTurn(d) {
  const pl = at(); if (!pl || G.mode !== "turn" || G.wait || G.given) return;
  G.raw += d; G.idle = 0;
  if (Math.abs(G.raw) >= 360) {
    if (G.step === "tour") { G.raw = 360 * sg(G.raw); setT(); return trick("tour"); }
    G.raw -= 360 * sg(G.raw); burst(S2(cen(G.k)), [C.yel, C.pink, C.rail], 22, 220); SND.win(); jlog("tour complet pour le plaisir", { n: G.k + 1 });
  }
  setT();
}
function trick(w) {
  const T = TRICK[w]; SND.clack(); SND.win(); burst(S2(cen(G.k)), [C.yel, C.grn, C.wht], 26, 230); G.shake = 0.25;
  jlog("figure", { quoi: T[1], secondes: secSince(G.st0), par: G.how });
  if (w === "quart") intro("carre", "figures-quart");
  G.wait = { s: T[1], col: C.grn, t: 0, then() { if (w === "tour") G.raw = G.turn = 0; G.step = T[2]; G.st0 = performance.now(); G.idle = 0; G.how = []; if (T[2] === "exit") { PL[G.k].exitNow = G.turn; G.build = 0; G.t0 = performance.now(); } } };
}
function why(pl, t, kind) {   // le pourquoi d'une chute, lié à ce que le joueur a répondu
  const n = Math.abs(t), e = pl.exitNow, m = Math.abs(e);
  if (kind === "back") return "TU VIENS DE LÀ";
  if (pl.sketch) {
    if (t !== 0 && sg(t) !== sg(e)) return "LE COIN EST DE L'AUTRE CÔTÉ";
    if (n === pl.coin) return pl.coin + ", C'EST LA PART PEINTE. TON VIRAGE, C'EST LE RESTE DU COIN.";
    if (n === 90) return "90, C'EST TOUT LE COIN. LA PEINTURE EN PREND " + pl.coin + ".";
    return n + " + " + pl.coin + " = " + (n + pl.coin) + ". LE COIN FAIT 90.";
  }
  if (pl.say !== undefined) {
    if (n === m) return n + ", OUI. MAIS DANS L'AUTRE SENS.";
    if (pl.say === "sq") return "LE PETIT CARRÉ, C'EST LE QUART DE TOUR : 90.";
    return (Math.abs(n - m) <= 5 ? "PRESQUE. " : "") + "IL A DIT " + m + ". TON COMPTEUR DISAIT " + n + ".";
  }
  return kind === "dead" ? "CUL-DE-SAC" : "PAS DE RAIL PAR LÀ";
}
function jPlate(ok, dit) { const pl = PL[G.k]; jlog(ok ? "passé" : "chute", { n: G.k + 1, nom: pl.id, attendu: pl.exitNow, reponse: G.turn, arrets_avant: G.tries.filter(v => v !== G.turn), attente_avant_1er_geste: G.first === null ? "" : G.first, par: G.how, secondes: secSince(G.t0), chutes_avant: G.falls, aide: G.given ? "réponse donnée" : G.lift ? "le brouillard levé" : G.grad ? "les nombres sur le bord" : "aucune", le_jeu_dit: dit || "" }); }
function go() {
  const pl = at(); if (!pl || G.mode !== "turn" || G.wait || (G.given && G.raw !== pl.exitNow)) return; if (pl.tricks && G.step !== "exit") return;
  const t = G.turn, e = pl.exitNow, a = G.hd[G.k] + rad(t), dead = (pl.dead || []).concat(pl.coin && seen(pl) ? [90 * sg(e)] : []);
  if (same(t, e)) { jPlate(true); if (pl.coin) { SND.win(); burst(S2(cen(G.k)), [C.yel, C.pink, C.wht], 24, 210); G.msg = null; G.wait = { eq: [Math.abs(e), pl.coin], t: 0, then: leave }; } else leave(); return; }
  G.mode = "go"; G.go = { t: 0, a, kind: dead.some(d => same(t, d)) ? "dead" : same(t, 180) ? "back" : "void" }; G.msg = null;
}
function leave() {
  const pl = PL[G.k], a = G.hd[G.k] + rad(G.turn), c = cen(G.k);
  G.path.push(pol(c, LEG, a)); G.hd.push(a);
  if (pl.rider) { G.crew.push(LOOKS[G.crew.length % LOOKS.length]); SND.card(); burst(S2(fallen(G.k)), [C.grn, C.wht], 14, 150); } else SND.win();
  G.k++; G.mode = "ride"; G.u = 0; G.msg = null; G.step = null;
}
function fail(kind) {
  const pl = PL[G.k], s = why(pl, G.turn, kind); G.mode = "turn"; G.go = null; jPlate(false, s); G.falls++; G.msg = { s, col: C.ora }; G.idle = 0; G.still = 0;
  if (kind === "dead") pl.seenBar = true;
  if (G.falls === 2 && pl.fog) { if (pl.sketch) { G.lift = true; G.paint = 0; } else G.grad = true; }
  if (G.falls >= 3) { G.given = true; const m = Math.abs(pl.exitNow); G.msg = { s: pl.sketch ? "PAS GRAVE. " + m + " + " + pl.coin + " = 90." : pl.say !== undefined ? "PAS GRAVE. " + m + ", C'EST ICI." : "PAS GRAVE. LE RAIL EST ICI.", col: C.yel }; jlog("réponse donnée (3e chute)", { n: G.k + 1 }); }
  G.t0 = performance.now(); G.how = []; G.tries = []; G.first = null;
}
function finish() { G.ph = "end"; G.et = 0; SND.card(); jlog("FIN", { riders: G.crew.length }); }
function fallen(k) { const pl = PL[k], e = pl.exit || 60; return pol(cen(k), R0 * 0.74, G.hd[k] + Math.PI + sg(e) * 0.7); }   // où attend le rider tombé (derrière, du côté opposé au virage)

function update(dt) {
  G.t += dt; music();
  G.parts = G.parts.filter(q => (q.t += dt) < q.life); G.parts.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; });
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 3);
  if (G.ph === "end") { G.et += dt; return; }
  if (G.ph !== "play") return;
  if (G.wait) G.wait.t += dt;
  if (G.paint < 1 && G.mode !== "ride") { const a = Math.floor(G.paint * 7); G.paint = Math.min(1, G.paint + dt / 1.4); if (Math.floor(G.paint * 7) !== a) SND.tick(); if (G.paint >= 1) SND.spray(); }
  const U = ui(), zP = clamp((Math.min(U.V.w, U.V.h) / 2 - 52) / R0, 0.5, 1.5);
  let tx, ty, tz = zP;
  if (G.mode === "ride") {
    G.u = Math.min(1, G.u + dt / 1.3); G.s = G.k * LEG + LEG * ease(G.u);
    const p = posAt(G.s); R.x = p[0]; R.y = p[1]; R.a = p[2];
    if (!G.gad && G.k === GAD && G.u > 0.5) { G.gad = true; SND.card(); burst(S2([R.x, R.y]), [C.yel, C.wht], 14); }
    if (!calm() && Math.random() < 0.5) G.parts.push({ x: S2([R.x, R.y])[0], y: S2([R.x, R.y])[1], vx: (Math.random() - 0.5) * 60, vy: -40, t: 0, life: 0.3, col: C.rail });
    const f = Math.sin(Math.PI * G.u); tx = R.x + Math.cos(R.a) * 70 * f; ty = R.y + Math.sin(R.a) * 70 * f; tz = zP * (1 - 0.12 * f);
    if (G.u >= 1) { if (G.k >= PL.length) finish(); else arrive(); }
  } else {
    const c = cen(G.k), pl = PL[G.k]; tx = c[0]; ty = c[1]; R.x = c[0]; R.y = c[1];
    if (G.given && G.raw !== pl.exitNow) { const d = pl.exitNow - G.raw, stp = 240 * dt; G.raw = Math.abs(d) <= stp ? pl.exitNow : G.raw + sg(d) * stp; const t = PAS * Math.round(G.raw / PAS); if (t !== G.turn) { G.turn = t; SND.tick(); } if (G.raw === pl.exitNow) G.turn = pl.exitNow; }
    R.a = G.hd[G.k] + rad(G.turn);
    if (G.mode === "turn" && !G.wait) {
      G.still += dt; G.idle += dt; const n = Math.abs(G.turn);
      if (G.still > 0.8 && G.turn !== 0 && G.tries[G.tries.length - 1] !== G.turn) G.tries.push(G.turn);
      if (G.step === "demi" && n === 180 && G.still > 0.35) trick("demi");
      if (G.step === "quart" && n === 90 && G.still > 0.35) trick("quart");
      if (G.step === "exit" && G.build < 1) G.build = Math.min(1, G.build + dt * 2);
    }
    if (G.mode === "go") {
      const g = G.go, d = [Math.cos(g.a), Math.sin(g.a)]; g.t += dt; R.a = g.a;
      if (g.kind === "void") { const f = (R0 + 80) * easeOut(Math.min(1, g.t / 0.4)); R.x = c[0] + d[0] * f; R.y = c[1] + d[1] * f; g.fall = clamp((g.t - 0.4) / 0.6, 0, 1); if (g.t >= 0.4 && !g.snd) { g.snd = 1; SND.bail(); } if (g.t >= 1.15) fail("void"); }
      else { const D = g.kind === "dead" ? R0 + 14 : 96, T = 0.45, f = g.t < T ? easeOut(g.t / T) : 1 - ease(Math.min(1, (g.t - T) / T)); R.x = c[0] + d[0] * D * f; R.y = c[1] + d[1] * D * f; if (g.t >= T && !g.snd) { g.snd = 1; SND.no(); G.shake = 0.5; if (g.kind === "dead") pl.seenBar = true; } if (g.t >= 2 * T) fail(g.kind); }
    }
  }
  G.gapB = lerp(G.gapB, G.mode === "ride" ? 0 : R0 * 0.9, 1 - Math.exp(-dt * 4));
  const kf = 1 - Math.exp(-dt * 5); CAM.x = lerp(CAM.x, tx, kf); CAM.y = lerp(CAM.y, ty, kf); CAM.z = lerp(CAM.z, tz, kf);
}

/* ================= LE DESSIN ================= */
function bg(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#090b18"); g.addColorStop(1, "#1a1640"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (G.ph !== "play") return;
  const gs = 190, x0 = Math.floor((CAM.x - VW.cx / CAM.z) / gs) - 1, x1 = Math.ceil((CAM.x + (W - VW.cx) / CAM.z) / gs) + 1, y0 = Math.floor((CAM.y - VW.cy / CAM.z) / gs) - 1, y1 = Math.ceil((CAM.y + (H - VW.cy) / CAM.z) / gs) + 1;
  for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) {   // les toits de la ville, vus d'en haut : on sent qu'on file
    const h = Math.abs((i * 73856093) ^ (j * 19349663)) % 97, p = S2([i * gs + 30, j * gs + 30]), w = (gs - 60) * CAM.z;
    ctx.fillStyle = "rgba(30,34,74," + (0.35 + (h % 5) * 0.05) + ")"; rr(p[0], p[1], w, w, 8 * CAM.z); ctx.fill();
    ctx.fillStyle = "rgba(255,210,63,.16)"; for (let q = 0; q < 3; q++) { const u = ((h * (q + 3)) % 7) / 7, v = ((h * (q + 5)) % 5) / 5; ctx.fillRect(p[0] + w * (0.12 + 0.7 * u), p[1] + w * (0.12 + 0.7 * v), 5 * CAM.z, 7 * CAM.z); }
  }
}
function rail(A, B, col = C.rail, al = 1) { const a = S2(A), b = S2(B); ctx.save(); ctx.globalAlpha = al; ctx.lineCap = "round"; ctx.strokeStyle = "rgba(62,232,255,.16)"; ctx.lineWidth = 15 * CAM.z; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 4.5 * CAM.z; ctx.stroke(); ctx.restore(); }
function barrier(c, a, r) { const p = S2(pol(c, r, a)), n = [-Math.sin(a), Math.cos(a)], w = 20 * CAM.z; use("barriere"); ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = C.ora; ctx.lineWidth = 7 * CAM.z; ctx.beginPath(); ctx.moveTo(p[0] - n[0] * w, p[1] - n[1] * w); ctx.lineTo(p[0] + n[0] * w, p[1] + n[1] * w); ctx.stroke(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2 * CAM.z; ctx.setLineDash([5 * CAM.z, 6 * CAM.z]); ctx.stroke(); ctx.restore(); }
function ring(c, al) { const p = S2(c), r = R0 * CAM.z; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fillStyle = "rgba(16,19,42," + 0.86 * al + ")"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "rgba(244,241,255," + 0.4 * al + ")"; ctx.stroke(); }
function squareAt(p, a, s, q, col = C.wht) { const u = [Math.cos(a), Math.sin(a)], v = [Math.cos(a + s * Math.PI / 2), Math.sin(a + s * Math.PI / 2)]; use("carre"); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineJoin = "miter"; ctx.beginPath(); ctx.moveTo(p[0] + u[0] * q, p[1] + u[1] * q); ctx.lineTo(p[0] + (u[0] + v[0]) * q, p[1] + (u[1] + v[1]) * q); ctx.lineTo(p[0] + v[0] * q, p[1] + v[1] * q); ctx.stroke(); ctx.restore(); }
function wedge(p, r, a0, a1, fill) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.arc(p[0], p[1], r, Math.min(a0, a1), Math.max(a0, a1)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
function gauge(p, r) { ctx.save(); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.yel; ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.moveTo(p[0] + Math.cos(a) * r * 0.62, p[1] + Math.sin(a) * r * 0.62); ctx.lineTo(p[0] + Math.cos(a) * r * 0.9, p[1] + Math.sin(a) * r * 0.9); ctx.lineWidth = 2; ctx.stroke(); } ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + r * 0.55, p[1] - r * 0.45); ctx.lineWidth = 3; ctx.strokeStyle = C.wht; ctx.stroke(); ctx.restore(); }

function drawWorld(now) {
  const k = G.k, n = G.path.length - 1, pl = at(), z = CAM.z;
  for (let i = Math.max(0, n - 3); i < n; i++) {   // les rails déjà pris (le dernier s'allume sous le rider quand on sort du brouillard)
    const fogLeg = G.mode === "ride" && i === n - 1 && i >= 1 && PL[i - 1].fog;
    rail(G.path[i], fogLeg ? [R.x, R.y] : G.path[i + 1], C.rail, i < n - 2 ? 0.35 : 1);
  }
  if (!G.gad && n > GAD) { const A = G.path[GAD], B = G.path[GAD + 1]; gauge(S2([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]), 15 * z); }
  for (let j = Math.max(0, n - 3); j < n; j++) if (!(pl && j === k)) ring(G.path[j + 1], j < k ? 0.5 : 0.85);
  if (pl) drawPlate(now, pl);
  // la bande, puis le rider
  const lead = G.mode === "ride" ? G.s : (k + 1) * LEG, sc = clamp(z * 1.15, 0.75, 1.5);
  G.crew.forEach((lk, i) => { const q = posAt(lead - G.gapB - 50 * (i + 1)), s = S2(q); rider(s[0], s[1], q[2], sc * 0.88, lk); });
  const f = G.go && G.go.fall ? G.go.fall : 0, s = S2([R.x, R.y]); rider(s[0], s[1], R.a + f * 9, sc * (1 - 0.85 * f));
}
function drawPlate(now, pl) {
  const k = G.k, cw = cen(k), c = S2(cw), z = CAM.z, Rp = R0 * z, h0 = G.hd[k], t = G.turn, e = pl.exitNow, ha = h0 + rad(t), vis = seen(pl);
  // les rails qui partent du plateau
  if (!pl.fog && !pl.tricks) { const far = pol(cw, LEG, h0 + rad(e)); rail(pol(cw, R0, h0 + rad(e)), far); ring(far, 0.5); }
  if (pl.tricks && G.step === "exit") rail(pol(cw, R0, h0 + rad(e)), pol(cw, R0 + (LEG - R0) * easeOut(G.build), h0 + rad(e)));
  (pl.dead || []).forEach(d => { const a = h0 + rad(d); const open = pl.hideBar && !pl.seenBar; rail(pol(cw, R0, a), pol(cw, R0 + (open ? 260 : 46), a), C.rail, open ? 1 : 0.75); if (!open) barrier(cw, a, R0 + 34); });
  if (pl.coin && vis) { const a = h0 + rad(90 * sg(e)); rail(pol(cw, R0, a), pol(cw, R0 + 46, a), C.rail, 0.75); barrier(cw, a, R0 + 34); }
  if (pl.fog && !calm()) for (let i = 0; i < 12; i++) { const a = i * 2.4 + now / 9000 * (i % 2 ? 1 : -1), r = Rp * (1.35 + 0.25 * (i % 4)), q = pol(c, r, a), gr = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], Rp * 0.7); gr.addColorStop(0, "rgba(170,180,215,.2)"); gr.addColorStop(1, "rgba(170,180,215,0)"); ctx.fillStyle = gr; ctx.fillRect(q[0] - Rp * 0.7, q[1] - Rp * 0.7, Rp * 1.4, Rp * 1.4); }
  if (pl.fog) { use("brouillard"); const gr = ctx.createRadialGradient(c[0], c[1], Rp, c[0], c[1], Rp * 2.6); gr.addColorStop(0, "rgba(120,130,170,0)"); gr.addColorStop(0.25, "rgba(120,130,170,.34)"); gr.addColorStop(1, "rgba(120,130,170,.2)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(c[0], c[1], Rp * 2.6, 0, TAU); ctx.fill(); }
  ring(cw, 1);
  // le coin : la part peinte par l'autre rider, et le petit carré
  if (pl.coin && vis) {
    use("peinture"); const s = sg(e), a1 = h0 + rad(90 * s), a0 = a1 - s * rad(pl.coin * easeOut(G.paint)); wedge(c, Rp * 0.94, a0, a1, "rgba(255,79,163,.42)");
    const am = (a0 + a1) / 2, lp = pol(c, Rp * 0.7, am); anchor(text(String(G.paint >= 1 ? pl.coin : PAS * Math.round(pl.coin * easeOut(G.paint) / PAS)), lp[0], lp[1], { size: 17, wt: 900, col: C.wht, bg: "rgba(180,40,110,.92)", pad: 4 }), lp[0], lp[1], 6);
    ctx.save(); ctx.setLineDash([7, 7]); ctx.strokeStyle = "rgba(244,241,255,.75)"; ctx.lineWidth = 2.5; const q = pol(c, Rp + 12, h0); ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore(); use("trace");
    squareAt(c, h0, s, 28);
  }
  // la trace du virage : du pointillé « tout droit » jusqu'au phare (elle naît du geste)
  if (t !== 0) {
    use("trace"); const a0 = h0, a1 = ha; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.arc(c[0], c[1], Rp, a0, a1, t < 0); ctx.closePath(); ctx.fillStyle = "rgba(255,210,63,.2)"; ctx.fill();
    ctx.beginPath(); ctx.arc(c[0], c[1], Rp, a0, a1, t < 0); ctx.strokeStyle = C.yel; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); ctx.setLineDash([7, 7]); ctx.strokeStyle = "rgba(244,241,255,.75)"; ctx.lineWidth = 2.5; const q = pol(c, Rp + 12, h0); ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore();
    if (KNOWN.has("compteur")) { ctx.strokeStyle = "rgba(244,241,255,.9)"; ctx.lineWidth = 2; for (let d = 10; d <= Math.abs(t); d += 10) { const a = h0 + rad(sg(t) * d), len = d % 90 === 0 ? 16 : d % 30 === 0 ? 11 : 6, p0 = pol(c, Rp - len, a), p1 = pol(c, Rp, a); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); } }
    if (KNOWN.has("carre") && Math.abs(t) === 90 && !(pl.coin && vis)) squareAt(c, h0, sg(t), 28, C.yel);
  }
  // l'aide de la 2e chute : les nombres sur le bord, du côté du virage demandé
  if (G.grad) { use("compteur"); const s = sg(e); for (let d = 30; d <= 150; d += 30) { const a = h0 + rad(s * d), p0 = pol(c, Rp - 12, a), p1 = pol(c, Rp, a), lp = pol(c, Rp - 28, a); ctx.strokeStyle = C.wht; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); anchor(text(String(d), lp[0], lp[1], { size: 16, wt: 700, col: C.wht }), p0[0], p0[1], 24); } }
  // les repères des figures, si on cherche depuis longtemps
  if (pl.tricks && (G.step === "demi" || G.step === "quart") && secSince(G.st0) > 7 * (VITE ? 0.3 : 1)) (G.step === "demi" ? [180] : [90, -90]).forEach(d => { const p = pol(c, Rp, h0 + rad(d)); ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, TAU); ctx.fillStyle = C.wht; ctx.globalAlpha = calm() ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(now / 300)); ctx.fill(); ctx.globalAlpha = 1; });
  // le rider tombé qui connaît le chemin
  if (pl.rider) { const f = S2(fallen(k)); rider(f[0], f[1], h0 + 2.2, clamp(z, 0.7, 1.3) * 0.85, LOOKS[G.crew.length % LOOKS.length]); }
  // le phare et sa poignée
  if (G.mode === "turn") { const tip = pol(c, Rp, ha); ctx.strokeStyle = C.yel; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.beginPath(); ctx.arc(tip[0], tip[1], 9, 0, TAU); ctx.fillStyle = C.yel; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke(); }
  if (pl.rider && pl.say !== undefined) bubble(c, Rp, pl, h0);
  // le compteur : le nombre du virage, posé au milieu de son arc
  if (KNOWN.has("compteur") && (G.mode === "turn" || G.mode === "go")) { use("compteur"); const am = h0 + rad(t / 2), lp = pol(c, Rp + 24, am), rim = pol(c, Rp, am); anchor(text(String(Math.abs(t)), lp[0], lp[1], { size: 22, wt: 900, col: C.yel, bg: "rgba(16,19,42,.92)", pad: 5 }), rim[0], rim[1], 34); }
  // la main qui montre le geste (au 1er plateau, puis seulement si on ne fait rien depuis longtemps)
  const idleMax = pl.hand && !G.ever ? 0.6 : 8;   // jamais dans le brouillard : la main y montrait un geste « pour l'exemple », du mauvais côté (l'adulte, 16 décembre)
  if (G.mode === "turn" && !G.wait && !G.given && !pl.fog && G.idle > idleMax) { const dest = pl.tricks ? { demi: 180, tour: 350, quart: 90 }[G.step] || 60 : e, u = (now / 2200) % 1, a = ha + rad((dest - (pl.tricks ? 0 : t)) * ease(Math.min(1, u * 1.4))), p = pol(c, Rp * 0.8, a); handShape(p[0] + 6, p[1] + 22, u < 0.9 ? 0.95 : 0.3, true); G.handOn = true; }
}
function arrowIcon(x, y, s, col) { ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3.5; ctx.lineCap = "round"; const a0 = -Math.PI * 0.5 - s * 2.1, a1 = -Math.PI * 0.5 + s * 2.1; ctx.beginPath(); ctx.arc(x, y, 12, a0, a1, s < 0); ctx.stroke(); const p = [x + 12 * Math.cos(a1), y + 12 * Math.sin(a1)], d = a1 + s * Math.PI / 2; ctx.beginPath(); ctx.moveTo(p[0] + 9 * Math.cos(d), p[1] + 9 * Math.sin(d)); ctx.lineTo(p[0] + 7 * Math.cos(d + 2.4), p[1] + 7 * Math.sin(d + 2.4)); ctx.lineTo(p[0] + 7 * Math.cos(d - 2.4), p[1] + 7 * Math.sin(d - 2.4)); ctx.closePath(); ctx.fill(); ctx.restore(); }
function nudge(pl, x, y, w, h, r) {   // dans le brouillard, si on ne fait rien depuis longtemps : ce qu'il faut lire bat doucement (jamais une main : elle montrerait un côté)
  if (!pl.fog || G.mode !== "turn" || G.wait || G.given || G.idle <= 8) return; const u = calm() ? 0.4 : (performance.now() / 1100) % 1;
  ctx.save(); ctx.strokeStyle = C.yel; ctx.lineWidth = 3; ctx.globalAlpha = 1 - u * 0.8; rr(x - 4 - u * 8, y - 4 - u * 8, w + 8 + u * 16, h + 8 + u * 16, r + 2 + u * 6); ctx.stroke(); ctx.restore(); G.nudge = true;
}
function bubble(c, Rp, pl, h0) {   // ce que dit le rider tombé : le sens du virage, et son nombre (ou le petit carré). Posée près de lui, dans le plateau.
  use("bulle"); const sd = sg(pl.exitNow), bc = pol(c, Rp * 0.6, h0 + Math.PI + sd * 1.66), w = 84, h = 42, x = bc[0] - w / 2, y = bc[1] - h / 2, f = S2(fallen(G.k)), d = Math.atan2(f[1] - bc[1], f[0] - bc[0]), L = Math.hypot(f[0] - bc[0], f[1] - bc[1]) * 0.72;
  ctx.fillStyle = C.wht; ctx.beginPath(); ctx.moveTo(bc[0] + Math.cos(d + 1.57) * 9, bc[1] + Math.sin(d + 1.57) * 9); ctx.lineTo(bc[0] + Math.cos(d) * L, bc[1] + Math.sin(d) * L); ctx.lineTo(bc[0] + Math.cos(d - 1.57) * 9, bc[1] + Math.sin(d - 1.57) * 9); ctx.closePath(); ctx.fill();
  rr(x, y, w, h, 13); ctx.fill(); arrowIcon(x + 23, y + 22, sd, C.ink);
  if (pl.say === "sq") { use("carre"); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(x + 46, y + 11, 20, 20); }
  else text(String(Math.abs(pl.say)), x + 58, y + 21, { size: 20, wt: 900, col: C.ink });
  nudge(pl, x, y, w, h, 13);
}
function sketch(U, pl) {   // le croquis du rider : un coin, la part peinte et son nombre, et « ? » pour ton virage. Pas à l'échelle : il faut calculer.
  use("croquis"); const [x, y, w, h] = U.sk, s = sg(pl.exitNow), a = G.hd[G.k], u = [Math.cos(a), Math.sin(a)], v = [Math.cos(a + s * Math.PI / 2), Math.sin(a + s * Math.PI / 2)], L = Math.min(w, h) * 0.6;
  rr(x, y, w, h, 12); ctx.fillStyle = "rgba(244,241,255,.96)"; ctx.fill();
  const O = [x + w / 2 - (u[0] + v[0]) * L * 0.4, y + h / 2 - (u[1] + v[1]) * L * 0.4], am = a + s * Math.PI / 4;
  wedge(O, L * 0.92, am, a + s * Math.PI / 2, "rgba(255,79,163,.5)"); wedge(O, L * 0.92, a, am, "rgba(255,190,30,.5)");
  ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(O[0] + v[0] * L, O[1] + v[1] * L); ctx.lineTo(O[0], O[1]); ctx.stroke();
  ctx.save(); ctx.setLineDash([5, 5]); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.lineTo(O[0] + u[0] * L, O[1] + u[1] * L); ctx.stroke(); ctx.restore();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.lineTo(O[0] + Math.cos(am) * L * 0.92, O[1] + Math.sin(am) * L * 0.92); ctx.stroke();
  squareAt(O, a, s, 10, C.ink);
  const p1 = pol(O, L * 0.66, a + s * rad(67.5)), p2 = pol(O, L * 0.66, a + s * rad(22.5));
  anchor(text(String(pl.coin), p1[0], p1[1], { size: 16, wt: 900, col: C.ink }), p1[0], p1[1], 6); anchor(text("?", p2[0], p2[1], { size: 18, wt: 900, col: C.ink }), p2[0], p2[1], 6);
  nudge(pl, x, y, w, h, 12);
}
function capNow() {
  const pl = at(); if (!pl) return null;
  if (G.wait) return G.wait.eq ? null : [G.wait.s, G.wait.col];
  if (G.msg) return [G.msg.s, G.msg.col];
  if (pl.tricks) return TRICK[G.step] ? [TRICK[G.step][0], C.wht] : null;
  return pl.cap ? [pl.cap, C.wht] : null;
}
function hud(U, now) {
  const pl = at();
  // derrière les textes et les boutons : un fond sombre, pour que rien de la ville ne passe dessous
  if (U.land) { const g = ctx.createLinearGradient(U.colx - 30, 0, U.colx + 10, 0); g.addColorStop(0, "rgba(9,11,24,0)"); g.addColorStop(1, "rgba(9,11,24,.94)"); ctx.fillStyle = g; ctx.fillRect(U.colx - 30, 0, W, H); }
  else { let g = ctx.createLinearGradient(0, U.top - 6, 0, U.top + 22); g.addColorStop(0, "rgba(9,11,24,.94)"); g.addColorStop(1, "rgba(9,11,24,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, U.top + 22); g = ctx.createLinearGradient(0, H - 106, 0, H - 78); g.addColorStop(0, "rgba(9,11,24,0)"); g.addColorStop(1, "rgba(9,11,24,.94)"); ctx.fillStyle = g; ctx.fillRect(0, H - 106, W, 106); }
  if (!pl) return;
  if (pl.sketch) sketch(U, pl);
  const cp = capNow(); if (cp) para(cp[0], U.cap[0], U.cap[1], U.cap[2], U.cap[3], cp[1]);
  if (G.wait && G.wait.eq) {   // le calcul qui vient d'être fait : mon virage + sa peinture = le coin
    const [a, b] = G.wait.eq, parts = [[String(a), C.yel], ["+", C.wht], [String(b), C.pink], ["= 90", C.wht]], gap = 9; let z = 27, ws, tot;
    do { z--; ws = parts.map(q => tw(q[0], z, 900)); tot = ws.reduce((s, w) => s + w, 0) + gap * 3 + 24; } while (tot > U.cap[2] && z > 17);
    let x = U.cap[0] - tot / 2; const y = U.cap[1] + 22; parts.forEach((q, i) => { text(q[0], x, y, { size: z, wt: 900, col: q[1], al: "left" }); x += ws[i] + gap; }); use("carre"); ctx.strokeStyle = C.wht; ctx.lineWidth = 2.5; ctx.strokeRect(x + 2, y - 9, 18, 18);
  }
  if (G.mode === "turn") {
    if (G.wait) { if (G.wait.t > 0.4) btn("go", "SUITE", ...U.go, { size: 22, fill: C.grn }); hit("go", U.go[0] - 10, U.go[1] - 10, U.go[2] + 20, U.go[3] + 20); }
    else if (!(pl.tricks && G.step !== "exit")) { const on = same(G.turn, pl.exitNow) && (!pl.fog || G.given); ctx.save(); ctx.globalAlpha = on && !calm() ? 0.82 + 0.18 * Math.abs(Math.sin(now / 260)) : 1; btn("go", "ROULE", ...U.go, { size: 22 }); ctx.restore(); hit("go", U.go[0] - 10, U.go[1] - 10, U.go[2] + 20, U.go[3] + 20); }   // le bouton se touche aussi sur son bord
  }
}
function draw(now) {
  HITS = []; TXT = []; ANC = []; USED.clear(); G.handOn = false; G.nudge = false; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const U = ui(); VW = { cx: U.V.x + U.V.w / 2, cy: U.V.y + U.V.h / 2, w: U.V.w, h: U.V.h };
  bg(now);
  if (G.ph === "play") {
    ctx.save(); if (G.shake > 0 && !calm()) ctx.translate((Math.random() - 0.5) * 12 * G.shake, (Math.random() - 0.5) * 12 * G.shake);
    drawWorld(now); G.parts.forEach(q => { ctx.globalAlpha = 1 - q.t / q.life; ctx.fillStyle = q.col; ctx.fillRect(q.x - 3, q.y - 3, 6, 6); }); ctx.globalAlpha = 1; ctx.restore();
    hud(U, now);
  } else if (G.ph === "title") {
    const big = clamp(Math.min(W * 0.3, H * 0.26), 70, 170), cy = H * 0.3;
    ctx.save(); ctx.translate(W / 2, cy); ctx.rotate(-0.05); text("180", 0, 0, { size: big, wt: 900, col: C.rail, glow: C.rail }); ctx.restore();
    text("LE DÉBUT", W / 2, cy + big * 0.66 + 30, { size: clamp(W * 0.06, 20, 28), wt: 900, col: C.yel });
    text("TOUCHE POUR JOUER", W / 2, H * 0.68, { size: 20, wt: 900, col: C.wht, a: calm() ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(now / 500)) });
    hit("start", 0, TOP, W, H * 0.68 + 30 - TOP);
    const lb = "MOINS D'EFFETS", lw = tw(lb, 16, 700), bx = W / 2 - (lw + 34) / 2, by = H - 44;
    rr(bx, by - 11, 22, 22, 5); ctx.lineWidth = 2.5; ctx.strokeStyle = C.wht; ctx.stroke();
    if (calm()) { ctx.strokeStyle = C.grn; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(bx + 5, by); ctx.lineTo(bx + 10, by + 6); ctx.lineTo(bx + 18, by - 6); ctx.stroke(); }
    text(lb, bx + 34, by, { size: 16, wt: 700, col: C.wht, al: "left" }); hit("calm", bx - 12, by - 24, lw + 58, 48);
    text("essai " + VERSION + (JOURNAL0 ? " · journal" : ""), 8, H - 14, { size: 16, wt: 400, col: C.dim, al: "left", noTxt: true });
  } else {
    const A = t => calm() ? 1 : clamp((G.et - t) / 0.4, 0, 1), z = clamp(W * 0.06, 20, 30), n = G.crew.length, y0 = H < 420 ? 52 : H * 0.26;
    text("FIN DE L'ESSAI", W / 2, y0, { size: z, wt: 900, col: C.yel, a: A(0.1) });
    if (A(0.6) > 0) text("TA BANDE : " + n + " RIDER" + (n > 1 ? "S" : ""), W / 2, y0 + z * 1.9, { size: fitSize("TA BANDE : 6 RIDERS", W - 28, z * 0.8, 16, 900), wt: 900, col: C.wht, a: A(0.6) });
    const gap = Math.min(54, (W - 40) / (n + 1)), yt = y0 + z * 1.9 + 22, ry = Math.min(yt + 96, H - 84 - 34); ctx.save(); ctx.beginPath(); ctx.rect(0, yt, W, H); ctx.clip(); ctx.globalAlpha = A(1);
    rider(W / 2 - gap * n / 2, ry, -Math.PI / 2, 1.2); G.crew.forEach((lk, i) => rider(W / 2 - gap * n / 2 + gap * (i + 1), ry, -Math.PI / 2, 1.05, lk)); ctx.restore();
    if (G.et > 1.6 || calm()) { const gw = Math.min(W - 40, 300); btn("again", "REJOUER", W / 2 - gw / 2, H - 56 - 28, gw, 56, { size: 20 }); }
  }
  muteBtn(); journalBtn(W - 82);
}

/* ================= LES GESTES ================= */
let PD = false;
function point(p, down) {   // le phare suit le doigt ; le virage s'ajoute au fur et à mesure (on peut faire un tour complet)
  const pl = at(); if (!pl || G.mode !== "turn" || G.wait || G.given) return;
  const c = S2(cen(G.k)), dx = p[0] - c[0], dy = p[1] - c[1]; if (Math.hypot(dx, dy) < 16) { G.fa = null; return; }
  const fa = Math.atan2(dy, dx); how("doigt"); if (G.first === null) G.first = secSince(G.t0);
  addTurn(deg(wrap(fa - (down || G.fa === null ? G.hd[G.k] + rad(G.raw) : G.fa)))); G.fa = fa;
}
function next() { const w = G.wait; if (!w || w.t < 0.4) return; jlog("phrase lue", { texte: w.eq ? w.eq[0] + " + " + w.eq[1] + " = 90" : w.s, secondes: Math.round(w.t * 10) / 10 }); G.wait = null; SND.tick(); if (w.then) w.then(); }
function press(id) {
  audioOn();
  if (id === "journal") return openJournal();
  if (id === "mute") return setMute(!SAVE.mute);
  if (id === "calm") { SAVE.calm = !calm(); save(); return; }
  if (id === "start") return start();
  if (id === "again") { reset(); return start(); }
  if (id === "go") { if (!G.wait && at() && G.given && G.raw !== at().exitNow) jlog("ROULE touché trop tôt (sans effet)", { n: G.k + 1 }); return G.wait ? next() : go(); }
}
cv.addEventListener("pointerdown", e => { e.preventDefault(); cv.focus(); audioOn(); const p = ptr(e), id = hitAt(p); if (id) return press(id); if (G.ph !== "play") return; if (G.wait) return next(); if (G.mode === "ride") { if (!G.rt || G.rt !== G.k) { G.rt = G.k; jlog("touché pendant que ça roule (sans effet)", { vers: G.k + 1 }); } return; } { const U = ui(); if (U.land ? p[0] > U.colx : p[1] > U.go[1] - 14) { if (G.side !== G.k) { G.side = G.k; jlog("touché à côté du bouton (sans effet)", { n: G.k + 1 }); } return; } }   // un toucher du côté du bouton ne fait jamais tourner le phare (l'adulte, 16 décembre : « quand j'appuyais sur rouler, ça faisait tourner le curseur vers cet endroit »)
  PD = true; point(p, true); try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
cv.addEventListener("pointermove", e => { if (PD) point(ptr(e), false); });
const release = () => { PD = false; G.fa = null; }; cv.addEventListener("pointerup", release); cv.addEventListener("pointercancel", release);
addEventListener("keydown", e => {
  const k = e.key; if (JOPEN) return;
  if ((k === "j" || k === "J") && JOURNAL0) return openJournal();
  if (k === "m" || k === "M") { SAVE.calm = !calm(); save(); return; }
  if (k === "Enter" || k === " ") { e.preventDefault(); if (G.ph === "title") start(); else if (G.ph === "end") press("again"); else press("go"); return; }
  if (G.ph !== "play") return;
  if (k === "ArrowRight" || k === "ArrowDown") { e.preventDefault(); how("flèches"); addTurn(PAS); }
  if (k === "ArrowLeft" || k === "ArrowUp") { e.preventDefault(); how("flèches"); addTurn(-PAS); }
});
window.api = {
  st: () => { const pl = at(), c = pl ? S2(cen(G.k)) : [0, 0]; return { ph: G.ph, k: G.k, id: pl ? pl.id : null, mode: G.mode, step: G.step, turn: G.turn, exit: pl ? pl.exitNow : null, say: pl ? pl.say : null, coin: pl ? pl.coin : null, fog: !!(pl && pl.fog), falls: G.falls, given: G.given, grad: G.grad, lift: G.lift, msg: G.msg ? G.msg.s : null, wait: G.wait ? (G.wait.eq ? "eq" : G.wait.s) : null, waitT: G.wait ? G.wait.t : 0, cap: (capNow() || [null])[0], crew: G.crew.length, hand: !!G.handOn, nudge: !!G.nudge, known: [...KNOWN], used: [...USED], intros: INTROS.slice(), anc: ANC.slice(), h0: pl ? deg(G.hd[G.k]) : 0, cx: c[0], cy: c[1], r: R0 * CAM.z, n: PL.length }; },
  txt: () => TXT, hits: () => HITS, press, JL: () => JL,
};
let last = performance.now();
function frame(now) { const dt = Math.min(0.05, (now - last) / 1000) * SPD; last = now; fit(); if (!api.hold && !JOPEN) update(dt); draw(now); requestAnimationFrame(frame); }   // (api.hold : le robot fige le jeu le temps d'une photo)
resize(); reset(); requestAnimationFrame(frame);
