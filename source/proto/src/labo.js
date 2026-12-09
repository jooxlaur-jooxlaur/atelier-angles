/* Labo des gestes (proto/labo.html). Étape 2 de source/tableau-v2.md ; le plan : source/labo-gestes.md.
   Une page à part : on essaie 2 façons de toucher sur 8 défis, et la page compte tout seule.
   - Façon A : toucher un objet le choisit, puis on le glisse ; glisser un objet pas choisi déplace la feuille.
   - Façon B : glisser un objet le déplace tout de suite ; glisser dans le vide déplace la feuille.
   SVG simple, sans JSXGraph : ici on veut tenir et mesurer chaque geste (seuils en mm), pas construire des figures justes.
   Rien n'est envoyé : les résultats sont un texte à copier. */

const KEY = "labo-gestes";
const $ = s => document.querySelector(s);
const coarse = matchMedia("(pointer: coarse)").matches;
const PXMM = coarse ? 6.3 : 3.8;            // 1 mm en px CSS, estimé (toucher : tablettes et téléphones ; sinon : écran d'ordinateur)
const mm = v => v * PXMM;
const now = () => performance.now();
const TAU = 2 * Math.PI;
const norm = a => ((a % TAU) + TAU) % TAU;
const deg = r => r * 180 / Math.PI;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const f1 = v => (Math.round(v * 10) / 10).toString().replace(".", ",");

/* ---------- l'état gardé (rien de l'élève : des figures et des compteurs) ---------- */
const D0 = { facon: "A", defi: 0, set: { grab: 4, att: 4, fig2: false }, res: { A: {}, B: {} }, fig: null, view: null, prog: null };
let S = load();
function load() {
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.set) return { ...D0, ...o, set: { ...D0.set, ...o.set }, res: { A: {}, B: {}, ...o.res } }; } catch (e) { /* rien */ }
  return JSON.parse(JSON.stringify(D0));
}
let saveT = 0;
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 120); }
function saveNow() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* stockage plein ou interdit : le labo marche quand même */ } }

/* ---------- la figure : points {id,n,x,y,on:{l,t}|null}, traits {id,a,b,k,nm}, angles montrés {v,r1,r2} ---------- */
const pt = id => S.fig.P.find(p => p.id === id);
const ln = id => S.fig.L.find(l => l.id === id);
const nid = k => k + (++S.fig.c);
const ext = k => k === "seg" ? [0, 1] : k === "ray" ? [0, Infinity] : [-Infinity, Infinity];
const clampT = (L, t) => { const [lo, hi] = ext(L.k); return Math.max(lo, Math.min(hi, t)); };
function proj(L, q) { const a = pt(L.a), b = pt(L.b), dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1; return ((q.x - a.x) * dx + (q.y - a.y) * dy) / l2; }
function at(L, t) { const a = pt(L.a), b = pt(L.b); return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }
function distL(L, q) { const c = at(L, clampT(L, proj(L, q))); return Math.hypot(q.x - c.x, q.y - c.y); }
const lenL = L => { const a = pt(L.a), b = pt(L.b); return Math.hypot(b.x - a.x, b.y - a.y) || 1; };
const dirL = L => { const a = pt(L.a), b = pt(L.b); return Math.atan2(b.y - a.y, b.x - a.x); };
/* un point accroché suit son trait (plusieurs tours : un trait peut avoir un bout accroché à un autre trait) */
function settle() { for (let k = 0; k < 6; k++) for (const p of S.fig.P) if (p.on) { const L = ln(p.on.l); if (!L) { p.on = null; continue; } const c = at(L, p.on.t); p.x = c.x; p.y = c.y; } }
/* le trait L dépend-il du point pid ? (on n'accroche jamais un point à un trait qui le suit : pas de boucle) */
function lineDeps(L, pid, d = 0) { if (!L || d > 10) return false; return [L.a, L.b].some(e => e === pid || (pt(e) && pt(e).on && lineDeps(ln(pt(e).on.l), pid, d + 1))); }
function putPt(p, q) { if (p.on) { const L = ln(p.on.l); p.on.t = clampT(L, proj(L, q)); } else { p.x = q.x; p.y = q.y; } }
function nextName() { const used = new Set(S.fig.P.map(p => p.n)); for (const c of "ABCDEFGHJKLMNPQRSTUVWXYZ") if (!used.has(c)) return c; return "Z" + S.fig.c; }
function cleanup() {
  const ids = new Set(S.fig.P.map(p => p.id));
  S.fig.L = S.fig.L.filter(L => ids.has(L.a) && ids.has(L.b));
  for (const p of S.fig.P) if (p.on && !ln(p.on.l)) p.on = null;
  const V = new Map(verts().map(v => [v.key, v]));
  S.fig.A = S.fig.A.filter(A => { const v = V.get(A.v); return v && v.rays.some(r => r.id === A.r1) && v.rays.some(r => r.id === A.r2); });
}

/* ---------- la vue : écran = monde × s + (tx, ty) ---------- */
const scr = q => ({ x: q.x * S.view.s + S.view.tx, y: q.y * S.view.s + S.view.ty });
const wld = q => ({ x: (q.x - S.view.tx) / S.view.s, y: (q.y - S.view.ty) / S.view.s });
function area() {   // la place libre : sous le haut, au-dessus de la barre
  const t = $("#top").getBoundingClientRect(), b = $("#bar").getBoundingClientRect();
  return { l: 8, r: innerWidth - 8, t: t.bottom + 8, b: b.top - 8 };
}
function bboxW(ids) { const P = ids ? ids.map(pt) : S.fig.P; if (!P.length) return null; const xs = P.map(p => p.x), ys = P.map(p => p.y); return { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) }; }
function fitTo(bb, A, top) {
  if (!bb) { S.view = { s: 1, tx: (A.l + A.r) / 2 - 200, ty: (A.t + A.b) / 2 - 150 }; return; }
  const m = 36, w = Math.max(bb.r - bb.l, 40), h = Math.max(bb.b - bb.t, 40);
  const s = Math.max(0.3, Math.min((A.r - A.l - 2 * m) / w, (A.b - A.t - 2 * m) / h, 2.2));
  S.view = { s, tx: (A.l + A.r) / 2 - (bb.l + bb.r) / 2 * s, ty: top ? A.t + m - bb.t * s : (A.t + A.b) / 2 - (bb.t + bb.b) / 2 * s };
}
function zoomAt(c, k) { const w = wld(c), s = Math.max(0.2, Math.min(8, S.view.s * k)); S.view = { s, tx: c.x - w.x * s, ty: c.y - w.y * s }; }

/* ---------- géométrie à l'écran ---------- */
function lineScr(L) {
  const a = scr(pt(L.a)), b = scr(pt(L.b)), dx = b.x - a.x, dy = b.y - a.y, W = innerWidth, H = innerHeight, m = 30;
  let [lo, hi] = ext(L.k), t0 = -1e9, t1 = 1e9;
  for (const [p, q, mn, mx] of [[a.x, dx, -m, W + m], [a.y, dy, -m, H + m]]) {
    if (Math.abs(q) < 1e-9) { if (p < mn || p > mx) return null; continue; }
    let u = (mn - p) / q, v = (mx - p) / q; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v);
  }
  lo = Math.max(lo, t0); hi = Math.min(hi, t1); if (lo > hi) return null;
  return { a: { x: a.x + dx * lo, y: a.y + dy * lo }, b: { x: a.x + dx * hi, y: a.y + dy * hi } };
}
function dSeg(q, a, b) { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / l2)); return Math.hypot(q.x - a.x - dx * t, q.y - a.y - dy * t); }
const inR = (q, r) => q.x >= r.l && q.x <= r.r && q.y >= r.t && q.y <= r.b;

