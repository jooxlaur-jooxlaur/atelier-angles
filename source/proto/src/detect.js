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
  const R = 15, ink = new Uint8Array(N), dk = new Float32Array(N);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
    const m = (S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    if (m - gr[y * w + x] > 40) { ink[y * w + x] = 1; dk[y * w + x] = Math.min(160, m - gr[y * w + x]) - 30; }
  }
  const isInk = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h && ink[y * w + x] === 1; };
  /* l'épaisseur des traits : tout ce qui suit est réglé pour des traits de 3 px ; des traits plus épais (photo d'un écran, figure d'un site :
     10 px et plus) élargissent d'autant les bandes autour du trait (retour du 8 décembre : l'étoile de l'utilisateur n'était pas vue).
     Les regards « à côté du trait » (texte, bord) partent du bord du trait, à la même distance qu'avant : sinon, dans une étoile
     aux angles aigus, l'autre côté de l'angle était pris pour du texte. */
  const T0 = strokeW(ink, w, h, dk), sw = T0 > 4.5 ? Math.min(4, T0 / 3) : 1, Z = v => Math.round(v * sw);
  /* une encre « près » de (x, y) : à 2 px au plus en travers (traits épais, petits défauts) */
  const near = (x, y, nx, ny, r = Z(2)) => { for (let o = -r; o <= r; o++) if (isInk(x + o * nx, y + o * ny)) return true; return false; };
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
  for (let it = 0; it < 120; it++) {
    let best = -1, bv = 0; for (let j = 0; j < acc.length; j++) if (acc[j] > bv) { bv = acc[j]; best = j; }
    if (bv < Lmin * 0.6) break;
    const t = Math.floor(best / NR), r = (best % NR) - D, c = CS[t], s = SN[t];
    /* la droite x c + y s = r : un point de départ, une direction (-s, c) */
    const ox = r * c, oy = r * s, dx = -s, dy = c, nx = c, ny = s;
    const runs = []; let st = null, last = null, gap = 0;
    for (let u = -D; u <= D; u++) {
      const x = ox + u * dx, y = oy + u * dy; if (x < -1 || y < -1 || x > w || y > h) { if (st !== null) { runs.push([st, last]); st = null; } continue; }
      if (near(x, y, nx, ny)) { if (st === null) st = u; last = u; gap = 0; }
      else if (st !== null && ++gap > Z(8)) { runs.push([st, last]); st = null; gap = 0; }
    }
    if (st !== null) runs.push([st, last]);
    let took = false;
    for (const [u0, u1] of runs) {
      if (u1 - u0 < Lmin) continue;
      /* fin : à 6-8 px de chaque côté du trait, presque pas d'encre (une ligne de texte, une tache : il y en a) */
      let side = 0, n = 0, full = 0; for (let u = u0; u <= u1; u += 2) { const x = ox + u * dx, y = oy + u * dy; n++; if (near(x, y, nx, ny, Z(1))) full++;
        for (const o of [Z(2) + 4, Z(2) + 7, Z(2) + 10]) if (isInk(x + o * nx, y + o * ny) || isInk(x - o * nx, y - o * ny)) { side++; break; } }
      /* un vrai trait est plein (encre presque partout le long) ; une ligne de texte est trouée entre les lettres ;
         de l'encre à côté sur 40 % du trait au plus (une étoile aux angles aigus et coloriés en a jusqu'à 35 %) */
      if (side / n > 0.4 || full / n < 0.85) continue;
      /* fin : l'épaisseur de l'encre en travers (médiane) ; une barre, un surlignage, une bande grise sont épais */
      const thk = []; for (let u = u0; u <= u1; u += 4) { const x = ox + u * dx, y = oy + u * dy; let c0 = 0;
        for (let o = -Z(8); o <= Z(8); o++) if (isInk(x + o * nx, y + o * ny)) c0++; thk.push(c0); }
      thk.sort((p, q) => p - q); if (thk[thk.length >> 1] > 5 * sw) continue;
      /* un trait, pas un bord : le fond est le même des 2 côtés (le bord d'un encadré coloré, d'une bande grise : un côté est plus sombre) */
      /* (la médiane le long du trait, pas la moyenne : un angle colorié, posé d'un seul côté sur un bout du trait, n'en fait pas un bord) */
      const G = (x, y) => gr[Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)))], dS = [];
      for (let u = u0; u <= u1; u += 3) { const x = ox + u * dx, y = oy + u * dy; let d0 = 0; for (const o of [Z(2) + 3, Z(2) + 6]) d0 += G(x + o * nx, y + o * ny) - G(x - o * nx, y - o * ny); dS.push(d0 / 2); }
      dS.sort((p, q) => p - q); if (Math.abs(dS[dS.length >> 1]) > 18) continue;
      /* le trait au plus juste : droite des moindres carrés sur l'encre de la bande, pondérée par la noirceur (un quadrillage gris tout près
         ne tire pas le trait de travers), en 2 passes : la 2e sur une bande plus étroite autour de la 1re */
      let fx = ox, fy = oy, ex = dx, ey = dy, fnx = nx, fny = ny, okFit = true;
      for (const band of [Z(3), Z(2)]) {
        let sw = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
        for (let u = u0; u <= u1; u++) for (let o = -band; o <= band; o++) {
          const qx = ox + u * dx, qy = oy + u * dy, t0 = (qx - fx) * ex + (qy - fy) * ey, x = Math.round(fx + t0 * ex + o * fnx), y = Math.round(fy + t0 * ey + o * fny);
          if (x >= 0 && y >= 0 && x < w && y < h && ink[y * w + x]) { const wt = dk[y * w + x]; sw += wt; sx += wt * x; sy += wt * y; sxx += wt * x * x; syy += wt * y * y; sxy += wt * x * y; } }
        if (sw < 4) { okFit = false; break; }
        const mx = sx / sw, my = sy / sw, va = sxx / sw - mx * mx, cb = sxy / sw - mx * my, vd = syy / sw - my * my, th = 0.5 * Math.atan2(2 * cb, va - vd);
        let nex = Math.cos(th), ney = Math.sin(th); if (nex * dx + ney * dy < 0) { nex = -nex; ney = -ney; }
        fx = mx; fy = my; ex = nex; ey = ney; fnx = -ey; fny = ex;
      }
      if (!okFit) continue;
      const P = u => { const x = ox + u * dx, y = oy + u * dy, q = (x - fx) * ex + (y - fy) * ey; return { x: fx + q * ex, y: fy + q * ey }; };
      out.push({ a: P(u0), b: P(u1) }); took = true;
      /* ses votes s'en vont (l'encre de la bande ne vote plus) */
      for (let u = u0 - 2; u <= u1 + 2; u++) for (let o = -Z(4); o <= Z(4); o++) { const x = Math.round(ox + u * dx + o * nx), y = Math.round(oy + u * dy + o * ny); if (x >= 0 && y >= 0 && x < w && y < h) { const i = y * w + x; if (alive[i]) { alive[i] = 0; vote(i, -1); } } }
    }
    if (!took) for (let tt = -3; tt <= 3; tt++) for (let rr = -4; rr <= 4; rr++) { const T = (t + tt + NT) % NT, Rr = (tt + t < 0 || tt + t >= NT ? -r : r) + rr + D; if (Rr >= 0 && Rr < NR) acc[T * NR + Rr] = 0; }
  }
  /* un même trait trouvé 2 fois (trait épais) : on les réunit */
  const merged = [];
  for (const s of out.sort((p, q) => Math.hypot(q.b.x - q.a.x, q.b.y - q.a.y) - Math.hypot(p.b.x - p.a.x, p.b.y - p.a.y))) {
    const L = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y), ux = (s.b.x - s.a.x) / L, uy = (s.b.y - s.a.y) / L;
    const m = merged.find(q => { const Lq = Math.hypot(q.b.x - q.a.x, q.b.y - q.a.y), vx = (q.b.x - q.a.x) / Lq, vy = (q.b.y - q.a.y) / Lq;
      if (Math.abs(ux * vx + uy * vy) < Math.cos(2.5 * Math.PI / 180)) return false;
      const dl = p => Math.abs((p.x - q.a.x) * vy - (p.y - q.a.y) * vx); if (dl(s.a) > Z(5) || dl(s.b) > Z(5)) return false;
      const tt = p => (p.x - q.a.x) * vx + (p.y - q.a.y) * vy, t0 = Math.min(tt(s.a), tt(s.b)), t1 = Math.max(tt(s.a), tt(s.b)); return t1 > -15 && t0 < Lq + 15; });
    if (!m) { merged.push({ ...s }); continue; }
    const Lq = Math.hypot(m.b.x - m.a.x, m.b.y - m.a.y), vx = (m.b.x - m.a.x) / Lq, vy = (m.b.y - m.a.y) / Lq, tt = p => (p.x - m.a.x) * vx + (p.y - m.a.y) * vy;
    const lo = Math.min(0, tt(s.a), tt(s.b)), hi = Math.max(Lq, tt(s.a), tt(s.b)), A = { ...m.a };
    m.a = { x: A.x + lo * vx, y: A.y + lo * vy }; m.b = { x: A.x + hi * vx, y: A.y + hi * vy };
  }
  /* un quadrillage (cahier, carreaux, page photographiée sur un écran) : 2 familles de traits à peu près perpendiculaires,
     chacune d'au moins 3 traits parallèles régulièrement espacés (une figure de 5e n'a jamais ça) */
  const dirOf = q => { const L = Math.hypot(q.b.x - q.a.x, q.b.y - q.a.y); let a = Math.atan2(q.b.y - q.a.y, q.b.x - q.a.x); if (a < 0) a += Math.PI; if (a >= Math.PI) a -= Math.PI; return { a, ux: (q.b.x - q.a.x) / L, uy: (q.b.y - q.a.y) / L }; };
  const fams = [];
  for (const q of merged) { const d = dirOf(q), f = fams.find(f => { const da = Math.abs(f.a - d.a); return Math.min(da, Math.PI - da) < 2 * Math.PI / 180; }); if (f) f.m.push(q); else fams.push({ a: d.a, m: [q] }); }
  /* le plus grand groupe de la famille à espacement régulier (un trait de la figure presque parallèle n'en fait pas partie) */
  const regular = f => { if (f.m.length < 3) return null; const d = dirOf(f.m[0]), off = f.m.map(q => ({ q, o: (q.a.x - f.m[0].a.x) * -d.uy + (q.a.y - f.m[0].a.y) * d.ux }));
    let best = null;
    for (const A of off) for (const B of off) { const g = B.o - A.o; if (g <= 6) continue;
      const set = off.filter(c => { const r = (c.o - A.o) / g; return Math.abs(r - Math.round(r)) < 0.12; }); if (set.length >= 3 && (!best || set.length > best.length)) best = set; }
    return best && best.map(c => c.q); };
  fams.forEach(f => { f.r = regular(f); });
  const grid = new Set(), reg = fams.filter(f => f.r);
  for (const f of reg) if (reg.some(o => { const da = Math.abs(o.a - f.a); return Math.abs(Math.min(da, Math.PI - da) - Math.PI / 2) < 10 * Math.PI / 180; })) f.r.forEach(q => grid.add(q));
  const res = merged.filter(s => !grid.has(s)).map(s => ({ a: { x: s.a.x / k, y: s.a.y / k }, b: { x: s.b.x / k, y: s.b.y / k } }));
  /* l'encre, pour chercher ensuite les petits carrés des angles droits (segsToFig) */
  /* et l'épaisseur des traits (en pixels de l'image) : les lettres du livre ont la taille qui va avec */
  Object.defineProperty(res, "ink", { value: { isInk, k, T: Math.max(3, T0) / k, gr, data, w, h } }); return res;
}

