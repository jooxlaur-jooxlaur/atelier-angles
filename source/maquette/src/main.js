/* Maquette du nouveau visuel des 2 applis (angles + fractions) : accueil à 3 portes, Tableau / Manipuler, une question.
   Pas l'appli : elle montre la direction (papier, encre, surligneur, aide à l'encre violette qui montre sur la figure ce
   dont elle parle) et les fonctions réduites (5 choses à toucher au plus par écran, une seule surlignée).
   Les figures s'adaptent à leur contenant : elles prennent la place libre, et leurs traits et leurs textes gardent
   la même taille à l'écran (adapt : --k = 1 / échelle du dessin).
   Motion (mini + ressort, licence MIT) sert à un seul endroit : l'aimant (le rapporteur qui se cale, le carré qu'on prend). */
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
  again: sv("0 0 24 24", `<path d="M18.5 8.5A7.2 7.2 0 1 0 19 15"/><path d="M19.2 4.2v4.6h-4.6"/>`),
  okT: sv("0 0 24 24", `<path class="t" d="M4.5 12.6c2.2 1.6 4 3.6 5.4 5.8C13 12 16 7.8 20 4.8" stroke-width="2.6"/>`),
  later: sv("0 0 24 24", `<path d="M5 5h14v14H5z"/><path d="M9 3v4M15 3v4M5 10h14"/>`),
  rapporteur: sv("0 0 40 30", `<path d="M4 24.5a16 16 0 0 1 32 0z"/><path d="M11 24.5a9 9 0 0 1 18 0"/><path d="M20 8.5v3M9.2 12.8l2 2M30.8 12.8l-2 2"/><circle cx="20" cy="24.5" r="1.2"/>`),
  trousse: sv("0 0 40 30", `<path d="M5 11.5c0-2 1.4-3 3.4-3h23.2c2 0 3.4 1 3.4 3v11c0 2-1.4 3-3.4 3H8.4c-2 0-3.4-1-3.4-3z"/><path d="M5.6 13.4h28.8"/><path d="M27 13.4v3.4"/><path d="M12 8.5 22.5 2.8l1.6 2.6"/>`),
  livre: sv("0 0 64 56", `<path d="M5 13c10-4 19-3 27 2 8-5 17-6 27-2v33c-10-4-19-3-27 2-8-5-17-6-27-2z"/><path d="M32 15v33"/><path d="M10 21c5-1.6 10-1.4 16 .6M10 27c5-1.6 10-1.4 16 .6M10 33c5-1.6 10-1.4 16 .6"/><path d="M38 36l15-1.2M38 36l11-10" /><path d="M43 35.6a5 5 0 0 0-1.4-3.6"/>`, "pic"),
  cahier: sv("0 0 64 56", `<path d="M14 6h40v44H14z"/><path d="M14 13H9M14 21H9M14 29H9M14 37H9M14 45H9"/><path d="M22 6v44" stroke-opacity=".5"/><path d="M28 17h19M28 24h19M28 31h14"/>`, "pic"),
  copie: sv("0 0 64 56", `<path d="M10 5h32l9 9v37H10z"/><path d="M42 5v9h9"/><path d="M17 22h18M17 29h26M17 36h22"/><circle cx="44" cy="42" r="9.5" fill="var(--paper)"/><path d="M44 36.5V42l3.6 2.4"/>`, "pic"),
  quadri: sv("0 0 64 56", `<path d="M12 6h42v44H12z"/><path d="M12 15h42M12 24h42M12 33h42M12 42h42M21 6v44M30 6v44M39 6v44M48 6v44" stroke-width="1" stroke-opacity=".45"/><path d="M24 19.5h7M24 29.5h7" stroke-width="2.4"/><path d="M24 24.5h7" stroke-width="1.6"/><path d="M36 24.5h12" stroke-width="1.6"/>`, "pic"),
  tablette: sv("0 0 64 56", `<rect x="8" y="14" width="48" height="28" rx="4"/><path d="M20 14v28M32 14v28M44 14v28M8 28h48"/><rect x="46" y="4" width="10" height="9" rx="2"/>`, "pic"),
  angleMark: sv("0 0 34 34", `<path d="M5 28h25M5 28 24 7"/><path d="M14.5 28a9.5 9.5 0 0 0-3-7"/>`),
  tabMark: sv("0 0 34 34", `<rect x="4" y="9" width="26" height="16" rx="3"/><path d="M12.7 9v16M21.4 9v16"/>`),
};

/* ---------- état (dans l'adresse : on peut envoyer un écran précis) ---------- */
const S = { app: "angles", scr: "home" };
const fromHash = () => { const [a, s] = location.hash.slice(1).split("/"); if (a === "angles" || a === "fr") S.app = a; if (["home", "board", "q"].includes(s)) S.scr = s; };
fromHash();
const go = (scr, app2) => { if (app2) S.app = app2; S.scr = scr; history.replaceState(null, "", `#${S.app}/${S.scr}`); render(); window.scrollTo(0, 0); };

const B = { sel: false, pr: null, hist: [] };                       // Tableau des angles
const newQ = () => ({ tries: 0, done: false, fb: "", mk: [], first: true, val: "", typed: false, ps: -1, arr: null });
let Q = newQ(), QF = newQ();                                         // les 2 questions
const M = { d: 4, took: [], dec: false, hist: [] };                  // tablette des fractions