/* les sommets : chaque point où passent des traits, et chaque croisement de 2 traits sans point ; leurs demi-droites, rangées par direction */
function onLine(L, q) { if (distLine(L, q) > 0.02) return null; const t = proj(L, q), [lo, hi] = ext(L.k); return t >= lo - 1e-6 && t <= hi + 1e-6 ? t : null; }
function distLine(L, q) { const a = pt(L.a), b = pt(L.b), dx = b.x - a.x, dy = b.y - a.y; return Math.abs((q.x - a.x) * dy - (q.y - a.y) * dx) / (Math.hypot(dx, dy) || 1); }
function raysAt(q) {
  const r = [];
  for (const L of S.fig.L) {
    const t = onLine(L, q); if (t === null) continue; const a = dirL(L), [lo, hi] = ext(L.k), e = 1e-4 * (1 + Math.abs(t));
    if (hi > t + e) r.push({ id: L.id + "+", a: norm(a), l: L.id });
    if (lo < t - e) r.push({ id: L.id + "-", a: norm(a + Math.PI), l: L.id });
  }
  return r.sort((x, y) => x.a - y.a);
}
function verts() {
  const out = [];
  for (const p of S.fig.P) { const rays = raysAt(p); if (rays.length >= 2) out.push({ key: "P:" + p.id, x: p.x, y: p.y, rays, p: p.id }); }
  const L = S.fig.L;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const A = pt(L[i].a), B = pt(L[i].b), C = pt(L[j].a), D = pt(L[j].b), d1 = { x: B.x - A.x, y: B.y - A.y }, d2 = { x: D.x - C.x, y: D.y - C.y }, den = d1.x * d2.y - d1.y * d2.x;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((C.x - A.x) * d2.y - (C.y - A.y) * d2.x) / den, u = ((C.x - A.x) * d1.y - (C.y - A.y) * d1.x) / den, [l1, h1] = ext(L[i].k), [l2, h2] = ext(L[j].k);
    if (t < l1 - 1e-6 || t > h1 + 1e-6 || u < l2 - 1e-6 || u > h2 + 1e-6) continue;
    const X = { x: A.x + d1.x * t, y: A.y + d1.y * t };
    if (out.some(v => Math.hypot(v.x - X.x, v.y - X.y) < 0.5)) continue;
    const rays = raysAt(X); if (rays.length >= 2) out.push({ key: "X:" + L[i].id + "|" + L[j].id, x: X.x, y: X.y, rays });
  }
  return out;
}
const sweep = (v, A) => { const r1 = v.rays.find(r => r.id === A.r1), r2 = v.rays.find(r => r.id === A.r2); return r1 && r2 ? { a1: r1.a, sw: norm(r2.a - r1.a) } : null; };

/* toucher dans un angle : près d'un sommet (entre la zone du point et 15 mm), dans l'ouverture entre 2 demi-droites voisines (moins de 180°) */
function angleAt(q) {
  let best = null;
  for (const v of verts()) {
    const s = scr(v), d = Math.hypot(q.x - s.x, q.y - s.y);
    if (d < mm(S.set.grab) * 0.8 || d > mm(15) || (best && best.d < d)) continue;
    const th = norm(Math.atan2(q.y - s.y, q.x - s.x)), R = v.rays;
    for (let i = 0; i < R.length; i++) { const r1 = R[i], r2 = R[(i + 1) % R.length], sw = norm(r2.a - r1.a) || TAU;
      if (norm(th - r1.a) < sw && sw < Math.PI - 1e-3) best = { d, v, r1: r1.id, r2: r2.id }; }
  }
  return best;
}
const akey = A => (A.v.key || A.v) + "|" + A.r1 + "|" + A.r2;
/* « Le grand angle » : on va jusqu'à la demi-droite d'après (ou d'avant), tant que ça ne dépasse pas 180° */
function bigger(A) {
  const v = verts().find(x => x.key === A.v); if (!v) return null; const R = v.rays, i2 = R.findIndex(r => r.id === A.r2), i1 = R.findIndex(r => r.id === A.r1); if (i1 < 0 || i2 < 0) return null;
  const r1 = R[i1], n2 = R[(i2 + 1) % R.length], p1 = R[(i1 - 1 + R.length) % R.length];
  if (n2.id !== A.r1 && norm(n2.a - r1.a) <= Math.PI + 1e-3) return { ...A, r2: n2.id };
  if (p1.id !== A.r2 && norm(R[i2].a - p1.a) <= Math.PI + 1e-3) return { ...A, r1: p1.id };
  return null;
}

/* ---------- la figure entière : ce qui est relié au trait touché ---------- */
function comp(seed) {
  const Ls = new Set([seed]), Ps = new Set(); let grew = true;
  while (grew) {
    grew = false;
    for (const L of S.fig.L) if (Ls.has(L.id)) for (const e of [L.a, L.b]) if (!Ps.has(e)) { Ps.add(e); grew = true; }
    for (const p of S.fig.P) { if (p.on && Ls.has(p.on.l) && !Ps.has(p.id)) { Ps.add(p.id); grew = true; } if (p.on && Ps.has(p.id) && !Ls.has(p.on.l)) { Ls.add(p.on.l); grew = true; } }
    for (const L of S.fig.L) if (!Ls.has(L.id) && (Ps.has(L.a) || Ps.has(L.b))) { Ls.add(L.id); grew = true; }
  }
  return { L: [...Ls], P: [...Ps] };
}
const baseOf = ids => Object.fromEntries(ids.map(id => [id, { x: pt(id).x, y: pt(id).y }]));
/* bouger sans déformer : tourner de th autour de c, puis glisser de d (les points accrochés suivent leur trait) */
function rigid(ids, base, c, th, d) {
  const cs = Math.cos(th), sn = Math.sin(th);
  for (const id of ids) { const p = pt(id), b = base[id]; if (!p || !b) continue; const x = b.x - c.x, y = b.y - c.y; putPt(p, { x: c.x + x * cs - y * sn + d.x, y: c.y + x * sn + y * cs + d.y }); }
  settle();
}

/* ---------- annuler / remettre ---------- */
let undo = [], redo = [];
const snap = () => JSON.stringify({ P: S.fig.P, L: S.fig.L, A: S.fig.A, c: S.fig.c });
function restore(str) { const o = JSON.parse(str); S.fig.P = o.P; S.fig.L = o.L; S.fig.A = o.A; S.fig.c = o.c; }
function push(before) { if (before === snap()) return false; undo.push(before); if (undo.length > 100) undo.shift(); redo = []; return true; }

