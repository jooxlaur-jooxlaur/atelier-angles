/* Proto du Tableau : une feuille infinie (moteur JSXGraph), des outils simples, des mesures toujours lisibles.
   Ce que JSXGraph fait pour nous : points, traits, croisements, glisser au doigt, zoom 2 doigts, déplacer la feuille.
   Ce que nous faisons : les outils (barre du bas), les noms et les mesures (calque à nous, en pixels de l'écran). */
import JXG from "jsxgraph";
import { atoms, rays, place, dist, pol, dirOf, inArc, n360, drawnSeg, boxOver, boxHitsSeg, arcHitsBox, clipSeg, R_ARC, RAD, setTxt, measBox } from "./geom.js";
import { FIGS } from "./figures.js";
import { phPick, phCanvas, phCorners, phWarp, phBlob, phPut, phGet, phKey, phClean } from "./photo.js";
import { detectSegs, segsToFig } from "./detect.js";
import { bookFig, readFig } from "./book.js";
import { readGlyph, templates } from "./letters.js";

const $ = s => document.querySelector(s);
const box = $("#board");
JXG.Options.text.display = "internal";

const board = JXG.JSXGraph.initBoard("board", {
  boundingbox: [-1, 8, 11, -1], keepAspectRatio: true, axis: false, showCopyright: false, showNavigation: false,
  pan: { enabled: true, needShift: false, needTwoFingers: false },
  zoom: { enabled: true, wheel: true, needShift: false, pinch: true, pinchHorizontal: false, pinchVertical: false, min: 0.05, max: 40, factorX: 1.15, factorY: 1.15 },
  /* pas de clavier JSXGraph : aucun trait « sélectionnable », donc pas de rectangle bleu de l'iPhone quand on le touche (retour du 8 décembre) */
  keyboard: { enabled: false },
  resize: { enabled: true, throttle: 60 }, precision: { touch: 24, mouse: 6, pen: 6, hasPoint: 6 }, showInfobox: false,
});
const grid = board.create("grid", [], { majorStep: 1, minorElements: 0, strokeColor: "#c9d8ef", strokeOpacity: 1, strokeWidth: 1, highlight: false });
/* fond sans quadrillage (demande du 10 décembre : « un fond vierge » pour le tableau blanc) : un réglage de l'appareil, gardé (proto-fond) */
let plain = false; try { plain = localStorage.getItem("proto-fond") === "vierge"; } catch (e) { /* stockage fermé */ }
const gridUI = () => { grid.setAttribute({ visible: !plain }); document.documentElement.classList.toggle("plain", plain); const b = document.querySelector("#m-fond"); if (b) b.textContent = plain ? "▦ Fond quadrillé" : "▢ Fond sans quadrillage"; };
gridUI();

/* ---------- le modèle (ce qu'on enregistre, ce qu'on annule) ---------- */
/* P : {n, t:"f", x, y} libre · {n, t:"o", l, x, y} sur un trait · {n, t:"x", a, b} au croisement ;
   L : {id, k:"seg"|"line"|"ray", p, q} · {id, k:"perp"|"par", of (la droite de départ), p (le point par où elle passe)} :
   la perpendiculaire et la parallèle restent vraies quand on bouge la figure (c'est le moteur qui les tient).
   Un trait tracé tout près d'un point déjà là passe exactement par lui, et pour toujours (3 droites par un même point, comme au collège) :
   L.via = ce point, L.pin = le bout libre du trait, qui glisse alors sur la droite (autre bout, via) ; ou bien le point libre est posé sur le trait. */
/* ph : la photo de l'exercice en fond {k (clé du rangement), x, y (coin bas gauche), w, h (en unités de la feuille), o (1 ou pâle)} ;
   nx : la dernière lettre choisie par l'adulte (le point suivant prend la lettre d'après : E, F, G… comme dans le livre) */
/* lk : les mesures du livre tenues par la figure (E3, retour du 8 décembre : « j'ai bougé, les 35° et 32° restaient alors que ce n'était plus le cas »).
   {id, key (l'angle), v (sommet), a (un point du côté qui ne bouge pas), b (le bout du côté qui tourne), deg (signé), was (ce qu'était b)} :
   b glisse sur une demi-droite cachée qui part de v à deg degrés du côté (v, a) ; posé sur un trait, il est au croisement de ce trait et d'elle. */
let F = { P: [], L: [], mk: {}, all: true };
const H = [], RE = [];
const snap = () => JSON.stringify(F);
const push = () => { H.push(snap()); if (H.length > 80) H.shift(); RE.length = 0; ui(); };
/* la figure est gardée sur cet appareil (rien n'est envoyé) : un rechargement de la page ne la perd pas */
/* booted : au démarrage, on n'écrit rien (si la lecture a raté, une feuille vide écraserait la figure gardée : le navigateur écrit le stockage en différé,
   une page rechargée juste après un geste peut encore lire l'ancienne valeur) ; on écrit dès que la personne change quelque chose */
let booted = false;
/* tour : une visite guidée en cours (T8) ; la figure de l'adulte est mise de côté, rien n'est écrit dans le stockage pendant l'essai */
let tour = null;
const KEY = "proto-tableau-v1", save = () => { if (!booted || tour) return; try { localStorage.setItem(KEY, snap()); } catch (e) { /* stockage plein ou interdit : tant pis */ } };

/* ---------- du modèle à JSXGraph ---------- */
let E = {}, made = [];
/* sur une photo, le décalque est en bleu (comme un calque au stylo bleu) : on voit ce qui est déjà repassé */
const INK = "#1E2230", PH_INK = "#1d4fd8";
/* ---------- un angle garde sa mesure, sa couleur et son nom quand on pose un point sur un de ses côtés ----------
   (la clé d'un angle = son sommet + le point le plus proche sur chaque côté : un point posé plus près change la clé) */
const ANG = () => [...new Set([...Object.keys(F.mk || {}), ...Object.keys(F.val || {}), ...Object.keys(F.an || {})])];
const udir = (v, n) => Math.atan2(E[n].Y() - E[v].Y(), E[n].X() - E[v].X()) / RAD;
function keyDirs() { const o = {}; for (const k of ANG()) { const [v, a, b] = k.split("|"); if ([v, a, b].every(n => okPt(E[n]))) o[k] = { v, d: [udir(v, a), udir(v, b)] }; } return o; }
function remapKeys(kd) {
  let ch = false;
  for (const [k, { v, d }] of Object.entries(kd)) {
    if (!okPt(E[v])) continue;
    /* sur chaque côté (même direction, à 0,5° près), le point le plus proche du sommet */
    const near = dd => { let best = null, bd = Infinity; for (const P of F.P) { const n = P.n; if (n === v || !okPt(E[n])) continue; const e = Math.abs(((udir(v, n) - dd) % 360 + 540) % 360 - 180), r = Math.hypot(E[n].X() - E[v].X(), E[n].Y() - E[v].Y());
      if (e < 0.5 && r > 1e-6 && r < bd) { bd = r; best = n; } } return best; };
    const a = near(d[0]), b = near(d[1]); if (!a || !b || a === b) continue;
    const nk = v + "|" + [a, b].sort().join("|"); if (nk === k) continue;
    for (const o of [F.mk, F.val, F.an, F.ans, F.chk]) if (o && o[k] !== undefined && o[nk] === undefined) { o[nk] = o[k]; delete o[k]; ch = true; }
    for (const K of F.lk || []) if (K.key === k) K.key = nk;
  }
  return ch;
}
function build() {
  const kd = E && Object.keys(E).length ? keyDirs() : {};
  board.suspendUpdate();
  for (const o of made.slice().reverse()) board.removeObject(o);
  made = []; E = {};
  phShow();
  const ink = F.ph && !F.ph.hid ? PH_INK : INK;
  const todo = [...(F.lk || []).map(k => ({ t: "k", o: k })), ...F.P.map(p => ({ t: "p", o: p })), ...F.L.map(l => ({ t: "l", o: l }))];
  /* un objet qui attend un autre pas encore construit repasse en fin de file ; on s'arrête seulement si un tour entier n'avance plus
     (avant : 200 objets au plus, une grande figure était coupée) */
  let stall = 0;
  while (todo.length && stall <= todo.length) {
    const it = todo.shift(), o = it.o; let el = null; stall++;
    if (it.t === "k" && (o.t === "par" || o.t === "dir")) {
      /* une parallèle du livre : une droite cachée par le bout qui reste, parallèle à la droite de référence ; l'autre bout glisse dessus */
      if (!E[o.ref] || !E[o.p]) { todo.push(it); continue; }
      const Rf = E[o.ref], th = () => Math.atan2(Rf.point2.Y() - Rf.point1.Y(), Rf.point2.X() - Rf.point1.X()) + (o.deg || 0) * RAD, P0 = E[o.p];
      const hp = board.create("point", [() => P0.X() + Math.cos(th()), () => P0.Y() + Math.sin(th())], { visible: false, fixed: true, withLabel: false, highlight: false }); made.push(hp);
      el = board.create("line", [P0, hp], { visible: false, fixed: true, highlight: false });
    } else if (it.t === "k") {
      const V = E[o.v], A = E[o.a]; if (!V || !A) { todo.push(it); continue; }
      const th = () => Math.atan2(A.Y() - V.Y(), A.X() - V.X()) + o.deg * RAD;
      const hp = board.create("point", [() => V.X() + Math.cos(th()), () => V.Y() + Math.sin(th())], { visible: false, fixed: true, withLabel: false, highlight: false }); made.push(hp);
      el = board.create("line", [V, hp], { visible: false, fixed: true, highlight: false, straightFirst: false, straightLast: true });
    } else if (it.t === "l") {
      const st = { strokeColor: ink, strokeWidth: 2.4, highlight: false, fixed: true, straightFirst: o.k === "line", straightLast: o.k !== "seg" };
      if (o.k === "perp" || o.k === "par") {
        if (!E[o.of] || !E[o.p]) { todo.push(it); continue; }
        el = board.create(o.k === "perp" ? "perpendicular" : "parallel", [E[o.of], E[o.p]], { ...st, straightFirst: true, straightLast: true });
      } else {
        if (!E[o.p] || !E[o.q]) { todo.push(it); continue; }
        el = board.create(o.k === "seg" ? "segment" : "line", [E[o.p], E[o.q]], st);
      }
    } else {
      const pst = { name: "", withLabel: false, face: "x", size: 5, strokeColor: ink, fillColor: ink, strokeWidth: 2.6, highlight: false, showInfobox: false, ...(isHid(o.n) ? { strokeOpacity: 0, fillOpacity: 0 } : {}) };
      const pin = (o.t === "f" || o.t === "o") && F.L.find(L => L.via && L.pin === o.n);
      if (pin) { const ot = pin.p === o.n ? pin.q : pin.p; if (!E[ot] || !E[pin.via] || (o.t === "o" && !E[o.l])) { todo.push(it); continue; }
        /* le bout tenu : sur la droite (autre bout, via) ; s'il était déjà sur un trait, au croisement de ce trait et de cette droite */
        const hl = board.create("line", [E[ot], E[pin.via]], { visible: false, fixed: true, highlight: false }); made.push(hl);
        el = o.t === "o" ? board.create("intersection", [E[o.l], hl, 0], pst) : board.create("glider", [o.x, o.y, hl], pst); }
      else if (o.t === "f") el = board.create("point", [o.x, o.y], pst);
      else if (o.t === "o") { if (!E[o.l]) { todo.push(it); continue; } el = board.create("glider", [o.x, o.y, E[o.l]], pst); }
      else if (o.t === "x") { if (!E[o.a] || !E[o.b]) { todo.push(it); continue; } el = board.create("intersection", [E[o.a], E[o.b], 0], { ...pst, alwaysIntersect: isFoot(o) }); }
      if (el) el.on("drag", () => { dragging = true; });
    }
    if (el) { E[o.n || o.id] = el; made.push(el); stall = 0; }
  }
  board.unsuspendUpdate(); setFixed(); draw(); if (remapKeys(kd)) draw(); save(); startUI();
}
const okPt = el => el && isFinite(el.X()) && isFinite(el.Y());
/* le pied d'une perpendiculaire : il existe toujours, même au-delà du bout du segment (on prolonge alors le segment en pointillés, comme sur la feuille) */
function isFoot(P) { if (P.t !== "x") return false; const La = F.L.find(l => l.id === P.a), Lb = F.L.find(l => l.id === P.b);
  return !!((La && La.k === "perp" && La.of === P.b) || (Lb && Lb.k === "perp" && Lb.of === P.a)); }
/* ---------- 📷 la photo de l'exercice, en fond ---------- */
/* PHU[clé] = l'adresse de la photo dans la page (undefined : pas encore cherchée ; null : pas sur cet appareil) */
const PHU = {}; let phMiss = "", phFit = true; /* phFit : au chargement de la page, la vue se cale sur la photo dès qu'elle est là */
function phShow() {
  const ph = F.ph; if (!ph || ph.hid) return;
  const u = PHU[ph.k];
  if (u === undefined) { PHU[ph.k] = false; phGet(ph.k).then(b => { PHU[ph.k] = b ? URL.createObjectURL(b) : null; }, () => { PHU[ph.k] = null; }).then(() => { if (F.ph && F.ph.k === ph.k) { build(); if (phFit) fitAll(false); } phFit = false; }); return; }
  if (u === null) { if (phMiss !== ph.k) { phMiss = ph.k; say("La photo n'est pas sur cet appareil.\nLa figure est là."); } return; }
  if (!u) return;
  /* fixe, sous la figure (au-dessus du quadrillage), et elle ne prend jamais le doigt : toucher la photo = toucher la feuille */
  const im = board.create("image", [u, [ph.x, ph.y], [ph.w, ph.h]], { fixed: true, highlight: false, layer: 2, fillOpacity: ph.o, highlightFillOpacity: ph.o, cssClass: "ph-img", highlightCssClass: "ph-img" });
  im.hasPoint = () => false; made.push(im);
}
async function photoNew(cam) {
  $("#menu-list").hidden = true;
  const b = await phPick(cam); if (!b) { say("Pas de photo. ⋯ → 📷 pour réessayer."); return; }
  let cv; try { cv = await phCanvas(b); } catch (e) { say("Cette photo ne s'ouvre pas. Essaie une autre photo."); return; }
  const q = await phCorners(cv); if (!q) { say("Pas de photo. ⋯ → 📷 pour réessayer."); return; }
  const out = (q !== "all" && phWarp(cv, q)) || cv, blob = await phBlob(out), k = phKey();
  PHU[k] = URL.createObjectURL(blob); let kept = true; try { await phPut(k, blob); } catch (e) { kept = false; }
  /* la photo prend la place libre de l'écran, telle qu'on la voit (rien ne saute) */
  const fa = freeArea(), m = 24, a = usr(m, fa.top + m), c = usr(fa.W - m, fa.bot - m), aw = c.x - a.x, ah = a.y - c.y, r = out.height / out.width;
  const w = Math.min(aw, ah / r), h = w * r;
  /* #16 (retour du 10 décembre : « je n'arrive pas à enlever tes traits bleus », « la figure n'a pas été reproduite ») : une nouvelle photo = un nouvel exercice.
     L'ancienne figure n'est pas mélangée à la nouvelle : elle est rangée (Annuler la remet). */
  const had = F.P.length > 0 || F.L.length > 0;
  push(); if (had) { F = VIDE(); focus = null; focusL = null; sel = null; } delete F.phOff; F.ph = { k, x: +(a.x + (aw - w) / 2).toFixed(3), y: +(c.y + (ah - h) / 2).toFixed(3), w: +w.toFixed(3), h: +h.toFixed(3), o: 1 };
  build(); const n = await detectOn(out, kept ? "" : "\n(Photo gardée pour cette séance seulement.)");
  if (had && !n) say("Nouvel exercice : je n'ai pas trouvé de trait net.\nDécalque : touche 2 points sur la photo.", { label: "Ancienne figure", fn: doUndo });
}
/* 📷 → « Effacer les traits » : la photo seule, pour recommencer le décalque (Annuler les remet) */
function phClear() { if (!F.L.length && !F.P.length) return; push(); const ph = F.ph, off = F.phOff; F = VIDE(); if (ph) F.ph = ph; if (off) F.phOff = off;
  focus = null; focusL = null; sel = null; $("#ph-list").hidden = true; build(); setTool("seg"); ui();
  say("Traits effacés : la photo seule.\nDécalque : touche 2 points sur la photo.", { label: "Les remettre", fn: doUndo }); }
/* E2 bis : l'appli repère elle-même les traits de la photo (sur l'appareil, sans internet) et les repasse en bleu.
   Retour du 8 décembre : « je pensais que l'outil détectait les tracés », « je n'ai pas réussi à mettre les traits exactement dessus ». */
const tick = () => new Promise(r => setTimeout(r, 30));
async function detectOn(cv, more = "") {
  say("Je cherche les traits de la figure…"); await tick();
  let fig = { pts: [], lines: [] };
  /* les traits, puis les points du livre : croisements, coins, croix × posées sur un trait, chacun avec la lettre imprimée à côté (book.js) */
  try { fig = readFig(cv, detectSegs, segsToFig); } catch (e) { /* rien trouvé : on décalque à la main */ }
  if (!fig.lines.length || !F.ph) { setTool("seg"); say("Je n'ai pas trouvé de trait net.\nDécalque : touche 2 points sur la photo." + more); return 0; }
  push(); const { n, nm } = fromPhoto(fig, cv.width, cv.height); build();
  /* les angles droits codés sur la photo (petit carré) : des angles droits connus de la figure */
  let nr = 0;
  for (const r of fig.right || []) { const v = nm[r.p], bis = Math.atan2(r.d1.y + r.d2.y, r.d1.x + r.d2.x) / RAD;
    const a = last.at.find(a => a.v === v && Math.abs(a.span - 90) < 15 && inArc(n360(bis), a.a, a.span)); if (a) { F.val = F.val || {}; F.val[a.key] = 90; nr++; } }
  /* et la figure les garde (comme une mesure tapée) */
  if (nr) holdAll();
  /* la photo écrit déjà les mesures du livre : les mesures de l'appli par-dessus feraient 2 nombres par angle (regard dys) ;
     seulement les angles coloriés ou tapés (« 45° » les montre toutes) */
  F.all = false;
  setTool("name");
  /* ↶ enlève ce que l'appli a repassé (la photo reste) ; il manque un trait : on l'ajoute (retour du 8 décembre : « Pas ça ? » effaçait tout) */
  /* 2 lignes (étape 4 du 9 décembre : 8 lignes à 414 px avant) : ce qui est fait, puis la seule chose à faire ; les boutons dessous */
  const un = F.P.filter(p => isUnk(p.n)).length;
  say(`${n} trait${n > 1 ? "s" : ""} repassé${n > 1 ? "s" : ""}${more ? " (photo pas gardée)" : `${nr ? `, ${nr > 1 ? nr + " angles droits" : "l'angle droit"}` : ""}${F.P.some(q => !isUnk(q.n) && !isHid(q.n)) ? ", lettres lues" : ""}`}.\n`
    + (un ? (un > 1 ? "Touche les points entourés : leur lettre." : "Touche le point entouré : sa lettre.") : F.P.some(q => !isHid(q.n)) ? "Une lettre fausse ? Touche son point." : "Touche un trait pour le bouger."),
    [{ label: "Annuler", id: "undo", fn: doUndo }, { label: "+ Un trait qui manque", id: "miss", fn: addMissing }]);
  return n;
}
function addMissing() { setTool("seg"); say("Le trait qui manque : touche ses 2 bouts.\nSur un point bleu, il s'y accroche."); }
/* les traits repérés (en pixels de l'image) deviennent des points et des traits de la figure, avec ce qui les tient ensemble :
   un point au milieu d'un trait est posé dessus, un point sur 2 traits est leur croisement, un 3e trait par un croisement passe par lui (via) */
function fromPhoto(fig, iw, ih) {
  const ph = F.ph, toB = q => ({ x: +(ph.x + q.x / iw * ph.w).toFixed(3), y: +(ph.y + ph.h - q.y / ih * ph.h).toFixed(3) });
  /* chaque point prend la lettre lue sur la photo (étape 2 du 9 décembre) ; pas lue, ou déjà prise : pas de lettre (« ?1 »), entouré, à toucher.
     Jamais une lettre inventée : elle se mélangerait avec celles du livre (retour du 9 décembre : le « D » de l'appli était sur le P du livre) */
  const used = new Set(F.P.map(p => p.n)), nm = [];
  fig.pts.forEach((q, i) => { let n = q.name && !used.has(q.name) ? q.name : null; if (!n) n = q.kind === "hid" ? unkName(used, "~") : unkName(used); used.add(n); nm[i] = n;
    /* lb : où est la lettre du livre par rapport au point (la nôtre s'écrit juste dessus : une seule lettre à lire, pas deux) */
    const P = { n, t: "f", ...toB(q) }; if (q.lx !== undefined && !isUnk(n)) { const c = toB({ x: q.lx, y: q.ly }); P.lb = [+(c.x - P.x).toFixed(3), +(c.y - P.y).toFixed(3)]; } F.P.push(P); });
  const len = l => Math.hypot(fig.pts[l.on[0]].x - fig.pts[l.on[l.on.length - 1]].x, fig.pts[l.on[0]].y - fig.pts[l.on[l.on.length - 1]].y);
  let n = 0;
  for (const l of fig.lines.slice().sort((a, b) => len(b) - len(a))) {
    const p = nm[l.on[0]], q = nm[l.on[l.on.length - 1]];
    if (F.L.some(L => [L.p, L.q].sort().join() === [p, q].sort().join())) continue;
    /* une droite du livre (ses bouts n'ont pas de point) reste une droite ; une demi-droite part de son point (l.on[0]) */
    const L = { id: newLid(), k: l.k || "seg", p, q }; F.L.push(L); n++;
    for (const i of l.on.slice(1, -1)) {
      const c = nm[i], C = F.P.find(o => o.n === c), dc = deps(c); if (dc.has(L.p) || dc.has(L.q)) continue;
      if (C.t === "f" && !isPinned(c)) { Object.assign(C, { t: "o", l: L.id }); continue; }
      if (C.t === "o" && C.l !== L.id) { const m = C.l; delete C.l; delete C.x; delete C.y; Object.assign(C, { t: "x", a: m, b: L.id }); continue; }
      if (L.via) continue;
      for (const [e, o] of [[L.q, L.p], [L.p, L.q]]) { const Pe = F.P.find(r => r.n === e); if ((Pe.t !== "f" && Pe.t !== "o") || isPinned(e)) continue;
        const de = deps(e); if (de.has(c) || de.has(o)) continue; L.via = c; L.pin = e; break; }
    }
  }
  return { n, nm, lines: fig.lines.length, kinds: fig.lines.map(l => l.k || "seg") };
}
/* un point sans lettre : « ?1 », « ?2 »… (jamais affiché : un rond en pointillés dit « touche-moi pour me donner ma lettre ») */
const unkName = (used, c = "?") => { let i = 1; while (used.has(c + i)) i++; return c + i; };
const isUnk = n => typeof n === "string" && n[0] === "?";
/* une poignée « ~1 » : le bout d'une droite du livre qui n'a qu'un point (3 droites par J) ; invisible, sans lettre ; elle sert à tourner la droite */
const isHid = n => typeof n === "string" && n[0] === "~";
/* une poignée touchée pour tracer un trait devient un vrai point (sans lettre, entouré : à nommer) */
const showHid = n => { if (!isHid(n)) return n; const u = unkName(new Set(F.P.map(q => q.n))); rename(n, u); return u; };
/* comment la consigne appelle un point : sa lettre, sinon « le point entouré » ou « le rond » (jamais « ?1 ») */
const ptNm = n => (isUnk(n) ? "le point entouré" : isHid(n) ? "le rond" : n);
const lnNm = L => { const a = [L.p, L.q].filter(n => !isUnk(n) && !isHid(n)); return a.length === 2 ? null : a.length ? `la droite par ${a[0]}` : "cette droite"; };
/* la carte du départ, sur une feuille vide : la photo d'abord (on part toujours de l'exercice du livre) */
let startOff = false;
/* la carte de départ est la seule consigne à l'écran : celle du bas (« Touche un point… ») attend qu'il y ait quelque chose à toucher (T1) */
function startUI() { const c = $("#start"); if (c) { c.hidden = startOff || F.P.length > 0 || !!F.ph; document.documentElement.classList.toggle("start-on", !c.hidden); const sm = $("#sum"); if (sm && sm.classList.contains("tp")) sm.hidden = !c.hidden; } }
/* 📷 en haut, seulement s'il y a une photo (retour du 8 décembre : « je ne savais pas comment enlever l'image en arrière-plan ») */
/* une photo enlevée reste de côté (F.phOff : la même photo, à la même place) : 📷 → « Remettre la photo »
   (retour du 8 décembre : « je voulais la remettre au même endroit, j'avais oublié un trait ; je ne pouvais plus ») */