const plain = t => t.replace(/<\/?[a-z][^>]*>/gi, "");
const voice = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(plain(t).replace(/\s+/g, " ")); u.lang = "fr-FR"; u.rate = .92; speechSynthesis.speak(u); } catch (e) {} };
let toastT;
const toast = t => { let el = $(".toast"); if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.append(el); } el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2600); };

/* ---------- un calcul tapé est accepté (180-35-90, 3x25…) ---------- */
const NB = " ";
function calc(s) {
  const t = String(s).replace(/,/g, ".").replace(/[x×*]/gi, "*").replace(/[÷:]/g, "/").replace(/[−–]/g, "-").replace(/\s+/g, "");
  if (!t || /[^0-9+\-*/().]/.test(t)) return null;
  try {
    const v = Function(`"use strict";return (${t})`)();
    if (!Number.isFinite(v)) return null;
    return { v: Math.round(v * 1000) / 1000, op: /[-+*/]/.test(t.replace(/^-/, "")), txt: t.replace(/\*/g, `${NB}×${NB}`).replace(/\//g, `${NB}÷${NB}`).replace(/-/g, `${NB}−${NB}`).replace(/\+/g, `${NB}+${NB}`) };
  } catch (e) { return null; }
}

/* ---------- adapt : la figure suit son contenant ; traits et textes gardent leur taille à l'écran ---------- */
function adapt() {
  for (const svg of $$("svg[data-adapt]")) {
    const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect();
    if (!r.width || !r.height || !vb.width) continue;
    const s = Math.min(r.width / vb.width, r.height / vb.height);
    svg.style.setProperty("--k", Math.min(1.9, Math.max(.7, 1 / s)).toFixed(3));
  }
}
const RO = new ResizeObserver(() => adapt());

/* ---------- la figure des angles : A, O, B alignés ; 35° ; angle droit ; x ---------- */
const O = [200, 200];
const P = (th, r, c = O) => [+(c[0] + r * Math.cos(th * D2R)).toFixed(1), +(c[1] - r * Math.sin(th * D2R)).toFixed(1)];
const arcD = (a, b, r) => { const s = P(a, r), e = P(b, r); return `M${s}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${e}`; };
const ks = ([x, y], body) => `<g class="ks" style="transform-origin:${x}px ${y}px">${body}</g>`;
const cross = ([x, y]) => ks([x, y], `<path class="x" d="M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10"/>`);
const ring = ([x, y], rx, ry) => ks([x, y], `<ellipse class="ring draw" style="--len:${Math.round(6.3 * Math.max(rx, ry))}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`);
const SQ = (() => { const u = P(145, 17), v = P(55, 17); return { u, v, w: [u[0] + v[0] - O[0], u[1] + v[1] - O[1]] }; })();
const XL = P(27.5, 76), L35 = P(162.5, 70);
/* les noms des points ; rapporteur posé : redessinés par-dessus, avec un liseré de papier (on lit encore C sur les graduations) */
const PTS = (r = 172) => `<text class="pt" x="40" y="222">A</text><text class="pt" x="360" y="222">B</text><text class="pt" x="${O[0]}" y="${O[1] + 23}">O</text>
    <text class="pt" x="${P(145, r)[0]}" y="${P(145, r)[1]}">D</text><text class="pt" x="${P(55, r)[0]}" y="${P(55, r)[1]}">C</text>`;
function angleFig({ book = false, x = "plain", mk = [], pr = false } = {}) {
  const A = [40, 200], Bp = [360, 200], Dp = P(145, 150), C = P(55, 150);
  const L = (p, q) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
  let s = "";
  if (book) s += `<rect class="sheet" x="6" y="-18" width="388" height="370" rx="2"/>
    <rect class="tape" x="26" y="-28" width="68" height="20" transform="rotate(-7 60 -18)"/><rect class="tape" x="306" y="-28" width="68" height="20" transform="rotate(6 340 -18)"/>
    <g class="book" aria-hidden="true"><text x="34" y="6" font-size="15">Les points A, O et B sont alignés.</text>
      <text x="34" y="27" font-size="15">Calcule la mesure de l'angle x.</text>${L(A, Bp)}${L(O, Dp)}${L(O, C)}</g>`;
  // l'aide : sous l'encre, ce dont elle parle (bande sur la droite, demi-tour, anneaux)
  let under = "", over = "";
  if (mk.includes("line")) under += `<line class="band fade" x1="34" y1="200" x2="366" y2="200"/>`;
  if (mk.includes("flat")) over += `<path class="flat draw" style="--len:360" d="${arcD(0, 180, 112)}"/><text class="fade" x="${P(90, 126)[0]}" y="${P(90, 126)[1]}">180°</text>`;
  if (mk.includes("sq")) over += ring([(O[0] + SQ.w[0]) / 2, (O[1] + SQ.w[1]) / 2], 19, 16);
  if (mk.includes("35")) over += ring(L35, 27, 18);
  if (mk.includes("x")) over += x === "ok" ? ring([XL[0] + 16, XL[1]], 42, 20) : ring([XL[0] + 8, XL[1]], 32, 20);
  s += `<g class="mk">${under}</g><g class="ink${pr === "on" ? " under-pr" : ""}">${L(A, Bp)}${L(O, Dp)}${L(O, C)}${[A, Bp, Dp, C, O].map(cross).join("")}
    <path class="sq" d="M${SQ.u}L${SQ.w}L${SQ.v}"/>
    <path class="arc or" d="${arcD(145, 180, 44)}"/><text class="ms or" x="${L35[0]}" y="${L35[1]}">35°</text>`;
  if (x === "hl") s += ks(XL, `<rect class="hlmark" x="${XL[0] - 16}" y="${XL[1] - 13}" width="32" height="26" rx="6" transform="rotate(-6 ${XL})"/>`);
  s += `<path class="arc pk" d="${arcD(0, 55, 50)}"/><text class="ms pk" x="${XL[0] + (x === "plain" || x === "hl" ? 0 : x === "ok" ? 16 : 10)}" y="${XL[1]}">${x === "q" ? "x = ?" : x === "ok" ? "x = 55°" : "x"}</text>
    ${pr ? "" : PTS()}</g>`;
  s += `<g class="mk">${over}</g>`;
  s += `<path class="hit" data-fig="x" d="M${O}L${P(0, 120)}A120 120 0 0 0 ${P(55, 120)}Z"/>`;
  if (pr === "wait") s += ks(O, `<circle class="hlmark" cx="${O[0]}" cy="${O[1]}" r="16"/>`);
  if (pr) s += protractor() + `<g class="ink on-pr">${PTS(pr === "on" ? 194 : 172)}</g>`;
  if (pr === "on") s += `<g class="mk">${ring(P(55, PR_R - 7), 16, 16)}</g>`;
  return s;
}
/* rapporteur dessiné : centre en (0,0), demi-disque vers le haut ; rangée du dehors (0 à droite) allumée, l'autre en gris */
const PR_R = 172;
function protractor() {
  const R = PR_R; let t = "";
  for (let a = 0; a <= 180; a += 5) {
    const k = a % 10 === 0, c = Math.cos(a * D2R), s = Math.sin(a * D2R), r2 = R - (k ? 12 : 6);
    t += `<line class="tk${k ? " b" : ""}" x1="${(R * c).toFixed(1)}" y1="${(-R * s).toFixed(1)}" x2="${(r2 * c).toFixed(1)}" y2="${(-r2 * s).toFixed(1)}"/>`;
    /* un nombre tous les 10°, à l'endroit (pas tourné : plus facile à lire), rien en dessous de la base */
    if (k && a > 0 && a < 180) t += `<text x="${((R - 26) * c).toFixed(1)}" y="${(-(R - 26) * s).toFixed(1)}">${a}</text>`;
  }
  t += `<text x="${R - 20}" y="-9">0</text><text x="${-R + 26}" y="-9">180</text>`;
  return `<g class="pr" data-pr role="img" aria-label="Rapporteur : glisse-le sur le point O">
    <path class="body" d="M${-R} 0A${R} ${R} 0 0 1 ${R} 0Z"/>${t}
    <line class="base" x1="${-R}" y1="0" x2="${R}" y2="0"/><circle class="ctr" r="4"/><line class="base" x1="0" y1="-8" x2="0" y2="0"/></g>`;
}

/* ---------- l'en-tête : retour, titre, annuler ; la consigne (2 lignes, la voix la lit) ---------- */
const top = (title, undo) => `<div class="top"><button class="ico" data-nav data-go="home" aria-label="Retour à l'accueil">${I.back}</button>
  <h1>${title}</h1>${undo ? `<button class="ico" data-undo aria-label="Annuler">${I.undo}</button>` : ""}</div>`;
const say = (lines, row = "") => `<div class="say"><button class="voice" data-voice="${plain(lines.join(" ")).replace(/"/g, "&quot;")}" aria-label="Écouter la consigne">${I.voice}</button>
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
    ["board", I.tablette, "Une leçon à revoir", "Des tablettes à couper et à partager."],
    ["q", I.copie, "Un contrôle qui arrive", "On s'entraîne, puis un contrôle blanc."],
  ];
  return `<section class="home">
    <div class="brand">${A ? I.angleMark : I.tabMark}<span>${A ? "Les angles" : "Les fractions"}</span></div>
    <button class="go hl resume" data-go="${A ? "board" : "q"}">Reprendre<small>${A ? "L'exercice du livre · on cherche x" : "Fractions égales · 3/4 = ?/100"}</small></button>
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
  let lines, row = "";
  if (B.pr && B.pr.snap) { lines = ["Le rapporteur est bien posé.", "Lis la mesure sous [OC)."]; row = `<button class="go hl swipe" data-go="q">J'ai lu : je l'écris ${I.go}</button>`; }
  else if (B.pr) lines = ["Glisse le rapporteur sur le point O.", "Il se cale tout seul."];
  else if (B.sel) { lines = ["x : c'est l'angle à trouver."]; row = `<button class="go hl swipe" data-go="q">On le calcule ${I.go}</button>`; }
  else lines = ["La figure du livre est décalquée.", "Touche l'angle <b>x</b>."];
  return `${top("L'exercice du livre", true)}
  <section class="board">
    ${say(lines, row)}
    <div class="stage"><svg data-adapt viewBox="0 -30 400 384" role="img" aria-label="La figure de l'exercice, décalquée sur la page du livre">${angleFig({ book: true, x: B.sel || B.pr ? "q" : "hl", pr: B.pr ? (B.pr.snap ? "on" : "wait") : false })}</svg></div>
    <nav class="tools" aria-label="Les instruments">
      <button class="tool" data-tool="pr" aria-pressed="${!!B.pr}">${I.rapporteur}Rapporteur</button>
      <button class="tool" data-trousse>${I.trousse}Trousse</button>
    </nav>
  </section>`;
}
/* au repos, rangé petit sous la figure (il ne cache rien) ; calé sur O, à sa vraie taille */
const prT = p => `translate(${p.x}px,${p.y}px) rotate(${p.a}deg) scale(${p.s || 1})`;
const SPRING = { type: spring, bounce: .32, duration: .7 };
const PR_REST = { x: 200, y: 348, a: -3, s: .66 };
function wireBoardA() {
  const svg = $(".stage svg"), g = $("[data-pr]");
  $("[data-fig=x]")?.addEventListener("click", () => { if (B.pr) return; B.hist.push(JSON.stringify({ sel: B.sel, pr: B.pr })); B.sel = true; render(); });
  if (!g) return;
  g.style.transform = prT(B.pr);
  if (B.pr.drop) { delete B.pr.drop; if (!RM) animate(g, { transform: [prT({ ...B.pr, y: B.pr.y + 140 }), prT(B.pr)], opacity: [0, 1] }, SPRING); }
  const toSvg = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  let off = null;
  g.addEventListener("pointerdown", e => {
    e.preventDefault(); g.setPointerCapture(e.pointerId);
    /* repris en plein ressort : il reste là où il est (le doigt garde la main) */
    const cur = getComputedStyle(g).transform;
    if (g.getAnimations().length && cur && cur !== "none") { const m = new DOMMatrix(cur); Object.assign(B.pr, { x: m.e, y: m.f, a: Math.round(Math.atan2(m.b, m.a) / D2R), s: Math.hypot(m.a, m.b) }); g.getAnimations().forEach(a => a.cancel()); g.style.transform = prT(B.pr); }
    const [x, y] = toSvg(e); off = [x - B.pr.x, y - B.pr.y]; B.hist.push(JSON.stringify({ sel: B.sel, pr: B.pr }));
  });
  g.addEventListener("pointermove", e => { if (!off) return; const [x, y] = toSvg(e); B.pr.x = x - off[0]; B.pr.y = y - off[1]; B.pr.snap = false; g.style.transform = prT(B.pr); });
  const up = () => {
    if (!off) return; off = null;
    if (Math.hypot(B.pr.x - O[0], B.pr.y - O[1]) < 70) {
      /* l'aimant : centre sur O, 0 sur [OB) — le petit rebond dit « c'est posé » */
      const from = prT(B.pr); B.pr = { x: O[0], y: O[1], a: 0, snap: true };
      const to = prT(B.pr); render(); const g2 = $("[data-pr]"); g2.style.transform = to;
      if (!RM) animate(g2, { transform: [from, to] }, SPRING);
    } else { B.hist.pop(); B.hist.push(JSON.stringify({ sel: B.sel, pr: { ...B.pr } })); render(); }
  };
  g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
}

/* ======================= le verdict : on sait tout de suite si c'est juste ======================= */
const vNo = t => `<p class="verdict no">${I.again}${t || "Pas encore juste"}</p>`;
const vOk = t => `<p class="verdict ok">${I.okT}${t || "C'est juste !"}</p>`;
const vLater = `<p class="verdict skip">${I.later}D'accord, pour plus tard</p>`;
const see = t => `<span class="see">${t}</span>`;
const C = t => `<span class="calc">${t}</span>`;

/* ======================= pas à pas : une idée par étape, la figure montre ce dont on parle ======================= */
const STEPS = {
  angles: [
    { t: `A, O et B sont alignés : ils sont sur ${see("la même droite")}.`, mk: ["line"] },
    { t: `Les 3 angles collés en O font ${see("un demi-tour")} : 180°.`, mk: ["line", "flat"] },
    { t: `${see("Le petit carré")} veut dire : angle droit, 90°.`, mk: ["sq"] },
    { t: `${see("L'angle orange")} est donné : 35°.`, mk: ["35"] },
    { t: `${see("x")}, c'est ce qui reste : ${C(`180${NB}−${NB}35${NB}−${NB}90`)}.`, mk: ["x", "flat"] },
    { t: `À toi : calcule, puis écris x dans la case.`, mk: ["x"], last: 1 },
  ],
  fr: [
    { t: `Regarde le bas : ${see("4 devient 100")}.`, arr: { bot: "" } },
    { t: `${C(`4${NB}×${NB}25${NB}=${NB}100`)} : en bas, on a fait ${see("× 25")}.`, arr: { bot: "× 25" } },
    { t: `Chaque quart est recoupé en ${see("25 petits morceaux")}.`, arr: { bot: "× 25" } },
    { t: `En haut, il faut donc faire pareil : ${see("× 25")}.`, arr: { bot: "× 25", top: "× 25" } },
    { t: `À toi : combien font ${C(`3${NB}×${NB}25`)}${NB}?`, arr: { bot: "× 25", top: "× 25" }, last: 1 },
  ],
};
function psHTML(st, key) {
  const L = STEPS[key], s = L[st.ps];
  return `<div class="ps"><small>Pas à pas · étape ${st.ps + 1} sur ${L.length}</small><div class="dots">${L.map((_, i) => `<i class="${i <= st.ps ? "on" : ""}"></i>`).join("")}</div>
    <p class="txt" aria-live="polite">${s.t}</p>
    <div class="acts">${s.last ? `<button class="go hl swipe" data-psend>J'écris ma réponse ${I.go}</button>` : `<button class="go hl swipe" data-psnext>Suivant ${I.go}</button>`}
    ${st.ps ? `<button class="quiet" data-psprev>Précédent</button>` : `<button class="quiet" data-psend>Fermer</button>`}</div></div>`;
}
const psMarks = (st, key) => st.ps >= 0 ? STEPS[key][st.ps].mk || [] : st.mk;

/* ======================= ANGLES : QUESTION ======================= */
function qA() {
  const done = Q.done, inPs = Q.ps >= 0;
  const acts = done ? `<button class="go hl swipe" data-go="home">Suivant ${I.go}</button>`
    : `<button class="go ${Q.typed ? "hl swipe" : ""}" data-check ${Q.typed ? "" : "disabled"}>Vérifier</button><button class="quiet" data-ps>Pas à pas</button><button class="quiet" data-notyet>Pas encore appris</button>`;
  return `${top("On cherche x", false)}
  <section class="q"><div class="qg">
    ${say(["A, O et B sont alignés.", "Combien mesure <b>x</b>&nbsp;?"])}
    <div class="fig"><svg data-adapt viewBox="0 36 400 216" role="img" aria-label="A, O et B alignés ; angle de 35 degrés ; angle droit ; x">${angleFig({ x: done ? "ok" : "q", mk: psMarks(Q, "angles") })}</svg></div>
    <label class="ans"><span>x =</span><span class="${done || Q.typed || inPs ? "" : "hlu"}"><input id="v" inputmode="decimal" autocomplete="off" aria-label="Mesure de x, en degrés" ${done ? "disabled" : ""} value="${Q.val}" class="${Q.fb && !done && !Q.typed ? "no" : ""}"></span><span>°</span></label>
    ${inPs ? psHTML(Q, "angles") : `${Q.fb ? `<div class="marge"><div class="note" aria-live="polite">${Q.fb}</div></div>` : ""}<div class="acts">${acts}</div>`}
  </div></section>`;
}
function checkA() {
  const raw = $("#v").value.trim(), c = calc(raw); Q.val = raw;
  if (!c) { Q.fb = `<p>Écris un nombre, ou un calcul comme ${C(`180${NB}−${NB}35`)}.</p>`; return render(); }
  Q.tries++;
  const you = c.op ? `<p>Ton calcul : ${C(`${c.txt}${NB}=${NB}${c.v}`)}.</p>` : "";
  if (c.v === 55) {
    Q.done = true; Q.mk = ["x"];
    Q.fb = `${vOk(Q.first ? "C'est juste, bravo !" : "C'est juste !")}${c.op ? `<p>Ton calcul : ${C(`${c.txt}${NB}=${NB}55`)}. Ça marche aussi.</p>` : ""}<p>${Q.first ? "Du premier coup." : "Avec un coup de pouce : bien joué."}</p><p>Sur ta copie : ${C(`x${NB}=${NB}180${NB}−${NB}35${NB}−${NB}90${NB}=${NB}55°`)}</p>`;
    return render();
  }
  Q.first = false;
  const v = c.v;
  if (v === 145) { Q.mk = ["sq"]; Q.fb = `${vNo()}${you}<p>Tu as fait ${C(`180${NB}−${NB}35${NB}=${NB}145`)} : bon début.</p><p>Il manque ${see("le petit carré")} : encore 90° à enlever.</p>`; }
  else if (v === 125) { Q.mk = ["x", "flat"]; Q.fb = `${vNo()}${you}<p>${C(`35${NB}+${NB}90${NB}=${NB}125`)} : ce sont les 2 autres angles.</p><p>${see("x")}, c'est ce qui reste pour aller jusqu'à 180°.</p>`; }
  else if (v === 90 || v === 35) { Q.mk = ["x"]; Q.fb = `${vNo()}${you}<p>${v}°, c'est un autre angle de la figure.</p><p>x, c'est ${see("l'angle entouré")}.</p>`; }
  else if (Q.tries === 1) { Q.mk = ["line", "flat"]; Q.fb = `${vNo()}${you}<p>${v > 90 ? "x est plus petit qu'un angle droit : moins de 90°." : "Regarde la droite (AB)."}</p><p>Les 3 angles en O font ${see("180° ensemble")}.</p>`; }
  else if (Q.tries === 2) { Q.mk = ["sq", "35"]; Q.fb = `${vNo("Presque !")}${you}<p>Il reste ce calcul :</p><p>${C(`180${NB}−${NB}35${NB}−${NB}90${NB}=${NB}?`)}</p>`; }
  else { Q.mk = ["x"]; Q.fb = `${vNo()}${you}<p>Ce n'est pas grave, ça arrive.</p><p>La réponse est ${C("55")}. Recopie-la dans la case.</p>`; }
  Q.typed = false; if (Q.tries >= 3) Q.val = ""; render();
}

/* ======================= FRACTIONS : MANIPULER (la tablette) ======================= */
const fracH = (n, d, cls = "") => `<span class="fr ${cls}" translate="no"><span class="n">${n}</span><span class="bar"></span><span class="d">${d}</span></span>`;
function decOf(n, d) { let k = d; while (k % 2 === 0) k /= 2; while (k % 5 === 0) k /= 5; if (k !== 1) return null; return String(+(n / d).toFixed(4)).replace(".", ","); }
const SZ = 64, LIFT = 40, PAD = 14;
function tabletSVG() {
  const d = M.d, cols = d <= 6 ? d : Math.ceil(d / 2), rows = d <= 6 ? 1 : 2, W = cols * SZ, H = rows * SZ;
  const vbw = W + 2 * PAD, vbh = H + LIFT + 2 * PAD, y0 = PAD + LIFT, x0 = PAD;
  let sq = "";
  for (let i = 0; i < d; i++) {
    const c = i % cols, r = Math.floor(i / cols), x = x0 + c * SZ, y = y0 + r * SZ, t = !!M.took[i];
    const piece = `<rect x="${x + 2}" y="${y + 2}" width="${SZ - 4}" height="${SZ - 4}" rx="5" fill="url(#cS)"/>
      <rect x="${x + 10}" y="${y + 10}" width="${SZ - 20}" height="${SZ - 20}" rx="6" fill="url(#cI)"/>
      <path d="M${x + 10} ${y + SZ - 12}V${y + 16}q0-6 6-6H${x + SZ - 12}" stroke="#B98154" stroke-opacity=".75" stroke-width="2" fill="none"/>
      <path d="M${x + SZ - 10} ${y + 16}V${y + SZ - 16}q0 6-6 6H${x + 14}" stroke="#3E200E" stroke-opacity=".55" stroke-width="2" fill="none"/>`;
    sq += `<rect class="mold" x="${x + 3}" y="${y + 3}" width="${SZ - 6}" height="${SZ - 6}" rx="5" ${t ? "" : 'opacity="0"'}/>
      <g class="sqc" data-sq="${i}" role="button" tabindex="0" aria-label="Carré ${i + 1}${t ? ", pris" : ""}" style="transform:translateY(${t ? -LIFT : 0}px)" ${t ? 'filter="url(#lift)"' : ""}>${piece}${t ? `<rect class="halo" x="${x}" y="${y}" width="${SZ}" height="${SZ}" rx="7"/>` : ""}</g>`;
  }
  return `<svg class="tab" data-adapt viewBox="0 0 ${vbw} ${vbh}" role="group" aria-label="Une tablette de chocolat en ${d} carrés">
    <defs><linearGradient id="cS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E5631"/><stop offset="1" stop-color="#6B3B1E"/></linearGradient>
      <linearGradient id="cI" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7A4524"/><stop offset="1" stop-color="#94603A"/></linearGradient>
      <filter id="lift" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="#3A1E0C" flood-opacity=".35"/></filter>
      <filter id="sh" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#3A1E0C" flood-opacity=".25"/></filter></defs>
    <rect class="base" x="${x0 - 3}" y="${y0 - 3}" width="${W + 6}" height="${H + 6}" rx="9" filter="url(#sh)"/>${sq}</svg>`;
}
function boardF() {
  const n = M.took.filter(Boolean).length, d = M.d, dec = decOf(n, d);
  let lines = [`Tablette coupée en ${d} parts égales.`], row = "";
  if (!n) lines.push(`<span class="hlt">Touche des carrés</span> pour les prendre.`);
  else if (!M.dec) row = `<button class="go hl swipe" data-dec>Et avec une virgule&nbsp;?</button>`;
  else { lines.push(dec !== null ? `Avec une virgule : <b translate="no">${dec}</b>` : `Ne tombe pas juste : on garde la fraction.`); row = `<button class="go hl swipe" data-go="q">Une question là-dessus ${I.go}</button>`; }
  return `${top("Couper et prendre", true)}
  <section class="board">
    ${say(lines, row)}
    <div class="stage">${tabletSVG()}
      <p class="took">${n ? `${fracH(n, d, "big")}<span>tu as pris ${n} carré${n > 1 ? "s" : ""} sur ${d}</span>` : ""}</p></div>
    <nav class="tools cut" aria-label="Couper">
      <button class="step" data-d="-1" aria-label="Moins de parts">−</button><span>Couper en <b>${d}</b></span><button class="step" data-d="1" aria-label="Plus de parts">+</button>
    </nav>
  </section>`;
}
function wireBoardF() {
  const take = i => {
    M.hist.push(JSON.stringify({ d: M.d, took: M.took, dec: M.dec }));
    const was = !!M.took[i]; M.took[i] = !was; M.dec = false; render();
    /* le carré sort de la tablette (ou y retourne) avec un petit ressort */
    const g = $(`[data-sq="${i}"]`); if (!g || RM) return;
    animate(g, { transform: was ? [`translateY(${-LIFT}px)`, "translateY(0px)"] : ["translateY(0px)", `translateY(${-LIFT}px)`] }, { type: spring, bounce: .35, duration: .55 });
  };
  $$("[data-sq]").forEach(g => { g.addEventListener("click", () => take(+g.dataset.sq)); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); take(+g.dataset.sq); } }); });
  $$("[data-d]").forEach(b => b.addEventListener("click", () => {
    const d = Math.min(12, Math.max(2, M.d + +b.dataset.d)); if (d === M.d) return toast(d === 2 ? "2 parts au moins." : "12 parts au plus, ici.");
    M.hist.push(JSON.stringify({ d: M.d, took: M.took, dec: M.dec })); M.d = d; M.took = []; M.dec = false; render();
  }));
  $("[data-dec]")?.addEventListener("click", () => { M.hist.push(JSON.stringify({ d: M.d, took: M.took, dec: M.dec })); M.dec = true; render(); });
}

