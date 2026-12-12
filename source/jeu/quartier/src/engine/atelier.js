/* Le lieu 0 : l'atelier (quartier.md, sections 2 et 5 ; histoire.md, section 6 bis). Le calcul pur, sans dessin, refait par tests/briques.mjs.
   - le tri des chutes : estimer (plus fermé, juste, plus ouvert qu'un coin droit, ou un demi-tour) ; l'équerre vérifie un coin qui a l'air droit ;
   - nommer un angle en 3 lettres : la lettre du coin au milieu ;
   - le rapporteur : où est chaque côté sous le rapporteur, quelle rangée part de 0, ce qu'on lit, et pourquoi une lecture n'est pas encore juste. */

/* ---------- Le tri des chutes ---------- */
export const KINDS = [
  { k: "aigu", n: "Aigu", s: "plus fermé qu'un coin droit" },
  { k: "droit", n: "Droit", s: "un coin droit : 90°" },
  { k: "obtus", n: "Obtus", s: "plus ouvert qu'un coin droit" },
  { k: "plat", n: "Plat", s: "un demi-tour : 180°" }
];
export const kindOf = a => (a < 90 ? "aigu" : a === 90 ? "droit" : a < 180 ? "obtus" : "plat");
export const KN = Object.fromEntries(KINDS.map(k => [k.k, k]));
/* Les chutes du tas, une à la fois. r = la pièce tournée (le nom de l'angle ne dépend pas de comment on la tient).
   trap = elle a l'air droite (84°) : Bolt l'avait rangée « à l'œil » ; l'équerre montre du jour. Aucune mesure n'est écrite : on estime. */
export const CHUTES = [
  { id: "c1", a: 30, r: 0 },
  { id: "c2", a: 150, r: 0 },
  { id: "c3", a: 90, r: 25 },
  { id: "c4", a: 120, r: -20 },
  { id: "c5", a: 84, r: 0, trap: 1 },
  { id: "c6", a: 180, r: 0 },
  { id: "c7", a: 60, r: 35 }
];
/* Ce que montre l'équerre posée dans le coin, sur un côté : "jour" (un espace entre l'équerre et l'autre côté : plus ouvert), "colle", "dedans" (l'autre côté passe sous l'équerre : plus fermé). */
export const squareSays = a => (a === 90 ? "colle" : a > 90 ? "jour" : "dedans");
export const SQ_SAYS = { colle: "L'équerre colle au 2e côté : coin droit, 90°.", jour: "Un espace entre l'équerre et le 2e côté : plus ouvert.", dedans: "Le 2e côté passe sous l'équerre : plus fermé." };
/* Pourquoi cette chute ne va pas dans ce bac (jamais « faux » : ce qu'on voit, et quoi faire). */
export function triWhy(a, bac, usedSquare = false) {
  const k = kindOf(a);
  if (k === bac) return null;
  if (a === 84 && bac === "droit") return usedSquare ? "L'équerre montre que le coin est plus fermé. Il est aigu." : "À l'œil, il a l'air droit. Pose l'équerre pour vérifier.";
  if (k === "plat") return "C'est un bord tout droit : un demi-tour, 180°. Il va dans « Plat ».";
  if (bac === "plat") return "Il y a un coin : ce n'est pas un bord tout droit. Compare avec le coin droit.";
  if (k === "aigu") return "Le coin est plus fermé qu'un coin droit : il est pointu. Il va dans « Aigu ».";
  if (k === "obtus") return "Le coin est plus ouvert qu'un coin droit. Il va dans « Obtus ».";
  return "Pose l'équerre : elle colle dans le coin. C'est un coin droit.";
}

/* ---------- Nommer un angle en 3 lettres ---------- */
/* Les pièces de l'établi : chacune porte les lettres A, B, C ; une seule est au coin. */
export const NOM_PIECES = [
  { id: "n1", corner: "B", a: "A", b: "C" },
  { id: "n2", corner: "A", a: "B", b: "C" },
  { id: "n3", corner: "C", a: "B", b: "A" }
];
export const vertexOf = name => (name.length === 3 ? name[1] : name[0]);
export const namesOf = p => [p.a + p.corner + p.b, p.b + p.corner + p.a];
/* Les demandes de Bolt, dans l'ordre : la 3e, les pièces sont tournées (le nom ne change pas). */
export const NOM_ASKS = ["ABC", "BCA", "CAB"];
/* Le nom à dire selon le réglage de l'adulte : « 3 lettres » (ABC) ou « 1 lettre » (B, chaque pièce n'a qu'un coin). */
export const askName = (name, mode = "3") => (mode === "1" ? vertexOf(name) : name);
export function nomWhy(asked, p) {
  const v = vertexOf(asked);
  if (p.corner === v) return null;
  return asked.length === 3
    ? `Ici, le coin est ${p.corner}. Dans ${asked}, le coin est la lettre du milieu : ${v}.`
    : `Ici, le coin est ${p.corner}. Bolt veut le coin ${v}.`;
}

