// Les liens entre angles (les règles du cours). Vérifiés par la FORME de la figure, jamais par les nombres :
// un lien juste par hasard n'existe pas.
import { parKey } from "./carte.js";

export const LIENS = {
  opp: { nom: "Opposés par le sommet", court: "Opposés", tour: "Miroir" },
  line: { nom: "Ligne droite", court: "Ligne droite", tour: "Rempart" },
  corner: { nom: "Coin droit", court: "Coin", tour: "Équerre" },
  corr: { nom: "Correspondants", court: "Correspondants", tour: "Rail" },
  alt: { nom: "Alternes-internes", court: "Alternes-internes", tour: "Zigzag" },
  half: { nom: "Bissectrice", court: "Moitié", tour: "Lance" },
  tri: { nom: "Triangle", court: "Triangle", tour: "Prisme" },
};

const S = (C, id) => C.sectors[id];
const vx = (C, s) => C.verts[s.v];
const rayIdx = (v, road, sg) => v.rays.findIndex(r => r.road === road && r.s === sg);
// côté d'une route c (rayon cr) où se trouve le rayon pr : +1 ou -1 (sur le dessin)
// (mesuré dans le sens fixe de la route c, pas dans le sens du rayon : sinon les alternes changent de côté)
const side = (C, cr, pr) => { const a = C.roads[cr.road].u, b = C.roads[pr.road].u.map(x => x * pr.s); return Math.sign(a[0] * b[1] - a[1] * b[0]); };
// le terrain fait des rayons i et i+1 (dans un sens ou dans l'autre)
function secBetween(v, i, j) { const n = v.rays.length; if ((i + 1) % n === j) return v.sectors[i]; if ((j + 1) % n === i) return v.sectors[j]; return null; }

// Tous les liens possibles pour un terrain T (selon la forme seulement) : [{link, src, kind, tot?, div?, par?, info}]
export function candidats(C, T, links) {
  const t = S(C, T), v = vx(C, t), n = v.rays.length, out = [];
  const want = l => !links || links.includes(l);
  if (want("opp")) {
    const i = rayIdx(v, t.a.road, -t.a.s), j = rayIdx(v, t.b.road, -t.b.s);
    if (i >= 0 && j >= 0) { const o = secBetween(v, i, j); if (o) out.push({ link: "opp", src: [o], kind: "same" }); }
  }
  if (want("line")) for (const road of v.roads) {
    const i = rayIdx(v, road, 1), j = rayIdx(v, road, -1);
    if (i < 0 || j < 0) continue;
    for (const [a, b] of [[i, j], [j, i]]) {
      const secs = []; for (let k = a; k !== b; k = (k + 1) % n) secs.push(v.sectors[k]);
      if (secs.includes(T) && secs.length > 1) out.push({ link: "line", src: secs.filter(x => x !== T), kind: "calc", tot: 180, info: { road } });
    }
  }
  if (want("corner")) for (const r of C.right) if (r.v === t.v && r.secs.includes(T) && r.secs.length > 1) out.push({ link: "corner", src: r.secs.filter(x => x !== T), kind: "calc", tot: 90, info: { right: r } });
  if (want("corr") || want("alt")) for (const [cr, pr] of [[t.a, t.b], [t.b, t.a]]) {
    const c = C.roads[cr.road], k = c.st.findIndex(x => x.v && x.v.n === t.v);
    c.st.forEach((st, kk) => {
      if (!st.v || kk === k) return;
      const w = C.verts[st.v.n], dirToW = kk > k ? 1 : -1, sd = side(C, cr, pr);
      for (const q of w.roads) {
        if (q === cr.road || q === pr.road) continue;
        for (const kind of ["corr", "alt"]) {
          if (!want(kind)) continue;
          const cs = kind === "corr" ? cr.s : -cr.s;
          if (kind === "alt" && cr.s !== dirToW) continue; // alternes-INTERNES : les 2 rayons de la sécante se regardent
          const ci = rayIdx(w, cr.road, cs); if (ci < 0) continue;
          for (const qs of [1, -1]) {
            const qi = rayIdx(w, q, qs); if (qi < 0) continue;
            const s2 = side(C, w.rays[ci], w.rays[qi]);
            if (kind === "corr" ? s2 !== sd : s2 !== -sd) continue;
            const o = secBetween(w, ci, qi); if (!o) continue;
            out.push({ link: kind, src: [o], kind: "same", par: [pr.road, q], info: { c: cr.road } });
          }
        }
      }
    });
  }
  if (want("half")) for (const b of C.bis) {
    if (b.h1 !== T && b.h2 !== T) continue;
    out.push({ link: "half", src: [b.h1 === T ? b.h2 : b.h1], kind: "same", info: { bis: b } });
    out.push({ link: "half", src: [b.whole.id], kind: "calc", div: 2, info: { bis: b } });
  }
  if (want("tri")) for (const tr of C.tri) if (tr.s.includes(T)) out.push({ link: "tri", src: tr.s.filter(x => x !== T), kind: "calc", tot: 180, info: { tri: tr } });
  return out;
}

