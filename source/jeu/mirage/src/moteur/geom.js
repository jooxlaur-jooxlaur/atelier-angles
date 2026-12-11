// Calculs purs (aucun dessin). Coordonnées de la carte : x vers la droite, y vers le bas.
export const rad = d => d * Math.PI / 180;
export const deg = r => r * 180 / Math.PI;
export const n360 = a => ((a % 360) + 360) % 360;
export const n180 = a => ((a % 180) + 180) % 180;
export const vec = d => [Math.cos(rad(d)), Math.sin(rad(d))];
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const angTo = (a, b) => n360(deg(Math.atan2(b[1] - a[1], b[0] - a[0])));
// p + t·u et q + s·v : t, s et le point
export function inter(p, u, q, v) {
  const den = u[0] * v[1] - u[1] * v[0];
  if (Math.abs(den) < 1e-9) return null;
  const dx = q[0] - p[0], dy = q[1] - p[1];
  return { t: (dx * v[1] - dy * v[0]) / den, s: (dx * u[1] - dy * u[0]) / den, x: p[0] + (dx * v[1] - dy * v[0]) / den * u[0], y: p[1] + (dx * v[1] - dy * v[0]) / den * u[1] };
}
// une droite p + t·u coupée par le rectangle [x0,x1]×[y0,y1] : [tmin, tmax]
export function clip(p, u, x0, y0, x1, y1) {
  let a = -Infinity, b = Infinity;
  for (const [pi, ui, lo, hi] of [[p[0], u[0], x0, x1], [p[1], u[1], y0, y1]]) {
    if (Math.abs(ui) < 1e-12) { if (pi < lo || pi > hi) return null; continue; }
    let t1 = (lo - pi) / ui, t2 = (hi - pi) / ui; if (t1 > t2) [t1, t2] = [t2, t1];
    a = Math.max(a, t1); b = Math.min(b, t2);
  }
  return a < b ? [a, b] : null;
}
// l'angle d (direction) est-il dans le secteur qui va de a à b en tournant dans le sens des angles croissants ?
export function inSector(d, a, b) { const w = n360(b - a), x = n360(d - a); return x > 1e-9 && x < w - 1e-9; }
// distance d'un point à un segment
export function distSeg(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  let t = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0; t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
