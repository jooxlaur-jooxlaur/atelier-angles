/* Les pages du carnet du lieu 0, l'atelier (quartier.md, section 5) : estimer, nommer en 3 lettres, le rapporteur.
   3 façons chacune (« Explique autrement »), un dessin qu'on manipule ; rien ne bouge tout seul : chaque toucher avance d'une étape. */
import { C, T } from "./draw.js";
import { f, pt, ang, sector, seg, poly, btn, grab, ghost, tween } from "./figkit.js";
import { kindOf, KN, rows } from "./engine/atelier.js";
import { protSVG, place, numAt, toFig } from "./rapp.js";

/* L'équerre posée dans un coin : la référence « coin droit » (vert pâle, comme l'outil ; jamais de pointillés). */
const square = (V, L = 64, rot = 0) => { const a = pt(V, L, rot), b = pt(V, L * .72, rot + 90), p = pt(V, 11, rot), q = pt(p, 11, rot + 90), r = pt(V, 11, rot + 90); return poly([V, a, b], "#E3F0D8", { c: "#5F7E4B", w: 2 }) + `<path d="M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}L${f(r[0])} ${f(r[1])}" fill="none" stroke="${C.ink}" stroke-width="1.6"/>`; };
const wedge = (V, r, a1, a2, fill = C.wood) => sector(V, r, a1, a2, fill, C.woodD, { w: 2 }) + seg(V, pt(V, r, a1), C.woodD, 2) + seg(V, pt(V, r, a2), C.woodD, 2);
const label = (V, t, word) => { const m = t < 34 ? t + 22 : t / 2; return T(...pt(V, t < 34 ? 92 : 78, m), word, { fs: 16, fw: 700, c: C.found }); };

