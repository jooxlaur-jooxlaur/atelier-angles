/* L'étape 3 sans DOM : la scie de l'atelier, la rampe d'Inès, la soustraction et ses aides, le rabat de l'enveloppe, la fiche pour Bolt.
   Testé par tests/briques.mjs (calculs refaits). */
import { R, DEG, clamp } from "./geo.js";

/* La rampe : la planche fait 35° avec le sol ; le coin de la planche, posé au sol, fait le reste du demi-tour. */
export const RAMPE = { pente: 35, tout: 180, coin: 145 };

/* La scie de l'atelier : son cadran dit l'angle du coin de la pièce qu'on garde (en haut, à gauche de la lame), de 30 à 150.
   (Une vraie scie à onglet écrit 0 pour une coupe droite ; le jeu écrit l'angle du coin, celui du plan : pas de conversion.) */
export const SAW = { min: 30, max: 150, step: 15 };
/* La coupe d'une planche horizontale (bord du haut à y0, largeur w), qui passe par (x0, y0) au réglage a :
   le coin du haut de la pièce gardée fait a, celui du bas 180 − a (les 2 bords de la planche sont parallèles). */
export function cutAt(x0, y0, w, a) { const xb = x0 - w / Math.tan(R(a)); return { top: [x0, y0], bot: [xb, y0 + w] }; }
/* La pièce gardée (à gauche de la lame), du bout xl jusqu'à la coupe. */
export function keptPiece(xl, x0, y0, w, a) { const c = cutAt(x0, y0, w, a); return [[xl, y0], c.top, c.bot, [xl, y0 + w]]; }
/* La chute (à droite de la lame), jusqu'au bout xr. */
export function chutePiece(xr, x0, y0, w, a) { const c = cutAt(x0, y0, w, a); return [c.top, [xr, y0], [xr, y0 + w], c.bot]; }

/* Le plan de la rampe (vu de côté) : B = le point de la planche posé au sol, A sur le sol à droite, D sur le sol à gauche,
   C en haut de la planche. ^ABC^ = la pente (35°), ^CBD^ = le coin à fabriquer (145°). */
export function rampePlan(B = [0, 0], L = 150, pente = RAMPE.pente) {
  const d = [Math.cos(R(pente)), -Math.sin(R(pente))];
  return { B, A: [B[0] + L * .8, B[1]], D: [B[0] - L * .55, B[1]], C: [B[0] + d[0] * L, B[1] + d[1] * L], dir: d };
}

/* Le rabat de l'enveloppe : le doigt en p, la charnière en H ; e1 = le dessus de l'enveloppe (rabat fermé), e2 = vers le haut.
   L'ouverture (0 = fermé, 180 = à plat derrière) : on écrit p − H dans la base (e1, e2), comme sur le dessin en perspective. */
export function flapAngle(p, H, e1, e2) {
  const x = p[0] - H[0], y = p[1] - H[1], det = e1[0] * e2[1] - e1[1] * e2[0];
  if (Math.abs(det) < 1e-9) return 0;
  const c1 = (x * e2[1] - y * e2[0]) / det, c2 = (e1[0] * y - e1[1] * x) / det;
  let t = DEG(Math.atan2(c2, c1)); if (t < -90) t += 360;
  return clamp(t, 0, 180);
}

/* Compter ce qui manque, comme on rend la monnaie : jusqu'à la dizaine, puis la centaine, puis le nombre. */
export function jumps(from, to) {
  const J = []; let x = from;
  const go = y => { if (y > x && y <= to) { J.push([x, y, y - x]); x = y; } };
  go(Math.ceil(x / 10) * 10); go(Math.ceil(x / 100) * 100); go(to);
  return J;
}
/* La calculette de l'atelier : on choisit l'opération, elle fait le calcul. */
export function calc(a, op, b) { return op === "-" ? a - b : op === "+" ? a + b : op === "×" ? a * b : op === "÷" ? a / b : NaN; }

/* Pourquoi ce nombre n'est pas encore le bon, d'après ce que le joueur a écrit (jamais « faux » : on refait son calcul). */
export function whySub(v, tot = RAMPE.tout, part = RAMPE.pente) {
  const good = tot - part;
  if (!Number.isFinite(v)) return { k: "vide", t: "Écris un nombre." };
  if (v === good) return { k: "ok", t: `${tot} − ${part} = ${good}.` };
  if (v === tot + part) return { k: "ajoute", t: `${tot} + ${part} = ${v} : tu as ajouté. Le coin est un morceau de la planche : plus petit que ${tot}.` };
  if (v === part) return { k: "morceau", t: `${part}, c'est le morceau qu'on enlève. On cherche ce qui reste.` };
  if (v === tot) return { k: "tout", t: `${tot}, c'est toute la planche. Il faut enlever le morceau de ${part}.` };
  if (v > tot) return { k: "grand", t: `${v}, c'est plus que toute la planche (${tot}). Ce qui reste est plus petit.` };
  const s = part + v;
  if (Math.abs(v - good) <= 10) return { k: "presque", t: `Presque. Recolle : ${part} + ${v} = ${s}, pas ${tot}.` };
  return { k: s < tot ? "petit" : "trop", t: `Recolle : ${part} + ${v} = ${s}. ${s < tot ? "Ça ne fait pas toute la planche." : "Ça dépasse la planche."}` };
}
/* Les 3 paliers d'aide : 1 = le pourquoi + une piste ; 2 = le pourquoi + un coup de pouce ; 3 = « ce n'est pas grave » + la réponse à recopier. */
export function palier(n, v, tot = RAMPE.tout, part = RAMPE.pente) {
  const w = whySub(v, tot, part), good = tot - part;
  if (w.k === "ok") return w.t;
  if (n >= 3) return `Ce n'est pas grave, ça arrive. Écris ${good} : ${tot} − ${part} = ${good}.`;
  if (n === 2) { const J = jumps(part, tot); return `${w.t} Coup de pouce : de ${part}, saute ${J.map(j => `à ${j[1]} (+${j[2]})`).join(", ")}.`; }
  return `${w.t} Piste : ${tot}, c'est toute la planche. Enlève ${part}.`;
}

/* La fiche pour Bolt (niveau 1 : poser les 3 tampons). Sans nom d'angle en 3 lettres : on l'apprend juste après, dans l'atelier. */
export const FICHE_RAMPE = [
  { k: "plan", n: "Sur le plan", l: "On sait que la pente fait 35°.", why: "« Sur le plan » dit ce que le plan montre : la pente de 35°." },
  { k: "vrai", n: "Toujours vrai", l: "La pente et le coin sont supplémentaires.", why: "« Toujours vrai » dit ce qui est vrai partout : ensemble, ils font un demi-tour." },
  { k: "donc", n: "Donc", l: "Donc le coin fait 180° − 35° = 145°.", why: "« Donc » écrit le calcul, à la fin." }
];