/* l'épaisseur des traits (px) : pour chaque pixel d'encre (1 sur 5), la plus courte des 2 traversées, horizontale et verticale ; la médiane */
function strokeW(ink, w, h, dk) {
  const v = []; let c = 0;
  /* (seulement l'encre bien noire : une bande grise, un surlignage ne sont pas des traits) */
  for (let i = 0; i < ink.length; i++) { if (!ink[i] || dk[i] < 60 || (c++ % 5)) continue; const x = i % w, y = (i / w) | 0; let a = 1, b = 1;
    for (let o = 1; o < 40 && x + o < w && ink[i + o]; o++) a++; for (let o = 1; o < 40 && x - o >= 0 && ink[i - o]; o++) a++;
    for (let o = 1; o < 40 && y + o < h && ink[i + o * w]; o++) b++; for (let o = 1; o < 40 && y - o >= 0 && ink[i - o * w]; o++) b++;
    v.push(Math.min(a, b)); }
  if (v.length < 50) return 0; v.sort((p, q) => p - q); return v[v.length >> 1];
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
  const lines = [], segOf = [];
  for (const s of S) {
    let on = pts.map((p, i) => ({ i, t: tOf(s, p), d: Math.abs((p.x - s.a.x) * s.uy - (p.y - s.a.y) * s.ux) })).filter(q => q.d < tol && q.t > -tol && q.t < s.L + tol);
    const trim = Math.max(0.06 * size, 9 * ((segs.ink && segs.ink.T) || 0)), t0 = on.length ? Math.min(...on.map(q => q.t)) : 0, t1 = on.length ? Math.max(...on.map(q => q.t)) : 0;
    /* un bout libre (loin de toute rencontre) : un point à lui (c'est souvent une lettre du livre) ; un bout qui dépasse à peine d'une rencontre
       (il entre dans la lettre du sommet, ou le trait est mal coupé) s'arrête à la rencontre ; « à peine » = 6 % de la photo,
       ou 9 fois l'épaisseur des traits (traits épais = grandes lettres, qui touchent le trait) */
    if (!on.length || (t0 > ext && t0 >= trim)) on.push({ i: add(s.a.x, s.a.y), t: 0 });
    if (!on.length || on.length < 2 || (t1 < s.L - ext && s.L - t1 >= trim)) { if (!on.some(q => q.t > s.L - ext)) on.push({ i: add(s.b.x, s.b.y), t: s.L }); }
    on = on.sort((p, q) => p.t - q.t);
    if (on.length < 2) continue;
    /* toujours un segment : il s'arrête où s'arrête l'encre (une droite du livre se prolonge à la main, outil Droite) */
    const ids = on.map(q => q.i).filter((v, i, a) => a.indexOf(v) === i), k = "seg";
    if (ids.length >= 2) { lines.push({ k, on: ids }); segOf.push(s); }
  }
  /* les angles droits codés : un petit carré dans le coin de 2 traits presque perpendiculaires (comme au collège) */
  const right = [], inkM = segs.ink;
  if (inkM) { const { isInk, k } = inkM, M = size * k;
    const near1 = (x, y) => isInk(x, y) || isInk(x + 1, y) || isInk(x - 1, y) || isInk(x, y + 1) || isInk(x, y - 1);
    pts.forEach((p, pi) => {
      const ls = lines.map((l, li) => ({ l, li, S: segOf[li] })).filter(o => o.l.on.includes(pi)); if (ls.length < 2) return;
      const dirs = []; for (const o of ls) { const t = tOf(o.S, p); if (t > 0.04 * size) dirs.push({ x: -o.S.ux, y: -o.S.uy, li: o.li }); if (t < o.S.L - 0.04 * size) dirs.push({ x: o.S.ux, y: o.S.uy, li: o.li }); }
      let best = null;
      for (let i = 0; i < dirs.length; i++) for (let j = i + 1; j < dirs.length; j++) { const d1 = dirs[i], d2 = dirs[j]; if (d1.li === d2.li) continue;
        if (Math.abs(d1.x * d2.x + d1.y * d2.y) > Math.sin(12 * Math.PI / 180)) continue;
        const V = { x: p.x * k, y: p.y * k };
        for (let sd = 6; sd <= 0.09 * M; sd += 1) { let c = 0, n = 0;
          for (let u = 0.15; u <= 0.95; u += 0.05) { n += 2; if (near1(V.x + sd * d1.x + u * sd * d2.x, V.y + sd * d1.y + u * sd * d2.y)) c++; if (near1(V.x + sd * d2.x + u * sd * d1.x, V.y + sd * d2.y + u * sd * d1.y)) c++; }
          /* le milieu du carré est vide (sinon c'est une tache, du texte) */
          const mid = isInk(V.x + 0.5 * sd * (d1.x + d2.x), V.y + 0.5 * sd * (d1.y + d2.y));
          if (c / n >= 0.85 && !mid && (!best || c / n > best.c)) best = { c: c / n, d1: { x: d1.x, y: d1.y }, d2: { x: d2.x, y: d2.y } }; } }
      if (best) right.push({ p: pi, d1: best.d1, d2: best.d2 });
    }); }
  return { pts: pts.map(p => ({ x: p.x, y: p.y })), lines, right };
}
