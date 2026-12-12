/* Les pages du carnet d'Odette (quartier.md, section 5) : chaque page a 3 façons de montrer, un dessin qu'on manipule,
   et « Explique autrement » qui passe à la façon suivante. Le texte d'Odette est dans scenes.js (k: "carnet", page 1 à 3).
   Une façon = { vb, init() → état, fig(état), hand(état, api) → gestes, hint, done(état) : le joueur a manipulé }. */
import { SCENES } from "./scenes.js";
import { C, T, hand as handSVG } from "./draw.js";
import { RAMPE, jumps } from "./engine/rampe.js";
import { mountPanel } from "./ui/panel.js";

const f = v => (+v).toFixed(1);
const rad = d => d * Math.PI / 180;
const pt = (c, r, a) => [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))]; // angle en degrés, sens inverse des aiguilles, y vers le haut
const ang = (c, p) => { let a = Math.atan2(c[1] - p[1], p[0] - c[0]) * 180 / Math.PI; return a < 0 ? a + 360 : a; };
/* Un secteur d'angle de a1 à a2 (a2 > a1), rempli, avec son arc. */
export function sector(c, r, a1, a2, fill, stroke, o = {}) {
  if (a2 - a1 >= 359.9) return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${o.w || 2.5}"/>`;
  const p1 = pt(c, r, a1), p2 = pt(c, r, a2), big = a2 - a1 > 180 ? 1 : 0;
  return `<path d="M${f(c[0])} ${f(c[1])}L${f(p1[0])} ${f(p1[1])}A${r} ${r} 0 ${big} 0 ${f(p2[0])} ${f(p2[1])}Z" fill="${fill}" stroke="none"/><path d="M${f(p1[0])} ${f(p1[1])}A${r} ${r} 0 ${big} 0 ${f(p2[0])} ${f(p2[1])}" fill="none" stroke="${stroke}" stroke-width="${o.w || 2.5}"/>`;
}
const seg = (a, b, col = C.ink, w = 3) => `<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const poly = (P, fill, o = {}) => `<polygon points="${P.map(p => f(p[0]) + "," + f(p[1])).join(" ")}" fill="${fill}" stroke="${o.c || C.woodD}" stroke-width="${o.w || 2}" stroke-linejoin="round"${o.dash ? ' stroke-dasharray="5 4"' : ""}/>`;
/* Un bouton dessiné dans le dessin : 44 de haut, la zone à toucher 54 (44 px même quand le dessin rapetisse, à 320 px). */
const btn = (k, label, x, y, w = 92, on = false) => `<g data-tap="b:${k}" class="sbtn" tabindex="0" role="button" aria-label="${label}"><rect x="${f(x - w / 2 - 3)}" y="${f(y - 27)}" width="${w + 6}" height="54" fill="#fff" fill-opacity=".01"/><rect x="${f(x - w / 2)}" y="${f(y - 22)}" width="${w}" height="44" rx="12" fill="${on ? C.found : C.ink}"/>${T(x, y, label, { fs: 15, fw: 700, c: "#fff" })}</g>`;
const grab = (k, x, y, r = 26) => `<circle data-drag="${k}" class="drag" cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#fff" fill-opacity=".01" tabindex="0" role="button" aria-label="à glisser"/>`;
const ghost = (st, x, y) => (st.used ? "" : `<g class="gh-pulse" pointer-events="none">${handSVG(x + 8, y + 6, false)}</g>`);
const woodBar = (x, y, w, h, fill = C.wood) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${h}" rx="3" fill="${fill}" stroke="${C.woodD}" stroke-width="2"/>`;
/* Animer un nombre de l'état (sauf « moins d'effets »). */
function tween(st, key, to, ms, redraw, fast) {
  if (fast()) { st[key] = to; redraw(); return; }
  const from = st[key], t0 = performance.now(), id = (st._tw = (st._tw || 0) + 1);
  const step = n => { if (st._tw !== id) return; const k = Math.min(1, (n - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; st[key] = from + (to - from) * e; redraw(); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- L'angle (prologue) ---------- */
const ANGLE = [
  { hint: "Ouvre et ferme les ciseaux.", vb: [0, 0, 320, 200], init: () => ({ t: 22 }), done: st => st.used,
    fig(st) {
      const V = [110, 132], tip = pt(V, 170, st.t), ring = a => pt(V, 34, a + 180);
      const blade = a => { const p = pt(V, 170, a), l = pt(V, 8, a + 90), r = pt(V, 8, a - 90); return `<path d="M${f(l[0])} ${f(l[1])}L${f(p[0])} ${f(p[1])}L${f(r[0])} ${f(r[1])}Z" fill="#C9CED6" stroke="${C.ink}" stroke-width="2"/><circle cx="${f(ring(a)[0])}" cy="${f(ring(a)[1])}" r="15" fill="none" stroke="${C.found}" stroke-width="6"/>`; };
      return sector(V, 52, 0, st.t, "#DCE9F6", C.found) + blade(0) + blade(st.t) + `<circle cx="${V[0]}" cy="${V[1]}" r="5" fill="${C.ink}"/>` + grab("lame", tip[0], tip[1], 30) + ghost(st, tip[0], tip[1]);
    },
    hand: (st, A) => ({ lame: { move(_, p) { const a = ang([110, 132], [p.x, p.y]); st.t = Math.max(4, Math.min(170, a > 270 ? 4 : a)); st.used = 1; A.redraw(); }, drop() { A.redraw(); A.done(); }, tap() { st.t = st.t < 90 ? 120 : 30; st.used = 1; A.redraw(); A.done(); } } }) },
  { hint: "Touche un bouton : Bolt tourne.", vb: [0, 0, 320, 200], init: () => ({ cur: 0, to: 0 }), done: st => st.used,
    fig(st) {
      const c = [100, 104], end = pt(c, 66, st.cur);
      return `<circle cx="${c[0]}" cy="${c[1]}" r="80" fill="#F3EBDD" stroke="#d8c9ab" stroke-width="2"/>` + (st.cur > 0.5 ? sector(c, 52, 0, Math.min(st.cur, 359.9), "#DCE9F6", C.found) : "") + seg(c, pt(c, 66, 0), "#b9ad97", 3)
        + seg(c, end, C.ink, 5) + `<circle cx="${f(end[0])}" cy="${f(end[1])}" r="8" fill="#9AA3AF" stroke="${C.ink}" stroke-width="2"/><circle cx="${c[0]}" cy="${c[1]}" r="9" fill="#9AA3AF" stroke="${C.ink}" stroke-width="2"/>`
        + btn("peu", "Un peu", 250, 44, 110, st.to === 40) + btn("moitie", "La moitié", 250, 100, 110, st.to === 180) + btn("tour", "Un tour", 250, 156, 110, st.to === 360);
    },
    hand: (st, A) => ({ b: { tap(k) { st.used = 1; st.to = { peu: 40, moitie: 180, tour: 360 }[k]; st.cur = 0; tween(st, "cur", st.to, 900, A.redraw, A.fast); A.done(); } } }) },
  { hint: "Pose le petit coin sur le grand.", vb: [0, 0, 320, 200], init: () => ({ x: 236, y: 168, on: 0 }), done: st => st.on,
    fig(st) {
      const corner = (V, L, col, w) => seg(V, pt(V, L, 0), col, w) + seg(V, pt(V, L, 50), col, w);
      const big = [40, 172], sm = st.on ? big : [st.x, st.y];
      return sector(big, 40, 0, 50, "#F7E9CF", "#C9A97A") + corner(big, 170, C.wood, 14) + corner(big, 170, C.woodD, 2)
        + `<g>${corner(sm, 62, "#ECC795", 14)}${corner(sm, 62, C.woodD, 2)}${sector(sm, 30, 0, 50, "none", C.found, { w: 3 })}</g>`
        + (st.on ? T(200, 40, "Même ouverture", { fs: 17, fw: 700, c: C.ok }) : grab("coin", sm[0] + 24, sm[1] - 18, 40) + ghost(st, sm[0] + 24, sm[1] - 18));
    },
    hand: (st, A) => ({ coin: { move(_, p, dx, dy) { st.x = 236 + dx; st.y = 168 + dy; st.used = 1; A.redraw(); }, drop() { if (Math.hypot(st.x - 40, st.y - 172) < 60) { st.on = 1; A.sound("clac"); } else { st.x = 236; st.y = 168; } A.redraw(); A.done(); }, tap() { st.on = 1; st.used = 1; A.sound("clac"); A.redraw(); A.done(); } } }) }
];

/* ---------- Le degré (rampe) ---------- */
const DEGRE = [
  { hint: "Tourne le bras.", vb: [0, 0, 320, 200], init: () => ({ t: 0 }), done: st => st.used,
    fig(st) {
      const c = [104, 100], r = 84; let ticks = "";
      for (let a = 0; a < 360; a += 2) { const L = a % 30 === 0 ? 10 : a % 10 === 0 ? 6 : 3, p = pt(c, r, a), q = pt(c, r - L, a); ticks += `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`; }
      const t = Math.round(st.t), end = pt(c, r - 4, t);
      return `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="#FFFCF5" stroke="${C.ink}" stroke-width="2"/><path d="${ticks}" stroke="${C.ink}" stroke-width="1"/>`
        + (t > 0 ? sector(c, 40, 0, t, "#DCE9F6", C.found) : "") + seg(c, pt(c, r - 4, 0), C.ink, 3) + seg(c, end, C.found, 4) + `<circle cx="${c[0]}" cy="${c[1]}" r="4" fill="${C.ink}"/>`
        + T(254, 92, `${t}°`, { fs: 34, fw: 700, c: C.found }) + T(254, 128, t === 1 ? "1 petit pas" : `${t} petits pas`, { fs: 14, c: "#5f584b" })
        + grab("bras", end[0], end[1], 28) + ghost(st, end[0], end[1]);
    },
    hand: (st, A) => ({ bras: { move(_, p) { let a = ang([104, 100], [p.x, p.y]); const prev = st.t % 360; let d = a - prev; if (d > 180) d -= 360; if (d < -180) d += 360; st.t = Math.max(0, Math.min(360, st.t + d)); st.used = 1; A.redraw(); }, drop() { st.t = Math.round(st.t); A.redraw(); A.done(); }, tap() { st.used = 1; tween(st, "t", 35, 700, A.redraw, A.fast); A.done(); } } }) },
  { hint: "Touche un nombre.", vb: [0, 0, 320, 200], init: () => ({ cur: 0, to: 0 }), done: st => st.used,
    fig(st) {
      const c = [100, 104], r = 70, t = st.cur, end = pt(c, r, t);
      let s = `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="#FFFCF5" stroke="#d8c9ab" stroke-width="2"/>`;
      if (t > .5) s += sector(c, 50, 0, Math.min(t, 359.9), "#DCE9F6", C.found);
      if (st.to === 90 && Math.abs(t - 90) < .5) s += `<path d="M${c[0] + 14} ${c[1]}v-14h-14" fill="none" stroke="${C.ink}" stroke-width="2"/>`;
      s += seg(c, pt(c, r, 0), C.ink, 3) + seg(c, end, C.found, 4) + `<circle cx="${c[0]}" cy="${c[1]}" r="4" fill="${C.ink}"/>`;
      const W = { 90: "un coin droit", 180: "un demi-tour", 360: "un tour complet" }[st.to];
      if (W && Math.abs(t - st.to) < .5) s += T(100, 190, W, { fs: 15, fw: 700, c: C.found });
      return s + btn("90", "90°", 256, 44, 96, st.to === 90) + btn("180", "180°", 256, 100, 96, st.to === 180) + btn("360", "360°", 256, 156, 96, st.to === 360);
    },
    hand: (st, A) => ({ b: { tap(k) { st.used = 1; st.to = +k; st.cur = 0; tween(st, "cur", st.to, 900, A.redraw, A.fast); A.done(); } } }) },
  { hint: "Pose un gabarit sur la pente.", vb: [0, 0, 320, 200], init: () => ({ g: 0 }), done: st => st.used,
    fig(st) {
      const V = [40, 112], G = [45, 90, 135, 180];
      // le gabarit posé d'abord (dessous) : la pente et son « 35° » restent lisibles par-dessus
      let s = st.g ? `<g opacity=".8">${sector(V, 96, 0, st.g, "#D8B98A", "#8B6A3E", { w: 3 })}</g>` + T(...pt(V, 112, st.g / 2 + 4), `${st.g}°`, { fs: 14, fw: 700, c: "#6B4E2A" }) : "";
      s += seg(V, pt(V, 150, 0), C.ink, 3) + seg(V, pt(V, 150, 35), C.ink, 3) + sector(V, 46, 0, 35, "#FCE2C6", C.given) + T(...pt(V, 66, 17), "35°", { fs: 15, fw: 700, c: C.given });
      G.forEach((g, i) => { const c = [54 + i * 72, 172]; s += `<g data-tap="g:${g}" class="sbtn" tabindex="0" role="button" aria-label="gabarit ${g}°"><rect x="${c[0] - 35}" y="${c[1] - 27}" width="70" height="54" fill="#fff" fill-opacity=".01"/><rect x="${c[0] - 32}" y="${c[1] - 22}" width="64" height="44" rx="10" fill="${st.g === g ? "#F7E9CF" : "#fff"}" stroke="#8B6A3E" stroke-width="2"/>${sector([c[0] - 18, c[1] + 12], 22, 0, g, "#D8B98A", "#8B6A3E", { w: 1.5 })}${T(c[0] + 14, c[1] - 6, g, { fs: 13, fw: 700, c: "#6B4E2A" })}</g>`; });
      return s;
    },
    hand: (st, A) => ({ g: { tap(k) { st.used = 1; st.g = +k; A.redraw(); A.msg(st.g > 35 ? `35° : plus petit que ${st.g}°.` : ""); A.done(); } } }) }
];

/* ---------- Le demi-tour (rampe) ---------- */
const PL = { x0: 28, x1: 292, y0: 92, y1: 128 }, BP = [160, 128];
const DEMI = [
  { hint: "Touche les 2 angles.", vb: [0, 0, 320, 200], init: () => ({ c: 55, a: 0, b: 0 }), done: st => st.a && st.b,
    fig(st) {
      const c = Math.round(st.c), top = [BP[0] + (PL.y1 - PL.y0) / Math.tan(rad(c)), PL.y0];
      let s = woodBar(PL.x0, PL.y0, PL.x1 - PL.x0, PL.y1 - PL.y0) + seg(BP, pt(BP, 70, c), C.ink, 3) + seg([PL.x0 - 6, PL.y1], [PL.x1 + 6, PL.y1], C.ink, 2);
      const hit = (a1, a2) => { const p1 = pt(BP, 72, a1), p2 = pt(BP, 72, a2); return `<path d="M${BP[0]} ${BP[1]}L${f(p1[0])} ${f(p1[1])}A72 72 0 0 0 ${f(p2[0])} ${f(p2[1])}Z" fill="#fff" fill-opacity=".01"/>`; };
      s += `<g data-tap="t:a" tabindex="0" role="button" aria-label="l'angle de droite">${hit(0, c)}${sector(BP, 34, 0, c, st.a ? "#DCE9F6" : "#fff", C.found)}</g>`;
      s += `<g data-tap="t:b" tabindex="0" role="button" aria-label="l'angle de gauche">${hit(c, 180)}${sector(BP, 30, c, 180, st.b ? "#FCE2C6" : "#fff", C.given)}</g>`;
      if (st.a) s += T(...pt(BP, 52, c / 2), `${c}°`, { fs: 15, fw: 700, c: C.found });
      if (st.b) s += T(...pt(BP, 50, (c + 180) / 2), `${180 - c}°`, { fs: 15, fw: 700, c: C.given });
      if (st.a && st.b) s += T(160, 178, `${c}° + ${180 - c}° = 180°`, { fs: 17, fw: 700 });
      const h = pt(BP, 70, c);
      return s + grab("coupe", h[0], h[1], 27) + (st.a || st.b ? "" : `<g class="gh-pulse" pointer-events="none">${handSVG(pt(BP, 22, c / 2)[0] + 6, pt(BP, 22, c / 2)[1] + 4, false)}</g>`) + (top ? "" : "");
    },
    hand: (st, A) => ({ t: { tap(k) { st[k] = 1; st.used = 1; A.sound("pop"); A.redraw(); A.done(); } }, coupe: { move(_, p) { const a = ang(BP, [p.x, p.y]); st.c = Math.max(25, Math.min(155, a > 270 ? 25 : a)); A.redraw(); }, drop() { st.c = Math.round(st.c); A.redraw(); }, tap() { st.c = st.c < 90 ? 125 : 55; A.redraw(); } } }) },
  { hint: "Touche « Faire un 180 ».", vb: [0, 0, 320, 200], init: () => ({ c: 55, cur: 0 }), done: st => st.used,
    fig(st) {
      const c = st.c, t = st.cur, end = pt(BP, 62, t);
      let s = woodBar(PL.x0, PL.y0, PL.x1 - PL.x0, PL.y1 - PL.y0, C.woodL) + seg(BP, pt(BP, 70, c), C.ink, 3) + seg([PL.x0 - 6, PL.y1], [PL.x1 + 6, PL.y1], C.ink, 2);
      if (t > .5) s += sector(BP, 40, 0, Math.min(t, c), "#DCE9F6", C.found);
      if (t > c) s += sector(BP, 36, c, Math.min(t, 180), "#FCE2C6", C.given);
      s += seg(BP, end, C.ink, 4) + `<circle cx="${f(end[0])}" cy="${f(end[1])}" r="6" fill="#9AA3AF" stroke="${C.ink}" stroke-width="2"/>`;
      if (t >= 179.5) s += T(...pt(BP, 58, c / 2), `${c}°`, { fs: 15, fw: 700, c: C.found }) + T(...pt(BP, 56, (c + 180) / 2), `${180 - c}°`, { fs: 15, fw: 700, c: C.given }) + T(160, 178, `${c}° + ${180 - c}° = 180°`, { fs: 17, fw: 700 });
      return s + btn("demi", "Faire un 180", 160, 34, 150, st.used);
    },
    hand: (st, A) => ({ b: { tap() { st.used = 1; st.cur = 0; tween(st, "cur", 180, 1300, A.redraw, A.fast); A.done(); } } }) },
  { hint: "Recolle la chute à la planche.", vb: [0, 0, 320, 200], init: () => ({ dx: 46, dy: 28, on: 0 }), done: st => st.on,
    fig(st) {
      const a = RAMPE.coin, w = 36, x0 = 150, y0 = 80, xb = x0 - w / Math.tan(rad(a));
      const keep = [[30, y0], [x0, y0], [xb, y0 + w], [30, y0 + w]], ch = [[x0, y0], [290, y0], [290, y0 + w], [xb, y0 + w]].map(([x, y]) => [x + (st.on ? 0 : st.dx), y + (st.on ? 0 : st.dy)]);
      let s = poly(keep, C.wood) + poly(ch, C.woodL);
      if (st.on) s += sector([x0, y0], 22, 0, 180 - a, "none", C.given) + sector([x0, y0], 18, 180 - a, 180, "none", C.found) + T(x0 + 34, y0 - 14, "35°", { fs: 14, fw: 700, c: C.given }) + T(x0 - 40, y0 - 14, "145°", { fs: 14, fw: 700, c: C.found }) + seg([20, y0], [300, y0], C.ok, 2) + T(160, 168, "35° + 145° = 180° : la planche est droite", { fs: 14, fw: 700, c: C.ok });
      else s += grab("chute", 230 + st.dx - 46, 98 + st.dy - 28 + 18, 40) + ghost(st, 230 + st.dx - 46, 116 + st.dy - 28);
      return s;
    },
    hand: (st, A) => ({ chute: { move(_, p, dx, dy) { st.dx = 46 + dx; st.dy = 28 + dy; st.used = 1; A.redraw(); }, drop() { if (Math.hypot(st.dx, st.dy) < 34) { st.on = 1; A.sound("clac"); } else { st.dx = 46; st.dy = 28; } A.redraw(); A.done(); }, tap() { st.on = 1; st.used = 1; A.sound("clac"); A.redraw(); A.done(); } } }) }
];

/* ---------- La soustraction : les 3 dessins (le clavier est dans le panneau du calcul, prologue.js) ---------- */
const K = 1.5, BX0 = 25; // 1° = 1,5 de dessin : la planche de 180° fait 270
export const SOUS = [
  { hint: "Pose le morceau de 35° sur la planche.", vb: [0, 0, 320, 200], init: () => ({ ph: 0, x: 60, y: 30 }), done: st => st.ph >= 2,
    fig(st) {
      const L = 35 * K; let s = T(160, 80, "180° : toute la planche", { fs: 14, fw: 700, c: "#5f584b" }) + woodBar(BX0, 92, 180 * K, 32);
      if (st.ph >= 2) s += `<rect x="${BX0 + L}" y="92" width="${180 * K - L}" height="32" rx="3" fill="#FBE3EE" stroke="${C.ask}" stroke-width="2.5"/>` + T(BX0 + L + (180 * K - L) / 2, 108, "?", { fs: 20, fw: 700, c: C.ask }) + T(BX0 + L + (180 * K - L) / 2, 142, "ce qui reste : le coin", { fs: 13, c: C.ask }) + `<rect x="${BX0}" y="92" width="${f(L)}" height="32" rx="3" fill="none" stroke="${C.given}" stroke-width="2" stroke-dasharray="5 4"/>`;
      else s += `<rect class="pose" x="${BX0}" y="92" width="${f(L)}" height="32" rx="3" fill="#F7E9CF" stroke="#C9A97A" stroke-width="1.5"/>`;
      if (st.ph === 1) s += `<g data-drag="morceau" class="drag">${woodBar(BX0, 92, L, 32, "#F5C9A0")}${T(BX0 + L / 2, 108, "35°", { fs: 14, fw: 700, c: "#8a3f0c" })}<rect x="${BX0 - 8}" y="84" width="${L + 16}" height="48" fill="#fff" fill-opacity=".01"/></g>` + (st.used2 ? "" : `<g class="gh-pulse" pointer-events="none">${handSVG(BX0 + L / 2 + 6, 116, false)}</g>`);
      if (st.ph === 0) s += `<g data-drag="morceau" class="drag">${woodBar(st.x, st.y, L, 32, "#F5C9A0")}${T(st.x + L / 2, st.y + 16, "35°", { fs: 14, fw: 700, c: "#8a3f0c" })}<rect x="${st.x - 10}" y="${st.y - 10}" width="${L + 20}" height="52" fill="#fff" fill-opacity=".01"/></g>` + ghost(st, st.x + L / 2, st.y + 16);
      if (st.ph >= 2) s += T(160, 178, "180° − 35° = ?", { fs: 18, fw: 700 });
      return s;
    },
    hand: (st, A) => ({ morceau: {
      move(_, p, dx, dy) { if (st.ph === 0) { st.x = 60 + dx; st.y = 30 + dy; st.used = 1; A.redraw(); } },
      drop(_, p, dx, dy) { if (st.ph === 0) { if (Math.hypot(st.x - BX0, st.y - 92) < 50) { st.ph = 1; A.sound("wood"); A.hint("Enlève le morceau de 35°."); } else { st.x = 60; st.y = 30; } A.redraw(); } else if (st.ph === 1 && Math.hypot(dx, dy) > 20) H1(st, A); },
      tap() { if (st.ph === 0) { st.ph = 1; st.used = 1; A.sound("wood"); A.hint("Enlève le morceau de 35°."); A.redraw(); } else if (st.ph === 1) H1(st, A); } } }) },
  { hint: "Touche « Saute ».", vb: [0, 0, 320, 200], init: () => ({ n: 0 }), done: st => st.n >= 3,
    fig(st) {
      const J = jumps(RAMPE.pente, RAMPE.tout), X = v => 40 + (v - 35) * (256 / 145);
      let s = seg([16, 140], [304, 140], C.ink, 2.5);
      for (const v of [35, 40, 100, 180]) s += seg([X(v), 132], [X(v), 148], C.ink, 2) + T(X(v) + (v === 35 ? -4 : v === 40 ? 4 : 0), 162, v, { fs: 14, fw: 700, c: v === 35 ? C.given : C.ink, an: v === 35 ? "end" : v === 40 ? "start" : "middle" });
      J.slice(0, st.n).forEach(([a, b, d]) => { const m = (X(a) + X(b)) / 2, hgt = Math.min(60, 18 + (X(b) - X(a)) * .35); s += `<path d="M${f(X(a))} 132Q${f(m)} ${f(132 - 2 * hgt)} ${f(X(b))} 132" fill="none" stroke="${C.found}" stroke-width="2.5"/>` + T(m, 124 - hgt, `+${d}`, { fs: 15, fw: 700, c: C.found }); });
      if (st.n >= 3) s += T(160, 186, "5 + 60 + 80 = ?", { fs: 17, fw: 700 });
      return s + (st.n < 3 ? btn("saut", "Saute", 160, 30, 110) : "");
    },
    hand: (st, A) => ({ b: { tap() { if (st.n < 3) { st.n++; st.used = 1; A.sound("tick"); A.redraw(); A.done(); } } } }) },
  { hint: "Écris un nombre : on recolle.", vb: [0, 0, 320, 200], init: () => ({}), done: () => true,
    fig(st, A) {
      const v = A && A.value ? A.value() : 0, L = 35 * K, W = Math.min(v, 220) * K, end = BX0 + L + W, full = BX0 + 180 * K;
      let s = `<rect x="${BX0}" y="54" width="${180 * K}" height="32" rx="3" fill="#F7E9CF" stroke="#C9A97A" stroke-width="1.5"/>` + T(160, 40, "toute la planche : 180°", { fs: 13, c: "#5f584b" });
      s += woodBar(BX0, 104, L, 32, "#F5C9A0") + T(BX0 + L / 2, 120, "35°", { fs: 13, fw: 700, c: "#8a3f0c" });
      if (v > 0) s += woodBar(BX0 + L, 104, W, 32, "#C9DAF0") + T(BX0 + L + Math.max(W, 30) / 2, 120, `${v}°`, { fs: 13, fw: 700, c: C.found });
      if (v > 0 && end > full + .5) s += `<rect x="${full}" y="100" width="${f(end - full)}" height="40" fill="#FCE2C6" stroke="${C.given}" stroke-width="2" stroke-dasharray="5 4"/>`;
      const sum = 35 + v;
      s += T(160, 172, v ? (sum === 180 ? `35 + ${v} = 180 : toute la planche` : sum < 180 ? `35 + ${v} = ${sum} : ça bâille` : `35 + ${v} = ${sum} : ça dépasse`) : "35 + ? = 180", { fs: 16, fw: 700, c: sum === 180 ? C.ok : C.ink });
      return s;
    },
    hand: () => ({}) }
];
function H1(st, A) { st.ph = 2; st.used2 = 1; A.sound("whoosh"); A.hint(""); A.redraw(); A.done(); }

export const PAGES = {
  angle: { title: "L'angle", scene: "ca.angle", ways: ANGLE, skill: "angle" },
  degre: { title: "Le degré", scene: "ca.degre", ways: DEGRE, skill: "degre" },
  demitour: { title: "Le demi-tour", scene: "ra.carnet", ways: DEMI, skill: "plat" },
  soustraction: { title: "La soustraction", scene: "ca.soustraction", ways: SOUS, skill: "soustraction" }
};
/* Le texte d'Odette d'une façon (page n de la scène). */
export function pageText(id, n) {
  const sc = SCENES.find(s => s.id === PAGES[id].scene);
  return sc.beats.filter(b => b.k === "carnet" && (b.page || 1) === n).map(b => b.t);
}

/* Ouvrir une page dans un élément : rend { panel, way(), stop() } ; on("compris") quand le joueur a fini. */
export function openPage(el, id, o = {}) {
  const pg = PAGES[id]; let w = o.way || 0, st = pg.ways[w].init(), used = false;
  const A = {
    redraw: () => P.draw(), sound: k => o.sound && o.sound(k), fast: () => (o.fast ? o.fast() : false),
    msg: t => P.msg(t), hint: t => P.hint(t),
    done() { if (!used && pg.ways[w].done(st)) { used = true; P.btn("ok", { hidden: false }); o.onUsed && o.onUsed(w); } }
  };
  const spec = () => ({
    title: o.review ? pg.title : "Le carnet d'Odette", sub: o.review ? (w ? `façon ${w + 1}` : "") : pg.title + (w ? ` · façon ${w + 1}` : ""), vb: pg.ways[w].vb, text: pageText(id, w + 1), hint: pg.ways[w].hint,
    fig: () => pg.ways[w].fig(st, A), hand: pg.ways[w].hand(st, A),
    buttons: [{ id: "autre", t: "Explique autrement" }, { id: "ok", t: o.okLabel || "J'ai compris", main: true, hidden: !(used || o.review) }],
    on(b) { if (b === "autre") { w = (w + 1) % pg.ways.length; st = pg.ways[w].init(); P.set(spec()); P.msg(""); el.scrollTop = 0; o.onWay && o.onWay(w); } else if (b === "ok") o.onOk && o.onOk(w); }
  });
  const P = mountPanel(el, spec(), { onAny: o.onAny });
  return { panel: P, way: () => w, state: () => st };
}
