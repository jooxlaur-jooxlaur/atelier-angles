/* Repérer les traits d'une figure sur la photo (E2 bis, retour du 8 décembre : « je pensais que l'outil détectait les tracés »,
   « je n'ai pas réussi à mettre les traits exactement sur ceux de la figure »).
   Tout se fait sur l'appareil, sans internet ni IA : une transformée de Hough (méthode classique de vision par ordinateur, 1962).
   1. L'encre : un pixel nettement plus sombre que son voisinage (une ombre ou une page grise ne comptent pas ; un quadrillage pâle non plus).
   2. Chaque pixel d'encre vote pour toutes les droites qui passent par lui ; une droite de la figure reçoit beaucoup de votes.
   3. Le long de la droite la mieux votée, on garde les morceaux d'encre longs et fins (un mot ou une lettre est court, une ligne de texte
      est épaisse) ; on enlève leurs votes, et on recommence.
   Rend des segments en pixels de l'image : [{a:{x,y}, b:{x,y}}]. */
export function detectSegs(src) {
  const W0 = src.width, H0 = src.height, k = Math.min(1, 800 / Math.max(W0, H0)), w = Math.max(8, Math.round(W0 * k)), h = Math.max(8, Math.round(H0 * k));
  let data;
  if (src.getContext) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.drawImage(src, 0, 0, w, h); data = g.getImageData(0, 0, w, h).data; }
  else data = src.data; /* déjà à la bonne taille (tests) */
  const N = w * h, gr = new Float32Array(N);
  for (let i = 0; i < N; i++) gr[i] = 0.299 * data[4 * i] + 0.587 * data[4 * i + 1] + 0.114 * data[4 * i + 2];
  /* 1. l'encre : plus sombre que la moyenne autour (carré de 31 px) de 40 au moins */
  const S = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += gr[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + row; } }
  const R = 15, ink = new Uint8Array(N);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
    const m = (S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    if (m - gr[y * w + x] > 40) ink[y * w + x] = 1;
  }
  const isInk = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h && ink[y * w + x] === 1; };
  /* une encre « près » de (x, y) : à 2 px au plus en travers (traits épais, petits défauts) */
  const near = (x, y, nx, ny, r = 2) => { for (let o = -r; o <= r; o++) if (isInk(x + o * nx, y + o * ny)) return true; return false; };
  /* 2. les votes */
  const NT = 360, D = Math.ceil(Math.hypot(w, h)), NR = 2 * D + 1, acc = new Int32Array(NT * NR), CS = new Float32Array(NT), SN = new Float32Array(NT);
  for (let t = 0; t < NT; t++) { CS[t] = Math.cos(t * Math.PI / NT); SN[t] = Math.sin(t * Math.PI / NT); }
  const pix = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ink[y * w + x]) pix.push(y * w + x);
  if (pix.length > 120000) return []; /* une photo presque noire : pas une figure */
  const vote = (i, d) => { const x = i % w, y = (i / w) | 0; for (let t = 0; t < NT; t++) acc[t * NR + Math.round(x * CS[t] + y * SN[t]) + D] += d; };
  for (const i of pix) vote(i, 1);
  const alive = new Uint8Array(N); for (const i of pix) alive[i] = 1;
  /* 3. les traits, du mieux voté au moins bien voté */
  const M = Math.max(w, h), Lmin = Math.max(40, 0.07 * M), out = [];
  for (let it = 0; it < 60; it++) {
    let best = -1, bv = 0; for (let j = 0; j < acc.length; j++) if (acc[j] > bv) { bv = acc[j]; best = j; }
    if (bv < Lmin * 0.6) break;
    const t = Math.floor(best / NR), r = (best % NR) - D, c = CS[t], s = SN[t];
    /* la droite x c + y s = r : un point de départ, une direction (-s, c) */
    const ox = r * c, oy = r * s, dx = -s, dy = c, nx = c, ny = s;
    const runs = []; let st = null, last = null, gap = 0;
    for (let u = -D; u <= D; u++) {
      const x = ox + u * dx, y = oy + u * dy; if (x < -1 || y < -1 || x > w || y > h) { if (st !== null) { runs.push([st, last]); st = null; } continue; }
      if (near(x, y, nx, ny)) { if (st === null) st = u; last = u; gap = 0; }
      else if (st !== null && ++gap > 8) { runs.push([st, last]); st = null; gap = 0; }
    }
    if (st !== null) runs.push([st, last]);
    let took = false;
    for (const [u0, u1] of runs) {
      if (u1 - u0 < Lmin) continue;
      /* fin : à 6-8 px de chaque côté du trait, presque pas d'encre (une ligne de texte, une tache : il y en a) */
      let side = 0, n = 0, full = 0; for (let u = u0; u <= u1; u += 2) { const x = ox + u * dx, y = oy + u * dy; n++; if (near(x, y, nx, ny, 1)) full++;
        for (const o of [6, 9, 12]) if (isInk(x + o * nx, y + o * ny) || isInk(x - o * nx, y - o * ny)) { side++; break; } }
      /* un vrai trait est plein (encre presque partout le long) ; une ligne de texte est trouée entre les lettres */
      if (side / n > 0.25 || full / n < 0.85) continue;
      /* fin : l'épaisseur de l'encre en travers (médiane) ; une barre, un surlignage, une bande grise sont épais */
      const thk = []; for (let u = u0; u <= u1; u += 4) { const x = ox + u * dx, y = oy + u * dy; let c0 = 0;
        for (let o = -8; o <= 8; o++) if (isInk(x + o * nx, y + o * ny)) c0++; thk.push(c0); }
      thk.sort((p, q) => p - q); if (thk[thk.length >> 1] > 5) continue;
      /* un trait, pas un bord : le fond est le même des 2 côtés (le bord d'un encadré coloré, d'une bande grise : un côté est plus sombre) */
      let sA = 0, sB = 0, nS = 0; const G = (x, y) => gr[Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)))];
      for (let u = u0; u <= u1; u += 3) { const x = ox + u * dx, y = oy + u * dy; for (const o of [5, 8]) { sA += G(x + o * nx, y + o * ny); sB += G(x - o * nx, y - o * ny); nS++; } }
      if (Math.abs(sA - sB) / nS > 18) continue;
      /* le trait au plus juste : droite des moindres carrés sur l'encre de la bande */
      let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, cnt = 0;
      for (let u = u0; u <= u1; u++) for (let o = -3; o <= 3; o++) { const x = Math.round(ox + u * dx + o * nx), y = Math.round(oy + u * dy + o * ny); if (x >= 0 && y >= 0 && x < w && y < h && ink[y * w + x]) { sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; cnt++; } }
      if (cnt < 4) continue;
      const mx = sx / cnt, my = sy / cnt, a = sxx / cnt - mx * mx, b = sxy / cnt - mx * my, d2 = syy / cnt - my * my, th = 0.5 * Math.atan2(2 * b, a - d2), ex = Math.cos(th), ey = Math.sin(th);
      const P = u => { const x = ox + u * dx, y = oy + u * dy, q = (x - mx) * ex + (y - my) * ey; return { x: mx + q * ex, y: my + q * ey }; };
      out.push({ a: P(u0), b: P(u1) }); took = true;
      /* ses votes s'en vont (l'encre de la bande ne vote plus) */
      for (let u = u0 - 2; u <= u1 + 2; u++) for (let o = -4; o <= 4; o++) { const x = Math.round(ox + u * dx + o * nx), y = Math.round(oy + u * dy + o * ny); if (x >= 0 && y >= 0 && x < w && y < h) { const i = y * w + x; if (alive[i]) { alive[i] = 0; vote(i, -1); } } }
    }
    if (!took) for (let tt = -3; tt <= 3; tt++) for (let rr = -4; rr <= 4; rr++) { const T = (t + tt + NT) % NT, Rr = (tt + t < 0 || tt + t >= NT ? -r : r) + rr + D; if (Rr >= 0 && Rr < NR) acc[T * NR + Rr] = 0; }
  }
  /* un même trait trouvé 2 fois (trait épais) : on les réunit */
  const merged = [];
  for (const s of out.sort((p, q) => Math.hypot(q.b.x - q.a.x, q.b.y - q.a.y) - Math.hypot(p.b.x - p.a.x, p.b.y - p.a.y))) {
    const L = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y), ux = (s.b.x - s.a.x) / L, uy = (s.b.y - s.a.y) / L;
    const m = merged.find(q => { const Lq = Math.hypot(q.b.x - q.a.x, q.b.y - q.a.y), vx = (q.b.x - q.a.x) / Lq, vy = (q.b.y - q.a.y) / Lq;
      if (Math.abs(ux * vx + uy * vy) < Math.cos(2.5 * Math.PI / 180)) return false;
      const dl = p => Math.abs((p.x - q.a.x) * vy - (p.y - q.a.y) * vx); if (dl(s.a) > 5 || dl(s.b) > 5) return false;
      const tt = p => (p.x - q.a.x) * vx + (p.y - q.a.y) * vy, t0 = Math.min(tt(s.a), tt(s.b)), t1 = Math.max(tt(s.a), tt(s.b)); return t1 > -15 && t0 < Lq + 15; });
    if (!m) { merged.push({ ...s }); continue; }
    const Lq = Math.hypot(m.b.x - m.a.x, m.b.y - m.a.y), vx = (m.b.x - m.a.x) / Lq, vy = (m.b.y - m.a.y) / Lq, tt = p => (p.x - m.a.x) * vx + (p.y - m.a.y) * vy;
    const lo = Math.min(0, tt(s.a), tt(s.b)), hi = Math.max(Lq, tt(s.a), tt(s.b)), A = { ...m.a };
    m.a = { x: A.x + lo * vx, y: A.y + lo * vy }; m.b = { x: A.x + hi * vx, y: A.y + hi * vy };
  }
  return merged.map(s => ({ a: { x: s.a.x / k, y: s.a.y / k }, b: { x: s.b.x / k, y: s.b.y / k } }));
}

