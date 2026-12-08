/* Proto du Tableau : une feuille infinie (moteur JSXGraph), des outils simples, des mesures toujours lisibles.
   Ce que JSXGraph fait pour nous : points, traits, croisements, glisser au doigt, zoom 2 doigts, déplacer la feuille.
   Ce que nous faisons : les outils (barre du bas), les noms et les mesures (calque à nous, en pixels de l'écran). */
import JXG from "jsxgraph";
import { atoms, place, dist, pol, dirOf, inArc, drawnSeg, boxOver, boxHitsSeg, arcHitsBox, clipSeg, R_ARC, RAD } from "./geom.js";
import { FIGS } from "./figures.js";

const $ = s => document.querySelector(s);
const box = $("#board");
JXG.Options.text.display = "internal";

const board = JXG.JSXGraph.initBoard("board", {
  boundingbox: [-1, 8, 11, -1], keepAspectRatio: true, axis: false, showCopyright: false, showNavigation: false,
  pan: { enabled: true, needShift: false, needTwoFingers: false },
  zoom: { enabled: true, wheel: true, needShift: false, pinch: true, pinchHorizontal: false, pinchVertical: false, min: 0.05, max: 40, factorX: 1.15, factorY: 1.15 },
  /* pas de clavier JSXGraph : aucun trait « sélectionnable », donc pas de rectangle bleu de l'iPhone quand on le touche (retour du 8 décembre) */
  keyboard: { enabled: false },
  resize: { enabled: true, throttle: 60 }, precision: { touch: 24, mouse: 6, pen: 6, hasPoint: 6 }, showInfobox: false,
});
board.create("grid", [], { majorStep: 1, minorElements: 0, strokeColor: "#c9d8ef", strokeOpacity: 1, strokeWidth: 1, highlight: false });

/* ---------- le modèle (ce qu'on enregistre, ce qu'on annule) ---------- */
/* P : {n, t:"f", x, y} libre · {n, t:"o", l, x, y} sur un trait · {n, t:"x", a, b} au croisement ;
   L : {id, k:"seg"|"line"|"ray", p, q} · {id, k:"perp"|"par", of (la droite de départ), p (le point par où elle passe)} :
   la perpendiculaire et la parallèle restent vraies quand on bouge la figure (c'est le moteur qui les tient). */
let F = { P: [], L: [], mk: {}, all: true };
const H = [], RE = [];
const snap = () => JSON.stringify(F);
const push = () => { H.push(snap()); if (H.length > 80) H.shift(); RE.length = 0; ui(); };
/* la figure est gardée sur cet appareil (rien n'est envoyé) : un rechargement de la page ne la perd pas */
const KEY = "proto-tableau-v1", save = () => { try { localStorage.setItem(KEY, snap()); } catch (e) { /* stockage plein ou interdit : tant pis */ } };

/* ---------- du modèle à JSXGraph ---------- */
let E = {}, made = [];
const INK = "#1f2a44";
function build() {
  board.suspendUpdate();
  for (const o of made.slice().reverse()) board.removeObject(o);
  made = []; E = {};
  const todo = [...F.P.map(p => ({ t: "p", o: p })), ...F.L.map(l => ({ t: "l", o: l }))];
  let guard = 0;
  while (todo.length && guard++ < 200) {
    const it = todo.shift(), o = it.o; let el = null;
    if (it.t === "l") {
      const st = { strokeColor: INK, strokeWidth: 2.4, highlight: false, fixed: true, straightFirst: o.k === "line", straightLast: o.k !== "seg" };
      if (o.k === "perp" || o.k === "par") {
        if (!E[o.of] || !E[o.p]) { todo.push(it); continue; }
        el = board.create(o.k === "perp" ? "perpendicular" : "parallel", [E[o.of], E[o.p]], { ...st, straightFirst: true, straightLast: true });
      } else {
        if (!E[o.p] || !E[o.q]) { todo.push(it); continue; }
        el = board.create(o.k === "seg" ? "segment" : "line", [E[o.p], E[o.q]], st);
      }
    } else {
      const pst = { name: "", withLabel: false, face: "x", size: 5, strokeColor: INK, fillColor: INK, strokeWidth: 2.6, highlight: false, showInfobox: false };
      if (o.t === "f") el = board.create("point", [o.x, o.y], pst);
      else if (o.t === "o") { if (!E[o.l]) { todo.push(it); continue; } el = board.create("glider", [o.x, o.y, E[o.l]], pst); }
      else if (o.t === "x") { if (!E[o.a] || !E[o.b]) { todo.push(it); continue; } el = board.create("intersection", [E[o.a], E[o.b], 0], { ...pst, alwaysIntersect: isFoot(o) }); }
      if (el) el.on("drag", () => { dragging = true; });
    }
    if (el) { E[o.n || o.id] = el; made.push(el); }
  }
  board.unsuspendUpdate(); setFixed(); draw(); save();
}
const okPt = el => el && isFinite(el.X()) && isFinite(el.Y());
/* le pied d'une perpendiculaire : il existe toujours, même au-delà du bout du segment (on prolonge alors le segment en pointillés, comme sur la feuille) */
function isFoot(P) { if (P.t !== "x") return false; const La = F.L.find(l => l.id === P.a), Lb = F.L.find(l => l.id === P.b);
  return !!((La && La.k === "perp" && La.of === P.b) || (Lb && Lb.k === "perp" && Lb.of === P.a)); }
/* après un glissé : les nouvelles places vont dans le modèle */
function readBack() { for (const p of F.P) { const e = E[p.n]; if ((p.t === "f" || p.t === "o") && okPt(e)) { p.x = +e.X().toFixed(3); p.y = +e.Y().toFixed(3); } } }

