// Les cartes : un modèle de figure (par monde) + une graine = toujours la même carte.
// La carte est réglée par une simulation : un bon joueur gagne, les seuls terrains donnés ne suffisent pas.
import { rng } from "./rng.js";
import { carte, W, H } from "./carte.js";
import { etatDepart, resoudre } from "./solveur.js";
import { coups } from "./liens.js";
import { vec, n360, angTo, dist, distSeg } from "./geom.js";
import { Vague, TOURS, ILLUSIONS, zones, dansZone, chemin, pointA } from "./vague.js";
import { versCode } from "./code.js";
import { carte11 } from "./fixes.js";

export const LIENS_MONDE = [
  ["opp", "line"], ["opp", "line", "corner"], ["opp", "line", "corner", "corr"], ["opp", "line", "corner", "corr", "alt"],
  ["opp", "line", "corner", "corr", "alt", "half"], ["opp", "line", "corner", "corr", "alt", "half", "tri"],
  ["opp", "line", "corner", "corr", "alt", "half", "tri"],
];
export const ILLU_MONDE = [["brume"], ["brume", "rapide"], ["brume", "rapide", "doute"], ["brume", "rapide", "doute", "bouclier"], ["brume", "rapide", "bouclier", "menteur"], ["brume", "rapide", "bouclier", "geant"], ["brume", "rapide", "doute", "bouclier", "menteur", "geant"]];

const mir = r => r.sign() * (3 + 5 * r());
const ang = (r, lo = 35, hi = 145) => { for (;;) { const v = r.int(lo, hi); if (Math.abs(v - 90) >= 10) return v; } };
const L = (id, at, t, d, kind) => ({ id, at, t: n360(t), d: n360(d), kind: kind || "line" });
const along = (P, t, k) => { const u = vec(t); return [P[0] + k * u[0], P[1] + k * u[1]]; };
const mid = r => [500 + r.int(-50, 50), 440 + r.int(-40, 40)];

