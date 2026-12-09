/* Lire la lettre imprimée à côté d'un point (étape 2 du 9 décembre : « elle ne pourrait pas remettre le même nom que sur le livre ? »).
   Hors ligne, sans IA, sans rien télécharger : la tache d'encre est comparée aux 26 capitales, dessinées sur l'appareil lui-même
   dans plusieurs polices (droites, grasses, penchées : celles des livres et des sites). On compare des « vignettes » 16 × 16 floutées
   (une lettre un peu épaisse, un peu décalée, reste proche) et la forme (large ou haute).
   Aussi les chiffres et quelques minuscules (angles du livre : â, b̂…) : une tache qui leur ressemble n'est pas une lettre de point.
   Pas sûr (2 lettres presque aussi proches, ou rien de proche) → on ne dit rien : le point reste sans lettre, entouré, à toucher.
   Jamais une lettre inventée. Choisi en mesurant : tests/lettres.js (fausses pages en 9 polices) et le banc des vraies photos (hors du dépôt). */
const N = 20;
/* les polices essayées : les familles génériques (toujours là) et les polices courantes des appareils (une absente retombe sur une autre : on enlève les doubles) */
const FAM = ["serif", "sans-serif", "Georgia", "Times New Roman", "Times", "Arial", "Helvetica", "Verdana", "Trebuchet MS", "Palatino", "Cambria", "Calibri", "Roboto", "Noto Serif", "DejaVu Serif", "Liberation Serif"];
const STY = ["", "bold ", "italic ", "italic bold "];
const CAPS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/* pas « 0 » (comme O), ni « 1 » (comme I) : seulement les chiffres qu'on trouve dans les mesures (2 à 9) et « ? » (l'angle cherché).
   Les noms d'angles (â, b̂…) ne sont pas lus : leur chapeau les fait reconnaître (book.js) ; une mesure aussi : plusieurs caractères côte à côte. */
const OTHER = "23456789?";

/* une tache → sa vignette : la boîte de la tache réduite dans un carré 16 × 16 (sans la déformer), centrée, puis floutée */
export function glyphFeat(get, x0, y0, w, h) {
  const g = new Float32Array(N * N), s = (N - 2) / Math.max(w, h), ox = (N - w * s) / 2, oy = (N - h * s) / 2;
  for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) { let c = 0;
    for (let sy = 0; sy < 4; sy++) for (let sx = 0; sx < 4; sx++) { const X = (cx + (sx + 0.5) / 4 - ox) / s, Y = (cy + (sy + 0.5) / 4 - oy) / s;
      if (X >= 0 && Y >= 0 && X < w && Y < h && get(x0 + Math.floor(X), y0 + Math.floor(Y))) c++; }
    g[cy * N + cx] = c / 16; }
  const b = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let t = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N) t += g[Y * N + X] * (dx || dy ? 1 : 2); }
    b[y * N + x] = t / 10; }
  /* la symétrie par rapport au centre (un O, même penché, la garde ; la queue du Q la casse) */
  let sm = 0, st = 0; for (let i = 0; i < N * N; i++) { sm += Math.min(g[i], g[N * N - 1 - i]); st += g[i]; }
  return { v: b, r: Math.log(w / h), sym: st ? sm / st : 0 };
}
let TPL = null;
/* les modèles : chaque caractère dans chaque police, dessiné ici (rien à télécharger) */
export function templates() {
  if (TPL) return TPL;
  const c = document.createElement("canvas"); c.width = c.height = 140; const g = c.getContext("2d", { willReadFrequently: true }), out = [], seen = new Set();
  for (const f of FAM) for (const st of STY) for (const ch of CAPS + OTHER) {
    g.fillStyle = "#fff"; g.fillRect(0, 0, 140, 140); g.fillStyle = "#000"; g.font = `${st}72px ${f}`; g.textBaseline = "alphabetic"; g.fillText(ch, 30, 100);
    const d = g.getImageData(0, 0, 140, 140).data, on = (x, y) => d[(y * 140 + x) * 4] < 128;
    let x0 = 140, y0 = 140, x1 = -1, y1 = -1; for (let y = 0; y < 140; y++) for (let x = 0; x < 140; x++) if (on(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) continue; const ft = glyphFeat(on, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    const key = ch + Array.from(ft.v, v => Math.round(v * 8)).join(""); if (seen.has(key)) continue; seen.add(key);
    out.push({ ch, ...ft });
  }
  TPL = out; return out;
}
/* lire une tache : {ch (la capitale lue, sûre ; sinon null), cc (la capitale la plus proche), d, d2 (distances de la 1re et de la 2e capitale),
   cap (vrai : c'est une capitale, sûre ou pas)} */
export function readGlyph(get, x0, y0, w, h) {
  const f = glyphFeat(get, x0, y0, w, h), best = {};
  for (const t of templates()) { let d = 0; for (let i = 0; i < N * N; i++) { const e = f.v[i] - t.v[i]; d += e * e; } d = d / (N * N) + 0.02 * (f.r - t.r) ** 2;
    if (!(t.ch in best) || d < best[t.ch]) best[t.ch] = d; }
  const o = Object.entries(best).sort((a, b) => a[1] - b[1]), [c1, d1] = o[0];
  /* les capitales entre elles : sûre si la 1re est nettement devant la 2e. Un chiffre seul à côté d'un point n'est pas une mesure (une mesure a
     plusieurs caractères : book.js l'écarte avant) : il ne gagne que s'il est nettement plus proche (« 5 » et « S » se ressemblent) */
  const caps = o.filter(e => CAPS.includes(e[0])), oth = o.find(e => !CAPS.includes(e[0])), [cc, dc] = caps[0], dc2 = caps[1][1];
  /* 2 capitales qui ne diffèrent que d'un petit trait (la queue du Q, la jambe du R) : il faut plus d'écart pour être sûr */
  const cf = CONF.includes(cc + caps[1][0]) || CONF.includes(caps[1][0] + cc) ? LIM.rc : LIM.r;
  /* O ou Q : la queue du Q casse la symétrie (mesuré sur 9 polices : un O garde plus de 0,88, un Q a moins de 0,62 s'il a une vraie queue) */
  /* (le Q n'est pas toujours 2e derrière le O : on regarde la symétrie dès que la lettre lue est O ou Q) */
  const oq = cc === "O" || cc === "Q", oqOk = !oq || (cc === "O" ? f.sym >= 0.88 : f.sym < 0.62 || best.O > dc * LIM.rc);
  const cap = dc < LIM.u && (!oth || dc <= oth[1] * LIM.ro), sure = cap && dc < LIM.d && dc2 > dc * (oq ? LIM.r : cf) && oqOk;
  return { ch: sure ? cc : null, best: c1, cc, d: dc, d2: dc2, cap, sym: f.sym };
}
/* les seuils, choisis sur le banc (tests/lettres.js) : assez proche, et nettement plus proche que la 2e lettre */
export const LIM = { d: 0.03, r: 1.15, u: 0.05, rc: 1.6, ro: 1.5 };
const CONF = "OQ PR VY";
