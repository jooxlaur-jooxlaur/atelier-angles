/* Petits dessins SVG partagés, et la grammaire visuelle (recul.md, section 3.4) :
   ombre pâle qui respire = pose ici (jamais de pointillés) ; pointillés orange = pas encore juste ;
   orange = donné ; bleu = trouvé par toi ; rose « ? » = à trouver ; juste = ✓ + mot (jamais la couleur seule) ;
   bouton de la suite = graphite (pas orange : l'orange dit « donné ») ; doigt dessiné = le geste à faire ; une seule bulle. */
export const C = { ink: "#262626", given: "#D9661A", found: "#2F74B5", ask: "#C8336E", ok: "#2E7D55", wood: "#D9A066", woodL: "#ECC795", woodD: "#7A4E22", steel: "#8A94A3", paper: "#F4EFE4" };
export const GRAMMAR = [
  { sign: "pose", cls: "pose", says: "pose ici", never: "pointillés" },
  { sign: "pasjuste", cls: "pasjuste", says: "pas encore juste", never: "pose ici" },
  { sign: "donne", cls: "donne", says: "donné" },
  { sign: "trouve", cls: "trouve", says: "trouvé par toi" },
  { sign: "cherche", cls: "cherche", says: "à trouver (?)" },
  { sign: "juste", cls: "juste", says: "juste : ✓ + mot" },
  { sign: "bouton", cls: "sbtn", says: "la suite (graphite)" },
  { sign: "doigt", cls: "gh", says: "le geste à faire" }
];
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const P2 = p => p.map(q => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");
export const T = (x, y, s, o = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${o.fs || 16}" font-weight="${o.fw || 600}" text-anchor="${o.an || "middle"}" dominant-baseline="central" fill="${o.c || C.ink}"${o.cls ? ` class="${o.cls}"` : ""}>${s}</text>`;
/* Du bois veiné (veines légères, toujours dans le sens de la pièce). */
export function wood(P, o = {}) {
  const pts = P2(P), id = o.id || "";
  return `<polygon points="${pts}" fill="${o.light ? C.woodL : C.wood}" stroke="${C.woodD}" stroke-width="2" stroke-linejoin="round"${id ? ` data-poly="${id}"` : ""}/>`;
}
/* Un bouton dessiné dans la scène, à côté de ce qu'il fait (44 px au moins à l'écran : hauteur 48 dans le monde). */
/* Un bouton de la suite, dessiné dans la scène. z = sa taille (1 = 48 de haut) : la scène le donne pour qu'il fasse ~58 px à l'écran, quel que soit le zoom. */
export function sbtn(key, label, x, y, w, z = 1) {
  w = (w || Math.max(120, label.length * 10 + 40)) * z; const h = 48 * z;
  return `<g data-tap="go:${key}" class="sbtn" tabindex="0" role="button" aria-label="${esc(label)}"><rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(14 * z).toFixed(1)}" fill="${C.ink}"/>${T(x, y, esc(label), { fs: +(18 * z * (label.length < 2 ? 1.35 : 1)).toFixed(1), fw: 700, c: "#fff" })}</g>`;
}
/* L'ombre pâle qui respire : « pose ici ». */
export const pose = (P, o = {}) => `<polygon class="pose" points="${P2(P)}" fill="${o.fill || "#F7E9CF"}" stroke="#C9A97A" stroke-width="1.5"/>`;
/* Pas encore juste : pointillés orange (et des hachures pâles). */
export const pasjuste = P => `<polygon class="pasjuste" points="${P2(P)}" fill="#FCE2C6" stroke="${C.given}" stroke-width="2" stroke-dasharray="5 4"/>`;
/* Le doigt dessiné (le geste à faire). pr = appuyé. */
export const hand = (x, y, pr) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="${pr ? 15 : 11}" fill="${C.ink}" opacity="${pr ? .28 : .12}"/><path d="M-3 18V2a3 3 0 0 1 6 0v8l7 2a3 3 0 0 1 2 3l-2 10H-1z" fill="#fff" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
/* La coche du « juste » (avec un mot à côté : jamais la couleur seule). */
export const check = (x, y, s = 1) => `<path d="M${x - 8 * s} ${y}l${6 * s} ${6 * s} ${11 * s}-${12 * s}" fill="none" stroke="${C.ok}" stroke-width="${4 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* Une mesure d'angle avec son rôle : donne (orange), trouve (bleu), cherche (rose « ? »). */
export function measure(x, y, txt, role = "donne") {
  const c = role === "trouve" ? C.found : role === "cherche" ? C.ask : C.given;
  const w = Math.max(34, String(txt).length * 10 + 14);
  return `<g class="${role}"><rect x="${(x - w / 2).toFixed(1)}" y="${y - 13}" width="${w}" height="26" rx="13" fill="#fff" stroke="${c}" stroke-width="2.5"/>${T(x, y, txt, { fs: 16, fw: 700, c })}</g>`;
}