/* ---------- ce que l'écran montre (en pixels) ---------- */
const scr = (x, y) => ({ x: board.origin.scrCoords[1] + x * board.unitX, y: board.origin.scrCoords[2] - y * board.unitY });
const usr = (sx, sy) => ({ x: (sx - board.origin.scrCoords[1]) / board.unitX, y: (board.origin.scrCoords[2] - sy) / board.unitY });
function scene() {
  const pts = F.P.filter(p => okPt(E[p.n])).map(p => ({ n: p.n, ...scr(E[p.n].X(), E[p.n].Y()) }));
  /* perpendiculaire, parallèle : un 2e point sur la droite, pris dans sa direction (stdform = [c, a, b] : c + a x + b y = 0) */
  const q2 = L => { if (L.q) return okPt(E[L.q]) ? scr(E[L.q].X(), E[L.q].Y()) : null; const el = E[L.id]; if (!el || !el.stdform) return null;
    const a = el.stdform[1], b = el.stdform[2], n = Math.hypot(a, b); if (!(n > 1e-12)) return null; return scr(E[L.p].X() - b / n, E[L.p].Y() + a / n); };
  const lines = F.L.filter(L => okPt(E[L.p]) && q2(L)).map(L => ({
    id: L.id, k: L.k === "perp" || L.k === "par" ? "line" : L.k, of: L.of, p: scr(E[L.p].X(), E[L.p].Y()), q: q2(L),
    on: F.P.filter(p => p.n === L.p || p.n === L.q || (p.t === "o" && p.l === L.id) || (p.t === "x" && (p.a === L.id || p.b === L.id))).map(p => p.n).filter(n => okPt(E[n])),
  }));
  /* segment (ou demi-droite) prolongé jusqu'au pied d'une perpendiculaire tombé au-delà de son bout : la partie en plus est en pointillés */
  for (const L of lines) {
    if (L.k !== "seg" && L.k !== "ray") continue;
    const p0 = L.p, q0 = L.q, dx = q0.x - p0.x, dy = q0.y - p0.y, len = Math.hypot(dx, dy); if (len < 1) continue;
    let lo = null, hi = null; /* le pied le plus loin avant le début, le plus loin après la fin (mesurés depuis les bouts d'origine) */
    for (const P of F.P) {
      if (!isFoot(P) || (P.a !== L.id && P.b !== L.id) || !okPt(E[P.n])) continue;
      const f = scr(E[P.n].X(), E[P.n].Y()), t = ((f.x - p0.x) * dx + (f.y - p0.y) * dy) / len;
      if (t < -0.5 && (!lo || t < lo.t)) lo = { f, t };
      else if (L.k === "seg" && t > len + 0.5 && (!hi || t > hi.t)) hi = { f, t };
    }
    if (lo) { (L.ext = L.ext || []).push({ a: lo.f, b: p0 }); L.p = lo.f; }
    if (hi) { (L.ext = L.ext || []).push({ a: q0, b: hi.f }); L.q = hi.f; }
  }
  return { pts, lines };
}

/* les figures de la page : des points reliés par des traits (une figure = un morceau qui se tient) */
function figures(sc) {
  const up = {}, find = n => (up[n] === undefined || up[n] === n ? (up[n] = n) : (up[n] = find(up[n])));
  sc.pts.forEach(p => find(p.n));
  sc.lines.forEach(L => L.on.forEach(n => { up[find(n)] = find(L.on[0]); }));
  /* une perpendiculaire ou une parallèle fait partie de la figure de sa droite de départ, même sans croisement */
  sc.lines.forEach(L => { const M = L.of && sc.lines.find(m => m.id === L.of); if (M && M.on.length && L.on.length) up[find(L.on[0])] = find(M.on[0]); });
  const g = {}; sc.pts.forEach(p => { const r = find(p.n); (g[r] = g[r] || []).push(p); });
  return Object.values(g).map(ps => ({ pts: ps.map(p => p.n), x1: Math.min(...ps.map(p => p.x)), x2: Math.max(...ps.map(p => p.x)), y1: Math.min(...ps.map(p => p.y)), y2: Math.max(...ps.map(p => p.y)) }));
}

/* ---------- le calque des noms et des mesures ---------- */
const NS = "http://www.w3.org/2000/svg", svg = board.renderer.svgRoot;
const gArc = document.createElementNS(NS, "g"), gLab = document.createElementNS(NS, "g");
gArc.setAttribute("class", "ov-arcs"); gLab.setAttribute("class", "ov-labs");
svg.insertBefore(gArc, board.renderer.layer[7]); svg.appendChild(gLab);
let focus = null, last = { sc: null, at: [], res: null }, raf = 0;
const R2 = v => Math.round(v * 10) / 10, esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const arcPath = (V, r, a, s) => { const A = pol(V, r, a), B = pol(V, r, a + s); return `M${R2(A.x)} ${R2(A.y)}A${r} ${r} 0 0 1 ${R2(B.x)} ${R2(B.y)}`; };
/* la place de l'interface : rien ne s'écrit dessous */
function avoid() {
  const W = box.clientWidth, H = box.clientHeight, r = box.getBoundingClientRect(), o = [];
  /* (un bouton fixé à l'écran n'a pas d'offsetParent : on regarde s'il a une boîte) */
  document.querySelectorAll("[data-avoid]").forEach(e => { if (e.hidden || !e.getClientRects().length) return; const b = e.getBoundingClientRect(); o.push({ x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2, w: b.width + 6, h: b.height + 6 }); });
  return { W, H, o };
}
/* les angles droits codés : au pied de chaque perpendiculaire, les 4 angles sont droits ; un seul petit carré les dit (comme au collège),
   et pas de « 90° » en plus (le carré, c'est 90°) */
