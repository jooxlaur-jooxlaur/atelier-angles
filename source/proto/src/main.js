/* Proto du Tableau : une feuille infinie (moteur JSXGraph), des outils simples, des mesures toujours lisibles.
   Ce que JSXGraph fait pour nous : points, traits, croisements, glisser au doigt, zoom 2 doigts, déplacer la feuille.
   Ce que nous faisons : les outils (barre du bas), les noms et les mesures (calque à nous, en pixels de l'écran). */
import JXG from "jsxgraph";
import { atoms, place, dist, pol, dirOf, inArc, n360, drawnSeg, boxOver, R_ARC, RAD } from "./geom.js";
import { FIGS } from "./figures.js";

const $ = s => document.querySelector(s);
const box = $("#board");
JXG.Options.text.display = "internal";
const board = JXG.JSXGraph.initBoard("board", {
  boundingbox: [-1, 8, 11, -1], keepAspectRatio: true, axis: false, showCopyright: false, showNavigation: false,
  pan: { enabled: true, needShift: false, needTwoFingers: false },
  zoom: { enabled: true, wheel: true, needShift: false, pinch: true, pinchHorizontal: false, pinchVertical: false, min: 0.05, max: 40, factorX: 1.15, factorY: 1.15 },
  resize: { enabled: true, throttle: 60 }, precision: { touch: 24, mouse: 6, pen: 6, hasPoint: 6 }, showInfobox: false,
});
board.create("grid", [], { majorStep: 1, minorElements: 0, strokeColor: "#c9d8ef", strokeOpacity: 1, strokeWidth: 1, highlight: false });

/* ---------- le modèle (ce qu'on enregistre, ce qu'on annule) ---------- */
/* P : {n, t:"f", x, y} libre · {n, t:"o", l, x, y} sur un trait · {n, t:"x", a, b} au croisement ; L : {id, k:"seg"|"line"|"ray", p, q} */
let F = { P: [], L: [], mk: {}, all: true };
const H = [], RE = [];
const snap = () => JSON.stringify(F);
const push = () => { H.push(snap()); if (H.length > 80) H.shift(); RE.length = 0; ui(); };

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
      if (!E[o.p] || !E[o.q]) { todo.push(it); continue; }
      const st = { strokeColor: INK, strokeWidth: 2.4, highlight: false, fixed: true, straightFirst: o.k === "line", straightLast: o.k !== "seg" };
      el = board.create(o.k === "seg" ? "segment" : "line", [E[o.p], E[o.q]], st);
    } else {
      const pst = { name: "", withLabel: false, face: "x", size: 5, strokeColor: INK, fillColor: INK, strokeWidth: 2.6, highlight: false, showInfobox: false };
      if (o.t === "f") el = board.create("point", [o.x, o.y], pst);
      else if (o.t === "o") { if (!E[o.l]) { todo.push(it); continue; } el = board.create("glider", [o.x, o.y, E[o.l]], pst); }
      else if (o.t === "x") { if (!E[o.a] || !E[o.b]) { todo.push(it); continue; } el = board.create("intersection", [E[o.a], E[o.b], 0], { ...pst, alwaysIntersect: false }); }
      if (el) el.on("drag", () => { dragging = true; });
    }
    if (el) { E[o.n || o.id] = el; made.push(el); }
  }
  board.unsuspendUpdate(); setFixed(); draw();
}
const okPt = el => el && isFinite(el.X()) && isFinite(el.Y());
/* après un glissé : les nouvelles places vont dans le modèle */
function readBack() { for (const p of F.P) { const e = E[p.n]; if ((p.t === "f" || p.t === "o") && okPt(e)) { p.x = +e.X().toFixed(3); p.y = +e.Y().toFixed(3); } } }

