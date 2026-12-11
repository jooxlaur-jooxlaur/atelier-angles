// La carte 1-1 (le 1er quart d'heure, passes-octalysis.md 3.4), faite à la main et réglée par simulation :
// vague 1 : la tour du 62° suffit ; vague 2 : il faut le Miroir ; vague 3 : il faut un Rempart ; vague 4 : les 4 tours.
// Le Noyau est au carrefour : les illusions arrivent chacune par un angle.
import { carte } from "./carte.js";
import { vec } from "./geom.js";
import { versCode } from "./code.js";

export function carte11() {
  const O = [500, 420];
  const spec = { anchors: { O }, roads: [{ id: "a", at: "O", t: 200, d: 194 }, { id: "b", at: "O", t: 260, d: 272 }] };
  const C = carte(spec);
  const edge = m => { const u = vec(m); let t = 1e9; for (const [k, hi] of [[0, 1000], [1, 900]]) if (Math.abs(u[k]) > 1e-9) for (const b of [0, hi]) { const tt = (b - O[k]) / u[k]; if (tt > 0) t = Math.min(t, tt); } return [O[0] + t * u[0], O[1] + t * u[1]]; };
  const rad = id => { const m = C.sectors[id].mid, u = vec(m); return [edge(m), [O[0] + 48 * u[0], O[1] + 48 * u[1]]]; };
  // O2 = le 60° donné (mesures rondes : 180 − 60 se fait de tête) (en haut à gauche), O0 en face, O3 et O1 à côté (118°)
  const paths = [rad("O2"), rad("O0"), rad("O3"), rad("O1")];
  const g = (path, n, at, gap) => ({ type: "brume", n, path, at, gap, hp: 0.6 });
  const vagues = [
    [{ ...g(0, 3, 0.5, 2.2), hp: 0.5 }],
    [g(1, 3, 0.5, 2.8)],
    [g(2, 4, 0.5, 2.6), g(1, 2, 4, 2.6)],
    [g(3, 4, 0.5, 2.4), g(2, 3, 1.7, 2.6), g(0, 3, 3, 2.6)],
  ];
  const carteJeu = {
    monde: 0, modele: 0, graine: 1, nomModele: "X", code: versCode(0, 0, 1), spec, givens: ["O2"], liens: ["opp", "line"],
    intro: { 1: ["opp"], 2: ["line"] }, noyau: O, noyauCentre: true, paths, vagues, energie: { depart: 2, parVague: 3 }, hpk: 0.8, tuto: true,
  };
  return { C, carteJeu };
}