/* des traits à la figure : les points où ils se rencontrent (croisements, coins), les bouts libres, et pour chaque trait
   s'il s'arrête à ses points (segment), continue d'un côté (demi-droite) ou des deux (droite). Tout en pixels de l'image.
   Rend { pts:[{x,y}], lines:[{k, on:[indices des points, dans l'ordre]}] } : on[0] et on[on.length-1] sont les bouts. */
export function segsToFig(segs, size) {
  const tol = Math.max(8, 0.025 * size), ext = Math.max(12, 0.035 * size), pts = [];
  const add = (x, y) => { let i = pts.findIndex(p => Math.hypot(p.x - x, p.y - y) < tol); if (i < 0) { pts.push({ x, y, n: 1 }); i = pts.length - 1; }
    else { const p = pts[i]; p.x = (p.x * p.n + x) / (p.n + 1); p.y = (p.y * p.n + y) / (p.n + 1); p.n++; } return i; };
  const S = segs.map(s => { const L = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y); return { ...s, L, ux: (s.b.x - s.a.x) / L, uy: (s.b.y - s.a.y) / L }; });
  const tOf = (s, p) => (p.x - s.a.x) * s.ux + (p.y - s.a.y) * s.uy;
  /* les rencontres : le croisement des 2 droites, s'il est sur les 2 traits (ou tout près d'un bout) */
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
    const a = S[i], b = S[j], den = a.ux * b.uy - a.uy * b.ux; if (Math.abs(den) < Math.sin(8 * Math.PI / 180)) continue;
    const t = ((b.a.x - a.a.x) * b.uy - (b.a.y - a.a.y) * b.ux) / den, X = { x: a.a.x + t * a.ux, y: a.a.y + t * a.uy }, u = tOf(b, X);
    if (t > -tol && t < a.L + tol && u > -tol && u < b.L + tol) add(X.x, X.y);
  }
  const lines = [];
  for (const s of S) {
    let on = pts.map((p, i) => ({ i, t: tOf(s, p), d: Math.abs((p.x - s.a.x) * s.uy - (p.y - s.a.y) * s.ux) })).filter(q => q.d < tol && q.t > -tol && q.t < s.L + tol);
    /* un bout libre (loin de toute rencontre) : un point à lui (c'est souvent une lettre du livre : le bout d'une demi-droite) */
    if (!on.some(q => q.t < ext)) on.push({ i: add(s.a.x, s.a.y), t: 0 });
    if (!on.some(q => q.t > s.L - ext)) on.push({ i: add(s.b.x, s.b.y), t: s.L });
    on = on.sort((p, q) => p.t - q.t);
    if (on.length < 2) continue;
    const lo = on[0].t > ext, hi = on[on.length - 1].t < s.L - ext;
    let ids = on.map(q => q.i).filter((v, i, a) => a.indexOf(v) === i), k = "seg";
    if (lo && hi) k = "line"; else if (lo) { k = "ray"; ids = ids.reverse(); } else if (hi) k = "ray";
    if (ids.length >= 2) lines.push({ k, on: ids });
  }
  return { pts: pts.map(p => ({ x: p.x, y: p.y })), lines };
}