const SQ = 13;
function rightOf(sc, at) {
  const right = new Set(), sqs = [];
  for (const L of F.L) {
    if (L.k !== "perp") continue;
    const rs = at.filter(a => (a.l1 === L.id && a.l2 === L.of) || (a.l1 === L.of && a.l2 === L.id));
    rs.forEach(a => right.add(a.key));
    const byV = {}; rs.forEach(a => { (byV[a.v] = byV[a.v] || []).push(a); });
    for (const v in byV) { const a = byV[v].sort((x, y) => x.a - y.a)[0], c = pol(pol(a.V, SQ / 2, a.a), SQ / 2, a.a + a.span); sqs.push({ a, box: { x: c.x, y: c.y, w: SQ + 4, h: SQ + 4 } }); }
  }
  return { right, sqs };
}
/* les familles de parallèles (une droite et ses parallèles) : 1 flèche sur chaque droite de la 1re famille, 2 sur la 2e… */
function parFams() {
  const up = {}, find = x => (up[x] === undefined || up[x] === x ? (up[x] = x) : (up[x] = find(up[x])));
  F.L.filter(L => L.k === "par").forEach(L => { up[find(L.id)] = find(L.of); });
  const g = {}; F.L.forEach(L => { if (up[L.id] !== undefined) { const r = find(L.id); (g[r] = g[r] || []).push(L.id); } });
  return Object.values(g).filter(f => f.length > 1);
}
let again = false;
function draw() {
  const sc = scene(), at = atoms(sc), av = avoid(), rt = rightOf(sc, at);
  const res = place(sc, at, { W: av.W, H: av.H, avoid: av.o, obst: rt.sqs.map(q => q.box), right: rt.right, marks: F.mk, focus, all: F.all });
  /* 🔍 N : à côté de chaque figure où des mesures ne tiennent pas (pas en bas de l'écran : on sait de quelle figure on parle) */
  const figs = figures(sc), taken = [...av.o, ...res.names, ...res.meas], badges = [], segs = sc.lines.map(drawnSeg);
  for (const f of figs) {
    const n = res.hidden.filter(a => f.pts.includes(a.v)).length; if (!n) continue;
    /* autour de ce qu'on voit de la figure (si elle dépasse de l'écran, on se colle à la partie visible) */
    const g = { x1: Math.max(f.x1, 0), x2: Math.min(f.x2, av.W), y1: Math.max(f.y1, 0), y2: Math.min(f.y2, av.H) }; if (g.x1 > g.x2 || g.y1 > g.y2) continue;
    const t = "🔍 " + n, w = 22 + String(n).length * 10 + 14, h = 30, m = 10;
    const cand = [[g.x2 + m + w / 2, g.y1 - m - h / 2], [g.x1 - m - w / 2, g.y1 - m - h / 2], [g.x2 + m + w / 2, g.y2 + m + h / 2], [g.x1 - m - w / 2, g.y2 + m + h / 2],
      [(g.x1 + g.x2) / 2, g.y1 - m - h / 2], [(g.x1 + g.x2) / 2, g.y2 + m + h / 2], [g.x2 + m + w / 2, (g.y1 + g.y2) / 2], [g.x1 - m - w / 2, (g.y1 + g.y2) / 2],
      [g.x2 - w / 2 - m, g.y1 + h / 2 + m], [g.x1 + w / 2 + m, g.y1 + h / 2 + m], [g.x2 - w / 2 - m, g.y2 - h / 2 - m], [g.x1 + w / 2 + m, g.y2 - h / 2 - m]];
    for (let r = 20; r <= 160; r += 20) for (let d = 0; d < 360; d += 30) cand.push([g.x2 + r * Math.cos(d * RAD), g.y1 + r * Math.sin(d * RAD)]);
    const okB = b => b.x - b.w / 2 >= 4 && b.x + b.w / 2 <= av.W - 4 && b.y - b.h / 2 >= 4 && b.y + b.h / 2 <= av.H - 4 && !taken.some(q => boxOver(b, q, 3)) && !segs.some(s2 => boxHitsSeg(b, s2, 2))
      && !sc.pts.some(p => Math.abs(p.x - b.x) < b.w / 2 + 6 && Math.abs(p.y - b.y) < b.h / 2 + 6) && !res.meas.some(q => arcHitsBox(q.a.V, q.r, q.a.a, q.a.span, b));
    const c = cand.map(([x, y]) => ({ x, y, w, h })).find(okB);
    if (c) { taken.push(c); badges.push({ ...c, t, f, n }); }
  }
  /* flèches des parallèles : sur la partie visible de chaque droite, loin des points et des textes */
  const chev = [];
  parFams().forEach((fam, k) => fam.forEach(id => {
    const L = sc.lines.find(m => m.id === id); if (!L) return;
    const c0 = clipSeg(drawnSeg(L), 10, 10, av.W - 10, av.H - 10); if (!c0) return;
    let u = { x: c0.b.x - c0.a.x, y: c0.b.y - c0.a.y }; const len = Math.hypot(u.x, u.y); if (len < 40) return; u = { x: u.x / len, y: u.y / len };
    if (u.x < -1e-9 || (Math.abs(u.x) < 1e-9 && u.y < 0)) u = { x: -u.x, y: -u.y };
    for (const t of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82]) {
      const c = { x: c0.a.x + t * (c0.b.x - c0.a.x), y: c0.a.y + t * (c0.b.y - c0.a.y) }, b = { x: c.x, y: c.y, w: 12 + k * 7, h: 12 + k * 7 };
      if (sc.pts.some(q => dist(q, c) < 26) || taken.some(q => boxOver(b, q, 4)) || rt.sqs.some(q => boxOver(b, q.box, 4))) continue;
      chev.push({ c, u, k: k + 1, id }); taken.push(b); break;
    }
  }));
  last = { sc, at, res, figs, badges, sqs: rt.sqs, chev };
  let arcs = "", labs = "";
  /* angles coloriés : secteur plein ; mesure montrée : son arc va jusqu'à son nombre, de la même couleur (on voit à quel angle il est) */
  for (const a of at) { const m = F.mk[a.key]; if (m) arcs += `<path class="wedge k-${m}" d="M${R2(a.V.x)} ${R2(a.V.y)}L${arcPath(a.V, R_ARC + 4, a.a, a.span).slice(1)}Z"/>`; }
  for (const m of res.meas) arcs += `<path class="arc k-${m.c}" data-key="${esc(m.key)}" d="${arcPath(m.a.V, R2(m.r), m.a.a, m.a.span)}"/>`;
  if (focus) { const p = sc.pts.find(q => q.n === focus); if (p) arcs += `<circle class="focus" cx="${R2(p.x)}" cy="${R2(p.y)}" r="15"/>`; }
  /* ce qu'on vient de toucher avec un outil (1er point d'un segment, droite de départ d'une parallèle…) */
  const sp = typeof sel === "string" ? sel : sel && sel.p, sl = sel && sel.l;
  if (sp) { const p = sc.pts.find(q => q.n === sp); if (p) arcs += `<circle class="focus" cx="${R2(p.x)}" cy="${R2(p.y)}" r="15"/>`; }
  if (sl) { const L = sc.lines.find(m => m.id === sl), c = L && clipSeg(drawnSeg(L), -20, -20, av.W + 20, av.H + 20); if (c) arcs += `<path class="selL" d="M${R2(c.a.x)} ${R2(c.a.y)}L${R2(c.b.x)} ${R2(c.b.y)}"/>`; }
  for (const L of sc.lines) for (const x of L.ext || []) arcs += `<path class="ext" d="M${R2(x.a.x)} ${R2(x.a.y)}L${R2(x.b.x)} ${R2(x.b.y)}"/>`;
  for (const q of rt.sqs) { const a = q.a, A = pol(a.V, SQ, a.a), C = pol(a.V, SQ, a.a + a.span), B = pol(A, SQ, a.a + a.span); if (sc.pts.find(p => p.n === a.v)) arcs += `<path class="sq" data-key="${esc(a.key)}" d="M${R2(A.x)} ${R2(A.y)}L${R2(B.x)} ${R2(B.y)}L${R2(C.x)} ${R2(C.y)}"/>`; }
  for (const h of chev) { const n = { x: -h.u.y, y: h.u.x };
    for (let j = 0; j < h.k; j++) { const c = { x: h.c.x + (j - (h.k - 1) / 2) * 7 * h.u.x, y: h.c.y + (j - (h.k - 1) / 2) * 7 * h.u.y };
      arcs += `<path class="chev" data-line="${h.id}" d="M${R2(c.x - 5 * h.u.x + 5 * n.x)} ${R2(c.y - 5 * h.u.y + 5 * n.y)}L${R2(c.x + 3 * h.u.x)} ${R2(c.y + 3 * h.u.y)}L${R2(c.x - 5 * h.u.x - 5 * n.x)} ${R2(c.y - 5 * h.u.y - 5 * n.y)}"/>`; } }
  for (const m of res.meas) labs += `<text class="meas k-${m.c}" x="${R2(m.x)}" y="${R2(m.y)}" data-key="${esc(m.key)}" data-r="${R2(m.r)}">${esc(m.t)}</text>`;
  for (const n of res.names) labs += `<text class="name" x="${R2(n.x)}" y="${R2(n.y)}">${esc(n.n)}</text>`;
  for (const b of badges) labs += `<g class="badge" data-fig="${esc(b.f.pts.join(""))}"><rect x="${R2(b.x - b.w / 2)}" y="${R2(b.y - b.h / 2)}" width="${b.w}" height="${b.h}" rx="15"/><text x="${R2(b.x)}" y="${R2(b.y)}">${esc(b.t)}</text></g>`;
  gArc.innerHTML = arcs; gLab.innerHTML = labs;
  /* « 🔍 16 » seul ne se comprend pas : la consigne de Bouger l'explique tant qu'il y en a une */
  const h = $("#hint").textContent; if (tool === "move" && (h === HINT.move || h === HINT.move + HINT_B)) { const want = HINT.move + (badges.length ? HINT_B : ""); if (h !== want) { say(want); /* la consigne a changé de hauteur : on replace tout (une fois) */ if (!again) { again = true; draw(); again = false; } } }
  window.__proto = { F, last, board, focus, E };
}
const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
board.on("update", redraw); board.on("boundingbox", redraw);

