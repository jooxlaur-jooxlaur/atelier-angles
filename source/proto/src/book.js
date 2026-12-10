/* Les points du livre (étape 2 du 9 décembre, retour sur la photo des parallèles : « les lettres de l'appli se mélangent avec celles du livre »).
   Le livre met ses points :
   - aux croisements et aux coins des traits ;
   - sur un trait, avec une petite croix × (A, B, Q, S… posés sur une droite) ;
   et une droite qui traverse la figure n'a pas de point à ses bouts (on l'a juste arrêtée là).
   Chaque point a sa lettre imprimée à côté : on la lit (letters.js). Ce qui n'a pas de lettre :
   - une croix sans lettre : un codage (traits égaux |, ||), pas un point ;
   - un bout libre sans lettre : la droite continue (pas de point au bout ; une poignée invisible pour la tourner) ;
   - un croisement au milieu de 2 traits sans lettre : pas un point du livre (l'étoile : ses 5 croisements intérieurs) : invisible, mais là
     (ses angles existent) ;
   - un coin, ou 3 traits par un même point, sans lettre lue : un point quand même, sans lettre (entouré, à toucher).
   Tout en pixels de l'image (comme segsToFig). Rend la figure de segsToFig avec, pour chaque point : name (la lettre lue, ou null),
   unsure (une tache est là mais la lettre n'est pas sûre), et chaque trait avec k = "seg" | "ray" | "line". */
import { readGlyph } from "./letters.js";