const parOk = (st, p) => !p || st.par.has(parKey(p[0], p[1]));
const valOf = (C, st, c) => c.kind === "same" ? st.val[c.src[0]] : c.div ? st.val[c.src[0]] / c.div : c.tot - c.src.reduce((x, id) => x + st.val[id], 0);

// Ce que le joueur peut prouver maintenant pour T (sources connues, parallèles connues)
export function coups(C, st, T, links) {
  return candidats(C, T, links).filter(c => c.src.every(id => st.val[id] != null) && parOk(st, c.par)).map(c => ({ ...c, value: valOf(C, st, c) }));
}

// Le joueur a choisi un lien et des sources : juste ? sinon pourquoi (6 mots environ) ; « manque » ne coûte rien
export function verifier(C, st, T, link, src) {
  const all = candidats(C, T, [link]), key = a => a.slice().sort().join(",");
  const exact = all.filter(c => key(c.src) === key(src));
  const good = exact.find(c => parOk(st, c.par));
  if (good) return { ok: true, ...good, value: valOf(C, st, good) };
  if (exact.length) return { ok: false, cout: 1, pourquoi: "Pas de flèches : parallèles pas sûres.", code: "par" };
  const sup = all.find(c => src.every(x => c.src.includes(x)) && parOk(st, c.par));
  if (sup) {
    const manque = sup.src.filter(x => !src.includes(x));
    return { ok: false, cout: 0, manque, pourquoi: manque.length > 1 ? `Il manque ${manque.length} angles.` : "Il manque un angle.", code: "manque" };
  }
  return { ok: false, cout: 1, pourquoi: pourquoiPas(C, T, link, src), code: "faux" };
}

// La relation entre 2 terrains (position seulement) : sert aux « pourquoi » et au Scan
export function relation(C, A, B) {
  const a = S(C, A), b = S(C, B);
  if (a.v === b.v) {
    const v = vx(C, a), n = v.rays.length;
    if (A === B) return { r: "meme" };
    if ((a.k + 1) % n === b.k || (b.k + 1) % n === a.k) {
      const [x, y] = (a.k + 1) % n === b.k ? [a, b] : [b, a];
      return { r: x.a.road === y.b.road && x.a.s === -y.b.s ? "adj-sup" : "adj" };
    }
    if (a.a.road === b.a.road && a.a.s === -b.a.s && a.b.road === b.b.road && a.b.s === -b.b.s) return { r: "opp" };
    return { r: "sommet" };
  }
  for (const [cr, pr] of [[a.a, a.b], [a.b, a.a]]) for (const [cr2, pr2] of [[b.a, b.b], [b.b, b.a]]) {
    if (cr.road !== cr2.road || pr.road === pr2.road || pr.road === cr.road || pr2.road === cr.road) continue;
    const c = C.roads[cr.road], ka = c.st.findIndex(x => x.v && x.v.n === a.v), kb = c.st.findIndex(x => x.v && x.v.n === b.v);
    if (ka < 0 || kb < 0) continue;
    const toB = kb > ka ? 1 : -1, s1 = side(C, cr, pr), s2 = side(C, cr2, pr2);
    const inA = cr.s === toB, inB = cr2.s === -toB;
    if (cr.s === cr2.s && s1 === s2) return { r: "corr", c: cr.road, p: pr.road, q: pr2.road };
    if (cr.s !== cr2.s && s1 !== s2) return { r: inA && inB ? "alt-int" : "alt-ext", c: cr.road, p: pr.road, q: pr2.road };
    if (cr.s !== cr2.s && s1 === s2) return { r: inA && inB ? "co-int" : "co-ext", c: cr.road, p: pr.road, q: pr2.road };
    return { r: "autre", c: cr.road };
  }
  for (const tr of C.tri) if (tr.s.includes(A) && tr.s.includes(B)) return { r: "tri" };
  return { r: "aucun" };
}

function pourquoiPas(C, T, link, src) {
  const rs = src.map(x => C.sectors[x] ? relation(C, T, x).r : "comp");
  const r = rs[0], loin = rs.some(x => !["adj", "adj-sup", "opp", "sommet", "meme"].includes(x));
  switch (link) {
    case "opp": return r === "adj" || r === "adj-sup" ? "Collés : pas face à face." : loin ? "Pas au même carrefour." : "Pas face à face : pas opposés.";
    case "line": return loin ? "Pas au même carrefour." : r === "opp" ? "Face à face : pas sur la ligne." : "Pas sur une même ligne droite.";
    case "corner": return C.right.some(q => q.secs.includes(T)) ? "Pas dans ce coin droit." : "Pas de petit carré ici.";
    case "corr": return r === "alt-int" ? "Ça, c'est un Z : alternes." : r === "corr" ? "Pas de flèches : parallèles pas sûres." : "Pas la même position : pas en F.";
    case "alt": return r === "corr" ? "Ça, c'est un F : correspondants." : r === "alt-ext" ? "Hors des parallèles : pas internes." : "Pas en Z entre les parallèles.";
    case "half": return C.bis.some(b => b.h1 === T || b.h2 === T) ? "Pas l'autre moitié." : "Pas de bissectrice ici.";
    case "tri": return "Pas les angles d'un même triangle.";
  }
  return "Ce lien ne va pas ici.";
}
