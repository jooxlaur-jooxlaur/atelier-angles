/* Les petits dessins des pages du carnet (partagés par pages.js et pages-atelier.js). */
import { C, T, hand as handSVG } from "./draw.js";
export const f = v => (+v).toFixed(1);
export const rad = d => d * Math.PI / 180;
export const pt = (c, r, a) => [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))]; // angle en degrés, sens inverse des aiguilles, y vers le haut
export const ang = (c, p) => { let a = Math.atan2(c[1] - p[1], p[0] - c[0]) * 180 / Math.PI; return a < 0 ? a + 360 : a; };
/* Un secteur d'angle de a1 à a2 (a2 > a1), rempli, avec son arc. */
export function sector(c, r, a1, a2, fill, stroke, o = {}) {
  if (a2 - a1 >= 359.9) return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${o.w || 2.5}"/>`;
  const p1 = pt(c, r, a1), p2 = pt(c, r, a2), big = a2 - a1 > 180 ? 1 : 0;
  return `<path d="M${f(c[0])} ${f(c[1])}L${f(p1[0])} ${f(p1[1])}A${r} ${r} 0 ${big} 0 ${f(p2[0])} ${f(p2[1])}Z" fill="${fill}" stroke="none"/><path d="M${f(p1[0])} ${f(p1[1])}A${r} ${r} 0 ${big} 0 ${f(p2[0])} ${f(p2[1])}" fill="none" stroke="${stroke}" stroke-width="${o.w || 2.5}"/>`;
}
export const seg = (a, b, col = C.ink, w = 3) => `<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
export const poly = (P, fill, o = {}) => `<polygon points="${P.map(p => f(p[0]) + "," + f(p[1])).join(" ")}" fill="${fill}" stroke="${o.c || C.woodD}" stroke-width="${o.w || 2}" stroke-linejoin="round"${o.dash ? ' stroke-dasharray="5 4"' : ""}/>`;
/* Un bouton dessiné dans le dessin : 44 de haut, la zone à toucher 54 (44 px même quand le dessin rapetisse, à 320 px). */
export const btn = (k, label, x, y, w = 92, on = false) => `<g data-tap="b:${k}" class="sbtn" tabindex="0" role="button" aria-label="${label}"><rect x="${f(x - w / 2 - 3)}" y="${f(y - 27)}" width="${w + 6}" height="54" fill="#fff" fill-opacity=".01"/><rect x="${f(x - w / 2)}" y="${f(y - 22)}" width="${w}" height="44" rx="12" fill="${on ? C.found : C.ink}"/>${T(x, y, label, { fs: 15, fw: 700, c: "#fff" })}</g>`;
export const grab = (k, x, y, r = 26) => `<circle data-drag="${k}" class="drag" cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#fff" fill-opacity=".01" tabindex="0" role="button" aria-label="à glisser"/>`;
export const ghost = (st, x, y) => (st.used ? "" : `<g class="gh-pulse" pointer-events="none">${handSVG(x + 8, y + 6, false)}</g>`);
export const woodBar = (x, y, w, h, fill = C.wood) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${h}" rx="3" fill="${fill}" stroke="${C.woodD}" stroke-width="2"/>`;
/* Animer un nombre de l'état (sauf « moins d'effets »). */
export function tween(st, key, to, ms, redraw, fast) {
  if (fast()) { st[key] = to; redraw(); return; }
  const from = st[key], t0 = performance.now(), id = (st._tw = (st._tw || 0) + 1);
  const step = n => { if (st._tw !== id) return; const k = Math.min(1, (n - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; st[key] = from + (to - from) * e; redraw(); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

