// Le dessin de la carte (canvas 2D, vu de dessus, sans perspective : la zone de tir EST l'angle).
import { vec, dist, n360 } from "../moteur/geom.js";
import { rng } from "../moteur/rng.js";

export const COUL = { nuit: "#0c0a1d", route: "#2a2546", bordRoute: "#5b4fc4", o: "#ffa040", p: "#ff5fb7", b: "#4db8ff", c: "#3ef0ff", y: "#ffd23f", g: "#3be37a", txt: "#ffffff" };
export const TOUR_COUL = { borne: "#ffa040", opp: "#4db8ff", line: "#6cf2c2", corner: "#ffd23f", corr: "#ff8fd0", alt: "#b18cff", half: "#ffb36b", tri: "#63ffe8" };
const ILLU_COUL = { brume: "#a78bff", rapide: "#ff8ff5", doute: "#aab0c8", bouclier: "#8fb8ff", menteur: "#d98bff", geant: "#9b7bff" };

export function creerVue(cv) {
  const g = cv.getContext("2d");
  const V = { cv, g, s: 1, ox: 0, oy: 0, W: 1000, H: 900, dpr: 1, fond: null, fx: [], tirs: [] };
  // cadre = la partie de la carte à montrer [x0, y0, x1, y1] ; le reste de la carte remplit les bords
  V.cadre = [0, 0, 1000, 900];
  V.resize = (w, h) => {
    V.dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * V.dpr); cv.height = Math.round(h * V.dpr); cv.style.width = w + "px"; cv.style.height = h + "px";
    V.cw = w; V.ch = h;
    const [x0, y0, x1, y1] = V.cadre;
    V.s = Math.min(w / (x1 - x0), h / (y1 - y0)); V.ox = w / 2 - V.s * (x0 + x1) / 2; V.oy = h / 2 - V.s * (y0 + y1) / 2;
    V.base = { s: V.s, ox: V.ox, oy: V.oy }; V.but = V.base;
  };
  // la caméra s'approche d'une partie de la carte (pendant un geste ou un calcul), puis revient
  V.vise = c => {
    if (!c || !V.base) { V.but = V.base; return; }
    const [x0, y0, x1, y1] = c, s = Math.min(V.cw / (x1 - x0), V.ch / (y1 - y0), V.base.s * 2.2);
    V.but = s < V.base.s * 1.2 ? V.base : { s, ox: V.cw / 2 - s * (x0 + x1) / 2, oy: V.ch / 2 - s * (y0 + y1) / 2 };
  };
  V.anime = dt => {
    if (!V.but) return; const k = Math.min(1, dt * 6);
    for (const q of ["s", "ox", "oy"]) V[q] += (V.but[q] - V[q]) * (Math.abs(V.but[q] - V[q]) < 0.01 ? 1 : k);
  };
  V.visible = () => { const a = V.toMap([0, 0]), b = V.toMap([V.cw, V.ch]); return [a[0], a[1], b[0], b[1]]; };
  V.toScreen = p => [V.ox + p[0] * V.s, V.oy + p[1] * V.s];
  V.toMap = p => [(p[0] - V.ox) / V.s, (p[1] - V.oy) / V.s];
  return V;
}

// rayon des terrains dessinés autour d'un carrefour (jamais jusqu'au carrefour voisin)
export function rayonTerrain(C, vn) {
  const v = C.verts[vn]; let m = 1e9;
  for (const w of Object.values(C.verts)) if (w !== v) m = Math.min(m, dist(v.p, w.p));
  return Math.min(165, m * 0.46);
}
// où écrire la mesure d'un terrain, où poser sa tour
export function placeTerrain(C, id) {
  const s = C.sectors[id], v = C.verts[s.v], R = rayonTerrain(C, s.v), u = vec(s.mid);
  const k = s.dv < 40 ? 1.12 : 1; // un angle étroit : le nombre un peu plus loin, là où il y a la place
  return { lab: [v.p[0] + R * 0.8 * k * u[0], v.p[1] + R * 0.8 * k * u[1]], tour: [v.p[0] + R * 0.42 * u[0], v.p[1] + R * 0.42 * u[1]], R };
}