/* ---------- Estimer ---------- */
export const ESTIMER = [
  { hint: "Tourne le côté bleu.", vb: [0, 0, 320, 200], init: () => ({ t: 40, k: "aigu", seen: new Set(["aigu"]) }), done: st => st.seen.size >= 2,
    fig(st) {
      const V = [118, 168], t = Math.round(st.t), k = kindOf(t), end = pt(V, 150, t);
      let s = square(V) + (t < 180 ? sector(V, 40, 0, t, "#DCE9F6", C.found) : sector(V, 40, 0, 180, "#DCE9F6", C.found));
      s += seg(V, pt(V, 190, 0), C.ink, 3) + seg(V, end, C.found, 4) + `<circle cx="${V[0]}" cy="${V[1]}" r="4" fill="${C.ink}"/>`;
      s += label(V, t, KN[k].n);
      return s + grab("cote", end[0], end[1], 28) + ghost(st, end[0], end[1]);
    },
    hand: (st, A) => ({ cote: {
      move(_, p) { st.goal = null; const a = ang([118, 168], [p.x, p.y]); st.t = Math.max(10, Math.min(180, a > 270 ? 10 : a > 180 ? 180 : a)); st.t = Math.abs(st.t - 90) < 4 ? 90 : Math.abs(st.t - 180) < 5 ? 180 : st.t; st.used = 1; const k = kindOf(Math.round(st.t)); if (st.k !== k) { st.k = k; st.seen.add(k); A.msg(`${KN[k].n} : ${KN[k].s}.`); } A.redraw(); },
      drop() { A.done(); },
      tap() { st.used = 1; const cur = st.goal ?? st.t, to = cur < 90 ? 90 : cur < 135 ? 135 : 40; st.goal = to; tween(st, "t", to, 600, A.redraw, A.fast); const k = kindOf(to); st.k = k; st.seen.add(k); A.msg(`${KN[k].n} : ${KN[k].s}.`); A.done(); } } }) },
  { hint: "Pose un gabarit sur la pièce.", vb: [0, 0, 320, 200], init: () => ({ g: 0, tried: new Set() }), done: st => st.tried.size >= 2,
    fig(st) {
      const V = [70, 120], a = 110;
      let s = wedge(V, 118, 0, a);
      if (st.g) s += `<g opacity=".78">${sector(V, 96, 0, st.g, "#D8B98A", "#8B6A3E", { w: 3 })}</g>` + T(...pt(V, 60, st.g / 2), `${st.g}°`, { fs: 14, fw: 700, c: "#6B4E2A" });
      [45, 90, 135].forEach((g, i) => { const c = [186 + (i % 2) * 74, 44 + Math.floor(i / 2) * 64]; s += `<g data-tap="g:${g}" class="sbtn" tabindex="0" role="button" aria-label="gabarit ${g}°"><rect x="${c[0] - 35}" y="${c[1] - 27}" width="70" height="54" fill="#fff" fill-opacity=".01"/><rect x="${c[0] - 32}" y="${c[1] - 22}" width="64" height="44" rx="10" fill="${st.g === g ? "#F7E9CF" : "#fff"}" stroke="#8B6A3E" stroke-width="2"/>${sector([c[0] - 18, c[1] + 12], 22, 0, g, "#D8B98A", "#8B6A3E", { w: 1.5 })}${T(c[0] + 14, c[1] - 6, g, { fs: 13, fw: 700, c: "#6B4E2A" })}</g>`; });
      return s;
    },
    hand: (st, A) => ({ g: { tap(k) { st.used = 1; st.g = +k; st.tried.add(st.g); A.redraw(); A.msg(st.g < 110 ? `La pièce dépasse le gabarit de ${st.g}° : elle est plus ouverte.` : `La pièce ne remplit pas le gabarit de ${st.g}° : elle est plus fermée.`); if (st.tried.has(90) && st.tried.has(135)) A.msg("Entre 90° et 135° : plus ouvert qu'un coin droit. Obtus."); A.done(); } } }) },
  { hint: "Tourne la petite aiguille.", vb: [0, 0, 320, 200], init: () => ({ h: 1, seen: new Set() }), done: st => st.seen.size >= 2,
    fig(st) {
      const c = [112, 102], r = 86, h = st.h, a = 90 - 30 * h, d = Math.min(30 * h, 360 - 30 * h);
      let s = `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="#FFFCF5" stroke="${C.ink}" stroke-width="2.5"/>`;
      for (let i = 1; i <= 12; i++) { const p = pt(c, r - 15, 90 - 30 * i); s += T(p[0], p[1], i, { fs: i % 3 ? 11 : 15, fw: i % 3 ? 600 : 700, c: i % 3 ? "#5f584b" : C.ink }); }
      s += (h <= 6 ? sector(c, 34, a, 90, "#DCE9F6", C.found) : sector(c, 34, 90, a + 360, "#DCE9F6", C.found));
      s += seg(c, pt(c, r - 26, 90), C.ink, 3) + seg(c, pt(c, r - 40, a), C.found, 5) + `<circle cx="${c[0]}" cy="${c[1]}" r="5" fill="${C.ink}"/>`;
      const W = d === 90 ? "un coin droit" : d === 180 ? "un demi-tour" : d < 90 ? "aigu" : "obtus";
      s += T(256, 82, `${h} h`, { fs: 26, fw: 700 }) + T(256, 116, W, { fs: 15, fw: 700, c: C.found });
      const e = pt(c, r - 40, a);
      return s + grab("aig", e[0], e[1], 28) + ghost(st, e[0], e[1]);
    },
    hand: (st, A) => ({ aig: {
      move(_, p) { const a = ang([112, 102], [p.x, p.y]); let h = Math.round(((90 - a + 360) % 360) / 30); if (h === 0) h = 12; if (h !== st.h) { st.h = h; st.seen.add(h); A.sound("tick"); } st.used = 1; A.redraw(); },
      drop() { A.done(); },
      tap() { st.used = 1; st.h = st.h % 12 + 1; st.seen.add(st.h); A.sound("tick"); A.redraw(); A.done(); } } }) }
];