function menuUI() { const ph = !!F.ph, off = !ph && !!F.phOff; $("#phb").hidden = !ph && !off; $("#m-ph").hidden = !ph && !off; document.documentElement.classList.toggle("has-ph", ph || off); if (!ph && !off) $("#ph-list").hidden = true;
  $("#phb").setAttribute("aria-expanded", String(!$("#ph-list").hidden));
  for (const id of ["#ph-hide", "#m-pale", "#ph-det", "#m-unph"]) $(id).hidden = !ph; $("#ph-back").hidden = !off; $("#ph-clr").hidden = !ph || !F.L.length;
  if (!ph) return; $("#ph-hide").textContent = F.ph.hid ? "👁️ Montrer la photo" : "🙈 Cacher la photo";
  $("#m-pale").hidden = !!F.ph.hid; $("#m-pale").textContent = F.ph.o < 1 ? "◐ Photo plus nette" : "◐ Photo plus pâle"; }

/* après un glissé : les nouvelles places vont dans le modèle */
function readBack() { for (const p of F.P) { const e = E[p.n]; if ((p.t === "f" || p.t === "o") && okPt(e)) { p.x = +e.X().toFixed(3); p.y = +e.Y().toFixed(3); } } }

/* ---------- ce que l'écran montre (en pixels) ---------- */
const scr = (x, y) => ({ x: board.origin.scrCoords[1] + x * board.unitX, y: board.origin.scrCoords[2] - y * board.unitY });
const usr = (sx, sy) => ({ x: (sx - board.origin.scrCoords[1]) / board.unitX, y: (board.origin.scrCoords[2] - sy) / board.unitY });
function scene() {
  const pts = F.P.filter(p => okPt(E[p.n])).map(p => ({ n: p.n, ...scr(E[p.n].X(), E[p.n].Y()), ...(p.lb ? { lb: { x: p.lb[0] * board.unitX, y: -p.lb[1] * board.unitY } } : {}) }));
  /* perpendiculaire, parallèle : un 2e point sur la droite, pris dans sa direction (stdform = [c, a, b] : c + a x + b y = 0) */
  const q2 = L => { if (L.q) return okPt(E[L.q]) ? scr(E[L.q].X(), E[L.q].Y()) : null; const el = E[L.id]; if (!el || !el.stdform) return null;
    const a = el.stdform[1], b = el.stdform[2], n = Math.hypot(a, b); if (!(n > 1e-12)) return null; return scr(E[L.p].X() - b / n, E[L.p].Y() + a / n); };
  const lines = F.L.filter(L => okPt(E[L.p]) && q2(L)).map(L => ({
    id: L.id, k: L.k === "perp" || L.k === "par" ? "line" : L.k, of: L.of, p: scr(E[L.p].X(), E[L.p].Y()), q: q2(L),
    on: F.P.filter(p => p.n === L.p || p.n === L.q || p.n === L.via || (p.t === "o" && p.l === L.id) || (p.t === "x" && (p.a === L.id || p.b === L.id))).map(p => p.n).filter(n => okPt(E[n])),
  }));
  /* un point qui est exactement sur un trait (à un demi-pixel près) est sur lui, même si on ne l'a pas dit (sinon ses angles avec ce trait manquent) */
  for (const L of lines) { const dx = L.q.x - L.p.x, dy = L.q.y - L.p.y, len = Math.hypot(dx, dy); if (len < 1) continue;
    for (const P of pts) { if (L.on.includes(P.n)) continue; const t = ((P.x - L.p.x) * dx + (P.y - L.p.y) * dy) / len, d = Math.abs((P.x - L.p.x) * dy - (P.y - L.p.y) * dx) / len;
      if (d < 0.5 && (L.k === "line" || (t > -0.5 && (L.k === "ray" || t < len + 0.5)))) L.on.push(P.n); } }
  /* segment (ou demi-droite) prolongé jusqu'au pied d'une perpendiculaire tombé au-delà de son bout : la partie en plus est en pointillés */
  for (const L of lines) {
    if (L.k !== "seg" && L.k !== "ray") continue;
    const p0 = L.p, q0 = L.q, dx = q0.x - p0.x, dy = q0.y - p0.y, len = Math.hypot(dx, dy); if (len < 1) continue;
    let lo = null, hi = null; /* le pied le plus loin avant le début, le plus loin après la fin (mesurés depuis les bouts d'origine) */
    for (const P of F.P) {
      if (!isFoot(P) || (P.a !== L.id && P.b !== L.id) || !okPt(E[P.n])) continue;
      const f = scr(E[P.n].X(), E[P.n].Y()), t = ((f.x - p0.x) * dx + (f.y - p0.y) * dy) / len;
      if (t < -0.5 && (!lo || t < lo.t)) lo = { f, t };
      else if (L.k === "seg" && t > len + 0.5 && (!hi || t > hi.t)) hi = { f, t };
    }
    if (lo) { (L.ext = L.ext || []).push({ a: lo.f, b: p0 }); L.p = lo.f; }
    if (hi) { (L.ext = L.ext || []).push({ a: q0, b: hi.f }); L.q = hi.f; }
  }
  return { pts, lines };
}

/* les figures de la page : des points reliés par des traits (une figure = un morceau qui se tient) */
function figures(sc) {
  const up = {}, find = n => (up[n] === undefined || up[n] === n ? (up[n] = n) : (up[n] = find(up[n])));
  sc.pts.forEach(p => find(p.n));
  sc.lines.forEach(L => L.on.forEach(n => { up[find(n)] = find(L.on[0]); }));
  /* une perpendiculaire ou une parallèle fait partie de la figure de sa droite de départ, même sans croisement */
  sc.lines.forEach(L => { const M = L.of && sc.lines.find(m => m.id === L.of); if (M && M.on.length && L.on.length) up[find(L.on[0])] = find(M.on[0]); });
  const g = {}; sc.pts.forEach(p => { const r = find(p.n); (g[r] = g[r] || []).push(p); });
  return Object.values(g).map(ps => ({ pts: ps.map(p => p.n), x1: Math.min(...ps.map(p => p.x)), x2: Math.max(...ps.map(p => p.x)), y1: Math.min(...ps.map(p => p.y)), y2: Math.max(...ps.map(p => p.y)) }));
}

/* ---------- le calque des noms et des mesures ---------- */
const NS = "http://www.w3.org/2000/svg", svg = board.renderer.svgRoot;
const gArc = document.createElementNS(NS, "g"), gLab = document.createElementNS(NS, "g");
gArc.setAttribute("class", "ov-arcs"); gLab.setAttribute("class", "ov-labs");
svg.insertBefore(gArc, board.renderer.layer[7]); svg.appendChild(gLab);
let focus = null, last = { sc: null, at: [], res: null }, raf = 0;
const R2 = v => Math.round(v * 10) / 10, esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const arcPath = (V, r, a, s) => { const A = pol(V, r, a), B = pol(V, r, a + s); return `M${R2(A.x)} ${R2(A.y)}A${r} ${r} 0 0 1 ${R2(B.x)} ${R2(B.y)}`; };
/* la place de l'interface : rien ne s'écrit dessous */
function avoid() {
  const W = box.clientWidth, H = box.clientHeight, r = box.getBoundingClientRect(), o = [];
  /* (un bouton fixé à l'écran n'a pas d'offsetParent : on regarde s'il a une boîte) */
  document.querySelectorAll("[data-avoid]").forEach(e => { if (e.hidden || !e.getClientRects().length) return; const b = e.getBoundingClientRect(); o.push({ x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2, w: b.width + 6, h: b.height + 6 }); });
  return { W, H, o };
}
/* les angles droits codés : au pied de chaque perpendiculaire, les 4 angles sont droits ; un seul petit carré les dit (comme au collège),
   et pas de « 90° » en plus (le carré, c'est 90°) */
const SQ = 13;
function rightOf(sc, at) {
  const right = new Set(), sqs = [];
  for (const L of F.L) {
    if (L.k !== "perp") continue;
    const rs = at.filter(a => (a.l1 === L.id && a.l2 === L.of) || (a.l1 === L.of && a.l2 === L.id));
    rs.forEach(a => right.add(a.key));
    const byV = {}; rs.forEach(a => { (byV[a.v] = byV[a.v] || []).push(a); });
    /* d'autres droites passent entre la perpendiculaire et sa droite (3 droites ou plus par le pied) : l'angle droit n'est pas un « petit » angle,
       mais on le code quand même dans son coin, comme au collège */
    const S1 = sc.lines.find(m => m.id === L.id), S2 = sc.lines.find(m => m.id === L.of);
    if (S1 && S2) for (const v of S1.on) { if (byV[v] || !S2.on.includes(v)) continue; const V = sc.pts.find(q => q.n === v); if (!V) continue;
      const R = rays(sc, V), r1 = R.filter(r => r.line === L.id), r2 = R.filter(r => r.line === L.of);
      const pr = r1.flatMap(x => r2.map(y => ({ x, y, s: n360(y.d - x.d) }))).filter(o => Math.abs(o.s - 90) < 1).sort((a, b) => a.x.d - b.x.d)[0];
      if (pr) byV[v] = [{ v, V: { x: V.x, y: V.y }, a: pr.x.d, span: pr.s, key: v + "|" + [pr.x.n, pr.y.n].sort().join("|") }]; }
    for (const v in byV) { const a = byV[v].sort((x, y) => x.a - y.a)[0], c = pol(pol(a.V, SQ / 2, a.a), SQ / 2, a.a + a.span); sqs.push({ a, box: { x: c.x, y: c.y, w: SQ + 4, h: SQ + 4 } }); }
  }
  /* un angle droit donné (repéré sur la photo, ou 90 tapé) : le petit carré */
  for (const a of at) if (F.val && F.val[a.key] === 90 && !F.mk[a.key] && !right.has(a.key)) { right.add(a.key); const c = pol(pol(a.V, SQ / 2, a.a), SQ / 2, a.a + a.span); sqs.push({ a, box: { x: c.x, y: c.y, w: SQ + 4, h: SQ + 4 } }); }
  /* l'angle droit codé est partagé par un autre trait (complémentaires) : le petit carré quand même, dans son coin */
  const vk = Object.keys(F.val || {}).filter(k => F.val[k] === 90 && !F.mk[k] && !right.has(k) && !at.some(a => a.key === k));
  if (vk.length) for (const a of bigs(sc, at, Object.fromEntries(vk.map(k => [k, 1])))) { right.add(a.key); const c = pol(pol(a.V, SQ / 2, a.a), SQ / 2, a.a + a.span); sqs.push({ a, box: { x: c.x, y: c.y, w: SQ + 4, h: SQ + 4 } }); }
  return { right, sqs };
}
/* les familles de parallèles (une droite et ses parallèles) : 1 flèche sur chaque droite de la 1re famille, 2 sur la 2e… */
function parFams() {
  const up = {}, find = x => (up[x] === undefined || up[x] === x ? (up[x] = x) : (up[x] = find(up[x])));
  F.L.filter(L => L.k === "par").forEach(L => { up[find(L.id)] = find(L.of); });
  for (const [a, b] of F.par || []) up[find(a)] = find(b);
  const g = {}; F.L.forEach(L => { if (up[L.id] !== undefined) { const r = find(L.id); (g[r] = g[r] || []).push(L.id); } });
  return Object.values(g).filter(f => f.length > 1);
}
/* les angles coloriés faits de plusieurs petits (^HJE^ quand une droite passe entre [JH) et [JE)) : on les reconstruit depuis leurs 2 côtés.
   Leur secteur est plus grand que celui des petits angles : on voit les deux. */
function bigs(sc, at, MK = F.mk) {
  const have = new Set(at.map(a => a.key)), out = [];
  for (const key of Object.keys(MK)) {
    if (have.has(key)) continue;
    const [v, n1, n2] = key.split("|"), V = sc.pts.find(q => q.n === v); if (!V) continue;
    const R = rays(sc, V); let r1 = R.find(r => r.n === n1), r2 = R.find(r => r.n === n2); if (!r1 || !r2) continue;
    let span = n360(r2.d - r1.d); if (span > 180) { [r1, r2] = [r2, r1]; span = 360 - span; }
    if (span < 0.5 || span >= 179.5) continue;
    const val = n360(Math.round(r2.d) - Math.round(r1.d)), inside = R.filter(r => r !== r1 && r !== r2 && n360(r.d - r1.d) < span).length;
    out.push({ v, V: { x: V.x, y: V.y }, a: r1.d, span, val, n1: r1.n, n2: r2.n, key, col: 0, l1: r1.line, l2: r2.line, rw: R_ARC + 4 + 10 * Math.min(inside, 3) });
  }
  return out;
}
let again = false;
function draw() {
  /* le guide de l'appli (G) montre seulement les angles de l'exercice : donnés, trouvés, « ? » (ses couleurs, ses mesures) */
  const MK = G ? G.mk : F.mk, ALLM = G ? false : F.all;
  const sc = scene(), at = atoms(sc), av = avoid(), big = bigs(sc, at, MK);
  /* les mesures du livre (« On sait ») remplacent celles lues sur la figure ; 90 sans couleur = un angle droit codé (petit carré) */
  const GV = G ? G.val : F.val || {}; for (const a of [...at, ...big]) if (typeof GV[a.key] === "number") { a.read = a.val; a.val = GV[a.key]; a.off = Math.abs(a.read - a.val) >= 2; }
  /* un angle nommé comme le livre (â) : « â = 34° », « â = ? », ou « â » seul */
  const AN = F.an || {}; for (const a of [...at, ...big]) { const an = AN[a.key]; if (an) { a.an = an; a.lab = an + (MK[a.key] === "c" ? " = ?" : typeof GV[a.key] === "number" || ALLM ? ` = ${a.val}°` : ""); } }
  /* la réponse de l'élève (T5) : sur l'angle « ? », au crayon ; ✓ si elle a été vérifiée juste (avec les données d'aujourd'hui) */
  if (!G) for (const a of [...at, ...big]) { const r = ansOf(a.key); if (r === null || MK[a.key] !== "c") continue; const c = chkOf(a.key); a.ans = c ? c.ok ? "ok" : "no" : "w"; a.lab = (a.an ? a.an + " = " : "") + r + "°" + (a.ans === "ok" ? " ✓" : ""); }
  const rt = rightOf(sc, at);
  const res = place(sc, [...big, ...at], { W: av.W, H: av.H, avoid: av.o, obst: rt.sqs.map(q => q.box), right: rt.right, marks: MK, focus: G ? null : focus, all: ALLM });
  /* 🔍 N : à côté de chaque figure où des mesures ne tiennent pas (pas en bas de l'écran : on sait de quelle figure on parle) */
  const figs = figures(sc), taken = [...av.o, ...res.names, ...res.meas], badges = [], segs = sc.lines.map(drawnSeg);
  for (const f of figs) {
    const n = res.hidden.filter(a => f.pts.includes(a.v)).length; if (!n) continue;
    /* autour de ce qu'on voit de la figure (si elle dépasse de l'écran, on se colle à la partie visible) */
    const g = { x1: Math.max(f.x1, 0), x2: Math.min(f.x2, av.W), y1: Math.max(f.y1, 0), y2: Math.min(f.y2, av.H) }; if (g.x1 > g.x2 || g.y1 > g.y2) continue;
    const t = "🔍 " + n, w = 22 + String(n).length * 10 + 14, h = 30, m = 10;
    const cand = [[g.x2 + m + w / 2, g.y1 - m - h / 2], [g.x1 - m - w / 2, g.y1 - m - h / 2], [g.x2 + m + w / 2, g.y2 + m + h / 2], [g.x1 - m - w / 2, g.y2 + m + h / 2],
      [(g.x1 + g.x2) / 2, g.y1 - m - h / 2], [(g.x1 + g.x2) / 2, g.y2 + m + h / 2], [g.x2 + m + w / 2, (g.y1 + g.y2) / 2], [g.x1 - m - w / 2, (g.y1 + g.y2) / 2],
      [g.x2 - w / 2 - m, g.y1 + h / 2 + m], [g.x1 + w / 2 + m, g.y1 + h / 2 + m], [g.x2 - w / 2 - m, g.y2 - h / 2 - m], [g.x1 + w / 2 + m, g.y2 - h / 2 - m]];
    for (let r = 20; r <= 160; r += 20) for (let d = 0; d < 360; d += 30) cand.push([g.x2 + r * Math.cos(d * RAD), g.y1 + r * Math.sin(d * RAD)]);
    const okB = b => b.x - b.w / 2 >= 4 && b.x + b.w / 2 <= av.W - 4 && b.y - b.h / 2 >= 4 && b.y + b.h / 2 <= av.H - 4 && !taken.some(q => boxOver(b, q, 3)) && !segs.some(s2 => boxHitsSeg(b, s2, 2))
      && !sc.pts.some(p => Math.abs(p.x - b.x) < b.w / 2 + 6 && Math.abs(p.y - b.y) < b.h / 2 + 6) && !res.meas.some(q => arcHitsBox(q.a.V, q.r, q.a.a, q.a.span, b));
    const c = cand.map(([x, y]) => ({ x, y, w, h })).find(okB);
    if (c) { taken.push(c); badges.push({ ...c, t, f, n }); }
  }
  /* flèches des parallèles : sur la partie visible de chaque droite, loin des points et des textes */
  const chev = [], offL = new Set(); for (const [x, y] of F.par || []) if (!parOk(x, y, sc)) { offL.add(x); offL.add(y); }
  parFams().forEach((fam, k) => fam.forEach(id => {
    const L = sc.lines.find(m => m.id === id); if (!L) return;
    const c0 = clipSeg(drawnSeg(L), 10, 10, av.W - 10, av.H - 10); if (!c0) return;
    let u = { x: c0.b.x - c0.a.x, y: c0.b.y - c0.a.y }; const len = Math.hypot(u.x, u.y); if (len < 40) return; u = { x: u.x / len, y: u.y / len };
    if (u.x < -1e-9 || (Math.abs(u.x) < 1e-9 && u.y < 0)) u = { x: -u.x, y: -u.y };
    for (const t of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82]) {
      const c = { x: c0.a.x + t * (c0.b.x - c0.a.x), y: c0.a.y + t * (c0.b.y - c0.a.y) }, b = { x: c.x, y: c.y, w: 12 + k * 7, h: 12 + k * 7 };
      if (sc.pts.some(q => dist(q, c) < 26) || taken.some(q => boxOver(b, q, 4)) || rt.sqs.some(q => boxOver(b, q.box, 4))) continue;
      chev.push({ c, u, k: k + 1, id, off: offL.has(id) }); taken.push(b); break;
    }
  }));
  /* le nom d'une droite (d), (d'), (∆) comme au cours : le long de sa partie visible, d'un côté du trait, sur aucun texte, point, trait ni arc */
  const lnms = [];
  for (const L of sc.lines) { const FL = F.L.find(l => l.id === L.id); if (!FL || !FL.nm) continue;
    const c0 = clipSeg(drawnSeg(L), 10, 10, av.W - 10, av.H - 10); if (!c0) continue; const len = dist(c0.a, c0.b); if (len < 30) continue;
    const u = { x: (c0.b.x - c0.a.x) / len, y: (c0.b.y - c0.a.y) / len }, nv = { x: -u.y, y: u.x }, t = "(" + FL.nm + ")", { w, h } = measBox(t), off = Math.abs(nv.x) * w / 2 + Math.abs(nv.y) * h / 2 + 5;
    let got = null;
    for (const f of [0.86, 0.14, 0.74, 0.26, 0.62, 0.38, 0.5, 0.94, 0.06]) { for (const sd of [1, -1]) {
      const c = { x: c0.a.x + f * (c0.b.x - c0.a.x) + sd * off * nv.x, y: c0.a.y + f * (c0.b.y - c0.a.y) + sd * off * nv.y }, b = { x: c.x, y: c.y, w, h };
      if (b.x - w / 2 < 4 || b.x + w / 2 > av.W - 4 || b.y - h / 2 < 4 || b.y + h / 2 > av.H - 4) continue;
      if (taken.some(q => boxOver(b, q, 3)) || segs.some(s2 => boxHitsSeg(b, s2, 1)) || sc.pts.some(q => Math.abs(q.x - b.x) < w / 2 + 8 && Math.abs(q.y - b.y) < h / 2 + 8)) continue;
      if (res.meas.some(q => arcHitsBox(q.a.V, q.r, q.a.a, q.a.span, b)) || rt.sqs.some(q => boxOver(b, q.box, 3))) continue;
      got = { ...b, t, id: L.id }; break; } if (got) break; }
    if (got) { taken.push(got); lnms.push(got); }
  }
  last = { sc, at, res, figs, badges, sqs: rt.sqs, chev, lnms };
  let arcs = "", labs = "";
  /* angles coloriés : secteur plein ; mesure montrée : son arc va jusqu'à son nombre, de la même couleur (on voit à quel angle il est) */
  for (const a of [...big, ...at]) { const m = MK[a.key]; if (m && (!G || G.hl.has(a.key))) arcs += `<path class="wedge k-${m}${a.rw ? " big" : ""}" d="M${R2(a.V.x)} ${R2(a.V.y)}L${arcPath(a.V, a.rw || R_ARC + 4, a.a, a.span).slice(1)}Z"/>`; }
  for (const m of res.meas) arcs += `<path class="arc k-${m.c}${m.a.off ? " off" : ""}" data-key="${esc(m.key)}" d="${arcPath(m.a.V, R2(m.r), m.a.a, m.a.span)}"/>`;
  if (focus) { const p = sc.pts.find(q => q.n === focus); if (p) arcs += `<circle class="focus" cx="${R2(p.x)}" cy="${R2(p.y)}" r="15"/>`; }
  /* ce qu'on vient de toucher avec un outil (1er point d'un segment, droite de départ d'une parallèle…) */
  if (focusL && !F.L.some(L => L.id === focusL)) focusL = null;
  const sp = typeof sel === "string" ? sel : sel && sel.p, sl = (sel && sel.l) || (tool === "move" && focusL) || renL;
  if (tool === "move" && focusL) for (const n of lineEnds(F.L.find(L => L.id === focusL))) { const p = sc.pts.find(q => q.n === n); if (p) arcs += `<circle class="focus" cx="${R2(p.x)}" cy="${R2(p.y)}" r="15"/>`; }
  for (const n of [...(sp ? [sp] : (sel && sel.ang) || []), ...(renFor ? [renFor] : [])]) { const p = sc.pts.find(q => q.n === n); if (p) arcs += `<circle class="focus" cx="${R2(p.x)}" cy="${R2(p.y)}" r="15"/>`; }
  if (sl) { const L = sc.lines.find(m => m.id === sl), c = L && clipSeg(drawnSeg(L), -20, -20, av.W + 20, av.H + 20); if (c) arcs += `<path class="selL" d="M${R2(c.a.x)} ${R2(c.a.y)}L${R2(c.b.x)} ${R2(c.b.y)}"/>`; }
  for (const L of sc.lines) for (const x of L.ext || []) arcs += `<path class="ext" d="M${R2(x.a.x)} ${R2(x.a.y)}L${R2(x.b.x)} ${R2(x.b.y)}"/>`;
  for (const q of rt.sqs) { const a = q.a, A = pol(a.V, SQ, a.a), C = pol(a.V, SQ, a.a + a.span), B = pol(A, SQ, a.a + a.span); if (sc.pts.find(p => p.n === a.v)) arcs += `<path class="sq" data-key="${esc(a.key)}" d="M${R2(A.x)} ${R2(A.y)}L${R2(B.x)} ${R2(B.y)}L${R2(C.x)} ${R2(C.y)}"/>`; }
  for (const h of chev) { const n = { x: -h.u.y, y: h.u.x };
    for (let j = 0; j < h.k; j++) { const c = { x: h.c.x + (j - (h.k - 1) / 2) * 7 * h.u.x, y: h.c.y + (j - (h.k - 1) / 2) * 7 * h.u.y };
      arcs += `<path class="chev${h.off ? " off" : ""}" data-line="${h.id}" d="M${R2(c.x - 5 * h.u.x + 5 * n.x)} ${R2(c.y - 5 * h.u.y + 5 * n.y)}L${R2(c.x + 3 * h.u.x)} ${R2(c.y + 3 * h.u.y)}L${R2(c.x - 5 * h.u.x - 5 * n.x)} ${R2(c.y - 5 * h.u.y - 5 * n.y)}"/>`; } }
  for (const m of res.meas) labs += `<text class="meas k-${m.c}${m.a.off ? " off" : ""}${m.a.ans ? " ans" : ""}" x="${R2(m.x)}" y="${R2(m.y)}" data-key="${esc(m.key)}" data-r="${R2(m.r)}"${m.a.an ? ' data-an="1"' : ""}${m.a.ans ? ` data-ans="${m.a.ans}"` : ""}>${esc(m.t)}</text>`;
  /* un point sans lettre (pas lue sur la photo) : pas de nom inventé, un rond en pointillés « touche-moi » */
  for (const n of res.names) if (!isUnk(n.n) && !isHid(n.n)) labs += `<text class="name" x="${R2(n.x)}" y="${R2(n.y)}">${esc(n.n)}</text>`;
  for (const p of sc.pts) if (isUnk(p.n)) arcs += `<circle class="unk" data-unk="${esc(p.n)}" cx="${R2(p.x)}" cy="${R2(p.y)}" r="14"/>`;
  for (const q of lnms) labs += `<text class="lnm" x="${R2(q.x)}" y="${R2(q.y)}" data-line="${esc(q.id)}">${esc(q.t)}</text>`;
  for (const b of badges) labs += `<g class="badge" data-fig="${esc(b.f.pts.join(""))}"><rect x="${R2(b.x - b.w / 2)}" y="${R2(b.y - b.h / 2)}" width="${b.w}" height="${b.h}" rx="15"/><text x="${R2(b.x)}" y="${R2(b.y)}">${esc(b.t)}</text></g>`;
  gArc.innerHTML = arcs; gLab.innerHTML = labs;
  /* le chapeau de â : dessiné au-dessus de la lettre (la police n'a pas toujours le petit accent seul) */
  for (const t of gLab.querySelectorAll("[data-an]")) { try { const e = t.getExtentOfChar(0), y = e.y + e.height * 0.3, x0 = e.x + e.width * 0.12, x1 = e.x + e.width * 0.88, h = Math.max(3, e.height * 0.16);
    const hp = document.createElementNS(NS, "path"); hp.setAttribute("class", "hat " + t.getAttribute("class")); hp.setAttribute("d", `M${R2(x0)} ${R2(y)}L${R2((x0 + x1) / 2)} ${R2(y - h)}L${R2(x1)} ${R2(y)}`); gLab.appendChild(hp); } catch (e) { /* pas encore à l'écran */ } }
  /* sous une réponse de l'élève : un trait de crayon (« c'est moi qui l'ai trouvée ») ; en pointillés orange : pas encore juste ; plein et vert : vérifiée juste */
  for (const t of gLab.querySelectorAll("[data-ans]")) { try { const b = t.getBBox(), y = b.y + b.height + 1, k = t.dataset.ans;
    const u = document.createElementNS(NS, "path"); u.setAttribute("class", "uline" + (k === "w" ? "" : " " + k)); u.setAttribute("d", k === "w" ? `M${R2(b.x)} ${R2(y)}Q${R2(b.x + b.width / 4)} ${R2(y - 2)} ${R2(b.x + b.width / 2)} ${R2(y)}T${R2(b.x + b.width)} ${R2(y)}` : `M${R2(b.x)} ${R2(y)}L${R2(b.x + b.width)} ${R2(y)}`); gLab.appendChild(u); } catch (e) { /* pas encore à l'écran */ } }
  sumUI(sc, [...at, ...big]); gbtnUI();
  /* « 🔍 16 » seul ne se comprend pas : la consigne de Bouger l'explique tant qu'il y en a une */
  const h = hintT; if (tool === "move" && MOVE_H.some(x => h === x || h === x + HINT_B)) { const want = HINT.move + (badges.length ? HINT_B : ""); if (h !== want) { say(want); /* la consigne a changé de hauteur : on replace tout (une fois) */ if (!again) { again = true; draw(); again = false; } } }
  bubUI(); tourTick();
  window.__proto = { F, last, board, focus, E };
}
/* ---------- le résumé « On sait / On cherche » (en haut : comme sur la copie, avant de chercher) ---------- */
const hatH = (t, l) => `<span class="hat${l ? " l" : ""}" translate="no">${esc(t)}</span>`;
const hatT = c => ({ a: "â", e: "ê", i: "î", o: "ô", u: "û" })[c] || c + "\u0302";
function angHTML(key, all) { const an = F.an && F.an[key]; if (an) return hatH(an, true);
  const a = all.find(q => q.key === key), [v, x, y] = key.split("|"), n1 = a ? a.n1 : x, n2 = a ? a.n2 : y;
  return [n1, v, n2].every(n => n && !isUnk(n) && !isHid(n)) ? hatH(n1 + v + n2) : isUnk(v) || isHid(v) ? "un angle" : `l'angle en ${esc(v)}`; }
