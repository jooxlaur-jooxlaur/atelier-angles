/* Géométrie pure (sans JSXGraph, testable seule) : tout est en pixels de l'écran (y vers le bas).
   - rays / atoms : les angles « élémentaires » de chaque point (entre 2 traits voisins) ;
   - place : où écrire les noms et les mesures, sans rien empiler ; ce qui ne tient pas se cache
     (comme les noms de rues d'une carte : ils reviennent quand on zoome). */
export const RAD = Math.PI / 180;
export const n360 = a => ((a % 360) + 360) % 360;
export const dirOf = (a, b) => n360(Math.atan2(b.y - a.y, b.x - a.x) / RAD);
export const pol = (p, r, d) => ({ x: p.x + r * Math.cos(d * RAD), y: p.y + r * Math.sin(d * RAD) });
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/* d est-il dans l'arc qui part de a et tourne de s degrés (sens des angles croissants) ? */
export const inArc = (d, a, s, m = 0) => { const t = n360(d - a); return t >= m && t <= s - m; };

/* deux segments [ab] et [cd] se coupent-ils vraiment (pas seulement par un bout) ? */
export function segCross(a, b, c, d) {
  const o = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}
/* une boîte {x, y (centre), w, h} touchée par le segment s = {a, b} ? (Liang-Barsky) */
export function boxHitsSeg(b, s, ex = 0) {
  const x0 = b.x - b.w / 2 - ex, x1 = b.x + b.w / 2 + ex, y0 = b.y - b.h / 2 - ex, y1 = b.y + b.h / 2 + ex;
  const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y; let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, s.a.x - x0], [dx, x1 - s.a.x], [-dy, s.a.y - y0], [dy, y1 - s.a.y]]) {
    if (p === 0) { if (q < 0) return false; }
    else { const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } }
  }
  return true;
}
export const boxOver = (a, b, m = 0) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + m && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + m;
export const boxPtDist = (b, p) => Math.hypot(Math.max(Math.abs(p.x - b.x) - b.w / 2, 0), Math.max(Math.abs(p.y - b.y) - b.h / 2, 0));
const corners = b => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => ({ x: b.x + i * b.w / 2, y: b.y + j * b.h / 2 }));

/* Une scène = ce que l'écran montre : pts [{n, x, y}], lines [{id, k:"seg"|"line"|"ray", p:{x,y}, q:{x,y}, on:[noms]}]. */
const FAR = 6000;
/* le trait tel qu'il est dessiné, en segment (droite et demi-droite prolongées loin) */
export function drawnSeg(L) {
  const dx = L.q.x - L.p.x, dy = L.q.y - L.p.y, n = Math.hypot(dx, dy) || 1, u = { x: dx / n, y: dy / n };
  if (L.k === "line") return { a: { x: L.p.x - u.x * FAR, y: L.p.y - u.y * FAR }, b: { x: L.p.x + u.x * FAR, y: L.p.y + u.y * FAR }, id: L.id };
  if (L.k === "ray") return { a: L.p, b: { x: L.p.x + u.x * FAR, y: L.p.y + u.y * FAR }, id: L.id };
  return { a: L.p, b: L.q, id: L.id };
}

/* le morceau d'un trait qu'on voit dans le rectangle (x0,y0)-(x1,y1) ; null s'il n'y passe pas */
export function clipSeg(s, x0, y0, x1, y1) {
  const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y; let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, s.a.x - x0], [dx, x1 - s.a.x], [-dy, s.a.y - y0], [dy, y1 - s.a.y]]) {
    if (p === 0) { if (q < 0) return null; }
    else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } }
  }
  return { a: { x: s.a.x + t0 * dx, y: s.a.y + t0 * dy }, b: { x: s.a.x + t1 * dx, y: s.a.y + t1 * dy } };
}