/* ---------- ce que l'écran montre (en pixels) ---------- */
const scr = (x, y) => ({ x: board.origin.scrCoords[1] + x * board.unitX, y: board.origin.scrCoords[2] - y * board.unitY });
const usr = (sx, sy) => ({ x: (sx - board.origin.scrCoords[1]) / board.unitX, y: (board.origin.scrCoords[2] - sy) / board.unitY });
function scene() {
  const pts = F.P.filter(p => okPt(E[p.n])).map(p => ({ n: p.n, ...scr(E[p.n].X(), E[p.n].Y()) }));
  const lines = F.L.filter(L => okPt(E[L.p]) && okPt(E[L.q])).map(L => ({
    id: L.id, k: L.k, p: scr(E[L.p].X(), E[L.p].Y()), q: scr(E[L.q].X(), E[L.q].Y()),
    on: F.P.filter(p => p.n === L.p || p.n === L.q || (p.t === "o" && p.l === L.id) || (p.t === "x" && (p.a === L.id || p.b === L.id))).map(p => p.n).filter(n => okPt(E[n])),
  }));
  return { pts, lines };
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
  document.querySelectorAll("[data-avoid]").forEach(e => { if (e.hidden || !e.offsetParent) return; const b = e.getBoundingClientRect(); o.push({ x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2, w: b.width + 6, h: b.height + 6 }); });
  return { W, H, o };
}
function draw() {
  const sc = scene(), at = atoms(sc), chip = $("#chip"), run = () => { const av = avoid(); return place(sc, at, { W: av.W, H: av.H, avoid: av.o, marks: F.mk, focus, all: F.all }); };
  /* la pastille « mesures cachées » prend de la place : si elle apparaît (ou part), on replace tout */
  let res = run();
  if (!!res.hidden.length === chip.hidden) { chip.hidden = !res.hidden.length; res = run(); }
  /* sans elle, il en manquait ; avec elle, on la garde (la cacher ensuite ne fait que libérer de la place) */
  if (res.hidden.length && chip.hidden) { chip.hidden = false; res = run(); }
  last = { sc, at, res };
  let arcs = "", labs = "";
  /* angles coloriés : secteur plein ; mesures montrées : leur arc, de la couleur de leur nombre */
  for (const a of at) { const m = F.mk[a.key]; if (m) arcs += `<path class="wedge k-${m}" d="M${R2(a.V.x)} ${R2(a.V.y)}L${arcPath(a.V, R_ARC + 4, a.a, a.span).slice(1)}Z"/>`; }
  for (const m of res.meas) { const a = m.a, r = F.mk[a.key] ? R_ARC + 4 : R_ARC; arcs += `<path class="arc k-${m.c}" d="${arcPath(a.V, r, a.a, a.span)}"/>`; }
  if (focus) { const p = sc.pts.find(q => q.n === focus); if (p) arcs += `<circle class="focus" cx="${R2(p.x)}" cy="${R2(p.y)}" r="14"/>`; }
  for (const m of res.meas) labs += `<text class="meas k-${m.c}" x="${R2(m.x)}" y="${R2(m.y)}" data-key="${esc(m.key)}">${esc(m.t)}</text>`;
  for (const n of res.names) labs += `<text class="name" x="${R2(n.x)}" y="${R2(n.y)}">${esc(n.n)}</text>`;
  gArc.innerHTML = arcs; gLab.innerHTML = labs;
  /* ce qui ne tient pas : un bouton qui zoome là où ça se cache (on n'a pas besoin de savoir pincer) */
  const nh = res.hidden.length;
  chip.hidden = !nh; if (nh) chip.innerHTML = `🔍 Voir ${nh > 1 ? "les" : "la"} <b>${nh}</b> mesure${nh > 1 ? "s" : ""} cachée${nh > 1 ? "s" : ""}`;
  window.__proto = { F, last, board, focus, E };
}
const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
board.on("update", redraw); board.on("boundingbox", redraw);

/* ---------- voir toute la figure / zoomer sur ce qui se cache ---------- */
function viewTo(bx, animate = true) {
  /* bx : boîte de la figure en coordonnées de la feuille ; on la met dans la place libre (entre les barres) */
  const av = avoid(), top = 64, bot = av.H - ($("#bar").offsetHeight + $("#hint").offsetHeight + 24), lw = 16, rw = av.W - 16;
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
  const av = avoid(), aw = av.W - 32, ah = av.H - 64 - ($("#bar").offsetHeight + $("#hint").offsetHeight + 60);
  const u = Math.min(420, Math.max(board.unitX * 1.4, 110 / dmin)), vw = aw / u, vh = ah / u;
  const vs = [P0, ...also.map(n => E[n])].filter(e => okPt(e) && Math.abs(e.X() - P0.X()) < vw / 2 && Math.abs(e.Y() - P0.Y()) < vh / 2);
  const cx = vs.reduce((s, e) => s + e.X(), 0) / vs.length, cy = vs.reduce((s, e) => s + e.Y(), 0) / vs.length;
  viewTo({ x1: cx - vw / 2, x2: cx + vw / 2, y1: cy - vh / 2, y2: cy + vh / 2 });
}
function zoomHidden() {
  const hid = last.res && last.res.hidden; if (!hid || !hid.length) return;
  /* le coin où il en manque le plus, et les autres sommets à mesures cachées qui tiennent dans l'écran avec lui */
  const cnt = {}; hid.forEach(a => { cnt[a.v] = (cnt[a.v] || 0) + 1; });
  const vs = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
  zoomOn(vs[0], vs.slice(1));
}