/* les 3 temps replié par défaut (10 décembre, retour de l'utilisateur sur la tablette : « ce gros bloc qui apparaît en permanence ») :
   seulement les 3 pastilles ; une pastille touchée l'ouvre ; un toucher sur la figure ou une action le referme */
let sumMin = false, tpMin = true, sumWas = "";
/* les 3 temps cachés (10 décembre, vidéo de la tablette : « comment enlever la barre figure, énoncé, chercher ? ») : réglage de l'appareil (proto-temps).
   Rien ne se perd : une mesure (toucher l'angle), les parallèles (outil Parallèle, 2 droites), l'angle cherché (outil Angle, 3 fois) restent là. */
let noTp = false; try { noTp = localStorage.getItem("proto-temps") === "non"; } catch (e) { /* stockage fermé */ }
const tpOn = () => !!onGuide && !G && !noTp;
function sumUI(sc, all) {
  const know = [], seek = [];
  for (const [k, v] of Object.entries(F.val || {})) if (typeof v === "number") know.push(`${angHTML(k, all)} = ${v}°`);
  const nw = t => `<span class="f">${t}</span>`;
  for (const [x, y] of F.par || []) { const a = lineTxt(x), b = lineTxt(y); know.push(a && b ? `${esc(a)} // ${esc(b)}` : "2 droites parallèles (flèches)"); }
  for (const L of F.L) if (L.k === "perp" || L.k === "par") { const a = lineTxt(L.id), b = lineTxt(L.of); if (a && b) know.push(`${esc(a)} ${L.k === "perp" ? "⊥" : "//"} ${esc(b)}`); }
  for (const [k, m] of Object.entries(F.mk)) if (m === "c") { const r = ansOf(k), c = chkOf(k); seek.push(angHTML(k, all) + (r !== null ? ` (ta réponse : ${r}°${c && c.ok ? " ✓" : ""})` : "")); }
  const el = $("#sum"); if (!el) return;
  /* dans l'appli (exercice du livre, le guide est branché) : les 3 temps (T4, H1) : 1 Figure · 2 Énoncé · 3 Chercher ; chaque temps montre ses 2 ou 3 actions */
  if (onGuide && !G && noTp) { el.hidden = true; el.classList.remove("tp"); sumWas = ""; sumH = 0; return; }
  if (onGuide && !G) { const tp = tpNow(), T = ["Figure", "Énoncé", "Chercher"], btn = (a, t, x = "") => `<button type="button" class="tpa${x}" data-tpa="${a}">${t}</button>`;
    /* le temps d'après est prêt (un trait dessiné ; un « ? ») : sa pastille le montre, sans rien ouvrir */
    const nx = tpMin && ((tp === 1 && F.L.length) || (tp === 2 && seek.length)) ? tp + 1 : 0;
    const pills = `<div class="tps" role="group" aria-label="Les 3 temps">${T.map((t, i) => `<button type="button" data-tp="${i + 1}"${i + 1 === tp ? ` aria-current="step" aria-expanded="${!tpMin}"` : ""}${i + 1 < tp ? ' class="done"' : i + 1 === nx ? ' class="next"' : ""}>${i + 1 < tp ? '<span class="ck" aria-hidden="true"></span>' : `<span class="n">${i + 1}</span>`}${t}</button>`).join("")}${tpMin && !angCb && !parOnly ? `<button type="button" class="tpx" data-tpx aria-label="Cacher cette barre" title="Cacher cette barre"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>` : ""}</div>`;
    const ks = know.length ? `<p><b>On sait :</b> ${know.map(nw).join(" ; ")}.</p>` : "", cs = seek.length ? `<p><b>On cherche :</b> ${seek.map(nw).join(" ; ")}.</p>` : "";
    /* pendant un choix (« Une mesure », « Parallèles », « L'angle cherché »), seulement les 3 temps : la consigne est en bas, la figure a la place */
    const body = tpMin || angCb || parOnly ? "" : tp === 1 ? `<p>Repasse la figure du livre : traits, points, lettres.</p>` + (F.L.length ? `<div class="tpr">${btn("go2", "Figure finie", " main")}</div>` : "")
      : tp === 2 ? (ks || "<p>Ce que dit le livre : ses mesures, ses droites parallèles, l'angle cherché.</p>") + `<div class="tpr">${btn("val", "Une mesure")}${btn("par", "Parallèles")}${btn("ask", "L'angle cherché", seek.length ? "" : " main")}</div>`
      : (ks + cs) || "<p>Touche « 2 Énoncé » : dis ce que dit le livre.</p>";
    const html = pills + body;
    /* la carte de départ (photo ou dessin) est alors la seule consigne : les 3 temps viennent après elle */
    if (html !== sumWas) { sumWas = html; el.innerHTML = html; } el.hidden = document.documentElement.classList.contains("start-on"); el.classList.add("tp"); }
  else { el.classList.remove("tp");
  const html = !know.length && !seek.length ? "" : sumMin ? `<b>On sait</b> (${know.length}) · <b>On cherche</b> (${seek.length}) <span class="sm">▾</span>`
    : (know.length ? `<p><b>On sait :</b> ${know.map(nw).join(" ; ")}.</p>` : "") + (seek.length ? `<p><b>On cherche :</b> ${seek.map(nw).join(" ; ")}.</p>` : "");
  if (html !== sumWas) { sumWas = html; el.innerHTML = html; el.hidden = !html; } }
  if (el.hidden) { sumH = 0; return; }
  el.style.top = ""; const h = $("#hint").getBoundingClientRect(), r = el.getBoundingClientRect();
  if (h.height && r.left < h.right && r.right > h.left && r.top < h.bottom + 4 && r.bottom > h.top) el.style.top = Math.round(h.bottom + 8) + "px";
  /* le panneau a grandi (une donnée de plus) : un point dessous ? la figure va dans la place qui reste (après ce dessin, jamais pendant un glissé) */
  const nh = el.getBoundingClientRect().bottom; if (nh > sumH + 4 && !dragging) setTimeout(sumFit, 0); sumH = nh;
}
let sumH = 0;
const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
board.on("update", redraw); board.on("boundingbox", redraw);

/* ---------- voir toute la figure / zoomer sur ce qui se cache ---------- */
/* la place libre de l'écran, entre les boutons du haut et ceux du bas (lue sur la page : elle change si le téléphone est couché) */
function freeArea() {
  const W = box.clientWidth, H = box.clientHeight, r0 = box.getBoundingClientRect(); let top = 0, bot = H;
  for (const e of document.querySelectorAll(".top, #hint, #bar, #sum, #gbtn")) { if (!e.getClientRects().length) continue; const b = e.getBoundingClientRect(); if (!b.height) continue;
    /* le résumé étroit (téléphone couché : à gauche) ne prend pas toute la largeur : la figure peut aller à côté (les textes l'évitent) */
    if (e.id === "sum" && b.right - r0.left < W * 0.5) continue;
    if (b.top - r0.top + b.height / 2 < H / 2) top = Math.max(top, b.bottom - r0.top); else bot = Math.min(bot, b.top - r0.top); }
  return { W, H, top, bot, aw: W - 56, ah: Math.max(80, bot - top - 44) };
}
function viewTo(bx, animate = true) {
  /* bx : boîte de la figure en coordonnées de la feuille ; on la met dans la place libre, avec la place des noms autour */
  const fa = freeArea(), av = fa, top = fa.top + 22, bot = fa.bot - 22, lw = 44, rw = av.W - 44; /* 44 : un trait au bord de la figure ne se confond pas avec le bord de l'écran */
  const aw = rw - lw, ah = Math.max(80, bot - top), bw = Math.max(bx.x2 - bx.x1, 0.5), bh = Math.max(bx.y2 - bx.y1, 0.5);
  const u = Math.min(aw / bw, ah / bh, 420), L = bx.x1 - (lw + (aw - bw * u) / 2) / u, T = bx.y2 + (top + (ah - bh * u) / 2) / u;
  const to = [L, T, L + av.W / u, T - av.H / u], from = board.getBoundingBox();
  if (!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) { board.setBoundingBox(to, false); return; }
  const t0 = performance.now(), D = 320;
  const step = now => { const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3); board.setBoundingBox(from.map((v, i) => v + (to[i] - v) * e), false); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const ptsBox = names => { const ps = names.map(n => E[n]).filter(okPt); if (!ps.length) return null; const xs = ps.map(p => p.X()), ys = ps.map(p => p.Y()); return { x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys) }; };
function fitAll(animate = true) { let b = ptsBox(F.P.map(p => p.n)); const ph = F.ph && PHU[F.ph.k] ? F.ph : null;
  if (ph) { const q = { x1: ph.x, x2: ph.x + ph.w, y1: ph.y, y2: ph.y + ph.h }; b = b ? { x1: Math.min(b.x1, q.x1), x2: Math.max(b.x2, q.x2), y1: Math.min(b.y1, q.y1), y2: Math.max(b.y2, q.y2) } : q; }
  if (b) viewTo(b, animate); else board.setBoundingBox([-1, 8, 11, -1], true); }
/* s'approcher d'un point jusqu'à ce que ses voisins soient à ~110 px (la place d'une mesure) */
function zoomOn(v0, also = []) {
  const P0 = E[v0], ps = F.P.map(p => E[p.n]).filter(e => okPt(e) && e !== P0);
  const dmin = Math.min(...ps.map(e => Math.hypot(e.X() - P0.X(), e.Y() - P0.Y())).filter(d => d > 1e-6), 3);
  const fa = freeArea(), aw = fa.aw, ah = fa.ah - 30;
  const u = Math.min(420, Math.max(board.unitX * 1.4, 110 / dmin)), vw = aw / u, vh = ah / u, mg = 70 / u;
  /* les autres sommets à mesures cachées qui tiennent avec lui, pas collés au bord (leurs mesures n'y tiendraient pas) */
  const vs = [P0, ...also.map(n => E[n])].filter(e => okPt(e) && Math.abs(e.X() - P0.X()) < vw / 2 - mg && Math.abs(e.Y() - P0.Y()) < vh / 2 - mg);
  const cx = vs.reduce((s, e) => s + e.X(), 0) / vs.length, cy = vs.reduce((s, e) => s + e.Y(), 0) / vs.length;
  /* pas de vide pour rien : si la figure est plus grande que l'écran, la vue reste sur la figure (comme une carte qu'on ne fait pas sortir du cadre) */
  let x1 = cx - vw / 2, y1 = cy - vh / 2; const fg = (last.figs || []).find(f => f.pts.includes(v0)), fb = fg && ptsBox(fg.pts), pad = 34 / u;
  if (fb && fb.x2 - fb.x1 + 2 * pad >= vw) x1 = Math.min(Math.max(x1, fb.x1 - pad), fb.x2 + pad - vw);
  if (fb && fb.y2 - fb.y1 + 2 * pad >= vh) y1 = Math.min(Math.max(y1, fb.y1 - pad), fb.y2 + pad - vh);
  viewTo({ x1, x2: x1 + vw, y1, y2: y1 + vh });
}
/* une petite figure (moins de la moitié de la place, dans les 2 sens) : la toucher l'amène au milieu, en grand.
   Une grande figure ne bouge jamais quand on la touche (on zoome ou on déplace la feuille soi-même : pas de vue qui saute pour rien). */
function small(f) { const fa = freeArea(); return f.x2 - f.x1 < fa.aw * 0.5 && f.y2 - f.y1 < fa.ah * 0.5; }
/* la part de la figure qu'on voit (1 = toute) */
function seenPart(f) { const fa = freeArea(), w = Math.max(f.x2 - f.x1, 1), h = Math.max(f.y2 - f.y1, 1);
  const ix = Math.max(0, Math.min(f.x2 + .5, fa.W) - Math.max(f.x1 - .5, 0)), iy = Math.max(0, Math.min(f.y2 + .5, fa.bot) - Math.max(f.y1 - .5, fa.top)); return (ix * iy) / ((w + 1) * (h + 1)); }
/* les sommets où des mesures manquent sont-ils tous dans la place libre ? (alors la 🔍 s'en approche, elle ne recule jamais vers toute la figure) */
function hidSeen(f) { const fa = freeArea(), hid = (last.res && last.res.hidden || []).filter(a => f.pts.includes(a.v));
  return hid.length > 0 && hid.every(a => a.V.x >= 0 && a.V.x <= fa.W && a.V.y >= fa.top && a.V.y <= fa.bot); }
function centerFig(f) { const b = ptsBox(f.pts); if (!b) return false; viewTo(b); return true; }
function zoomHidden(f) {
  const hid = last.res && last.res.hidden.filter(a => !f || f.pts.includes(a.v)); if (!hid || !hid.length) return;
  /* le coin où il en manque le plus, et les autres sommets à mesures cachées qui tiennent dans l'écran avec lui */
  const cnt = {}; hid.forEach(a => { cnt[a.v] = (cnt[a.v] || 0) + 1; });
  const vs = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
  zoomOn(vs[0], vs.slice(1));
}

/* ---------- les outils ---------- */
let tool = "move", sel = null, dragging = false, focusL = null;
/* le point autour duquel tourne un trait quand on glisse son bout e : le croisement par où il passe, sinon son autre bout */
function pivotOf(L, e) { if (L.via) return L.via; const o = L.p === e ? L.q : L.p, sc = last.sc && last.sc.lines.find(m => m.id === L.id);
  const fx = sc && sc.on.find(n => n !== e && n !== o && (F.P.find(q => q.n === n) || {}).t === "x"); return fx || o; }
/* une droite choisie (Bouger) : les points qu'on peut glisser pour la faire tourner */
function lineEnds(L) { if (!L) return []; const ends = L.k === "perp" || L.k === "par" ? [L.p] : [L.p, L.q];
  /* un bout qui glisse sur la droite qui passe par un croisement (via) ne la fait pas tourner : seul l'autre bout est proposé */
  const ok = ends.filter(n => { const P = F.P.find(q => q.n === n); return P && (P.t === "f" || P.t === "o") && !isPinned(n) && !lockOf(n); });
  /* une droite du livre tenue par son point (J) et une poignée (le rond) : on tourne avec la poignée, autour du point */
  return ok.some(isHid) ? ok.filter(isHid) : ok; }
/* ---------- T2 : toucher, puis agir — la bulle à côté de l'objet touché (Bouger) ----------
   Un point ou un trait choisi : ses actions s'ouvrent à côté de lui (pas de mode caché, on agit là où on regarde).
   Une action qui demande un 2e toucher (perpendiculaire par…, parallèle par…) prend l'outil le temps d'un geste, puis revient à Bouger. */
let bubTool = false, focusAt = null, bubKey = "";
/* icônes dessinées, même trait que la barre du bas (pas d'emoji) */
const BIC = { nom: '<path d="M4 20 9 5l5 15M6 15h6"/><path d="m15 19 5-5-2-2-5 5v2z"/>', libre: '<path d="M3 20h18"/><path d="M9 4l6 6M15 4l-6 6"/><path d="M12 17v-4"/>',
  eff: '<path d="m4 15 9-9 7 7-7 7H8z"/><path d="M9 11l6 6M8 20h12"/>', pro: '<path d="M8 16 16 8"/><path d="M3 21l1.5-1.5M20 4l1-1"/>',
  perp: '<path d="M3 20h18M12 20V3"/><path d="M12 15h5v5"/>', par: '<path d="M3 17 17 3M7 21 21 7"/>' };