/* les demi-droites qui partent d'un point (une par côté de chaque trait qui passe par lui) */
export function rays(scene, V) {
  const out = [], P = Object.fromEntries(scene.pts.map(p => [p.n, p]));
  for (const L of scene.lines) {
    if (!L.on.includes(V.n)) continue;
    const dx = L.q.x - L.p.x, dy = L.q.y - L.p.y, len = Math.hypot(dx, dy); if (len < 1) continue;
    const u = { x: dx / len, y: dy / len }, t = (V.x - L.p.x) * u.x + (V.y - L.p.y) * u.y;
    const others = L.on.filter(n => n !== V.n && P[n]).map(n => ({ n, t: (P[n].x - L.p.x) * u.x + (P[n].y - L.p.y) * u.y }));
    const sides = [];
    if (L.k === "line") sides.push(1, -1);
    else if (L.k === "ray") { sides.push(1); if (t > 1) sides.push(-1); }
    else { if (t < len - 1) sides.push(1); if (t > 1) sides.push(-1); }
    for (const s of sides) {
      const near = others.filter(o => (o.t - t) * s > 1).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
      const d = dirOf(V, { x: V.x + s * u.x, y: V.y + s * u.y });
      if (out.some(r => Math.abs(n360(r.d - d + 180) - 180) < 0.5)) continue;
      out.push({ d, n: near ? near.n : L.id + (s > 0 ? "+" : "-"), line: L.id });
    }
  }
  return out.sort((a, b) => a.d - b.d);
}

/* les angles élémentaires : entre 2 demi-droites voisines, moins de 180°.
   La mesure se calcule sur les directions arrondies au degré : autour d'un point, les mesures font toujours 360 (jamais 359 ou 361). */
export function atoms(scene) {
  const out = [];
  for (const V of scene.pts) {
    const R = rays(scene, V); if (R.length < 2) continue;
    R.forEach((r, i) => {
      const nx = R[(i + 1) % R.length], span = n360(nx.d - r.d) || 360, val = n360(Math.round(nx.d) - Math.round(r.d)) || 360;
      if (span >= 179.5 || span < 0.5 || val >= 180 || val < 1) return;
      const key = V.n + "|" + [r.n, nx.n].sort().join("|");
      /* couleur : 3 couleurs qui alternent autour du point, jamais 2 angles voisins de la même couleur */
      const col = i === R.length - 1 && R.length % 3 === 1 ? 1 : i % 3;
      out.push({ v: V.n, V: { x: V.x, y: V.y }, a: r.d, span, val, n1: r.n, n2: nx.n, key, col, l1: r.line, l2: nx.line });
    });
  }
  return out;
}

/* Placer les noms des points et les mesures.
   o = { W, H, avoid:[boîtes de l'interface], obst:[autres boîtes à éviter : petits carrés], right:Set(clés des angles droits codés),
         marks:{clé:"a"|"b"|"c"}, focus:nom|null, all:bool }
   Retour : { names:[{n,x,y,w,h}], meas:[{key,x,y,w,h,t,c,forced,r}], hidden:[atomes cachés] }.
   r = rayon de l'arc : il va jusqu'à sa mesure (on voit à quel angle est le nombre). */