/* ---------- voir toute la figure / zoomer sur ce qui se cache ---------- */
/* la place libre de l'écran, entre les boutons du haut et ceux du bas (lue sur la page : elle change si le téléphone est couché) */
function freeArea() {
  const W = box.clientWidth, H = box.clientHeight, r0 = box.getBoundingClientRect(); let top = 0, bot = H;
  for (const e of document.querySelectorAll(".top, #hint, #bar")) { if (!e.getClientRects().length) continue; const b = e.getBoundingClientRect(); if (!b.height) continue;
    if (b.top - r0.top + b.height / 2 < H / 2) top = Math.max(top, b.bottom - r0.top); else bot = Math.min(bot, b.top - r0.top); }
  return { W, H, top, bot, aw: W - 56, ah: Math.max(80, bot - top - 44) };
}
function viewTo(bx, animate = true) {
  /* bx : boîte de la figure en coordonnées de la feuille ; on la met dans la place libre, avec la place des noms autour */
  const fa = freeArea(), av = fa, top = fa.top + 22, bot = fa.bot - 22, lw = 44, rw = av.W - 44; /* 44 : un trait au bord de la figure ne se confond pas avec le bord de l'écran */
  const aw = rw - lw, ah = Math.max(80, bot - top), bw = Math.max(bx.x2 - bx.x1, 0.5), bh = Math.max(bx.y2 - bx.y1, 0.5);
  const u = Math.min(aw / bw, ah / bh, 420), L = bx.x1 - (lw + (aw - bw * u) / 2) / u, T = bx.y2 + (top + (ah - bh * u) / 2) / u;
  const to = [L, T, L + av.W / u, T - av.H / u], from = board.getBoundingBox();
  if (!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) { board.setBoundingBox(to, false); return; }
  const t0 = performance.now(), D = 320;
  const step = now => { const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3); board.setBoundingBox(from.map((v, i) => v + (to[i] - v) * e), false); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const ptsBox = names => { const ps = names.map(n => E[n]).filter(okPt); if (!ps.length) return null; const xs = ps.map(p => p.X()), ys = ps.map(p => p.Y()); return { x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys) }; };
