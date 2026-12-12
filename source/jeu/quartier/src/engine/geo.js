/* Géométrie pure (aucun DOM) : reprise du moteur de atelier.html (scie, coupes, coins), testée seule.
   Coordonnées du monde : x vers la droite, y vers le bas (comme le SVG). Angles en degrés. */
export const R = d => d * Math.PI / 180;
export const DEG = r => r * 180 / Math.PI;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const P2 = p => p.map(q => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");
export const cot = a => a >= 90 ? 0 : 1 / Math.tan(R(a));
export const at = (cx, cy, r, a) => [cx + r * Math.cos(R(a)), cy + r * Math.sin(R(a))];
export function arcD(cx, cy, r, a1, a2) {
  const s = at(cx, cy, r, a1), e = at(cx, cy, r, a2);
  return `M${s[0].toFixed(1)} ${s[1].toFixed(1)}A${r} ${r} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} 1 ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
}
export function centroid(P) { return [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length]; }

/* L'angle (0 à 180) entre 2 directions qui partent du même point. */
export function angleAt(p, a, b) {
  const u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]];
  const c = (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v);
  return DEG(Math.acos(clamp(c, -1, 1)));
}
/* Les angles d'un polygone (degrés entiers). */
export function polyAngles(P) {
  return P.map((p, i) => Math.round(angleAt(p, P[(i + P.length - 1) % P.length], P[(i + 1) % P.length])));
}

/* L'établi : la planche (épaisseur w) contre le guide ; la lame tourne autour de PV.
   a = l'angle de la lame avec la planche (90 = coupe droite), side 1 = lame « / », -1 = lame « \ ». */
export const AMIN = 30;
export function bench(o = {}) { return Object.assign({ y0: 123, y1: 153, w: 30, PV: [220, 138], LONG: 120 }, o); }
export function cross(B, a, side) { const h = B.w / 2 * cot(a); return { xt: B.PV[0] + side * h, xb: B.PV[0] - side * h }; }
/* Couper : la partie à droite de la lame se détache (polygone), la planche garde le nouveau bout. */
export function sawSplit(B, bd, a, side) {
  const c = cross(B, a, side);
  if (bd.endT < c.xt - .5 || bd.endB < c.xb - .5) return null;
  const pts = [[c.xt, B.y0], [bd.endT, B.y0], [bd.endB, B.y1], [c.xb, B.y1]]
    .filter((p, i, A) => i === 0 || Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) > .5);
  return { poly: pts, end: c };
}
/* Pousser la planche jusqu'à la butée : chaque pièce a LONG sur son grand bord. */
export function slideD(B, a) { const k = B.w * cot(a); return Math.max(B.LONG - k, k + 24); }

/* Une pièce coupée des 2 bouts au même angle a (trapèze) : longueur L sur le grand bord, épaisseur w. */
export function trapeze(x, y, L, w, a) { const k = w * cot(a); return [[x, y], [x + L, y], [x + L - k, y + w], [x + k, y + w]]; }
/* Le coin fait avec 2 pièces pareilles coupées à a : il ferme si 2a = 90, bâille si 2a < 90, se chevauche si 2a > 90.
   gap = l'ouverture (en degrés) qui reste entre les 2 coupes ; poly = le jour (ou le chevauchement), à montrer. */
export function corner(O, w, a, target = 90) {
  const k = w * cot(a), sum = 2 * a;
  return { sum, gap: target - sum, closes: sum === target, poly: [O, [O[0] - k, O[1] + w], [O[0] - w, O[1] + w], [O[0] - w, O[1] + k]] };
}
/* Tourner / déplacer un polygone (pour les pièces qu'on pose). */
export function rotPoly(P, c, deg) { const co = Math.cos(R(deg)), si = Math.sin(R(deg)); return P.map(([x, y]) => [c[0] + (x - c[0]) * co - (y - c[1]) * si, c[1] + (x - c[0]) * si + (y - c[1]) * co]); }
export function movePoly(P, dx, dy) { return P.map(([x, y]) => [x + dx, y + dy]); }
/* Un rectangle (x, y, w, h) qui contient des points (avec une marge). */
export function bbox(P, m = 0) {
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  const x = Math.min(...xs) - m, y = Math.min(...ys) - m;
  return { x, y, w: Math.max(...xs) + m - x, h: Math.max(...ys) + m - y };
}
export function overlap(a, b) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}