/* ---------- les outils ---------- */
let tool = "move", sel = null, dragging = false;
const HINT = {
  move: "Glisse un point. Touche-le : ses angles.",
  point: "Touche la feuille : un point.",
  seg: "Touche 2 points : un segment.",
  line: "Touche 2 points : une droite.",
  angle: "Touche un angle près du sommet : il se colorie.",
};
function setFixed() { for (const p of F.P) { const e = E[p.n]; if (e && p.t !== "x") e.setAttribute({ fixed: tool !== "move" }); } }
function say(t) { const h = $("#hint"); h.textContent = t; }
function ui() {
  document.querySelectorAll("[data-tool]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tool === tool)));
  $("#all").setAttribute("aria-pressed", String(!!F.all));
  $("#undo").disabled = !H.length; $("#redo").disabled = !RE.length;
}
function setTool(t) { tool = t; sel = null; setFixed(); say(HINT[t]); ui(); draw(); }
const nextName = () => { const used = new Set(F.P.map(p => p.n)); for (let k = 0; k < 9; k++) for (let i = 0; i < 26; i++) { const n = String.fromCharCode(65 + i) + (k ? k : ""); if (!used.has(n)) return n; } return "P"; };
const newLid = () => { let i = 1; while (F.L.some(l => l.id === "l" + i)) i++; return "l" + i; };

/* ce qui est sous le doigt (en pixels) */
function hitPoint(p, r = 22) { let best = null, bd = r; for (const q of last.sc.pts) { const d = dist(p, q); if (d < bd) { bd = d; best = q.n; } } return best; }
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
function speak(t) { try { const u = new SpeechSynthesisUtterance(t); u.lang = "fr-FR"; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* pas de voix : rien */ } }
function onTap(p) {
  if (tool === "move") { const m = hitMeas(p); if (m) { speak(m.t === "?" ? "Angle à trouver" : m.a.val + " degrés"); flash(m.key); return; } }
  if (tool === "move") {
    const h = hitPoint(p); focus = h && h !== focus ? h : null; say(focus ? `Les angles de ${focus}. Touche ailleurs pour revenir.` : HINT.move); draw();
    /* ses angles ne tiennent pas à ce zoom : la feuille s'approche de lui (comme une loupe), ⌂ ramène toute la figure */
    if (focus && last.res.meas.some(m => m.a.v === focus && m.forced)) zoomOn(focus);
    return;
  }
  if (tool === "point") { push(); const n = pointAt(p); build(); say(`Point ${n}.`); return; }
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
  if (dragging) { dragging = false; readBack(); if (pendingSnap) { H.push(pendingSnap); RE.length = 0; } pendingSnap = null; ui(); draw(); }
  if (down && nPtr === 0 && performance.now() - down.t < 600) { const r = box.getBoundingClientRect(); onTap({ x: e.clientX - r.left, y: e.clientY - r.top }); }
  down = null;
};
let pendingSnap = null;
box.addEventListener("pointerup", up, true); box.addEventListener("pointercancel", () => { nPtr = 0; down = null; }, true);
/* avant un glissé de point : on garde la figure d'avant */
board.on("down", () => { pendingSnap = tool === "move" ? snap() : null; });

/* ---------- boutons ---------- */
document.querySelectorAll("[data-tool]").forEach(b => b.addEventListener("click", () => setTool(b.dataset.tool)));
$("#all").addEventListener("click", () => { F.all = !F.all; ui(); draw(); say(F.all ? "Toutes les mesures : celles qui tiennent. Zoome pour voir les autres." : "Seulement les angles coloriés."); });
$("#undo").addEventListener("click", () => { if (!H.length) return; RE.push(snap()); F = JSON.parse(H.pop()); focus = null; sel = null; build(); ui(); });
$("#redo").addEventListener("click", () => { if (!RE.length) return; H.push(snap()); F = JSON.parse(RE.pop()); build(); ui(); });
$("#home").addEventListener("click", () => fitAll());
$("#chip").addEventListener("click", zoomHidden);
$("#menu").addEventListener("click", () => { const m = $("#menu-list"); m.hidden = !m.hidden; });
document.querySelectorAll("[data-fig]").forEach(b => b.addEventListener("click", () => {
  push(); F = JSON.parse(JSON.stringify(FIGS[b.dataset.fig])); focus = null; $("#menu-list").hidden = true; build(); fitAll(false); ui();
}));
window.addEventListener("resize", () => setTimeout(draw, 80));

/* départ : la figure de l'utilisateur */
F = JSON.parse(JSON.stringify(FIGS.efhg));
build(); fitAll(false); setTool("move");
window.__api = { fitAll, zoomHidden, setTool, onTap, scr, usr, get F() { return F; }, set F(v) { F = v; build(); }, build, draw };
