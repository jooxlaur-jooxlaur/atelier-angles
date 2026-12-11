// Les tours, leurs zones (la zone = la forme de la preuve) et la simulation d'une vague.
// Aucun hasard : même carte + mêmes tours = même vague, au pas près (pas de 50 ms).
import { inSector, angTo, dist } from "./geom.js";

export const DT = 0.05;
// lien → tour. dmg par tir, cd = secondes entre 2 tirs, R = portée (unités de carte)
export const TOURS = {
  borne: { nom: "Borne", dmg: 1, cd: 1.0, R: 230 },
  opp: { nom: "Miroir", dmg: 1, cd: 0.8, R: 250 },
  line: { nom: "Rempart", dmg: 0.6, cd: 0.8, R: 250, slow: 0.5 },
  corner: { nom: "Équerre", dmg: 1, cd: 0.32, R: 190 },
  corr: { nom: "Rail", dmg: 2.2, cd: 1.1, R: 250 },
  alt: { nom: "Zigzag", dmg: 1.6, cd: 0.8, R: 250, perce: true },
  half: { nom: "Lance", dmg: 3.2, cd: 1.3, R: 430, perce: true, voit: true },
  tri: { nom: "Prisme", dmg: 0.8, cd: 0.6, R: 0, zoneTout: true, perce: true },
};
// les illusions. hp avant le réglage de la carte, v = unités par seconde, vies = ce qu'elle prend au Noyau
export const ILLUSIONS = {
  brume: { nom: "Brume", hp: 4, v: 50, r: 22, vies: 1 },
  rapide: { nom: "Rapide", hp: 2.5, v: 112, r: 16, vies: 1 },
  doute: { nom: "Doute", hp: 5, v: 55, r: 24, vies: 1, doute: 170 },
  bouclier: { nom: "Bouclier", hp: 6, v: 55, r: 24, vies: 1, bouclier: 0.35 },
  menteur: { nom: "Menteur", hp: 5, v: 60, r: 22, vies: 1, cache: true },
  geant: { nom: "Géant", hp: 22, v: 40, r: 36, vies: 3 },
};

const secZone = (C, id, R) => { const s = C.sectors[id], v = C.verts[s.v]; return { k: "sec", o: v.p, a: s.a.d, w: s.dv, R, id }; };
// la zone d'une tour = la forme de sa preuve
export function zones(C, T, coup, R) {
  if (!coup || coup.link === "borne") return [secZone(C, T, R)];
  switch (coup.link) {
    case "opp": return [secZone(C, T, R), secZone(C, coup.src[0], R)];
    case "line": return [T, ...coup.src].map(id => secZone(C, id, R));
    case "corner": return coup.info.right.secs.map(id => secZone(C, id, R));
    case "corr": case "alt": return [secZone(C, T, R), secZone(C, coup.src[0], R)];
    case "half": { const b = coup.info.bis; return [secZone(C, b.h1, R), secZone(C, b.h2, R)]; }
    case "tri": return [{ k: "poly", pts: coup.info.tri.v.map(n => C.verts[n].p) }];
  }
  return [secZone(C, T, R)];
}
export function dansZone(z, p) {
  if (z.k === "sec") return dist(z.o, p) <= z.R && inSector(angTo(z.o, p), z.a, z.a + z.w);
  let ins = false; const P = z.pts;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins;
  return ins;
}
// une tour posée : {T, link, coup, cert}
export function fabriquerTour(C, t) {
  const def = TOURS[t.link], k = t.cert ? 1.5 : 1, R = def.R * (t.cert ? 1.1 : 1);
  const s = C.sectors[t.T], v = C.verts[s.v], m = s.mid * Math.PI / 180;
  return { ...t, def, dmg: def.dmg * k, R, cdMax: def.cd, cd: 0, z: zones(C, t.T, t.coup, R), pos: [v.p[0] + 50 * Math.cos(m), v.p[1] + 50 * Math.sin(m)] };
}
// longueur d'un chemin et point à une distance donnée
export function chemin(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + dist(pts[i - 1], pts[i])); return { pts, L, len: L[L.length - 1] }; }
export function pointA(ch, d) {
  const { pts, L } = ch; if (d <= 0) return pts[0].slice(); if (d >= ch.len) return pts[pts.length - 1].slice();
  let i = 1; while (L[i] < d) i++;
  const f = (d - L[i - 1]) / (L[i] - L[i - 1]); return [pts[i - 1][0] + f * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + f * (pts[i][1] - pts[i - 1][1])];
}