/* ---------- les 8 défis ---------- */
const P0 = (n, x, y) => ({ id: "p" + n, n, x, y, on: null });
const L0 = (id, a, b, k = "line", nm) => ({ id, a: "p" + a, b: "p" + b, k, ...(nm ? { nm } : {}) });
const FIG = {
  vide: () => ({ P: [], L: [], A: [], c: 0 }),
  croix: () => ({ P: [P0("A", 60, 80), P0("B", 340, 230), P0("C", 60, 230), P0("D", 340, 70)], L: [L0("l1", "A", "B"), L0("l2", "C", "D")], A: [], c: 10 }),
  pd: on => ({ P: [P0("A", 40, 220), P0("B", 360, 170), { ...P0("P", 170, 70), ...(on ? { on: { l: "d", t: 0.45 } } : {}) }], L: [L0("d", "A", "B", "line", "(d)")], A: [], c: 10 }),
  d: () => ({ P: [P0("A", 70, 210), P0("B", 330, 110)], L: [L0("d", "A", "B", "line", "(d)")], A: [], c: 10 }),
  dm: () => ({ P: [P0("A", 40, 230), P0("B", 360, 210), P0("M", 210, 90)], L: [L0("d", "A", "B", "line", "(d)")], A: [], c: 10 }),
  tri: () => ({ P: [P0("A", 40, 230), P0("B", 220, 240), P0("C", 110, 90), P0("E", 300, 60), P0("F", 390, 170)], L: [L0("l1", "A", "B", "seg"), L0("l2", "B", "C", "seg"), L0("l3", "C", "A", "seg"), L0("d", "E", "F", "line", "(d)")], A: [], c: 10 }),
  /* la figure de l'utilisateur (capture du 8 décembre) : la plus chargée */
  efhg: () => {
    const c = { A: [55, 235], B: [315, 220], C: [218, 42], E: [318, 70], F: [372, 68], G: [322, 118], H: [362, 120], D: [350, 190] };
    return { P: Object.entries(c).map(([n, [x, y]]) => P0(n, x, y)), L: "AB BC CA EF FH HD DG GE GH EH FG".split(" ").map((s, i) => L0("l" + (i + 1), s[0], s[1], "seg")), A: [], c: 20 };
  },
};
const triLen = () => ["l1", "l2", "l3"].map(id => ln(id) ? lenL(ln(id)) : 0);
const ptRect = id => { const p = pt(id); if (!p) return null; const s = scr(p); return { l: s.x - 22, r: s.x + 22, t: s.y - 22, b: s.y + 22 }; };
const vRect = key => { const v = verts().find(x => x.key === key) || verts()[0]; if (!v) return null; const s = scr(v); return { l: s.x - 44, r: s.x + 44, t: s.y - 44, b: s.y + 44 }; };
const lnRect = id => { const L = ln(id); if (!L) return null; const c = lineScr(L); if (!c) return null; const m = { x: (c.a.x + c.b.x) / 2, y: (c.a.y + c.b.y) / 2 }; return { l: m.x - 40, r: m.x + 40, t: m.y - 30, b: m.y + 30 }; };
const figRect = ids => { const bb = bboxW(ids); if (!bb) return null; const a = scr({ x: bb.l, y: bb.t }), b = scr({ x: bb.r, y: bb.b }); return { l: a.x - 16, r: b.x + 16, t: a.y - 16, b: b.y + 16 }; };
const btnRect = t => { const r = $(`#bar [data-t="${t}"]`).getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
const lineThrough = id => S.fig.L.some(L => { const M = pt(id); return M && onLine(L, M) !== null; });

const DEFIS = [
  { k: "croise", titre: "2 droites qui se coupent", fig: "vide", steps: ["1re droite", "2e droite qui la coupe"],
    txt: () => "Touche « Droite » ici, puis 2 endroits de la feuille (ou glisse de l'un à l'autre). Puis une 2e droite qui coupe la 1re.",
    anchor: () => btnRect("droite"),
    st: P => { P.steps[0] = S.fig.L.length >= 1; P.steps[1] = S.fig.L.length >= 2 && verts().some(v => v.rays.length >= 4); } },
  { k: "angle", titre: "Montrer un angle, puis le cacher", fig: "croix", steps: ["Angle montré", "Angle caché"],
    txt: () => "Touche à l'intérieur d'un angle, près de la croisée : il se montre. Touche-le encore : il se cache.",
    anchor: () => vRect(verts().find(v => v.key.startsWith("X:"))?.key),
    on: (t, d, P) => { if (t === "angShow") P.steps[0] = true; if (t === "angHide" && P.steps[0]) P.steps[1] = true; } },
  { k: "accroche", titre: "Accrocher un point à une droite", fig: "pd", steps: ["P posé sur (d)", "P glissé le long de (d)"],
    txt: f => f === "A" ? "Touche le point P, puis glisse-le jusqu'à la droite (d). Elle s'allume : lâche. Puis fais glisser P le long de (d)."
      : "Glisse le point P jusqu'à la droite (d). Elle s'allume : lâche. Puis fais glisser P le long de (d).",
    anchor: () => ptRect("pP"),
    on: (t, d, P) => { if (t === "attach" && d.id === "pP") P.steps[0] = true; if (t === "slide" && d.id === "pP" && P.steps[0] && d.mm > 6) P.steps[1] = true; } },
  { k: "decroche", titre: "Décrocher le point", fig: "pd1", steps: ["P décroché de (d)"],
    txt: () => "P est accroché à (d). Décroche-le : touche P, sa bulle propose « Décrocher ». Ou tire-le loin de la droite.",
    anchor: () => ptRect("pP"),
    on: (t, d, P) => { if (t === "detach" && d.id === "pP") { P.steps[0] = true; P.notes.decrocher = d.how; } } },
  { k: "droite", titre: "Déplacer une droite, puis la tourner", fig: "d", steps: ["(d) déplacée sans tourner", "(d) tournée"],
    txt: f => (f === "A" ? "Touche la droite (d), puis glisse-la par le milieu : elle se déplace sans tourner." : "Glisse la droite (d) par le milieu : elle se déplace sans tourner.")
      + " Puis tourne-la : 2 doigts dessus, ou le rond ↻ (il vient quand on la touche).",
    anchor: () => lnRect("d"),
    on: (t, d, P) => { if (t === "movL" && d.id === "d" && d.mm > 6 && d.rot < 2) P.steps[0] = true; if (t === "rotL" && d.id === "d" && d.rot > 8) { P.steps[1] = true; P.notes.tourner = d.how; } } },
  { k: "passe", titre: "Faire passer une droite par un point", fig: "dm", steps: ["(d) passe par M"],
    txt: f => (f === "A" ? "Touche la droite (d), puis glisse-la jusqu'au point M." : "Glisse la droite (d) jusqu'au point M.") + " Elle s'allume près de M : lâche, elle s'accroche à lui.",
    anchor: () => ptRect("pM"),
    on: (t, d, P) => { if (t === "thru") P.notes.comment = "droite glissée"; if (t === "line" && d.ends && d.ends.includes("pM")) P.notes.comment = "nouvelle droite depuis M"; if (t === "attach" && d.id === "pM") P.notes.comment = "M glissé sur la droite"; },
    st: P => { P.steps[0] = lineThrough("pM"); } },
  { k: "figure", titre: "Déplacer, puis tourner une figure entière", fig: "tri", steps: ["Triangle déplacé", "Triangle tourné"],
    txt: () => "Déplace le triangle ABC en entier, puis tourne-le. Touche un de ses côtés : sa bulle propose « Toute la figure »." + (S.set.fig2 ? " Ou pose 2 doigts sur un côté." : ""),
    anchor: () => figRect(["pA", "pB", "pC"]),
    on: (t, d, P) => { if (t === "movG" || t === "rotG") P.notes.figure = d.how; },
    st: P => {
      const L = triLen(), same = L.every((v, i) => Math.abs(v - P.base.len[i]) < 0.01 * P.base.len[i]); if (!same) return;
      const g = ["pA", "pB", "pC"].map(pt), cx = (g[0].x + g[1].x + g[2].x) / 3, cy = (g[0].y + g[1].y + g[2].y) / 3;
      if (Math.hypot(cx - P.base.cx, cy - P.base.cy) * S.view.s > mm(6)) P.steps[0] = true;
      if (Math.abs(deg(Math.asin(Math.sin(dirL(ln("l1")) - P.base.dir)))) > 8 || Math.cos(dirL(ln("l1")) - P.base.dir) < 0) P.steps[1] = true;
    } },
  { k: "feuille", titre: "La feuille, puis le zoom", fig: "efhg", steps: ["Feuille déplacée : 0 sur 5", "Zoom"],
    txt: f => (f === "A" ? "Déplace la feuille 5 fois sans rien bouger : glisse n'importe où, même sur un point."
      : "Déplace la feuille 5 fois sans rien bouger : glisse dans les vides (un point ou un trait sous le doigt bougerait).")
      + " Puis zoome à 2 doigts (ou la molette).",
    anchor: () => { const r = figRect(); return r && { l: (r.l + r.r) / 2 - 10, r: (r.l + r.r) / 2 + 10, t: r.t + 4, b: r.t + 16 }; },   // la consigne parle de toute la feuille : au-dessus de la figure
    on: (t, d, P) => { if (t === "pan") { P.pans = (P.pans || 0) + 1; P.steps[0] = P.pans >= 5; } if (t === "zoom") P.steps[1] = true; if (t === "moved") P.err++; },
    lab: (P, i) => i === 0 ? `Feuille déplacée : ${Math.min(P.pans || 0, 5)} sur 5` : null },
];

/* ---------- démarrer un défi ---------- */
function start(i, keepView) {
  S.defi = Math.max(0, Math.min(DEFIS.length - 1, i));
  const D = DEFIS[S.defi];
  S.fig = D.fig === "pd1" ? FIG.pd(true) : D.fig === "pd" ? FIG.pd(false) : FIG[D.fig]();
  settle(); undo = []; redo = []; sel = null; tool = null; first = null; hl = null; preview = null;
  S.prog = { k: D.k, steps: D.steps.map(() => false), t0: null, touch: 0, undo: 0, err: 0, notes: {}, done: false, base: {} };
  hideBub(); hideMsg(); bar();
  layout(!keepView);
  if (D.k === "figure") { const g = ["pA", "pB", "pC"].map(pt); S.prog.base = { len: triLen(), cx: (g[0].x + g[1].x + g[2].x) / 3, cy: (g[0].y + g[1].y + g[2].y) / 3, dir: dirL(ln("l1")) }; }
  save(); pulse();
}
/* la figure dans la place libre, sous la carte (la carte va ensuite à côté de ce dont elle parle) */
function layout(fit) {
  drawCard();
  const A = area(), c = $("#card").getBoundingClientRect();
  if (fit) { const A2 = { ...A, t: Math.min(A.t + c.height + 10, A.b - 160) }; fitTo(bboxW(), A2, true); }
  render(); placeCard();
}

/* ---------- la carte du défi ---------- */
function drawCard() {
  const D = DEFIS[S.defi], P = S.prog, el = $("#card"), f = S.facon;
  const steps = D.steps.map((s, i) => `<li class="${P.steps[i] ? "ok" : ""}">${esc((D.lab && D.lab(P, i)) || s)}</li>`).join("");
  el.classList.toggle("done", P.done); el.classList.toggle("mini", !!P.mini && !P.done);
  /* repliée dès qu'on agit : la consigne a été lue, il reste le titre et où on en est (elle se rouvre d'un toucher) */
  if (P.mini && !P.done) { el.innerHTML = `<p class="k">Défi ${S.defi + 1} sur ${DEFIS.length} · ${esc(D.titre)}</p><div class="mrow"><ol>${steps}</ol><button data-c="open">Consigne</button></div>`; return; }
  el.innerHTML = `<p class="k">Défi ${S.defi + 1} sur ${DEFIS.length} · façon ${f}</p><p class="t">${esc(D.titre)}</p>`
    + (P.done ? `<p class="yes">C'est fait ✓</p>` : `<p class="h">${esc(D.txt(f))}</p>`)
    + `<ol>${steps}</ol><div class="row">`
    + (P.done ? `<button class="go" data-c="next">${S.defi < DEFIS.length - 1 ? "Défi suivant" : "Voir les résultats"}</button><button data-c="again">Refaire ce défi</button>`
      : `<button data-c="again">Recommencer</button><button data-c="skip">Passer ce défi</button>`) + `</div>`;
}
let cardAt = null;
function placeCard() {
  const D = DEFIS[S.defi], el = $("#card"), a = D.anchor() || { l: innerWidth / 2 - 10, r: innerWidth / 2 + 10, t: innerHeight / 2 - 10, b: innerHeight / 2 + 10 };
  cardAt = place(el, a, []);
}
let pcT = 0;
function placeCardSoon() { clearTimeout(pcT); pcT = setTimeout(() => { if (!G || G.k === "after") placeCard(); }, 250); }
function cardUpdate() { const h0 = $("#card").offsetHeight; drawCard(); if ($("#card").offsetHeight !== h0) placeCard(); }
/* à côté de l'ancre : dessous, dessus, à droite, à gauche ; on garde la place qui cache le moins (l'ancre, la figure, ce qu'on doit éviter) */
function place(el, a, avoid) {
  el.style.left = "0px"; el.style.top = "0px";
  const w = el.offsetWidth, h = el.offsetHeight, A = area(), g = 12, cx = (a.l + a.r) / 2, cy = (a.t + a.b) / 2;
  /* à côté (dessous, dessus, droite, gauche), puis un peu plus loin (pour ne pas cacher une lettre), puis le haut ou le bas de la place libre */
  const cands = [];
  for (const k of [0, 40, 80]) cands.push({ x: cx - w / 2, y: a.b + g + k }, { x: cx - w / 2, y: a.t - g - h - k }, { x: a.r + g + k, y: cy - h / 2 }, { x: a.l - g - w - k, y: cy - h / 2 });
  cands.push({ x: (A.l + A.r) / 2 - w / 2, y: A.t }, { x: (A.l + A.r) / 2 - w / 2, y: A.b - h });
  const ov = (r, q) => r ? Math.max(0, Math.min(r.r, q.r) - Math.max(r.l, q.l)) * Math.max(0, Math.min(r.b, q.b) - Math.max(r.t, q.t)) : 0;
  let best = null;
  cands.forEach((c, i) => {
    const x = Math.max(A.l, Math.min(A.r - w, c.x)), y = Math.max(A.t, Math.min(A.b - h, c.y)), q = { l: x, r: x + w, t: y, b: y + h };
    const gap = Math.hypot(Math.max(0, q.l - a.r, a.l - q.r), Math.max(0, q.t - a.b, a.t - q.b));
    const score = ov(a, q) * 5000 + avoid.reduce((s, r) => s + ov(r, q) * 1000, 0) + handles().reduce((s, r) => s + ov(r, q) * 5000, 0) + covers(q) + gap * 8 + (i % 4) * 10;
    if (!best || score < best.score) best = { score, x, y, q };
  });
  el.style.left = best.x + "px"; el.style.top = best.y + "px";
  return best.q;
}
/* les ronds ↻ : jamais sous une carte ni une bulle */
const handles = () => [UI.rot, UI.grot].filter(Boolean).map(h => ({ l: h.x - 26, r: h.x + 26, t: h.y - 26, b: h.y + 26 }));
/* ce qu'une carte cacherait de la figure : chaque point (lettre comprise), et des bouts de traits */
function covers(q) {
  const m = { l: q.l - 26, r: q.r + 26, t: q.t - 26, b: q.b + 26 }; let n = 0;   // le point et sa lettre
  for (const p of S.fig.P) if (inR(scr(p), m)) n += 4000;
  for (const L of S.fig.L) { const c = lineScr(L); if (!c) continue; for (let i = 0; i <= 24; i++) if (inR({ x: c.a.x + (c.b.x - c.a.x) * i / 24, y: c.a.y + (c.b.y - c.a.y) * i / 24 }, q)) n += 120; }
  return n;
}
function pulse() {
  const D = DEFIS[S.defi], a = D.anchor(), el = $("#pulse"); if (!a) return;
  const d = Math.max(56, Math.min(140, Math.max(a.r - a.l, a.b - a.t)));
  Object.assign(el.style, { left: (a.l + a.r) / 2 - d / 2 + "px", top: (a.t + a.b) / 2 - d / 2 + "px", width: d + "px", height: d + "px" });
  el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
}
$("#card").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const c = b.dataset.c, P = S.prog, f = S.facon;
  if (c === "open") { P.mini = false; drawCard(); placeCard(); }
  if (c === "again") start(S.defi);
  if (c === "skip") { S.res[f][S.defi] = { skip: true, touch: P.touch, undo: P.undo, ms: P.t0 ? now() - P.t0 : 0, err: P.err, notes: P.notes }; next(); }
  if (c === "next") next();
});
function next() { if (S.defi < DEFIS.length - 1) start(S.defi + 1); else { save(); results(); } }