function fitAll(animate = true) { const b = ptsBox(F.P.map(p => p.n)); if (b) viewTo(b, animate); else board.setBoundingBox([-1, 8, 11, -1], true); }
/* s'approcher d'un point jusqu'à ce que ses voisins soient à ~110 px (la place d'une mesure) */
function zoomOn(v0, also = []) {
  const P0 = E[v0], ps = F.P.map(p => E[p.n]).filter(e => okPt(e) && e !== P0);
  const dmin = Math.min(...ps.map(e => Math.hypot(e.X() - P0.X(), e.Y() - P0.Y())).filter(d => d > 1e-6), 3);
  const fa = freeArea(), aw = fa.aw, ah = fa.ah - 30;
  const u = Math.min(420, Math.max(board.unitX * 1.4, 110 / dmin)), vw = aw / u, vh = ah / u, mg = 70 / u;
  /* les autres sommets à mesures cachées qui tiennent avec lui, pas collés au bord (leurs mesures n'y tiendraient pas) */
  const vs = [P0, ...also.map(n => E[n])].filter(e => okPt(e) && Math.abs(e.X() - P0.X()) < vw / 2 - mg && Math.abs(e.Y() - P0.Y()) < vh / 2 - mg);
  const cx = vs.reduce((s, e) => s + e.X(), 0) / vs.length, cy = vs.reduce((s, e) => s + e.Y(), 0) / vs.length;
  /* pas de vide pour rien : si la figure est plus grande que l'écran, la vue reste sur la figure (comme une carte qu'on ne fait pas sortir du cadre) */
  let x1 = cx - vw / 2, y1 = cy - vh / 2; const fg = (last.figs || []).find(f => f.pts.includes(v0)), fb = fg && ptsBox(fg.pts), pad = 34 / u;
  if (fb && fb.x2 - fb.x1 + 2 * pad >= vw) x1 = Math.min(Math.max(x1, fb.x1 - pad), fb.x2 + pad - vw);
  if (fb && fb.y2 - fb.y1 + 2 * pad >= vh) y1 = Math.min(Math.max(y1, fb.y1 - pad), fb.y2 + pad - vh);
  viewTo({ x1, x2: x1 + vw, y1, y2: y1 + vh });
}
/* une petite figure (moins de la moitié de la place, dans les 2 sens) : la toucher l'amène au milieu, en grand.
   Une grande figure ne bouge jamais quand on la touche (on zoome ou on déplace la feuille soi-même : pas de vue qui saute pour rien). */
function small(f) { const fa = freeArea(); return f.x2 - f.x1 < fa.aw * 0.5 && f.y2 - f.y1 < fa.ah * 0.5; }
/* la part de la figure qu'on voit (1 = toute) */
function seenPart(f) { const fa = freeArea(), w = Math.max(f.x2 - f.x1, 1), h = Math.max(f.y2 - f.y1, 1);
  const ix = Math.max(0, Math.min(f.x2 + .5, fa.W) - Math.max(f.x1 - .5, 0)), iy = Math.max(0, Math.min(f.y2 + .5, fa.bot) - Math.max(f.y1 - .5, fa.top)); return (ix * iy) / ((w + 1) * (h + 1)); }
/* les sommets où des mesures manquent sont-ils tous dans la place libre ? (alors la 🔍 s'en approche, elle ne recule jamais vers toute la figure) */
function hidSeen(f) { const fa = freeArea(), hid = (last.res && last.res.hidden || []).filter(a => f.pts.includes(a.v));
  return hid.length > 0 && hid.every(a => a.V.x >= 0 && a.V.x <= fa.W && a.V.y >= fa.top && a.V.y <= fa.bot); }
function centerFig(f) { const b = ptsBox(f.pts); if (!b) return false; viewTo(b); return true; }
function zoomHidden(f) {
  const hid = last.res && last.res.hidden.filter(a => !f || f.pts.includes(a.v)); if (!hid || !hid.length) return;
  /* le coin où il en manque le plus, et les autres sommets à mesures cachées qui tiennent dans l'écran avec lui */
  const cnt = {}; hid.forEach(a => { cnt[a.v] = (cnt[a.v] || 0) + 1; });
  const vs = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
  zoomOn(vs[0], vs.slice(1));
}

