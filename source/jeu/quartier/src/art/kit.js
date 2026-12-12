/* Le guide de style, en code (étape 2) : le trait, les ombres, les couleurs de peau, la palette de chaque lieu.
   Tout dessin du jeu passe par ici : un seul trait (encre chaude, 2,4), une ombre pâle au sol, des formes simples.
   Le principe des formes du dessin animé : rond = doux, carré = solide, pointu = vif (quartier.md, section 4). */
export const INK = "#2B2622", LW = 2.4;
/* 5 couleurs de peau (le quartier est mélangé). */
export const SKIN = ["#F3D3B3", "#E5B48A", "#C98D5F", "#9C6642", "#6E452B"];
export const f = n => +(+n).toFixed(1);
/* Le trait : remplissage + encre. o.w = épaisseur, o.c = couleur du trait. */
export const st = (fill, o = {}) => `fill="${fill}" stroke="${o.c || INK}" stroke-width="${o.w || LW}" stroke-linejoin="round" stroke-linecap="round"`;
export const line = (d, o = {}) => `<path d="${d}" fill="none" stroke="${o.c || INK}" stroke-width="${o.w || LW}" stroke-linecap="round" stroke-linejoin="round"${o.cls ? ` class="${o.cls}"` : ""}/>`;
/* L'ombre pâle au sol, sous chaque personnage et chaque objet posé. */
export const shadow = (w, y = 0) => `<ellipse class="p-shadow" cx="0" cy="${f(y)}" rx="${f(w)}" ry="${f(w * .18)}" fill="${INK}" opacity=".14"/>`;
/* Une jambe : de la hanche (x, y) au pied, w de large ; la chaussure est une ellipse (vue de face). */
export const leg = (x, y, len, w, col, shoe) =>
  `<rect x="${f(x - w / 2)}" y="${f(y)}" width="${f(w)}" height="${f(len - w * .25)}" rx="${f(w * .35)}" ${st(col)}/><ellipse cx="${f(x + (x < 0 ? -1.5 : 1.5))}" cy="${f(y + len - w * .32)}" rx="${f(w * .78)}" ry="${f(w * .42)}" ${st(shoe)}/>`;
/* Un bras qui tourne autour de l'épaule (sx, sy) : la manche, puis la main. ang en degrés (0 = le long du corps). */
export const arm = (sx, sy, len, w, col, skin, ang = 0, extra = "") =>
  `<g class="p-arm" transform="rotate(${f(ang)} ${f(sx)} ${f(sy)})"><rect x="${f(sx - w / 2)}" y="${f(sy - w / 2)}" width="${f(w)}" height="${f(len)}" rx="${f(w / 2)}" ${st(col)}/><circle cx="${f(sx)}" cy="${f(sy + len)}" r="${f(w * .56)}" ${st(skin)}/>${extra}</g>`;
/* Les yeux (ils clignent : classe p-eyes) et la bouche. */
export const eyes = (cx, cy, gap, r = 2.3) => `<g class="p-eyes"><circle cx="${f(cx - gap)}" cy="${f(cy)}" r="${r}" fill="${INK}"/><circle cx="${f(cx + gap)}" cy="${f(cy)}" r="${r}" fill="${INK}"/></g>`;
export const smile = (cx, cy, w, k = 1) => line(`M${f(cx - w / 2)} ${f(cy)}q${f(w / 2)} ${f(4 * k)} ${w} 0`, { w: 2 });
export const cheeks = (cx, cy, gap, col = "#E88C7A") => `<circle cx="${f(cx - gap)}" cy="${f(cy)}" r="3.2" fill="${col}" opacity=".45"/><circle cx="${f(cx + gap)}" cy="${f(cy)}" r="3.2" fill="${col}" opacity=".45"/>`;
/* Du bois veiné : un rectangle et ses veines, toujours dans le sens de la pièce. */
export function grain(x, y, w, h, o = {}) {
  const col = o.fill || "#D9A066", dk = o.dark || "#7A4E22";
  let v = "";
  const n = Math.max(2, Math.round(h / 9));
  for (let i = 1; i < n; i++) { const yy = y + (h * i) / n, dy = (i % 2 ? 1.6 : -1.4); v += `<path d="M${f(x + 6)} ${f(yy)}c${f(w * .25)} ${dy} ${f(w * .45)} ${-dy} ${f(w * .7)} 0s${f(w * .15)} ${dy} ${f(w * .24)} ${-dy * .4}" fill="none" stroke="${dk}" stroke-width="1" opacity=".35"/>`; }
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${o.rx || 3}" ${st(col, { c: dk, w: 2 })}/>${v}`;
}
/* La palette de chaque lieu : le ciel, le loin, le sol, la couleur du lieu, et l'accent (sa lumière). Jamais l'orange, le bleu,
   le rose ou le vert des mesures en grand aplat (la grammaire visuelle garde ses couleurs pour les angles). */
export const PAL = {
  atelier: { n: "L'atelier", sky: "#EFE0C4", far: "#E2CDA8", ground: "#B9824F", main: "#8B5A2B", accent: "#F4C542", mood: "chaud, bois et lampe" },
  skatepark: { n: "Le skatepark", sky: "#1F2B4D", far: "#33406A", ground: "#8C9097", main: "#B7BCC4", accent: "#FFE48A", mood: "la nuit, sous les projecteurs" },
  basket: { n: "Le basket", sky: "#8E6BB0", far: "#E9A68A", ground: "#5D6B7A", main: "#F5F2EA", accent: "#F2D16B", mood: "le soir, le grillage" },
  parc: { n: "Le parc", sky: "#C7DCE6", far: "#9DBF8E", ground: "#7FB069", main: "#4E8C4A", accent: "#7A5A3A", mood: "le vieux chêne, avant l'orage" },
  stade: { n: "Le stade", sky: "#A9D2EE", far: "#D7E4EA", ground: "#4F9B52", main: "#C9CED6", accent: "#FFFFFF", mood: "le gazon, les gradins" },
  marche: { n: "Le marché", sky: "#F1E3C8", far: "#C9B79A", ground: "#B8A88C", main: "#6C7A84", accent: "#F2B94B", mood: "les étals, les lampions" },
  quartier: { n: "Le quartier en fête", sky: "#2C335C", far: "#E7C9A0", ground: "#9A938A", main: "#C97B5A", accent: "#F7D774", mood: "la rue des Tilleuls, la fête" }
};