function bubActs() {
  if (focus) { const P = F.P.find(q => q.n === focus); if (!P) return null; const n = focus, a = [{ id: "nom", t: "Lettre", fn: () => renOpen(n) }];
    if (P.t === "o" && !lockOf(n) && !F.L.some(L => L.via === n || L.pin === n)) a.push({ id: "libre", t: "Décrocher", fn: () => unhook(n) });
    a.push({ id: "eff", t: "Effacer", fn: () => bubErase(n) }); return a; }
  if (focusL) { const L = F.L.find(l => l.id === focusL); if (!L) return null; const id = L.id, a = [{ id: "nom", t: "Nom", fn: () => renOpenL(id) }];
    if (L.k === "seg" || L.k === "ray") a.push({ id: "pro", t: "Prolonger", fn: () => prolong(id) });
    a.push({ id: "perp", t: "Perpendiculaire", fn: () => bubWith("perp", id) }, { id: "par", t: "Parallèle", fn: () => bubWith("par", id) }, { id: "eff", t: "Effacer", fn: () => bubErase(id) });
    return a; }
  return null; }
function bubWith(t, lid) { setTool(t); bubTool = true; sel = lid ? { l: lid } : null;
  say(t === "perp" ? "Touche un point : la perpendiculaire à ce trait passe par lui." : "Touche un point : la parallèle passe par lui.\nOu une 2e droite : le livre dit qu'elles sont parallèles."); ui(); draw(); }
function bubDone() { angCb = null; parOnly = false; if (!bubTool) return; bubTool = false; tool = "move"; sel = null; setFixed(); ui(); draw(); }
function bubErase(w) { const isP = F.P.some(q => q.n === w), nm = isP ? (isUnk(w) || isHid(w) ? "" : " " + w) : null; push(); const k = erase(w); focus = null; focusL = null; build();
  say(`${isP ? "Point" + nm : "Trait"} effacé${k > 1 ? " (avec ce qui en dépendait)" : ""}.`, { label: "Annuler", fn: doUndo }); }
function unhook(n) { const P = F.P.find(q => q.n === n); if (!P || P.t !== "o") return; push(); P.t = "f"; delete P.l; build();
  say(`${cap(ptNm(n))} est libre : il ne glisse plus sur le trait.\nGlisse-le où tu veux.`); }
function prolong(id) { const L = F.L.find(l => l.id === id); if (!L) return; push(); const was = L.k; L.k = "line"; build();
  say(`${was === "seg" ? "Le segment" : "La demi-droite"} devient une droite :\nelle continue des 2 côtés.`); }
