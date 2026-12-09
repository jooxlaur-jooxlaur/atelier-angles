/* Maquette du nouveau visuel des 2 applis (angles + fractions) : accueil à 3 portes, Tableau / Manipuler, une question.
   Pas l'appli : elle montre la direction (papier, encre, crayon vert, surligneur, instruments dessinés) et les fonctions
   réduites (5 choses à toucher au plus par écran, une seule surlignée). Motion (mini + ressort, licence MIT) sert à un seul
   endroit : l'aimant (le rapporteur qui se cale, le carré de chocolat qu'on détache). */
import { animate } from "motion/mini";
import { spring } from "motion";

const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $("#app");
const D2R = Math.PI / 180;

/* ---------- icônes dessinées au trait (pas d'emoji : ils changent d'une tablette à l'autre) ---------- */
const sv = (vb, body, cls = "") => `<svg viewBox="${vb}" class="${cls}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const I = {
  back: sv("0 0 30 30", `<path d="M18.5 6.5C14.6 9.6 12 12.4 10 15c2 2.6 4.6 5.4 8.5 8.5"/>`),
  undo: sv("0 0 30 30", `<path d="M9.5 12.2h10.2a5.8 5.8 0 0 1 0 11.6H14"/><path d="M13.6 7.6 9 12.2l4.6 4.6"/>`),
  voice: sv("0 0 24 24", `<path d="M4 9.5h3.2L12 5.4v13.2l-4.8-4.1H4z"/><path d="M15.4 9.2c1.4 1.6 1.4 4 0 5.6M18 6.8c2.8 2.9 2.8 7.5 0 10.4"/>`),
  arr: sv("0 0 20 20", `<path d="M7 4.5 13 10l-6 5.5"/>`, "arr"),
  go: sv("0 0 26 26", `<path d="M4 13.3h16.6M14.8 7.2 21 13.3l-6.2 6"/>`),
  x: sv("0 0 24 24", `<path d="M6 6l12 12M18 6 6 18"/>`),
  handle: sv("0 0 64 16", `<path d="M6 4c1 6 4 8 10 8h32c6 0 9-2 10-8"/>`),
  /* instruments */
  regle: sv("0 0 40 30", `<path d="M3 10.5h34v9.5H3z"/><path d="M7 10.5v4M11 10.5v2.6M15 10.5v4M19 10.5v2.6M23 10.5v4M27 10.5v2.6M31 10.5v4"/>`),
  equerre: sv("0 0 40 30", `<path d="M6 4.5v22h30z"/><path d="M11 13.4v8.2h8.6z"/>`),
  rapporteur: sv("0 0 40 30", `<path d="M4 24.5a16 16 0 0 1 32 0z"/><path d="M11 24.5a9 9 0 0 1 18 0"/><path d="M20 8.5v3M9.2 12.8l2 2M30.8 12.8l-2 2"/><circle cx="20" cy="24.5" r="1.2"/>`),
  trousse: sv("0 0 40 30", `<path d="M5 11.5c0-2 1.4-3 3.4-3h23.2c2 0 3.4 1 3.4 3v11c0 2-1.4 3-3.4 3H8.4c-2 0-3.4-1-3.4-3z"/><path d="M5.6 13.4h28.8"/><path d="M27 13.4v3.4"/><path d="M12 8.5 22.5 2.8l1.6 2.6"/>`),
  /* portes de l'accueil */
  livre: sv("0 0 64 56", `<path d="M5 13c10-4 19-3 27 2 8-5 17-6 27-2v33c-10-4-19-3-27 2-8-5-17-6-27-2z"/><path d="M32 15v33"/><path d="M10 21c5-1.6 10-1.4 16 .6M10 27c5-1.6 10-1.4 16 .6M10 33c5-1.6 10-1.4 16 .6"/><path d="M38 36l15-1.2M38 36l11-10" /><path d="M43 35.6a5 5 0 0 0-1.4-3.6"/>`, "pic"),
  cahier: sv("0 0 64 56", `<path d="M14 6h40v44H14z"/><path d="M14 13H9M14 21H9M14 29H9M14 37H9M14 45H9"/><path d="M22 6v44" stroke-opacity=".5"/><path d="M28 17h19M28 24h19M28 31h14"/>`, "pic"),
  copie: sv("0 0 64 56", `<path d="M10 5h32l9 9v37H10z"/><path d="M42 5v9h9"/><path d="M17 22h18M17 29h26M17 36h22"/><circle cx="44" cy="42" r="9.5" fill="var(--paper)"/><path d="M44 36.5V42l3.6 2.4"/>`, "pic"),
  quadri: sv("0 0 64 56", `<path d="M12 6h42v44H12z"/><path d="M12 15h42M12 24h42M12 33h42M12 42h42M21 6v44M30 6v44M39 6v44M48 6v44" stroke-width="1" stroke-opacity=".45"/><path d="M24 19.5h7M24 29.5h7" stroke-width="2.4"/><path d="M24 24.5h7" stroke-width="1.6"/><path d="M36 24.5h12" stroke-width="1.6"/>`, "pic"),
  tablette: sv("0 0 64 56", `<path d="M8 14h48v28H8z"/><path d="M20 14v28M32 14v28M44 14v28M8 28h48"/><path d="M44 14h12v14H44z" fill="var(--hl)" fill-opacity=".7" stroke="none"/><path d="M44 14h12v14H44z"/>`, "pic"),
  angleMark: sv("0 0 34 34", `<path d="M5 28h25M5 28 24 7"/><path d="M14.5 28a9.5 9.5 0 0 0-3-7"/>`),
  tabMark: sv("0 0 34 34", `<path d="M4 9h26v16H4z"/><path d="M12.7 9v16M21.4 9v16"/>`),
};

/* ---------- état (dans l'adresse : on peut envoyer un écran précis) ---------- */
const S = { app: "angles", scr: "home" };
const fromHash = () => { const [a, s] = location.hash.slice(1).split("/"); if (a === "angles" || a === "fr") S.app = a; if (["home", "board", "q"].includes(s)) S.scr = s; };
fromHash();
const go = (scr, app2) => { if (app2) S.app = app2; S.scr = scr; history.replaceState(null, "", `#${S.app}/${S.scr}`); render(); window.scrollTo(0, 0); };