/* ======================= FRACTIONS : QUESTION ======================= */
function qF() {
  const done = QF.done, inPs = QF.ps >= 0;
  const acts = done ? `<button class="go hl swipe" data-go="home">Suivant ${I.go}</button>`
    : `<button class="go ${QF.typed ? "hl swipe" : ""}" data-check ${QF.typed ? "" : "disabled"}>Vérifier</button><button class="quiet" data-ps>Pas à pas</button><button class="quiet" data-notyet>Pas encore appris</button>`;
  return `${top("Fractions égales", false)}
  <section class="q"><div class="qg">
    ${say(["Écris la fraction égale,", "avec 100 en bas."])}
    <div class="fig"><div class="frq" translate="no">${fracH(3, 4)}<span>=</span><span class="fr"><span class="n"><span class="${done || QF.typed || inPs ? "" : "hlu"}"><input id="v" inputmode="decimal" autocomplete="off" aria-label="Le haut de la fraction" ${done ? "disabled" : ""} value="${QF.val}" class="${QF.fb && !done && !QF.typed ? "no" : ""}"></span></span><span class="bar"></span><span class="d">100</span></span><svg class="arrows" aria-hidden="true"></svg></div></div>
    ${inPs ? psHTML(QF, "fr") : `${QF.fb ? `<div class="marge"><div class="note" aria-live="polite">${QF.fb}</div></div>` : ""}<div class="acts">${acts}</div>`}
  </div></section>`;
}
/* les flèches × 25 : l'aide montre sur la fraction ce dont elle parle */
function drawArrows() {
  const box = $(".frq"), svg = $(".frq svg.arrows"); if (!box || !svg) return;
  const a = QF.ps >= 0 ? STEPS.fr[QF.ps].arr : QF.arr; if (!a) { svg.innerHTML = ""; return; }
  const R = box.getBoundingClientRect(), ds = $$(".frq .fr .d"), ns = [$(".frq .fr .n"), $(".frq #v")];
  const mid = (el, side) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - R.left, (side === "b" ? r.bottom + 6 : r.top - 6) - R.top]; };
  const arc = ([x1, y1], [x2, y2], dy, lab) => {
    const my = (y1 + y2) / 2 + dy, mx = (x1 + x2) / 2, hx = x2, hy = y2, s = Math.sign(dy);
    return `<path class="draw" style="--len:220" d="M${x1} ${y1}Q${mx} ${my + dy * .35} ${x2} ${y2}"/><path d="M${hx - 7} ${hy + 9 * s}L${hx} ${hy}L${hx + 8} ${hy + 6 * s}"/>${lab ? `<text class="fade" x="${mx}" y="${(y1 + y2) / 2 + dy * .675 + 13 * s}">${lab}</text>` : ""}`;
  };
  let h = "";
  if (a.bot !== undefined) h += arc(mid(ds[0], "b"), mid(ds[1], "b"), 26, a.bot);
  if (a.top !== undefined) h += arc(mid(ns[0], "t"), mid(ns[1], "t"), -26, a.top);
  svg.innerHTML = h;
}
function checkF() {
  const raw = $("#v").value.trim(), c = calc(raw); QF.val = raw;
  if (!c) { QF.fb = `<p>Écris un nombre, ou un calcul comme ${C(`3${NB}×${NB}25`)}.</p>`; return render(); }
  QF.tries++;
  const you = c.op ? `<p>Ton calcul : ${C(`${c.txt}${NB}=${NB}${c.v}`)}.</p>` : "";
  if (c.v === 75) { QF.done = true; QF.arr = { bot: "× 25", top: "× 25" }; QF.fb = `${vOk(QF.first ? "C'est juste, bravo !" : "C'est juste !")}${c.op ? `<p>Ton calcul : ${C(`${c.txt}${NB}=${NB}75`)}. Ça marche aussi.</p>` : ""}<p>${QF.first ? "Du premier coup." : "Avec un coup de pouce : bien joué."}</p><p class="frline" translate="no">${fracH(3, 4)}<span>=</span>${fracH(75, 100)}<span>=</span><b>0,75</b></p>`; return render(); }
  QF.first = false; const v = c.v;
  if (v === 3) { QF.arr = { bot: "× 25" }; QF.fb = `${vNo()}${you}<p>Tu as gardé 3 en haut.</p><p>Mais en bas, ${see("4 est devenu 100")} : c'est × 25. En haut aussi.</p>`; }
  else if (v === 30) { QF.arr = { bot: "× 25" }; QF.fb = `${vNo()}${you}<p>Tu as fait ${C(`3${NB}×${NB}10`)}.</p><p>Mais ${see("4 × 25 = 100")} : c'est × 25, pas × 10.</p>`; }
  else if (v === 97 || v === 99) { QF.arr = { bot: "× 25" }; QF.fb = `${vNo()}${you}<p>On n'enlève pas : on multiplie.</p><p>${see("4 × 25 = 100")}, donc en haut : ${C(`3${NB}×${NB}25`)}.</p>`; }
  else if (QF.tries === 1) { QF.arr = { bot: "× 25" }; QF.fb = `${vNo()}${you}<p>Le bas est juste : ${see("4 × 25 = 100")}.</p><p>En haut, fais la même chose : × 25.</p>`; }
  else if (QF.tries === 2) { QF.arr = { bot: "× 25", top: "× 25" }; QF.fb = `${vNo("Presque !")}${you}<p>Il reste ce calcul :</p><p>${C(`3${NB}×${NB}25${NB}=${NB}?`)}</p>`; }
  else { QF.arr = { bot: "× 25", top: "× 25" }; QF.fb = `${vNo()}${you}<p>Ce n'est pas grave, ça arrive.</p><p>La réponse est ${C("75")}. Recopie-la dans la case.</p>`; }
  QF.typed = false; if (QF.tries >= 3) QF.val = ""; render();
}

