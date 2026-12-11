// MIRAGE TD — le jeu. Chaque tour est une preuve.
// Le plan : source/jeu/dashboard.md. Le moteur (calculs purs, testé sans navigateur) : ../moteur/.
import { genererCarte, CAMPAGNE, LIENS_MONDE, couverture } from "../moteur/generateur.js";
import { etatDepart } from "../moteur/solveur.js";
import { verifier, coups, LIENS } from "../moteur/liens.js";
import { rediger, lineName } from "../moteur/preuve.js";
import { Vague, DT, fabriquerTour, TOURS, ILLUSIONS, dansZone, chemin, pointA } from "../moteur/vague.js";
import { inSector, angTo, dist, vec } from "../moteur/geom.js";
import { creerVue, dessiner, eclats, placeTerrain, rayonTerrain, TOUR_COUL, COUL, OPT } from "./dessin.js";
import { S, reveil } from "./sons.js";
import { IC, LIEN_IC } from "./icones.js";

const $ = s => document.querySelector(s);
const MONDES = [
  { nom: "Le Carrefour", dit: "Des routes qui se croisent." },
  { nom: "Le Chantier", dit: "Des coins bien droits." },
  { nom: "Les Rails", dit: "Des voies parallèles." },
  { nom: "Le Fleuve", dit: "Des ponts en Z." },
  { nom: "Le Labo du Mirage", dit: "Rien n'est sûr ici." },
  { nom: "Le Canyon", dit: "Des triangles partout." },
  { nom: "La Tour du Mirage", dit: "3 étages. Tout ce que tu sais." },
];
const OUVERTS = 2; // mondes jouables dans cette version (les autres arrivent lot par lot)
const DIT_LIEN = {
  opp: "Face à face : même mesure.", line: "Sur une ligne droite : 180° en tout.", corner: "Dans le coin droit : 90° en tout.",
  corr: "En F, avec des parallèles : même mesure.", alt: "En Z, avec des parallèles : même mesure.", half: "La bissectrice coupe en 2 moitiés égales.", tri: "Dans un triangle : 180° en tout.",
};

// ---------- sauvegarde (rien ne quitte la tablette) ----------
const CLE = "mirage-v1";
const SV = (() => { try { return Object.assign({ etoiles: {}, usage: {}, maitrise: {}, confusions: {}, temps: 0 }, JSON.parse(localStorage.getItem(CLE) || "{}")); } catch (e) { return { etoiles: {}, usage: {}, maitrise: {}, confusions: {}, temps: 0 }; } })();
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(SV)); } catch (e) { /* stockage plein ou interdit : on joue quand même */ } };
const cleCarte = (m, i) => m + "-" + i;
const ouverte = (m, i) => m < OUVERTS && (i === 0 ? m === 0 || (SV.etoiles[cleCarte(m - 1, 3)] || 0) > 0 : (SV.etoiles[cleCarte(m, i - 1)] || 0) > 0);

// maîtrise d'un lien (dashboard 6) : appris (déjà prouvé une fois), sûr (3 preuves seul, sans erreur), expert (8, presque sans erreur)
function cran(l) {
  const u = SV.usage[l] || 0, m = SV.maitrise[l] || { ok: 0, faux: 0 };
  if (m.ok >= 8 && m.faux * 4 <= m.ok) return "expert";
  if (m.ok >= 3) return "sûr";
  return u ? "appris" : "";
}

// ---------- écrans ----------
function ecran(id) { for (const e of document.querySelectorAll(".ecran")) e.classList.toggle("on", e.id === id); if (id !== "jeu") doigt(null); }
$("#jouer").onclick = () => { reveil(); const n = SV.coachFait ? prochaine() : [0, 0]; if (n) lancer(n[0], n[1]); else listeMondes(); };
$("#vers-mondes").onclick = () => { reveil(); listeMondes(); };
$("#m-retour").onclick = () => ecran("accueil");
$("#j-retour").onclick = () => { P = null; listeMondes(); };
function prochaine() { for (let m = 0; m < OUVERTS; m++) for (let i = 0; i < 4; i++) if (ouverte(m, i) && !SV.etoiles[cleCarte(m, i)]) return [m, i]; return null; }
function listeMondes() {
  const nx = prochaine();
  $("#liste").innerHTML = MONDES.map((M, m) => {
    const ouv = m < OUVERTS, n = m === 6 ? 3 : 4;
    const tours = LIENS_MONDE[m].filter(l => m === 0 || !LIENS_MONDE[m - 1].includes(l)).map(l => { const c = cran(l); return `<span class="puce" style="color:${TOUR_COUL[l]}">${TOURS[l].nom}${c ? ` · <i>${c}</i>` : ""}</span>`; }).join("");
    const btns = Array.from({ length: n }, (_, i) => {
      const o = ouv && ouverte(m, i), e = SV.etoiles[cleCarte(m, i)] || 0;
      return `<button class="cbtn ${o ? "" : "ferme"} ${nx && nx[0] === m && nx[1] === i ? "next" : ""}" ${o ? `data-c="${m},${i}"` : "disabled"} aria-label="Carte ${m + 1}-${i + 1}">${m + 1}-${i + 1}<span class="st">${"★".repeat(e)}</span></button>`;
    }).join("");
    return `<div class="mcarte ${ouv ? "" : "ferme"}"><h2>${m === 6 ? "" : m + 1 + ". "}${M.nom}</h2><p>${ouv ? M.dit : "Arrive bientôt."}</p><div class="tours">${tours}</div><div class="cartes">${btns}</div></div>`;
  }).join("");
  for (const b of document.querySelectorAll("[data-c]")) b.onclick = () => { const [m, i] = b.dataset.c.split(",").map(Number); lancer(m, i); };
  ecran("monde");
}

