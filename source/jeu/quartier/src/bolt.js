/* Bolt, avec un squelette (tête, écran-visage, antenne, bras, roues) : il respire, cligne, réagit.
   Ébauche des briques (étape 1) : son style complet vient à l'étape 2 (guide de style). « BOLT » est gravé sur sa plaque (histoire.md). */
export const EXPR = ["neutre", "joie", "oups", "fier", "triste", "peur", "reflechit", "dort", "danse"];
const E = "#7FE3D0";
export function boltFace(x) {
  const eye = (cx, d) => `<path d="${d(cx)}" fill="none" stroke="${E}" stroke-width="2.6" stroke-linecap="round"/>`;
  switch (x) {
    case "joie": case "danse": return eye(-8, c => `M${c - 4} 0q4-5 8 0`) + eye(8, c => `M${c - 4} 0q4-5 8 0`) + `<path d="M-8 6q8 7 16 0" fill="none" stroke="${E}" stroke-width="2.6" stroke-linecap="round"/>`;
    case "oups": return `<circle cx="-8" cy="-1" r="3.6" fill="none" stroke="${E}" stroke-width="2.4"/><circle cx="8" cy="-1" r="3.6" fill="none" stroke="${E}" stroke-width="2.4"/><circle cx="0" cy="8" r="2.2" fill="none" stroke="${E}" stroke-width="2"/>`;
    case "fier": return eye(-8, c => `M${c - 4} -1h8`) + eye(8, c => `M${c - 4} -1h8`) + `<path d="M-9 5q9 8 18 0" fill="none" stroke="${E}" stroke-width="2.6" stroke-linecap="round"/>`;
    case "triste": return eye(-8, c => `M${c - 4} -3l8 3`) + eye(8, c => `M${c + 4} -3l-8 3`) + `<path d="M-6 9q6-5 12 0" fill="none" stroke="${E}" stroke-width="2.6" stroke-linecap="round"/>`;
    case "peur": return `<circle cx="-8" cy="-1" r="1.8" fill="${E}"/><circle cx="8" cy="-1" r="1.8" fill="${E}"/><path d="M-8 8l3-2 3 2 3-2 3 2 3-2" fill="none" stroke="${E}" stroke-width="2" stroke-linecap="round"/>`;
    case "reflechit": return `<circle cx="-8" cy="-1" r="2.6" fill="${E}"/>` + eye(8, c => `M${c - 3} -1h6`) + `<path d="M-3 7h8" stroke="${E}" stroke-width="2.6" stroke-linecap="round"/>`;
    case "dort": return eye(-8, c => `M${c - 4} 0h8`) + eye(8, c => `M${c - 4} 0h8`) + `<path d="M14-12h5l-5 5h5" fill="none" stroke="${E}" stroke-width="1.6"/>`;
    default: return `<g class="b-eyes"><circle cx="-8" cy="-1" r="2.8" fill="${E}"/><circle cx="8" cy="-1" r="2.8" fill="${E}"/></g><path d="M-5 7h10" stroke="${E}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
}
/* Le dessin entier, son point 0,0 entre les roues (au sol). Hauteur environ 92. */
export function boltSVG(x = "neutre") {
  return `<g class="bolt">
  <g class="b-wheels"><circle cx="-14" cy="-7" r="7" fill="#3b4250"/><circle cx="14" cy="-7" r="7" fill="#3b4250"/><circle cx="-14" cy="-7" r="2.4" fill="#aab3c0"/><circle cx="14" cy="-7" r="2.4" fill="#aab3c0"/></g>
  <g class="b-body">
    <g class="b-armL"><rect x="-31" y="-44" width="9" height="26" rx="4.5" fill="#8A94A3" stroke="#4d5664" stroke-width="2"/></g>
    <g class="b-armR"><rect x="22" y="-44" width="9" height="26" rx="4.5" fill="#8A94A3" stroke="#4d5664" stroke-width="2"/></g>
    <rect x="-23" y="-50" width="46" height="38" rx="8" fill="#A9B4C2" stroke="#4d5664" stroke-width="2.2"/>
    <rect x="-13" y="-36" width="26" height="11" rx="2" fill="#C9A06A" stroke="#7A4E22" stroke-width="1.4"/>
    <text x="0" y="-30.5" font-size="7.5" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#5a3a18">BOLT</text>
    <g class="b-head">
      <g class="b-ant"><path d="M0 -84V-94" stroke="#4d5664" stroke-width="2.4"/><circle class="b-light" cx="0" cy="-96" r="3.6" fill="#F4C542" stroke="#8a6d10" stroke-width="1.4"/></g>
      <rect x="-25" y="-86" width="50" height="34" rx="9" fill="#A9B4C2" stroke="#4d5664" stroke-width="2.2"/>
      <rect x="-19" y="-81" width="38" height="24" rx="5" fill="#1f2a36"/>
      <g class="b-face" transform="translate(0 -69)">${boltFace(x)}</g>
    </g>
  </g></g>`;
}