/* ---------- ce qui arrive (les défis écoutent) ---------- */
function ev(type, d = {}) { const D = DEFIS[S.defi], P = S.prog; if (!P || P.done) return; if (D.on) D.on(type, d, P); }
function check() {
  const D = DEFIS[S.defi], P = S.prog; if (!P || P.done) return;
  if (D.st) D.st(P);
  if (P.steps.every(Boolean)) {
    P.done = true; P.ms = P.t0 ? now() - P.t0 : 0;
    S.res[S.facon][S.defi] = { touch: P.touch, undo: P.undo, ms: P.ms, err: P.err, notes: P.notes };
    drawCard(); placeCard();
  } else cardUpdate();
  /* un petit mot déjà là ne reste jamais sur la carte qui vient de changer de taille */
  msgAgain();
  save();
}
function count() { const P = S.prog; if (!P || P.done) return; P.touch++; if (!P.t0) P.t0 = now(); if (!P.mini) { P.mini = true; drawCard(); placeCard(); } }

/* ---------- les petits mots et la bulle ---------- */
let msgT = 0, msgAt = null;
function say(html, a, ms = 3500) { const el = $("#msg"); el.innerHTML = html; el.hidden = false; msgAt = a; place(el, a, [cardAt, bubAt].filter(Boolean)); clearTimeout(msgT); if (ms) msgT = setTimeout(hideMsg, ms); }
function msgAgain() { const m = $("#msg"); if (!m.hidden && msgAt) place(m, msgAt, [cardAt, bubAt].filter(Boolean)); }
function hideMsg() { $("#msg").hidden = true; }
let bubAt = null;
function hideBub() { $("#bub").hidden = true; bubAt = null; }
function showBub() {
  const el = $("#bub");
  if (!sel || G && G.k !== "wait") { hideBub(); return; }
  let h = "", a = null;
  if (sel.t === "pt") { const p = pt(sel.id); if (!p) return hideBub();
    h = `<span class="bt">Point <b>${esc(p.n)}</b>${p.on ? " · accroché" : ""}${S.facon === "A" ? " · glisse-le" : ""}</span>` + (p.on ? `<button data-b="det">Décrocher</button>` : "") + `<button data-b="del">Effacer</button>`;
    a = ptRect(p.id); }
  if (sel.t === "ln") { const L = ln(sel.id); if (!L) return hideBub();
    h = `<span class="bt">${L.k === "seg" ? "Segment" : "Droite"} ${esc(L.nm || "(" + pt(L.a).n + pt(L.b).n + ")")} · ↻ la tourne</span>`
      + `<button data-b="kind">${L.k === "seg" ? "En droite" : "En segment"}</button><button data-b="grp">Toute la figure</button><button data-b="del">Effacer</button>`;
    a = sel.at ? { l: sel.at.x - 14, r: sel.at.x + 14, t: sel.at.y - 14, b: sel.at.y + 14 } : lnRect(L.id); }
  if (sel.t === "ang") { const A = S.fig.A.find(x => akey(x) === sel.k); if (!A) return hideBub(); const v = verts().find(x => x.key === A.v), sw = v && sweep(v, A);
    h = `<span class="bt">Angle de <b>${sw ? Math.round(deg(sw.sw)) : "?"}°</b></span>` + (bigger(A) ? `<button data-b="big">Le grand angle</button>` : "") + `<button data-b="hide">Cacher</button>`;
    const v0 = verts().find(x => x.key === A.v), c0 = v0 && scr(v0), rr = Math.max(60, mm(15)); a = c0 && { l: c0.x - rr, r: c0.x + rr, t: c0.y - rr, b: c0.y + rr }; }
  if (sel.t === "grp") { h = `<span class="bt"><b>Toute la figure</b> · glisse dans le cadre ; ↻ la tourne</span><button data-b="fini">Fini</button>`; a = UI.gframe; }
  if (!a) return hideBub();
  el.innerHTML = h; el.hidden = false; bubAt = place(el, a, [cardAt].filter(Boolean));
}
$("#bub").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; count(); const before = snap(), c = b.dataset.b;
  if (c === "det") { const p = pt(sel.id); p.on = null; ev("detach", { id: p.id, how: "bulle" }); }
  if (c === "del") { if (sel.t === "pt") { S.fig.P = S.fig.P.filter(p => p.id !== sel.id); } else { S.fig.L = S.fig.L.filter(L => L.id !== sel.id); } sel = null; cleanup(); }
  if (c === "kind") { const L = ln(sel.id); L.k = L.k === "seg" ? "line" : "seg"; for (const p of S.fig.P) if (p.on && p.on.l === L.id) p.on.t = clampT(L, p.on.t); settle(); cleanup(); }
  if (c === "grp") { sel = { t: "grp", seed: sel.id }; }
  if (c === "big") { const A = S.fig.A.find(x => akey(x) === sel.k), B = bigger(A); Object.assign(A, B); sel = { t: "ang", k: akey(A) }; }
  if (c === "hide") { S.fig.A = S.fig.A.filter(x => akey(x) !== sel.k); sel = null; ev("angHide"); }
  if (c === "fini") sel = null;
  push(before); bar(); drawNow(); showBub(); check();
});