// ---- les modèles de figures ----
export const MODELES = {
  X: r => { const O = mid(r), t = r.int(0, 179), v = ang(r); return { roads: [L("a", O, t, t + mir(r)), L("b", O, t + v, t + v + mir(r))] }; },
  X2: r => {
    const P = [500, 450 + r.int(-60, 60)], ta = r.int(-18, 18), da = ta + mir(r), B1 = along(P, da, -r.int(180, 240)), B2 = along(P, da, r.int(180, 240));
    const tb = ta + ang(r, 40, 140), tc = ta + ang(r, 40, 140);
    if (Math.abs(n360(tb - tc + 90) % 180 - 90) < 25) return null;
    return { roads: [L("a", P, ta, da), L("b", B1, tb, tb + mir(r)), L("c", B2, tc, tc + mir(r))], nv: 2 };
  },
  Star: r => {
    const O = mid(r), t = r.int(0, 179), a = r.int(35, 80), b = r.int(35, 80);
    if (a + b > 140 || Math.abs(180 - a - b - 90) < 10) return null;
    return { roads: [L("a", O, t, t + mir(r)), L("b", O, t + a, t + a + mir(r)), L("c", O, t + a + b, t + a + b + mir(r))] };
  },
  Fan: r => {
    const P = [500, 470 + r.int(-50, 50)], ta = r.int(-15, 15), s = r.sign(), a = r.int(35, 75), b = r.int(35, 75);
    if (180 - a - b < 35) return null;
    const da = ta + mir(r), O = along(P, da, -r.int(120, 200)), O2 = along(P, da, r.int(170, 230)), tb = ta + ang(r, 40, 140);
    return { roads: [L("a", P, ta, da), L("r", O, ta + s * a, ta + s * a + mir(r), "ray"), L("q", O, ta + s * (a + b), ta + s * (a + b) + mir(r), "ray"), L("b", O2, tb, tb + mir(r))], nv: 2 };
  },
  PerpRay: r => {
    const P = [500, 470 + r.int(-50, 50)], ta = r.int(-15, 15), s = r.sign(), g = r.int(25, 65);
    if (Math.abs(g - 45) < 4) return null;
    const da = ta + mir(r), O = along(P, da, -r.int(120, 190)), O2 = along(P, da, r.int(180, 230)), tb = ta + ang(r, 40, 140);
    return { roads: [L("a", P, ta, da), L("r", O, ta + s * 90, ta + s * 90 + mir(r), "ray"), L("q", O, ta + s * g, ta + s * g + mir(r), "ray"), L("b", O2, tb, tb + mir(r))], right: [{ a: ["a", 1], b: ["r", 1] }], nv: 2 };
  },
  Perp3: r => {
    const O = mid(r), t = r.int(0, 179), g = r.int(25, 65);
    if (Math.abs(g - 45) < 4) return null;
    return { roads: [L("a", O, t, t + mir(r)), L("b", O, t + 90, t + 90 + mir(r)), L("c", O, t + g, t + g + mir(r))], right: [{ a: ["a", 1], b: ["b", 1] }] };
  },
  Perp3X: r => {
    const P = [500 + r.int(-30, 30), 450 + r.int(-40, 40)], t = r.int(-15, 15), g = r.int(25, 65);
    if (Math.abs(g - 45) < 4) return null;
    const da = t + mir(r), O = along(P, da, -r.int(150, 200)), O2 = along(P, da, r.int(170, 220)), tb = t + ang(r, 40, 140);
    return { roads: [L("a", P, t, da), L("b", O, t + 90, t + 90 + mir(r)), L("c", O, t + g, t + g + mir(r)), L("d", O2, tb, tb + mir(r))], right: [{ a: ["a", 1], b: ["b", 1] }], nv: 2 };
  },
  Par1: r => {
    const tp = r.int(-15, 15), dp = tp + mir(r), y1 = 300 + r.int(-40, 30), y2 = 620 + r.int(-30, 40), tc = tp + ang(r, 35, 145);
    return { roads: [L("p", [500, y1], tp, dp), L("q", [500, y2], tp, dp), L("c", [500 + r.int(-60, 60), (y1 + y2) / 2], tc, tc + mir(r))], par: [["p", "q"]] };
  },
  Par2: r => {
    const tp = r.int(-12, 12), dp = tp + mir(r), y1 = 290 + r.int(-30, 30), y2 = 630 + r.int(-30, 30), t1 = tp + ang(r, 40, 140), t2 = tp + ang(r, 40, 140);
    if (Math.abs(n360(t1 - t2 + 90) % 180 - 90) < 20) return null;
    return { roads: [L("p", [500, y1], tp, dp), L("q", [500, y2], tp, dp), L("c", [300 + r.int(-30, 30), (y1 + y2) / 2], t1, t1 + mir(r)), L("e", [700 + r.int(-30, 30), (y1 + y2) / 2], t2, t2 + mir(r))], par: [["p", "q"]], nv: 4 };
  },
  Faux: r => { // ont l'air parallèles, ne le sont pas (pas de flèches)
    const tp = r.int(-12, 12), dp = tp + mir(r), k = r.sign() * r.int(3, 6), y1 = 300 + r.int(-30, 30), y2 = 620 + r.int(-30, 30), tc = tp + ang(r, 40, 140);
    return { roads: [L("p", [500, y1], tp, dp), L("q", [500, y2], tp + k, dp), L("c", [500 + r.int(-60, 60), (y1 + y2) / 2], tc, tc + mir(r))], faux: [["p", "q"]] };
  },
  FauxPar: r => { // un vrai couple de parallèles, un faux
    const tp = r.int(-10, 10), dp = tp + mir(r), k = r.sign() * r.int(3, 6), tc = tp + ang(r, 45, 135), te = tp + ang(r, 45, 135);
    if (Math.abs(n360(tc - te + 90) % 180 - 90) < 20) return null;
    return { roads: [L("p", [500, 250], tp, dp), L("q", [500, 470], tp, dp), L("s", [500, 690], tp + k, dp), L("c", [330 + r.int(-20, 20), 470], tc, tc + mir(r)), L("e", [690 + r.int(-20, 20), 470], te, te + mir(r))], par: [["p", "q"]], faux: [["q", "s"]], nv: 6 };
  },
  Zpar: r => {
    const tp = r.int(-12, 12), dp = tp + mir(r), y1 = 290 + r.int(-20, 20), y2 = 640 + r.int(-20, 20), X = [500 + r.int(-60, 60), y1];
    const a = r.int(45, 75), b = r.int(105, 135);
    return { roads: [L("p", [500, y1], tp, dp), L("q", [500, y2], tp, dp), L("c", X, tp + a, tp + a + mir(r)), L("e", X, tp + b, tp + b + mir(r))], par: [["p", "q"]], nv: 3 };
  },
  Bis: r => {
    const P = [500, 480 + r.int(-40, 40)], ta = r.int(-12, 12), s = r.sign(), h = r.int(28, 58), da = ta + mir(r), O = along(P, da, -r.int(100, 170)), O2 = along(P, da, r.int(190, 230)), tb = ta + ang(r, 40, 140);
    if (Math.abs(2 * h - 90) < 8) return null;
    return { roads: [L("a", P, ta, da), L("m", O, ta + s * h, ta + s * h + mir(r), "ray"), L("k", O, ta + s * 2 * h, ta + s * 2 * h + mir(r), "ray"), L("b", O2, tb, tb + mir(r))], bis: [{ a: ["a", 1], b: ["k", 1], m: ["m", 1] }], nv: 2, donneBis: true };
  },
  Demasq: r => { // le Mirage dit « parallèles » (rumeur) : vrai ou faux, à démasquer
    const vrai = r() < 0.5, tp = r.int(-12, 12), dp = tp + mir(r), k = vrai ? 0 : r.sign() * r.int(3, 7), y1 = 290 + r.int(-20, 20), y2 = 630 + r.int(-20, 20), t1 = tp + ang(r, 45, 135), t2 = tp + ang(r, 45, 135);
    if (Math.abs(n360(t1 - t2 + 90) % 180 - 90) < 20) return null;
    return { roads: [L("p", [500, y1], tp, dp), L("q", [500, y2], tp + k, dp), L("c", [310 + r.int(-20, 20), (y1 + y2) / 2], t1, t1 + mir(r)), L("e", [690 + r.int(-20, 20), (y1 + y2) / 2], t2, t2 + mir(r))], rumeur: [["p", "q"]], vrai, nv: 4 };
  },
  Tri: r => {
    const A = [500 + r.int(-80, 80), 210 + r.int(-30, 40)], B = [240 + r.int(-30, 60), 690 + r.int(-40, 30)], Cc = [770 + r.int(-60, 30), 640 + r.int(-30, 50)];
    const dAB = angTo(A, B), dBC = angTo(B, Cc), dCA = angTo(Cc, A);
    return { roads: [L("a", A, Math.round(dAB + mir(r)), dAB), L("b", B, Math.round(dBC + mir(r)), dBC), L("c", Cc, Math.round(dCA + mir(r)), dCA)], tri: [["a", "b", "c"]], nv: 3 };
  },
  TriPar: r => {
    const A = [500 + r.int(-60, 60), 170 + r.int(-20, 30)], B = [230 + r.int(-20, 40), 720 + r.int(-20, 20)], Cc = [780 + r.int(-40, 20), 700 + r.int(-20, 30)];
    const dAB = angTo(A, B), dBC = angTo(B, Cc), dCA = angTo(Cc, A), f = 0.45 + 0.1 * r(), M = [A[0] + f * (B[0] - A[0]), A[1] + f * (B[1] - A[1])];
    const tBC = Math.round(dBC + mir(r));
    return { roads: [L("a", A, Math.round(dAB + mir(r)), dAB), L("b", B, tBC, dBC), L("c", Cc, Math.round(dCA + mir(r)), dCA), L("m", M, tBC, dBC)], tri: [["a", "b", "c"]], par: [["b", "m"]], nv: 5 };
  },
};
// la campagne : pour chaque monde, ses 4 cartes (présenter, développer, retourner, défi) et les modèles des cartes défi
export const CAMPAGNE = [
  { modeles: ["X", "X2", "Star", "Fan"] },
  { modeles: ["PerpRay", "Perp3", "Perp3X", "Perp3X"] },
  { modeles: ["Par1", "Par2", "Faux", "FauxPar"] },
  { modeles: ["Par1", "Zpar", "Par2", "FauxPar"] },
  { modeles: ["Bis", "Demasq", "Demasq", "Bis"] },
  { modeles: ["Tri", "Tri", "TriPar", "Tri"] },
  { modeles: ["Star", "Par2", "TriPar"] },
];

