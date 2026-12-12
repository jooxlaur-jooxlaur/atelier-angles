/* Un décor par lieu (quartier.md, sections 9 et 11), sur un fond de 400 × 240, avec sa palette (kit.js, PAL).
   Ce qui fait reconnaître le lieu en 2 secondes porte data-k (le test le cherche) : l'établi, la rampe, le panneau, le chêne, les gradins, les étals, la rue. */
import { INK, f, st, line, grain, PAL } from "./kit.js";
const W = 400, H = 240;
const rect = (x, y, w, h, fill, o = {}) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${o.rx ? ` rx="${o.rx}"` : ""} ${o.noStroke ? `fill="${fill}"` : st(fill, o)}/>`;
const sky = (p, extra = "") => `<rect x="0" y="0" width="${W}" height="${H}" fill="${p.sky}"/>${extra}`;
const stars = n => { let s = ""; for (let i = 0; i < n; i++) { const x = (i * 97) % W, y = 8 + ((i * 53) % 70); s += `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1 : 1.6}" fill="#fff" opacity=".8"/>`; } return s; };
const tree = (x, y, s, col) => `<g><rect x="${f(x - 4 * s)}" y="${f(y - 30 * s)}" width="${f(8 * s)}" height="${f(30 * s)}" ${st("#7A5A3A")}/><circle cx="${f(x)}" cy="${f(y - 40 * s)}" r="${f(20 * s)}" ${st(col)}/></g>`;