function bubUI() { const b = $("#bub"); if (!b) return;
  const acts = tool === "move" && !G && !dragging && !renFor && !renL && !valFor && $("#more-list").hidden && $("#menu-list").hidden && $("#ph-list").hidden && last.sc ? bubActs() : null;
  if (!acts) { b.hidden = true; bubKey = ""; return; }
  /* là où est l'objet : le point, ou l'endroit du trait qu'on a touché */
  let A = null;
  if (focus) A = last.sc.pts.find(q => q.n === focus);
  else { const S = last.sc.lines.find(m => m.id === focusL); if (S && focusAt) { const f = scr(focusAt.x, focusAt.y), dx = S.q.x - S.p.x, dy = S.q.y - S.p.y, l2 = dx * dx + dy * dy;
    let t = l2 ? ((f.x - S.p.x) * dx + (f.y - S.p.y) * dy) / l2 : 0; if (S.k === "seg") t = Math.max(0, Math.min(1, t)); else if (S.k === "ray") t = Math.max(0, t); A = { x: S.p.x + t * dx, y: S.p.y + t * dy }; } }
  const fa = freeArea();
  if (!A || A.x < 0 || A.x > fa.W || A.y < fa.top || A.y > fa.bot) { b.hidden = true; return; }
  const key = (focus ? "p:" + focus : "l:" + focusL) + ":" + acts.map(a => a.id).join();
  if (key !== bubKey || b.hidden) { b.innerHTML = ""; for (const a of acts) { const e = document.createElement("button"); e.type = "button"; e.dataset.b = a.id; e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${BIC[a.id]}</svg>${esc(a.t)}`; e.addEventListener("click", () => { if (!ghost()) a.fn(); }); b.append(e); } if (b.hidden) renT = performance.now(); bubKey = key; }
  b.hidden = false; b.style.left = "0px"; b.style.top = "0px";
  const r0 = box.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, g = 30;
  /* des places autour de l'objet ; on garde celle qui cache le moins : un point ou sa lettre compte beaucoup, une mesure un peu,
     le trait choisi aussi (on agit sur lui : il doit rester visible), et plus loin = un peu moins bien */
  const tb = [...gLab.querySelectorAll("text")].map(t => { const r = t.getBoundingClientRect(), nm = t.classList.contains("name"); return { x1: r.left - r0.left, y1: r.top - r0.top, x2: r.right - r0.left, y2: r.bottom - r0.top, w: nm ? 30 : 4 }; });
  for (const q of last.sc.pts) if (!isHid(q.n)) tb.push({ x1: q.x - 12, y1: q.y - 12, x2: q.x + 12, y2: q.y + 12, w: 30 });
  const S = focusL && last.sc.lines.find(m => m.id === focusL);
  if (S) for (let i = 0; i <= 40; i++) { const t = S.k === "seg" ? i / 40 : -1 + i / 20, x = S.p.x + t * (S.q.x - S.p.x), y = S.p.y + t * (S.q.y - S.p.y); tb.push({ x1: x - 4, y1: y - 4, x2: x + 4, y2: y + 4, w: 20 }); }
  const ov = (a, c) => Math.max(0, Math.min(a.x2, c.x2) - Math.max(a.x1, c.x1)) * Math.max(0, Math.min(a.y2, c.y2) - Math.max(a.y1, c.y1));
  let best = null; const C = [];
  for (const dx of [-w / 2, -w + 44, -44]) C.push([A.x + dx, A.y - g - h], [A.x + dx, A.y + g]);
  C.push([A.x + g, A.y - h / 2], [A.x - g - w, A.y - h / 2]);
  /* tout près, ça cache un point : on essaie aussi plus haut ou plus bas (jamais sur l'objet) */
  for (let y0 = fa.top + 4; y0 < fa.bot - h; y0 += 16) for (const dx of [-w / 2, -w + 44, -44]) C.push([A.x + dx, y0]);
  for (const [x0, y0] of C) {
    const x = Math.max(8, Math.min(fa.W - w - 8, x0)), y = Math.max(fa.top + 4, Math.min(fa.bot - h - 4, y0)), c = { x1: x, y1: y, x2: x + w, y2: y + h };
    let sc = tb.reduce((s, t) => s + t.w * ov(t, c), 0); if (ov({ x1: A.x - 24, y1: A.y - 24, x2: A.x + 24, y2: A.y + 24 }, c) > 0) sc += 1e8;
    const dx = Math.max(c.x1 - A.x, 0, A.x - c.x2), dy = Math.max(c.y1 - A.y, 0, A.y - c.y2); sc += 40 * Math.hypot(dx, dy);
    if (!best || sc < best.sc) best = { x, y, sc }; }
  b.style.left = (best.x + r0.left) + "px"; b.style.top = (best.y + r0.top) + "px"; }
const MOVE_H = ["Touche un point ou un trait, puis glisse.", "Touche le « ? » pour écrire ta réponse.\nBloqué ? « Aide-moi à trouver ».",
  /* les 3 temps sont repliés : la consigne dit où est la suite */
  "Touche un point ou un trait, puis glisse.\nFigure finie ? Touche « 2 Énoncé » en haut.", "Touche un point ou un trait, puis glisse.\nCe que dit le livre : « 2 Énoncé » en haut.",
  /* la barre des 3 temps est cachée : la consigne dit comment marquer l'angle cherché (sinon « Aide-moi à trouver » n'arrive jamais) */
  "Touche un point ou un trait, puis glisse.\nL'angle cherché : outil Angle, touche-le 3 fois."];
const HINT = {
  /* + HINT_B s'il y a une 🔍. Temps « 3 Chercher » (exercice 71, 10 décembre : « et là je suis perdu ») : la consigne dit quoi faire maintenant */
  get move() { let t = 0; try { t = tpOn() ? tpNow() : 0; } catch (e) { /* pas encore prêt (démarrage) */ } const c = Object.values(F.mk || {}).includes("c");
    const hid = noTp && onGuide && !G; return hid && !c && F.L.length > 1 ? MOVE_H[4] : (t === 3 || hid) && c ? MOVE_H[1] : t === 1 && F.L.length ? MOVE_H[2] : t === 2 && !c ? MOVE_H[3] : MOVE_H[0]; },
  point: "Touche la feuille : un point.",
  /* feuille vide : il n'y a pas encore de point à toucher (regard à froid du 10 décembre) */
  get seg() { return (F.P.length ? "Touche 2 points" : "Touche la feuille 2 fois") + " : un segment.\nIl s'arrête aux 2 points."; },
  get line() { return (F.P.length ? "Touche 2 points" : "Touche la feuille 2 fois") + " : une droite.\nElle continue des 2 côtés."; },
  angle: "Touche l'ouverture d'un angle,\nou 3 points : côté, sommet, côté.",
  perp: "Touche une droite, puis un point : la perpendiculaire passe par lui.",
  par: "Touche une droite, puis un point : la parallèle passe par lui.",
  name: "Touche un point pour changer sa lettre,\nou une droite pour lui donner un nom : (d).",
  del: "Touche un point ou un trait : il s'efface.\nLa flèche en haut à gauche le remet.",
};
const MORE = ["perp", "par", "name", "del"];
const HINT_B = "\n🔍 : voir les mesures cachées.";
/* seul le point choisi se glisse ; partout ailleurs, le doigt déplace la feuille (pas de point bougé sans le vouloir) */
function setFixed() { const fl = tool === "move" ? lineEnds(F.L.find(L => L.id === focusL)) : [];
  for (const p of F.P) { const e = E[p.n]; if (e && p.t !== "x") e.setAttribute({ fixed: !(tool === "move" && (p.n === focus || fl.includes(p.n))) }); } }
/* la consigne, et parfois un bouton qui va avec (« Autre lettre » juste après un point nouveau) */
let hintT = "";
/* act : un bouton à côté du texte ; une liste de boutons : en rangée sous le texte (message après le repérage : 2 lignes, puis les boutons) */
function say(t, act) { if (tour && !tourOwn) return; const h = $("#hint"); hintT = t; h.textContent = ""; h.classList.toggle("col", Array.isArray(act));
  const mk = a => { const b = document.createElement("button"); b.type = "button"; b.className = "act"; b.textContent = a.label; if (a.id) b.dataset.act = a.id; b.addEventListener("click", a.fn); return b; };
  if (Array.isArray(act)) { const tx = document.createElement("span"); tx.className = "ht"; tx.textContent = t; const r = document.createElement("span"); r.className = "hb"; act.forEach(a => r.append(mk(a))); h.append(tx, r); return; }
  h.textContent = t; if (act) h.append(" ", mk(act)); }
/* « Annuler » et « Remettre » en mots (Lexend n'a pas les flèches ↶ ↷ : elles s'affichaient mal sur l'iPhone) */
const doUndo = () => $("#undo").click(), doRedo = () => $("#redo").click();
/* le point n vient d'être posé : on propose de lui donner la lettre du livre */
let lastNew = null;
const newPt = n => (n && n === lastNew ? { label: "Autre lettre", fn: () => renOpen(n) } : null);
function ui() {
  document.querySelectorAll("[data-tool]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tool === tool)));
  $("#more").setAttribute("aria-pressed", String(MORE.includes(tool))); $("#more").setAttribute("aria-expanded", String(!$("#more-list").hidden));
  $("#all").setAttribute("aria-pressed", String(!!F.all));
  $("#undo").disabled = !H.length && !bubTool; $("#redo").disabled = !RE.length;
  menuUI(); startUI(); bubUI();
}
function setTool(t) { tool = t; sel = null; bubTool = false; angCb = null; parOnly = false; focus = null; focusL = null; if (valFor) valClose(); if (F.P.length === 0 && !F.ph && t !== "move") { startOff = true; startUI(); } renClose(); $("#more-list").hidden = true; setFixed(); say(HINT[t]); ui(); draw(); }
const nextName = () => { const used = new Set(F.P.map(p => p.n));
  /* la lettre d'après celle que l'adulte vient de choisir (E → F → G…), comme les lettres du livre */
  if (F.nx) { const s0 = F.nx.charCodeAt(0) - 65; for (let i = 1; i < 26; i++) { const n = String.fromCharCode(65 + ((s0 + i) % 26)); if (!used.has(n)) return n; } }
  for (let k = 0; k < 9; k++) for (let i = 0; i < 26; i++) { const n = String.fromCharCode(65 + i) + (k ? k : ""); if (!used.has(n)) return n; } return "P"; };
const newLid = () => { let i = 1; while (F.L.some(l => l.id === "l" + i)) i++; return "l" + i; };

/* ce qui est sous le doigt (en pixels) */
function hitPoint(p, r = 22) { let best = null, bd = r; for (const q of last.sc.pts) { const d = dist(p, q); if (d < bd) { bd = d; best = q.n; } } return best; }
/* la 🔍 : seulement un toucher dessus (elle est à plus de 6 px de tout point : toucher un point ne la prend jamais) */
function hitBadge(p) { return (last.badges || []).find(b => Math.abs(p.x - b.x) < b.w / 2 + 4 && Math.abs(p.y - b.y) < b.h / 2 + 4) || null; }
function hitFig(p) { const fs = (last.figs || []).filter(f => p.x > f.x1 - 14 && p.x < f.x2 + 14 && p.y > f.y1 - 14 && p.y < f.y2 + 14); return fs.sort((a, b) => (a.x2 - a.x1) * (a.y2 - a.y1) - (b.x2 - b.x1) * (b.y2 - b.y1))[0] || null; }
function hitMeas(p) { const m = last.res && last.res.meas.find(m => Math.abs(p.x - m.x) < m.w / 2 + 6 && Math.abs(p.y - m.y) < m.h / 2 + 6); return m || null; }
/* au doigt, un trait se prend à 24 px (≈ 4 mm, décidé au labo des gestes : labo-gestes.md section 10) ; à la souris, 14 px.
   Avant, 14 px au doigt aussi : un toucher à 15 px d'une droite posait un point libre, et 2 comme ça traçaient une 2e droite
   presque collée à la 1re (vidéo de la tablette, 10 décembre). */
let ptrType = "mouse";
function hitLine(p, r = ptrType === "touch" ? 24 : 14) {
  let best = null, bd = r;
  for (const L of last.sc.lines) { const s = drawnSeg(L), dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p.x - s.a.x) * dx + (p.y - s.a.y) * dy) / l2)), d = Math.hypot(s.a.x + t * dx - p.x, s.a.y + t * dy - p.y); if (d < bd) { bd = d; best = L; } }
  return best;
}
function hitCross(p, r = 18) {
  const S = last.sc.lines.map(L => ({ L, s: drawnSeg(L) })); let best = null, bd = r;
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
    const a = S[i].s, b = S[j].s, d1 = { x: a.b.x - a.a.x, y: a.b.y - a.a.y }, d2 = { x: b.b.x - b.a.x, y: b.b.y - b.a.y }, den = d1.x * d2.y - d1.y * d2.x; if (Math.abs(den) < 1e-9) continue;
    const t = ((b.a.x - a.a.x) * d2.y - (b.a.y - a.a.y) * d2.x) / den, u = ((b.a.x - a.a.x) * d1.y - (b.a.y - a.a.y) * d1.x) / den; if (t < 0 || t > 1 || u < 0 || u > 1) continue;
    const X = { x: a.a.x + t * d1.x, y: a.a.y + t * d1.y }, d = dist(X, p); if (d < bd) { bd = d; best = [S[i].L.id, S[j].L.id]; }
  }
  return best;
}
/* un point là où on touche : un point déjà là, sinon au croisement, sinon sur un trait, sinon libre */
function pointAt(p) {
  const h = hitPoint(p); if (h) { lastNew = null; return h; }
  const n = nextName(), c = hitCross(p); lastNew = n;
  if (c && !F.P.some(q => q.t === "x" && [q.a, q.b].sort().join() === c.slice().sort().join())) { F.P.push({ n, t: "x", a: c[0], b: c[1] }); return n; }
  const u = usr(p.x, p.y), L = hitLine(p);
  if (L) F.P.push({ n, t: "o", l: L.id, x: +u.x.toFixed(3), y: +u.y.toFixed(3) }); else F.P.push({ n, t: "f", x: +u.x.toFixed(3), y: +u.y.toFixed(3) });
  return n;
}
/* le point n est-il sur la droite lid ? */
function onL(n, lid) { const L = F.L.find(l => l.id === lid), P = F.P.find(q => q.n === n); if (!L || !P) return false;
  if (L.p === n || L.q === n || L.via === n || (P.t === "o" && P.l === lid) || (P.t === "x" && (P.a === lid || P.b === lid))) return true;
  /* et ce que l'écran sait (un point exactement sur le trait) */
  const S = last.sc && last.sc.lines.find(m => m.id === lid); return !!(S && S.on.includes(n)); }
/* tout ce qui bouge quand n bouge (les traits par lui, les points posés dessus, les croisements…) */
function deps(n) {
  const s = new Set([n]); let more = true;
  while (more) { more = false;
    for (const L of F.L) if (!s.has(L.id) && (s.has(L.p) || s.has(L.q) || s.has(L.of) || s.has(L.via))) { s.add(L.id); more = true; }
    for (const K of F.lk || []) if (!s.has(K.id) && (s.has(K.v) || s.has(K.a) || s.has(K.ref) || s.has(K.p))) { s.add(K.id); more = true; }
    for (const P of F.P) { if (s.has(P.n)) continue; const pin = F.L.find(L => L.via && L.pin === P.n);
      if ((P.t === "o" && s.has(P.l)) || (P.t === "x" && (s.has(P.a) || s.has(P.b))) || (pin && (s.has(pin.via) || s.has(pin.p === P.n ? pin.q : pin.p)))) { s.add(P.n); more = true; } } }
  return s;
}
const isPinned = n => F.L.some(L => L.via && L.pin === n);
const lockOf = n => (F.lk || []).find(K => K.b === n);
const U = n => ({ x: E[n].X(), y: E[n].Y() });
/* tenir la mesure du livre : un côté de l'angle tourne autour du sommet jusqu'à la mesure, puis la garde quand on bouge la figure.
   Le côté qui tourne : un trait dont le sommet est un bout, l'autre bout libre (ou posé sur un trait) et qui ne fait pas bouger le reste de l'angle.
   Rend faux si aucun côté ne peut tourner (il tient déjà à d'autres traits, ou à d'autres mesures du livre) : la figure garde alors sa forme. */
function lockAng(key, val, only) {
  unlockKey(key);
  const a = [...last.at, ...bigs(last.sc, last.at)].find(q => q.key === key); if (!a || !E[a.v]) return false;
  const cands = [[a.n1, a.n2, a.l2], [a.n2, a.n1, a.l1]];
  if (only === undefined || only < 2) for (const [fix, mov, lm] of only === undefined ? cands : [cands[only]]) {
    if (!E[fix] || !E[mov]) continue;
    const L = F.L.find(l => l.id === lm); if (!L || L.via || L.k === "perp" || L.k === "par" || (L.p !== a.v && L.q !== a.v) || dirHeld(lm)) continue;
    const qn = L.p === a.v ? L.q : L.p, Q = F.P.find(p => p.n === qn);
    /* (un point qui tourne déjà pour une autre mesure peut tourner pour celle-ci : il va au croisement des 2 demi-droites, comme au compas) */
    if (!Q || (Q.t !== "f" && Q.t !== "o") || isPinned(qn) || (lockOf(qn) && Q.t !== "o") || !E[qn]) continue;
    const V = U(a.v), A = U(fix), Qp = U(qn), M = U(mov);
    if ((Qp.x - V.x) * (M.x - V.x) + (Qp.y - V.y) * (M.y - V.y) <= 0) continue;
    const dq = deps(qn); if (dq.has(a.v) || dq.has(fix)) continue;
    const t1 = Math.atan2(A.y - V.y, A.x - V.x), t2 = Math.atan2(Qp.y - V.y, Qp.x - V.x); let d = t2 - t1; while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI;
    const deg = (d >= 0 ? 1 : -1) * val, th = t1 + deg * RAD, r = Math.hypot(Qp.x - V.x, Qp.y - V.y);
    let i = 1; while ((F.lk || []).some(K => K.id === "k" + i)) i++; const id = "k" + i;
    (F.lk = F.lk || []).push({ id, key, v: a.v, a: fix, b: qn, deg, was: { t: Q.t, l: Q.l } });
    if (Q.t === "f") Object.assign(Q, { t: "o", l: id, x: +(V.x + r * Math.cos(th)).toFixed(3), y: +(V.y + r * Math.sin(th)).toFixed(3) });
    else { const m = Q.l; delete Q.l; delete Q.x; delete Q.y; Object.assign(Q, { t: "x", a: m, b: id }); }
    return true;
  }
  /* le sommet est un croisement (une sécante coupe une droite) : aucun côté ne tourne autour de lui ; c'est une des 2 droites qui tourne
     autour d'un de ses bouts, et garde ensuite son angle avec l'autre (le croisement glisse) */
  if (a.l1 === a.l2 || !E[a.n1] || !E[a.n2] || !E[a.l1] || !E[a.l2]) return false;
  const V = U(a.v), r1 = U(a.n1), r2 = U(a.n2), u1 = { x: r1.x - V.x, y: r1.y - V.y }, u2 = { x: r2.x - V.x, y: r2.y - V.y };
  const ps = Math.atan2(u1.x * u2.y - u1.y * u2.x, u1.x * u2.x + u1.y * u2.y), want = (ps >= 0 ? 1 : -1) * val * RAD;
  const dcs = [];
  for (const [lm, ref, um, ur] of [[a.l2, a.l1, u2, u1], [a.l1, a.l2, u1, u2]]) { const L = F.L.find(l => l.id === lm); if (!L) continue;
    /* la demi-droite qui tourne, vue depuis le côté fixe : à +want (ou -want) ; puis dans le sens de la droite (point1 → point2) */
    const dm = dirV(lm), dr = dirV(ref), s2 = um.x * dm.x + um.y * dm.y < 0 ? -1 : 1, s1 = ur.x * dr.x + ur.y * dr.y < 0 ? -1 : 1;
    const thR = Math.atan2(s1 * dr.y, s1 * dr.x), thM = thR + (lm === a.l2 ? want : -want) + (s2 < 0 ? Math.PI : 0);
    const deg = (thM - Math.atan2(dr.y, dr.x)) / RAD;
    dcs.push([L, ref, L.p, L.q, deg], [L, ref, L.q, L.p, deg]); }
  /* une droite du livre dite parallèle tourne en dernier : c'est plutôt la sécante qui tourne (comme quand on trace la figure) */
  const inPar = L => (F.par || []).some(pr => pr.includes(L.id)) ? 1 : 0; dcs.sort((x, y) => inPar(x[0]) - inPar(y[0]));
  for (const [L, ref, fe, me, deg] of only === undefined ? dcs : [dcs[only - 2]].filter(Boolean)) {
    /* seulement à un vrai croisement : si le sommet est un bout de la droite qui tourne, c'est un côté qui tourne (plus haut), pas ça */
    if (L.p === a.v || L.q === a.v || !dirLock("dir", L, ref, fe, me, deg, { key, v: a.v })) continue;
    /* on vérifie sur la figure : la mesure doit y être (sinon on lâche, la mesure restera en pointillés) */
    build(); const g = [...last.at, ...bigs(last.sc, last.at)].find(q => q.key === key), rd = g && (g.read !== undefined ? g.read : g.val);
    if (rd !== undefined && rd !== null && Math.abs(rd - val) <= 0.5) return true;
    unlock(F.lk.find(K => K.key === key && K.t === "dir")); build();
  }
  return false;
}
/* lâcher une mesure tenue : le point qui tournait redevient ce qu'il était, là où il est */
function unlock(K) {
  const Q = F.P.find(p => p.n === K.b);
  if (Q) { const e = E[Q.n], x = e && okPt(e) ? +e.X().toFixed(3) : Q.x, y = e && okPt(e) ? +e.Y().toFixed(3) : Q.y;
    if (Q.t === "o" && Q.l === K.id) Object.assign(Q, { t: "f", x, y }), delete Q.l;
    else if (Q.t === "x" && (Q.a === K.id || Q.b === K.id)) { const m = Q.a === K.id ? Q.b : Q.a; delete Q.a; delete Q.b; Object.assign(Q, { t: "o", l: m, x, y }); } }
  F.lk = (F.lk || []).filter(k => k !== K); if (!F.lk.length) delete F.lk;
}
/* tenir toutes les mesures du livre à la fois : chaque mesure a 2 côtés qui peuvent tourner ; on cherche le choix qui en tient le plus
   (dans un triangle : 35° en A et 32° en B tiennent ensemble si c'est C qui tourne pour les deux ; pas si B tourne pour A).
   Une mesure qui ne peut pas tenir garde son nombre, avec son arc en pointillés (le triangle « pas traçable »). */
function holdAll() {
  for (const K of (F.lk || []).slice()) unlock(K); build();
  F.par = (F.par || []).filter(pr => pr.every(id => F.L.some(L => L.id === id))); if (!F.par.length) delete F.par;
  const want = Object.entries(F.val || {}).filter(([, v]) => typeof v === "number");
  /* chaque fait du livre a ses façons d'être tenu : une parallèle 4 (quelle droite tourne, autour de quel bout), une mesure 2 (quel côté tourne) */
  const items = [...(F.par || []).map((pr, i) => ({ n: 4, f: o => lockPar(i, o) })), ...want.map(([k, v]) => ({ n: 6, f: o => lockAng(k, v, o) }))];
  if (!items.length) return;
  /* on essaie les choix (64 au plus ; au-delà, les derniers prennent le premier qui marche) et on garde celui qui tient le plus de faits */
  /* (1er essai : pour chaque fait, la 1re façon qui marche ; c'est presque toujours assez. Les autres choix : 400 ms au plus, une tablette lente
     refait la figure en 30 ms, et un fait impossible les essaierait tous) */
  let tot = 1, nb = 0; while (nb < items.length && tot * items[nb].n <= 64) tot *= items[nb++].n;
  const base = snap(), t0 = performance.now(); let best = null;
  for (let m = -1; m < tot && (m < 0 || performance.now() - t0 < 400); m++) {
    F = JSON.parse(base); build(); let held = 0, r = m; const hm = [];
    items.forEach((it, i) => { let o; if (m >= 0 && i < nb) { o = r % it.n; r = Math.floor(r / it.n); } const h = it.f(o); hm.push(h ? 1 : 0); if (h) { held++; build(); } });
    /* à égalité, on garde les faits donnés en premier (le dernier tapé est celui qui ne tient pas : « le livre dit 50°, la figure fait 113° ») */
    const key = hm.join("");
    if (!best || held > best.held || (held === best.held && key > best.key)) best = { held, key, f: snap() };
    if (held === items.length) break;
  }
  F = JSON.parse(best.f); build();
}
/* la droite lid est-elle tenue parallèle (par le livre) ? sa direction est-elle déjà tenue (parallèle, ou angle avec une autre droite) ? */
const parHeld = lid => (F.lk || []).some(K => K.t === "par" && K.line === lid);
const dirHeld = lid => (F.lk || []).some(K => (K.t === "par" || K.t === "dir") && K.line === lid);
const dirV = id => { const e = E[id]; return { x: e.point2.X() - e.point1.X(), y: e.point2.Y() - e.point1.Y() }; };
/* tourner la droite L autour de son bout fe pour que sa direction soit à deg de celle de ref ; le bout me glisse ensuite sur cette direction.
   Rend faux si me ne peut pas (il tient déjà à autre chose) ; sinon ajoute la contrainte (t, et les champs de extra) */
function dirLock(t, L, ref, fe, me, deg, extra = {}) {
  if (L.via || L.k === "perp" || L.k === "par" || dirHeld(L.id) || !L.q || !E[fe] || !E[me] || !E[ref] || ref === L.id) return false;
  const Q = F.P.find(p => p.n === me); if (!Q || (Q.t !== "f" && Q.t !== "o") || isPinned(me) || lockOf(me)) return false;
  const dm = deps(me); if (dm.has(ref) || dm.has(fe)) return false;
  if (Q.t === "o") { const m = F.L.find(l => l.id === Q.l); if (!m || m.id === ref || m.id === L.id || famOf(m.id, ref)) return false; }
  const d0 = dirV(ref), n0 = Math.hypot(d0.x, d0.y); if (n0 < 1e-9) return false;
  const th = Math.atan2(d0.y, d0.x) + deg * RAD, d = { x: Math.cos(th), y: Math.sin(th) };
  const A = U(fe), B = U(me), r = Math.hypot(B.x - A.x, B.y - A.y), sg = (B.x - A.x) * d.x + (B.y - A.y) * d.y < 0 ? -1 : 1;
  let k = 1; while ((F.lk || []).some(K => K.id === "k" + k)) k++; const id = "k" + k;
  (F.lk = F.lk || []).push({ id, t, ref, line: L.id, p: fe, b: me, deg, ...extra, was: { t: Q.t, l: Q.l } });
  if (Q.t === "f") Object.assign(Q, { t: "o", l: id, x: +(A.x + sg * r * d.x).toFixed(3), y: +(A.y + sg * r * d.y).toFixed(3) });
  else { const m = Q.l; delete Q.l; delete Q.x; delete Q.y; Object.assign(Q, { t: "x", a: m, b: id }); }
  return true;
}
/* deux droites de la même famille de parallèles construites (l'une tracée « Parallèle » depuis l'autre) : déjà parallèles */
const sameFam = (a, b) => F.L.some(L => L.k === "par" && ((L.id === a && L.of === b) || (L.id === b && L.of === a)));
const famOf = (a, b) => parFams().some(f => f.includes(a) && f.includes(b));
/* tenir la parallèle i du livre : une des 2 droites tourne autour d'un de ses bouts jusqu'à être parallèle à l'autre, et le reste quand on bouge.
   only : 0..3 = (quelle droite) × (quel bout reste) ; rend faux si aucune ne peut (ses bouts tiennent déjà à d'autres traits) */
function lockPar(i, only) {
  const pr = F.par[i]; if (!pr) return false;
  if (sameFam(pr[0], pr[1])) return true;
  const opts = [];
  for (const [h, ref] of [[pr[1], pr[0]], [pr[0], pr[1]]]) { const L = F.L.find(l => l.id === h); if (!L) continue; opts.push([L, ref, L.p, L.q], [L, ref, L.q, L.p]); }
  for (const [L, ref, fe, me] of only === undefined ? opts : [opts[only]].filter(Boolean)) if (dirLock("par", L, ref, fe, me, 0)) return true;
  return false;
}
function unlockKey(key) { for (const K of (F.lk || []).filter(k => k.key === key)) unlock(K); }
/* le trait [ab] (ou la droite) qu'on vient de tracer passe tout près d'un point déjà là (à 10 px) : on le fait passer exactement par lui.
   (le 8 décembre, la droite (HG) passait « à l'œil » par J : l'appli ne le savait pas, et l'angle HJE ne se choisissait pas) */
function thru(L) {
  const sc = scene(), P = Object.fromEntries(sc.pts.map(q => [q.n, q])), A = P[L.p], B = P[L.q]; if (!A || !B) return "";
  const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy); if (len < 20) return "";
  let c = null, bd = 10;
  for (const q of sc.pts) { if (q.n === L.p || q.n === L.q) continue;
    const t = ((q.x - A.x) * dx + (q.y - A.y) * dy) / len, d = Math.abs((q.x - A.x) * dy - (q.y - A.y) * dx) / len;
    if (d < bd && (L.k === "line" || (t > 12 && t < len - 12))) { bd = d; c = q.n; } }
  if (!c) return "";
  const C = F.P.find(q => q.n === c), U = n => ({ x: E[n].X(), y: E[n].Y() });
  /* 1. le point est libre (et ne dépend pas du trait) : on le pose sur le trait */
  if (C.t === "f" && !isPinned(c)) { const dc = deps(c); if (!dc.has(L.p) && !dc.has(L.q)) {
    const a = U(L.p), b = U(L.q), cc = U(c), vx = b.x - a.x, vy = b.y - a.y, k = ((cc.x - a.x) * vx + (cc.y - a.y) * vy) / (vx * vx + vy * vy);
    Object.assign(C, { t: "o", l: L.id, x: +(a.x + k * vx).toFixed(3), y: +(a.y + k * vy).toFixed(3), was: "f" }); return c; } }
  /* 2. le point est sur un autre trait : il devient le croisement des deux (il bouge de quelques pixels au plus) */
  if (C.t === "o") { const dc = deps(c); if (!dc.has(L.p) && !dc.has(L.q)) { const m = C.l; delete C.l; delete C.x; delete C.y; Object.assign(C, { t: "x", a: m, b: L.id, was: "o" }); return c; } }
  /* 3. sinon un bout libre du trait tourne autour de l'autre bout pour passer par le point, et glisse ensuite sur cette droite
     (un bout déjà posé sur un trait va au croisement de ce trait et de la droite qui passe par le point) */
  for (const [e, o] of [[L.q, L.p], [L.p, L.q]]) {
    const Pe = F.P.find(q => q.n === e); if ((Pe.t !== "f" && Pe.t !== "o") || isPinned(e)) continue;
    const de = deps(e); if (de.has(c) || de.has(o)) continue;
    const a = U(o), b = U(e), cc = U(c), r = Math.hypot(b.x - a.x, b.y - a.y), ux = cc.x - a.x, uy = cc.y - a.y, n = Math.hypot(ux, uy); if (n < 1e-9) continue;
    const sg = (b.x - a.x) * ux + (b.y - a.y) * uy < 0 ? -1 : 1;
    if (Pe.t === "f") Object.assign(Pe, { x: +(a.x + sg * r * ux / n).toFixed(3), y: +(a.y + sg * r * uy / n).toFixed(3) }); L.via = c; L.pin = e; return c;
  }
  return "";
}
/* changer la lettre d'un point : les traits et les angles coloriés suivent */
function rename(o, n) {
  F.P.forEach(p => { if (p.n === o) p.n = n; });
  F.L.forEach(L => { if (L.p === o) L.p = n; if (L.q === o) L.q = n; if (L.via === o) L.via = n; if (L.pin === o) L.pin = n; });
  const rk = obj => { const r = {}; for (const [k, v] of Object.entries(obj || {})) { const [V, a, b] = k.split("|").map(x => (x === o ? n : x)); r[V + "|" + [a, b].sort().join("|")] = v; } return r; };
  F.mk = rk(F.mk); if (F.val) F.val = rk(F.val);
  if (F.an) F.an = rk(F.an); if (F.ans) F.ans = rk(F.ans); if (F.chk) F.chk = rk(F.chk);
  for (const K of F.lk || []) { for (const f of ["v", "a", "b", "p"]) if (K[f] === o) K[f] = n; if (K.key) K.key = Object.keys(rk({ [K.key]: 1 }))[0]; }
  if (focus === o) focus = n;
  if (sel === o) sel = n; else if (sel && sel.p === o) sel.p = n; else if (sel && sel.ang) sel.ang = sel.ang.map(x => (x === o ? n : x));
}
/* effacer un point ou un trait, et tout ce qui en dépend (points posés dessus, croisements, perpendiculaires et parallèles tracées depuis lui) */
function erase(what) {
  /* une mesure tenue dont le sommet, un côté ou le point qui tourne s'en va : lâchée d'abord (le point reste où il est) */
  { const dw = deps(what); for (const K of (F.lk || []).slice()) if ([K.v, K.a, K.b, K.p, K.ref, K.line].some(x => x && dw.has(x))) unlock(K); }
  const gone = new Set([what]); let more = true;
  while (more) { more = false;
    for (const L of F.L) if (!gone.has(L.id) && (gone.has(L.p) || gone.has(L.q) || gone.has(L.of))) { gone.add(L.id); more = true; }
    for (const P of F.P) {
      if (gone.has(P.n)) continue;
      /* un point qui était là avant le trait (posé dessus parce que le trait passait par lui) reste, libre ; pareil pour un croisement créé ainsi */
      if (P.was && okPt(E[P.n]) && ((P.t === "o" && gone.has(P.l)) || (P.t === "x" && (gone.has(P.a) || gone.has(P.b))))) { const e = E[P.n], o = P.t === "x" && (gone.has(P.a) ? P.b : P.a);
        if (P.t === "x" && !gone.has(o)) Object.assign(P, { t: "o", l: o, x: +e.X().toFixed(3), y: +e.Y().toFixed(3) }); else Object.assign(P, { t: "f", x: +e.X().toFixed(3), y: +e.Y().toFixed(3) });
        delete P.a; delete P.b; if (P.t === "f") delete P.l; delete P.was; continue; }
      if ((P.t === "o" && gone.has(P.l)) || (P.t === "x" && (gone.has(P.a) || gone.has(P.b)))) { gone.add(P.n); more = true; } } }
  F.P = F.P.filter(p => !gone.has(p.n)); F.L = F.L.filter(L => !gone.has(L.id));
  /* le point par où passait un trait est effacé : le trait reste, son bout redevient libre */
  for (const L of F.L) if (gone.has(L.via)) { delete L.via; delete L.pin; }
  for (const k of Object.keys(F.mk)) if (k.split("|").some(x => gone.has(x.replace(/[+-]$/, "")))) delete F.mk[k];
  if (F.val) for (const k of Object.keys(F.val)) if (k.split("|").some(x => gone.has(x.replace(/[+-]$/, "")))) delete F.val[k];
  if (F.an) for (const k of Object.keys(F.an)) if (k.split("|").some(x => gone.has(x.replace(/[+-]$/, "")))) delete F.an[k];
  for (const o of [F.ans, F.chk]) if (o) for (const k of Object.keys(o)) if (k.split("|").some(x => gone.has(x.replace(/[+-]$/, "")))) delete o[k];
  if (F.par) { F.par = F.par.filter(pr => !pr.some(id => gone.has(id))); if (!F.par.length) delete F.par; }
  if (gone.has(focus)) focus = null;
  return gone.size;
}
/* la petite fenêtre « nouvelle lettre » (en haut : le clavier du téléphone prend le bas) */
let renFor = null;
/* les lettres libres en boutons : un toucher suffit, le clavier ne s'ouvre pas (il cacherait la figure) ; le champ reste pour H' ou A1 */
function renOpen(n) { renFor = n; renL = null; $("#ren").classList.remove("ln"); $("#ren-lab").innerHTML = 'Nouvelle lettre pour <b id="ren-o"></b> :'; $("#ren-o").textContent = isUnk(n) || isHid(n) ? "ce point" : n; $("#ren-msg").textContent = ""; const i = $("#ren-in"); i.value = "";
  const used = new Set(F.P.map(p => p.n)), ch = $("#ren-chips"); ch.innerHTML = "";
  /* toutes les lettres, toujours à la même place ; une lettre déjà prise (en pointillés) s'échange (E2 bis : l'appli a nommé les points repérés
     A, B, C… ; le livre dit peut-être A pour celui qu'elle a appelé C) */
  for (let k = 0; k < 26; k++) { const L = String.fromCharCode(65 + k); if (L === n) continue;
    const b = document.createElement("button"); b.type = "button"; b.textContent = L; if (used.has(L)) { b.className = "used"; b.setAttribute("aria-label", `${L} (échanger avec ${isUnk(n) || isHid(n) ? "ce point" : n})`); }
    b.addEventListener("click", () => { if (ghost()) return; i.value = L; renOk(); }); ch.append(b); }
  const f = $("#ren"); f.style.top = ""; f.hidden = false; renT = performance.now(); renSpot(n); draw(); }
/* la fenêtre ne cache jamais le point qu'on renomme : on la met dans l'autre moitié de l'écran ;
   si elle le cache encore (petit téléphone), la feuille glisse pour amener le point juste à côté d'elle */
function renSpot(n) { spotFor($("#ren"), n); }
function spotFor(f, n) {
  const P = last.sc && last.sc.pts.find(q => q.n === n); if (!P) return;
  const r0 = box.getBoundingClientRect(), y = P.y + r0.top, hid = (t, b) => y > t - 26 && y < b + 26;
  let r = f.getBoundingClientRect(); if (!hid(r.top, r.bottom)) return;
  const hb = $("#hint").getBoundingClientRect(), t2 = hb.top - r.height - 8;
  if (t2 > r.top + 40 && !hid(t2, t2 + r.height)) { f.style.top = t2 + "px"; return; }
  /* la place libre au-dessus ou en dessous de la fenêtre (entre les boutons du haut et la consigne) */
  const fa = freeArea(), up = [fa.top + r0.top, r.top], dn = [r.bottom, hb.top], g = dn[1] - dn[0] >= up[1] - up[0] ? dn : up;
  const to = (g[0] + g[1]) / 2, dy = (to - y) / board.unitY, bb = board.getBoundingBox();
  renPan = renPan || bb; board.setBoundingBox([bb[0], bb[1] + dy, bb[2], bb[3] + dy], false);
}
let renPan = null;
/* la fenêtre de la mesure grandit (un message plus long) : la figure se remet dans la place qui reste */
let valH = 0;
const valRO = () => { const f = $("#val"); if (f && window.ResizeObserver) new ResizeObserver(() => { const h = f.offsetHeight;
  if (!f.hidden && valFor && Math.abs(h - valH) > 4) { valH = h; valPlace(f, valFor.v); draw(); } else valH = h; }).observe(f); };
if (document.readyState === "loading") addEventListener("DOMContentLoaded", valRO); else valRO();
/* la fenêtre s'ouvre sous le doigt qui vient de toucher le point : le « clic » que le navigateur envoie juste après le toucher
   tomberait sur une lettre (C devenait Q tout seul). Pendant 400 ms, la fenêtre ne prend aucun toucher. */
let renT = 0;
const ghost = () => performance.now() - renT < 400;
/* le nom d'une droite : (d), (d'), (∆)… en boutons ; un nom déjà pris (en pointillés) s'échange ; « Sans nom » l'enlève */
let renL = null;
const LNMS = ["d", "d'", "d''", "d1", "d2", "d3", "∆", "∆'"];
function renOpenL(id) { const L = F.L.find(l => l.id === id); if (!L) return; renFor = null; renL = id; const f = $("#ren"); f.classList.add("ln");
  $("#ren-lab").textContent = L.nm ? `Nom de la droite (${L.nm}) :` : "Nom de cette droite :"; $("#ren-msg").textContent = "";
  const used = new Set(F.L.filter(l => l !== L && l.nm).map(l => l.nm)), ch = $("#ren-chips"); ch.innerHTML = "";
  for (const v of [...LNMS.filter(v => v !== L.nm), ...(L.nm ? [""] : [])]) { const b = document.createElement("button"); b.type = "button"; b.textContent = v ? `(${v})` : "Sans nom";
    if (!v) b.className = "wide"; else if (used.has(v)) { b.className = "used"; b.setAttribute("aria-label", `(${v}) (échanger)`); }
    b.addEventListener("click", () => { if (!ghost()) lnSet(v); }); ch.append(b); }
  f.style.top = ""; f.hidden = false; renT = performance.now(); draw(); }
function lnSet(v) { const L = F.L.find(l => l.id === renL); if (!L) { renClose(); return; } push();
  const o = v ? F.L.find(l => l !== L && l.nm === v) : null, was = L.nm;
  if (v) L.nm = v; else delete L.nm; if (o) { if (was) o.nm = was; else delete o.nm; }
  renClose(); build(); say(!v ? "La droite n'a plus de nom." : o ? `Les 2 droites ont échangé leur nom.\nCelle-ci s'appelle (${v}).` : `Cette droite s'appelle (${v}).`); }
function renClose() { renFor = null; renL = null; const f = $("#ren"); if (f) { f.hidden = true; f.classList.remove("ln"); $("#ren-in").blur(); }
  /* la feuille avait glissé pour montrer le point : elle revient où elle était */
  if (renPan) { board.setBoundingBox(renPan, false); renPan = null; } draw(); }
function renOk() {
  let v = $("#ren-in").value.trim().replace(/′/g, "'"); v = v.charAt(0).toUpperCase() + v.slice(1);
  if (!/^[A-Z][0-9']{0,2}$/.test(v)) { $("#ren-msg").textContent = "Une lettre de A à Z (avec un chiffre ou ' si tu veux)."; return; }
  if (v === renFor) { renClose(); return; }
  const o = renFor;
  /* une lettre déjà prise s'échange ; si ce point n'avait pas de lettre, c'est l'autre qui n'en a plus (entouré : à toucher) */
  /* (un croisement sans lettre du livre est une poignée invisible : l'autre point ne doit pas devenir invisible, il est entouré) */
  if (F.P.some(p => p.n === v)) { push(); const o2 = isHid(o) ? unkName(new Set(F.P.map(p => p.n))) : o; rename(v, "§"); rename(o, v); rename("§", o2); renClose(); build();
    say(isUnk(o) || isHid(o) ? `Ce point s'appelle ${v}.\nL'ancien ${v} n'a plus de lettre : touche-le (rond en pointillés).` : `${o} et ${v} ont échangé leur lettre.\n${v} est là où était ${o}.`); return; }
  push(); rename(o, v); if (/^[A-Z]$/.test(v)) F.nx = v; renClose(); build();
  const un = F.P.filter(p => isUnk(p.n)).length;
  say(`${isUnk(o) || isHid(o) ? "Ce point" : o} s'appelle maintenant ${v}.` + (typeof sel === "string" ? ` Touche le 2e point.` : "") + (un ? `\nEncore ${un} point${un > 1 ? "s" : ""} sans lettre (en pointillés).` : /^[A-Z]$/.test(v) ? `\nLe point d'après : ${nextName()}.` : ""));
}
/* ---------- la mesure du livre (« On sait ») : toucher une mesure, taper le nombre (E3, retour du 8 décembre : « je ne savais pas comment modifier les valeurs ») ---------- */
let valFor = null, valS = "", valN = "";
const angName = a => angSay(a.n1, a.v, a.n2);
function valOpen(a, adult) { if (!a) return; renClose(); const ans = !adult && F.mk[a.key] === "c";
  valFor = { key: a.key, v: a.v, nm: angName(a), read: a.read !== undefined ? a.read : a.val, ans };
  const gv = F.val && F.val[a.key], av = ansOf(a.key); valS = ans ? (av !== null ? String(av) : "") : typeof gv === "number" ? String(gv) : ""; valN = (F.an && F.an[a.key]) || ""; valAbc(false);
  /* sur l'angle « ? » : l'élève écrit SA réponse (T5) ; la mesure lue sur la figure n'est pas montrée (ce n'est pas une preuve) */
  $("#val").classList.toggle("ans", ans); $("#val-t").textContent = ans ? "ta réponse" : "la mesure du livre"; $("#val-rs").hidden = ans;
  $('#val-keys [data-k="?"]').style.visibility = ans ? "hidden" : ""; $("#val-ab").hidden = ans; $("#val-chk").hidden = !ans; $("#val-ok").textContent = ans ? "Écrire" : "OK";
  $("#val-o").textContent = valFor.nm; $("#val-r").textContent = valFor.read + "°"; const c = ans ? chkOf(a.key) : null;
  $("#val-msg").textContent = ans && !valS ? "Tape ta réponse, puis « Vérifier » (ou « Écrire » : tu vérifieras plus tard)." : c && !c.ok ? "Pas encore juste : change ta réponse, puis « Vérifier »." : "";
  $("#val-del").innerHTML = ans ? 'Effacer<span class="lg"> ma réponse</span>' : "Enlever"; $("#val-del").setAttribute("aria-label", ans ? "Effacer ma réponse" : "Enlever");
  $("#val-del").hidden = ans ? av === null : !(F.val && F.val[a.key] !== undefined) && F.mk[a.key] !== "c" && !valN; valShow();
  const f = $("#val"); f.style.top = ""; f.hidden = false; renT = performance.now(); valPlace(f, a.v); draw(); }
/* petit écran (moins de 700 px de haut : téléphone, téléphone couché, tablette dans l'appli) : la fenêtre se fait compacte
   (chiffres sur 2 rangées) et se pose en bas (debout) ou à droite (couché), sur la barre d'outils et la consigne, qui ne servent pas
   pendant qu'on écrit ; le résumé se cache (les mesures du livre sont écrites sur la figure) ; la figure entière va dans la place
   qui reste (remise comme avant à la fermeture). Sinon : la fenêtre en haut, la figure entière dessous, au-dessus de la consigne
   (pas assez de place : la feuille glisse seulement pour montrer le sommet, spotFor). */
function valPlace(f, v) {
  const W = innerWidth, H = innerHeight, cmp = H < 700, side = cmp && W >= 600 && W > H * 1.3;
  f.classList.toggle("cmp", cmp); f.classList.toggle("side", side); f.classList.toggle("low", cmp && !side);
  document.documentElement.classList.add("val-on");
  const r = f.getBoundingClientRect(), r0 = box.getBoundingClientRect(), fa = freeArea();
  /* la place de la figure : à gauche de la fenêtre (couché), au-dessus (en bas), sinon en dessous (fenêtre en haut, jusqu'à la consigne) */
  const g = side ? { x1: 36, x2: r.left - r0.left - 28, y1: fa.top + 24, y2: fa.bot - 24 } : cmp ? { x1: 36, x2: fa.W - 36, y1: fa.top + 24, y2: r.top - r0.top - 24 }
    : { x1: 36, x2: fa.W - 36, y1: r.bottom - r0.top + 24, y2: fa.bot - 24 };
  const b = ptsBox(F.P.map(p => p.n)); if (!b || g.x2 - g.x1 < 60 || g.y2 - g.y1 < 100) { if (!cmp) spotFor(f, v); return; }
  /* déjà toute dans la place qui reste : on ne bouge rien */
  const bb = board.getBoundingBox(), sx = x => (x - bb[0]) * board.unitX, sy = y => (bb[1] - y) * board.unitY;
  if (sx(b.x1) >= g.x1 && sx(b.x2) <= g.x2 && sy(b.y2) >= g.y1 && sy(b.y1) <= g.y2) return;
  const aw = g.x2 - g.x1, ah = g.y2 - g.y1, bw = Math.max(b.x2 - b.x1, 0.5), bh = Math.max(b.y2 - b.y1, 0.5);
  const u = Math.min(aw / bw, ah / bh, 420), L = b.x1 - (g.x1 + (aw - bw * u) / 2) / u, T = b.y2 + (g.y1 + (ah - bh * u) / 2) / u;
  renPan = renPan || bb; board.setBoundingBox([L, T, L + fa.W / u, T - fa.H / u], false);
}
/* ---------- la réponse de l'élève (T5 : les 4 états d'un angle : donné, à trouver, ma réponse, vérifiée) ----------
   F.ans[clé] = sa réponse ; F.chk[clé] = {ok, a (la réponse vérifiée), g (les données du livre à ce moment), n (essais pas encore justes)} */
let onCheck = null;
const ansOf = k => F.ans && typeof F.ans[k] === "number" ? F.ans[k] : null;
const dataSig = () => JSON.stringify([Object.values(F.val || {}).sort(), (F.par || []).length]);
/* une vérification ne vaut que pour cette réponse et ces données (l'adulte a changé une mesure du livre : à revérifier) */
const chkOf = k => { const c = F.chk && F.chk[k]; return c && c.a === ansOf(k) && c.g === dataSig() ? c : null; };
function ansDrop(k) { for (const o of ["ans", "chk"]) if (F[o]) { delete F[o][k]; if (!Object.keys(F[o]).length) delete F[o]; } }
function ansWrite(check) {
  if (!valFor) return; const { key, nm } = valFor, v = +valS, msg = $("#val-msg");
  if (!valS) { msg.textContent = "Tape ta réponse avec les chiffres."; return; }
  if (v < 1 || v > 179) { msg.textContent = v >= 180 ? "Plus de 179° : ce n'est plus un angle de la figure (180° = angle plat)." : "Un angle de la figure mesure au moins 1°."; return; }
  if (ansOf(key) !== v) { push(); F.ans = F.ans || {}; F.ans[key] = v; }
  $("#val-del").hidden = false; save();
  if (!check) { valClose(); say(`Ta réponse : ${v}° (au crayon).
Juste ? Touche-la, puis « Vérifier ».`); return; }
  /* comparée au calcul fait avec les données du livre (l'appli), sinon à la figure (et on le dit) */
  let r = null; try { r = onCheck ? onCheck(key) : { v: readOf(key), fig: true }; } catch (e) { r = null; }
  if (!r || typeof r.v !== "number") { msg.textContent = "Je ne peux pas encore vérifier : il manque une donnée du livre.\n" + (noTp ? "L'adulte : outil Angle, touche l'angle, puis « Sa mesure, son nom »." : "L'adulte la donne dans « 2 Énoncé »."); draw(); return; }
  const ok = Math.abs(v - r.v) < (r.fig ? 1.5 : 0.5), prev = F.chk && F.chk[key], n = ok ? 0 : prev && !prev.ok ? prev.n + 1 : 1;
  F.chk = F.chk || {}; F.chk[key] = { ok, a: v, g: dataSig(), n }; save();
  if (ok) { valClose(); say(`✓ Juste : ${v}°.` + (r.fig ? "\nD'après la figure. Au contrôle, on le calcule." : "\nBravo, tu l'as trouvé.")); return; }
  msg.textContent = ansWhy(key, nm, v, Math.round(r.v), n, r.fig); draw();
}
/* pourquoi ce n'est pas encore juste, d'après la réponse donnée (règle n° 1 : jamais « faux » tout seul) ; 3 paliers */
function ansWhy(key, nm, a, v, n, fig) {
  if (n >= 3) return `Ce n'est pas grave, ça arrive.\nL'angle ${nm} mesure ${fig ? "environ " : ""}${v}°.` + (onGuide ? "\n« Aide-moi à trouver » montre pourquoi." : "");
  const given = Object.entries(F.val || {}).filter(([k]) => k !== key).map(([, x]) => x);
  const why = a + v === 180 ? "Ta réponse et l'angle cherché font 180° ensemble : tu as peut-être calculé l'angle d'à côté."
    : a + v === 90 ? "Ta réponse et l'angle cherché font 90° ensemble : tu as peut-être calculé l'autre partie de l'angle droit."
    : given.includes(a) ? `${a}°, c'est une mesure donnée par le livre. Cet angle a-t-il vraiment la même mesure ?` : a > v ? "Ta réponse est trop grande." : "Ta réponse est trop petite.";
  return `Pas encore juste. ${why}\n` + (n === 1 ? "Piste : refais ton calcul avec les mesures du livre." : "Coup de pouce : " + (onGuide ? "« Aide-moi à trouver » montre le chemin, une étape à la fois." : "regarde quels angles sont collés ou face à face."));
}
function ansDel() { if (!valFor) return; const { key } = valFor; push(); ansDrop(key); valClose(); save(); say("Ta réponse est effacée.\nLes mesures du livre n'ont pas bougé."); }
function valShow() { $("#val-in").innerHTML = (valN ? hatH(valN, true) + " = " : "") + esc(valS); }
/* le clavier des lettres (â, b̂…) à la place des chiffres, le temps d'un toucher */
function valAbc(on) { $("#val-keys").hidden = on; $("#val-abc").hidden = !on; const ab = $("#val-ab"); ab.innerHTML = on ? "123" : `Nom : ${hatH("a", true)}`; ab.setAttribute("aria-label", on ? "Revenir aux chiffres" : "Son nom dans le livre (â, b̂…)"); }
/* un nom d'angle n'est qu'à un angle : s'il était ailleurs, il vient ici */
function setAn(key, n) { F.an = F.an || {}; let was = null; for (const k of Object.keys(F.an)) if (F.an[k] === n && k !== key) { delete F.an[k]; was = k; }
  if (n) F.an[key] = n; else delete F.an[key]; if (!Object.keys(F.an).length) delete F.an; return was; }
function valClose() { valFor = null; const f = $("#val"); if (f) f.hidden = true; document.documentElement.classList.remove("val-on"); if (renPan) { board.setBoundingBox(renPan, false); renPan = null; } draw(); }
function valOk() {
  if (!valFor) return; const v = +valS;
  if (!valS && valN) { const { key, nm } = valFor; push(); const was = setAn(key, valN); if (!F.mk[key]) F.mk[key] = "b"; if (F.val) delete F.val[key]; valClose(); holdAll(); save();
    say(`L'angle ${nm} s'appelle ${hatT(valN)}.${was ? `\n(${hatT(valN)} était sur un autre angle.)` : ""}`); return; }
  if (!valS) { $("#val-msg").textContent = "Tape la mesure avec les chiffres, ou touche ? si on la cherche."; return; }
  if (v < 1 || v > 179) { $("#val-msg").textContent = v >= 180 ? "Plus de 179° : ce n'est plus un angle de la figure (180° = angle plat)." : "Un angle de la figure mesure au moins 1°."; return; }
  const { key, nm } = valFor; push(); F.val = F.val || {}; F.val[key] = v; setAn(key, valN); ansDrop(key); const sq = v === 90 && F.mk[key] !== "a"; if (sq) delete F.mk[key]; else F.mk[key] = "a"; valClose();
  /* la figure obéit au livre : un côté tourne jusqu'à la mesure et la garde quand on bouge ; s'il ne peut pas, on le dit (pointillés) */
  holdAll(); const held = (F.lk || []).some(K => K.key === key), m = readOf(key), dit = sq ? `Angle ${nm} : angle droit (90°).` : `${valN ? hatT(valN) : "Angle " + nm} = ${v}° (le livre le dit).`;
  say(held ? `${dit}\nLa figure le garde quand tu la bouges.` : m !== null && Math.abs(m - v) >= 2 ? `Le livre dit ${v}°, la figure fait ${m}° (arc en pointillés).\nSes côtés tiennent déjà à d'autres traits.` : dit); }
/* la mesure que montre la figure (pas celle du livre) */
function readOf(key) { const a = [...last.at, ...bigs(last.sc, last.at)].find(q => q.key === key); return a ? (a.read !== undefined ? a.read : a.val) : null; }
function valAsk() { if (!valFor) return; const { key, nm } = valFor; push(); if (F.val) delete F.val[key]; F.mk[key] = "c"; setAn(key, valN); valClose(); holdAll(); say(`${valN ? hatT(valN) : "Angle " + nm} : à trouver (?).\nIl est dans « On cherche », en haut.`); }
function valDel() { if (!valFor) return; const { key, nm } = valFor; push(); if (F.val) delete F.val[key]; delete F.mk[key]; ansDrop(key); setAn(key, ""); valClose(); holdAll(); say(`Angle ${nm} : la mesure lue sur la figure.`); }
function speak(t) { try { const u = new SpeechSynthesisUtterance(t); u.lang = "fr-FR"; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* pas de voix : rien */ } }
function onTap(p) {
  /* pendant le guide : la figure ne change pas (ses nombres sont dans les étapes) ; toucher un angle répond seulement quand l'étape le demande */
  if (G) { if (G.tap) { const hm = hitMeas(p); let best = hm ? hm.a : null, bd = 80;
      if (!best) for (const a of last.at) { const d = dist(a.V, p); if (d > 6 && d < bd && inArc(dirOf(a.V, p), a.a, a.span)) { bd = d; best = a; } }
      if (best) G.tap(best.key); } return; }
  if (!startOff && !$("#start").hidden) { startOff = true; startUI(); }
  /* le panneau « Plus » ouvert : toucher la feuille le referme, sans rien poser derrière (comme un menu) */
  if (!$("#more-list").hidden) { $("#more-list").hidden = true; ui(); draw(); return; }
  /* 🔍 N à côté d'une figure : elle vient au milieu ; déjà au milieu : on s'approche de ses mesures cachées */
  const bd = hitBadge(p);
  if (bd) { if (small(bd.f) || (seenPart(bd.f) < 0.5 && !hidSeen(bd.f))) { centerFig(bd.f); say("La figure est au milieu. Les 4 coins, en haut : tout voir."); } else { zoomHidden(bd.f); say("Les mesures cachées sont là. Les 4 coins, en haut : tout voir."); } return; }
  if (tool === "move") {
    const m = hitMeas(p); if (m) { speak(m.a.lab ? "angle " + m.t.replace(" = ?", ", à trouver").replace(" = ", " : ").replace("°", " degrés") : m.t === "?" ? "Angle à trouver" : m.a.val + " degrés"); flash(m.key); valOpen(m.a); return; }
    const sqH = (last.sqs || []).find(q => Math.abs(p.x - q.box.x) < 14 && Math.abs(p.y - q.box.y) < 14 && dist(p, q.a.V) > 7);
    if (sqH) { speak("Angle droit : 90 degrés"); if (F.val && F.val[sqH.a.key] === 90) valOpen(sqH.a); else say("Le petit carré : un angle droit (90°)."); return; }
    const h = hitPoint(p);
    if (h) {
      focus = h === focus ? null : h; focusL = null; setFixed(); draw();
      const ft = (F.P.find(q => q.n === focus) || {}).t, fx = focus && (ft === "x" || (ft === "o" && isPinned(focus)));
      const lk = focus && lockOf(focus), lv = lk && F.val && F.val[lk.key];
      say(focus ? (lk && lk.t === "par" ? `${ptNm(focus)} choisi : il glisse.\n${cap(lineTxt(lk.line) || "sa droite")} reste parallèle (le livre).` : lk && ft === "o" ? `${ptNm(focus)} choisi : il glisse sur son côté.\nL'angle en ${lk.v} garde ${lv}° (le livre).` : fx ? `${ptNm(focus)} choisi : ses angles. C'est un croisement : il suit ses droites.` : `${ptNm(focus)} choisi : ses angles. Glisse-le pour le bouger.`) : HINT.move);
      /* ses angles ne tiennent pas à ce zoom : la feuille s'approche de lui (comme une loupe), le bouton aux 4 coins ramène toute la figure */
      if (focus && last.res.meas.some(q => q.a.v === focus && q.forced)) zoomOn(focus);
      return;
    }
    /* toucher une droite (pas un point) : elle est choisie, ses points se glissent (retour du 8 décembre : « ouvrir ou fermer l'angle de cette droite ») */
    const Lh = hitLine(p, 16);
    if (Lh) { const L = F.L.find(m => m.id === Lh.id), fg = hitFig(p); focus = null; focusL = focusL === L.id ? null : L.id; focusAt = usr(p.x, p.y); setFixed(); draw();
      /* une petite figure vient aussi au milieu (on la voit en grand pour la bouger) */
      if (fg && small(fg)) centerFig(fg);
      if (!focusL) { say(HINT.move); return; }
      const ln = lnNm(L), nm = L.k === "seg" ? (ln ? "Ce segment" : `Segment [${L.p}${L.q}]`) : L.k === "perp" || L.k === "par" ? `La ${L.k === "perp" ? "perpendiculaire" : "parallèle"} par ${L.p}` : ln ? ln[0].toUpperCase() + ln.slice(1) : `Droite (${L.p}${L.q})`, en = lineEnds(L).map(ptNm);
      const hk = (F.lk || []).find(K => K.t === "par" && K.line === L.id);
      const hd = (F.lk || []).find(K => K.t === "dir" && K.line === L.id);
      if (hd && en.length) { say(`${nm} : garde son angle avec ${lineTxt(hd.ref) || "l'autre droite"} (le livre).\nGlisse ${en[0]} : elle se déplace sans tourner.`); return; }
      if (hk && en.length) { say(`${nm} : parallèle à ${lineTxt(hk.ref) || "l'autre droite"} (le livre).\nGlisse ${en[0]} : elle se déplace sans tourner.`); return; }
      say(L.k === "perp" || L.k === "par" ? (en.length ? `${nm} : elle suit sa droite.\nGlisse ${L.p} pour la déplacer.` : `${nm} : elle suit sa droite.\nBouge la droite de départ.`)
        : en.length === 2 ? `${nm} choisi${L.k === "seg" ? "" : "e"}.\nGlisse ${en[0] === en[1] ? "un des 2 ronds" : `${en[0]} ou ${en[1]}`} : ${L.k === "seg" ? "il" : "elle"} tourne.` : en.length ? `${nm} choisi${L.k === "seg" ? "" : "e"}.\nGlisse ${en[0]} : ${L.k === "seg" ? "il" : "elle"} tourne autour de ${ptNm(pivotOf(L, lineEnds(L)[0]))}.`
        : [L.p, L.q].some(n => lockOf(n) && lockOf(n).t === "par") ? `${nm} : elle suit sa parallèle (le livre).\nBouge l'autre droite.` : [L.p, L.q].some(lockOf) ? `${nm} : il garde la mesure du livre.\nBouge le sommet ou l'autre côté.` : `${nm} : ses points sont des croisements.\nBouge les autres traits.`);
      return; }
    const was = focus || focusL; focus = null; focusL = null; setFixed();
    const f = hitFig(p);
    if (f && small(f)) { draw(); centerFig(f); say("La figure est au milieu. Les 4 coins, en haut : tout voir."); return; }
    say(HINT.move); if (was) draw();
    return;
  }
  if (tool === "point") { push(); const n = pointAt(p); build(); say(`Point ${n}.`, newPt(n)); return; }
  if (tool === "perp" || tool === "par") {
    const nm = tool === "perp" ? "perpendiculaire" : "parallèle", h = hitPoint(p), L = h ? null : hitLine(p, 20);
    /* « Parallèles » de l'énoncé : 2 droites, jamais un point (rien n'est construit) */
    if (parOnly && !L) { say(sel ? "Touche une 2e droite : le livre dit qu'elles sont parallèles." : "Touche une droite (pas un point)."); return; }
    if (parOnly && !sel) { sel = { l: L.id }; say("Droite choisie.\nTouche l'autre droite parallèle."); draw(); return; }
    if (parOnly && L.id === sel.l) { say("C'est la même droite. Touche l'autre droite parallèle."); return; }
    if (!sel) {
      if (L) { sel = { l: L.id }; say(tool === "par" ? "Droite choisie. Touche un point : la parallèle passe par lui.\nOu une 2e droite : le livre dit qu'elles sont parallèles." : `Droite choisie. Touche un point : la ${nm} passe par lui.`); draw(); return; }
      if (h) { sel = { p: h }; say(`${h} choisi. Touche la droite de départ.`); draw(); return; }
      say("Touche d'abord une droite."); return;
    }
    let lid = sel.l, pn = sel.p;
    if (lid) {
      if (tool === "par" && !h && L && L.id !== lid) { declarePar(lid, L.id); bubDone(); return; }
      if (tool === "par" && ((h && onL(h, lid)) || (!h && L && L.id === lid))) { say("Ce point est sur la droite. Touche un point à côté."); return; }
      push(); pn = pointAt(p);
    } else {
      if (!L) { say(h ? "Touche une droite (pas un point)." : "Touche une droite."); return; }
      lid = L.id; if (tool === "par" && onL(pn, lid)) { say("Ce point est sur la droite. Touche une autre droite."); return; }
      push();
    }
    if (F.L.some(l => l.k === tool && l.of === lid && l.p === pn)) { sel = null; H.pop(); say(`Elle est déjà tracée.`); bubDone(); draw(); return; }
    const id = newLid(); F.L.push({ id, k: tool, of: lid, p: pn });
    /* le pied de la perpendiculaire : un point, pour que l'angle droit ait son sommet */
    let foot = "";
    if (tool === "perp" && !onL(pn, lid)) { foot = nextName(); F.P.push({ n: foot, t: "x", a: lid, b: id }); }
    sel = null; build();
    say(tool === "perp" ? `Perpendiculaire par ${pn}${foot ? ` : elle coupe la droite en ${foot}` : ""}. Le petit carré : angle droit.` : `Parallèle par ${pn}. Les flèches : droites parallèles.`);
    bubDone(); return;
  }
  if (tool === "name") { const h = hitPoint(p); if (h) { renOpen(h); return; } const L = hitLine(p, 16); if (L) renOpenL(L.id); else say("Touche un point (sa croix) ou une droite."); return; }
  if (tool === "del") {
    const h = hitPoint(p), L = h ? null : hitLine(p, 16);
    if (!h && !L) { say("Touche un point ou un trait."); return; }
    push(); const n = erase(h || L.id); build();
    say(`${h ? "Point " + ptNm(h) : "Trait"} effacé${n > 1 ? " (avec ce qui en dépendait)" : ""}.`, { label: "Annuler", fn: doUndo }); return;
  }
  if (tool === "seg" || tool === "line") {
    if (!sel) { push(); sel = showHid(pointAt(p)); build(); say(`Depuis ${ptNm(sel)} : touche le 2e point.`, newPt(sel)); return; }
    const a = sel, b = showHid(pointAt(p)); sel = null;
    if (a === b) { sel = a; say("Touche un autre point."); return; }
    /* les 2 points sont déjà sur un même trait (vidéo du 10 décembre : 2 traits presque l'un sur l'autre) : pas de 2e trait */
    const M = F.L.find(l => onL(a, l.id) && onL(b, l.id));
    if (M) { build(); const nm = lineTxt(M.id) || "ce trait", ab = isUnk(a) || isUnk(b) ? "Les 2 points" : `${ptNm(a)} et ${ptNm(b)}`;
      if (tool === "line" && M.k !== "line" && !M.of) { M.k = "line"; build(); say(`${ab} sont sur ${nm} : elle est prolongée en droite.`, { label: "Annuler", fn: doUndo }); return; }
      say(`${ab} sont déjà sur ${nm} : pas besoin d'un 2e trait.`, { label: "Annuler", fn: doUndo }); return; }
    let via = "";
    if (!F.L.some(l => [l.p, l.q].sort().join() === [a, b].sort().join())) { const L = { id: newLid(), k: tool === "seg" ? "seg" : "line", p: a, q: b }; build(); via = thru(L); F.L.push(L); }
    build(); const ab = isUnk(a) || isUnk(b) ? null : a + b; say((tool === "seg" ? (ab ? `Segment [${ab}]` : "Segment tracé") : ab ? `Droite (${ab})` : "Droite tracée") + (via ? ` : ${tool === "seg" ? "il" : "elle"} passe par ${ptNm(via)}.` : "."), newPt(b)); return;
  }
  if (tool === "angle") {
    /* 3 points touchés, comme on lit ^HJE^ : un côté, le sommet, l'autre côté (aussi un angle fait de plusieurs petits) */
    const hp = hitPoint(p, 16);
    if (hp) {
      const g = sel && sel.ang ? sel.ang : []; if (g[g.length - 1] === hp) return;
      g.push(hp); sel = { ang: g };
      if (g.length === 1) { say(`${hp} : sur un côté.\nTouche le sommet de l'angle.`); draw(); return; }
      if (g.length === 2) {
        if (!rayAt(g[1], g[0])) { sel = { ang: [hp] }; say(`${g[0]} et ${hp} ne sont pas sur un même trait.\n${hp} : sur un côté. Touche le sommet.`); draw(); return; }
        say(`Sommet ${hp}.\nTouche un point de l'autre côté.`); draw(); return;
      }
      const [n1, v, n2] = g, r1 = rayAt(v, n1), r2 = rayAt(v, n2); sel = null;
      if (!r2) { sel = { ang: [n1, v] }; say(`${n2} n'est pas sur un trait qui passe par ${v}.\nTouche un point de l'autre côté.`); draw(); return; }
      const sp = n360(r2.d - r1.d), sp2 = Math.min(sp, 360 - sp);
      if (sp2 < 0.5) { sel = { ang: [n1, v] }; say((n1 === n2 ? `${n1} est déjà touché.` : `${n1} et ${n2} sont du même côté de ${v}.`) + `\nTouche un point de l'autre côté.`); draw(); return; }
      if (sp2 > 179.5) { say(`${n1}, ${v} et ${n2} sont alignés : angle plat (180°).`); draw(); return; }
      return mark(v + "|" + [r1.n, r2.n].sort().join("|"), n1 + v + n2);
    }
    sel = null;
    /* toucher la mesure d'un angle, c'est toucher cet angle */
    const hm = hitMeas(p); let best = hm ? hm.a : null, bd = 80;
    if (!best) for (const a of last.at) { const d = dist(a.V, p); if (d > 6 && d < bd && inArc(dirOf(a.V, p), a.a, a.span)) { bd = d; best = a; } }
    if (!best) { say("Touche l'ouverture de l'angle, près du sommet,\nou 3 points : côté, sommet, côté."); draw(); return; }
    mark(best.key, angSay(best.n1, best.v, best.n2));
  }
}
const cap = t => t[0].toUpperCase() + t.slice(1);
/* le nom d'une droite, avec 2 lettres du livre qui sont dessus : (AB) ; sinon null */
function lineTxt(lid) { const S = last.sc && last.sc.lines.find(m => m.id === lid), L = F.L.find(l => l.id === lid); if (!L) return null; if (L.nm) return "(" + L.nm + ")";
  const on = (S ? S.on : [L.p, L.q]).filter(n => n && !isUnk(n) && !isHid(n)); return on.length >= 2 ? `(${on[0]}${on[1]})` : null; }
function parTxt(a, b) { const nm = id => { const t = lineTxt(id), L = F.L.find(l => l.id === id); return t || (L && (L.k === "perp" || L.k === "par") && !isUnk(L.p) && !isHid(L.p) ? `la ${L.k === "perp" ? "perpendiculaire" : "parallèle"} par ${L.p}` : null); }, x = nm(a), y = nm(b); return x && y ? `${x} // ${y}` : x || y ? `${x || y} // l'autre droite` : "Les 2 droites sont parallèles"; }
/* sur la figure, les 2 droites sont-elles parallèles (à 0,3° près) ? */
function parOk(a, b, S = last.sc) { const A = S && S.lines.find(m => m.id === a), B = S && S.lines.find(m => m.id === b); if (!A || !B) return false;
  const d = n360(dirOf(A.p, A.q) - dirOf(B.p, B.q)) % 180; return Math.min(d, 180 - d) < 0.3; }
function declarePar(a, b) {
  sel = null;
  if (famOf(a, b)) { say("Elles sont déjà parallèles (les flèches)."); draw(); return; }
  push(); (F.par = F.par || []).push([a, b]); holdAll();
  const t = parTxt(a, b);
  say(parOk(a, b) ? `${t} : le livre le dit.\nLa figure les garde parallèles quand tu bouges.` : `Le livre dit ${t}, la figure ne peut pas.\nSes droites tiennent déjà à d'autres traits.`);
}
/* colorier un angle : 1 fois orange (donné), 2 fois bleu, 3 fois rose « ? » (à trouver), 4 fois plus rien */
/* ---------- T4 : les 3 temps de l'exercice du livre (seulement dans l'appli : le Tableau seul sert aussi à expliquer, sans temps) ---------- */
function tpNow() { if (F.tp) return F.tp; return F.L.length < 2 ? 1 : Object.values(F.mk || {}).includes("c") ? 3 : 2; }
/* le panneau des 3 temps grandit : si un point de la figure est dessous, on remet la figure dans la place qui reste (pas pendant le guide : la figure ne bouge pas) */
function sumFit() { if (G) return; const r0 = box.getBoundingClientRect();
  /* le panneau, « Aide-moi à trouver », la consigne : ce qui vient d'arriver par-dessus la figure (sous le panneau, 50 px : l'ouverture d'un angle) */
  const rs = ["#sum", "#gbtn", "#hint"].map(q => $(q)).filter(e => e && !e.hidden && e.getClientRects().length).map(e => [e.getBoundingClientRect(), e.id === "sum" ? 50 : 12]);
  if (F.P.some(p => { const e = E[p.n]; if (!okPt(e) || isHid(p.n)) return false; const s = scr(e.X(), e.Y()), x = s.x + r0.left, y = s.y + r0.top;
    return rs.some(([r, m]) => x > r.left - 12 && x < r.right + 12 && y > r.top - 12 && y < r.bottom + m); })) fitAll(false); }
/* #17 (photo de la tablette, 10 décembre) : la consigne passe à 2 lignes + un bouton (« Remettre »), « Aide-moi à trouver » remonte avec elle
   et se posait sur la figure. Le bas de l'écran grandit → même règle que le panneau : un point dessous, la figure va dans la place qui reste. */
let botT = 1e9, tourOut = 0;
/* pendant un essai (« ? »), la barre est cachée ; à la fin elle revient et le bas remonte : ce n'est pas la consigne qui grandit,
   la vue de l'adulte est remise telle quelle (tourEnd). En mode « ? » non plus : on regarde, rien ne bouge. */
new ResizeObserver(() => { const t = $(".bottom").getBoundingClientRect().top;
  if (t < botT - 4 && booted && !dragging && !tour && !help && performance.now() - tourOut > 600) botFit(); botT = t; }).observe($(".bottom"));
/* jamais pendant qu'on se sert d'un outil (la vue bougeait entre 2 touchers : le 2e tombait à côté de la droite, 320 px, proto.js) :
   seulement avec Bouger, rien de choisi, et pas dans les 0,9 s qui suivent un toucher (on attend, puis on regarde encore) */
let botTm = 0;
function botFit() { clearTimeout(botTm); const w = lastDown + 900 - performance.now();
  if (w > 0) { botTm = setTimeout(botFit, w); return; }
  if (tool === "move" && !sel && !dragging && !tour && !help && !G) sumFit(); }
function tpSet(t) { F.tp = t; tpMin = false; save(); draw(); setTimeout(sumFit, 0); say(t === 1 ? "Repasse la figure : les outils sont en bas.\nUne lettre fausse ? Touche son point." : t === 2 ? "Écris ce que dit le livre :\nses mesures, ses parallèles, puis l'angle cherché." : Object.values(F.mk || {}).includes("c") ? "Tout est dit ? Touche « Aide-moi à trouver »." : "Il manque l'angle cherché : touche « 2 Énoncé »."); }
/* « Une mesure », « L'angle cherché » : l'outil Angle le temps d'un geste ; l'angle touché va à angCb (pas colorié) */
let angCb = null, parOnly = false;
function tpAct(a) {
  if (a === "go2") return tpSet(2);
  tpMin = true; /* l'action faite, le panneau reste replié : la figure a la place */
  if (a === "par") { bubWith("par", null); parOnly = true; sel = null; draw(); say("Touche les 2 droites que le livre dit parallèles."); return; }
  setTool("angle"); bubTool = true; ui();
  if (a === "val") { angCb = key => { const at = [...last.at, ...bigs(last.sc, last.at)].find(q => q.key === key); bubDone(); if (at) valOpen(at, true); };
    draw(); say("Touche l'angle dont le livre donne la mesure,\nprès de son sommet."); return; }
  angCb = (key, nm) => { push(); F.mk[key] = "c"; if (F.val) delete F.val[key]; ansDrop(key); bubDone(); holdAll(); F.tp = 3; save(); draw();
    say(`Angle ${nm} : à trouver (?).`); setTimeout(sumFit, 0); };
  draw(); say("Touche l'angle que cherche le livre,\nprès de son sommet.");
}
/* le nom d'un angle dans une consigne : « HGE » si ses 3 points ont une lettre, sinon « en G » (jamais « ~3H » : un bout sans lettre n'a pas de nom) */
const okN = n => n && !n.startsWith("~") && !isUnk(n) && !isHid(n) && !/^l\d/.test(n);
function angSay(n1, v, n2) { return okN(n1) && okN(v) && okN(n2) ? n1 + v + n2 : okN(v) ? "en " + v : "au croisement"; }
function mark(key, nm) {
  if (angCb) { const f = angCb; angCb = null; return f(key, nm); }
  push(); const c = F.mk[key], nx = { undefined: "a", a: "b", b: "c", c: undefined }[c];
  if (nx) F.mk[key] = nx; else delete F.mk[key]; if (nx !== "c") ansDrop(key);
  const a = last.at.find(q => q.key === key) || bigs(last.sc, last.at).find(q => q.key === key);
  say(nx === "c" ? `Angle ${nm} : à trouver (?).` : nx ? `Angle ${nm} colorié.` : `Angle ${nm} : plus colorié.`, a && nx ? { label: "Sa mesure, son nom", fn: () => valOpen(a, true) } : null); draw(); save();
}
/* la demi-droite de sommet v qui passe par le point n (null si aucun trait ne les relie) */
function rayAt(v, n) {
  const sc = last.sc, V = sc.pts.find(q => q.n === v), N = sc.pts.find(q => q.n === n); if (!V || !N || dist(V, N) < 1) return null;
  const d = dirOf(V, N); return rays(sc, V).find(r => Math.abs(n360(r.d - d + 180) - 180) < 0.5) || null;
}
function flash(key) { const t = gLab.querySelector(`[data-key="${CSS.escape(key)}"]`); if (t) { t.classList.add("said"); setTimeout(() => t.classList.remove("said"), 700); } }

/* un toucher = poser et lever sans bouger (le reste, glisser ou pincer, c'est JSXGraph).
   Chaque doigt est suivi par son numéro (pointerId). Un doigt posé AVANT et qui ne bouge pas (le pouce qui tient la tablette)
   n'empêche pas le toucher (10 décembre, vidéo de la tablette : un pouce posé bloquait tout). Un 2e doigt posé PENDANT,
   ou un doigt qui bouge (pincer, glisser), en fait un geste, pas un toucher. Un doigt levé hors du cadre est oublié aussi. */
const ptrs = new Map(); let down = null;
box.addEventListener("pointerdown", e => {
  ptrType = e.pointerType || "mouse";
  if (e.isPrimary) ptrs.clear(); /* premier doigt d'un nouveau geste : aucun autre n'est encore posé */
  dragging = false;
  const now = performance.now();
  for (const [id, q] of ptrs) { q.x = q.cx; q.y = q.cy; /* les doigts déjà posés : on regarde s'ils bougent à partir de maintenant */
    /* un doigt posé depuis plus de 0,6 s sans jamais bouger (le pouce qui tient la tablette) : JSXGraph l'oublie, sinon le nouveau doigt
       fait avec lui un geste à 2 doigts et la feuille bouge au lieu du point (10 décembre, même vidéo) */
    if (!q.mv && !q.drop && now - q.t0 > 600 && e.pointerType === "touch") { q.drop = true;
      try { board.pointerUpListener({ pointerId: id, pointerType: "touch", isPrimary: false, clientX: q.cx, clientY: q.cy, target: box, preventDefault() {}, stopPropagation() {} }); } catch (err) { /* moteur : rien à faire */ } } }
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, x0: e.clientX, y0: e.clientY, t0: now, mv: false });
  /* 2 doigts posés presque ensemble (moins de 0,6 s) : un geste. Un doigt posé depuis longtemps (le pouce) ne compte pas. */
  down = down && now - down.t < 600 ? null : { id: e.pointerId, x: e.clientX, y: e.clientY, t: now };
}, true);
box.addEventListener("pointermove", e => { const q = ptrs.get(e.pointerId); if (!q) return; q.cx = e.clientX; q.cy = e.clientY;
  if (Math.hypot(q.cx - q.x0, q.cy - q.y0) > 8) q.mv = true;
  if (q.drop) { e.stopPropagation(); return; } /* le pouce oublié : il ne fait plus rien */
  if (down && Math.hypot(q.cx - q.x, q.cy - q.y) > 8) down = null; }, true); /* un doigt qui glisse (celui du toucher ou un autre : pincer) */