/* ---------- Nommer en 3 lettres ---------- */
const NV = [150, 128], NA = 0, NC = 70; // le coin B, le côté de A (vers la droite), le côté de C
const nomFig = (rot, extra = "") => {
  const B = NV, A = pt(B, 130, NA + rot), Cc = pt(B, 120, NC + rot);
  return wedge(B, 104, NA + rot, NC + rot, "#ECC795") + seg(B, A, C.ink, 3) + seg(B, Cc, C.ink, 3) + extra
    + [[A, "A", NA + rot - 90], [B, "B", NA + rot + NC / 2 + 180], [Cc, "C", NC + rot + 90]].map(([p, l, d]) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4" fill="${C.ink}"/>` + T(...pt(p, 17, d), l, { fs: 18, fw: 700 })).join("");
};
const sandwich = (on) => { const x = 270; return on ? `<rect x="${x - 38}" y="40" width="76" height="22" rx="10" fill="#E9C58A" stroke="${C.woodD}" stroke-width="1.5"/>${T(x, 51, "A", { fs: 14, fw: 700 })}<rect x="${x - 34}" y="66" width="68" height="22" rx="6" fill="#F4B6C6" stroke="${C.ask}" stroke-width="1.5"/>${T(x, 77, "B : le coin", { fs: 12, fw: 700, c: C.ask })}<rect x="${x - 38}" y="92" width="76" height="22" rx="10" fill="#E9C58A" stroke="${C.woodD}" stroke-width="1.5"/>${T(x, 103, "C", { fs: 14, fw: 700 })}` : ""; };
export const NOMMER = [
  { hint: "Touche la lettre du coin.", vb: [0, 0, 320, 210], init: () => ({ ok: 0 }), done: st => st.ok,
    fig: st => nomFig(0) + sandwich(st.ok) + (st.ok ? T(270, 22, "ABC", { fs: 22, fw: 700, c: C.found }) : "") + btn("A", "A", 40, 182, 56) + btn("B", "B", 104, 182, 56, st.ok) + btn("C", "C", 168, 182, 56),
    hand: (st, A) => ({ b: { tap(k) { st.used = 1; if (k === "B") { st.ok = 1; A.sound("clac"); A.msg("B est au coin : il va au milieu. L'angle s'appelle ABC."); } else { A.sound("soft"); A.msg(`${k} est au bout d'un côté. Le coin, c'est là où les 2 côtés se rejoignent.`); } A.redraw(); A.done(); } } }) },
  { hint: "Touche A, puis B, puis C.", vb: [0, 0, 320, 180], init: () => ({ path: [] }), done: st => st.path.length === 3,
    fig(st) {
      const B = NV, P = { A: pt(B, 130, NA), B, C: pt(B, 120, NC) };
      let ex = "";
      for (let i = 1; i < st.path.length; i++) ex += seg(P[st.path[i - 1]], P[st.path[i]], C.found, 6);
      let s = nomFig(0, ex) + T(270, 60, st.path.join("") || "…", { fs: 26, fw: 700, c: C.found });
      if (st.path.length === 3) s += T(270, 96, "son nom", { fs: 14, c: "#5f584b" });
      for (const [k, p] of Object.entries(P)) s += `<circle data-tap="p:${k}" cx="${f(p[0])}" cy="${f(p[1])}" r="26" fill="#fff" fill-opacity=".01" tabindex="0" role="button" aria-label="le point ${k}"/>`;
      return s;
    },
    hand: (st, A) => ({ p: { tap(k) {
      st.used = 1; if (st.path.length === 3) st.path = [];
      const n = st.path.length;
      if (n === 1 && k !== "B") { A.sound("soft"); A.msg("Après un côté, on passe par le coin : B."); return; }
      if (n === 0 && k === "B") { A.sound("soft"); A.msg("On commence par le bout d'un côté : A ou C."); return; }
      if (n === 2 && (k === "B" || k === st.path[0])) { A.sound("soft"); A.msg("Finis par le bout de l'autre côté."); return; }
      st.path.push(k); A.sound("tick"); A.msg(st.path.length === 3 ? (st.path[0] === "C" ? "CBA : ça marche aussi. Le coin B est au milieu." : "ABC : le coin B est au milieu.") : ""); A.redraw(); A.done();
    } } }) },
  { hint: "Tourne la pièce.", vb: [0, 0, 320, 190], init: () => ({ r: 0 }), done: st => Math.abs(st.r) > 30,
    fig(st) {
      const g = pt(NV, 130, NA + st.r);
      return nomFig(st.r) + T(52, 146, "ABC", { fs: 26, fw: 700, c: C.found }) + T(52, 176, "toujours", { fs: 14, c: "#5f584b" }) + grab("tour", g[0], g[1], 28) + ghost(st, g[0], g[1]);
    },
    hand: (st, A) => ({ tour: {
      move(_, p) { let a = ang(NV, [p.x, p.y]); if (a > 180) a -= 360; st.r = Math.max(-10, Math.min(60, a)); st.used = 1; A.redraw(); },
      drop() { A.done(); if (Math.abs(st.r) > 30) A.msg("La pièce a tourné. Le coin est toujours B : elle s'appelle toujours ABC."); },
      tap() { st.used = 1; tween(st, "r", st.r > 30 ? 0 : 60, 600, A.redraw, A.fast); A.msg("La pièce a tourné. Le coin est toujours B : elle s'appelle toujours ABC."); A.done(); } } }) }
];

/* ---------- Le rapporteur ---------- */
const RV = [160, 160], RR = 132, RS2 = 120; // la pièce : un côté vers la droite (0), l'autre à 120°
const piece = () => wedge(RV, RR + 22, 0, RS2, "#F1D2A6");
const sides = (c1 = C.ink) => seg(RV, pt(RV, RR + 22, 0), c1, 3) + seg(RV, pt(RV, RR + 22, RS2), C.ink, 3);
const say4 = (t, c = C.ink) => `<rect x="4" y="198" width="206" height="30" rx="8" fill="#FFFCF5" opacity=".94"/>` + T(10, 213, t, { fs: 14, fw: 700, an: "start", c });
const STEPS4 = ["1. La croix sur le coin.", "2. Le 0 sur un côté.", "3. La rangée qui part de ce 0.", "4. Lire : 120°."];
export const RAPPORTEUR = [
  { hint: "Touche « Étape », une fois par étape.", vb: [0, 0, 320, 234], init: () => ({ k: 0, x: 180, y: 148, th: 18 }), done: st => st.k >= 4,
    fig(st) {
      const lit = st.k >= 4 ? 120 : st.k >= 3 ? 0 : -1;
      let s = piece() + place(st.x, st.y, st.th, protSVG({ r: RR, row: st.k >= 3 ? "in" : null, aid: 0, lit, hi: st.k >= 4 ? 120 : null, glowCross: st.k === 1, glowFoi: st.k === 2 }));
      s += sides(st.k >= 2 ? C.found : C.ink) + say4(st.k ? STEPS4[st.k - 1] : "Le rapporteur, posé à côté.");
      return s + btn("next", st.k >= 4 ? "Revoir" : "Étape", 268, 207, 92);
    },
    hand: (st, A) => ({ b: { tap() {
      st.used = 1;
      if (st.k >= 4) { st.k = 0; st.x = 180; st.y = 148; st.th = 18; A.redraw(); return; }
      st.k++; A.sound("tick");
      if (st.k === 1) { tween(st, "x", RV[0], 500, A.redraw, A.fast); tween(st, "y", RV[1], 500, A.redraw, A.fast); }
      else if (st.k === 2) tween(st, "th", 0, 500, A.redraw, A.fast);
      else A.redraw();
      A.done();
    } } }) },
  { hint: "Glisse le rond bleu sur la rangée.", vb: [0, 0, 320, 234], init: () => ({ v: 0 }), done: st => st.v >= 120,
    fig(st) {
      const v = Math.round(st.v / 10) * 10, p = toFig(RV[0], RV[1], 0, numAt(st.v, "in", RR));
      let s = piece() + place(RV[0], RV[1], 0, protSVG({ r: RR, row: "in", aid: 0, lit: v }));
      s += sides(C.found);
      s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="11" fill="none" stroke="${C.found}" stroke-width="3"/>`;
      if (st.v >= 120) s += say4("On lit 120°.", C.found);
      return s + grab("suit", p[0], p[1], 28) + ghost(st, p[0], p[1]);
    },
    hand: (st, A) => ({ suit: {
      move(_, p) { const a = ang(RV, [p.x, p.y]), v = Math.max(0, Math.min(120, a > 270 ? 0 : a)); if (Math.floor(v / 10) !== Math.floor(st.v / 10)) A.sound("tick"); st.v = v; st.used = 1; A.redraw(); },
      drop() { st.v = Math.round(st.v / 10) * 10; A.redraw(); A.done(); },
      tap() { st.used = 1; st.v = Math.min(120, Math.round(st.v / 10) * 10 + 10); A.sound("tick"); A.redraw(); A.done(); } } }) },
  { hint: "120 ou 60 ? Touche un nombre.", vb: [0, 0, 320, 234], init: () => ({ pick: 0 }), done: st => st.pick === 120,
    fig(st) {
      let s = piece() + square(RV, 70);
      s += place(RV[0], RV[1], 0, protSVG({ r: RR, row: null, aid: 2, hi: null }));
      s += sides();
      if (st.pick) s += sector(RV, 52, 0, st.pick, st.pick === 120 ? "#DCE9F6" : "#FCE2C6", st.pick === 120 ? C.found : C.given, { w: 3 });
      s += btn("120", "120", 190, 207, 70, st.pick === 120) + btn("60", "60", 270, 207, 70);
      return s;
    },
    hand: (st, A) => ({ b: { tap(k) { st.used = 1; st.pick = +k; A.sound(k === "120" ? "clac" : "soft"); A.msg(k === "120" ? "120° : plus ouvert que l'équerre, comme la pièce. Ça colle." : "60° serait plus fermé que l'équerre. Mais la pièce est plus ouverte : ce n'est pas 60."); A.redraw(); A.done(); } } }) }
];