/* ---------- les outils du bas ---------- */
let tool = null, first = null;
function bar() {
  for (const b of document.querySelectorAll("#bar button")) { const t = b.dataset.t; if (t === "point" || t === "droite") b.setAttribute("aria-pressed", String(tool === t)); }
  $('#bar [data-t="undo"]').disabled = !undo.length; $('#bar [data-t="redo"]').disabled = !redo.length;
}
$("#bar").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const t = b.dataset.t; count(); hideMsg();
  if (t === "point" || t === "droite") {
    tool = tool === t ? null : t; first = null; sel = null; hideBub();
    if (tool) say(t === "point" ? "Touche la feuille : le point se pose là." : "Touche 2 endroits de la feuille, ou glisse de l'un à l'autre.", btnRect(t), 4000);
  }
  if (t === "undo" && undo.length) { redo.push(snap()); restore(undo.pop()); sel = null; S.prog.undo++; hideBub(); }
  if (t === "redo" && redo.length) { undo.push(snap()); restore(redo.pop()); sel = null; hideBub(); }
  if (t === "fit") layout(true);
  bar(); render(); check(); save();
});

/* ---------- toucher la feuille ---------- */
const sheet = $("#sheet"), ptrs = new Map();
let G = null, sel = null, hl = null, preview = null;
const UI = { rot: null, gframe: null, grot: null };
function hit(q) {
  if (sel && sel.t === "grp" && UI.grot && Math.hypot(q.x - UI.grot.x, q.y - UI.grot.y) < 26) return { t: "grot" };
  if (sel && sel.t === "ln" && UI.rot && Math.hypot(q.x - UI.rot.x, q.y - UI.rot.y) < 26) return { t: "rot", id: sel.id };
  if (sel && sel.t === "grp" && UI.gframe && inR(q, UI.gframe)) return { t: "gframe" };
  const gr = mm(S.set.grab); let bp = null, bd = gr;
  for (const p of S.fig.P) { const s = scr(p), d = Math.hypot(s.x - q.x, s.y - q.y); if (d < bd) { bd = d; bp = p; } }
  if (bp) return { t: "pt", id: bp.id, d: bd };
  let bl = null; bd = gr;
  for (const L of S.fig.L) { const c = lineScr(L); if (!c) continue; const d = dSeg(q, c.a, c.b); if (d < bd) { bd = d; bl = L; } }
  if (bl) return { t: "ln", id: bl.id, d: bd };
  return null;
}
/* un bout de trait : un point déjà là, sinon un point accroché à un trait proche, sinon un point libre */
function spec(q, not) {
  const gr = mm(S.set.grab); let bp = null, bd = gr;
  for (const p of S.fig.P) { if (p.id === not) continue; const s = scr(p), d = Math.hypot(s.x - q.x, s.y - q.y); if (d < bd) { bd = d; bp = p; } }
  if (bp) return { pid: bp.id };
  const w = wld(q); let bl = null; bd = mm(S.set.att);
  for (const L of S.fig.L) { const d = distL(L, w) * S.view.s; if (d < bd) { bd = d; bl = L; } }
  if (bl) return { l: bl.id, t: clampT(bl, proj(bl, w)) };
  return { w };
}
const specPos = s => s.pid ? pt(s.pid) : s.l ? at(ln(s.l), s.t) : s.w;
function realize(s) {
  if (s.pid) return s.pid;
  const p = { id: nid("p"), n: nextName(), ...(s.l ? at(ln(s.l), s.t) : s.w), on: s.l ? { l: s.l, t: s.t } : null };
  S.fig.P.push(p); return p.id;
}
function makeLine(a, b) {
  const before = snap(), ia = realize(a), ib = realize(b); if (ia === ib) { restore(before); return; }
  const L = { id: nid("l"), a: ia, b: ib, k: "line" }; S.fig.L.push(L); settle(); push(before);
  ev("line", { ends: [ia, ib] });
}
function attCand(p) {
  const s0 = scr(p); let bl = null, bd = mm(S.set.att);
  for (const L of S.fig.L) { if (lineDeps(L, p.id)) continue; const c = lineScr(L); if (!c) continue; const d = dSeg(s0, c.a, c.b); if (d < bd) { bd = d; bl = L; } }
  return bl ? { l: bl.id } : null;
}
/* une droite lâchée près d'un point : elle passe par lui */
function thruCand(L) {
  const c = lineScr(L); if (!c) return null; let bp = null, bd = mm(S.set.att);
  for (const p of S.fig.P) {
    if (p.id === L.a || p.id === L.b || (p.on && p.on.l === L.id) || onLine(L, p) !== null) continue;
    const d = dSeg(scr(p), c.a, c.b); if (d < bd) { bd = d; bp = p; }
  }
  return bp ? { p: bp.id } : null;
}
function doThru(L, pid) {
  const M = pt(pid), a = pt(L.a), b = pt(L.b), dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy) || 1, off = ((M.x - a.x) * dy - (M.y - a.y) * dx) / n;
  const mv = { x: -dy / n * off, y: dx / n * off };   // vers M, perpendiculaire au trait
  for (const e of [a, b]) putPt(e, { x: e.x - mv.x, y: e.y - mv.y });
  settle();
  if (!M.on && onLine(L, M) === null) { /* un bout accroché a pu glisser : on recale encore une fois */ const t = proj(L, M), c = at(L, t), d = { x: M.x - c.x, y: M.y - c.y }; for (const e of [a, b]) putPt(e, { x: e.x + d.x, y: e.y + d.y }); settle(); }
  if (!M.on && onLine(L, M) !== null && !lineDeps(L, M.id)) M.on = { l: L.id, t: proj(L, M) };
}

sheet.addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  try { sheet.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
  const q = { x: e.clientX, y: e.clientY }; ptrs.set(e.pointerId, { ...q, x0: q.x, y0: q.y });
  count(); hideMsg();
  if (ptrs.size === 1) G = { k: "wait", id: e.pointerId, s: q, hit: hit(q), snap: snap() };
  else if (ptrs.size === 2 && G) two();
});
sheet.addEventListener("pointermove", e => {
  const r = ptrs.get(e.pointerId); if (!r) return; const prev = { x: r.x, y: r.y }; r.x = e.clientX; r.y = e.clientY;
  if (!G) return;
  if (G.k === "pinch" || G.k === "two") { twoMove(); return; }
  if (G.id !== e.pointerId || G.k === "after") return;
  if (G.k === "wait") { if (Math.hypot(r.x - G.s.x, r.y - G.s.y) < mm(2.7)) return; begin(G); }
  drag(G, r, prev);
});
const up = (e, cancel) => {
  const r = ptrs.get(e.pointerId); if (!r) return; ptrs.delete(e.pointerId);
  if (!G) return;
  if (G.k === "pinch" || G.k === "two") { endTwo(G); G = ptrs.size ? { k: "after" } : null; return; }
  if (G.k === "after") { if (!ptrs.size) G = null; return; }
  if (e.pointerId !== G.id) return;
  const g = G; G = ptrs.size ? { k: "after" } : null;
  if (g.k === "wait") { if (!cancel) tap(g); } else finish(g, r);
};
sheet.addEventListener("pointerup", e => up(e, false));
sheet.addEventListener("pointercancel", e => up(e, true));
sheet.addEventListener("wheel", e => { e.preventDefault(); zoomAt({ x: e.clientX, y: e.clientY }, Math.exp(-e.deltaY * 0.0015)); ev("zoom"); render(); placeCard(); showBub(); check(); save(); }, { passive: false });
sheet.addEventListener("contextmenu", e => e.preventDefault());