/* ---------- les outils ---------- */
let tool = "move", sel = null, dragging = false;
const HINT = {
  move: "Touche un point, puis glisse-le.",  // + HINT_B s'il y a une 🔍
  point: "Touche la feuille : un point.",
  seg: "Touche 2 points : un segment.",
  line: "Touche 2 points : une droite.",
  angle: "Touche un angle près du sommet : il se colorie.",
  perp: "Touche une droite, puis un point : la perpendiculaire passe par lui.",
  par: "Touche une droite, puis un point : la parallèle passe par lui.",
  name: "Touche un point pour changer sa lettre.",
  del: "Touche un point ou un trait : il s'efface. ↶ le remet.",
};
const MORE = ["perp", "par", "name", "del"];
const HINT_B = "\n🔍 : voir les mesures cachées.";
/* seul le point choisi se glisse ; partout ailleurs, le doigt déplace la feuille (pas de point bougé sans le vouloir) */
function setFixed() { for (const p of F.P) { const e = E[p.n]; if (e && p.t !== "x") e.setAttribute({ fixed: !(tool === "move" && p.n === focus) }); } }
function say(t) { const h = $("#hint"); h.textContent = t; }
function ui() {
  document.querySelectorAll("[data-tool]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tool === tool)));
  $("#more").setAttribute("aria-pressed", String(MORE.includes(tool))); $("#more").setAttribute("aria-expanded", String(!$("#more-list").hidden));
  $("#all").setAttribute("aria-pressed", String(!!F.all));
  $("#undo").disabled = !H.length; $("#redo").disabled = !RE.length;
}
function setTool(t) { tool = t; sel = null; renClose(); $("#more-list").hidden = true; setFixed(); say(HINT[t]); ui(); draw(); }
const nextName = () => { const used = new Set(F.P.map(p => p.n)); for (let k = 0; k < 9; k++) for (let i = 0; i < 26; i++) { const n = String.fromCharCode(65 + i) + (k ? k : ""); if (!used.has(n)) return n; } return "P"; };
const newLid = () => { let i = 1; while (F.L.some(l => l.id === "l" + i)) i++; return "l" + i; };

/* ce qui est sous le doigt (en pixels) */
function hitPoint(p, r = 22) { let best = null, bd = r; for (const q of last.sc.pts) { const d = dist(p, q); if (d < bd) { bd = d; best = q.n; } } return best; }
/* la 🔍 : seulement un toucher dessus (elle est à plus de 6 px de tout point : toucher un point ne la prend jamais) */
function hitBadge(p) { return (last.badges || []).find(b => Math.abs(p.x - b.x) < b.w / 2 + 4 && Math.abs(p.y - b.y) < b.h / 2 + 4) || null; }
function hitFig(p) { const fs = (last.figs || []).filter(f => p.x > f.x1 - 14 && p.x < f.x2 + 14 && p.y > f.y1 - 14 && p.y < f.y2 + 14); return fs.sort((a, b) => (a.x2 - a.x1) * (a.y2 - a.y1) - (b.x2 - b.x1) * (b.y2 - b.y1))[0] || null; }
function hitMeas(p) { const m = last.res && last.res.meas.find(m => Math.abs(p.x - m.x) < m.w / 2 + 6 && Math.abs(p.y - m.y) < m.h / 2 + 6); return m || null; }
function hitLine(p, r = 14) {
  let best = null, bd = r;
  for (const L of last.sc.lines) { const s = drawnSeg(L), dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p.x - s.a.x) * dx + (p.y - s.a.y) * dy) / l2)), d = Math.hypot(s.a.x + t * dx - p.x, s.a.y + t * dy - p.y); if (d < bd) { bd = d; best = L; } }
  return best;
}
function hitCross(p, r = 18) {
  const S = last.sc.lines.map(L => ({ L, s: drawnSeg(L) })); let best = null, bd = r;
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
    const a = S[i].s, b = S[j].s, d1 = { x: a.b.x - a.a.x, y: a.b.y - a.a.y }, d2 = { x: b.b.x - b.a.x, y: b.b.y - b.a.y }, den = d1.x * d2.y - d1.y * d2.x; if (Math.abs(den) < 1e-9) continue;
    const t = ((b.a.x - a.a.x) * d2.y - (b.a.y - a.a.y) * d2.x) / den, u = ((b.a.x - a.a.x) * d1.y - (b.a.y - a.a.y) * d1.x) / den; if (t < 0 || t > 1 || u < 0 || u > 1) continue;
    const X = { x: a.a.x + t * d1.x, y: a.a.y + t * d1.y }, d = dist(X, p); if (d < bd) { bd = d; best = [S[i].L.id, S[j].L.id]; }
  }
  return best;
}
/* un point là où on touche : un point déjà là, sinon au croisement, sinon sur un trait, sinon libre */
function pointAt(p) {
  const h = hitPoint(p); if (h) return h;
  const n = nextName(), c = hitCross(p);
  if (c && !F.P.some(q => q.t === "x" && [q.a, q.b].sort().join() === c.slice().sort().join())) { F.P.push({ n, t: "x", a: c[0], b: c[1] }); return n; }
  const u = usr(p.x, p.y), L = hitLine(p);
  if (L) F.P.push({ n, t: "o", l: L.id, x: +u.x.toFixed(3), y: +u.y.toFixed(3) }); else F.P.push({ n, t: "f", x: +u.x.toFixed(3), y: +u.y.toFixed(3) });
  return n;
}
/* le point n est-il sur la droite lid ? */
function onL(n, lid) { const L = F.L.find(l => l.id === lid), P = F.P.find(q => q.n === n); if (!L || !P) return false;
  return L.p === n || L.q === n || (P.t === "o" && P.l === lid) || (P.t === "x" && (P.a === lid || P.b === lid)); }
