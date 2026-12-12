/* Bolt, avec un squelette (roues, corps, bras, tête, écran-visage, antenne) : il respire, cligne, réagit.
   « BOLT » est gravé sur sa plaque (histoire.md). Ses 13 expressions (quartier.md, section 3) : l'écran change,
   et son corps parle aussi (classe = l'expression : .bolt.peur tremble, .bolt.triste baisse l'antenne…, art/css.js).
   Un effet autour de lui (vapeur, cœurs, Zzz, goutte) : b-fx, qui change avec l'expression. */
import { INK } from "./art/kit.js";
export const EXPR = ["neutre", "joie", "oups", "fier", "triste", "peur", "reflechit", "dort", "danse", "amour", "vapeur", "surpris", "innocent"];
export const EXPR_N = { neutre: "Neutre", joie: "Joie", oups: "Oups", fier: "Fier", triste: "Triste", peur: "Peur (l'orage)", reflechit: "Réfléchit", dort: "En veille", danse: "Danse (clac !)", amour: "Amoureux (Ginette)", vapeur: "Vexé (vapeur)", surpris: "Surpris", innocent: "Fait l'innocent" };
const E = "#7FE3D0";
const sk = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="${E}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const heart = (x, y, s) => `<path d="M${x} ${y + 3 * s}c-${5 * s}-${4 * s}-${5 * s}-${8 * s} 0-${6 * s}c${5 * s}-${2 * s} ${5 * s} ${2 * s} 0 ${6 * s}z" fill="${E}"/>`;
export function boltFace(x) {
  switch (x) {
    case "joie": case "danse": return sk("M-12 0q4-5 8 0") + sk("M4 0q4-5 8 0") + sk("M-8 6q8 7 16 0");
    case "oups": return `<circle cx="-8" cy="-1" r="3.6" fill="none" stroke="${E}" stroke-width="2.4"/><circle cx="8" cy="-1" r="3.6" fill="none" stroke="${E}" stroke-width="2.4"/><circle cx="0" cy="8" r="2.2" fill="none" stroke="${E}" stroke-width="2"/>`;
    case "fier": return sk("M-12 -1h8") + sk("M4 -1h8") + sk("M-9 5q9 8 18 0");
    case "triste": return sk("M-12 1l8 -4") + sk("M4 -3l8 4") + sk("M-6 9q6-5 12 0") + `<path d="M-10 4q-1.8 2.8 0 3.8q1.8-1 0-3.8z" fill="${E}"/>`; // sourcils en « / \ » (et une larme) : pas fâché comme « vapeur »
    case "peur": return `<circle cx="-8" cy="-1" r="1.8" fill="${E}"/><circle cx="8" cy="-1" r="1.8" fill="${E}"/>` + sk("M-8 8l3-2 3 2 3-2 3 2 3-2", 2);
    case "reflechit": return `<circle cx="-8" cy="-1" r="2.6" fill="${E}"/>` + sk("M5 -1h6") + sk("M-3 7h8");
    case "dort": return sk("M-12 0h8") + sk("M4 0h8") + sk("M-3 7h6", 2);
    case "amour": return heart(-8, -3, 1.15) + heart(8, -3, 1.15) + sk("M-6 6q6 5 12 0");
    case "vapeur": return sk("M-12 -4l8 3") + sk("M12 -4l-8 3") + sk("M-6 8h12");
    case "surpris": return `<circle cx="-8" cy="-1" r="4.4" fill="none" stroke="${E}" stroke-width="2.4"/><circle cx="8" cy="-1" r="4.4" fill="none" stroke="${E}" stroke-width="2.4"/><circle cx="-8" cy="-1" r="1.4" fill="${E}"/><circle cx="8" cy="-1" r="1.4" fill="${E}"/><ellipse cx="0" cy="8" rx="2.6" ry="3" fill="none" stroke="${E}" stroke-width="2"/>`;
    case "innocent": return `<circle cx="-5" cy="-2" r="2.6" fill="${E}"/><circle cx="11" cy="-2" r="2.6" fill="${E}"/><circle cx="2" cy="7" r="1.8" fill="none" stroke="${E}" stroke-width="2"/>`;
    default: return `<g class="b-eyes"><circle cx="-8" cy="-1" r="2.8" fill="${E}"/><circle cx="8" cy="-1" r="2.8" fill="${E}"/></g>` + sk("M-5 7h10");
  }
}
/* L'effet autour de Bolt, dans ses coordonnées (0,0 au sol entre les roues). */
export function boltFx(x) {
  switch (x) {
    case "vapeur": return `<g class="b-steam"><circle cx="-14" cy="-92" r="5" fill="#fff" stroke="#c9ced6" stroke-width="1.4"/><circle cx="14" cy="-94" r="6" fill="#fff" stroke="#c9ced6" stroke-width="1.4"/><circle cx="0" cy="-104" r="4" fill="#fff" stroke="#c9ced6" stroke-width="1.4"/></g>`;
    case "amour": return `<g class="b-hearts"><path d="M30 -88c-6-5-6-10 0-7c6-3 6 2 0 7z" fill="#E86A8E"/><path d="M-32 -78c-5-4-5-8 0-6c5-2 5 2 0 6z" fill="#E86A8E"/></g>`;
    case "dort": return `<g class="b-z"><text x="26" y="-96" font-size="13" font-weight="800" fill="${INK}">Z</text><text x="36" y="-108" font-size="10" font-weight="800" fill="${INK}">z</text></g>`;
    case "oups": return `<g class="b-drop"><path d="M30 -84q4 6 0 8q-4 -2 0 -8z" fill="#9BD0F0" stroke="#4d7fa3" stroke-width="1.2"/></g>`;
    case "peur": return `<g class="b-shiv"><path d="M-36 -60l-5 -3m5 10l-6 0m6 7l-5 3M36 -60l5 -3m-5 10l6 0m-6 7l5 3" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/></g>`;
    case "surpris": return `<g class="b-pop"><path d="M-30 -100l-4 -6M0 -112v-7M30 -100l4 -6" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/></g>`;
    case "danse": return `<g class="b-moves"><path d="M-34 -14q-5 -6 0 -12M-40 -10q-6 -9 0 -18M34 -14q5 -6 0 -12M40 -10q6 -9 0 -18" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/></g>`;
    case "fier": return `<g class="b-shine"><path d="M-34 -70l-6 -2M34 -70l6 -2" stroke="#F4C542" stroke-width="2.4" stroke-linecap="round"/></g>`;
    case "innocent": return `<g class="b-note"><path d="M32 -86v-12l6 -2v10" fill="none" stroke="${INK}" stroke-width="1.8"/><circle cx="30" cy="-86" r="2.4" fill="${INK}"/><circle cx="36" cy="-88" r="2.4" fill="${INK}"/></g>`;
    default: return "";
  }
}
/* Le dessin entier, son point 0,0 entre les roues (au sol). Hauteur environ 96. Classe = l'expression (le corps la joue). */
export function boltSVG(x = "neutre") {
  return `<g class="bolt ${x}">
  <ellipse class="p-shadow" cx="0" cy="0" rx="26" ry="4.6" fill="${INK}" opacity=".14"/>
  <g class="b-wheels"><circle cx="-14" cy="-7" r="7" fill="#3b4250"/><circle cx="14" cy="-7" r="7" fill="#3b4250"/><circle cx="-14" cy="-7" r="2.4" fill="#aab3c0"/><circle cx="14" cy="-7" r="2.4" fill="#aab3c0"/></g>
  <g class="b-body">
    <g class="b-armL"><rect x="-31" y="-44" width="9" height="26" rx="4.5" fill="#8A94A3" stroke="#4d5664" stroke-width="2"/><circle cx="-26.5" cy="-17" r="4.6" fill="#C9CED6" stroke="#4d5664" stroke-width="1.8"/></g>
    <g class="b-armR"><rect x="22" y="-44" width="9" height="26" rx="4.5" fill="#8A94A3" stroke="#4d5664" stroke-width="2"/><circle cx="26.5" cy="-17" r="4.6" fill="#C9CED6" stroke="#4d5664" stroke-width="1.8"/></g>
    <rect x="-23" y="-50" width="46" height="38" rx="8" fill="#A9B4C2" stroke="#4d5664" stroke-width="2.2"/>
    <circle cx="-17" cy="-44" r="1.6" fill="#6b7482"/><circle cx="17" cy="-44" r="1.6" fill="#6b7482"/><circle cx="-17" cy="-18" r="1.6" fill="#6b7482"/><circle cx="17" cy="-18" r="1.6" fill="#6b7482"/>
    <rect x="-13" y="-36" width="26" height="11" rx="2" fill="#C9A06A" stroke="#7A4E22" stroke-width="1.4"/>
    <text x="0" y="-30.5" font-size="7.5" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#5a3a18">BOLT</text>
    <g class="b-head">
      <g class="b-ant"><path d="M0 -84V-94" stroke="#4d5664" stroke-width="2.4"/><circle class="b-light" cx="0" cy="-96" r="3.6" fill="#F4C542" stroke="#8a6d10" stroke-width="1.4"/></g>
      <rect x="-25" y="-86" width="50" height="34" rx="9" fill="#A9B4C2" stroke="#4d5664" stroke-width="2.2"/>
      <rect x="-29" y="-75" width="5" height="12" rx="2" fill="#8A94A3" stroke="#4d5664" stroke-width="1.6"/><rect x="24" y="-75" width="5" height="12" rx="2" fill="#8A94A3" stroke="#4d5664" stroke-width="1.6"/>
      <rect x="-19" y="-81" width="38" height="24" rx="5" fill="#1f2a36"/>
      <g class="b-face" transform="translate(0 -69)">${boltFace(x)}</g>
    </g>
  </g>
  <g class="b-fx">${boltFx(x)}</g></g>`;
}