const D = {
  atelier(p) {
    const shelf = `${rect(250, 70, 120, 6, p.main)}${grain(258, 54, 26, 16, { rx: 2 })}${grain(292, 56, 22, 14, { rx: 2 })}${grain(322, 52, 30, 18, { rx: 2 })}`;
    const vitrine = `<g data-k="vitrine">${rect(18, 40, 96, 104, "#29365A")}${rect(18, 40, 96, 104, "none", { w: 4 })}<path d="M66 40v104" stroke="${INK}" stroke-width="3"/>
      <g data-k="escalier"><path d="M30 134h28v-8h-7v-8h-7v-8h-7v-8h-7z" ${st("#D9A066", { c: "#7A4E22", w: 1.6 })}/></g>${stars(6).replace(/cx="(\d+)"/g, (m, x) => `cx="${70 + (+x % 40)}"`).replace(/cy="(\d+)"/g, (m, y) => `cy="${48 + (+y % 40)}"`)}</g>`;
    const cap = `<g data-k="casquette"><circle cx="208" cy="58" r="2" fill="${INK}"/><path d="M196 74q0 -14 13 -14q13 0 13 14z" ${st("#2C3A66", { w: 2 })}/><path d="M196 74h32q2 3 -3 4h-29z" ${st("#2C3A66", { w: 2 })}/><path d="M209 60v-2" stroke="${INK}" stroke-width="1.6"/></g>`;
    const bench = `<g data-k="etabli">${grain(130, 150, 170, 18)}${rect(140, 168, 12, 50, p.main)}${rect(278, 168, 12, 50, p.main)}${rect(146, 196, 138, 8, p.main)}${rect(286, 140, 22, 14, "#6B7480", { rx: 2 })}<path d="M296 154v12" stroke="${INK}" stroke-width="3"/></g>`;
    const chest = `<g data-k="coffre">${grain(318, 178, 66, 40, { rx: 4, fill: "#B07A45" })}<rect x="332" y="190" width="38" height="14" rx="3" ${st("#C9CED6", { w: 1.6 })}/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${337 + i * 7}" cy="197" r="2.6" fill="#6B7480"/>`).join("")}</g>`;
    const sign = `<g data-k="enseigne"><rect x="130" y="12" width="150" height="26" rx="13" fill="#2B2622"/><text x="205" y="25" font-size="12" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="${p.accent}">L'atelier d'Odette</text></g>`;
    const lamp = `<path d="M240 0v30" stroke="${INK}" stroke-width="2"/><path d="M228 42q12 -14 24 0z" ${st("#3b4250", { w: 2 })}/><circle cx="240" cy="44" r="4" fill="${p.accent}"/>`;
    return sky(p) + rect(0, 218, W, 22, p.ground, { w: 0, noStroke: true }) + `<path d="M0 218h400M60 218v22M150 218v22M240 218v22M330 218v22" stroke="#8B5A2B" stroke-width="1.6"/>` + vitrine + sign + shelf + cap + lamp + bench + chest;
  },
  skatepark(p) {
    const light = x => `<g data-k="projecteur"><path d="M${x} 214v-150" stroke="#555D6B" stroke-width="5"/><rect x="${x - 12}" y="56" width="24" height="12" rx="3" ${st("#C9CED6", { w: 2 })}/><path d="M${x - 10} 68l-30 146h80l-30 -146z" fill="${p.accent}" opacity=".16"/></g>`;
    const ramp = `<g data-k="rampe"><path d="M170 214h180v-110q-20 0 -40 30q-40 60 -140 80z" ${st(p.main)}/><path d="M350 104h22v110h-22" ${st("#9AA0A8")}/><path d="M346 102h30" stroke="#555D6B" stroke-width="4" stroke-linecap="round"/>
      <path d="M230 196q30 -10 50 -30" fill="none" stroke="#7A4FA3" stroke-width="7" stroke-linecap="round" opacity=".7"/><circle cx="300" cy="160" r="9" fill="#2FA38F" opacity=".7"/></g>`;
    const bench = `<g data-k="banc">${rect(40, 186, 90, 12, "#9AA0A8")}${rect(48, 198, 8, 16, "#6B7480")}${rect(114, 198, 8, 16, "#6B7480")}</g>`;
    const fence = `<path d="M0 150h400" stroke="#4A5578" stroke-width="2"/>${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 20} 150v64" stroke="#4A5578" stroke-width="1.4"/>`).join("")}`;
    return sky(p, stars(18)) + fence + rect(0, 214, W, 26, p.ground, { noStroke: true }) + `<path d="M0 214h400" stroke="${INK}" stroke-width="2"/>` + light(30) + light(150) + light(260) + light(385) + ramp + bench;
  },
  basket(p) {
    const grad = `<defs><linearGradient id="dk-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky}"/><stop offset="1" stop-color="${p.far}"/></linearGradient></defs><rect x="0" y="0" width="${W}" height="${H}" fill="url(#dk-b)"/>`;
    let mesh = ""; for (let i = -10; i < 30; i++) mesh += `M${i * 16} 70l60 90M${i * 16 + 60} 70l-60 90`;
    const court = `<path d="M0 160h400v80h-400z" fill="${p.ground}"/><path d="M0 160h400" stroke="${INK}" stroke-width="2"/><path d="M150 240v-50h100v50M120 240q80 -90 160 0" fill="none" stroke="${p.main}" stroke-width="2.4"/>`;
    const hoop = `<g data-k="panneau"><path d="M200 214v-130" stroke="#555D6B" stroke-width="7"/><rect x="160" y="54" width="80" height="54" rx="3" ${st(p.main)}/><rect x="186" y="78" width="28" height="20" fill="none" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="200" cy="108" rx="16" ry="4" fill="none" stroke="#B9612F" stroke-width="3"/><path d="M185 109l5 20M192 111l3 18M200 112v18M208 111l-3 18M215 109l-5 20M188 120h24" stroke="#fff" stroke-width="1.2"/></g>`;
    return grad + `<path d="${mesh}" stroke="#5B4A70" stroke-width="1" opacity=".55"/><path d="M0 70h400" stroke="#5B4A70" stroke-width="3"/>` + court + hoop + rect(300, 176, 70, 10, "#8B5A2B") + rect(306, 186, 6, 18, "#6B4A2B") + rect(358, 186, 6, 18, "#6B4A2B");
  },
  parc(p) {
    const oak = `<g data-k="chene"><path d="M140 214q8 -40 2 -96h26q-6 56 2 96z" ${st("#7A5A3A")}/><path d="M150 140q-20 -10 -30 -26M162 132q20 -8 28 -24" stroke="#7A5A3A" stroke-width="6" stroke-linecap="round"/>
      ${[[110, 92, 30], [150, 70, 36], [196, 90, 30], [128, 118, 26], [178, 116, 28]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${st(p.main)}/>`).join("")}</g>`;
    const fence = `<g data-k="barriere">${[0, 1, 2].map(i => { const x = 236 + i * 52; return `${rect(x, 166, 8, 48, "#B88A5A")}<path d="M${x + 8} 172l44 36M${x + 8} 208l44 -36" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x + 8} 172l44 36M${x + 8} 208l44 -36" stroke="#C99A6A" stroke-width="4" stroke-linecap="round"/>`; }).join("")}${rect(392, 166, 8, 48, "#B88A5A")}</g>`;
    const kiosk = `<g data-k="kiosque"><path d="M296 104l34 -24 34 24z" ${st("#5E7A8C")}/><path d="M304 104v44M330 104v44M356 104v44" stroke="${INK}" stroke-width="2.4"/><rect x="296" y="146" width="68" height="8" ${st("#E9DCC4", { w: 2 })}/></g>`;
    return sky(p, `<path d="M40 40q20 -14 40 0q16 -10 30 4h-70zM260 30q24 -14 46 0q18 -8 28 6h-74z" fill="#fff" opacity=".85"/>`) + `<path d="M0 150q100 -30 200 -6q100 24 200 -8v104h-400z" fill="${p.far}"/>` + rect(0, 200, W, 40, p.ground, { noStroke: true }) + `<path d="M0 214h400" stroke="#5F8E4E" stroke-width="2"/><path d="M60 240q40 -20 60 -26h40q30 6 60 26z" fill="#E2D2A8"/>` + kiosk + oak + fence;
  },
  stade(p) {
    let steps = "";
    for (let i = 0; i < 4; i++) steps += `${rect(0, 60 + i * 22, W, 22, i % 2 ? "#C9CED6" : "#B7BDC6", { w: 1.4 })}`;
    let bars = ""; for (let i = 0; i < 4; i++) bars += `<path d="M0 ${f(56 + i * 22)}h400" stroke="#3b4250" stroke-width="2.6"/>`;
    let posts = ""; for (let i = 0; i < 9; i++) posts += `<path d="M${20 + i * 46} 56v88" stroke="#3b4250" stroke-width="2"/>`;
    const pitch = `<rect x="0" y="146" width="400" height="94" fill="${p.ground}"/>${[0, 1, 2, 3].map(i => `<rect x="${i * 100}" y="146" width="50" height="94" fill="#5AA85D"/>`).join("")}<path d="M0 150h400M200 150v90M150 240q50 -60 100 0" fill="none" stroke="#fff" stroke-width="2.4"/>`;
    const goal = `<g data-k="but"><path d="M320 200v-36h60v36" fill="none" stroke="#fff" stroke-width="4"/><path d="M324 168h52M324 178h52M324 188h52M334 164v36M346 164v36M358 164v36M370 164v36" stroke="#fff" stroke-width="1" opacity=".7"/></g>`;
    const tower = x => `<g data-k="projecteur"><path d="M${x} 56v-40" stroke="#555D6B" stroke-width="4"/><rect x="${x - 14}" y="6" width="28" height="12" rx="2" ${st("#E9EDF2", { w: 2 })}/></g>`;
    return sky(p) + `<g data-k="gradins">${steps}${posts}${bars}</g>` + pitch + goal + tower(60) + tower(340) + `<path d="M120 52v-16l16 5 -16 5" fill="#1C8C8C" stroke="${INK}" stroke-width="1.6"/>`;
  },
  marche(p) {
    let arch = ""; for (let i = 0; i < 5; i++) arch += `<path d="M${i * 100 - 50} 70q50 -50 100 0" fill="none" stroke="${p.main}" stroke-width="5"/>`;
    const awning = (x, a, b) => `<g data-k="etal">${[0, 1, 2, 3, 4].map(i => `<path d="M${x + i * 20} 116h20l-2 14h-16z" fill="${i % 2 ? b : a}" stroke="${INK}" stroke-width="1.6"/>`).join("")}<path d="M${x + 4} 130v50M${x + 96} 130v50" stroke="${INK}" stroke-width="2.6"/>${rect(x, 176, 100, 36, "#B07A45")}${[0, 1, 2, 3, 4].map(i => `<circle cx="${x + 14 + i * 18}" cy="172" r="7" ${st(i % 2 ? "#E8B931" : "#7FB069", { w: 1.6 })}/>`).join("")}</g>`;
    const bare = `<g data-k="etal-sans-toit"><path d="M270 116v64M366 116v64" stroke="${INK}" stroke-width="2.6"/>${rect(266, 176, 104, 36, "#B07A45")}${[0, 1, 2, 3].map(i => `<path d="M${284 + i * 22} 170q8 -10 16 0q-8 -4 -16 0z" ${st("#D9A050", { w: 1.4 })}/>`).join("")}</g>`;
    const lamps = `<g data-k="lampions"><path d="M0 92q100 26 200 0q100 26 200 0" fill="none" stroke="${INK}" stroke-width="1.4"/>${[40, 100, 160, 240, 300, 360].map(x => { const y = 92 + 26 * Math.sin(Math.PI * ((x % 200) / 200)) * .5; return `<circle cx="${x}" cy="${f(y + 9)}" r="8" ${st(p.accent, { w: 1.6 })}/>`; }).join("")}</g>`;
    return sky(p) + `<rect x="0" y="0" width="400" height="70" fill="${p.far}"/>` + arch + rect(0, 212, W, 28, p.ground, { noStroke: true }) + `<path d="M0 212h400" stroke="${INK}" stroke-width="2"/>` + awning(30, "#E9DCC4", "#5E8C9C") + awning(150, "#E9DCC4", "#B85C6A") + bare + lamps;
  },
  quartier(p) {
    const house = (x, w, h, col, roof) => `${rect(x, 214 - h, w, h, col)}<path d="M${x - 4} ${214 - h}l${w / 2 + 4} -26 ${w / 2 + 4} 26z" ${st(roof)}/>${[0, 1].map(r => [0, 1].map(c => `<rect x="${x + 12 + c * (w - 36)}" y="${214 - h + 16 + r * 34}" width="12" height="16" fill="${p.accent}" stroke="${INK}" stroke-width="1.6"/>`).join("")).join("")}`;
    const atelier = `<g data-k="atelier">${rect(150, 130, 100, 84, "#E9DCC4")}${rect(162, 150, 44, 64, "#29365A")}${rect(214, 160, 26, 54, "#8B5A2B")}<rect x="160" y="134" width="80" height="12" rx="6" fill="#2B2622"/><text x="200" y="140" font-size="7" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="${p.accent}">L'atelier d'Odette</text></g>`;
    const flags = `<g data-k="guirlande"><path d="M0 60q100 30 200 6q100 24 200 -6" fill="none" stroke="#fff" stroke-width="1.2"/>${Array.from({ length: 16 }, (_, i) => { const x = 12 + i * 25, y = 64 + 12 * Math.sin(Math.PI * ((x % 200) / 200)); return `<path d="M${x - 6} ${f(y)}h12l-6 12z" fill="${["#F7D774", "#7FB069", "#E07F6E", "#5E8C9C"][i % 4]}"/>`; }).join("")}</g>`;
    const fire = `<g data-k="feu">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M330 40l${f(Math.cos(a * Math.PI / 180) * 18)} ${f(Math.sin(a * Math.PI / 180) * 18)}" stroke="${p.accent}" stroke-width="2.4" stroke-linecap="round"/>`).join("")}</g>`;
    return sky(p, stars(14)) + fire + house(14, 120, 120, "#C97B5A", "#7A4433") + atelier + house(266, 120, 104, "#D9B26A", "#7A5A2B") + rect(0, 214, W, 26, p.ground, { noStroke: true }) + `<path d="M0 214h400" stroke="${INK}" stroke-width="2"/>` + `<g data-k="tilleul">${tree(140, 214, 1.1, "#5E9C55")}${tree(262, 214, 1, "#5E9C55")}</g>` + flags;
  }
};
export const DECORS = Object.keys(D);
/* Le décor reste dans son cadre (rien ne déborde sur la page ou la scène). */
export function decorSVG(id) { const d = D[id]; if (!d) throw new Error("décor inconnu : " + id); return `<g class="decor d-${id}"><clipPath id="clip-${id}"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath><g clip-path="url(#clip-${id})">${d(PAL[id])}</g></g>`; }
