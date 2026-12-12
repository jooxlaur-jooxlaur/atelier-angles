/* Les outils de l'atelier, dessinés comme les vrais (quartier.md, section 11) : rapporteur à 2 rangées et sa croix au centre,
   équerre graduée, scie à onglet et son cadran d'angles (Ginette), sauterelle, niveau à bulle, mètre pliant, crayon de menuisier.
   Chaque partie qu'on reconnaît porte data-k (le test vérifie qu'elle est là et qu'elle est juste). */
import { INK, f, st, line } from "./kit.js";
const rad = d => (d * Math.PI) / 180;
const T = (x, y, s, o = {}) => `<text x="${f(x)}" y="${f(y)}" font-size="${o.fs || 9}" font-weight="${o.fw || 600}" text-anchor="middle" dominant-baseline="central" fill="${o.c || INK}"${o.rot ? ` transform="rotate(${f(o.rot)} ${f(x)} ${f(y)})"` : ""}${o.d || ""}>${s}</text>`;

/* Le rapporteur, le centre en 0,0, le 0 de la rangée du dehors à gauche, celui du dedans à droite (comme les rapporteurs du collège). */
export function rapporteur(r = 150) {
  let ticks = "", nums = "";
  for (let d = 0; d <= 180; d++) {
    const L = d % 10 === 0 ? 15 : d % 5 === 0 ? 10 : 6, c = Math.cos(rad(d)), s = -Math.sin(rad(d));
    ticks += `M${f(c * r)} ${f(s * r)}L${f(c * (r - L))} ${f(s * (r - L))}`;
  }
  for (let n = 0; n <= 180; n += 10) {
    const a = 180 - n, ro = r - 27, ri = r - 46;
    nums += T(Math.cos(rad(a)) * ro, -Math.sin(rad(a)) * ro, n, { fs: 10, fw: 700, rot: 90 - a, d: ` data-row="out" data-n="${n}"` });
    nums += T(Math.cos(rad(n)) * ri, -Math.sin(rad(n)) * ri, n, { fs: 8.5, fw: 600, c: "#1F7A8C", rot: 90 - n, d: ` data-row="in" data-n="${n}"` });
  }
  return `<g class="tool t-rapporteur">
    <path d="M${-r - 6} 16V0A${r + 6} ${r + 6} 0 0 1 ${r + 6} 0V16Z" fill="#DCEFF5" fill-opacity=".9" stroke="#5E8796" stroke-width="2" stroke-linejoin="round"/>
    <path d="M${-r * .36} 0A${r * .36} ${r * .36} 0 0 1 ${r * .36} 0" fill="#F4FAFC" stroke="#9FC3CF" stroke-width="1.4"/>
    <path data-k="graduations" d="${ticks}" stroke="${INK}" stroke-width="1" fill="none"/>
    <path d="M${-r + 52} 0A${r - 52} ${r - 52} 0 0 1 ${r - 52} 0" fill="none" stroke="#1F7A8C" stroke-width="1" opacity=".6"/>
    ${nums}
    <path data-k="foi" d="M${-r} 0H${r}" stroke="${INK}" stroke-width="1.2"/>
    <g data-k="croix"><circle cx="0" cy="0" r="4.5" fill="#fff" stroke="${INK}" stroke-width="1.4"/><path d="M-10 0h20M0 -10v10" stroke="${INK}" stroke-width="1.6"/></g>
  </g>`;
}
/* L'équerre graduée : l'angle droit en 0,0, un bord le long de x (0 au coin, 1 cm = 10), l'autre vers le haut. */
export function equerre(L = 160, B = 96) {
  const c = Math.hypot(L, B), ri = (L + B - c) / 2, k = .4, cx = ri, cy = -ri;
  const sh = (x, y) => [cx + k * (x - cx), cy + k * (y - cy)];
  const [a, b, d] = [sh(0, 0), sh(L, 0), sh(0, -B)];
  let ticks = "", nums = "";
  for (let mm = 0; mm <= Math.floor((L - 8) / 1); mm++) { const x = mm, len = mm % 10 === 0 ? 8 : mm % 5 === 0 ? 5.5 : 3; if (x > L - 6) break; ticks += `M${x} 0V${-len}`; }
  for (let cm = 0; cm * 10 <= L - 8; cm++) nums += T(cm * 10, -13, cm, { fs: 7, fw: 600, d: ` data-cm="${cm}"` });
  return `<g class="tool t-equerre">
    <path data-k="corps" d="M0 0H${L}L0 ${-B}Z M${f(a[0])} ${f(a[1])}L${f(d[0])} ${f(d[1])}L${f(b[0])} ${f(b[1])}Z" fill="#E3F0D8" fill-opacity=".92" fill-rule="evenodd" stroke="#5F7E4B" stroke-width="2" stroke-linejoin="round"/>
    <path data-k="graduations" d="${ticks}" stroke="${INK}" stroke-width=".8"/>${nums}
    <path data-k="droit" d="M0 -11h11v11" fill="none" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="6" cy="${f(-B * .62)}" r="2.6" fill="#fff" stroke="#5F7E4B" stroke-width="1.2"/>
  </g>`;
}
/* La scie à onglet de Bolt, Ginette : vue de face, le plateau qui tourne et son cadran (45 30 15 0 15 30 45). */
export function scieOnglet() {
  const ell = a => { const p = rad(90 - a * 1.25); return [Math.cos(p) * 84, -18 + Math.sin(p) * 20]; };
  let dial = "", tk = "";
  for (let a = -45; a <= 45; a += 15) { const [x, y] = ell(a); dial += T(x, y + 7, Math.abs(a), { fs: 8, fw: 700, d: ` data-dial="${a}"` }); }
  for (let a = -45; a <= 45; a += 5) { const p = rad(90 - a * 1.25), x1 = Math.cos(p) * 70, y1 = -18 + Math.sin(p) * 14.5, x2 = Math.cos(p) * 75, y2 = -18 + Math.sin(p) * 16; tk += `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`; }
  let teeth = "";
  for (let i = 0; i < 28; i++) { const a1 = rad(i * 360 / 28), a2 = rad((i + .5) * 360 / 28); teeth += `${i ? "L" : "M"}${f(Math.cos(a1) * 36)} ${f(-92 + Math.sin(a1) * 36)}L${f(Math.cos(a2) * 40)} ${f(-92 + Math.sin(a2) * 40)}`; }
  return `<g class="tool t-scie">
    <rect x="-112" y="-16" width="224" height="32" rx="6" ${st("#C9CED6")}/>
    <rect x="-80" y="-58" width="160" height="22" rx="3" ${st("#C9CED6")}/><path d="M-80 -47h160" stroke="#9AA3AE" stroke-width="1.4"/>
    <ellipse cx="0" cy="-18" rx="76" ry="17" ${st("#9AA3AE")}/>
    <path data-k="cadran" d="M-74 -14A76 17 0 0 0 74 -14" fill="none" stroke="${INK}" stroke-width="1.2"/><path d="${tk}" stroke="${INK}" stroke-width="1"/>${dial}
    <path d="M0 -4l-4 -7h8z" fill="#E8B931" stroke="${INK}" stroke-width="1.2"/>
    <path d="M-6 -58v-34" stroke="#4d5664" stroke-width="8" stroke-linecap="round"/>
    <path data-k="lame" d="${teeth}Z" fill="#DDE2E8" stroke="#6B7480" stroke-width="1.4"/><circle cx="0" cy="-92" r="6" fill="#6B7480"/>
    <path d="M-46 -92A46 46 0 0 1 46 -92L40 -86A40 40 0 0 0 -40 -86Z" ${st("#E8B931")}/>
    <rect x="18" y="-150" width="48" height="34" rx="10" ${st("#E8B931")}/><path d="M24 -140h36M24 -132h36M24 -124h36" stroke="#B88A12" stroke-width="2"/>
    <path data-k="poignee" d="M54 -150q30 -6 32 18q0 14 -14 18" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M54 -150q30 -6 32 18q0 14 -14 18" fill="none" stroke="#3b4250" stroke-width="4.5" stroke-linecap="round"/>
    <g data-k="ginette"><rect x="-38" y="-132" width="40" height="13" rx="6" fill="#fff" stroke="${INK}" stroke-width="1.2"/>${T(-18, -125.5, "Ginette", { fs: 7, fw: 800 })}<path d="M-34 -116c-3-3-3-6 0-4c3-2 3 1 0 4z" fill="#E86A8E"/></g>
  </g>`;
}
/* La sauterelle (son autre nom, « fausse équerre », n'est jamais affiché : « fausse » juge) : un manche en bois,
   une lame en acier qui pivote, l'écrou papillon qui la bloque. */