const B = { sel: false, pr: null, hist: [] };           // Tableau des angles
const Q = { tries: 0, done: false, fb: "", ring: "", first: true }; // question angles
const M = { d: 4, took: [], dec: false, hist: [] };      // tablette des fractions
const QF = { tries: 0, done: false, fb: "", first: true };

const voice = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/\s+/g, " ")); u.lang = "fr-FR"; u.rate = .92; speechSynthesis.speak(u); } catch (e) {} };
let toastT;
const toast = t => { let el = $(".toast"); if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); app.append(el); } el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2600); };

/* ---------- un calcul tapé est accepté (180-35-90, 3x25…) ---------- */
function calc(s) {
  const t = String(s).replace(/,/g, ".").replace(/[x×*]/gi, "*").replace(/[÷:]/g, "/").replace(/[−–]/g, "-").replace(/\s+/g, "");
  if (!t || /[^0-9+\-*/().]/.test(t)) return null;
  try { const v = Function(`"use strict";return (${t})`)(); return Number.isFinite(v) ? { v: Math.round(v * 1000) / 1000, op: /[-+*/]/.test(t.replace(/^-/, "")), txt: t.replace(/\*/g, "\u202f×\u202f").replace(/\//g, "\u202f÷\u202f").replace(/-/g, "\u202f−\u202f").replace(/\+/g, "\u202f+\u202f") } : null; } catch (e) { return null; }
}

/* ---------- la figure des angles (exercice 24 inventé : A, O, B alignés ; 35° ; angle droit ; x) ---------- */
const O = [200, 200];
const P = (th, r, c = O) => [+(c[0] + r * Math.cos(th * D2R)).toFixed(1), +(c[1] - r * Math.sin(th * D2R)).toFixed(1)];
const arcD = (a, b, r) => { const s = P(a, r), e = P(b, r); return `M${s}A${r} ${r} 0 0 0 ${e}`; };
const cross = ([x, y]) => `<path class="x" d="M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10"/>`;
function angleFig({ book = false, x = "plain", ring = "", pr = false } = {}) {
  const A = [40, 200], Bp = [360, 200], Dp = P(145, 150), C = P(55, 150);
  const u = P(145, 17), v = P(55, 17), w = [u[0] + v[0] - O[0], u[1] + v[1] - O[1]];
  const L = (p, q) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
  const xl = P(27.5, 76);
  let s = "";
  if (book) s += `<g class="book" aria-hidden="true">
      <text x="34" y="16" font-size="17" font-weight="700" fill="#8f8574">24</text>
      <text x="62" y="16" font-size="15">Les points A, O et B sont alignés.</text>
      <text x="62" y="37" font-size="15">Calcule la mesure de l'angle x.</text>
      ${L(A, Bp)}${L(O, Dp)}${L(O, C)}
</g>`;
  s += `<g class="ink">${L(A, Bp)}${L(O, Dp)}${L(O, C)}${[A, Bp, Dp, C, O].map(cross).join("")}
    <path class="sq" d="M${u}L${w}L${v}"/>
    <path class="arc or" d="${arcD(145, 180, 44)}"/><text class="ms or" x="${P(162.5, 68)[0]}" y="${P(162.5, 68)[1]}" stroke="none">35°</text>`;
  if (x === "hl") s += `<rect class="hlmark" x="${xl[0] - 17}" y="${xl[1] - 14}" width="34" height="27" rx="6" transform="rotate(-6 ${xl})"/>`;
  s += `<path class="arc pk" d="${arcD(0, 55, 50)}"/><text class="ms pk" x="${x === "q" ? xl[0] + 14 : xl[0]}" y="${xl[1]}" stroke="none">${x === "q" ? "x = ?" : "x"}</text>
    <text class="pt" x="${A[0]}" y="${A[1] + 22}">A</text><text class="pt" x="${Bp[0]}" y="${Bp[1] + 22}">B</text><text class="pt" x="${O[0]}" y="${O[1] + 23}">O</text>
    <text class="pt" x="${P(145, 172)[0]}" y="${P(145, 172)[1]}">D</text><text class="pt" x="${P(55, 172)[0]}" y="${P(55, 172)[1]}">C</text></g>`;
  if (ring === "sq") s += `<ellipse class="ring draw" style="--len:120" cx="${(O[0] + w[0]) / 2}" cy="${(O[1] + w[1]) / 2}" rx="19" ry="16" transform="rotate(-20 ${(O[0] + w[0]) / 2} ${(O[1] + w[1]) / 2})"/>`;
  if (ring === "x") s += `<ellipse class="ring draw" style="--len:150" cx="${xl[0]}" cy="${xl[1]}" rx="24" ry="19"/>`;
  s += `<path class="hit" data-fig="x" d="M${O}L${P(0, 120)}A120 120 0 0 0 ${P(55, 120)}Z"/>`;
  if (pr === "wait") s += `<circle class="hlmark" cx="${O[0]}" cy="${O[1]}" r="17"/>`;
  if (pr) s += protractor();
  return s;
}
/* rapporteur dessiné : centre en (0,0), demi-disque vers le haut ; rangée du dehors (0 à droite) allumée, celle du dedans en gris */
function protractor() {
  const R = 140; let t = "";
  for (let a = 0; a <= 180; a += 5) {
    const k = a % 10 === 0, p1 = [R * Math.cos(a * D2R), -R * Math.sin(a * D2R)], p2 = [(R - (k ? 11 : 6)) * Math.cos(a * D2R), -(R - (k ? 11 : 6)) * Math.sin(a * D2R)];
    t += `<line class="tk${k ? " b" : ""}" x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}"/>`;
    if (k) { const r1 = R - 22; t += `<text x="${(r1 * Math.cos(a * D2R)).toFixed(1)}" y="${(-r1 * Math.sin(a * D2R)).toFixed(1)}">${a}</text>`; }
    if (a % 90 === 0) { const r2 = R - 40; t += `<text x="${(r2 * Math.cos(a * D2R)).toFixed(1)}" y="${(-r2 * Math.sin(a * D2R)).toFixed(1)}" style="fill:#9aa7b3">${180 - a}</text>`; }
  }
  return `<g class="pr" data-pr role="img" aria-label="Rapporteur : glisse-le sur le point O">
    <path class="body" d="M${-R} 0A${R} ${R} 0 0 1 ${R} 0Z"/>${t}
    <line class="base" x1="${-R}" y1="0" x2="${R}" y2="0"/><circle class="ctr" r="4"/><line class="base" x1="0" y1="-8" x2="0" y2="0"/></g>`;
}

/* ---------- l'en-tête : retour, titre, annuler ---------- */
const top = (title, undo) => `<div class="top"><button class="ico" data-nav data-go="home" aria-label="Retour à l'accueil">${I.back}</button>
  <h1>${title}</h1>${undo ? `<button class="ico" data-undo aria-label="Annuler">${I.undo}</button>` : ""}</div>`;
const say = (lines, speak, row = "") => `<div class="say"><button class="voice" data-voice="${speak.replace(/"/g, "&quot;")}" aria-label="Écouter la consigne">${I.voice}</button>
  <p aria-live="polite">${lines.map(l => `<span>${l}</span>`).join("")}${row ? `<span class="row">${row}</span>` : ""}</p></div>`;

/* ======================= ACCUEIL (les 2 applis) ======================= */
function home() {
  const A = S.app === "angles";
  const doors = A ? [
    ["board", I.livre, "Un exercice du livre", "Prends-le en photo : on le décalque."],
    ["lesson", I.cahier, "Une leçon à revoir", "Les 8 ateliers, dans l'ordre du cours."],
    ["q", I.copie, "Un contrôle qui arrive", "On s'entraîne, puis un contrôle blanc."],
  ] : [
    ["q", I.quadri, "Un exercice du cahier", "Recopie le calcul : on le fait ensemble."],
    ["board", I.tablette, "Une leçon à revoir", "Des tablettes à couper et à prendre."],
    ["q", I.copie, "Un contrôle qui arrive", "On s'entraîne, puis un contrôle blanc."],
  ];
  return `<section class="home">
    <div class="brand">${A ? I.angleMark : I.tabMark}<span>${A ? "Les angles" : "Les fractions"}</span></div>
    <button class="go hl resume" data-go="${A ? "board" : "q"}">Reprendre<small>${A ? "Exercice 24 · on cherche x" : "3/4 = ?/100 · question 2"}</small></button>
    <h2 class="ask">Qu'est-ce que tu as devant toi&nbsp;?</h2>
    <ul class="doors">${doors.map(([to, pic, b, s]) => `<li><button class="door" data-go="${to}">${pic}<span><b>${b}</b><span>${s}</span></span>${I.arr}</button></li>`).join("")}</ul>
    <button class="tiroir" data-drawer aria-expanded="false">${I.handle}Le tiroir du prof</button>
  </section>
  <div id="veil"></div>
  <aside id="drawer" aria-label="Le tiroir du prof" aria-hidden="true" inert>
    <div class="hd"><h2>Le tiroir du prof</h2><button class="ico" data-close aria-label="Fermer le tiroir">${I.x}</button></div>
    <ul>${[["Élève", "initiales, sur cet appareil"], ["Préparer une séance", A ? "parcours, exercices choisis" : "les calculs du prof"], ["Réglages", "voix, texte plus grand"], ["Sauvegarde", "sur clé ou par fichier"], ["Aide", "comment s'en servir"]]
      .map(([a, b]) => `<li><button data-soon>${a}<span>${b}</span></button></li>`).join("")}</ul>
  </aside>`;
}

/* ======================= ANGLES : TABLEAU (calque sur la page du livre) ======================= */
function boardA() {
  let l1, l2, row = "";
  if (B.pr && B.pr.snap) { l1 = "Le centre est sur O, le 0 sur [OB)."; l2 = "Lis la graduation sous [OC)."; row = `<button class="go hl swipe" data-go="q">J'ai lu : je l'écris ${I.go}</button>`; }
  else if (B.pr) { l1 = "Le rapporteur est posé sur la feuille."; l2 = "Glisse-le sur le point O : il se cale tout seul."; }
  else if (B.sel) { l1 = "x : c'est l'angle à trouver."; l2 = ""; row = `<button class="go hl swipe" data-go="q">On le calcule ${I.go}</button>`; }
  else { l1 = "Exercice 24, décalqué."; l2 = `Touche l'angle <b>x</b>.`; }
  return `${top("Exercice 24 · page 205", true)}
  <section class="board">
    ${say([l1, l2].filter(Boolean), [l1, l2].join(" ").replace(/<[^>]+>/g, ""), row)}
    <div class="stage"><div class="calque"></div><i class="tape l"></i><i class="tape r"></i>
      <svg viewBox="0 -12 400 ${B.pr ? 345 : 262}" role="img" aria-label="La figure de l'exercice, décalquée sur la page du livre">${angleFig({ book: true, x: B.sel || B.pr ? "q" : "hl", pr: B.pr ? (B.pr.snap ? "on" : "wait") : false })}</svg></div>
    <nav class="tools" aria-label="Les instruments">
      <button class="tool" data-tool="pr" aria-pressed="${!!B.pr}">${I.rapporteur}Rapporteur</button>
      <button class="tool" data-trousse>${I.trousse}Trousse</button>
    </nav>
  </section>`;
}
const prT = p => `translate(${p.x}px,${p.y}px) rotate(${p.a}deg)`;
const SPRING = { type: spring, bounce: .32, duration: .7 };
function wireBoardA() {
  const svg = $(".stage svg"), g = $("[data-pr]");
  $("[data-fig=x]")?.addEventListener("click", () => { if (B.pr) return; B.hist.push(JSON.stringify({ sel: B.sel, pr: B.pr })); B.sel = true; render(); });
  if (!g) return;
  g.style.transform = prT(B.pr);
  if (B.pr.drop) { delete B.pr.drop; if (!RM) animate(g, { transform: [prT({ ...B.pr, y: B.pr.y + 140 }), prT(B.pr)], opacity: [0, 1] }, SPRING); }
  const toSvg = e => { const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; };
  let off = null;
  g.addEventListener("pointerdown", e => {
    e.preventDefault(); g.setPointerCapture(e.pointerId);
    /* on reprend l'instrument en plein ressort : il reste là où il est (le doigt garde la main) */
    const cur = getComputedStyle(g).transform;
    if (g.getAnimations().length && cur && cur !== "none") { const m = new DOMMatrix(cur); B.pr.x = m.e; B.pr.y = m.f; B.pr.a = Math.round(Math.atan2(m.b, m.a) / D2R); g.getAnimations().forEach(a => a.cancel()); g.style.transform = prT(B.pr); }
    const [x, y] = toSvg(e); off = [x - B.pr.x, y - B.pr.y]; B.hist.push(JSON.stringify({ sel: B.sel, pr: B.pr })); g.style.cursor = "grabbing";
  });
  g.addEventListener("pointermove", e => { if (!off) return; const [x, y] = toSvg(e); B.pr.x = x - off[0]; B.pr.y = y - off[1]; B.pr.snap = false; g.style.transform = prT(B.pr); });
  const up = () => {
    if (!off) return; off = null; g.style.cursor = "";
    if (Math.hypot(B.pr.x - O[0], B.pr.y - O[1]) < 70) {
      /* l'aimant : centre sur O, 0 sur [OB) — le petit rebond dit « c'est posé » */
      const from = prT(B.pr); B.pr = { x: O[0], y: O[1], a: 0, snap: true };
      const to = prT(B.pr); render(); const g2 = $("[data-pr]"); g2.style.transform = to;
      if (!RM) animate(g2, { transform: [from, to] }, SPRING);
    } else { B.hist.pop(); B.hist.push(JSON.stringify({ sel: B.sel, pr: { ...B.pr } })); render(); }
  };
  g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
}

/* ======================= ANGLES : QUESTION ======================= */
function qA() {
  const done = Q.done;
  return `${top("Exercice 24 · on cherche x", false)}
  <section class="q">
    ${say(["A, O et B sont alignés.", "Combien mesure <b>x</b>&nbsp;?"], "A, O et B sont alignés. Combien mesure x ?")}
    <div class="fig"><svg viewBox="0 30 400 210" role="img" aria-label="A, O et B alignés ; angle de 35 degrés ; angle droit ; x">${angleFig({ x: "q", ring: Q.ring })}</svg></div>
    <label class="ans"><span>x =</span><span class="${done || Q.typed ? "" : "hl"}"><input id="v" inputmode="decimal" autocomplete="off" aria-label="Mesure de x, en degrés" ${done ? "disabled" : ""} value="${Q.val || ""}" class="${Q.fb && !done ? "no" : ""}"></span><span>°</span></label>
    <div class="${Q.fb ? "marge" : ""}"><div class="note" aria-live="polite">${Q.fb}</div></div>
    <div class="acts">${done ? `<button class="go hl swipe" data-go="home">Suivant ${I.go}</button>`
      : `<button class="go ${Q.typed ? "hl swipe" : ""}" data-check ${Q.typed ? "" : "disabled"}>Vérifier</button><button class="quiet" data-notyet>Je ne l'ai pas encore appris</button>`}</div>
  </section>`;
}
const tick = `<svg class="tick" viewBox="0 0 34 28"><path class="draw" style="--len:50" d="M4 15.5c3.2 2.4 5.8 5.2 8 8.4C17 14.6 23 8 31 3.5"/></svg>`;
function checkA() {
  const raw = $("#v").value.trim(), c = calc(raw); Q.val = raw;
  if (!c) { Q.fb = `<p>Écris un nombre, ou un calcul comme <span class="calc">180 − 35</span>.</p>`; return render(); }
  Q.tries++;
  const you = c.op ? `<p>Ton calcul : <span class="calc">${c.txt}\u202f=\u202f${c.v}</span>.</p>` : "";
  if (c.v === 55) {
    Q.done = true; Q.ring = "";
    Q.fb = `${you}<p>${tick}<b>Juste${c.op ? " : ça marche aussi" : ""}.</b> ${Q.first ? "Du premier coup." : "Avec un coup de pouce."}</p><p class="calc">x = 180 − 35 − 90 = 55°</p>`;
    return render();
  }
  Q.first = false;
  if (c.v === 145) { Q.ring = "sq"; Q.fb = `${you}<p>Tu as fait <span class="calc">180 − 35 = 145</span>.</p><p>Il manque l'angle droit : le petit carré, c'est 90°.</p>`; }
  else if (c.v === 125) { Q.ring = "x"; Q.fb = `${you}<p><span class="calc">35 + 90 = 125</span> : ce sont les 2 autres angles.</p><p>x, c'est ce qui reste pour aller jusqu'à 180°.</p>`; }
  else if (c.v === 90 || c.v === 35) { Q.ring = "x"; Q.fb = `${you}<p>${c.v}°, c'est un autre angle de la figure.</p><p>x est l'angle rose, entouré en vert.</p>`; }
  else if (Q.tries === 1) { Q.ring = ""; Q.fb = `${you}<p>${c.v > 90 ? "x est plus fermé qu'un angle droit : moins de 90°." : "Pas encore."}</p><p>A, O, B alignés : les 3 angles font 180° ensemble.</p>`; }
  else if (Q.tries === 2) { Q.ring = "sq"; Q.fb = `${you}<p>Presque. Il reste un calcul :</p><p class="calc">180 − 35 − 90 = ?</p>`; }
  else { Q.ring = ""; Q.fb = `${you}<p>Ce n'est pas grave, ça arrive.</p><p>Recopie : <span class="calc">55</span>.</p>`; }
  Q.typed = false; render(); const v = $("#v"); v.value = ""; Q.val = "";
}

/* ======================= FRACTIONS : MANIPULER (la tablette) ======================= */
const fracH = (n, d, cls = "") => `<span class="fr ${cls}" translate="no"><span class="n">${n}</span><span class="bar"></span><span class="d">${d}</span></span>`;
function decOf(n, d) { let k = d; while (k % 2 === 0) k /= 2; while (k % 5 === 0) k /= 5; if (k !== 1) return null; return String(+(n / d).toFixed(4)).replace(".", ","); }
function boardF() {
  const n = M.took.filter(Boolean).length, d = M.d, cols = d <= 6 ? d : Math.ceil(d / 2), rows = d <= 6 ? 1 : 2, sz = 62;
  const W = cols * sz, H = rows * sz, vbw = Math.max(W + 40, 300);
  let sq = "";
  for (let i = 0; i < d; i++) {
    const c = i % cols, r = Math.floor(i / cols), x = (vbw - W) / 2 + c * sz, y = 22 + r * sz;
    sq += `<g class="sqc${M.took[i] ? " took" : ""}" data-sq="${i}" role="button" aria-label="Carré ${i + 1}${M.took[i] ? ", pris" : ""}"><rect class="c" x="${x}" y="${y}" width="${sz}" height="${sz}"/><rect class="e" x="${x + 7}" y="${y + 7}" width="${sz - 14}" height="${sz - 14}" rx="3"/>${M.took[i] ? `<rect class="o" x="${x + 2}" y="${y + 2}" width="${sz - 4}" height="${sz - 4}"/>` : ""}</g>`;
  }
  const dec = decOf(n, d);
  let l1 = `Tablette coupée en ${d} parts égales.`, l2 = n ? "" : "Touche des carrés pour les prendre.", row = "";
  if (n && !M.dec) row = `<button class="go hl swipe" data-dec>Et avec une virgule&nbsp;?</button>`;
  if (n && M.dec) { l2 = dec !== null ? `En nombre à virgule : <b translate="no">${dec}</b>` : `Ne tombe pas juste : on garde la fraction.`; row = `<button class="go hl swipe" data-go="q">Une question là-dessus ${I.go}</button>`; }
  const lines = [l1, l2].filter(Boolean);
  return `${top("Couper et prendre", true)}
  <section class="board">
    ${say(lines, lines.join(" ").replace(/<[^>]+>/g, ""), row)}
    <div class="stage col"><div class="grid-paper"></div>
      <svg viewBox="0 0 ${vbw} ${H + 44}" role="group" aria-label="Une tablette de chocolat">${n ? "" : `<rect class="hlmark" x="${(vbw - W) / 2 - 12}" y="${22 + H - 16}" width="${W + 24}" height="26" rx="8" transform="rotate(-1.2 ${vbw / 2} ${22 + H})"/>`}<g>${sq}</g>
</svg>
      ${n ? `<p class="took">${fracH(n, d, "big")}<span>tu as pris ${n} carré${n > 1 ? "s" : ""} sur ${d}</span></p>` : ""}</div>
    <nav class="tools cut" aria-label="Couper">
      <button class="step" data-d="-1" aria-label="Moins de parts">−</button><span>Couper en <b>${d}</b></span><button class="step" data-d="1" aria-label="Plus de parts">+</button>
    </nav>
  </section>`;
}
function wireBoardF() {
  $$("[data-sq]").forEach(g => g.addEventListener("click", () => {
    const i = +g.dataset.sq; M.hist.push(JSON.stringify({ d: M.d, took: M.took, dec: M.dec }));
    M.took[i] = !M.took[i]; M.dec = false; render();
    const g2 = $(`[data-sq="${i}"]`);
    /* le carré se détache (pris) ou se remet (rendu) : petit ressort, comme un vrai carré de chocolat */
    if (!RM && g2) { g2.style.transformBox = "fill-box"; g2.style.transformOrigin = "center"; animate(g2, { transform: M.took[i] ? ["translateY(0px) scale(1)", "translateY(-7px) scale(1.06)", "translateY(0px) scale(1)"] : ["scale(.94)", "scale(1)"] }, { duration: .45 }); }
  }));
  $$("[data-d]").forEach(b => b.addEventListener("click", () => {
    const d = Math.min(12, Math.max(2, M.d + +b.dataset.d)); if (d === M.d) return toast(d === 2 ? "2 parts au moins." : "12 parts au plus, ici.");
    M.hist.push(JSON.stringify({ d: M.d, took: M.took, dec: M.dec })); M.d = d; M.took = []; M.dec = false; render();
  }));
  $("[data-dec]")?.addEventListener("click", () => { M.hist.push(JSON.stringify({ d: M.d, took: M.took, dec: M.dec })); M.dec = true; render(); });
}

/* ======================= FRACTIONS : QUESTION ======================= */
function qF() {
  const done = QF.done;
  return `${top("Fractions égales · question 2", false)}
  <section class="q">
    <div class="fig">${say(["Écris la fraction égale,", "avec 100 en bas."], "Écris la fraction égale, avec 100 en bas.")}
      <div class="frq" translate="no">${fracH(3, 4)}<span>=</span><span class="fr"><span class="n"><span class="${done || QF.typed ? "" : "hl"}"><input id="v" inputmode="decimal" autocomplete="off" aria-label="Le haut de la fraction" ${done ? "disabled" : ""} value="${QF.val || ""}" class="${QF.fb && !done ? "no" : ""}"></span></span><span class="bar"></span><span class="d">100</span></span></div></div>
    <div class="${QF.fb ? "marge" : ""}"><div class="note" aria-live="polite">${QF.fb}</div></div>
    <div class="acts">${done ? `<button class="go hl swipe" data-go="home">Suivant ${I.go}</button>`
      : `<button class="go ${QF.typed ? "hl swipe" : ""}" data-check ${QF.typed ? "" : "disabled"}>Vérifier</button><button class="quiet" data-notyet>Je ne l'ai pas encore appris</button>`}</div>
  </section>`;
}
function checkF() {
  const raw = $("#v").value.trim(), c = calc(raw); QF.val = raw;
  if (!c) { QF.fb = `<p>Écris un nombre, ou un calcul comme <span class="calc">3 × 25</span>.</p>`; return render(); }
  QF.tries++;
  const you = c.op ? `<p>Ton calcul : <span class="calc">${c.txt}\u202f=\u202f${c.v}</span>.</p>` : "";
  if (c.v === 75) { QF.done = true; QF.fb = `${you}<p>${tick}<b>Juste${c.op ? " : ça marche aussi" : ""}.</b> ${QF.first ? "Du premier coup." : "Avec un coup de pouce."}</p><p class="calc">3/4 = 75/100 = 0,75</p>`; return render(); }
  QF.first = false;
  if (c.v === 3) QF.fb = `${you}<p>Tu as gardé 3 en haut.</p><p>En bas, 4 est devenu 100 : c'est × 25. En haut aussi.</p>`;
  else if (c.v === 30) QF.fb = `${you}<p>Tu as fait 3 × 10.</p><p>Mais 4 × 25 = 100 : en haut, c'est × 25 aussi.</p>`;
  else if (c.v === 97 || c.v === 99) QF.fb = `${you}<p>On n'enlève pas : on multiplie.</p><p>4 × 25 = 100, donc en haut : 3 × 25.</p>`;
  else if (QF.tries === 1) QF.fb = `${you}<p>Le bas (100) est juste : 4 × 25 = 100.</p><p>En haut, fais la même chose : × 25.</p>`;
  else if (QF.tries === 2) QF.fb = `${you}<p>Presque. Il reste :</p><p class="calc">3 × 25 = ?</p>`;
  else QF.fb = `${you}<p>Ce n'est pas grave, ça arrive.</p><p>Recopie : <span class="calc">75</span>.</p>`;
  QF.typed = false; render();
}

/* ======================= rendu + câblage ======================= */
function render() {
  const A = S.app === "angles";
  document.documentElement.dataset.app = S.app;
  app.innerHTML = S.scr === "home" ? home() : S.scr === "board" ? (A ? boardA() : boardF()) : (A ? qA() : qF());
  $$("#chrome [data-app]").forEach(b => b.setAttribute("aria-pressed", b.dataset.app === S.app));
  $$("#chrome [data-scr]").forEach(b => b.setAttribute("aria-pressed", b.dataset.scr === S.scr));
  $$("#chrome [data-scr=board]").forEach(b => b.textContent = A ? "Tableau" : "Manipuler");
  $$("[data-go]", app).forEach(b => b.addEventListener("click", () => {
    const to = b.dataset.go;
    if (to === "lesson") return toast("Pas dans la maquette : les 8 ateliers garderont leurs figures, avec ce nouveau papier.");
    if (to === "q") { if (A && S.scr !== "board") Object.assign(Q, { tries: 0, done: false, fb: "", ring: "", first: true, val: "", typed: false }); if (!A) Object.assign(QF, { tries: 0, done: false, fb: "", first: true, val: "", typed: false }); }
    go(to);
  }));
  $$("[data-voice]", app).forEach(b => b.addEventListener("click", () => voice(b.dataset.voice)));
  $$("[data-soon]", app).forEach(b => b.addEventListener("click", () => toast("Dans la maquette, seul le rapporteur bouge.")));
  $$("#drawer [data-soon]", app).forEach(b => b.addEventListener("click", e => { e.stopPropagation(); toast("Le tiroir range tout ce qui sert à l'adulte."); }));
  const dr = $("#drawer"), veil = $("#veil"), opener = $("[data-drawer]");
  const setDr = on => { dr.classList.toggle("open", on); veil.classList.toggle("on", on); dr.toggleAttribute("inert", !on); dr.setAttribute("aria-hidden", !on); opener.setAttribute("aria-expanded", on); if (on) $("[data-close]").focus(); else opener.focus(); };
  if (dr) { opener.addEventListener("click", () => setDr(true)); $("[data-close]").addEventListener("click", () => setDr(false)); veil.addEventListener("click", () => setDr(false)); }
  $("[data-trousse]")?.addEventListener("click", () => toast("La trousse s'ouvre : règle, équerre, compas, crayon. En bas, seulement ce dont l'exercice a besoin."));
  $("[data-tool=pr]")?.addEventListener("click", () => { B.hist.push(JSON.stringify({ sel: B.sel, pr: B.pr })); B.pr = B.pr ? null : { x: 270, y: 318, a: -6, snap: false, drop: true }; render(); });
  $("[data-undo]")?.addEventListener("click", () => {
    const H = A ? B.hist : M.hist; if (!H.length) return toast("Rien à annuler.");
    const s = JSON.parse(H.pop()); Object.assign(A ? B : M, s); render();
  });
  const v = $("#v");
  if (v) {
    const st = A ? Q : QF;
    v.addEventListener("input", () => { const had = st.typed; st.typed = !!v.value.trim(); st.val = v.value; if (had !== st.typed) { const pos = v.selectionStart; render(); const v2 = $("#v"); v2.focus(); v2.setSelectionRange(pos, pos); } });
    v.addEventListener("keydown", e => { if (e.key === "Enter" && v.value.trim()) (A ? checkA : checkF)(); });
  }
  $("[data-check]")?.addEventListener("click", () => (A ? checkA : checkF)());
  $("[data-notyet]")?.addEventListener("click", () => {
    const st = A ? Q : QF;
    st.fb = `<p>D'accord : rien n'est compté.</p><p>On le voit dans l'atelier « ${A ? "Angles et droites alignées" : "Fractions égales"} ».</p>`; st.ring = ""; render();
  });
  if (S.scr === "board") (A ? wireBoardA : wireBoardF)();
}
$$("#chrome [data-app]").forEach(b => b.addEventListener("click", () => go(S.scr, b.dataset.app)));
$$("#chrome [data-scr]").forEach(b => b.addEventListener("click", () => {
  if (b.dataset.scr === "q") { Object.assign(Q, { tries: 0, done: false, fb: "", ring: "", first: true, val: "", typed: false }); Object.assign(QF, { tries: 0, done: false, fb: "", first: true, val: "", typed: false }); }
  go(b.dataset.scr);
}));
addEventListener("hashchange", () => { fromHash(); render(); });
window.__maq = { S, B, Q, M, QF, go, render };
render();
