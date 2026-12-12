/* Le rapporteur du jeu (quartier.md, section 5 « Le rapporteur : tous les détails pour se repérer ») : demi-disque transparent,
   la croix (l'origine) au milieu du bord droit, la ligne de foi, 2 rangées (dehors : 0 à gauche ; dedans : 0 à droite, comme art/tools.js),
   un petit trait par degré, un moyen tous les 5, un grand et un nombre tous les 10. Dessiné autour de la croix (0, 0), le 0 du dedans vers la droite.
   L'aide (aid) : 0 = la rangée qui part de 0 en couleur, l'autre pâlit ; 1 = seulement son 0 en couleur ; 2 = le vrai rapporteur, d'une couleur.
   lit = la rangée suivie au doigt jusqu'à ce nombre (les nombres passés s'allument) ; hi = le nombre à lire, en rose (entouré s'il est écrit, sinon un trait et une étiquette). */
import { C, T } from "./draw.js";
const rad = d => d * Math.PI / 180, f = v => (+v).toFixed(1);
export const ROW_IN = "#1F7A8C";
export function protSVG({ r = 140, row = null, aid = 2, lit = -1, hi = null, glowCross = false, glowFoi = false } = {}) {
  let ticks = "", nums = "";
  const q = r / 140; // tout suit le rayon : à 140, la rangée du dehors (rayon 115) a 20 de place entre 2 nombres, celle du dedans (99) 17
  for (let d = 0; d <= 180; d++) {
    const L = (d % 10 === 0 ? 14 : d % 5 === 0 ? 9 : 5) * q, c = Math.cos(rad(d)), s = -Math.sin(rad(d));
    ticks += `M${f(c * r)} ${f(s * r)}L${f(c * (r - L))} ${f(s * (r - L))}`;
  }
  const [ro, ri] = radii(r);
  for (let n = 0; n <= 180; n += 10) {
    for (const k of ["out", "in"]) {
      const a = k === "out" ? 180 - n : n, rr = k === "out" ? ro : ri, x = Math.cos(rad(a)) * rr, y = -Math.sin(rad(a)) * rr;
      const good = row === k, on = good && lit >= n, isHi = good && hi === n;
      let col = k === "out" ? C.ink : ROW_IN, fw = k === "out" ? 700 : 600, op = 1;
      if (row && aid === 0) { if (good) col = on ? C.found : "#4B7FB8"; else op = .38; }
      if (row && aid === 1 && good && n === 0) col = C.found;
      if (on) fw = 800;
      const fs = (k === "out" ? 9 : 8) * q; // mesuré (tests/quartier-atelier.js, protNums) : en 10, « 100 » et « 110 » se touchaient presque (1 d'écart sur 20) ; en 9, 3 d'écart. Sur téléphone, on lit avec la loupe.
      nums += (isHi ? `<circle data-k="hi-n" cx="${f(x)}" cy="${f(y)}" r="11" fill="#FBE3EE" stroke="${C.ask}" stroke-width="2"/>` : on && aid === 0 ? `<circle cx="${f(x)}" cy="${f(y)}" r="9.5" fill="#DCE9F6"/>` : "")
        + `<text x="${f(x)}" y="${f(y)}" font-size="${fs}" font-weight="${fw}" text-anchor="middle" dominant-baseline="central" fill="${col}" opacity="${op}" transform="rotate(${f(90 - a)} ${f(x)} ${f(y)})" data-row="${k}" data-n="${n}">${n}</text>`;
    }
  }
  /* hi pas sur un nombre écrit (55 tombe entre 50 et 60) : un trait rose sur la graduation et son nombre dans une étiquette, dehors. */
  let mark = "";
  if (hi !== null && row) {
    const a = row === "out" ? 180 - hi : hi, c = Math.cos(rad(a)), s = -Math.sin(rad(a)), rr = row === "out" ? ro : ri, R = r + 20 * q;
    mark = `<g data-k="hi"><path d="M${f(c * r)} ${f(s * r)}L${f(c * (rr + 8 * q))} ${f(s * (rr + 8 * q))}" stroke="${C.ask}" stroke-width="${f(3 * q)}" stroke-linecap="round"/>`
      + (hi % 10 ? `<rect x="${f(c * R - 15 * q)}" y="${f(s * R - 10 * q)}" width="${f(30 * q)}" height="${f(20 * q)}" rx="${f(10 * q)}" fill="#FBE3EE" stroke="${C.ask}" stroke-width="2" transform="rotate(${f(90 - a)} ${f(c * R)} ${f(s * R)})"/><text x="${f(c * R)}" y="${f(s * R)}" font-size="${f(12 * q)}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${C.ask}" transform="rotate(${f(90 - a)} ${f(c * R)} ${f(s * R)})">${hi}</text>` : "") + `</g>`;
  }
  const band = row && aid === 0 ? (() => { const rr = row === "out" ? ro : ri; return `<path d="M${-rr} 0A${rr} ${rr} 0 0 1 ${rr} 0" fill="none" stroke="#DCE9F6" stroke-width="17" stroke-linecap="round" opacity=".85"/>`; })() : "";
  return `<g class="prot">
    <path d="M${-r - 6} 16V0A${r + 6} ${r + 6} 0 0 1 ${r + 6} 0V16Z" fill="#DCEFF5" fill-opacity=".72" stroke="#5E8796" stroke-width="2" stroke-linejoin="round"/>
    ${band}
    <path d="${ticks}" stroke="${C.ink}" stroke-width="1" fill="none"/>
    ${nums}
    ${mark}
    <path data-k="foi" d="M${-r} 0H${r}" stroke="${glowFoi ? C.found : C.ink}" stroke-width="${glowFoi ? 3 : 1.3}"/>
    ${glowCross ? `<circle cx="0" cy="0" r="15" fill="#F7E9CF" class="halo"/>` : ""}
    <g data-k="croix"><circle cx="0" cy="0" r="4.5" fill="#fff" stroke="${C.ink}" stroke-width="1.4"/><path d="M-10 0h20M0 -10v10" stroke="${C.ink}" stroke-width="1.6"/></g>
  </g>`;
}
/* Où est un nombre de la rangée k (en coordonnées du rapporteur, avant de le tourner). */
export const radii = r => [r - 25 * r / 140, r - 41 * r / 140]; // le rayon des 2 rangées : dehors, dedans
export function numAt(n, k, r = 140) { const a = k === "out" ? 180 - n : n, rr = radii(r)[k === "out" ? 0 : 1]; return [Math.cos(rad(a)) * rr, -Math.sin(rad(a)) * rr]; }
/* Un point du rapporteur posé en (x, y), tourné de th (degrés, sens inverse des aiguilles) : où il est sur le dessin. */
export const toFig = (x, y, th, p) => { const c = Math.cos(rad(th)), s = Math.sin(rad(th)); return [x + p[0] * c + p[1] * s, y - p[0] * s + p[1] * c]; };
export const place = (x, y, th, inner) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(-th)})">${inner}</g>`;
/* La loupe (quartier.md, section 5 : « une loupe montre la croix sous le doigt ») : un rond qui montre en grand ce qui est autour de (fx, fy).
   Posée en (cx, cy), rayon R, zoom z. Elle ne prend aucun toucher. Ce qu'elle montre est une copie du dessin (inner). */
let LID = 0;
export function loupe(inner, fx, fy, cx, cy, R = 40, z = 2.4) {
  const id = "lp" + (++LID % 100000), side = cx < 160 ? -1 : 1, hx = cx + side * R * .72, hy = cy + R * .72;
  return `<g class="loupe" pointer-events="none"><clipPath id="${id}"><circle cx="${f(cx)}" cy="${f(cy)}" r="${R}"/></clipPath>`
    + `<path d="M${f(hx)} ${f(hy)}l${f(side * 12)} 12" stroke="#3b4250" stroke-width="7" stroke-linecap="round"/>`
    + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${R}" fill="#fff"/><g clip-path="url(#${id})"><g transform="translate(${f(cx)} ${f(cy)}) scale(${z}) translate(${f(-fx)} ${f(-fy)})">${inner}</g></g>`
    + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${R}" fill="none" stroke="#3b4250" stroke-width="3"/></g>`;
}