function begin(g) {
  const h = g.hit, B = S.facon === "B"; hideBub();
  if (tool === "droite") { g.k = "draw"; g.a = first || spec(g.s); first = null; return; }
  if (h && h.t === "rot") { const L = ln(h.id), c = lineScr(L); g.k = "rotL"; g.L = L.id; g.ids = [L.a, L.b]; g.base = baseOf(g.ids); g.c = wld({ x: (c.a.x + c.b.x) / 2, y: (c.a.y + c.b.y) / 2 }); g.d0 = dirL(L); g.how = "rond ↻"; return; }
  if (h && (h.t === "grot" || h.t === "gframe")) { const C = comp(sel.seed); g.ids = C.P.filter(id => !pt(id).on); g.base = baseOf(g.ids); const bb = bboxW(C.P); g.c = { x: (bb.l + bb.r) / 2, y: (bb.t + bb.b) / 2 }; g.k = h.t === "grot" ? "rotG" : "movG"; g.how = "bulle"; return; }
  if (h && h.t === "pt" && (B || (sel && sel.t === "pt" && sel.id === h.id))) { const p = pt(h.id), w = wld(g.s); g.k = "movP"; g.pid = p.id; g.off = { x: p.x - w.x, y: p.y - w.y }; g.slid = 0; g.wasOn = !!p.on; return; }
  if (h && h.t === "ln" && (B || (sel && sel.t === "ln" && sel.id === h.id))) { const L = ln(h.id); g.k = "movL"; g.L = L.id; g.ids = [L.a, L.b]; g.base = baseOf(g.ids); g.d0 = dirL(L); g.m0 = { x: (pt(L.a).x + pt(L.b).x) / 2, y: (pt(L.a).y + pt(L.b).y) / 2 }; return; }
  g.k = "pan"; g.moved = 0; g.l = { ...g.s };   // depuis le 1er toucher : rien n'est perdu sous le seuil
}
function drag(g, r, prev) {
  if (g.k === "pan") { S.view.tx += r.x - g.l.x; S.view.ty += r.y - g.l.y; g.l = { x: r.x, y: r.y }; g.moved = Math.max(g.moved, Math.hypot(r.x - g.s.x, r.y - g.s.y)); placeCardSoon(); }
  else if (g.k === "draw") { const b = spec(r, g.a.pid); preview = { a: scr(specPos(g.a)), b: b.pid ? scr(pt(b.pid)) : b.l ? scr(at(ln(b.l), b.t)) : r }; hl = b.l ? { l: b.l } : null; }
  else if (g.k === "movP") {
    const p = pt(g.pid), q = { x: wld(r).x + g.off.x, y: wld(r).y + g.off.y };
    if (p.on) {
      const L = ln(p.on.l);
      if (distL(L, q) * S.view.s > mm(12)) { p.on = null; p.x = q.x; p.y = q.y; ev("detach", { id: p.id, how: "tirer" }); g.det = true; }
      else { const t0 = p.on.t; putPt(p, q); g.slid += Math.abs(p.on.t - t0) * lenL(L) * S.view.s / PXMM; }
    } else { p.x = q.x; p.y = q.y; }
    settle(); hl = p.on ? null : attCand(p);
  }
  else if (g.k === "movL") { const w = wld(r), w0 = wld(g.s); rigid(g.ids, g.base, { x: 0, y: 0 }, 0, { x: w.x - w0.x, y: w.y - w0.y }); hl = thruCand(ln(g.L)); }
  else if (g.k === "rotL") { const c = scr(g.c), th = Math.atan2(r.y - c.y, r.x - c.x) - Math.atan2(g.s.y - c.y, g.s.x - c.x); rigid(g.ids, g.base, g.c, th, { x: 0, y: 0 }); hl = thruCand(ln(g.L)); }
  else if (g.k === "movG") { const w = wld(r), w0 = wld(g.s); rigid(g.ids, g.base, g.c, 0, { x: w.x - w0.x, y: w.y - w0.y }); }
  else if (g.k === "rotG") { const c = scr(g.c), th = Math.atan2(r.y - c.y, r.x - c.x) - Math.atan2(g.s.y - c.y, g.s.x - c.x); rigid(g.ids, g.base, g.c, th, { x: 0, y: 0 }); }
  render();
}
function finish(g, r) {
  if (g.k === "pan") { if (g.moved > mm(2.7)) ev("pan"); }
  if (g.k === "draw") { const b = spec(r, g.a.pid); preview = null; hl = null; makeLine(g.a, b); tool = null; }
  if (g.k === "movP") {
    const p = pt(g.pid);
    if (hl && hl.l && !p.on) { const L = ln(hl.l); p.on = { l: L.id, t: clampT(L, proj(L, p)) }; settle(); ev("attach", { id: p.id }); say(`<b>${esc(p.n)}</b> est accroché : il glisse sur son trait.`, ptRect(p.id), 2500); }
    else if (g.wasOn && p.on && g.slid) ev("slide", { id: p.id, mm: g.slid });
    sel = { t: "pt", id: p.id };
  }
  if (g.k === "movL" || g.k === "rotL") {
    const L = ln(g.L);
    if (hl && hl.p) { doThru(L, hl.p); ev("thru", { id: L.id, p: hl.p }); say(`La droite passe par <b>${esc(pt(hl.p).n)}</b> : il est accroché à elle.`, ptRect(hl.p), 2500); }
    const rot = Math.abs(deg(Math.asin(Math.sin(dirL(L) - g.d0)))), m1 = { x: (pt(L.a).x + pt(L.b).x) / 2, y: (pt(L.a).y + pt(L.b).y) / 2 };
    if (g.k === "movL") ev("movL", { id: L.id, mm: g.m0 ? Math.hypot(m1.x - g.m0.x, m1.y - g.m0.y) * S.view.s / PXMM : 0, rot });
    else ev("rotL", { id: L.id, rot, how: g.how });
    sel = { t: "ln", id: L.id, at: r ? { x: r.x, y: r.y } : null };
  }
  if (g.k === "movG") ev("movG", { how: g.how });
  if (g.k === "rotG") ev("rotG", { how: g.how });
  hl = null;
  if (g.k !== "pan" && g.k !== "draw" && push(g.snap)) moved(g);
  bar(); render(); hideBub(); check(); save();   // la bulle vient au toucher, pas après un glissé (elle cacherait la suite du geste)
}
/* quelque chose a bougé : au défi 8, c'est ce qu'on mesure (un mot neutre, à côté de l'objet) */
function moved(g) {
  ev("moved");
  if (S.prog.k !== "feuille") return;
  const id = g.pid || (g.L && ln(g.L).a) || (g.ids && g.ids[0]), p = id && pt(id), what = g.pid ? `Le point <b>${esc(p.n)}</b> a bougé.` : g.L ? "Un trait a bougé." : "La figure a bougé.";
  say(`${what} « Annuler » le remet. Ce n'est pas grave : c'est ce que le labo mesure.`, p ? ptRect(p.id) : btnRect("undo"), 4500);
}
function tap(g) {
  const q = g.s;
  if (tool === "point") {
    const before = snap(), s = spec(q); if (s.pid) { say("Il y a déjà un point ici.", ptRect(s.pid), 2500); return; }
    const id = realize(s); settle(); push(before); tool = null; sel = { t: "pt", id }; bar(); render(); showBub(); check(); return;
  }
  if (tool === "droite") {
    if (!first) { first = spec(q); render(); const a = scr(specPos(first)); say("Touche un 2e endroit.", { l: a.x - 14, r: a.x + 14, t: a.y - 14, b: a.y + 14 }, 0); return; }
    const b = spec(q, first.pid); hideMsg(); makeLine(first, b); first = null; tool = null; bar(); render(); check(); return;
  }
  const h = g.hit, before = snap();
  if (h && (h.t === "gframe" || h.t === "grot" || h.t === "rot")) return;
  if (h && h.t === "pt") sel = { t: "pt", id: h.id };
  else {
    const a = angleAt(q);
    if (a && !(h && h.t === "ln" && h.d < mm(1.2))) {
      const k = akey(a), ex = S.fig.A.find(x => akey(x) === k);
      if (ex) { S.fig.A = S.fig.A.filter(x => x !== ex); sel = null; ev("angHide"); }
      else { S.fig.A.push({ v: a.v.key, r1: a.r1, r2: a.r2 }); sel = { t: "ang", k }; ev("angShow"); }
      push(before);
    } else if (h && h.t === "ln") sel = { t: "ln", id: h.id, at: q };
    else sel = null;
  }
  bar(); drawNow(); showBub(); check(); save();
}
function two() {
  const g = G; if (g.k !== "wait" && g.k !== "pan") return;   // on bouge déjà un objet : le 2e doigt ne change rien
  const [p1, p2] = [...ptrs.values()];
  const pick = q => { let bl = null, bd = mm(6); for (const L of S.fig.L) { const c = lineScr(L); if (!c) continue; const d = dSeg(q, c.a, c.b); if (d < bd) { bd = d; bl = L; } } return bl; };
  const L = pick({ x: p1.x0, y: p1.y0 }) || pick({ x: p2.x0, y: p2.y0 });
  hideBub();
  if (L && S.set.fig2) { const C = comp(L.id); G = { k: "two", grp: true, seed: L.id, ids: C.P.filter(id => !pt(id).on), snap: g.snap, how: "2 doigts" }; sel = { t: "grp", seed: L.id }; }
  else if (L) G = { k: "two", L: L.id, ids: [L.a, L.b], snap: g.snap, d0: dirL(L), m0: { x: (pt(L.a).x + pt(L.b).x) / 2, y: (pt(L.a).y + pt(L.b).y) / 2 } };
  else if (sel && sel.t === "grp" && UI.gframe && inR(p1, UI.gframe)) { const C = comp(sel.seed); G = { k: "two", grp: true, seed: sel.seed, ids: C.P.filter(id => !pt(id).on), snap: g.snap, how: "2 doigts" }; }
  else G = { k: "pinch", snap: g.snap, v0: { ...S.view } };
  G.a0 = { x: p1.x, y: p1.y }; G.b0 = { x: p2.x, y: p2.y }; G.base = G.ids ? baseOf(G.ids) : null;
  if (G.grp) G.d0 = dirL(ln(G.seed));
}
function twoMove() {
  const g = G, [p1, p2] = [...ptrs.values()]; if (!p2) return;
  const m0 = { x: (g.a0.x + g.b0.x) / 2, y: (g.a0.y + g.b0.y) / 2 }, m1 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
  if (g.k === "pinch") {
    const k = Math.hypot(p2.x - p1.x, p2.y - p1.y) / (Math.hypot(g.b0.x - g.a0.x, g.b0.y - g.a0.y) || 1), s = Math.max(0.2, Math.min(8, g.v0.s * k));
    const w = { x: (m0.x - g.v0.tx) / g.v0.s, y: (m0.y - g.v0.ty) / g.v0.s }; S.view = { s, tx: m1.x - w.x * s, ty: m1.y - w.y * s };
  } else {
    const th = Math.atan2(p2.y - p1.y, p2.x - p1.x) - Math.atan2(g.b0.y - g.a0.y, g.b0.x - g.a0.x), c = wld(m0), c1 = wld(m1);
    rigid(g.ids, g.base, c, th, { x: c1.x - c.x, y: c1.y - c.y });
  }
  render();
}
function endTwo(g) {
  if (g.k === "pinch") { if (Math.abs(Math.log(S.view.s / g.v0.s)) > Math.log(1.15)) ev("zoom"); }
  else if (g.grp) { const rot = Math.abs(deg(Math.asin(Math.sin(dirL(ln(g.seed)) - g.d0)))); ev(rot > 3 ? "rotG" : "movG", { how: "2 doigts" }); if (rot > 3) ev("movG", { how: "2 doigts" }); }
  else if (g.L) { const L = ln(g.L), rot = Math.abs(deg(Math.asin(Math.sin(dirL(L) - g.d0)))), m1 = { x: (pt(L.a).x + pt(L.b).x) / 2, y: (pt(L.a).y + pt(L.b).y) / 2 };
    if (rot > 2) ev("rotL", { id: L.id, rot, how: "2 doigts" }); else ev("movL", { id: L.id, mm: Math.hypot(m1.x - g.m0.x, m1.y - g.m0.y) * S.view.s / PXMM, rot });
    const t = thruCand(L); if (t) { doThru(L, t.p); ev("thru", { id: L.id, p: t.p }); } }
  if (g.k !== "pinch" && push(g.snap)) moved(g);
  bar(); render(); placeCard(); if (g.k === "pinch") showBub(); else hideBub(); check(); save();
}