export const NAME_FS = 17, MEAS_FS = 16, R_ARC = 18;
/* « Texte plus grand » (réglage de l'appli, clé angles-big) : les boîtes grandissent avec le texte (CSS html.big), le placement reste juste */
export let TXK = 1;
export const setTxt = k => { TXK = k; };
export const nameBox = n => ({ w: (n.length * 10.5 + 6) * TXK, h: 20 * TXK });
export const measBox = t => ({ w: (t.length * 9.6 + 8) * TXK, h: 21 * TXK });
/* un arc (sommet V, rayon r, de la direction a sur span degrés) passe-t-il dans la boîte b ? */
export function arcHitsBox(V, r, a, span, b, m = 1) {
  const dx = Math.max(Math.abs(b.x - V.x) - b.w / 2 - m, 0), dy = Math.max(Math.abs(b.y - V.y) - b.h / 2 - m, 0);
  if (Math.hypot(dx, dy) > r) return false;
  const fx = Math.abs(b.x - V.x) + b.w / 2 + m, fy = Math.abs(b.y - V.y) + b.h / 2 + m; if (Math.hypot(fx, fy) < r) return false;
  const n = Math.max(2, Math.ceil(r * span * RAD / 3));
  for (let i = 0; i <= n; i++) { const q = pol(V, r, a + span * i / n); if (Math.abs(q.x - b.x) <= b.w / 2 + m && Math.abs(q.y - b.y) <= b.h / 2 + m) return true; }
  return false;
}
/* le rayon de l'arc d'une mesure posée en b : jusqu'à 4 px du bord de son nombre */
export function arcR(V, b, rA) { const d = dirOf(V, b), ext = Math.abs(Math.cos(d * RAD)) * b.w / 2 + Math.abs(Math.sin(d * RAD)) * b.h / 2; return Math.max(rA, Math.min(dist(V, b) - ext - 4, 260)); }
export function place(scene, ats, o) {
  const segs = scene.lines.map(drawnSeg), placed = [...(o.avoid || []), ...(o.obst || [])], names = [], meas = [], hidden = [], arcs = [];
  const inView = b => b.x - b.w / 2 >= 4 && b.x + b.w / 2 <= o.W - 4 && b.y - b.h / 2 >= 4 && b.y + b.h / 2 <= o.H - 4;
  const onPt = (b, m = 6) => scene.pts.some(p => boxPtDist(b, p) < m);
  /* un point hors de l'écran ou sous un bouton : ni nom ni mesure (ce n'est pas « caché », on ne le voit pas) */
  const under = q => (o.avoid || []).some(b => Math.abs(q.x - b.x) < b.w / 2 && Math.abs(q.y - b.y) < b.h / 2);
  const vis = q => q.x >= 0 && q.x <= o.W && q.y >= 0 && q.y <= o.H && !under(q);
  const free = (b, lines, ex = 0) => inView(b) && !placed.some(q => boxOver(b, q, 2)) && !onPt(b) && (!lines || !segs.some(s => boxHitsSeg(b, s, ex)));
  /* 1. les noms des points : dans le plus grand espace entre les traits ; toujours écrits */
  for (const V of scene.pts) {
    if (!vis(V)) continue;
    const R = rays(scene, V), { w, h } = nameBox(V.n), ds = [];
    if (R.length) {
      const g = R.map((r, i) => { const b = i + 1 < R.length ? R[i + 1].d : R[0].d + 360; return { m: r.d + (b - r.d) / 2, w: b - r.d }; }).sort((a, b) => b.w - a.w);
      for (const x of g) { ds.push(x.m); if (x.w > 70) ds.push(x.m - x.w / 4, x.m + x.w / 4); }
    }
    ds.push(315, 225, 45, 135, 270, 0, 180, 90); for (let d = 15; d < 360; d += 30) ds.push(d);
    const at = (r, d) => { const ext = Math.abs(Math.cos(d * RAD)) * w / 2 + Math.abs(Math.sin(d * RAD)) * h / 2, c = pol(V, r + ext, d); return { x: c.x, y: c.y, w, h }; };
    let got = null;
    /* la lettre lue sur la photo : juste sur celle du livre (une seule lettre à lire) si la place est libre */
    if (V.lb) { const b = { x: V.x + V.lb.x, y: V.y + V.lb.y, w, h }; if (Math.hypot(V.lb.x, V.lb.y) < 80 && inView(b) && !placed.some(q => boxOver(b, q, 2)) && !onPt(b, 4)) got = b; }
    if (!got) for (const lines of [true, false]) { for (const r of [7, 10, 14]) { for (const d of ds) { const b = at(r, d); if (free(b, lines, 1)) { got = b; break; } } if (got) break; } if (got) break; }
    /* rien de libre tout près : un peu plus loin, en tournant ; toujours rien : pas de nom (le point est coincé contre l'interface) */
    if (!got) for (let r = 18; r <= 60 && !got; r += 6) for (let d = 0; d < 360; d += 20) { const b = at(r, d); if (free(b, false)) { got = b; break; } }
    if (!got) continue;
    placed.push(got); names.push({ n: V.n, ...got });
  }
  /* 2. les mesures : la place à toi d'abord (focus), puis les angles coloriés, puis les autres (les plus serrés d'abord) */
  const mk = o.marks || {}, foc = o.focus, order = ats.filter(a => vis(a.V) && !(o.right && o.right.has(a.key) && !mk[a.key])).map(a => ({ a, pr: a.v === foc ? 0 : mk[a.key] ? 1 : 2 })).filter(x => x.pr < 2 || o.all)
    .sort((x, y) => x.pr - y.pr || x.a.span - y.a.span);
  /* vue depuis le sommet : aucun trait entre les deux (sauf les traits qui passent par le sommet : le calcul les croirait coupés, à un arrondi près) */
  const through = Object.fromEntries(scene.lines.map(L => [L.id, L.on]));
  const seen = (a, c) => !segs.some(s => !through[s.id].includes(a.v) && segCross(a.V, c, s.a, s.b));
  for (const { a, pr } of order) {
    const m = mk[a.key], t = a.lab || (m === "c" ? "?" : a.val + "°"), { w, h } = measBox(t), rA = a.rw || (m ? R_ARC + 4 : R_ARC), mid = a.a + a.span / 2;
    /* à qui est cette mesure ? toujours plus près de son sommet que de tout autre point (sinon on la croit à l'autre) */
    const mine = b => scene.pts.every(q => q.n === a.v || dist(b, q) > dist(b, a.V) * 1.3);
    const fits = (b, strict) => corners(b).every(c => inArc(dirOf(a.V, c), a.a, a.span, strict ? 1.5 : 0) && dist(a.V, c) >= rA + 3) && seen(a, b) && mine(b);
    /* son arc va jusqu'à elle : il ne passe sur aucun texte, ni tout près d'un autre point ; et aucun arc déjà tracé ne passe sur elle */
    const arcOk = b => { const r = arcR(a.V, b, rA);
      return !placed.some(q => q !== b && arcHitsBox(a.V, r, a.a, a.span, q)) && !scene.pts.some(q => q.n !== a.v && arcHitsBox(a.V, r, a.a, a.span, { x: q.x, y: q.y, w: 0, h: 0 }, 6))
        && !arcs.some(c => arcHitsBox(c.V, c.r, c.a, c.s, b)); };
    let got = null;
    outer: for (const r of [6, 10, 15, 21, 28, 36, 46, 58, 72, 90]) for (const f of [0, 0.15, -0.15, 0.3, -0.3]) {
      const d = mid + f * a.span, ext = Math.abs(Math.cos(d * RAD)) * w / 2 + Math.abs(Math.sin(d * RAD)) * h / 2, c = pol(a.V, rA + r + ext, d), b = { x: c.x, y: c.y, w, h };
      if (fits(b, true) && free(b, true) && arcOk(b)) { got = b; break outer; }
    }
    if (!got && pr < 2) {
      /* une mesure qu'on a demandée (point touché, angle colorié) : on la montre quand même, au plus près, sur l'ouverture de l'angle */
      /* (toujours plus près de son sommet que des autres points : sinon on la croirait à un autre) */
      forced: for (const r of [4, 8, 14, 22, 32, 44, 60]) for (const f of [0, 0.25, -0.25]) { const d = mid + f * a.span, ext = Math.max(w, h) / 2, c = pol(a.V, rA + r + ext, d), b = { x: c.x, y: c.y, w, h }; if (inView(b) && !placed.some(q => boxOver(b, q, 1)) && !onPt(b, 4) && mine(b)) { got = { ...b, forced: true }; break forced; } }
      if (!got) { const c = pol(a.V, rA + 14, mid); got = { x: c.x, y: c.y, w, h, forced: true }; }
    }
    if (got) { const r = arcR(a.V, got, rA); placed.push(got); arcs.push({ V: a.V, r, a: a.a, s: a.span }); meas.push({ key: a.key, ...got, t, c: m || ("p" + a.col), a, r }); }
    else hidden.push(a);
  }
  return { names, meas, hidden };
}