export function sauterelle(deg = 58) {
  const L = 124, a = rad(deg);
  return `<g class="tool t-sauterelle">
    <g transform="rotate(${f(-deg)} 0 0)"><rect data-k="lame" x="-6" y="-6" width="${L}" height="12" rx="2" ${st("#C9CED6", { c: "#4d5664" })}/><path d="M10 -2h${L - 30}" stroke="#9AA3AE" stroke-width="2"/></g>
    <rect data-k="manche" x="-10" y="-10" width="136" height="20" rx="4" ${st("#C98A4B", { c: "#7A4E22" })}/>
    <path d="M14 -3c18 2 40 -2 70 0s26 2 36 0" fill="none" stroke="#7A4E22" stroke-width="1" opacity=".4"/>
    <circle cx="60" cy="0" r="2.6" fill="#D9B44A" stroke="#7A5A10" stroke-width="1.2"/><circle cx="100" cy="0" r="2.6" fill="#D9B44A" stroke="#7A5A10" stroke-width="1.2"/>
    <g data-k="ecrou"><path d="M0 0l-12 -7q-4 7 0 14zM0 0l12 -7q4 7 0 14z" fill="#C9CED6" stroke="#4d5664" stroke-width="1.4" stroke-linejoin="round"/><circle cx="0" cy="0" r="4.4" fill="#9AA3AE" stroke="#4d5664" stroke-width="1.4"/></g>
    ${line(`M34 0A34 34 0 0 0 ${f(Math.cos(a) * 34)} ${f(-Math.sin(a) * 34)}`, { w: 1.4, c: "#5F7E4B" })}
  </g>`;
}
/* Le niveau à bulle : la bulle entre les 2 traits = horizontal. */
export function niveau(w = 220) {
  return `<g class="tool t-niveau">
    <rect x="${-w / 2}" y="-14" width="${w}" height="28" rx="3" ${st("#E8B931")}/>
    <rect x="${-w / 2}" y="-14" width="16" height="28" rx="3" ${st("#2B2622")}/><rect x="${w / 2 - 16}" y="-14" width="16" height="28" rx="3" ${st("#2B2622")}/>
    <rect x="-30" y="-10" width="60" height="20" rx="4" fill="#3b4250"/>
    <rect data-k="fiole" x="-24" y="-7" width="48" height="14" rx="7" fill="#CFE8A2" stroke="#5F7E4B" stroke-width="1.4"/>
    <path d="M-9 -7v14M9 -7v14" stroke="${INK}" stroke-width="1.4"/>
    <ellipse data-k="bulle" cx="0" cy="0" rx="7" ry="4.6" fill="#F6FBEA" stroke="#5F7E4B" stroke-width="1"/>
    <rect x="${w / 2 - 52}" y="-10" width="16" height="20" rx="3" fill="#3b4250"/><rect x="${w / 2 - 49}" y="-8" width="10" height="16" rx="5" fill="#CFE8A2"/><path d="M${w / 2 - 49} -3h10M${w / 2 - 49} 3h10" stroke="${INK}" stroke-width="1"/>
  </g>`;
}
/* Le mètre pliant : des branches jaunes graduées, des articulations noires. */
export function metrePliant() {
  const seg = (n, rot, x, y) => {
    let g = "";
    for (let c = 1; c < 10; c++) g += `M${c * 7} 0v${c === 5 ? 5 : 3}`;
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="0" y="0" width="70" height="11" rx="1.5" ${st("#F2CF3D", { w: 1.8 })}/><path d="${g}" stroke="${INK}" stroke-width=".8"/>${T(62, 7.5, n * 10, { fs: 5.5, fw: 700 })}</g>`;
  };
  return `<g class="tool t-metre" data-k="metre">${seg(1, 0, 0, 0)}${seg(2, -60, 66, 2)}${seg(3, 0, 100, -58)}${seg(4, 60, 166, -56)}
    <circle cx="68" cy="5" r="3" fill="${INK}"/><circle cx="103" cy="-53" r="3" fill="${INK}"/><circle cx="168" cy="-51" r="3" fill="${INK}"/></g>`;
}
/* Le crayon de menuisier : plat (il ne roule pas sur l'établi), la mine taillée au couteau. */
export function crayon() {
  return `<g class="tool t-crayon"><rect x="0" y="-7" width="112" height="14" rx="4" ${st("#D9A43A")}/><path d="M8 -3h96" stroke="#B88A12" stroke-width="1.4"/>
    <path d="M112 -7l18 4v6l-18 4z" ${st("#E9C99A", { w: 2 })}/><path data-k="mine" d="M126 -3.8l8 1.6v4.4l-8 1.6z" fill="${INK}"/></g>`;
}
/* Ce que le guide de style dit de chaque outil : ce qui le fait ressembler au vrai. */
export const TOOLS = [
  { id: "rapporteur", n: "Le rapporteur", svg: () => rapporteur(150), vb: [-162, -162, 324, 186], real: "2 rangées de nombres : l'une part de 0 à gauche, l'autre de 0 à droite. La croix du centre se pose sur le sommet." },
  { id: "equerre", n: "L'équerre graduée", svg: () => equerre(), vb: [-12, -108, 186, 120], real: "Un angle droit au coin, et des centimètres qui partent de 0 au coin." },
  { id: "scie", n: "La scie à onglet (Ginette)", svg: () => scieOnglet(), vb: [-118, -162, 236, 182], real: "Le plateau tourne : le cadran dit l'angle de la coupe, 0, 15, 30 ou 45, de chaque côté." },
  { id: "sauterelle", n: "La sauterelle", svg: () => sauterelle(), vb: [-22, -124, 160, 140], real: "Elle recopie un angle : on l'ouvre, on serre l'écrou, on la pose sur la planche. Les menuisiers l'appellent comme ça." },
  { id: "niveau", n: "Le niveau à bulle", svg: () => niveau(), vb: [-116, -24, 232, 48], real: "La bulle entre les 2 traits : c'est horizontal." },
  { id: "metre", n: "Le mètre pliant", svg: () => metrePliant(), vb: [-6, -122, 236, 140], real: "Il mesure les longueurs. Ses branches se plient." },
  { id: "crayon", n: "Le crayon de menuisier", svg: () => crayon(), vb: [-4, -16, 142, 32], real: "Plat : il ne roule pas sur l'établi." }
];