/* changer la lettre d'un point : les traits et les angles coloriés suivent */
function rename(o, n) {
  F.P.forEach(p => { if (p.n === o) p.n = n; });
  F.L.forEach(L => { if (L.p === o) L.p = n; if (L.q === o) L.q = n; });
  const mk = {}; for (const [k, v] of Object.entries(F.mk)) { const [V, a, b] = k.split("|").map(x => (x === o ? n : x)); mk[V + "|" + [a, b].sort().join("|")] = v; } F.mk = mk;
  if (focus === o) focus = n;
}
/* effacer un point ou un trait, et tout ce qui en dépend (points posés dessus, croisements, perpendiculaires et parallèles tracées depuis lui) */
function erase(what) {
  const gone = new Set([what]); let more = true;
  while (more) { more = false;
    for (const L of F.L) if (!gone.has(L.id) && (gone.has(L.p) || gone.has(L.q) || gone.has(L.of))) { gone.add(L.id); more = true; }
    for (const P of F.P) if (!gone.has(P.n) && ((P.t === "o" && gone.has(P.l)) || (P.t === "x" && (gone.has(P.a) || gone.has(P.b))))) { gone.add(P.n); more = true; } }
  F.P = F.P.filter(p => !gone.has(p.n)); F.L = F.L.filter(L => !gone.has(L.id));
  for (const k of Object.keys(F.mk)) if (k.split("|").some(x => gone.has(x.replace(/[+-]$/, "")))) delete F.mk[k];
  if (gone.has(focus)) focus = null;
  return gone.size;
}
/* la petite fenêtre « nouvelle lettre » (en haut : le clavier du téléphone prend le bas) */
let renFor = null;
function renOpen(n) { renFor = n; $("#ren-o").textContent = n; $("#ren-msg").textContent = ""; const i = $("#ren-in"); i.value = ""; $("#ren").hidden = false; i.focus(); }
function renClose() { renFor = null; const f = $("#ren"); if (f) { f.hidden = true; $("#ren-in").blur(); } }
function renOk() {
  let v = $("#ren-in").value.trim().replace(/′/g, "'"); v = v.charAt(0).toUpperCase() + v.slice(1);
  if (!/^[A-Z][0-9']{0,2}$/.test(v)) { $("#ren-msg").textContent = "Une lettre de A à Z (avec un chiffre ou ' si tu veux)."; return; }
  if (v === renFor) { renClose(); return; }
  if (F.P.some(p => p.n === v)) { $("#ren-msg").textContent = `Il y a déjà un point ${v}. Choisis une autre lettre.`; return; }
  const o = renFor; push(); rename(o, v); renClose(); build(); say(`${o} s'appelle maintenant ${v}.`);
}
function speak(t) { try { const u = new SpeechSynthesisUtterance(t); u.lang = "fr-FR"; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* pas de voix : rien */ } }
function onTap(p) {
  /* le panneau « Plus » ouvert : toucher la feuille le referme, sans rien poser derrière (comme un menu) */
  if (!$("#more-list").hidden) { $("#more-list").hidden = true; ui(); draw(); return; }
  /* 🔍 N à côté d'une figure : elle vient au milieu ; déjà au milieu : on s'approche de ses mesures cachées */
  const bd = hitBadge(p);
  if (bd) { if (small(bd.f) || (seenPart(bd.f) < 0.5 && !hidSeen(bd.f))) { centerFig(bd.f); say("La figure est au milieu. ⌂ : tout voir."); } else { zoomHidden(bd.f); say("Les mesures cachées sont là. ⌂ : tout voir."); } return; }
  if (tool === "move") {
    const m = hitMeas(p); if (m) { speak(m.t === "?" ? "Angle à trouver" : m.a.val + " degrés"); flash(m.key); return; }
    if ((last.sqs || []).some(q => Math.abs(p.x - q.box.x) < 14 && Math.abs(p.y - q.box.y) < 14 && dist(p, q.a.V) > 7)) { speak("Angle droit : 90 degrés"); say("Le petit carré : un angle droit (90°)."); return; }
    const h = hitPoint(p);
    if (h) {
      focus = h === focus ? null : h; setFixed(); draw();
      const fx = focus && (F.P.find(q => q.n === focus) || {}).t === "x";
      say(focus ? (fx ? `${focus} choisi : ses angles. C'est un croisement : il suit ses droites.` : `${focus} choisi : ses angles. Glisse-le pour le bouger.`) : HINT.move);
      /* ses angles ne tiennent pas à ce zoom : la feuille s'approche de lui (comme une loupe), ⌂ ramène toute la figure */
      if (focus && last.res.meas.some(q => q.a.v === focus && q.forced)) zoomOn(focus);
      return;
    }
    const was = focus; focus = null; setFixed();
    const f = hitFig(p);
    if (f && small(f)) { draw(); centerFig(f); say("La figure est au milieu. ⌂ : tout voir."); return; }
    say(HINT.move); if (was) draw();
    return;
  }
  if (tool === "point") { push(); const n = pointAt(p); build(); say(`Point ${n}.`); return; }
  if (tool === "perp" || tool === "par") {
    const nm = tool === "perp" ? "perpendiculaire" : "parallèle", h = hitPoint(p), L = h ? null : hitLine(p, 20);
    if (!sel) {
      if (L) { sel = { l: L.id }; say(`Droite choisie. Touche un point : la ${nm} passe par lui.`); draw(); return; }
      if (h) { sel = { p: h }; say(`${h} choisi. Touche la droite de départ.`); draw(); return; }
      say("Touche d'abord une droite."); return;
    }
    let lid = sel.l, pn = sel.p;
    if (lid) {
      if (tool === "par" && ((h && onL(h, lid)) || (!h && L && L.id === lid))) { say("Ce point est sur la droite. Touche un point à côté."); return; }
      push(); pn = pointAt(p);
    } else {
      if (!L) { say(h ? "Touche une droite (pas un point)." : "Touche une droite."); return; }
      lid = L.id; if (tool === "par" && onL(pn, lid)) { say("Ce point est sur la droite. Touche une autre droite."); return; }
      push();
    }
    if (F.L.some(l => l.k === tool && l.of === lid && l.p === pn)) { sel = null; H.pop(); say(`Elle est déjà tracée.`); draw(); return; }
    const id = newLid(); F.L.push({ id, k: tool, of: lid, p: pn });
    /* le pied de la perpendiculaire : un point, pour que l'angle droit ait son sommet */
    let foot = "";
    if (tool === "perp" && !onL(pn, lid)) { foot = nextName(); F.P.push({ n: foot, t: "x", a: lid, b: id }); }
    sel = null; build();
    say(tool === "perp" ? `Perpendiculaire par ${pn}${foot ? ` : elle coupe la droite en ${foot}` : ""}. Le petit carré : angle droit.` : `Parallèle par ${pn}. Les flèches : droites parallèles.`);
    return;
  }
  if (tool === "name") { const h = hitPoint(p); if (h) renOpen(h); else say("Touche un point (sa croix)."); return; }
  if (tool === "del") {
    const h = hitPoint(p), L = h ? null : hitLine(p, 16);
    if (!h && !L) { say("Touche un point ou un trait."); return; }
    push(); const n = erase(h || L.id); build();
    say(`${h ? "Point " + h : "Trait"} effacé${n > 1 ? " (avec ce qui en dépendait)" : ""}. ↶ le remet.`); return;
  }
  if (tool === "seg" || tool === "line") {
    if (!sel) { push(); sel = pointAt(p); build(); say(`Depuis ${sel} : touche le 2e point.`); return; }
    const a = sel, b = pointAt(p); sel = null;
    if (a === b) { sel = a; say("Touche un autre point."); return; }
    if (!F.L.some(l => [l.p, l.q].sort().join() === [a, b].sort().join())) F.L.push({ id: newLid(), k: tool === "seg" ? "seg" : "line", p: a, q: b });
    build(); say(tool === "seg" ? `Segment [${a}${b}].` : `Droite (${a}${b}).`); return;
  }
  if (tool === "angle") {
    /* toucher la mesure d'un angle, c'est toucher cet angle */
    const hm = hitMeas(p); let best = hm ? hm.a : null, bd = 80;
    if (!best) for (const a of last.at) { const d = dist(a.V, p); if (d > 6 && d < bd && inArc(dirOf(a.V, p), a.a, a.span)) { bd = d; best = a; } }
    if (!best) { say("Touche plus près du sommet, entre les 2 côtés."); return; }
    push(); const c = F.mk[best.key], nx = { undefined: "a", a: "b", b: "c", c: undefined }[c];
    if (nx) F.mk[best.key] = nx; else delete F.mk[best.key];
    const nm = `${best.n1.length < 3 ? best.n1 : ""}${best.v}${best.n2.length < 3 ? best.n2 : ""}`;
    say(nx === "c" ? `Angle ${nm} : à trouver (?).` : nx ? `Angle ${nm} colorié.` : `Angle ${nm} : plus colorié.`); draw();
  }
}
function flash(key) { const t = gLab.querySelector(`[data-key="${CSS.escape(key)}"]`); if (t) { t.classList.add("said"); setTimeout(() => t.classList.remove("said"), 700); } }

/* un toucher = poser et lever sans bouger (le reste, glisser ou pincer, c'est JSXGraph) */
let down = null, nPtr = 0;
box.addEventListener("pointerdown", e => { nPtr++; dragging = false; down = nPtr === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; }, true);
box.addEventListener("pointermove", e => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) down = null; }, true);
const up = e => {
  nPtr = Math.max(0, nPtr - 1);
  /* un point vient d'être glissé : ses nouvelles places vont dans le modèle, et la figure d'avant dans ↶ */
  if (dragging) { dragging = false; readBack(); if (pendingSnap) { H.push(pendingSnap); RE.length = 0; } pendingSnap = null; ui(); draw(); save(); }
  if (down && nPtr === 0 && performance.now() - down.t < 600) { const r = box.getBoundingClientRect(); onTap({ x: e.clientX - r.left, y: e.clientY - r.top }); }
  down = null;
};
let pendingSnap = null;
box.addEventListener("pointerup", up, true); box.addEventListener("pointercancel", () => { nPtr = 0; down = null; }, true);
/* avant un glissé de point : on garde la figure d'avant */
board.on("down", () => { pendingSnap = tool === "move" ? snap() : null; });