export function bookFig(segs, fig, size) {
  const I = segs.ink; if (!I || !I.gr || !fig.lines.length) return fig;
  const { k, w, h, gr, data } = I, T = Math.max(2, I.T * k);
  /* 1. l'encre des lettres et des croix : nettement plus sombre que le voisinage et sans couleur (les secteurs coloriés, le « ? » rouge n'en sont pas) */
  const S = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += gr[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + row; } }
  const R = Math.max(15, Math.round(2 * T)), dark = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1), i = y * w + x;
    const m = (S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    const r = data[4 * i], g = data[4 * i + 1], b = data[4 * i + 2], ch = Math.max(r, g, b) - Math.min(r, g, b);
    if (m - gr[i] > 45 && ch < 70) dark[i] = 1;
  }
  const D = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h && dark[y * w + x] === 1; };
  /* les traits (à l'échelle de travail) */
  const P = fig.pts.map(p => ({ x: p.x * k, y: p.y * k }));
  const LN = fig.lines.map(l => { const a = P[l.on[0]], b = P[l.on[l.on.length - 1]], L = Math.hypot(b.x - a.x, b.y - a.y); return { a, b, L, ux: (b.x - a.x) / L, uy: (b.y - a.y) / L }; });
  const hb = Math.ceil(T / 2) + 1;
  /* 2. les croix × posées sur un trait : de l'encre des 2 côtés du trait, juste contre lui, sur une petite longueur (un mot, une mesure sont d'un seul côté) */
  const m = Math.max(6, Math.round(2.6 * T)), crosses = [];
  LN.forEach((s, li) => {
    const nx = -s.uy, ny = s.ux, sc = [];
    const side = (t, sg, o0, o1) => { let c = 0; for (let dt = -m; dt <= m; dt++) for (let o = o0; o <= o1; o++) if (D(s.a.x + (t + dt) * s.ux + sg * o * nx, s.a.y + (t + dt) * s.uy + sg * o * ny)) c++; return c; };
    for (let t = 0; t <= s.L; t += 1) { const p1 = side(t, 1, hb + 1, hb + m), p2 = side(t, -1, hb + 1, hb + m);
      /* au-delà de la croix, plus rien d'un côté au moins (de l'autre, c'est souvent la lettre ; un secteur colorié, un autre trait continuent des 2 côtés) */
      const q1 = side(t, 1, hb + m + 2, hb + 2 * m), q2 = side(t, -1, hb + m + 2, hb + 2 * m);
      /* les 2 côtés se répondent : une croix passe par son centre (l'encre en (t + u, +o) a sa jumelle en (t − u, −o)) ; une lettre au-dessus et une autre en dessous, non */
      let sy = 0; if (Math.min(p1, p2) >= 0.25 * m * T) for (let dt = -m; dt <= m; dt++) for (let o = hb + 1; o <= hb + m; o++) if (D(s.a.x + (t + dt) * s.ux + o * nx, s.a.y + (t + dt) * s.uy + o * ny) && D(s.a.x + (t - dt) * s.ux - o * nx, s.a.y + (t - dt) * s.uy - o * ny)) sy++;
      const v = sy >= 0.4 * Math.min(p1, p2) ? Math.min(p1, p2) : 0; sc.push(v >= 0.25 * m * T && (q1 < 0.5 * p1 + 2 || q2 < 0.5 * p2 + 2) ? v : 0); }
    for (let t = 0; t < sc.length; t++) { if (!sc[t]) continue; let mx = true; for (let u = Math.max(0, t - 2 * m); u <= Math.min(sc.length - 1, t + 2 * m); u++) if (sc[u] > sc[t] || (sc[u] === sc[t] && u < t)) { mx = false; break; }
      if (!mx) continue; const X = { x: s.a.x + t * s.ux, y: s.a.y + t * s.uy };
      /* pas un croisement ni un coin déjà là (ni leurs secteurs coloriés) */
      if (P.some(p => Math.hypot(p.x - X.x, p.y - X.y) < 4 * m)) continue;
      /* une croix est noire : pas de couleur autour (un secteur colorié, un « ? » rouge) */
      let col = 0; for (let y = Math.round(X.y - m); y <= X.y + m; y++) for (let x = Math.round(X.x - m); x <= X.x + m; x++) { if (x < 0 || y < 0 || x >= w || y >= h) continue; const i = y * w + x;
        if (Math.max(data[4 * i], data[4 * i + 1], data[4 * i + 2]) - Math.min(data[4 * i], data[4 * i + 1], data[4 * i + 2]) > 70) col++; }
      if (col > 0.1 * m * m) continue;
      crosses.push({ ...X, li, t }); }
  });
  /* 3. les taches de la taille d'une lettre, hors des traits */
  const band = new Uint8Array(w * h);
  for (const s of LN) { const nx = -s.uy, ny = s.ux; for (let t = -hb; t <= s.L + hb; t += 0.5) for (let o = -hb; o <= hb; o += 0.5) { const x = Math.round(s.a.x + t * s.ux + o * nx), y = Math.round(s.a.y + t * s.uy + o * ny); if (x >= 0 && y >= 0 && x < w && y < h) band[y * w + x] = 1; } }
  /* la croix elle-même (l'encre qui touche le trait, autour d'elle) : pas une lettre. Seulement ce qui la touche : la lettre d'à côté reste entière */
  for (const c of crosses) { const r = m + hb + 1, st = [];
    for (let y = Math.round(c.y - r); y <= c.y + r; y++) for (let x = Math.round(c.x - r); x <= c.x + r; x++) if (x >= 0 && y >= 0 && x < w && y < h && band[y * w + x] && dark[y * w + x]) st.push(y * w + x);
    const seen = new Set(st);
    while (st.length) { const i = st.pop(), x = i % w, y = (i / w) | 0; band[i] = 1;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, j = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || Math.abs(X - c.x) > r || Math.abs(Y - c.y) > r || seen.has(j) || !dark[j]) continue; seen.add(j); st.push(j); } } }
  const lab = new Int32Array(w * h), blobs = []; let id = 0;
  for (let i0 = 0; i0 < w * h; i0++) { if (!dark[i0] || band[i0] || lab[i0]) continue; id++; const st = [i0]; lab[i0] = id; let x0 = w, y0 = h, x1 = 0, y1 = 0, n = 0;
    while (st.length) { const i = st.pop(), x = i % w, y = (i / w) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (dark[j] && !band[j] && !lab[j]) { lab[j] = id; st.push(j); } } }
    blobs.push({ id, x0, y0, x1, y1, n, ids: [id] }); }
  /* une lettre coupée en morceaux (photo pâle) : les morceaux l'un dans l'autre se réunissent */
  for (let i = 0; i < blobs.length; i++) for (let j = i + 1; j < blobs.length; j++) { const a = blobs[i], b = blobs[j]; if (!a || !b) continue;
    const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0), sm = Math.min((a.x1 - a.x0 + 1) * (a.y1 - a.y0 + 1), (b.x1 - b.x0 + 1) * (b.y1 - b.y0 + 1));
    if (ox > 0 && oy > 0 && ox * oy > 0.5 * sm) { a.x0 = Math.min(a.x0, b.x0); a.y0 = Math.min(a.y0, b.y0); a.x1 = Math.max(a.x1, b.x1); a.y1 = Math.max(a.y1, b.y1); a.n += b.n; a.ids.push(...b.ids); blobs[j] = null; } }
  const hmin = Math.max(8, 2.2 * T), hmax = Math.min(0.16 * Math.max(w, h), 16 * T);
  const L = blobs.filter(b => { if (!b) return false; const bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1; return bh >= hmin && bh <= hmax && bw <= 1.6 * bh + 2 && bw >= 0.15 * bh && b.n >= 0.08 * bw * bh; });
  /* un nom d'angle (â, b̂) a son chapeau juste au-dessus ; une mesure (34°) ou un mot a d'autres caractères collés à côté : pas la lettre d'un point */
  const bh_ = b => b.y1 - b.y0 + 1, hOver = (a, b) => Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  const notName = b => blobs.some(o => o && o !== b && ((bh_(o) < 0.7 * bh_(b) && o.y1 <= b.y0 + 0.15 * bh_(b) && b.y0 - o.y1 < 0.6 * bh_(b) && Math.min(o.x1, b.x1) - Math.max(o.x0, b.x0) > 0)
    || (bh_(o) > 0.6 * bh_(b) && bh_(o) < 1.6 * bh_(b) && hOver(o, b) > 0.5 * bh_(b) && Math.max(o.x0 - b.x1, b.x0 - o.x1) < 0.35 * bh_(b))));
  /* lire une tache, redressée de a degrés (une photo prise de biais : la page penche, ses lettres aussi ; 10 décembre, tablette couchée,
     exercice 71 : aucune lettre lue). On tourne la tache, pas la photo : un pixel de la vignette va chercher son pixel dans la tache. */
  const readA = (b, a) => { const kk = "r" + a; if (b[kk]) return b[kk]; const ids = new Set(b.ids), bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1;
    if (!a) return (b[kk] = readGlyph((x, y) => ids.has(lab[y * w + x]), b.x0, b.y0, bw, bh));
    const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (ids.has(lab[y * w + x])) { const u = c * (x - cx) - s * (y - cy), v = s * (x - cx) + c * (y - cy);
      if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
    /* (vignette 3 fois plus fine que la tache : une petite lettre tournée garde ses traits) */
    const Z = 3, U0 = Math.floor(u0), V0 = Math.floor(v0), get = (i, j) => { const u = U0 + (i + 0.5) / Z - 0.5, v = V0 + (j + 0.5) / Z - 0.5, x = Math.round(cx + c * u + s * v), y = Math.round(cy - s * u + c * v);
      return x >= b.x0 && y >= b.y0 && x <= b.x1 && y <= b.y1 && ids.has(lab[y * w + x]); };
    return (b[kk] = readGlyph(get, 0, 0, Z * (Math.ceil(u1) - U0 + 1), Z * (Math.ceil(v1) - V0 + 1))); };
  /* 4. qui est qui : la lettre la plus proche de chaque point (à moins de 1,8 fois sa hauteur), chaque lettre à un seul point */
  const cand = [...P.map((p, i) => ({ ...p, i })), ...crosses.map((c, j) => ({ x: c.x, y: c.y, c: j }))];
  const gap = (p, b) => Math.hypot(Math.max(b.x0 - p.x, 0, p.x - b.x1), Math.max(b.y0 - p.y, 0, p.y - b.y1));
  const pairs = [];
  cand.forEach((p, ci) => L.forEach(b => { const g = gap(p, b), bh = b.y1 - b.y0 + 1; if (g > 0 && g <= 1.8 * bh) pairs.push({ ci, b, g: g / bh }); }));
  pairs.sort((a, b) => a.g - b.g);
  /* la page penche de combien ? Toute la photo penche pareil : on essaie quelques angles sur les taches près des points, et on garde celui
     qui lit le mieux (droit d'abord : un autre angle doit faire nettement mieux). La note d'un angle : le nombre de lettres sûres ;
     à égalité, la distance de chaque tache à sa capitale la plus proche (plus petite = mieux lue). Mesuré : tests/lettres.js (pages penchées). */
  const near = [...new Set(pairs.map(q => q.b))].slice(0, 16), note = a => { let n = 0, d = 0; for (const b of near) { const r = readA(b, a); if (r.ch) n++; d += Math.min(r.d, 0.05); } return { n, d }; };
  const better = (x, y) => x.n > y.n || (x.n === y.n && x.d < 0.9 * y.d);
  let skew = 0, best = note(0);
  if (near.some(b => !readA(b, 0).ch)) for (let a = 2; a <= 16 && best.n < near.length; a += 2) for (const sg of [1, -1]) { const v = note(sg * a); if (better(v, best)) { best = v; skew = sg * a; } }
  const read = b => readA(b, skew);
  const got = new Map(), used = new Set();
  for (const q of pairs) { if (got.has(q.ci) || used.has(q.b)) continue; const r = read(q.b);
    /* une mesure, un nom d'angle (â) : pas la lettre d'un point (le point cherche plus loin) */
    if (!r.cap || notName(q.b)) continue; got.set(q.ci, { name: r.ch, unsure: !r.ch, b: q.b }); used.add(q.b); }
  /* 5. ce qu'on garde */
  const nOn = P.map((p, i) => fig.lines.filter(l => l.on.includes(i)).length);
  const isEnd = P.map((p, i) => fig.lines.some(l => l.on[0] === i || l.on[l.on.length - 1] === i));
  const out = [], idx = new Map(), free = new Set();
  /* (lx, ly : le milieu de la lettre du livre, pour écrire la nôtre juste dessus) */
  const keep = (x, y, info, kind) => { const b = info && info.b; out.push({ x: x / k, y: y / k, name: info ? info.name : null, unsure: info ? info.unsure : false, kind,
    ...(b ? { lx: (b.x0 + b.x1 + 1) / 2 / k, ly: (b.y0 + b.y1 + 1) / 2 / k } : {}) }); return out.length - 1; };
  P.forEach((p, i) => { const info = got.get(i);
    /* un bout libre (sur un seul trait) sans lettre : la droite continue ; on garde le bout en poignée invisible (« hid ») :
       la droite y tient (sa direction ne dépend pas des autres traits) et on la tourne avec lui */
    if (nOn[i] < 2 && !info) { idx.set(i, keep(p.x, p.y, null, "hid")); free.add(i); return; }
    /* un croisement au milieu de 2 traits sans lettre : pas un point du livre (pas de croix, pas de rond à toucher), mais il reste là, invisible :
       ses angles se mesurent et se colorient (2 parallèles et une sécante sans lettres) */
    idx.set(i, keep(p.x, p.y, info, nOn[i] === 2 && !isEnd[i] && !info ? "hid" : nOn[i] < 2 ? "end" : "x")); });
  const crossOn = []; crosses.forEach((c, j) => { const info = got.get(P.length + j); if (info) crossOn.push({ li: c.li, t: c.t, n: keep(c.x, c.y, info, "cross") }); });
  const lines = [];
  fig.lines.forEach((l, li) => { const s = LN[li];
    const on = [...l.on.filter(i => idx.has(i)).map(i => ({ n: idx.get(i), t: (P[i].x - s.a.x) * s.ux + (P[i].y - s.a.y) * s.uy })), ...crossOn.filter(c => c.li === li)].sort((a, b) => a.t - b.t);
    /* un bout sans point du livre (une poignée) : le trait continue de ce côté */
    const f0 = free.has(l.on[0]), f1 = free.has(l.on[l.on.length - 1]);
    if (on.length < 2) return;
    let ids = on.map(o => o.n); if (f1 && !f0) { /* la demi-droite part de son bout */ } else if (f0 && !f1) ids = ids.reverse();
    lines.push({ k: f0 && f1 ? "line" : f0 || f1 ? "ray" : "seg", on: ids.filter((v, i, a) => a.indexOf(v) === i) }); });
  /* les angles droits (indices des points) suivent */
  const right = (fig.right || []).filter(r => idx.has(r.p)).map(r => ({ ...r, p: idx.get(r.p) }));
  return { pts: out, lines, right, read: { letters: L.length, crosses: crosses.length, skew } };
}