function fondVille(V, cj) {
  const c = document.createElement("canvas"); c.width = 1000; c.height = 900;
  const g = c.getContext("2d"), r = rng(cj.graine * 31 + cj.monde * 7 + 5);
  // des pâtés de maisons, sombres, avec quelques fenêtres allumées
  for (let x = 10; x < 1000; x += 70) for (let y = 10; y < 900; y += 70) {
    if (r() < 0.25) continue;
    const w = 40 + r() * 22, h = 40 + r() * 22;
    g.fillStyle = r() < 0.5 ? "#151231" : "#1a1638"; g.fillRect(x, y, w, h);
    for (let k = 0; k < 3; k++) if (r() < 0.35) { g.fillStyle = r() < 0.5 ? "rgba(255,210,63,.35)" : "rgba(62,240,255,.28)"; g.fillRect(x + 6 + r() * (w - 14), y + 6 + r() * (h - 14), 5, 5); }
  }
  return c;
}

const wedge = (g, o, a, w, R) => { g.beginPath(); g.moveTo(o[0], o[1]); g.arc(o[0], o[1], R, a * Math.PI / 180, (a + w) * Math.PI / 180); g.closePath(); };

export function dessiner(V, M, now) {
  const { g } = V, { C, cj } = M;
  if (!V.fond || V.fondDe !== cj) { V.fond = fondVille(V, cj); V.fondDe = cj; }
  g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  const grd = g.createRadialGradient(V.cw / 2, V.ch / 2, 10, V.cw / 2, V.ch / 2, Math.max(V.cw, V.ch) * 0.7);
  grd.addColorStop(0, "#1a1540"); grd.addColorStop(1, "#08071a"); g.fillStyle = grd; g.fillRect(0, 0, V.cw, V.ch);
  g.setTransform(V.dpr * V.s, 0, 0, V.dpr * V.s, V.dpr * V.ox, V.dpr * V.oy);
  g.drawImage(V.fond, 0, 0);
  const t = now / 1000;
  // zones de tir des tours (pâles) ; celle de la tour choisie, plus forte
  for (const T of M.toursDessin) {
    const fort = M.tourChoisie === T.T;
    for (const z of T.z) {
      g.fillStyle = hexA(TOUR_COUL[T.link], fort ? 0.2 : 0.07);
      if (z.k === "sec") { wedge(g, z.o, z.a, z.w, z.R); g.fill(); if (fort) { g.strokeStyle = hexA(TOUR_COUL[T.link], 0.6); g.setLineDash([10, 8]); g.lineWidth = 3; g.stroke(); g.setLineDash([]); } }
      else { g.beginPath(); z.pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); }
    }
  }
  // les terrains
  for (const id of C.terrains) {
    const s = C.sectors[id], v = C.verts[s.v], R = rayonTerrain(C, s.v), et = etatTerrain(M, id);
    const col = et === "donne" ? COUL.o : et === "prouve" ? COUL.b : COUL.p;
    let al = et === "inconnu" ? 0.16 + 0.06 * Math.sin(t * 2.4 + s.k) : 0.24;
    if (M.sel && M.sel.T === id) al = 0.45 + 0.15 * Math.sin(t * 6);
    if (M.sel && M.sel.src.includes(id)) al = 0.55;
    g.fillStyle = hexA(col, al); wedge(g, v.p, s.a.d, s.dv, R); g.fill();
    // l'arc de la mesure, de la même couleur que son nombre
    g.strokeStyle = hexA(col, 0.95); g.lineWidth = 4; g.beginPath(); g.arc(v.p[0], v.p[1], R * 0.6, s.a.d * Math.PI / 180, (s.a.d + s.dv) * Math.PI / 180); g.stroke();
    if (M.sel && (M.sel.src.includes(id) || (M.sel.T === id))) { g.strokeStyle = M.sel.T === id ? COUL.p : COUL.y; g.lineWidth = 6; wedge(g, v.p, s.a.d, s.dv, R); g.stroke(); }
    else if (M.sel && M.st.val[id] != null && !M.sel.src.includes(id)) { g.strokeStyle = hexA(COUL.y, 0.35 + 0.25 * Math.sin(t * 4)); g.lineWidth = 3; g.setLineDash([8, 8]); wedge(g, v.p, s.a.d, s.dv, R); g.stroke(); g.setLineDash([]); }
  }
  // les routes
  for (const id of C.roadList) {
    const r = C.roads[id], a = [r.P[0] + r.lo * r.u[0], r.P[1] + r.lo * r.u[1]], b = [r.P[0] + r.hi * r.u[0], r.P[1] + r.hi * r.u[1]];
    g.lineCap = r.kind === "ray" ? "round" : "butt";
    g.strokeStyle = hexA(COUL.bordRoute, 0.55); g.lineWidth = 30; line(g, a, b);
    g.strokeStyle = COUL.route; g.lineWidth = 24; line(g, a, b);
    g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 2; g.setLineDash([16, 16]); line(g, a, b); g.setLineDash([]);
  }
  g.lineCap = "butt";
  // parallèles données (flèches), rumeurs du Mirage (flèches violettes en pointillés)
  M.parsDessin.forEach(([pa, pb], i) => { for (const id of [pa, pb]) chevrons(g, C.roads[id], i + 1, COUL.y, false); });
  (M.rumeurs || []).forEach(([pa, pb]) => { for (const id of [pa, pb]) chevrons(g, C.roads[id], 1, "#c792ff", true); });
  // angles droits codés : le petit carré
  for (const q of C.right) {
    const v = C.verts[q.v], a = v.rays[q.from], b = v.rays[(q.from + q.secs.length) % v.rays.length], ua = vec(a.d), ub = vec(b.d), k = 26;
    g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(v.p[0] + k * ua[0], v.p[1] + k * ua[1]); g.lineTo(v.p[0] + k * (ua[0] + ub[0]), v.p[1] + k * (ua[1] + ub[1])); g.lineTo(v.p[0] + k * ub[0], v.p[1] + k * ub[1]); g.stroke();
  }
  // les chemins de la vague annoncée
  if (M.annonce) for (const pi of M.annonce.paths) {
    const pts = cj.paths[pi];
    g.strokeStyle = "rgba(199,146,255,.55)"; g.lineWidth = 6; g.setLineDash([14, 12]); g.lineDashOffset = -t * 40;
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
    // le badge : là où le chemin entre dans l'écran
    const [vx0, vy0, vx1, vy1] = V.visible(), m = 34 / V.s, ch = M.chemins[pi];
    let q = pts[0];
    for (let d = 0; d < ch.len; d += 8) { const pp = M.pointA(ch, d); if (pp[0] > vx0 + m && pp[0] < vx1 - m && pp[1] > vy0 + m && pp[1] < vy1 - m) { q = pp; break; } }
    g.fillStyle = "#2a1f55"; g.strokeStyle = "#c792ff"; g.lineWidth = 3; g.beginPath(); g.arc(q[0], q[1], 30 * OPT.tk, 0, 7); g.fill(); g.stroke();
    texte(g, "×" + M.annonce.n[pi], q[0], q[1] + 1, 26, "#fff");
  }
  // le Noyau
  const N = cj.noyau, pul = 1 + 0.06 * Math.sin(t * 3);
  g.save(); g.translate(N[0], N[1]); g.scale(pul, pul);
  const gl = g.createRadialGradient(0, 0, 4, 0, 0, 70); gl.addColorStop(0, "rgba(62,240,255,.55)"); gl.addColorStop(1, "rgba(62,240,255,0)"); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill();
  g.fillStyle = M.coupNoyau && now - M.coupNoyau < 300 ? "#ffffff" : "#3ef0ff"; g.strokeStyle = "#e9ffff"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, -30); g.lineTo(22, 0); g.lineTo(0, 30); g.lineTo(-22, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.moveTo(0, -30); g.lineTo(8, 0); g.lineTo(0, 30); g.closePath(); g.fill();
  g.restore();
  // les tours
  for (const T of M.toursDessin) dessinerTour(g, T, now);
  // les illusions
  if (M.sim) for (const e of M.sim.en) dessinerIllusion(g, e, t, M.sim);
  // les tirs et les éclats
  V.tirs = V.tirs.filter(s => now - s.t < 160);
  for (const s of V.tirs) { const a = 1 - (now - s.t) / 160; g.strokeStyle = hexA(s.c, a); g.lineWidth = 6 * a + 2; line(g, s.a, s.b); }
  V.fx = V.fx.filter(p => now - p.t0 < p.life);
  for (const p of V.fx) { const k = (now - p.t0) / p.life; g.fillStyle = hexA(p.c, 1 - k); g.beginPath(); g.arc(p.x + p.vx * k * p.life / 1000, p.y + p.vy * k * p.life / 1000, p.r * (1 - k * 0.5), 0, 7); g.fill(); }
  // la pièce qui bouge (preuve)
  if (M.piece) dessinerPiece(g, C, M.piece, now);
  // les nombres et les « ? »
  for (const id of C.terrains) {
    const s = C.sectors[id], et = etatTerrain(M, id), pl = placeTerrain(C, id);
    if (M.piece && M.piece.cache === id) continue;
    const val = M.st.val[id];
    const txt = val != null ? String(val).replace(".", ",") + "°" : "?";
    const col = et === "donne" ? COUL.o : et === "prouve" ? COUL.b : COUL.p;
    pastille(g, txt, pl.lab[0], pl.lab[1], val != null ? 30 : 34, col);
  }
  // le guide du début : tout s'assombrit sauf ce qu'on éclaire (un cercle de la carte), avec un anneau qui bat
  if (M.spot) {
    const [x0, y0, x1, y1] = V.visible();
    g.save(); g.fillStyle = "rgba(5,4,15,.72)"; g.beginPath(); g.rect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20);
    if (M.spot.p) g.arc(M.spot.p[0], M.spot.p[1], M.spot.r, 0, Math.PI * 2, true);
    g.fill("evenodd");
    if (M.spot.p) { g.strokeStyle = COUL.y; g.lineWidth = 5; g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5); g.beginPath(); g.arc(M.spot.p[0], M.spot.p[1], M.spot.r + 4 * Math.sin(t * 5), 0, 7); g.stroke(); }
    g.restore();
  }
  // le nom d'un angle qu'on lit : on part de la 1re lettre, on passe par le sommet, on finit à la 3e
  if (M.trace) {
    const [A, O, B] = M.trace.pts, k = Math.min(1, ((now - M.trace.t0) / 1800) % 1.6), L1 = dist(A, O), L2 = dist(O, B), d = k * (L1 + L2);
    g.save(); g.strokeStyle = COUL.y; g.lineWidth = 9; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(A[0], A[1]);
    if (d <= L1) g.lineTo(A[0] + (O[0] - A[0]) * d / L1, A[1] + (O[1] - A[1]) * d / L1);
    else { g.lineTo(O[0], O[1]); const e = Math.min(1, (d - L1) / L2); g.lineTo(O[0] + (B[0] - O[0]) * e, O[1] + (B[1] - O[1]) * e); }
    g.stroke();
    for (const [i, q] of [A, O, B].entries()) { const lu = d >= [0, L1, L1 + L2][i] - 1; g.strokeStyle = lu ? COUL.y : "rgba(255,210,63,.35)"; g.lineWidth = 5; g.beginPath(); g.arc(q[0], q[1], 22, 0, 7); g.stroke(); }
    g.restore();
  }
  // les lettres des points
  for (const [n, p] of Object.entries(C.pts)) {
    const isV = !!C.verts[n];
    let q = p;
    if (isV) { const v = C.verts[n]; let best = null; for (const id of v.sectors) { const s = C.sectors[id]; if (!best || s.dv > best.dv) best = s; } const u = vec(best.a.d + best.dv * 0.22); q = [p[0] + 34 * u[0], p[1] + 34 * u[1]]; if (cj.noyauCentre && dist(p, cj.noyau) < 5) q = [p[0] + 44 * u[0], p[1] + 44 * u[1]]; }
    else { const r = Object.values(C.roads).find(r => r.st.some(x => x.n === n)); const nn = [-r.u[1], r.u[0]]; q = [p[0] + 30 * nn[0], p[1] + 30 * nn[1]]; g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(p[0] - 8, p[1] - 8); g.lineTo(p[0] + 8, p[1] + 8); g.moveTo(p[0] + 8, p[1] - 8); g.lineTo(p[0] - 8, p[1] + 8); g.stroke(); }
    texte(g, n, q[0], q[1], 30, "#fff", true);
  }
}
export function etatTerrain(M, id) { if (M.cj.givens.includes(id) || M.st.val[id] != null && M.donnesCode && M.donnesCode.includes(id)) return "donne"; return M.st.val[id] != null ? "prouve" : "inconnu"; }