/* ---------- dessiner ---------- */
let raf = 0;
function render() { if (!raf) raf = requestAnimationFrame(draw); }
function draw() {
  raf = 0; settle();
  const V = verts(), Vm = new Map(V.map(v => [v.key, v])), out = [], f = n => n.toFixed(1);
  const lines = S.fig.L.map(L => ({ L, c: lineScr(L) }));
  for (const { L, c } of lines) if (c && ((sel && sel.t === "ln" && sel.id === L.id) || (hl && hl.l === L.id)))
    out.push(`<line class="${hl && hl.l === L.id ? "att" : "halo"}" x1="${f(c.a.x)}" y1="${f(c.a.y)}" x2="${f(c.b.x)}" y2="${f(c.b.y)}"/>`);
  UI.gframe = UI.grot = UI.rot = null;
  if (sel && sel.t === "grp") {
    if (!ln(sel.seed)) sel = null;
    else { const C = comp(sel.seed), r = figRect(C.P), A = area(); r.l -= 6; r.r += 6; r.t -= 6; r.b += 6; UI.gframe = r;
      out.push(`<rect class="frame" x="${f(r.l)}" y="${f(r.t)}" width="${f(r.r - r.l)}" height="${f(r.b - r.t)}" rx="14"/>`);
      UI.grot = { x: Math.max(A.l + 22, Math.min(A.r - 22, r.r)), y: Math.max(A.t + 22, Math.min(A.b - 22, r.t)) }; }
  }
  /* les angles montrés : secteur, arc et mesure de la même couleur */
  for (const A of S.fig.A) {
    const v = Vm.get(A.v); if (!v) continue; const sw = sweep(v, A); if (!sw) continue; const c = scr(v), R = 30, a2 = sw.a1 + sw.sw, big = sw.sw > Math.PI ? 1 : 0;
    const P = a => ({ x: c.x + R * Math.cos(a), y: c.y + R * Math.sin(a) }), s1 = P(sw.a1), s2 = P(a2), mid = sw.a1 + sw.sw / 2;
    out.push(`<path class="wedge" d="M${f(c.x)} ${f(c.y)}L${f(s1.x)} ${f(s1.y)}A${R} ${R} 0 ${big} 1 ${f(s2.x)} ${f(s2.y)}Z"/><path class="arc" d="M${f(s1.x)} ${f(s1.y)}A${R} ${R} 0 ${big} 1 ${f(s2.x)} ${f(s2.y)}"/>`);
    const tr = sw.sw < 0.6 ? 58 : 50; out.push(`<text class="ms" x="${f(c.x + tr * Math.cos(mid))}" y="${f(c.y + tr * Math.sin(mid))}">${Math.round(deg(sw.sw))}°</text>`);
  }
  for (const { L, c } of lines) if (c) out.push(`<line class="ln ${L.k}" x1="${f(c.a.x)}" y1="${f(c.a.y)}" x2="${f(c.b.x)}" y2="${f(c.b.y)}"/>`);
  for (const { L, c } of lines) if (c && L.nm) {
    const u = { x: c.b.x - c.a.x, y: c.b.y - c.a.y }, n = Math.hypot(u.x, u.y) || 1, A = area(), cl = (x, a, b) => Math.max(a, Math.min(b, x));
    const at = t => ({ x: cl(c.a.x + u.x * t - u.y / n * 16, A.l + 16, A.r - 16), y: cl(c.a.y + u.y * t + u.x / n * 16, A.t + 12, A.b - 12) });
    const q = [0.86, 0.78, 0.93, 0.7, 0.14, 0.22, 0.6].map(at).find(q => S.fig.P.every(p => { const s = scr(p); return Math.hypot(s.x - q.x, s.y - q.y) > 34; })) || at(0.86);
    out.push(`<text class="lnm" x="${f(q.x)}" y="${f(q.y)}">${esc(L.nm)}</text>`); }
  if (hl && hl.p) { const s = scr(pt(hl.p)); out.push(`<circle class="ring2" cx="${f(s.x)}" cy="${f(s.y)}" r="16"/>`); }
  if (first) { const s = scr(specPos(first)); out.push(`<circle class="ring2" cx="${f(s.x)}" cy="${f(s.y)}" r="12"/>`); }
  if (preview) out.push(`<line class="pre" x1="${f(preview.a.x)}" y1="${f(preview.a.y)}" x2="${f(preview.b.x)}" y2="${f(preview.b.y)}"/>`);
  /* les points : une croix, comme au collège ; le nom dans le plus grand espace entre les traits */
  for (const p of S.fig.P) {
    const s = scr(p);
    if (sel && sel.t === "pt" && sel.id === p.id) out.push(`<circle class="ring" cx="${f(s.x)}" cy="${f(s.y)}" r="${f(Math.max(16, mm(S.set.grab)))}"/>`);
    out.push(`<path class="x${p.on ? " on" : ""}" d="M${f(s.x - 6)} ${f(s.y - 6)}L${f(s.x + 6)} ${f(s.y + 6)}M${f(s.x - 6)} ${f(s.y + 6)}L${f(s.x + 6)} ${f(s.y - 6)}"/>`);
    const rays = raysAt(p).map(r => r.a); let best = -Math.PI / 4, bs = -1;
    for (let i = 0; i < 16; i++) { const a = -Math.PI / 4 + i * TAU / 16, sc = rays.length ? Math.min(...rays.map(r => { const d = norm(a - r); return Math.min(d, TAU - d); })) : 1; if (sc > bs + 1e-6) { bs = sc; best = a; } }
    out.push(`<text class="nm" x="${f(s.x + 18 * Math.cos(best))}" y="${f(s.y + 18 * Math.sin(best))}">${esc(p.n)}</text>`);
  }
  /* le rond ↻ d'une droite choisie (pour la souris et le tableau au mur : pas de 2 doigts) */
  if (sel && sel.t === "ln" && ln(sel.id)) {
    const c = lineScr(ln(sel.id)); if (c) { const A = area(), m = { x: (Math.max(A.l, Math.min(A.r, c.a.x)) + Math.max(A.l, Math.min(A.r, c.b.x))) / 2, y: (Math.max(A.t, Math.min(A.b, c.a.y)) + Math.max(A.t, Math.min(A.b, c.b.y))) / 2 };
      const u = { x: c.b.x - c.a.x, y: c.b.y - c.a.y }, n = Math.hypot(u.x, u.y) || 1, cand = [1, -1].map(k => ({ x: m.x + u.x / n * 70 - u.y / n * 40 * k, y: m.y + u.y / n * 70 + u.x / n * 40 * k }));
      const okc = cand.find(q => q.x > A.l + 24 && q.x < A.r - 24 && q.y > A.t + 24 && q.y < A.b - 24) || cand[0]; UI.rot = okc; }
  }
  for (const h of [UI.rot, UI.grot]) if (h) out.push(`<g class="hd"><circle cx="${f(h.x)}" cy="${f(h.y)}" r="20"/><path d="M${f(h.x + 8)} ${f(h.y - 5)}A9 9 0 1 0 ${f(h.x + 9)} ${f(h.y + 3)}M${f(h.x + 8)} ${f(h.y - 11)}V${f(h.y - 4)}H${f(h.x + 1)}"/></g>`);
  sheet.innerHTML = out.join("");
  /* la carte ne reste jamais sur un rond ↻ qui vient d'apparaître */
  const c = $("#card").getBoundingClientRect();
  if (handles().some(h => h.l < c.right && h.r > c.left && h.t < c.bottom && h.b > c.top)) { placeCard(); msgAgain(); }
}
function drawNow() { cancelAnimationFrame(raf); draw(); }