// ---- les données : le moins possible, et tout doit se prouver avec les liens du monde ----
function choisirDonnees(C, r, links, spec) {
  const cand = r.shuffle(C.terrains.filter(id => !C.right.some(q => q.secs.length === 1 && q.secs[0] === id)));
  let giv = [];
  if (spec.donneBis && C.bis.length) giv.push(r() < 0.5 ? C.bis[0].whole.id : C.bis[0].h1);
  const ok = g => resoudre(C, etatDepart(C, g), links).tout;
  for (const id of cand) { if (ok(giv)) break; if (!giv.includes(id)) giv.push(id); }
  if (!ok(giv)) return null;
  for (const id of giv.slice()) { const g2 = giv.filter(x => x !== id); if (g2.length && ok(g2)) giv = g2; }
  return giv;
}

// ---- le Noyau et les chemins des illusions (en ligne droite, annoncés avant la vague) ----
function noyauEtChemins(C, r, giv, np) {
  const roadSegs = C.roadList.map(id => { const R = C.roads[id]; return [[R.P[0] + R.lo * R.u[0], R.P[1] + R.lo * R.u[1]], [R.P[0] + R.hi * R.u[0], R.P[1] + R.hi * R.u[1]]]; });
  const sides = r.shuffle(["bas", "haut", "gauche", "droite"]);
  let N = null;
  for (const sd of sides) {
    let best = null;
    for (let x = 90; x <= W - 90; x += 30) for (let y = 90; y <= H - 90; y += 30) {
      const p = [x, y], dRoad = Math.min(...roadSegs.map(s => distSeg(p, s[0], s[1])));
      if (dRoad < 60 || Object.values(C.verts).some(v => dist(v.p, p) < 170)) continue;
      const dSide = sd === "bas" ? H - y : sd === "haut" ? y : sd === "gauche" ? x : W - x;
      if (dSide > 200) continue;
      const sc = -dSide + 0.3 * Math.min(dRoad, 120) - 0.15 * Math.abs((sd === "bas" || sd === "haut" ? x - W / 2 : y - H / 2));
      if (!best || sc > best.sc) best = { p, sc };
    }
    if (best) { N = best.p; break; }
  }
  if (!N) return null;
  const vs = r.shuffle(Object.values(C.verts)), paths = [];
  for (let i = 0; i < np; i++) {
    const v = vs[i % vs.length], secs = v.sectors.filter(id => C.sectors[id].terrain && !giv.includes(id));
    if (!secs.length) return null;
    const S = C.sectors[r.pick(secs)], u = vec(S.mid), Wp = [v.p[0] + r.int(55, 95) * u[0], v.p[1] + r.int(55, 95) * u[1]];
    let a = angTo(N, Wp) + r.sign() * r.int(5, 30);
    // le bord dans cette direction, depuis le point de passage
    const d = vec(a); let t = Infinity;
    for (const [lo, hi, k] of [[0, W, 0], [0, H, 1]]) { if (Math.abs(d[k]) > 1e-9) for (const b of [lo, hi]) { const tt = (b - Wp[k]) / d[k]; if (tt > 0) t = Math.min(t, tt); } }
    const Sp = [Wp[0] + t * d[0], Wp[1] + t * d[1]].map((x, k) => Math.max(0, Math.min(k ? H : W, x)));
    if (dist(Sp, Wp) < 150) return null;
    const pts = [Sp, Wp, N], ch = chemin(pts);
    if (ch.len < 520) return null;
    if (paths.some(p => dist(p[0], Sp) < 120)) return null;
    paths.push(pts);
  }
  return { N, paths };
}