function dessinerTour(g, T, now) {
  const c = TOUR_COUL[T.link], [x, y] = T.pos, off = T.off;
  const dy = T.nait ? Math.max(0, 1 - (now - T.nait) / 400) : 0;
  g.save(); g.translate(x, y + dy * 18); g.globalAlpha = 1 - dy * 0.6;
  g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(4, 8, 24, 14, 0, 0, 7); g.fill();
  g.fillStyle = "#1d1a38"; g.strokeStyle = off ? "#777" : c; g.lineWidth = 5; if (off) g.setLineDash([6, 5]);
  hexagone(g, 22); g.fill(); g.stroke(); g.setLineDash([]);
  if (T.cert) { g.strokeStyle = COUL.y; g.lineWidth = 3; hexagone(g, 29); g.stroke(); }
  g.strokeStyle = off ? "#999" : c; g.fillStyle = off ? "#999" : c; g.lineWidth = 4; g.beginPath();
  switch (T.link) {
    case "borne": g.arc(0, 0, 7, 0, 7); g.fill(); break;
    case "opp": g.moveTo(-12, -2); g.lineTo(-3, -12); g.lineTo(-3, -2); g.closePath(); g.moveTo(12, 2); g.lineTo(3, 12); g.lineTo(3, 2); g.closePath(); g.fill(); break;
    case "line": g.moveTo(-13, 6); g.lineTo(13, 6); g.moveTo(-10, 6); g.arc(0, 6, 10, Math.PI, 0); g.stroke(); break;
    case "corner": g.moveTo(-9, -11); g.lineTo(-9, 9); g.lineTo(11, 9); g.moveTo(-9, 1); g.lineTo(-1, 1); g.lineTo(-1, 9); g.stroke(); break;
    case "corr": g.moveTo(-11, -9); g.lineTo(11, -9); g.moveTo(-11, 5); g.lineTo(11, 5); g.moveTo(-4, 12); g.lineTo(4, -14); g.stroke(); break;
    case "alt": g.moveTo(-11, -9); g.lineTo(9, -9); g.lineTo(-9, 9); g.lineTo(11, 9); g.stroke(); break;
    case "half": g.moveTo(-12, 10); g.lineTo(12, -12); g.moveTo(12, -12); g.lineTo(3, -11); g.moveTo(12, -12); g.lineTo(11, -3); g.stroke(); break;
    case "tri": g.moveTo(0, -12); g.lineTo(11, 9); g.lineTo(-11, 9); g.closePath(); g.stroke(); break;
  }
  if (T.flash && now - T.flash < 120) { g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); }
  g.restore();
}
function dessinerIllusion(g, e, t, sim) {
  const c = ILLU_COUL[e.type], r = e.I.r, [x, y] = e.p;
  g.save(); g.translate(x, y);
  g.globalAlpha = e.I.cache ? 0.45 + 0.25 * Math.sin(t * 9 + e.id) : 0.92;
  const gl = g.createRadialGradient(0, 0, 2, 0, 0, r * 1.9); gl.addColorStop(0, hexA(c, 0.5)); gl.addColorStop(1, hexA(c, 0)); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, r * 1.9, 0, 7); g.fill();
  g.fillStyle = hexA(c, 0.85); g.beginPath();
  for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, rr = r * (1 + 0.13 * Math.sin(a * 3 + t * 5 + e.id)); i ? g.lineTo(rr * Math.cos(a), rr * Math.sin(a)) : g.moveTo(rr * Math.cos(a), rr * Math.sin(a)); }
  g.fill();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(-r * 0.33, -r * 0.15, r * 0.2, 0, 7); g.arc(r * 0.33, -r * 0.15, r * 0.2, 0, 7); g.fill();
  if (e.I.bouclier) { g.strokeStyle = "#cfe3ff"; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r + 7, -2.2, -0.9); g.stroke(); }
  if (e.I.doute) texte(g, "?", 0, r * 0.4, r * 0.9, "#1b1834");
  g.globalAlpha = 1;
  const k = Math.max(0, e.hp / e.hp0);
  if (k < 1) { g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r + 4, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.stroke(); }
  if (e.slow < 1) { g.strokeStyle = hexA(TOUR_COUL.line, 0.8); g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); g.arc(0, 0, r + 10, 0, 7); g.stroke(); g.setLineDash([]); }
  g.restore();
}
function dessinerPiece(g, C, P, now) {
  const k = Math.min(1, (now - P.t0) / P.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const f = P.frame(e, now);
  if (!f) return;
  g.save();
  g.fillStyle = hexA(f.col, 0.75); g.strokeStyle = "#fff"; g.lineWidth = 4;
  if (f.shake) g.translate(Math.sin(now / 25) * 6, 0);
  if (f.cadre) { g.save(); g.setLineDash([10, 8]); g.strokeStyle = "rgba(255,210,63,.9)"; g.lineWidth = 3; wedge(g, f.o, f.cadre.a, f.cadre.w, f.R); g.stroke(); g.restore(); }
  wedge(g, f.o, f.a, f.w, f.R); g.fill(); g.stroke();
  if (f.txt) { const k = f.txtR || 0.65; pastille(g, f.txt, f.o[0] + f.R * k * Math.cos((f.a + f.w / 2) * Math.PI / 180), f.o[1] + f.R * k * Math.sin((f.a + f.w / 2) * Math.PI / 180), 30, f.col); }
  if (f.cadre && f.cadre.txt) { const m = (f.cadre.a + f.cadre.w / 2) * Math.PI / 180; pastille(g, f.cadre.txt, f.o[0] + f.R * 1.3 * Math.cos(m), f.o[1] + f.R * 1.3 * Math.sin(m), 30, COUL.y); }
  if (f.extra) for (const x of f.extra) { g.fillStyle = hexA(x.col, 0.6); wedge(g, f.o, x.a, x.w, f.R); g.fill(); g.stroke(); if (x.txt) pastille(g, x.txt, f.o[0] + f.R * 0.65 * Math.cos((x.a + x.w / 2) * Math.PI / 180), f.o[1] + f.R * 0.65 * Math.sin((x.a + x.w / 2) * Math.PI / 180), 30, x.col); }
  g.restore();
}
function chevrons(g, r, n, col, dash) {
  const tm = (r.lo + r.hi) / 2 + (r.kind === "ray" ? 0 : 60), p = [r.P[0] + tm * r.u[0], r.P[1] + tm * r.u[1]], u = r.u, nn = [-u[1], u[0]];
  g.strokeStyle = col; g.lineWidth = 5; if (dash) g.setLineDash([4, 4]);
  for (let i = 0; i < n; i++) { const c = [p[0] + u[0] * i * 16, p[1] + u[1] * i * 16]; g.beginPath(); g.moveTo(c[0] - 12 * u[0] + 11 * nn[0], c[1] - 12 * u[1] + 11 * nn[1]); g.lineTo(c[0], c[1]); g.lineTo(c[0] - 12 * u[0] - 11 * nn[0], c[1] - 12 * u[1] - 11 * nn[1]); g.stroke(); }
  g.setLineDash([]);
}
const hexagone = (g, r) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; i ? g.lineTo(r * Math.cos(a), r * Math.sin(a)) : g.moveTo(r * Math.cos(a), r * Math.sin(a)); } g.closePath(); };
const line = (g, a, b) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
export const OPT = { tk: 1 };
export function texte(g, s, x, y, sz, col, halo) {
  sz *= OPT.tk;
  g.font = `800 ${sz}px Lexend, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  if (halo) { g.lineWidth = 7; g.strokeStyle = "rgba(8,7,26,.9)"; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y);
}
export function pastille(g, s, x, y, sz, col) {
  const z0 = sz; sz *= OPT.tk;
  g.font = `800 ${sz}px Lexend, system-ui, sans-serif`;
  const w = g.measureText(s).width + 18, h = sz + 12;
  g.fillStyle = "rgba(10,8,30,.88)"; g.strokeStyle = col; g.lineWidth = 3;
  g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - h / 2, w, h, h / 2) : g.rect(x - w / 2, y - h / 2, w, h); g.fill(); g.stroke();
  texte(g, s, x, y + 1, z0, col);
}
export function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`; }
export function eclats(V, p, c, n, now) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, sp = 60 + Math.random() * 160; V.fx.push({ x: p[0], y: p[1], vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 5, c, t0: now, life: 380 + Math.random() * 250 }); } }
