// La carte = une figure du cours : routes (droites ou demi-droites), carrefours, terrains (les angles).
// Deux géométries pour une même figure :
//  - le DESSIN (d) : ce qu'on voit, déformé par le Mirage (pas à l'échelle) ;
//  - le VRAI (t) : les directions entières qui donnent les mesures.
// Les deux doivent avoir le même ordre des routes autour de chaque carrefour (sinon la carte est refusée).
import { vec, n360, inter, clip, dist } from "./geom.js";

const LETTRES = "ABCDEFGHJKLMNPRSTUVXYZ"; // sans I, O, Q, W (O est gardé pour un carrefour seul)
export const W = 1000, H = 900, BORD = 110, BOUT = 46, CADRE = 270;

export function carte(spec) {
  const err = m => ({ err: m });
  const Wd = spec.W || W, Hd = spec.H || H;
  const anc = spec.anchors || {};
  const roads = spec.roads.map(r => {
    const P = typeof r.at === "string" ? anc[r.at] : r.at;
    const u = vec(r.d), c = clip(P, u, 0, 0, Wd, Hd);
    if (!c) return null;
    const lo = r.kind === "ray" ? 0 : c[0];
    if (r.kind === "ray" && c[1] <= 0) return null;
    return { id: r.id, kind: r.kind || "line", P, u, d: n360(r.d), t: n360(r.t), lo, hi: c[1], nm: r.nm || null, st: [] };
  });
  if (roads.some(r => !r)) return err("route hors carte");
  const R = Object.fromEntries(roads.map(r => [r.id, r]));
  // carrefours
  const V = [];
  for (let i = 0; i < roads.length; i++) for (let j = i + 1; j < roads.length; j++) {
    const a = roads[i], b = roads[j], x = inter(a.P, a.u, b.P, b.u);
    if (!x) continue;
    if (x.t < a.lo - 1e-6 || x.t > a.hi || x.s < b.lo - 1e-6 || x.s > b.hi) continue;
    if (x.x < BORD || x.x > Wd - BORD || x.y < BORD || x.y > Hd - BORD) return err("carrefour trop près du bord");
    let v = V.find(v => dist(v.p, [x.x, x.y]) < 0.5);
    if (!v) { for (const w of V) if (dist(w.p, [x.x, x.y]) < 90) return err("carrefours trop serrés"); v = { p: [x.x, x.y], roads: new Set() }; V.push(v); }
    v.roads.add(a.id); v.roads.add(b.id);
  }
  if (!V.length) return err("aucun carrefour");
  // le cadre : ce que l'écran montre (les carrefours et la portée des tours autour) ; les bouts nommés sont à son bord
  let x0 = Math.min(...V.map(v => v.p[0])) - CADRE, x1 = Math.max(...V.map(v => v.p[0])) + CADRE, y0 = Math.min(...V.map(v => v.p[1])) - CADRE, y1 = Math.max(...V.map(v => v.p[1])) + CADRE;
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(Wd, x1); y1 = Math.min(Hd, y1);
  const cadre = [x0, y0, x1, y1];
  // stations le long des routes : carrefours et bouts (points nommés près du bord du cadre)
  for (const r of roads) {
    for (const v of V) if (v.roads.has(r.id)) r.st.push({ v, t: (v.p[0] - r.P[0]) * r.u[0] + (v.p[1] - r.P[1]) * r.u[1] });
    const cc = clip(r.P, r.u, x0, y0, x1, y1);
    if (!cc) return err("route hors du cadre");
    const ends = r.kind === "ray" ? [cc[1] - BOUT] : [cc[0] + BOUT, cc[1] - BOUT];
    for (const t of ends) r.st.push({ end: true, t, p: [r.P[0] + t * r.u[0], r.P[1] + t * r.u[1]] });
    r.st.sort((a, b) => a.t - b.t);
    for (let k = 0; k + 1 < r.st.length; k++) if (r.st[k + 1].t - r.st[k].t < 70) return err("points trop serrés sur une route");
    if (r.kind === "ray" && !r.st[0].v) return err("demi-droite sans origine");
  }
  // noms : les carrefours (O s'il est seul), puis les bouts
  const names = new Set(), pts = {};
  const take = (pref) => { if (pref && !names.has(pref)) { names.add(pref); return pref; } for (const c of LETTRES) if (!names.has(c)) { names.add(c); return c; } throw new Error("plus de lettres"); };
  const vs = V.slice().sort((a, b) => a.p[1] - b.p[1] || a.p[0] - b.p[0]);
  const fix = spec.names || {};
  vs.forEach((v, i) => { v.n = take(fix["v" + i] || (V.length === 1 ? "O" : null)); pts[v.n] = v.p; });
  const ends = [];
  for (const r of roads) for (const s of r.st) if (s.end) ends.push(s);
  ends.sort((a, b) => Math.atan2(a.p[1] - (y0 + y1) / 2, a.p[0] - (x0 + x1) / 2) - Math.atan2(b.p[1] - (y0 + y1) / 2, b.p[0] - (x0 + x1) / 2));
  ends.forEach(s => { s.n = take(); pts[s.n] = s.p; });
  const nameOf = s => s.v ? s.v.n : s.n;
  // rayons et secteurs à chaque carrefour
  const verts = {}, sectors = {};
  for (const v of vs) {
    const rays = [];
    for (const id of v.roads) {
      const r = R[id], k = r.st.findIndex(s => s.v === v);
      if (k + 1 < r.st.length) rays.push({ road: id, s: 1, d: r.d, t: r.t, next: nameOf(r.st[k + 1]) });
      if (k > 0) rays.push({ road: id, s: -1, d: n360(r.d + 180), t: n360(r.t + 180), next: nameOf(r.st[k - 1]) });
    }
    rays.sort((a, b) => a.d - b.d);
    const n = rays.length, sec = [];
    let sumT = 0;
    for (let k = 0; k < n; k++) {
      const a = rays[k], b = rays[(k + 1) % n];
      const dv = n360(b.d - a.d), tv = n360(b.t - a.t);
      sumT += tv;
      const id = v.n + k;
      sectors[id] = { id, v: v.n, k, a, b, dv, tv, name: a.next + v.n + b.next, mid: n360(a.d + dv / 2), terrain: tv > 1e-6 && tv < 180 - 1e-6 };
      sec.push(id);
    }
    if (Math.abs(sumT - 360) > 1e-6) return err("le Mirage a changé l'ordre des routes en " + v.n);
    verts[v.n] = { n: v.n, p: v.p, roads: [...v.roads], rays, sectors: sec };
  }
  const C = { W: Wd, H: Hd, cadre, roads: R, roadList: roads.map(r => r.id), verts, sectors, pts, par: [], right: [], bis: [], tri: [], spec };
  C.terrains = Object.values(sectors).filter(s => s.terrain).map(s => s.id);
  C.vOf = (a, b) => Object.values(verts).find(v => v.roads.includes(a) && v.roads.includes(b));
  // parallèles données
  for (const [a, b] of spec.par || []) {
    if (!R[a] || !R[b] || Math.abs(n360(R[a].t - R[b].t + 90) % 180 - 90) > 1e-6) return err("parallèles fausses " + a + b);
    C.par.push([a, b].sort());
  }
  // angle droit codé (peut être fait de plusieurs terrains)
  for (const q of spec.right || []) {
    const v = C.vOf(q.a[0], q.b[0]); if (!v) return err("angle droit sans carrefour");
    const c = comp(C, v.n, q.a, q.b, x => Math.abs(x - 90) < 1e-6) || comp(C, v.n, q.b, q.a, x => Math.abs(x - 90) < 1e-6);
    if (!c) return err("angle droit faux");
    C.right.push(c);
  }
  for (const q of spec.bis || []) {
    const v = C.vOf(q.a[0], q.m[0]); if (!v) return err("bissectrice sans carrefour");
    let [qa, qb] = [q.a, q.b], h1 = comp(C, v.n, qa, q.m, () => true), h2 = comp(C, v.n, q.m, qb, () => true);
    if (!h1 || !h2 || h1.secs.length !== 1 || h2.secs.length !== 1) { [qa, qb] = [q.b, q.a]; h1 = comp(C, v.n, qa, q.m, () => true); h2 = comp(C, v.n, q.m, qb, () => true); }
    if (!h1 || !h2 || h1.secs.length !== 1 || h2.secs.length !== 1) return err("bissectrice mal faite");
    if (Math.abs(h1.tv - h2.tv) > 1e-6) return err("bissectrice fausse");
    const w = comp(C, v.n, qa, qb, () => true);
    C.bis.push({ v: v.n, h1: h1.secs[0], h2: h2.secs[0], whole: w, road: q.m[0] });
  }
  for (const t of spec.tri || []) {
    const [r1, r2, r3] = t, A = C.vOf(r1, r2), B = C.vOf(r2, r3), Cc = C.vOf(r3, r1);
    if (!A || !B || !Cc) return err("triangle incomplet");
    const inner = (v, ra, ta, rb, tb) => {
      const sa = toward(C, v, ra, ta), sb = toward(C, v, rb, tb);
      const c = comp(C, v.n, [ra, sa], [rb, sb], x => x < 180) || comp(C, v.n, [rb, sb], [ra, sa], x => x < 180);
      return c && c.secs.length === 1 ? c.secs[0] : null;
    };
    const ia = inner(A, r1, Cc, r2, B), ib = inner(B, r2, A, r3, Cc), ic = inner(Cc, r3, B, r1, A);
    if (!ia || !ib || !ic) return err("angle du triangle coupé");
    const s = [ia, ib, ic].reduce((x, id) => x + sectors[id].tv, 0);
    if (Math.abs(s - 180) > 1e-6) return err("triangle faux");
    C.tri.push({ v: [A.n, B.n, Cc.n], roads: t, s: [ia, ib, ic], name: A.n + B.n + Cc.n });
  }
  return C;
}
// sens d'une route (r) au carrefour v pour aller vers le carrefour w : +1 ou -1
function toward(C, v, r, w) { const u = C.roads[r].u; return ((w.p[0] - v.p[0]) * u[0] + (w.p[1] - v.p[1]) * u[1]) > 0 ? 1 : -1; }
// l'angle (fait d'un ou plusieurs terrains) qui va du rayon a au rayon b, à son carrefour
export function comp(C, vn, a, b, ok) {
  const v = C.verts[vn], n = v.rays.length;
  const i = v.rays.findIndex(r => r.road === a[0] && r.s === a[1]), j = v.rays.findIndex(r => r.road === b[0] && r.s === b[1]);
  if (i < 0 || j < 0 || i === j) return null;
  const secs = []; let tv = 0;
  for (let k = i; k !== j; k = (k + 1) % n) { secs.push(v.sectors[k]); tv += C.sectors[v.sectors[k]].tv; }
  if (!ok(tv)) return null;
  return { v: vn, from: i, secs, tv, id: vn + ":" + i + ":" + secs.length, name: v.rays[i].next + vn + v.rays[j].next };
}
export const parKey = (a, b) => [a, b].sort().join("|");