// ---- les vagues ----
function fabriquerVagues(r, monde, nPaths, nV) {
  const types = ILLU_MONDE[monde], V = [];
  for (let k = 0; k < nV; k++) {
    const g = [];
    if (k === 0) g.push({ type: "brume", n: 3, path: 0, at: 0.5, gap: 1.6 });
    else {
      const nouveau = types[types.length - 1];
      for (let p = 0; p < nPaths; p++) {
        const ty = (k + p) % 2 === 0 ? "brume" : r.pick(types);
        g.push({ type: ty, n: ty === "geant" ? 1 : 2 + Math.floor(k * 0.8), path: p, at: 0.5 + p * 1.3, gap: ty === "rapide" ? 0.9 : 1.5 });
      }
      if (k >= 2 && types.length > 1) g.push({ type: nouveau, n: nouveau === "geant" ? 1 : 2, path: k % nPaths, at: 6, gap: 2 });
    }
    V.push(g);
  }
  return V;
}

// ---- le joueur modèle (pour régler la carte) : à chaque Préparer, la tour la plus utile qu'il sait prouver ----
export const couverture = (C, carteJeu, tour, futures) => {
  const T = { ...tour, def: TOURS[tour.link] }, R = T.def.R, z = zones(C, tour.T, tour.coup, R);
  const dps = T.def.slow ? 1.4 : T.def.dmg / T.def.cd;
  let s = 0;
  for (const [pi, w] of futures) { const ch = chemin(carteJeu.paths[pi]); let n = 0; for (let d = 0; d < ch.len; d += 12) if (z.some(zz => dansZone(zz, pointA(ch, d)))) n++; s += w * n * 12 / 60 * dps; }
  return s;
};
export function planModele(C, carteJeu, links, naif) {
  const st = etatDepart(C, carteJeu.givens), tours = [], plan = [];
  let E = carteJeu.energie.depart;
  carteJeu.vagues.forEach((vg, k) => {
    if (k > 0) E += carteJeu.energie.parVague;
    const futures = []; for (const v of carteJeu.vagues.slice(k)) for (const g of v) futures.push([g.path, g.n]);
    const fut = new Map(); for (const [p, n] of futures) fut.set(p, (fut.get(p) || 0) + n);
    const F = [...fut.entries()];
    for (;;) {
      if (E < 2) break;
      const libres = C.terrains.filter(T => !tours.some(t => t.T === T));
      const opts = [];
      for (const T of libres) {
        if (st.val[T] != null) opts.push({ T, link: "borne", coup: null });
        else for (const c of coups(C, st, T, links)) opts.push({ T, link: c.link, coup: c });
      }
      if (!opts.length) break;
      // le débutant pose d'abord ses tours sur ce qu'il connaît déjà (les Bornes), puis prouve
      for (const o of opts) o.sc = couverture(C, carteJeu, o, F) + 0.01 + (naif && o.link === "borne" ? 1e6 : 0);
      opts.sort((a, b) => b.sc - a.sc);
      const o = opts[0];
      if (o.coup) st.val[o.T] = o.coup.value;
      tours.push({ T: o.T, link: o.link, coup: o.coup }); E -= 2;
    }
    plan.push(tours.slice());
  });
  return plan;
}
export function jouerPlan(C, carteJeu, plan, hpk) {
  let vies = 10; const res = [];
  carteJeu.vagues.forEach((vg, k) => {
    // le bon joueur certifie ses tours dès le monde 3 (une Borne, posée sur une donnée, n'a rien à certifier)
    const tours = plan[k].map(t => ({ ...t, cert: carteJeu.monde >= 2 && t.link !== "borne" }));
    const s = new Vague(C, carteJeu, tours, vg, hpk * (1 + 0.12 * k)).jusquauBout();
    vies -= s.vies; res.push(s);
  });
  return { vies, res };
}