/* ---------- Le rapporteur ---------- */
/* Repère du dessin : angles en degrés, sens inverse des aiguilles, y vers le haut.
   Le rapporteur tourné de th : sa ligne de foi va de th (à droite, le 0 de la rangée du dedans) à th + 180 (à gauche, le 0 de la rangée du dehors).
   Une direction d se voit sous le rapporteur si elle est entre th et th + 180 : sa place phi va de 0 (à droite) à 180 (à gauche).
   Rangée du dedans : phi. Rangée du dehors : 180 − phi (comme le rapporteur de art/tools.js). */
export const norm360 = a => ((a % 360) + 360) % 360;
export const placeOf = (th, d) => norm360(d - th);
export function rows(th, d) {
  const phi = placeOf(th, d);
  if (phi > 180.0001) return null;
  return { in: phi, out: 180 - phi };
}
/* Les poses justes : la ligne de foi sur un côté, l'autre côté sous le rapporteur. Chaque pose dit la rangée qui part de 0 et la lecture. */
export function poses(s1, s2) {
  const out = [];
  for (const [on, other] of [[s1, s2], [s2, s1]]) for (const th of [on, on + 180]) {
    const r = rows(norm360(th), other); if (!r) continue;
    const row = placeOf(norm360(th), on) < 1 ? "in" : "out"; // le 0 posé sur le côté : à droite = dedans, à gauche = dehors
    out.push({ th: norm360(th), on, row, read: Math.round(r[row]), other: Math.round(r[row === "in" ? "out" : "in"]) });
  }
  return out;
}
/* La pose la plus proche d'un rapporteur tourné de th (l'aimant). tol = l'écart accepté, en degrés. */
export function snapPose(th, s1, s2, tol = 12) {
  let best = null;
  for (const p of poses(s1, s2)) { const e = Math.abs(((th - p.th + 540) % 360) - 180); if (e <= tol && (!best || e < best.e)) best = { ...p, e }; }
  return best;
}
/* Les pièces à mesurer dans l'atelier : s1, s2 = les directions des 2 côtés ; la mesure est l'écart. Jamais un nombre du coffre (50, 65, 40, 75, 70). */
export const RAP_PIECES = [
  { id: "r1", s1: 0, s2: 120, a: 120 },
  { id: "r2", s1: 180, s2: 125, a: 55 }
];
/* Pourquoi une lecture n'est pas encore juste. good = la rangée qui part de 0, other = l'autre rangée au même endroit. */
export function rapWhy(v, good, other) {
  if (v === good) return null;
  if (!Number.isFinite(v)) return "Écris d'abord le nombre que tu lis.";
  if (v === other) return `${v}, c'est l'autre rangée : elle part de 180 de ce côté. Suis la rangée qui part de 0.`;
  if (v > 180) return "Un rapporteur va de 0 à 180. Relis le nombre au bout du 2e côté.";
  if (Math.abs(v - good) <= 3) return "Tout près. Regarde le grand trait juste au bout du côté.";
  if ((v < 90) !== (good < 90)) return good > 90 ? "Le coin est plus ouvert qu'un coin droit : plus que 90. Suis la rangée qui part de 0." : "Le coin est plus fermé qu'un coin droit : moins que 90. Suis la rangée qui part de 0.";
  return "Suis la rangée qui part de 0, de 10 en 10, jusqu'au 2e côté.";
}
/* Comparer la lecture avec ce qu'on voit (quartier.md, section 5 : « ça ressemble à ton estimation ? »). */
export function rapCheck(v) {
  const k = kindOf(v);
  return k === "obtus" ? `${v}° : plus que 90, plus ouvert qu'un coin droit. Ça colle avec ce qu'on voit.`
    : k === "aigu" ? `${v}° : moins que 90, plus fermé qu'un coin droit. Ça colle avec ce qu'on voit.`
    : `${v}° : ${KN[k].s}.`;
}
/* L'aide du rapporteur s'efface (quartier.md, section 5) : 0 = les rangées en couleur, 1 = une couleur au 0, 2 = le vrai rapporteur, d'une couleur. */
export const rapAid = nOk => (nOk < 2 ? 0 : nOk < 4 ? 1 : 2);