/* le pouce oublié se lève : JSXGraph ne le voit pas (sinon il arrêtait le glissé du doigt encore posé) */
const forget = e => { const q = ptrs.get(e.pointerId); if (q && q.drop) e.stopPropagation(); ptrs.delete(e.pointerId); if (down && down.id === e.pointerId) down = null; };
const up = e => {
  if ((ptrs.get(e.pointerId) || {}).drop) { forget(e); return; }
  /* un point vient d'être glissé : ses nouvelles places vont dans le modèle, et la figure d'avant dans ↶ */
  if (dragging) { dragging = false; readBack(); if (pendingSnap) { H.push(pendingSnap); RE.length = 0; } pendingSnap = null; ui(); draw(); save(); }
  const tap = down && down.id === e.pointerId && performance.now() - down.t < 600;
  forget(e);
  if (tap) { const r = box.getBoundingClientRect(); onTap({ x: e.clientX - r.left, y: e.clientY - r.top }); }
};
let pendingSnap = null;
box.addEventListener("pointerup", up, true); box.addEventListener("pointercancel", forget, true);
/* un doigt levé hors du cadre (sur la barre, la consigne) : on l'oublie quand même */
const forgetOut = e => { if (!box.contains(e.target)) forget(e); };
document.addEventListener("pointerup", forgetOut, true); document.addEventListener("pointercancel", forgetOut, true);
/* avant un glissé de point : on garde la figure d'avant */
board.on("down", () => { pendingSnap = tool === "move" ? snap() : null; });