// ---- une carte complète ----
export function genererCarte(monde, modele, graine, opts = {}) {
  if (monde === 0 && modele === 0) { const f = carte11(); f.carteJeu.graine = graine; f.carteJeu.code = versCode(0, 0, graine); return f; }
  const r = rng((graine * 7919 + monde * 104729 + modele * 1299709) >>> 0);
  const nomModele = (CAMPAGNE[monde] && CAMPAGNE[monde].modeles[modele]) || opts.modele;
  const links = LIENS_MONDE[monde];
  for (let essai = 0; essai < 3000; essai++) {
    const spec = MODELES[nomModele](r);
    if (!spec) continue;
    // au début, des mesures rondes (calcul de tête possible) : de 10 en 10 au monde 1, de 5 en 5 au monde 2
    if (monde <= 1) { const pas = monde === 0 ? 10 : 5; for (const rd of spec.roads) rd.t = n360(Math.round(rd.t / pas) * pas); }
    const C = carte(spec);
    if (C.err) continue;
    if (spec.nv && Object.keys(C.verts).length !== spec.nv) continue;
    if (C.terrains.some(id => C.sectors[id].tv < 22 || C.sectors[id].dv < 26 || C.sectors[id].tv > 158)) continue;
    const giv = choisirDonnees(C, r, links, spec);
    const why = k => { if (opts.dbg) opts.dbg[k] = (opts.dbg[k] || 0) + 1; };
    if (!giv) { why("donnees"); continue; }
    const np = monde === 0 && modele === 0 ? 1 : Math.min(3, 1 + Math.floor((modele + monde) / 2));
    const nc = noyauEtChemins(C, r, giv, np);
    if (!nc) { why("chemins"); continue; }
    const nV = modele === 0 ? 4 : 5;
    const carteJeu = { monde, modele, graine, nomModele, code: versCode(monde, modele, graine), spec, givens: giv, liens: links, noyau: nc.N, paths: nc.paths, vagues: fabriquerVagues(r, monde, nc.paths.length, nV), energie: { depart: 4, parVague: 3 } };
    if (opts.sansReglage) return { C, carteJeu };
    const rg = regler(C, carteJeu, links);
    if (rg !== true) { why(rg); continue; }
    return { C, carteJeu };
  }
  return null;
}
// le réglage : la plus forte vague qu'un bon joueur tient avec 7 vies ou plus, puis 80 % ; refusé si les terrains donnés suffisent
function regler(C, carteJeu, links) {
  const plan = planModele(C, carteJeu, links);
  let lo = 0.3, hi = 8;
  if (jouerPlan(C, carteJeu, plan, lo).vies < 7) return "trop dur";
  for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (jouerPlan(C, carteJeu, plan, m).vies >= 7) lo = m; else hi = m; }
  // un débutant (Bornes d'abord, puis la tour la plus utile) doit gagner aussi : Noyau à 5 au moins au monde 1, à 1 ensuite
  const naif = planModele(C, carteJeu, links, true), seuil = carteJeu.monde <= 0 ? 5 : 1;
  let nlo = 0.05, nhi = lo;
  if (jouerPlan(C, carteJeu, naif, nhi).vies >= seuil) nlo = nhi;
  else for (let i = 0; i < 9; i++) { const m = (nlo + nhi) / 2; if (jouerPlan(C, carteJeu, naif, m).vies >= seuil) nlo = m; else nhi = m; }
  // la force n'est pas tout à fait monotone (une illusion plus faible arrive plus tôt) : on vérifie la valeur gardée
  let hk = Math.min(lo * 0.8, nlo * 0.95), essais = 0;
  while (essais++ < 6 && (jouerPlan(C, carteJeu, naif, hk).vies < seuil || jouerPlan(C, carteJeu, plan, hk).vies < 7)) hk *= 0.9;
  carteJeu.hpk = Math.round(hk * 100) / 100;
  if (jouerPlan(C, carteJeu, naif, carteJeu.hpk).vies < seuil || jouerPlan(C, carteJeu, plan, carteJeu.hpk).vies < 7) return "trop dur";
  if (carteJeu.hpk < lo * 0.35) return "trop dur";
  carteJeu.plan = plan.map(p => p.map(t => ({ T: t.T, link: t.link })));
  const g = seulsDonnes(C, carteJeu);
  carteJeu.donnesArretent = g;
  return g <= 0.5 ? true : "donnes suffisent";
}
// part des illusions arrêtées (vagues 2 et suivantes) avec une tour sur chaque terrain donné et rien d'autre
export function seulsDonnes(C, carteJeu) {
  const st = etatDepart(C, carteJeu.givens), tours = C.terrains.filter(T => st.val[T] != null).map(T => ({ T, link: "borne", coup: null }));
  let tues = 0, tot = 0;
  carteJeu.vagues.forEach((vg, k) => { if (k === 0) return; const s = new Vague(C, carteJeu, tours, vg, carteJeu.hpk * (1 + 0.12 * k)).jusquauBout(); tues += s.tues; tot += s.total; });
  return tot ? tues / tot : 0;
}