/* Toute la photo (pas recadrée, ou mal) : la figure n'en prend qu'une partie, ses croix et ses lettres sont trop petites pour être lues.
   On regarde où sont les traits, on recadre autour (avec de la marge) et on relit à meilleure résolution ; les places reviennent
   en pixels de la photo entière. */
export function readFig(cv, detectSegs, segsToFig) {
  const W = cv.width, H = cv.height, one = c => { const sg = detectSegs(c), sz = Math.max(c.width, c.height); return bookFig(sg, segsToFig(sg, sz), sz); };
  const f = one(cv); if (!f.lines.length) return f;
  const xs = f.pts.map(p => p.x), ys = f.pts.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (Math.max(x1 - x0, y1 - y0) > 0.6 * Math.max(W, H) || !cv.getContext) return f;
  const m = 0.15 * Math.max(x1 - x0, y1 - y0, 60), X0 = Math.max(0, Math.floor(x0 - m)), Y0 = Math.max(0, Math.floor(y0 - m)), X1 = Math.min(W, Math.ceil(x1 + m)), Y1 = Math.min(H, Math.ceil(y1 + m));
  const c = document.createElement("canvas"); c.width = X1 - X0; c.height = Y1 - Y0; c.getContext("2d").drawImage(cv, X0, Y0, c.width, c.height, 0, 0, c.width, c.height);
  const g = one(c); if (!g.lines.length) return f;
  const mv = p => ({ ...p, x: p.x + X0, y: p.y + Y0, ...(p.lx !== undefined ? { lx: p.lx + X0, ly: p.ly + Y0 } : {}) });
  return { ...g, pts: g.pts.map(mv), right: g.right };
}