// ---------- une partie ----------
let P = null;
const V = creerVue($("#cv"));
const fmt = v => String(Math.round(v * 100) / 100).replace(".", ",");
// ponctuation à la française : jamais « ? » ou « : » seul en début de ligne (espace insécable)
const angHTML = s => s.replace(/« /g, "«\u00a0").replace(/ (»|:|\?|!|;)/g, "\u00a0$1").replace(/\^([^^]+)\^/g, '<span class="ang">$1</span>');
const angVoix = s => s.replace(/\^([^^]+)\^/g, (m, x) => "l'angle " + x.split("").join(" ")).replace(/\/\//g, "parallèle à").replace(/°/g, " degrés").replace(/−/g, " moins ");

function lancer(m, i) {
  const g = genererCarte(m, i, 1);
  const { C, carteJeu: cj } = g;
  P = {
    m, i, C, cj, st: etatDepart(C, cj.givens), tours: [], E: cj.energie.depart, vies: 10, k: 0, phase: "prep", sel: null, calc: null, piece: null, geste: null,
    erreurs: 0, aide: false, copie: [], connus: {}, sim: null, acc: 0, vitesse: 1, dernier: performance.now(), doigtVu: 0, tirSon: 0, vus: new Set(), debut: performance.now(),
  };
  P.donnesCode = C.right.filter(q => q.secs.length === 1).map(q => q.secs[0]);
  P.appris = liensAuDebut();
  P.coach = cj.tuto && !SV.coachFait ? { i: 0, attend: null } : null;
  ecran("jeu"); disposer(); preparer(true);
  if (P.coach) coachMontre();
}
function liensAuDebut() {
  const { cj, m, i } = P;
  if (cj.intro) { const s = new Set(); for (const [k, ls] of Object.entries(cj.intro)) if (+k <= 0) ls.forEach(l => s.add(l)); return s; }
  return new Set(LIENS_MONDE[m]);
}
function nouveauxLiens() {
  const { cj, k } = P, n = [];
  if (cj.intro && cj.intro[k]) for (const l of cj.intro[k]) if (!P.appris.has(l)) { P.appris.add(l); n.push(l); }
  if (!cj.intro && P.k === 0 && P.i === 0 && P.m > 0) for (const l of LIENS_MONDE[P.m]) if (!LIENS_MONDE[P.m - 1].includes(l)) n.push(l);
  return n;
}
const instantane = () => ({ tours: P.tours.slice(), E: P.E, vies: P.vies, val: { ...P.st.val }, copie: P.copie.slice(), connus: { ...P.connus } });
function preparer(debut) {
  P.phase = "prep"; P.sim = null; P.sel = null; P.calc = null; P.piece = null; P.geste = null;
  if (!debut) P.E += P.cj.energie.parVague;
  P.snap = instantane();
  annonce(); hud(); onSait();
  const neufs = nouveauxLiens();
  if (neufs.length) carteNouveau(neufs);
  else if (debut) bulle(P.cj.tuto ? "Protège le Noyau !" : `Carte ${P.m + 1}-${P.i + 1} : ${P.cj.vagues.length} vagues.`);
  else bulle(`Vague ${P.k + 1} : prépare-toi.`);
  actions();
  P.dernier = performance.now();
  if (!neufs.length && !debut) coachSur("prep");
}
function annonce() {
  const g = P.cj.vagues[P.k] || [], n = {};
  for (const x of g) n[x.path] = (n[x.path] || 0) + x.n;
  P.annonce = { paths: Object.keys(n).map(Number), n };
}
function hud() {
  $("#j-titre").textContent = `${P.m + 1}-${P.i + 1} ${MONDES[P.m].nom}`;
  $("#j-e").innerHTML = IC.energie + `<b>${P.E}</b>`;
  $("#j-v").innerHTML = IC.noyau + `<b>${Math.max(0, P.vies)}</b>`;
  $("#j-w").textContent = `${Math.min(P.k + 1, P.cj.vagues.length)}/${P.cj.vagues.length}`;
}
function onSait() {
  const { C, cj } = P, f = [];
  for (const id of cj.givens) {
    const s = C.sectors[id];
    if (s) f.push([`^${s.name}^ = ${fmt(s.tv)}°`, id]);
    else { const b = C.bis.find(b => b.whole.id === id); if (b) f.push(`^${b.whole.name}^ = ${fmt(b.whole.tv)}°`); }
  }
  for (const q of C.right) f.push(`^${q.name}^ = 90° (petit carré)`);
  for (const [a, b] of C.par) f.push(`${lineName(C, a)} // ${lineName(C, b)}`);
  for (const b of C.bis) f.push(`${lineName(C, b.road)} coupe ^${b.whole.name}^ en 2 moitiés égales`);
  const el = $("#onsait");
  el.innerHTML = `<b id="os-t">On sait</b>` + f.map(x => Array.isArray(x) ? `<button class="f" data-os="${x[1]}">${angHTML(x[0])}</button>` : `<span class="f">${angHTML(x)}</span>`).join("");
  $("#os-t").onclick = () => el.classList.toggle("plie");
  for (const b of el.querySelectorAll("[data-os]")) b.onclick = () => { const s = C.sectors[b.dataset.os]; P.flash = { id: b.dataset.os, t: performance.now() }; S.toucher(); parle(`^${s.name}^ = ${fmt(s.tv)}°`); };
}
function bulle(t, bolt) { $("#b-t").innerHTML = angHTML(t); $("#bulle").classList.toggle("bolt", !!bolt); P && (P.bulleTxt = t); }
$("#b-say").innerHTML = IC.voix;
$("#b-say").onclick = () => {
  if (!P || !("speechSynthesis" in window)) return;
  parle(P.bulleTxt || "");
};
function parle(t) { if (!("speechSynthesis" in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(angVoix(t)); u.lang = "fr-FR"; u.rate = 0.95; speechSynthesis.speak(u); }

// ---------- le panneau d'actions (une seule chose à faire à la fois) ----------
function actions() {
  actions0();
  const c = coachActif() ? coachEtape() : null;
  for (const b of document.querySelectorAll("#act button")) { const off = !!c && !(c.el && b.closest(c.el)); b.disabled = off; b.classList.toggle("eteint", off); }
  $("#onsait").classList.toggle("cache", !!(P && P.coach && P.coach.i < COACH.findIndex(c => c.onsait)));
  ajuster(); if (P && P.coach) requestAnimationFrame(coachUI);
}
function actions0() {
  const a = $("#act");
  if (!P) return;
  if (P.phase === "vague") { a.innerHTML = ""; return; } // pendant la vague : on regarde, rien à toucher
  if (P.geste) { // pendant un geste : rien d'autre à toucher que la carte (et Annuler)
    a.innerHTML = `<div class="ligne"><button class="btn" id="a-ann">Annuler</button></div>`;
    $("#a-ann").onclick = annulerSel; return;
  }
  if (P.calc) {
    // peu de place (petit téléphone, tablette couchée) : 5 colonnes, Poser à côté de l'écran
    const serre = P.panH < 480;
    const keys = serre ? ["OK", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "−", "+", "×", "÷", "⌫"] : ["7", "8", "9", "⌫", "4", "5", "6", "−", "1", "2", "3", "+", "0", "×", "÷", "OK"];
    a.innerHTML = `<div class="calc${serre ? " serre" : ""}"><div class="ecr" id="c-ecr">${P.calc.txt || "&nbsp;"}</div>${keys.map(k => `<button data-k="${k}" class="${k === "OK" ? "ok" : /[−+×÷]/.test(k) ? "op" : ""}">${k === "OK" ? "Poser" : k}</button>`).join("")}</div>
      <div class="ligne"><button class="btn" id="a-ann">Annuler</button><button class="btn" id="a-ind">${IC.bolt} Indice</button></div>`;
    for (const b of a.querySelectorAll("[data-k]")) b.onclick = () => touche(b.dataset.k);
    $("#a-ann").onclick = annulerSel; $("#a-ind").onclick = indice;
    return;
  }
  if (P.sel) {
    const ls = ["opp", "line", "corner", "corr", "alt", "half", "tri"].filter(l => P.appris.has(l));
    a.innerHTML = `<div class="liens">${ls.map(l => `<button class="lb ${P.neufs && P.neufs.includes(l) ? "neuf" : ""} ${P.sel.glow === l ? "glow" : ""}" data-l="${l}" style="color:${TOUR_COUL[l]}">${LIEN_IC[l]}<span>${LIENS[l].court}<br><small style="color:#d9d5ff;font-weight:600">${TOURS[l].nom}</small></span></button>`).join("")}</div>
      <div class="ligne"><button class="btn" id="a-ann">Annuler</button><button class="btn" id="a-ind">${IC.bolt} Indice</button></div>`;
    for (const b of a.querySelectorAll("[data-l]")) b.onclick = () => choisirLien(b.dataset.l);
    $("#a-ann").onclick = annulerSel; $("#a-ind").onclick = indice;
    return;
  }
  a.innerHTML = `<button class="btn prim" id="a-go">Lancer la vague ${P.k + 1}</button><div class="note">Une tour : 2 ${IC.energie.replace('class="i"', 'class="i" style="width:15px;height:15px;color:#ffd23f;vertical-align:-2px"')}</div>`;
  $("#a-go").onclick = lancerVague;
}

// ---------- toucher la carte ----------
function terrainSous(mp) {
  const { C } = P; let best = null;
  for (const id of C.terrains) {
    const s = C.sectors[id], v = C.verts[s.v], d = dist(v.p, mp), R = rayonTerrain(C, s.v) * 1.45;
    const lab = placeTerrain(C, id).lab;
    if (dist(lab, mp) < 46 / Math.min(1, V.s / 0.414)) { const sc = dist(lab, mp) * 0.5; if (!best || sc < best.sc) best = { id, sc }; continue; }
    if (d > R || d < 6 || !inSector(angTo(v.p, mp), s.a.d, s.a.d + s.dv)) continue;
    if (!best || d < best.sc) best = { id, sc: d };
  }
  return best && best.id;
}
const cv = $("#cv");
let geste = null;
cv.addEventListener("pointerdown", e => {
  if (!P) return; reveil();
  const r = cv.getBoundingClientRect(), mp = V.toMap([e.clientX - r.left, e.clientY - r.top]);
  P.dernier = performance.now(); doigt(null);
  if (P.geste) { cv.setPointerCapture(e.pointerId); geste = { id: e.pointerId, a: angTo(P.geste.o, mp) }; return; }
  if (P.phase !== "prep" || P.piece || P.calc) { if (P.calc) bulle(coachActif() ? coachEtape().txt : "Écris ton calcul, puis Poser."); return; }
  const id = terrainSous(mp);
  if (coachActif()) { const c = coachEtape(); if (!c.terrain || id !== c.terrain) { bulle(c.txt); coachRappel(); return; } }
  if (id) toucherTerrain(id);
});
cv.addEventListener("pointermove", e => {
  if (!geste || !P || !P.geste || e.pointerId !== geste.id) return;
  const r = cv.getBoundingClientRect(), mp = V.toMap([e.clientX - r.left, e.clientY - r.top]), a = angTo(P.geste.o, mp);
  let d = a - geste.a; while (d > 180) d -= 360; while (d < -180) d += 360;
  geste.a = a; P.geste.rot += d;
  if (Math.abs(P.geste.rot) >= (P.geste.need || 160)) { const g = P.geste; P.geste = null; geste = null; g.fin(); }
});
const finGeste = () => { if (geste && P && P.geste) { const g = P.geste; if (Math.abs(g.rot) < (g.need || 160)) { g.rot = 0; g.rate++; bulle(g.encore ? g.encore(g.rate) : g.rate >= 2 ? "Tourne ton doigt autour du carrefour." : "Encore : un demi-tour complet."); } } geste = null; };
cv.addEventListener("pointerup", finGeste); cv.addEventListener("pointercancel", finGeste);

function toucherTerrain(id) {
  const { st } = P, connu = st.val[id] != null, tour = P.tours.find(t => t.T === id);
  if (P.sel) {
    if (id === P.sel.T) { annulerSel(); return; }
    if (connu) {
      const k = P.sel.src.indexOf(id);
      if (k >= 0) P.sel.src.splice(k, 1); else P.sel.src.push(id);
      S.toucher();
      bulle(P.sel.src.length ? "Choisis le lien." : "Touche un angle connu.");
      if (P.sel.src.length) coachSur("source");
      return;
    }
    choisirCible(id); return;
  }
  if (tour) {
    P.tourChoisie = id; S.toucher();
    const c = P.copie.find(x => x.T === id);
    bulle(tour.link === "borne" ? "Borne : posée sur une donnée." : `${TOURS[tour.link].nom} : ${LIENS[tour.link].court}.`);
    if (c) setTimeout(() => P && P.tourChoisie === id && (P.tourChoisie = null), 2500);
    return;
  }
  if (P.E < 2) { bulle("Plus assez d'énergie. Lance la vague !"); S.rate(); return; }
  if (connu) { // une donnée (ou un angle déjà prouvé) : la tour se pose tout de suite
    const coup = P.connus[id];
    poser(id, coup ? coup.link : "borne", coup || null, coup ? coup.red : null, false);
    return;
  }
  choisirCible(id);
}
function choisirCible(id) {
  P.sel = { T: id, src: [], err: 0, ind: 0, aide: false };
  P.tourChoisie = null; S.toucher();
  bulle("Touche un angle connu.");
  actions(); coachSur("cible");
}
function annulerSel() { P.sel = null; P.calc = null; P.piece = null; P.geste = null; bulle("D'accord."); actions(); }

// ---------- prouver ----------
function choisirLien(link) {
  const { C, st, sel } = P;
  P.dernier = performance.now(); doigt(null);
  if (!sel.src.length) { bulle("D'abord, touche un angle connu."); S.rate(); return; }
  const res = verifier(C, st, sel.T, link, sel.src);
  if (res.ok && P.E < 2) { annulerSel(); bulle("Plus assez d'énergie. Lance la vague !"); S.rate(); return; }
  if (res.ok) {
    S.clac(); coachSur("lien");
    // les 3 premières fois, le joueur fait le geste lui-même (dashboard 4.3, point 7)
    const premiere = (SV.usage[link] || 0) < 3;
    if (premiere && link === "opp") return gesteDemiTour(res);
    if (premiere && (link === "line" || link === "corner")) { const r = regionCalc(res); if (r) return gesteBalaye(res, r); }
    animerJuste(res, () => apresJuste(res));
    return;
  }
  if (res.code === "manque") { bulle(res.pourquoi + " Touche-le aussi."); S.toucher(); return; }
  // un lien faux : il coûte 1, la pièce ne tombe pas juste, et on dit pourquoi
  P.E = Math.max(0, P.E - 1); P.erreurs++; sel.err++;
  const bons = coups(C, st, sel.T, [...P.appris]).map(c => c.link);
  for (const b of bons) SV.confusions[link + ">" + b] = (SV.confusions[link + ">" + b] || 0) + 1;
  SV.maitrise[link] = SV.maitrise[link] || { ok: 0, faux: 0 }; SV.maitrise[link].faux++; sauver();
  S.rate(); pulse("#j-e");
  animerFaux(link, sel.src[0], sel.T);
  bulle(res.pourquoi + (bons.length ? "" : " Prouve d'abord un voisin."));
  sel.src = [];
  hud();
  if (P.E < 2) { setTimeout(() => { if (P && P.sel === sel) { annulerSel(); bulle("Plus assez d'énergie. Lance la vague !"); } }, 1400); return; }
  if (sel.err >= 2 && sel.ind === 0) setTimeout(() => P && P.sel === sel && indice(), 1300);
}
function apresJuste(res) {
  if (res.kind === "same") return poser(P.sel.T, res.link, res, null, true);
  P.calc = { res, txt: "", err: 0 };
  const tot = res.div ? "" : res.tot;
  const debut = (SV.usage[res.link] || 0) < 3, connus = res.src.map(id => fmt(P.st.val[id]) + "°").join(" et ");
  bulle(res.div ? (debut ? `L'angle entier fait ${connus}. Le « ? » en est la moitié : divise par 2.` : "La moitié : divise par 2.")
    : debut ? `${res.link === "corner" ? "Le coin droit fait 90°" : res.link === "tri" ? "Le triangle fait 180°" : "La ligne droite fait 180°"} en tout. Le « ? », c'est ce qui reste sans ${connus}.`
    : res.link === "corner" ? "Le coin droit : 90° en tout." : res.link === "tri" ? "Le triangle : 180° en tout." : "La ligne droite : 180° en tout.");
  piecePlan(res);
  actions();
  void tot; coachSur("calc");
}
function touche(k) {
  const c = P.calc; P.dernier = performance.now(); doigt(null); S.toucher();
  if (k === "⌫") c.txt = c.txt.slice(0, -1);
  else if (k === "OK") return valider();
  else if (c.txt.length < 18) c.txt += k;
  const v = calculer(c.txt);
  $("#c-ecr").innerHTML = (c.txt || "&nbsp;") + (v != null && /[−+×÷]/.test(c.txt) ? `<span class="res">= ${fmt(v)}</span>` : "");
}
function calculer(t) {
  const s = t.replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/");
  if (!/^[0-9+\-*/]+$/.test(s)) return null;
  const tok = s.match(/\d+|[+\-*/]/g); let i = 0;
  const num = () => { const x = tok[i++]; return x && /\d/.test(x) ? +x : NaN; };
  const term = () => { let v = num(); while (tok[i] === "*" || tok[i] === "/") { const o = tok[i++], w = num(); v = o === "*" ? v * w : v / w; } return v; };
  let v = term(); while (tok[i] === "+" || tok[i] === "-") { const o = tok[i++], w = term(); v = o === "+" ? v + w : v - w; }
  return i === tok.length && isFinite(v) ? v : null;
}
function valider() {
  const c = P.calc, v = calculer(c.txt), r = c.res;
  if (v == null) { bulle("Écris un nombre ou un calcul."); return; }
  if (Math.abs(v - r.value) < 1e-9) { S.clac(); return poser(P.sel.T, r.link, r, null, true); }
  c.err++; P.erreurs++; S.rate();
  const vals = r.src.map(id => P.st.val[id]), tot = r.tot, rest = r.div ? `${fmt(vals[0])} ÷ 2` : `${tot} − ${vals.map(fmt).join(" − ")}`;
  let t;
  if (c.err >= 3) { t = `${rest} = ${fmt(r.value)}. Écris ${fmt(r.value)}.`; P.sel.aide = true; P.aide = true; }
  else if (c.err === 2) t = `Calcule ${rest}.`;
  else if (vals.some(x => Math.abs(x - v) < 1e-9)) t = "Ça, c'est l'angle connu. Et l'autre ?";
  else if (tot && Math.abs(v - tot) < 1e-9) t = `${tot}°, c'est le tout. Enlève le connu.`;
  else if (tot && v > tot) t = `Trop grand : le tout fait ${tot}°.`;
  else t = "Pas encore. Refais le calcul.";
  bulle(t); c.txt = ""; actions();
}
function poser(T, link, coup, red, prouve) {
  const { C, st } = P;
  if (coup) st.val[T] = coup.value;
  const aide = !!(P.sel && P.sel.aide), err = !!(P.sel && P.sel.err);
  const r = red || (coup ? rediger(C, T, coup, st.val) : null);
  P.tours.push({ T, link, coup, red: r, nait: performance.now() });
  P.E -= 2;
  if (coup) {
    P.connus[T] = { ...coup, red: r };
    if (prouve) {
      P.copie.push({ T, link, red: r, aide });
      SV.usage[link] = (SV.usage[link] || 0) + 1;
      SV.maitrise[link] = SV.maitrise[link] || { ok: 0, faux: 0 };
      if (!aide && !err) SV.maitrise[link].ok++;
      sauver();
    }
  }
  P.sel = null; P.calc = null; P.piece = null; P.tourChoisie = T;
  setTimeout(() => P && P.tourChoisie === T && (P.tourChoisie = null), 1800);
  S.tour(); eclats(V, placeTerrain(C, T).tour, TOUR_COUL[link], 18, performance.now());
  bulle(link === "borne" ? "Tour posée !" : `${TOURS[link].nom} ! ${LIENS[link].court}.`);
  hud(); actions(); P.dernier = performance.now();
  coachSur("tour");
}

// ---------- la pièce en forme d'angle ----------
const COLS = id => (P.cj.givens.includes(id) || P.donnesCode.includes(id) ? COUL.o : COUL.b);
function animerJuste(res, fin) {
  const { C } = P, T = C.sectors[P.sel.T], s = C.sectors[res.src[0]] || null, R = rayonTerrain(C, T.v);
  const now = performance.now();
  if (!s || res.kind !== "same") return fin();
  const Vs = C.verts[s.v].p, Vt = C.verts[T.v].p, txt = fmt(P.st.val[s.id]) + "°", col = COLS(s.id);
  let frame;
  if (res.link === "opp") frame = e => ({ o: Vt, a: s.a.d + 180 * e, w: s.dv, R, col, txt });
  else if (res.link === "corr") frame = e => ({ o: [Vs[0] + (Vt[0] - Vs[0]) * e, Vs[1] + (Vt[1] - Vs[1]) * e], a: s.a.d + (T.a.d - s.a.d) * e, w: s.dv + (T.dv - s.dv) * e, R, col, txt });
  else if (res.link === "alt") { const M = [(Vs[0] + Vt[0]) / 2, (Vs[1] + Vt[1]) / 2]; frame = e => { const a = Math.PI * e, c = Math.cos(a), sn = Math.sin(a), x = Vs[0] - M[0], y = Vs[1] - M[1]; return { o: [M[0] + c * x - sn * y, M[1] + sn * x + c * y], a: s.a.d + 180 * e, w: s.dv + (T.dv - s.dv) * e, R, col, txt }; }; }
  else frame = e => ({ o: Vt, a: s.a.d + (T.a.d - s.a.d) * e, w: s.dv + (T.dv - s.dv) * e, R, col, txt });
  P.piece = { t0: now, dur: 750, frame, cache: P.sel.T, fin };
}
function animerFaux(link, srcId, Tid) {
  const { C } = P, s = C.sectors[srcId], T = C.sectors[Tid]; if (!s) return;
  const Vs = C.verts[s.v].p, Vt = C.verts[T.v].p, R = rayonTerrain(C, s.v), txt = fmt(P.st.val[srcId]) + "°", col = COLS(srcId);
  let frame;
  if (link === "opp" && s.v === T.v) frame = (e, now) => ({ o: Vs, a: s.a.d + 180 * e, w: s.dv, R, col, txt, shake: e >= 1 && now });
  else frame = (e, now) => ({ o: [Vs[0] + (Vt[0] - Vs[0]) * e, Vs[1] + (Vt[1] - Vs[1]) * e], a: s.a.d + (T.a.d + (T.dv - s.dv) / 2 - s.a.d) * e, w: s.dv, R, col: "#ff9f5a", txt, shake: e >= 1 });
  const pc = { t0: performance.now(), dur: 650, frame, fin: () => setTimeout(() => { if (P && P.piece === pc) P.piece = null; }, 700) };
  P.piece = pc;
}
function piecePlan(res) {
  const { C } = P, T = C.sectors[P.sel.T], R = rayonTerrain(C, T.v);
  const parts = res.src.filter(id => C.sectors[id] && C.sectors[id].v === T.v).map(id => ({ a: C.sectors[id].a.d, w: C.sectors[id].dv, col: COLS(id), txt: null }));
  const rg = res.link === "line" || res.link === "corner" ? regionCalc(res) : null;
  P.piece = { t0: performance.now(), dur: 400, cache: P.sel.T, frame: () => ({ o: C.verts[T.v].p, a: T.a.d, w: T.dv, R: R * 1.02, col: COUL.p, txt: "?", extra: parts, cadre: rg ? { a: rg.a0, w: rg.W, txt: res.tot + "°" } : null }) };
}
function gesteDemiTour(res) {
  const { C } = P, s = C.sectors[res.src[0]], T = C.sectors[P.sel.T], R = rayonTerrain(C, T.v), txt = fmt(P.st.val[s.id]) + "°", col = COLS(s.id);
  P.geste = { o: C.verts[T.v].p, rot: 0, rate: 0, fin: () => { const r0 = P.piece; void r0; animerJuste(res, () => apresJuste(res)); } };
  P.piece = { t0: performance.now(), dur: 1, frame: () => P.geste ? { o: C.verts[T.v].p, a: s.a.d + P.geste.rot, w: s.dv, R, col, txt } : null };
  bulle("Fais-lui faire un demi-tour !");
  actions(); P.dernier = performance.now() - 2500; // le doigt dessiné montre le geste tout de suite
}

// la ligne droite (demi-tour plat) ou le coin droit (quart de tour) à balayer : début dessiné et largeur dessinée
function regionCalc(res) {
  const { C } = P, ids = res.link === "line" ? [P.sel.T, ...res.src] : res.info.right.secs.slice();
  const ss = ids.map(id => C.sectors[id]); if (ss.some(x => !x) || ss.some(x => x.v !== ss[0].v)) return null;
  const W = ss.reduce((a, x) => a + x.dv, 0);
  for (const s0 of ss) { const ok = ss.every(x => { let d = x.a.d - s0.a.d; while (d < 0) d += 360; while (d >= 360) d -= 360; return d < W - 0.5; }); if (ok) return { v: ss[0].v, a0: s0.a.d, W, tot: res.tot }; }
  return null;
}
function gesteBalaye(res, r) {
  const { C } = P, o = C.verts[r.v].p, R = rayonTerrain(C, r.v), plat = res.link === "line";
  P.geste = { o, rot: 0, rate: 0, need: r.W * 0.9,
    encore: n => n >= 2 ? (plat ? "Glisse d'un bout de la ligne à l'autre." : "Glisse d'un côté du coin à l'autre.") : "Encore : jusqu'au bout.",
    fin: () => { S.clac(); apresJuste(res); } };
  P.piece = { t0: performance.now(), dur: 1, frame: () => {
    if (!P.geste) return null; const g = P.geste, w = Math.min(r.W, Math.abs(g.rot)), a = g.rot >= 0 ? r.a0 : r.a0 + r.W - w;
    return { o, a, w: Math.max(1, w), R: R * 1.02, col: "#ffd23f", txt: w > r.W * 0.5 ? (plat ? "180°" : "90°") : null, txtR: 1.3, cadre: { a: r.a0, w: r.W } };
  } };
  bulle(plat ? "Balaye la ligne droite avec ton doigt : 180°." : "Balaye le coin droit avec ton doigt : 90°.");
  actions(); P.dernier = performance.now() - 2500;
}

// ---------- l'aide : Bolt (raison d'abord, puis le lien, puis le calcul) ----------
function indice() {
  const { C, st, sel } = P; if (!sel) return;
  sel.aide = true; P.aide = true;
  const m = coups(C, st, sel.T, [...P.appris]);
  if (!m.length) {
    bulle("Bolt : prouve d'abord un voisin.", true);
    const autre = C.terrains.find(id => st.val[id] == null && coups(C, st, id, [...P.appris]).length);
    if (autre) doigt(ecranDe(placeTerrain(C, autre).lab));
    return;
  }
  const c = m[0]; sel.ind++;
  if (P.calc) { const vals = c.src.map(id => st.val[id]); bulle(`Bolt : ${c.div ? fmt(vals[0]) + " ÷ 2" : c.tot + " − " + vals.map(fmt).join(" − ")} = ${fmt(c.value)}.`, true); return; }
  if (sel.ind === 1 || !c.src.every(x => sel.src.includes(x))) {
    sel.src = c.src.slice(); bulle("Bolt : pars de cet angle.", true);
    doigt(ecranDe(placeTerrain(C, c.src[0]).lab)); return;
  }
  sel.glow = c.link; actions(); bulle(`Bolt : ${DIT_LIEN[c.link]}`, true);
  const b = document.querySelector(`[data-l="${c.link}"]`); if (b) doigt(centreDe(b));
}

// ---------- la vague ----------
function lancerVague() {
  if (P.phase !== "prep") return;
  P.sel = null; P.calc = null; P.piece = null; P.tourChoisie = null;
  P.phase = "vague"; P.acc = 0;
  P.sim = new Vague(P.C, P.cj, P.tours.map(t => ({ T: t.T, link: t.link, coup: t.coup, cert: !!t.cert })), P.cj.vagues[P.k], P.cj.hpk * (1 + 0.12 * P.k));
  P.annonce = null; S.vague(); bulle("Regarde tes tours travailler !"); actions(); doigt(null);
  coachSur("vague");
}
function pasVague(now, dt) {
  P.acc += Math.min(0.1, dt) * P.vitesse;
  while (P.acc >= DT && P.phase === "vague") {
    P.acc -= DT; P.sim.step();
    for (const ev of P.sim.ev) {
      if (ev.k === "tir") { V.tirs.push({ a: ev.T.pos, b: ev.e.p.slice(), c: TOUR_COUL[ev.T.link], t: now }); ev.T.flash = now; if (now - P.tirSon > 90) { S.tir(); P.tirSon = now; } }
      else if (ev.k === "mort") { eclats(V, ev.e.p, "#c9b8ff", 14, now); S.mort(); }
      else if (ev.k === "fuite") { P.vies -= ev.e.I.vies; P.coupNoyau = now; S.fuite(); pulse("#j-v"); hud(); if (P.vies <= 0) return perdu(); }
    }
    if (P.sim.fini) return finVague();
  }
}
function finVague() {
  P.k++;
  if (P.k >= P.cj.vagues.length) return victoire();
  preparer(false);
}
function perdu() {
  P.phase = "perdu"; S.rate();
  boite(`<h2>Le Noyau est tombé</h2><p>La ville a tenu jusqu'à la vague ${P.k + 1}.<br>Rien n'est perdu : on rejoue cette vague.</p>
    <div class="ligne"><button class="btn prim" id="v-re">${IC.rejouer} Rejouer la vague</button></div><div class="ligne" style="margin-top:8px"><button class="btn" id="v-carte">Recommencer la carte</button></div>`);
  $("#v-re").onclick = () => {
    const s = P.snap; Object.assign(P, { tours: s.tours.slice(), E: s.E, vies: s.vies, copie: s.copie.slice(), connus: { ...s.connus }, phase: "prep", sim: null, sel: null, calc: null, piece: null, geste: null });
    P.st.val = { ...s.val }; boite(null); annonce(); hud(); actions(); bulle(`On rejoue la vague ${P.k + 1}.`); P.dernier = performance.now();
  };
  $("#v-carte").onclick = () => { boite(null); lancer(P.m, P.i); };
}
function victoire() {
  P.phase = "fin";
  const n = 1 + (P.erreurs === 0 ? 1 : 0) + (!P.aide && P.vies === 10 ? 1 : 0), cle = cleCarte(P.m, P.i);
  SV.etoiles[cle] = Math.max(SV.etoiles[cle] || 0, n); SV.temps += Math.round((performance.now() - P.debut) / 1000); sauver();
  S.victoire();
  const pourquoi = [P.erreurs ? "" : "Aucune erreur.", !P.aide && P.vies === 10 ? "Sans aide, Noyau intact." : ""].filter(Boolean).join(" ");
  boite(`<h2>La ville tient !</h2><div class="etoiles">${Array.from({ length: n }, (_, i) => `<span style="animation-delay:${0.3 + i * 0.35}s">★</span>`).join("")}</div>
    <p>${P.copie.length} tour${P.copie.length > 1 ? "s" : ""} prouvée${P.copie.length > 1 ? "s" : ""}. ${pourquoi}</p>
    <div class="ligne"><button class="btn prim" id="v-suiv">${IC.suivant} Carte suivante</button></div>
    <div class="ligne" style="margin-top:8px"><button class="btn" id="v-copie">${IC.copie} Ta copie</button><button class="btn" id="v-re">${IC.rejouer} Rejouer</button></div>`);
  for (let i = 0; i < n; i++) setTimeout(() => S.etoile(), 300 + i * 350);
  $("#v-copie").onclick = copie;
  $("#v-re").onclick = () => { boite(null); lancer(P.m, P.i); };
  $("#v-suiv").onclick = () => { boite(null); const nx = prochaine(); if (nx) lancer(nx[0], nx[1]); else listeMondes(); };
}
function copie() {
  const { C } = P;
  const L = P.copie.map((x, k) => `<div class="q">${k + 1}. Calcul de ${angHTML("^" + C.sectors[x.T].name + "^")}${x.aide ? ' <span class="aide">(avec un coup de pouce)</span>' : ""}</div>
    <div class="r">On sait que ${angHTML(x.red.s)}</div>${x.red.o ? `<div class="r"><i>${angHTML(x.red.o)}</i></div>` : ""}<div class="r">Donc ${x.red.d.map(angHTML).join("<br>")}</div><div class="sens">Le sens : ${angHTML(x.red.h)}</div>`).join("");
  boite(`<h2>Ta copie</h2><div class="copie"><h3>Carte ${P.m + 1}-${P.i + 1} · ${MONDES[P.m].nom}</h3>${L || "<p>Pas encore de tour prouvée.</p>"}</div>
    <div class="ligne noprint" style="margin-top:12px"><button class="btn" id="c-imp">${IC.imprimer} Imprimer</button><button class="btn prim" id="c-ok">Fermer</button></div>`);
  $("#c-imp").onclick = () => window.print();
  $("#c-ok").onclick = () => victoire();
}
function carteNouveau(neufs) {
  P.neufs = neufs; S.nouveau();
  boite(neufs.map(l => `<div class="nouv"><span style="color:${TOUR_COUL[l]}">${LIEN_IC[l].replace('class="i"', 'class="i" style="width:72px;height:72px"')}</span><div><h2 style="color:${TOUR_COUL[l]}">Nouvelle tour : ${TOURS[l].nom}</h2><p style="margin:4px 0 0">${LIENS[l].nom}. ${DIT_LIEN[l]}</p></div></div>`).join("") + `<button class="btn prim" id="n-ok">J'y vais</button>`);
  $("#n-ok").onclick = () => { boite(null); bulle(`Vague ${P.k + 1} : prépare-toi.`); P.dernier = performance.now(); coachSur("prep"); };
}
function boite(html) { const v = $("#voile"); if (!html) { v.classList.remove("on"); $("#boite").innerHTML = ""; return; } $("#boite").innerHTML = html; v.classList.add("on"); doigt(null); }
function pulse(sel) { const e = $(sel); e.classList.remove("moins"); void e.offsetWidth; e.classList.add("moins"); }

// ---------- le guide du tout début (carte 1-1, 1re fois) : une seule chose possible, le reste assombri ----------
// Retour de l'adulte (11 décembre) : « dès le tout premier écran, je ne savais absolument pas quoi faire ».
// Chaque étape : ce qu'on éclaire (un angle, le Noyau, un bouton), une phrase courte à côté, ce qui la termine.
const COACH = [
  { spot: "noyau", txt: "Voici ton cristal. Des fantômes veulent le casser.", fin: "suivant", demo: true },
  { spot: "chemin", txt: "Ils arrivent par le chemin violet.", fin: "suivant", demo: true },
  { spot: "O2", txt: "Pour les arrêter, tu construis des tours sur les angles. Ça, c'est un angle : l'ouverture entre 2 routes.", fin: "suivant" },
  { spot: "O2", trace: "O2", txt: "Son nom : ^AOB^. On part de A, on passe par le coin O, on finit à B.", fin: "suivant" },
  { spot: "O2", txt: "Il mesure 60 degrés. On écrit : 60°. Plus l'angle est ouvert, plus le nombre est grand.", fin: "suivant" },
  { spot: "O2", terrain: "O2", txt: "On connaît sa mesure : on peut y construire. Touche le 60°.", fin: "tour" },
  { spot: "O2", txt: "Ta tour tire dans son angle. Le fantôme passe dedans : paf !", fin: "suivant" },
  { el: "#onsait", txt: "Ici, ce qu'on sait. « ^AOB^ = 60° » veut dire : l'angle AOB mesure 60°.", fin: "suivant", onsait: true },
  { el: "#j-e", txt: "Une tour coûte 2 éclairs. Il en revient à chaque vague.", fin: "suivant" },
  { el: "#a-go", txt: "Prêt ? Lance la vague.", fin: "vague" },
  { attend: "prep", spot: "O0", terrain: "O0", txt: "Ici, « ? » : on ne connaît pas la mesure de l'angle. Pas de mesure, pas de tour. Touche le « ? ».", fin: "cible" },
  { spot: "O2", terrain: "O2", txt: "Quel angle connu peut t'aider ? Le 60°, juste en face. Touche-le.", fin: "source" },
  { el: '[data-l="opp"]', txt: "En face, ce sont des angles opposés : même mesure. Touche « Opposés ».", fin: "lien" },
  { attend: "tour", el: "#a-go", txt: "Prouvé : 60° aussi ! Lance la vague.", fin: "vague" },
  { attend: "prep", spot: "O3", terrain: "O3", txt: "Encore un « ? ». Touche-le.", fin: "cible" },
  { spot: "O2", terrain: "O2", txt: "Il est collé au 60°, sur la même ligne droite. Touche le 60°.", fin: "source" },
  { el: '[data-l="line"]', txt: "Une ligne droite fait 180° en tout. Touche « Ligne droite ».", fin: "lien" },
  { attend: "calc", spot: "demi:O3", txt: "La ligne droite fait 180° en tout. Le 60° en prend une partie. Le « ? », c'est ce qui reste.", fin: "suivant" },
  { el: ".calc", txt: "Ce qui reste : 180 − 60. Tape 180, puis −, puis 60. Ensuite : Poser.", fin: "tour" },
  { el: "#a-go", txt: "Bravo ! Tu as compris : pas de tour sans preuve. Lance la vague, puis à toi de jouer.", fin: "vague" },
];
const coachEtape = () => P && P.coach && P.coach.i < COACH.length ? COACH[P.coach.i] : null;
const coachActif = () => { const c = coachEtape(); return !!(c && !P.coach.attend && !$("#voile").classList.contains("on")); };
function coachRappel() { const b = $("#coach"); b.classList.remove("rappel"); void b.offsetWidth; b.classList.add("rappel"); doigt(null); P.dernier = performance.now() - 5000; }
function coachMontre() {
  const c = coachEtape();
  if (!c) { if (P.coach) { P.coach = null; SV.coachFait = 1; sauver(); } coachUI(); return; }
  if (P.coach.attend) { coachUI(); return; }
  bulle(c.txt); actions(); coachUI(); P.dernier = performance.now();
}
function coachSur(ev) {
  if (P.coach) P.coach.t0 = 0;
  const c = coachEtape(); if (!c) return;
  if (P.coach.attend) { if (P.coach.attend === ev) { P.coach.attend = null; coachMontre(); } return; }
  if (c.fin === ev) { P.coach.i++; const n = coachEtape(); P.coach.attend = n && n.attend ? n.attend : null; coachMontre(); }
}
// la phrase à côté de ce qu'elle fait toucher, et le bouton Suivant dedans quand il n'y a rien d'autre à faire
function coachUI() {
  const b = $("#coach"); for (const e of document.querySelectorAll(".c-spot")) e.classList.remove("c-spot");
  const c = coachActif() ? coachEtape() : null;
  document.body.classList.toggle("coach-on", !!c);
  if (!c) { b.classList.remove("on"); return; }
  b.innerHTML = `<div class="cl"><p>${angHTML(c.txt)}</p><button class="say" id="c-say" aria-label="Lire à voix haute">${IC.voix}</button></div>${c.fin === "suivant" ? `<button class="btn prim" id="c-ok">Suivant</button>` : ""}`;
  $("#c-say").onclick = () => parle(c.txt);
  if (c.fin === "suivant") $("#c-ok").onclick = () => { S.toucher(); coachSur("suivant"); };
  b.classList.add("on");
  if (c.el) { const e = $(c.el); if (e) e.classList.add("c-spot"); }
  coachPlace();
}
function coachCible() { // centre écran (dans #jeu) et rayon de ce qui est éclairé
  const c = coachEtape(); if (!c) return null;
  if (c.el) { const e = $(c.el); if (!e) return null; const r = e.getBoundingClientRect(), j = $("#jeu").getBoundingClientRect(); return { x: r.left + r.width / 2 - j.left, y: r.top + r.height / 2 - j.top, h: r.height / 2 + 6, el: true }; }
  const m = coachSpot(); if (!m) return null; const p = ecranDe(m.p); return { x: p[0], y: p[1], h: m.r * V.s };
}
function coachSpot() { // en coordonnées de la carte
  const c = coachEtape(); if (!c || c.el) return null;
  const { C, cj } = P;
  if (c.spot === "noyau") return { p: cj.noyau, r: 90 };
  if (c.spot === "chemin") { const ch = chemin(cj.paths[0]); return { p: pointA(ch, ch.len * 0.45), r: 120 }; }
  if (c.spot.startsWith("demi:")) { const v = C.sectors[c.spot.slice(5)].v; return { p: C.verts[v].p, r: rayonTerrain(C, v) * 1.45 }; }
  const s = C.sectors[c.spot]; if (!s) return null; return { p: placeTerrain(C, c.spot).lab, r: 70 };
}
function coachPlace() {
  const b = $("#coach"), t = coachCible(); if (!t || !b.classList.contains("on")) return;
  const J = $("#jeu").getBoundingClientRect();
  if (!t.el) { // un endroit de la carte : la phrase en haut du panneau, toujours au même endroit, jamais sur la figure
    const pr = $("#pan").getBoundingClientRect(); b.style.width = (pr.width - 20) + "px";
    b.style.left = (pr.left - J.left + 10) + "px"; b.style.top = (pr.top - J.top + 8) + "px"; return;
  }
  const w = Math.min(340, J.width - 20); b.style.width = w + "px";
  const h = b.offsetHeight, haut = t.y - t.h - 14 - h, bas = t.y + t.h + 14;
  // un bouton : la phrase au-dessus, sinon en dessous, sinon (téléphone couché) sur la carte à côté ; jamais dessus
  if (haut >= 56) y0(haut); else if (bas + h <= J.height - 8) y0(bas);
  else { const z = $("#zone"), zw = Math.min(340, z.offsetWidth - 20); b.style.width = zw + "px"; b.style.left = (z.offsetLeft + 10) + "px"; b.style.top = Math.max(56, Math.min(J.height - b.offsetHeight - 8, t.y - b.offsetHeight / 2)) + "px"; }
  function y0(y) { b.style.left = Math.max(10, Math.min(J.width - w - 10, t.x - w / 2)) + "px"; b.style.top = Math.max(56, Math.min(J.height - h - 8, y)) + "px"; }
}

// ---------- le doigt dessiné : jamais 4 s sans savoir quoi toucher ----------
function ecranDe(mp) { const z = $("#zone"), p = V.toScreen(mp); return [z.offsetLeft + p[0], z.offsetTop + p[1]]; }
function centreDe(el) { const r = el.getBoundingClientRect(), j = $("#jeu").getBoundingClientRect(); return [r.left + r.width / 2 - j.left, r.top + r.height / 2 - j.top]; }
function doigt(p) { const d = $("#doigt"); if (!p) { d.classList.remove("on"); return; } d.style.left = p[0] + "px"; d.style.top = p[1] + "px"; d.classList.add("on"); }
function conseil() {
  if (!P || P.phase !== "prep" || $("#voile").classList.contains("on")) return null;
  if (coachActif()) {
    const c = coachEtape();
    if (c.el === ".calc" && P.calc) { // le doigt montre la touche d'après : 1, 8, 0, −, 6, 0, puis Poser
      const but = "180−60", tx = P.calc.txt, k = !but.startsWith(tx) ? "⌫" : tx === but ? "OK" : but[tx.length];
      const e = document.querySelector(`[data-k="${k}"]`); return e ? [centreDe(e), null] : null;
    }
    const t = coachCible(); return c.fin === "suivant" || !t ? null : [[t.x, t.y], null];
  }
  const { C, st } = P;
  if (P.geste) { const a = P.geste.o, t = performance.now() / 600, r = 120; return [ecranDe([a[0] + r * Math.cos(t), a[1] + r * Math.sin(t)]), P.geste.need ? "Glisse ton doigt autour du carrefour." : "Tourne ton doigt : un demi-tour."]; }
  if (P.piece && !P.calc) return null;
  if (P.calc) return [centreDe($("#a-ind")), "Bloqué ? Touche « Indice »."];
  if (P.sel) {
    if (!P.sel.src.length) { const k = C.terrains.filter(id => st.val[id] != null); if (!k.length) return null; const id = k[Math.floor(performance.now() / 1500) % k.length]; return [ecranDe(placeTerrain(C, id).lab), "Touche un angle dont tu connais la mesure."]; }
    const ls = [...document.querySelectorAll(".liens .lb")]; if (!ls.length) return null;
    return [centreDe(ls[Math.floor(performance.now() / 1500) % ls.length]), ls.length > 1 ? "Quel lien entre les 2 angles ? Touche-le." : "Touche le lien."];
  }
  if (P.E >= 2) {
    const id = meilleurTerrain(); if (id) return [ecranDe(placeTerrain(C, id).lab), st.val[id] != null ? `Touche le ${fmt(st.val[id])}° : pose une tour.` : "Touche le « ? » : prouve-le."];
  }
  return [centreDe($("#a-go")), P.E >= 2 ? "Prêt ? Lance la vague." : "Plus d'énergie : lance la vague."];
}
// le terrain le plus utile pour la vague annoncée (posable ou prouvable maintenant)
function meilleurTerrain() { const m = meilleurCoup(); return m ? m.T : null; }
// la tour la plus utile pour les vagues qui restent (la même mesure que le joueur modèle du générateur)
function meilleurCoup() {
  const { C, st, cj } = P; let best = null;
  const fut = new Map(); for (const v of cj.vagues.slice(P.k)) for (const g of v) fut.set(g.path, (fut.get(g.path) || 0) + g.n);
  const F = [...fut.entries()];
  for (const T of C.terrains) {
    if (P.tours.some(t => t.T === T)) continue;
    const opts = st.val[T] != null ? [{ T, link: "borne", coup: null }] : coups(C, st, T, [...P.appris]).map(c => ({ T, link: c.link, coup: c }));
    for (const o of opts) { o.sc = couverture(C, cj, o, F); if (!best || o.sc > best.sc) best = o; }
  }
  return best && best.sc > 0 ? best : null;
}

// ---------- mise en page (téléphone debout, couché, tablette) ----------
function disposer() {
  const w = innerWidth, h = innerHeight, hud = 52, z = $("#zone"), pan = $("#pan");
  const couche = w > h * 1.15;
  let zw, zh;
  if (couche) { zh = h - hud; zw = Math.min(w * 0.6, zh * 1000 / 900); z.style.cssText = `left:0;top:${hud}px;width:${zw}px;height:${zh}px`; pan.style.cssText = `left:${zw}px;top:${hud}px;right:0;bottom:0`; }
  else { zw = w; zh = Math.max(200, Math.min(w * 1.15, h - hud - 330)); z.style.cssText = `left:0;top:${hud}px;width:${zw}px;height:${zh}px`; pan.style.cssText = `left:0;top:${hud + zh}px;right:0;bottom:0`; }
  const c = P.C.cadre, N = P.cj.noyau;
  V.cadre = [Math.min(c[0], N[0] - 70), Math.min(c[1], N[1] - 70), Math.max(c[2], N[0] + 70), Math.max(c[3], N[1] + 70)];
  P.panH = couche ? h - hud : h - hud - zh;
  P.lay = { couche, zw, zh, hud };
  pan.classList.toggle("serre", P.panH < 480);
  V.resize(zw, zh);
}
// pendant le geste et le calcul, la caméra s'approche des angles de la preuve (les sources choisies restent dans le cadre)
function cadreFocus() {
  if (!P || !P.sel || !(P.geste || P.calc)) return null;
  const { C } = P, vs = new Set([C.sectors[P.sel.T].v]);
  for (const id of P.sel.src) if (C.sectors[id]) vs.add(C.sectors[id].v);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const v of vs) { const p = C.verts[v].p, R = rayonTerrain(C, v) * 1.55; x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R); }
  return [x0, y0, x1, y1];
}
// le panneau ne défile jamais : téléphone debout, la carte cède la place qu'il faut (170 px au moins)
function ajuster() {
  if (!P || !P.lay) return;
  const pan = $("#pan"), z = $("#zone"), L = P.lay;
  pan.classList.toggle("calcul", !!P.calc);
  if (L.couche) return;
  let zh = L.zh; z.style.height = zh + "px"; pan.style.top = (L.hud + zh) + "px";
  const trop = pan.scrollHeight - pan.clientHeight;
  if (trop > 1) { zh = Math.max(170, L.zh - trop); z.style.height = zh + "px"; pan.style.top = (L.hud + zh) + "px"; }
  if (zh !== V.ch) V.resize(L.zw, zh);
}
addEventListener("resize", () => P && (disposer(), ajuster()));

// ---------- la boucle ----------
let avant = performance.now();
function boucle(now) {
  const dt = (now - avant) / 1000; avant = now;
  if (P && $("#jeu").classList.contains("on")) {
    if (P.phase === "vague") pasVague(now, dt);
    V.vise(cadreFocus()); V.anime(dt);
    OPT.tk = Math.max(1, 0.414 / V.base.s) * Math.pow(V.base.s / V.s, 0.75);
    if (P.piece && P.piece.fin && now - P.piece.t0 >= P.piece.dur) { const f = P.piece.fin; P.piece.fin = null; f(); }
    const M = { C: P.C, cj: P.cj, chemins: P.chemins || (P.chemins = P.cj.paths.map(chemin)), pointA, st: P.st, sel: P.sel, piece: P.piece, annonce: P.annonce, sim: P.sim, coupNoyau: P.coupNoyau, tourChoisie: P.tourChoisie, donnesCode: P.donnesCode,
      parsDessin: [...P.st.par].map(k => k.split("|")), rumeurs: P.cj.spec.rumeur || [],
      toursDessin: P.sim ? P.sim.tours : P.tours.map(t => Object.assign(fabriquerTour(P.C, t), { nait: t.nait })) };
    // un fait de « On sait » touché : son angle s'allume sur la carte, avec son nom tracé
    if (!coachActif() && P.flash && now - P.flash.t < 2600) { const s = P.C.sectors[P.flash.id]; if (s) { M.spot = { p: placeTerrain(P.C, s.id).lab, r: 70 }; M.trace = { pts: s.name.split("").map(n => P.C.pts[n]), t0: P.flash.t }; } }
    if (coachActif()) {
      const c = coachEtape(); M.spot = c.el ? { tout: true } : coachSpot();
      if (c.trace) M.trace = { pts: P.C.sectors[c.trace].name.split("").map(n => P.C.pts[n]), t0: P.coach.t0 || (P.coach.t0 = now) };
      if (c.demo && !P.sim) { const ch = M.chemins[0], d = (now / 1000 * 90) % (ch.len + 120); if (d < ch.len) M.sim = { en: [{ type: "brume", I: ILLUSIONS.brume, p: pointA(ch, d), id: 1, hp: 1, hp0: 1 }] }; }
      coachPlace();
    }
    dessiner(V, M, now);
    // le doigt : après 4 s sans geste (tout de suite au début du tutoriel)
    const attente = coachActif() ? 700 : P.cj.tuto && P.k < 3 ? 1500 : 4000;
    // puis, si rien ne bouge, la bulle le dit aussi en mots (le message d'avant a eu le temps d'être lu)
    if (now - P.dernier > attente) { const c = conseil(); if (c) { doigt(c[0]); if (now - P.dernier > Math.max(attente, 3500) && c[1] && P.bulleTxt !== c[1]) bulle(c[1]); } }
  }
  requestAnimationFrame(boucle);
}
requestAnimationFrame(boucle);

// pour les tests (aucune donnée d'élève) : l'état de la partie
window.__coach = () => coachActif() ? coachEtape() : null;
window.__mirage = { get P() { return P; }, cran, listeMondes, V, lancer, terrainSous, ecranDe, SV, sauver, calculer, meilleur: () => { const m = meilleurCoup(); return m && { T: m.T, link: m.link, src: m.coup ? m.coup.src : [], value: m.coup ? m.coup.value : null }; }, coups: T => coups(P.C, P.st, T, [...P.appris]) };