/* ---------- T8 : visites guidées interactives (tableau-v2.md section 9) ----------
   « ? » en haut, puis un outil : la figure de l'adulte est mise de côté (rien n'est écrit dans le stockage, Annuler ne remonte pas
   jusqu'à elle), une petite figure d'essai la remplace ; chaque étape attend le VRAI geste (un rond qui pulse montre où) ; « Fermer » toujours là ;
   à la fin, ou à « Fermer », la figure de l'adulte revient telle qu'elle était (vue, Annuler, outil). Rien n'est gardé de l'essai. */
let tourOwn = false;
const TRI = (lines = true) => ({ P: [{ n: "A", t: "f", x: 1, y: 1 }, { n: "B", t: "f", x: 7, y: 1 }, { n: "C", t: "f", x: 3, y: 5 }],
  L: lines ? [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "B", q: "C" }, { id: "l3", k: "seg", p: "C", q: "A" }] : [], mk: {}, all: false });
const DRT = () => ({ P: [{ n: "~1", t: "f", x: 0, y: 1 }, { n: "~2", t: "f", x: 8, y: 1 }, { n: "A", t: "f", x: 5, y: 4 }], L: [{ id: "l1", k: "line", p: "~1", q: "~2", nm: "d" }], mk: {}, all: false });
/* où toucher (en pixels de la page) */
const tPt = n => { const q = last.sc && last.sc.pts.find(x => x.n === n), r = box.getBoundingClientRect(); return q && { x: q.x + r.left, y: q.y + r.top }; };
const tMid = (a, b) => { const p = tPt(a), q = tPt(b); return p && q && { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; };
const tUsr = (x, y) => { const r = box.getBoundingClientRect(); return { x: r.left + board.origin.scrCoords[1] + x * board.unitX, y: r.top + board.origin.scrCoords[2] - y * board.unitY }; };
const tAng = v => { const a = (last.at || []).filter(q => q.v === v).sort((p, q) => p.span - q.span)[0], r = box.getBoundingClientRect(); if (!a) return null;
  const d = (a.a + a.span / 2) * Math.PI / 180; return { x: r.left + a.V.x + 45 * Math.cos(d), y: r.top + a.V.y + 45 * Math.sin(d) }; };
const tEl = sel => { const e = document.querySelector(sel); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const tMoved = n => tour && tour.x0 && E[n] && Math.hypot(E[n].X() - tour.x0.x, E[n].Y() - tour.x0.y) > 0.3;
var TOURS = {
  move: { fig: TRI, steps: [{ t: "Touche le point A : il s'entoure.", at: () => tPt("A"), ok: () => focus === "A" || tMoved("A") },
    { t: "Glisse A avec ton doigt.", at: () => tPt("A"), ok: () => tMoved("A") }],
    end: () => "Bravo : A a bougé.\nUn point pas touché ne bouge pas : le doigt fait glisser la feuille." },
  point: { fig: TRI, steps: [{ t: "Touche la feuille, loin des traits : un point se pose.", at: () => tUsr(6, 4.5), ok: () => F.P.length > 3 }],
    end: () => `Bravo : le point ${F.P[F.P.length - 1].n}.\nSa lettre se change avec Renommer, dans « Plus ».` },
  seg: { fig: () => TRI(false), steps: [{ t: "Touche le point A.", at: () => tPt("A"), ok: () => !!sel || F.L.length > 0 },
    { t: "Touche le point B : le segment est tracé.", at: () => tPt("B"), ok: () => F.L.length > 0 }],
    end: () => "Bravo : un segment.\nIl s'arrête à ses 2 points." },
  line: { fig: () => TRI(false), steps: [{ t: "Touche le point A.", at: () => tPt("A"), ok: () => !!sel || F.L.length > 0 },
    { t: "Touche le point B : la droite est tracée.", at: () => tPt("B"), ok: () => F.L.length > 0 }],
    end: () => "Bravo : une droite.\nElle continue des 2 côtés, sans fin." },
  angle: { fig: TRI, steps: [{ t: "Touche l'intérieur de l'angle en A, près de A.", at: () => tAng("A"), ok: () => Object.keys(F.mk).length > 0 },
    { t: "Touche-le encore : il change de couleur.", at: () => tAng("A"), ok: () => Object.values(F.mk).includes("b") || Object.values(F.mk).includes("c") }],
    end: () => "Bravo.\n1 fois : orange. 2 fois : bleu. 3 fois : « ? » à trouver." },
  perp: { fig: DRT, steps: [{ t: "Touche la droite (d).", at: () => tUsr(2, 1), ok: () => !!sel || F.L.length > 1 },
    { t: "Touche le point A : la perpendiculaire passe par lui.", at: () => tPt("A"), ok: () => F.L.length > 1 }],
    end: () => "Bravo : la perpendiculaire à (d) par A.\nLe petit carré veut dire : angle droit." },
  par: { fig: DRT, steps: [{ t: "Touche la droite (d).", at: () => tUsr(2, 1), ok: () => !!sel || F.L.length > 1 },
    { t: "Touche le point A : la parallèle passe par lui.", at: () => tPt("A"), ok: () => F.L.length > 1 }],
    end: () => "Bravo : la parallèle à (d) par A.\nLes flèches veulent dire : parallèles." },
  name: { fig: TRI, steps: [{ t: "Touche le point A.", at: () => tPt("A"), ok: () => !!renFor || !F.P.some(p => p.n === "A") },
    { t: "Touche une lettre, par exemple E.", at: () => [...document.querySelectorAll("#ren-chips button")].filter(b => b.textContent === "E").map(b => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })[0] || null,
      ok: () => !F.P.some(p => p.n === "A") }],
    end: () => `Bravo : le point s'appelle ${(F.P.find(p => !"BC".includes(p.n)) || {}).n || "autrement"}.\nUne lettre déjà prise : les 2 points échangent.` },
  del: { fig: TRI, steps: [{ t: "Touche le trait [AB] : il s'efface.", at: () => tMid("A", "B"), ok: () => F.L.length < 3 || F.P.length < 3 },
    { t: "Il revient avec Annuler : la flèche en haut à gauche.", at: () => tEl("#undo"), ok: () => F.L.length === 3 && F.P.length === 3 }],
    end: () => "Bravo : rien n'est perdu.\nAnnuler remet ce qu'on vient de faire." },
};
const tDot = (() => { const d = document.createElement("div"); d.id = "tour-dot"; d.hidden = true; d.setAttribute("aria-hidden", "true"); document.body.append(d); return d; })();
function tourStart(t) {
  if (tour || G || !TOURS[t]) return;
  if (valFor) valClose(); renClose();
  tour = { t, def: TOURS[t], F: snap(), H: H.splice(0), RE: RE.splice(0), bb: board.getBoundingBox(), tool, so: startOff, i: 0, x0: null };
  document.documentElement.classList.add("tour");
  F = tour.def.fig(); focus = null; focusL = null; startOff = true; startUI(); build(); fitAll(false);
  if (E.A) tour.x0 = { x: E.A.X(), y: E.A.Y() };
  setTool(t); tourShow(); draw();
}
function tourShow() {
  if (!tour) return; const st = tour.def.steps, n = st.length; tourOwn = true;
  if (tour.i < n) say(st[tour.i].t, [{ label: "Fermer l'essai", fn: tourEnd }]);
  else say(tour.def.end(), [{ label: "Refaire", fn: () => { const t = tour.t; tourEnd(true); tourStart(t); } }, { label: "J'ai compris", fn: () => tourEnd() }]);
  tourOwn = false; tourDot();
}
function tourDot() { const st = tour && tour.def.steps[tour.i], q = st && st.at(); tDot.hidden = !q; if (q) { tDot.style.left = q.x + "px"; tDot.style.top = q.y + "px"; } }
function tourTick() { if (!tour) return; const st = tour.def.steps; let moved = false; while (tour.i < st.length && st[tour.i].ok()) { tour.i++; moved = true; } if (moved) tourShow(); else tourDot(); }
function tourEnd(quiet) {
  const T = tour; if (!T) return; tour = null; tourOut = performance.now(); tDot.hidden = true; document.documentElement.classList.remove("tour");
  renClose(); if (valFor) valClose();
  F = JSON.parse(T.F); H.length = 0; H.push(...T.H); RE.length = 0; RE.push(...T.RE); startOff = T.so; focus = null; focusL = null;
  build(); board.setBoundingBox(T.bb, false); startUI(); setTool(T.tool);
  if (!quiet) say("Fin de l'essai : ta figure est revenue, comme avant.");
}

/* ---------- « ? » : toucher ce qu'on veut comprendre (idée de l'utilisateur, 10 décembre : « un bouton ? … il clique sur l'élément
   et il a un tutoriel sur celui-ci ») : un outil → sa visite guidée (le vrai geste) ; un bouton, un temps, la figure → ce qu'il fait,
   en 2 lignes, avec un rond autour de lui. Le mode reste ouvert jusqu'à « Fermer » (ou « ? » touché encore) : on peut en toucher plusieurs. */
let help = false, helpEat = 0;
const HELPT = [
  ["#undo", "Annuler : défait le dernier geste.\nOn peut annuler plusieurs fois de suite."],
  ["#redo", "Rétablir : refait ce que tu viens d'annuler."],
  ["#all", "Mesures : écrit la mesure de tous les angles.\nMesurer n'est pas une preuve : au contrôle, on calcule."],
  ["#home", "Les 4 coins : la feuille se recadre\npour montrer toute la figure."],
  ["#menu", "Le menu : nouvel exercice, photo du livre, exemples,\nfond sans quadrillage."],
  ["#phb, #m-ph", "La photo : la cacher, la rendre plus pâle,\nrepérer ses traits ou l'enlever."],
  ["#gbtn", "Aide-moi à trouver : le chemin, une étape à la fois.\nTu réponds à chaque étape."],
  ['[data-tp="1"]', "1 Figure : repasse la figure du livre.\nPuis « Figure finie »."],
  ['[data-tp="2"]', "2 Énoncé : écris ce que dit le livre :\nses mesures, ses parallèles, puis l'angle cherché."],
  ['[data-tp="3"]', "3 Chercher : touche le « ? » pour écrire ta réponse,\nou « Aide-moi à trouver »."],
  ['[data-tpx]', "Cache la barre Figure, Énoncé, Chercher.\n⋯ en haut à droite la remet."],
  ['[data-tpa="go2"]', "Figure finie : on passe à l'énoncé (2).\nLa figure se modifie encore si besoin."],
  ['[data-tpa="val"]', "Une mesure : touche l'angle dont le livre donne la mesure,\npuis tape-la."],
  ['[data-tpa="par"]', "Parallèles : touche les 2 droites\nque le livre dit parallèles."],
  ['[data-tpa="ask"]', "L'angle cherché : touche l'angle que demande le livre.\nIl s'écrit « ? »."],
  ["#sum", "En haut : ce que dit le livre (On sait)\net ce qu'on cherche."],
];
const helpRing = el => { const r = el.getBoundingClientRect(); tDot.hidden = false; tDot.style.left = (r.left + r.width / 2) + "px"; tDot.style.top = (r.top + r.height / 2) + "px"; };
const helpBtns = extra => [...(extra || []), { label: "Fermer", fn: helpOff }];
function helpOn() { if (tour || G) return; help = true; document.documentElement.classList.add("help"); $("#help").setAttribute("aria-pressed", "true"); $("#help").classList.remove("new");
  try { localStorage.setItem("proto-aide-vu", "1"); } catch (e) { /* stockage fermé */ }
  if (valFor) valClose(); renClose(); $("#menu-list").hidden = true; $("#ph-list").hidden = true; tDot.hidden = true;
  say("Touche ce que tu veux comprendre :\nun outil, un bouton, la figure.", helpBtns()); }
function helpOff() { if (!help) return; help = false; document.documentElement.classList.remove("help"); $("#help").setAttribute("aria-pressed", "false"); tDot.hidden = true;
  $("#more-list").hidden = true; ui(); say(HINT[tool]); draw(); }
function helpSay(t, el, extra) { say(t, helpBtns(extra)); if (el) helpRing(el); else tDot.hidden = true; }
function helpPick(e) {
  const t = e.target, tb = t.closest("[data-tool]");
  if (tb) { const k = tb.dataset.tool; helpOff(); tourStart(k); return; }
  if (t.closest("#more")) { $("#more-list").hidden = false; ui(); helpSay("Touche un des outils de « Plus » :\nil te montre comment il marche.", $("#more-list")); return; }
  for (const [sel, txt] of HELPT) { const el = t.closest(sel); if (el) { helpSay(txt, el); return; } }
  if (t.closest("#board")) { const r = box.getBoundingClientRect(), p = { x: e.clientX - r.left, y: e.clientY - r.top }, ring = { getBoundingClientRect: () => ({ left: e.clientX - 1, top: e.clientY - 1, width: 2, height: 2 }) };
    const essai = [{ label: "Essayer", fn: () => { helpOff(); tourStart("move"); } }];
    if (hitBadge(p)) return helpSay("🔍 : des mesures cachées faute de place.\nTouche-la : la feuille s'approche.", ring);
    if (hitMeas(p)) return helpSay("Une mesure : touche-la, la tablette la lit.\nSur le « ? », tu écris ta réponse.", ring);
    if (hitPoint(p)) return helpSay("Un point : touche-le pour le choisir,\npuis glisse-le.", ring, essai);
    if (hitLine(p)) return helpSay("Un trait : touche-le pour le choisir.\nUne bulle propose ce qu'on peut en faire.", ring);
    return helpSay("La feuille : glisse un doigt pour la déplacer,\n2 doigts pour zoomer.", ring, essai); }
  helpSay("Touche un outil, un bouton ou la figure :\nje te dis à quoi il sert.", null);
}
/* en mode « ? », le toucher ne fait rien d'autre que montrer l'aide (ni outil allumé, ni point posé) */
let helpGhost = false;
document.addEventListener("pointerdown", e => { helpGhost = false; if (!help) return; const t = e.target; if (t.closest("#help") || t.closest("#hint")) return;
  e.preventDefault(); e.stopPropagation(); helpEat = performance.now(); helpGhost = true; helpPick(e); }, true);
/* le clic qui suit le toucher est avalé, où qu'il tombe : l'essai cache la barre, la consigne descend sous le doigt (sinon « Fermer l'essai ») */
document.addEventListener("click", e => { const ghostClk = helpGhost && performance.now() - helpEat < 600; helpGhost = false; if (!help && !ghostClk) return; const t = e.target;
  if (!ghostClk && (t.closest("#help") || t.closest("#hint"))) return;
  e.preventDefault(); e.stopPropagation(); }, true);

/* ---------- boutons ---------- */
document.querySelectorAll("[data-tool]").forEach(b => b.addEventListener("click", () => setTool(b.dataset.tool)));
$("#more").addEventListener("click", () => { const m = $("#more-list"); m.hidden = !m.hidden; ui(); draw(); });
$("#ren").addEventListener("submit", e => { e.preventDefault(); if (!ghost()) renOk(); });
$("#val").addEventListener("submit", e => { e.preventDefault(); if (ghost()) return; if (valFor && valFor.ans) ansWrite(false); else valOk(); });
$("#val-chk").addEventListener("click", () => { if (!ghost()) ansWrite(true); });
$("#val-keys").addEventListener("click", e => { const b = e.target.closest("button"); if (!b || ghost()) return; const k = b.dataset.k;
  if (k === "?") return valAsk(); if (k === "<") valS = valS.slice(0, -1); else if (valS.length < 3) valS = (valS + k).replace(/^0+/, ""); $("#val-msg").textContent = ""; valShow(); });
$("#val-del").addEventListener("click", () => { if (ghost()) return; if (valFor && valFor.ans) ansDel(); else valDel(); });
$("#val-ab").addEventListener("click", () => { if (!ghost()) valAbc($("#val-abc").hidden); });
$("#val-abc").addEventListener("click", e => { const b = e.target.closest("button"); if (!b || ghost()) return; valN = b.dataset.n; valAbc(false); $("#val-msg").textContent = valN && !valS ? "Tape sa mesure, ou ? (à trouver), ou OK (juste le nom)." : ""; valShow(); });
$("#sum").addEventListener("click", e => { const tb = e.target.closest("[data-tp]"), ta = e.target.closest("[data-tpa]");
  if (e.target.closest("[data-tpx]")) { tpHide(true); return; }
  if (tb) { const t = +tb.dataset.tp; if (t === tpNow()) { tpMin = !tpMin; draw(); if (!tpMin) sumFit(); } else tpSet(t); return; }
  if (ta) { tpAct(ta.dataset.tpa); return; }
  if ($("#sum").classList.contains("tp")) return;
  sumMin = !sumMin; draw(); });
$("#val-x").addEventListener("click", () => { if (ghost()) return; valClose(); say(HINT[tool]); });
$("#ren-x").addEventListener("click", () => { if (ghost()) return; renClose(); say(HINT[tool]); });
$("#all").addEventListener("click", () => { F.all = !F.all; ui(); draw(); save(); say(F.all ? "Toutes les mesures de la figure.\nMesurer n'est pas une preuve : au contrôle, on calcule." : "Seulement les angles coloriés et les mesures du livre."); });
$("#undo").addEventListener("click", () => {
  /* « Perpendiculaire par… » choisi dans la bulle, rien encore tracé : Annuler annule seulement ce choix (pas la figure d'avant) */
  if (bubTool) { bubDone(); say("Rien n'est tracé : tu es revenu à Bouger."); return; }
  if (!H.length) return; renClose(); if (valFor) valClose(); RE.push(snap()); F = JSON.parse(H.pop()); focus = null; focusL = null; sel = null; build(); ui(); afterUndo(true); });
$("#redo").addEventListener("click", () => { if (!RE.length) return; renClose(); if (valFor) valClose(); H.push(snap()); F = JSON.parse(RE.pop()); build(); ui(); afterUndo(false); });
/* ↶ / ↷ disent ce qui s'est passé (sinon la consigne d'avant restait : « J'ai repassé 3 traits » sur une photo vide) */
function afterUndo(back) {
  const h1 = HINT[tool].split("\n")[0];
  if (back && F.ph && !F.P.length) { setTool("seg"); say("Plus de traits bleus : la photo seule.\nDécalque : touche 2 points sur la photo.", { label: "Les remettre", fn: doRedo }); return; }
  say(back ? `Annulé.\n${h1}` : `Remis.\n${h1}`, back ? { label: "Remettre", fn: doRedo } : { label: "Annuler", fn: doUndo });
}
$("#home").addEventListener("click", () => fitAll());
$("#menu").addEventListener("click", () => { const m = $("#menu-list"); m.hidden = !m.hidden; });
document.querySelectorAll("[data-fig]").forEach(b => b.addEventListener("click", () => {
  push(); F = JSON.parse(JSON.stringify(FIGS[b.dataset.fig])); focus = null; startOff = false; $("#menu-list").hidden = true; build(); fitAll(false); setTool("move");
  if (b.dataset.fig === "vide") say("Nouvel exercice.");
}));
document.querySelectorAll("[data-photo]").forEach(b => b.addEventListener("click", () => photoNew(b.dataset.photo === "cam")));
$("#start-draw").addEventListener("click", () => setTool("seg"));
$("#m-fond").addEventListener("click", () => { plain = !plain; try { localStorage.setItem("proto-fond", plain ? "vierge" : "grille"); } catch (e) { /* stockage fermé */ }
  $("#menu-list").hidden = true; gridUI(); board.update(); say(plain ? "Fond sans quadrillage.\n⋯ → « Fond quadrillé » pour le remettre." : "Fond quadrillé."); });
function tpHide(v) { noTp = v; try { localStorage.setItem("proto-temps", v ? "non" : "oui"); } catch (e) { /* stockage fermé */ }
  $("#menu-list").hidden = true; tpMin = true; sumWas = ""; tempsUI(); draw(); if (!v) sumFit();
  say(v ? "Barre cachée.\n⋯ en haut à droite : « Montrer Figure, Énoncé, Chercher »." : "La barre est revenue, en haut."); }
const tempsUI = () => { const b = $("#m-temps"); if (!b) return; b.hidden = !onGuide; b.textContent = noTp ? "Montrer Figure, Énoncé, Chercher" : "Cacher Figure, Énoncé, Chercher"; };
$("#m-temps").addEventListener("click", () => tpHide(!noTp));
$("#help").addEventListener("click", () => { if (help) helpOff(); else helpOn(); });
try { if (!localStorage.getItem("proto-aide-vu")) $("#help").classList.add("new"); } catch (e) { /* stockage fermé */ }
$("#m-ph").addEventListener("click", () => { $("#menu-list").hidden = true; $("#ph-list").hidden = false; ui(); });
$("#phb").addEventListener("click", () => { const m = $("#ph-list"); m.hidden = !m.hidden; $("#menu-list").hidden = true; ui(); });
$("#menu").addEventListener("click", () => { $("#ph-list").hidden = true; ui(); });
const phDone = t => { $("#ph-list").hidden = true; build(); ui(); say(t); };
$("#ph-hide").addEventListener("click", () => { if (!F.ph) return; push(); F.ph.hid = !F.ph.hid; if (!F.ph.hid) delete F.ph.hid; phDone(F.ph.hid ? "Photo cachée : la figure seule.\n📷 → Montrer la photo." : "Photo remise."); });
$("#m-pale").addEventListener("click", () => { if (!F.ph) return; push(); F.ph.o = F.ph.o < 1 ? 1 : 0.45; phDone(F.ph.o < 1 ? "Photo plus pâle : la figure se voit mieux." : "Photo nette."); });
$("#m-unph").addEventListener("click", () => { if (!F.ph) return; push(); F.phOff = F.ph; delete F.phOff.hid; delete F.ph; phDone("Photo enlevée : la figure seule.\n📷 → Remettre la photo (au même endroit)."); });
$("#ph-clr").addEventListener("click", phClear);
$("#ph-back").addEventListener("click", () => { if (!F.phOff) return; push(); F.ph = F.phOff; delete F.phOff; phDone("Photo remise, au même endroit."); });
/* repérer les traits d'une photo déjà là (photo prise avant cette version, ou traits effacés) */
$("#ph-det").addEventListener("click", async () => { if (!F.ph) return; $("#ph-list").hidden = true; ui();
  const b = await phGet(F.ph.k).catch(() => null); if (!b) { say("La photo n'est pas sur cet appareil."); return; }
  if (F.ph.hid) { push(); delete F.ph.hid; build(); }
  /* repérer encore : les traits trouvés remplacent ceux déjà repassés (sinon 2 fois les mêmes traits, l'un sur l'autre) ; Annuler les remet */
  if (F.L.length || F.P.length) { push(); const ph = F.ph; F = VIDE(); F.ph = ph; focus = null; focusL = null; sel = null; build(); }
  try { await detectOn(await phCanvas(b, 1400)); } catch (e) { say("Cette photo ne s'ouvre pas."); } });
window.addEventListener("resize", () => setTimeout(draw, 80));

/* départ : la figure gardée sur cet appareil ; sinon une feuille vide et la carte de départ (T1, H5 : jamais la figure de quelqu'un d'autre) */
const VIDE = () => ({ ...JSON.parse(JSON.stringify(FIGS.vide)), all: false });
try { const g = JSON.parse(localStorage.getItem(KEY) || "null"); F = g && Array.isArray(g.P) && Array.isArray(g.L) ? g : VIDE(); } catch (e) { F = VIDE(); }
/* réglages de l'appli (même site, même stockage) : « Texte plus grand » ; suivi en direct si on le change dans l'appli (événement storage) */
function prefs() { let big = false; try { big = localStorage.getItem("angles-big") === "1"; } catch (e) { /* stockage fermé */ }
  document.documentElement.classList.toggle("big", big); setTxt(big ? 1.1875 : 1); }
prefs(); addEventListener("storage", e => { if (e.key === "angles-big" || e.key === null) { prefs(); draw(); } });
build(); fitAll(false); setTool("move"); booted = true;
phClean();
/* ---------- le guide de l'appli (P2 : l'appli calcule les étapes, le Tableau montre la figure) ----------
   guideGeom() : la figure telle que le guide la lit (points en pixels de l'écran, y vers le bas, comme l'appli), avec ce que dit le livre.
   guideShow(o) : o = { mk:{clé:"a"|"b"|"c"}, val:{clé:mesure}, hl:[clés], tap:fn(clé)|null } ; null = fin du guide (la figure se rouvre). */
let G = null, onGuide = null;
function guideGeom() {
  const sc = scene(), at = atoms(sc), rt = rightOf(sc, at), big = bigs(sc, at), pts = {};
  sc.pts.forEach(p => { pts[p.n] = { x: p.x, y: p.y }; });
  const lines = sc.lines.filter(L => L.on.length >= 2).map(L => { const FL = F.L.find(l => l.id === L.id); return { id: L.id, p: L.on.slice(), k: L.k === "line" || L.k === "ray" ? L.k : "seg", ...(FL && FL.nm ? { nm: "(" + FL.nm + ")" } : {}) }; });
  const ix = id => lines.findIndex(L => L.id === id), par = [];
  for (const fam of parFams()) for (let i = 0; i < fam.length; i++) for (let j = i + 1; j < fam.length; j++) { const a = ix(fam[i]), b = ix(fam[j]); if (a >= 0 && b >= 0) par.push([a, b]); }
  /* un angle droit codé (petit carré : 90 sans couleur), même partagé par un autre trait (complémentaires) */
  const rk = new Set(rt.right); for (const k of Object.keys(F.val || {})) if (F.val[k] === 90 && !F.mk[k]) rk.add(k);
  const right = [...rk].map(k => k.split("|")).filter(([v, a, b]) => pts[v] && pts[a] && pts[b]).map(([v, a, b]) => [a, v, b]);
  const V = F.val || {}, given = {}, find = [], off = [], read = {};
  for (const a of [...at, ...big]) { const k = a.key, n = typeof V[k] === "number";
    if (n && Math.abs(a.val - V[k]) >= 2) { off.push(k); read[k] = { r: Math.round(a.val), b: V[k], n: angName(a) }; }
    if (F.mk[k] === "c") find.push(k); else if ((n && !(V[k] === 90 && !F.mk[k])) || F.mk[k] === "a") given[k] = n ? V[k] : a.val; }
  for (const [x, y] of F.par || []) if (!parOk(x, y, sc)) off.push(x + "//" + y);
  /* le nom que le Tableau écrit (« On sait : ACD = 90° ») : le guide dit le même (exercice 71 : il disait ACE, le Tableau ACD) */
  const nm = {}; for (const a of [...at, ...big]) { const k = a.key; if (given[k] !== undefined || find.includes(k) || rk.has(k)) { const t = angName(a); if (/^[A-Z]/.test(t) && !/^en /.test(t)) nm[k] = t; } }
  return { pts, lines, par, right, step: 1, given, find, nm, an: { ...(F.an || {}) }, off, read, unk: sc.pts.map(p => p.n).filter(n => isUnk(n) || isHid(n)) };
}
/* pendant le guide : la vue va sur la figure de l'exercice (celle qui porte ses angles), dans la place laissée par la carte de l'étape */
let gZoomT = 0;
function guideZoom() { if (!G) return; const ns = new Set(Object.keys(G.mk).flatMap(k => k.split("|")).filter(n => E[n]));
  const b = ptsBox([...ns]); if (b) viewTo(b, false); }
window.addEventListener("resize", () => { if (G) { clearTimeout(gZoomT); gZoomT = setTimeout(guideZoom, 160); } });
function guideShow(o) {
  G = o ? { mk: o.mk || {}, val: o.val || {}, hl: new Set(o.hl || []), tap: o.tap || null } : null;
  document.documentElement.classList.toggle("guide", !!G);
  if (G) { if (valFor) valClose(); renClose(); $("#more-list").hidden = true; $("#menu-list").hidden = true; $("#ph-list").hidden = true; tool = "guide"; sel = null; focusL = null; focus = null; setFixed(); draw();
    if (o.zoom) { clearTimeout(gZoomT); gZoomT = setTimeout(guideZoom, 260); } }
  else if (tool === "guide") { tool = "move"; setFixed(); say(HINT.move); ui(); draw(); clearTimeout(gZoomT); gZoomT = setTimeout(() => fitAll(false), 260); }
}
/* « Aide-moi à trouver » : seulement dans l'appli (elle le demande), dès qu'il y a une figure */
/* « Aide-moi à trouver » seulement quand l'exercice cherche quelque chose (un « ? ») : avant, il refusait (T1, H6) ; le résumé propose alors de montrer l'angle cherché */
/* le bouton arrive sous le doigt qui vient de toucher l'angle (« ? ») : le clic qui suit ce toucher ne compte pas (400 ms, clic fantôme) ; arrivé sans toucher (figure rechargée, Annuler) : il marche tout de suite */
/* un toucher sur la figure replie les 3 temps */
$("#board").addEventListener("pointerdown", () => { if (!tpMin && onGuide && !G && !help && !tour) { tpMin = true; redraw(); } }, true);
let gbT = 0, lastDown = -1e9; /* -1e9 : performance.now() part de 0 au chargement de la page */ document.addEventListener("pointerdown", () => { lastDown = performance.now(); }, true);
function gbtnUI() { const b = $("#gbtn"); if (!b) return; const h = !onGuide || !!G || F.L.length < 2 || !Object.values(F.mk || {}).includes("c"); const t = performance.now(); if (b.hidden && !h && t - lastDown < 600) gbT = t; b.hidden = h; }
/* l'appli demande de corriger une mesure du livre (une donnée qui ne tient pas, #15) : la fenêtre de la mesure s'ouvre sur cet angle */
function valKey(k) { const sc = scene(), at = atoms(sc), a = [...at, ...bigs(sc, at)].find(q => q.key === k); if (!a) return false;
  if (tool !== "move") setTool("move"); valOpen(a, true); return true; }
function checkFn(fn) { onCheck = fn || null; }
function guideBtn(fn) { onGuide = fn || null; gbtnUI(); tempsUI(); sumWas = ""; draw(); sumFit(); }
$("#gbtn").addEventListener("click", () => { if (performance.now() - gbT < 400) return; if (onGuide) onGuide(); });
window.__api = { guideGeom, guideShow, guideBtn, checkFn, say, valKey, get G() { return G; }, valOpen, renOpen, holdAll, declarePar, parOk, detectOn, detectSegs, segsToFig, bookFig, readFig, readGlyph, templates, rename, erase, fitAll, zoomHidden, centerFig, small, seenPart, freeArea, setTool, onTap, scr, usr, get F() { return F; }, set F(v) { F = v; build(); }, build, draw };