/* ---------- l'interrupteur A / B, les réglages, les résultats ---------- */
function facUI() { for (const b of document.querySelectorAll("#fac button")) b.setAttribute("aria-checked", String(b.dataset.f === S.facon)); }
const elRect = el => { const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
$("#fac").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.dataset.f === S.facon) return; S.facon = b.dataset.f; facUI(); start(S.defi);
  say(S.facon === "A" ? "<b>Façon A</b> : toucher un objet le choisit, puis on le glisse. Glisser ailleurs déplace la feuille." : "<b>Façon B</b> : glisser un objet le déplace tout de suite. Glisser dans le vide déplace la feuille.", elRect($("#fac")), 5000);
});
function panel(html) { const el = $("#panel"); el.innerHTML = `<div class="in">${html}</div>`; el.hidden = false; }
$("#panel").addEventListener("click", e => {
  if (e.target === e.currentTarget) { $("#panel").hidden = true; return; }
  const b = e.target.closest("button"); if (!b) return; const a = b.dataset.a;
  if (a === "close") $("#panel").hidden = true;
  if (a === "grab" || a === "att") { S.set[a] = +b.dataset.v; save(); settings(); }
  if (a === "fig2") { S.set.fig2 = !S.set.fig2; save(); settings(); drawCard(); placeCard(); }
  if (a === "wipe") { S.res = { A: {}, B: {} }; S.facon = "A"; facUI(); $("#panel").hidden = true; start(0); }
  if (a === "copy") { const t = $("#panel textarea"); t.select(); try { navigator.clipboard.writeText(t.value).then(() => { b.textContent = "Copié ✓"; }, () => { document.execCommand("copy"); b.textContent = "Copié ✓"; }); } catch (x) { document.execCommand("copy"); b.textContent = "Copié ✓"; } }
  if (a === "other") { S.facon = S.facon === "A" ? "B" : "A"; facUI(); $("#panel").hidden = true; start(0); }
  if (a === "go") { $("#panel").hidden = true; start(+b.dataset.v); }
});
function settings() {
  const seg = (k, vals) => `<div class="seg">${vals.map(v => `<button data-a="${k}" data-v="${v}" aria-pressed="${S.set[k] === v}">${v} mm</button>`).join("")}</div>`;
  panel(`<h2>Réglages du labo</h2>
    <h3>Prendre un point ou un trait : le doigt à moins de…</h3>${seg("grab", [3, 4, 5, 6])}
    <h3>Un point s'accroche à un trait à moins de…</h3>${seg("att", [3, 4, 5, 6])}
    <h3>Figure entière</h3><div class="seg"><button data-a="fig2" aria-pressed="${S.set.fig2}">Aussi avec 2 doigts sur un trait</button></div>
    <small>Sinon, 2 doigts sur un trait tournent ce trait seul. Ici, 1 mm ≈ ${f1(PXMM)} px (estimé : ${coarse ? "écran tactile" : "souris"}).</small>
    <div class="row"><button data-a="close" class="go">Fermer</button><button data-a="wipe">Tout recommencer (efface les résultats)</button></div>`);
}
$("#setb").addEventListener("click", settings);
$("#resb").addEventListener("click", results);
function resText() {
  const L = [`Labo des gestes (${new Date().toISOString().slice(0, 10)})`, `Écran ${innerWidth} × ${innerHeight}, ${coarse ? "tactile" : "souris"}, 1 mm ≈ ${f1(PXMM)} px`,
    `Réglages : prendre ${S.set.grab} mm, accrocher ${S.set.att} mm, figure à 2 doigts : ${S.set.fig2 ? "oui" : "non"}`];
  for (const f of ["A", "B"]) {
    L.push("", `Façon ${f}`);
    DEFIS.forEach((D, i) => { const r = S.res[f][i]; if (!r) { L.push(`${i + 1}. ${D.titre} : pas fait`); return; }
      const notes = Object.entries(r.notes || {}).map(([k, v]) => `${k} : ${v}`).join(", ");
      L.push(`${i + 1}. ${D.titre} : ${r.skip ? "passé" : "fait"}, ${r.touch} touchers, ${Math.round(r.ms / 1000)} s, ${r.undo} annulation${r.undo > 1 ? "s" : ""}${D.k === "feuille" ? `, objets bougés sans le vouloir : ${r.err}` : ""}${notes ? ", " + notes : ""}`); });
  }
  return L.join("\n");
}
function results() {
  const row = i => ["A", "B"].map(f => { const r = S.res[f][i]; return `<td>${r ? (r.skip ? "passé" : `✓ ${r.touch} touchers · ${Math.round(r.ms / 1000)} s${r.undo ? ` · ${r.undo} annul.` : ""}${DEFIS[i].k === "feuille" ? ` · bougés : ${r.err}` : ""}`) : "—"}</td>`; }).join("");
  panel(`<h2>Résultats</h2><p>Rien n'est envoyé. Copie ce texte et envoie-le moi dans la conversation.</p>
    <div class="row"><button data-a="copy" class="go">Copier</button><button data-a="other">Refaire en façon ${S.facon === "A" ? "B" : "A"}</button><button data-a="close">Fermer</button></div>
    <h3>Défi par défi</h3><table><tr><th>Défi</th><th>Façon A</th><th>Façon B</th></tr>${DEFIS.map((D, i) => `<tr><td><button data-a="go" data-v="${i}" style="min-height:36px;padding:0 6px;border:0;text-align:left">${i + 1}. ${esc(D.titre)}</button></td>${row(i)}</tr>`).join("")}</table>
    <h3>Le texte à copier</h3><textarea readonly>${esc(resText())}</textarea>`);
}

/* ---------- au départ ---------- */
addEventListener("resize", () => { render(); placeCard(); showBub(); });
facUI();
if (S.fig && S.prog && S.view && S.prog.k === DEFIS[S.defi]?.k) { bar(); drawCard(); render(); placeCard(); } else start(S.defi || 0);
addEventListener("pagehide", saveNow);
/* pour les tests */
window.__labo = { get S() { return S; }, verts, scr, wld, pt, ln, mm, PXMM, DEFIS, start, get sel() { return sel; }, get UI() { return UI; }, resText, angleAt };