/* ======================= rendu + câblage ======================= */
function render() {
  const A = S.app === "angles";
  document.documentElement.dataset.app = S.app;
  app.classList.toggle("fill", S.scr === "board");
  app.innerHTML = S.scr === "home" ? home() : S.scr === "board" ? (A ? boardA() : boardF()) : (A ? qA() : qF());
  $$("#chrome [data-app]").forEach(b => b.setAttribute("aria-pressed", b.dataset.app === S.app));
  $$("#chrome [data-scr]").forEach(b => b.setAttribute("aria-pressed", b.dataset.scr === S.scr));
  $$("#chrome [data-scr=board]").forEach(b => b.textContent = A ? "Tableau" : "Manipuler");
  $$("[data-go]", app).forEach(b => b.addEventListener("click", () => {
    const to = b.dataset.go;
    if (to === "lesson") return toast("Pas dans la maquette : les 8 ateliers garderont leurs figures, avec ce nouveau papier.");
    if (to === "q" && S.scr !== "q") { if (A) Q = newQ(); else QF = newQ(); }
    go(to);
  }));
  $$("[data-voice]", app).forEach(b => b.addEventListener("click", () => voice(b.dataset.voice)));
  $$("[data-soon]", app).forEach(b => b.addEventListener("click", e => { e.stopPropagation(); toast("Le tiroir range tout ce qui sert à l'adulte."); }));
  const dr = $("#drawer"), veil = $("#veil"), opener = $("[data-drawer]");
  if (dr) {
    const setDr = on => { dr.classList.toggle("open", on); veil.classList.toggle("on", on); dr.toggleAttribute("inert", !on); dr.setAttribute("aria-hidden", !on); opener.setAttribute("aria-expanded", on); (on ? $("[data-close]") : opener).focus(); };
    opener.addEventListener("click", () => setDr(true)); $("[data-close]").addEventListener("click", () => setDr(false)); veil.addEventListener("click", () => setDr(false));
  }
  $("[data-trousse]")?.addEventListener("click", () => toast("La trousse s'ouvre : règle, équerre, compas, crayon. En bas, seulement ce dont l'exercice a besoin."));
  $("[data-tool=pr]")?.addEventListener("click", () => { B.hist.push(JSON.stringify({ sel: B.sel, pr: B.pr })); B.pr = B.pr ? null : { ...PR_REST, snap: false, drop: true }; render(); });
  $("[data-undo]")?.addEventListener("click", () => {
    const H = A ? B.hist : M.hist; if (!H.length) return toast("Rien à annuler.");
    Object.assign(A ? B : M, JSON.parse(H.pop())); render();
  });
  const st = A ? Q : QF, v = $("#v");
  if (v && S.scr === "q") {
    v.addEventListener("input", () => { const had = st.typed; st.typed = !!v.value.trim(); st.val = v.value; if (had !== st.typed) { const pos = v.selectionStart; render(); const v2 = $("#v"); v2.focus(); v2.setSelectionRange(pos, pos); } });
    v.addEventListener("keydown", e => { if (e.key === "Enter" && st.typed && v.value.trim()) (A ? checkA : checkF)(); });
    /* la réponse d'avant reste dans la case (on voit ce qu'on a écrit) ; un toucher la sélectionne : on tape par-dessus */
    v.addEventListener("focus", () => { if (!st.typed && v.value) v.select(); });
  }
  $("[data-check]")?.addEventListener("click", () => (A ? checkA : checkF)());
  $("[data-notyet]")?.addEventListener("click", () => {
    st.fb = `${vLater}<p>Rien n'est compté.</p><p>On l'apprend dans l'atelier « ${A ? "Angles et droites alignées" : "Fractions égales"} ».</p>`; st.mk = []; st.arr = null; render();
  });
  /* pas à pas */
  const key = A ? "angles" : "fr";
  $("[data-ps]")?.addEventListener("click", () => { st.ps = 0; st.fb = ""; render(); });
  $("[data-psnext]")?.addEventListener("click", () => { st.ps = Math.min(STEPS[key].length - 1, st.ps + 1); render(); });
  $("[data-psprev]")?.addEventListener("click", () => { st.ps = Math.max(0, st.ps - 1); render(); });
  $$("[data-psend]").forEach(b => b.addEventListener("click", () => { const last = STEPS[key][st.ps].last; st.ps = -1; st.mk = last && A ? ["x"] : []; st.arr = last && !A ? { bot: "× 25", top: "× 25" } : null; render(); $("#v")?.focus(); }));
  if (S.scr === "board") (A ? wireBoardA : wireBoardF)();
  if (S.scr === "q" && !A) drawArrows();
  $$("svg[data-adapt]").forEach(s => RO.observe(s));
  adapt();
}
$$("#chrome [data-app]").forEach(b => b.addEventListener("click", () => go(S.scr, b.dataset.app)));
$$("#chrome [data-scr]").forEach(b => b.addEventListener("click", () => { if (b.dataset.scr === "q") { Q = newQ(); QF = newQ(); } go(b.dataset.scr); }));
addEventListener("hashchange", () => { fromHash(); render(); });
addEventListener("resize", () => { if (S.scr === "q" && S.app === "fr") drawArrows(); });
window.__maq = { S, B, M, go, render, get Q() { return Q; }, get QF() { return QF; } };
render();