// une vague : groupes [{type, n, path, at, gap}] ; hpk = réglage de la carte
export class Vague {
  constructor(C, carteJeu, tours, def, hpk) {
    this.C = C; this.paths = carteJeu.paths.map(chemin); this.tours = tours.map(t => fabriquerTour(C, t));
    this.hpk = hpk; this.t = 0; this.en = []; this.ev = []; this.tues = 0; this.fuites = 0; this.viesPerdues = 0; this.id = 0;
    this.sched = [];
    for (const g of def) for (let i = 0; i < g.n; i++) this.sched.push({ at: g.at + i * g.gap, type: g.type, path: g.path, hp: g.hp });
    this.sched.sort((a, b) => a.at - b.at || a.path - b.path);
    this.total = this.sched.length;
  }
  get fini() { return !this.sched.length && !this.en.length; }
  step() {
    const dt = DT; this.t += dt; this.ev = [];
    while (this.sched.length && this.sched[0].at <= this.t + 1e-9) {
      const s = this.sched.shift(), I = ILLUSIONS[s.type];
      const hp = I.hp * this.hpk * (s.hp || 1);
      this.en.push({ id: ++this.id, type: s.type, I, hp, hp0: hp, path: s.path, d: 0, p: this.paths[s.path].pts[0].slice(), slow: 1 });
    }
    // les Doutes éteignent les tours non certifiées autour d'eux
    for (const T of this.tours) T.off = !T.cert && this.en.some(e => e.I.doute && dist(e.p, T.pos) < e.I.doute);
    for (const e of this.en) {
      e.slow = 1;
      for (const T of this.tours) if (!T.off && T.def.slow && T.z.some(z => dansZone(z, e.p))) e.slow = Math.min(e.slow, T.def.slow);
      e.d += e.I.v * e.slow * dt; e.p = pointA(this.paths[e.path], e.d);
    }
    for (const e of this.en.filter(e => e.d >= this.paths[e.path].len)) { this.fuites++; this.viesPerdues += e.I.vies; this.ev.push({ k: "fuite", e }); }
    this.en = this.en.filter(e => e.d < this.paths[e.path].len);
    for (const T of this.tours) {
      T.cd -= dt; if (T.off || T.cd > 0) continue;
      const vis = this.en.filter(e => (!e.I.cache || T.cert || T.def.voit) && T.z.some(z => dansZone(z, e.p)));
      if (!vis.length) continue;
      const cibles = T.def.zoneTout ? vis : [vis.reduce((a, b) => (b.d / this.paths[b.path].len > a.d / this.paths[a.path].len ? b : a))];
      for (const e of cibles) {
        const k = e.I.bouclier && !T.def.perce ? e.I.bouclier : 1;
        e.hp -= T.dmg * k; this.ev.push({ k: "tir", T, e });
      }
      T.cd = T.cdMax;
    }
    for (const e of this.en.filter(e => e.hp <= 1e-9)) { this.tues++; this.ev.push({ k: "mort", e }); }
    this.en = this.en.filter(e => e.hp > 1e-9);
  }
  jusquauBout(max = 200) { while (!this.fini && this.t < max) this.step(); return { tues: this.tues, fuites: this.fuites, vies: this.viesPerdues, total: this.total }; }
}
