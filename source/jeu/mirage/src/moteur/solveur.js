// Ce qu'on peut prouver depuis les données : de proche en proche (comme le guide de l'appli).
import { coups, candidats } from "./liens.js";
import { parKey } from "./carte.js";

export function etatDepart(C, givens) {
  const val = {};
  for (const id of givens) val[id] = C.sectors[id] ? C.sectors[id].tv : (C.bis.find(b => b.whole.id === id) || {}).whole.tv;
  for (const r of C.right) if (r.secs.length === 1) val[r.secs[0]] = 90;
  return { val, par: new Set(C.par.map(([a, b]) => parKey(a, b))), notPar: new Set() };
}

// fermeture : chaque terrain trouvable, à quelle étape (profondeur) et par quels liens au moment où il devient trouvable
export function resoudre(C, st0, links) {
  const st = { val: { ...st0.val }, par: new Set(st0.par), notPar: new Set(st0.notPar) };
  const prof = {}, preuves = {};
  for (const id of Object.keys(st.val)) prof[id] = 0;
  for (let d = 1; d < 40; d++) {
    const nouv = [];
    for (const T of C.terrains) {
      if (st.val[T] != null) continue;
      const m = coups(C, st, T, links);
      if (m.length) nouv.push([T, m]);
    }
    if (!nouv.length) break;
    for (const [T, m] of nouv) { st.val[T] = m[0].value; prof[T] = d; preuves[T] = m; }
  }
  return { st, prof, preuves, tout: C.terrains.every(T => st.val[T] != null) };
}

// les liens qui pourraient un jour servir à T (forme seulement), pour savoir quelles tours sont possibles
export function liensPossibles(C, T, links) { return [...new Set(candidats(C, T, links).map(c => c.link))]; }