/* ---------- boutons ---------- */
document.querySelectorAll("[data-tool]").forEach(b => b.addEventListener("click", () => setTool(b.dataset.tool)));
$("#more").addEventListener("click", () => { const m = $("#more-list"); m.hidden = !m.hidden; ui(); draw(); });
$("#ren").addEventListener("submit", e => { e.preventDefault(); renOk(); });
$("#ren-x").addEventListener("click", () => { renClose(); say(HINT[tool]); });
$("#all").addEventListener("click", () => { F.all = !F.all; ui(); draw(); save(); say(F.all ? "Toutes les mesures : celles qui tiennent. 🔍 ou zoomer : les autres." : "Seulement les angles coloriés."); });
$("#undo").addEventListener("click", () => { if (!H.length) return; renClose(); RE.push(snap()); F = JSON.parse(H.pop()); focus = null; sel = null; build(); ui(); });
$("#redo").addEventListener("click", () => { if (!RE.length) return; renClose(); H.push(snap()); F = JSON.parse(RE.pop()); build(); ui(); });
$("#home").addEventListener("click", () => fitAll());
$("#menu").addEventListener("click", () => { const m = $("#menu-list"); m.hidden = !m.hidden; });
document.querySelectorAll("[data-fig]").forEach(b => b.addEventListener("click", () => {
  push(); F = JSON.parse(JSON.stringify(FIGS[b.dataset.fig])); focus = null; $("#menu-list").hidden = true; build(); fitAll(false); setTool("move");
}));
window.addEventListener("resize", () => setTimeout(draw, 80));

/* départ : la figure gardée sur cet appareil, sinon celle de l'utilisateur */
try { const g = JSON.parse(localStorage.getItem(KEY) || "null"); F = g && Array.isArray(g.P) && Array.isArray(g.L) ? g : JSON.parse(JSON.stringify(FIGS.efhg)); } catch (e) { F = JSON.parse(JSON.stringify(FIGS.efhg)); }
build(); fitAll(false); setTool("move");
window.__api = { rename, erase, fitAll, zoomHidden, centerFig, small, seenPart, freeArea, setTool, onTap, scr, usr, get F() { return F; }, set F(v) { F = v; build(); }, build, draw };
