/* Le rapporteur du jeu (quartier.md, section 5 « Le rapporteur : tous les détails pour se repérer ») : demi-disque transparent,
   la croix (l'origine) au milieu du bord droit, la ligne de foi, 2 rangées (dehors : 0 à gauche ; dedans : 0 à droite, comme art/tools.js),
   un petit trait par degré, un moyen tous les 5, un grand et un nombre tous les 10. Dessiné autour de la croix (0, 0), le 0 du dedans vers la droite.
   L'aide (aid) : 0 = la rangée qui part de 0 en couleur, l'autre pâlit ; 1 = seulement son 0 en couleur ; 2 = le vrai rapporteur, d'une couleur.
   lit = la rangée suivie au doigt jusqu'à ce nombre (les nombres passés s'allument) ; hi = un nombre entouré. */
import { C, T } from "./draw.js";
const rad = d => d * Math.PI / 180, f = v => (+v).toFixed(1);
export const ROW_IN = "#1F7A8C";
export function protSVG({ r = 140, row = null, aid = 2, lit = -1, hi = null, glowCross = false, glowFoi = false } = {}) {
  let ticks = "", nums = "";
  for (let d = 0; d <= 180; d++) {
    const L = d % 10 === 0 ? 14 : d % 5 === 0 ? 9 : 5, c = Math.cos(rad(d)), s = -Math.sin(rad(d));
    ticks += `M${f(c * r)} ${f(s * r)}L${f(c * (r - L))} ${f(s * (r - L))}`;
  }
  const ro = r - 25, ri = r - 44;
  for (let n = 0; n <= 180; n += 10) {
    for (const k of ["out", "in"]) {
      const a = k === "out" ? 180 - n : n, rr = k === "out" ? ro : ri, x = Math.cos(rad(a)) * rr, y = -Math.sin(rad(a)) * rr;
      const good = row === k, on = good && lit >= n, isHi = good && hi === n;
      let col = k === "out" ? C.ink : ROW_IN, fw = k === "out" ? 700 : 600, op = 1;
      if (row && aid === 0) { if (good) col = on ? C.found : "#4B7FB8"; else op = .38; }
      if (row && aid === 1 && good && n === 0) col = C.found;
      if (on) fw = 800;
      const fs = k === "out" ? 12 : 10.5;
      nums += (isHi ? `<circle cx="${f(x)}" cy="${f(y)}" r="11" fill="#FBE3EE" stroke="${C.ask}" stroke-width="2"/>` : on && aid === 0 ? `<circle cx="${f(x)}" cy="${f(y)}" r="9.5" fill="#DCE9F6"/>` : "")
        + `<text x="${f(x)}" y="${f(y)}" font-size="${fs}" font-weight="${fw}" text-anchor="middle" dominant-baseline="central" fill="${col}" opacity="${op}" transform="rotate(${f(90 - a)} ${f(x)} ${f(y)})" data-row="${k}" data-n="${n}">${n}</text>`;
    }
  }
  const band = row && aid === 0 ? (() => { const rr = row === "out" ? ro : ri; return `<path d="M${-rr} 0A${rr} ${rr} 0 0 1 ${rr} 0" fill="none" stroke="#DCE9F6" stroke-width="17" stroke-linecap="round" opacity=".85"/>`; })() : "";
  return `<g class="prot">
    <path d="M${-r - 6} 16V0A${r + 6} ${r + 6} 0 0 1 ${r + 6} 0V16Z" fill="#DCEFF5" fill-opacity=".72" stroke="#5E8796" stroke-width="2" stroke-linejoin="round"/>
    ${band}
    <path d="${ticks}" stroke="${C.ink}" stroke-width="1" fill="none"/>
    ${nums}
    <path data-k="foi" d="M${-r} 0H${r}" stroke="${glowFoi ? C.found : C.ink}" stroke-width="${glowFoi ? 3 : 1.3}"/>
    ${glowCross ? `<circle cx="0" cy="0" r="15" fill="#F7E9CF" class="halo"/>` : ""}
    <g data-k="croix"><circle cx="0" cy="0" r="4.5" fill="#fff" stroke="${C.ink}" stroke-width="1.4"/><path d="M-10 0h20M0 -10v10" stroke="${C.ink}" stroke-width="1.6"/></g>
  </g>`;
}
/* Où est un nombre de la rangée k (en coordonnées du rapporteur, avant de le tourner). */
export function numAt(n, k, r = 140) { const a = k === "out" ? 180 - n : n, rr = k === "out" ? r - 25 : r - 44; return [Math.cos(rad(a)) * rr, -Math.sin(rad(a)) * rr]; }
/* Un point du rapporteur posé en (x, y), tourné de th (degrés, sens inverse des aiguilles) : où il est sur le dessin. */
export const toFig = (x, y, th, p) => { const c = Math.cos(rad(th)), s = Math.sin(rad(th)); return [x + p[0] * c + p[1] * s, y - p[0] * s + p[1] * c]; };
export const place = (x, y, th, inner) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(-th)})">${inner}</g>`;
