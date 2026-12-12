/* L'atelier du quartier — l'entrée du jeu.
   Elle branche les briques : sauvegarde, réglages, sons, scène, caméra, metteur en scène, bulle, gestes ; « Pour l'adulte » (appui long) ;
   l'accueil (le teaser), le jeu (#jeu : le prologue et la rampe d'Inès, étape 3), le carnet d'Odette ; la scène d'essai des briques (#essai, pour les tests). */
import { createStore, today } from "./save.js";
import { createScene } from "./scene.js";
import { createCamera } from "./camera.js";
import { createDirector } from "./director.js";
import { createBubble, bubbleOK } from "./bubble.js";
import { createGestures } from "./gestures.js";
import { createSound } from "./sound.js";
import { SKILLS, level, detail, WORDS } from "./skills.js";
import { pseudoIdea, cleanPseudo, pickVoice, CHOICES, sayText } from "./settings.js";
import { hand, esc } from "./draw.js";
import { createEssai, WORLD, ESSAI } from "./essai.js";
import { createPrologue, PWORLD, RAMPE_STEPS } from "./prologue.js";
import { createTeaser } from "./teaser.js";
import { PAGES, openPage } from "./pages.js";
import { injectArtCSS } from "./art/css.js";

const $ = id => document.getElementById(id);
injectArtCSS();
const RM = matchMedia("(prefers-reduced-motion: reduce)");
const store = createStore();
store.load(); store.markDay(today()); store.save();
const S = () => store.S;
if (!S().pseudo) { S().pseudo = pseudoIdea(); store.save(); }

/* ---------- réglages qui changent la page ---------- */
const fast = () => !S().set.effets || RM.matches;
function applySet() { document.documentElement.classList.toggle("calme", fast()); listenUI(); }

/* ---------- les briques ---------- */
const sv = $("sv");
const scene = createScene({ bg: $("L-bg"), world: $("L-world"), fx: $("L-fx") }, { fast });
const cam = createCamera(sv, WORLD, { fast, veil: $("veil") });
const sound = createSound(() => S().set);
const bubble = createBubble($("bub"), $("stage"), cam);
/* Le texte d'une bulle : les angles ^ABC^ reçoivent leur chapeau dessiné. */
const bubHTML = t => esc(t).replace(/ ([!?:;»])/g, "\u00A0$1").replace(/« /g, "«\u00A0").replace(/\^([^^]+)\^/g, '<span class="ang" translate="no">$1</span>');
/* Le temps de lire une bulle : un toucher sur la scène (pas sur une chose à faire) passe à la suivante. */
const naps = new Set();
function wake() { for (const n of naps) { clearTimeout(n.t); n.r(); } naps.clear(); }
const D = createDirector({
  say(b) { if (!bubbleOK(b.say, b.long)) console.warn("bulle trop longue :", b.say); bubble.show({ ...b, html: bubHTML(b.say) }); sound.bips(b.who, b.say); },
  clear() { bubble.hide(); },
  sleep: ms => new Promise(r => { const n = { r }; n.t = setTimeout(() => { naps.delete(n); r(); }, ms); naps.add(n); })
});
const gest = createGestures(sv, cam, () => { sound.unlock(); });

/* Le doigt dessiné : le geste à faire, 3 fois, la 1re fois seulement (S.gh). */
let GH = null;
function ghost(key, a, b) {
  stopGhost(); if (S().gh[key]) return;
  S().gh[key] = 1; store.save();
  GH = { a, b: b || a, t0: performance.now() + 500 }; ghostLoop();
}
function stopGhost() { GH = null; const f = $("L-fx").querySelector(".gh"); if (f) f.remove(); }
function ghostLoop() {
  if (!GH) return;
  const g = GH, fx = $("L-fx");
  let el = fx.querySelector(".gh");
  if (!el) { el = document.createElementNS("http://www.w3.org/2000/svg", "g"); el.setAttribute("class", "gh"); fx.appendChild(el); }
  const path = `<path d="M${g.a[0]} ${g.a[1]}L${g.b[0]} ${g.b[1]}" stroke="#262626" stroke-width="2" stroke-dasharray="2 6" opacity=".45" fill="none"/>`;
  if (fast()) { el.innerHTML = path + hand(g.a[0], g.a[1], 1); return; }
  const P = 2300, t = performance.now() - g.t0;
  if (t < 0) { el.innerHTML = ""; requestAnimationFrame(ghostLoop); return; }
  if (t >= 3 * P) { stopGhost(); return; }
  const k = (t % P) / P; let x = g.a[0], y = g.a[1], pr = k > .08;
  if (k >= .15 && k < .7) { const u = (k - .15) / .55, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; x += (g.b[0] - g.a[0]) * e; y += (g.b[1] - g.a[1]) * e; }
  else if (k >= .7) { x = g.b[0]; y = g.b[1]; pr = k < .78; }
  el.innerHTML = path + hand(x, y, pr);
  requestAnimationFrame(ghostLoop);
}
/* Des copeaux (sauf moins d'effets). */
function dust(x, y) {
  if (fast()) return;
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); $("L-fx").appendChild(g);
  const P = Array.from({ length: 12 }, () => ({ a: Math.random() * Math.PI * 2, v: 18 + Math.random() * 30 })), t0 = performance.now();
  const step = n => { const t = Math.min(1, (n - t0) / 480); g.innerHTML = P.map(p => `<circle cx="${(x + Math.cos(p.a) * p.v * t).toFixed(1)}" cy="${(y + Math.sin(p.a) * p.v * t + 14 * t * t).toFixed(1)}" r="${(2.6 * (1 - t) + .5).toFixed(1)}" fill="#C9A06A"/>`).join(""); if (t < 1) requestAnimationFrame(step); else g.remove(); };
  requestAnimationFrame(step);
}
const ctx = { scene, cam, D, sound, store, ghost, stopGhost, dust, fast, bubble, gest, onCarnet: carnetUI, openCarnet, onStep: k => { $("gt").textContent = k === "carte" || k === "quartier" ? "Le quartier" : RAMPE_STEPS.includes(k) ? "La rampe d'Inès" : "L'atelier"; } };

/* ---------- les écrans ---------- */
let essai = null, pro = null, mode = null;
const teaser = createTeaser($("tz"), { fast });
function show(id) {
  ["home", "game"].forEach(s => $(s).classList.toggle("on", s === id));
  gest.ignore(450);
  if (id !== "game") { D.cut(); stopGhost(); }
  if (id === "home") teaser.start(); else teaser.stop();
}
/* Changer de mode (le jeu ou l'essai des briques) : la scène repart de zéro. */
function useMode(m) {
  if (mode === m) return false;
  if (mode === "jeu" && pro) pro.stop();
  scene.clear(); D.cut(); stopGhost(); mode = m;
  if (m === "essai") { essai = createEssai(ctx); cam.world = WORLD; gest.use(essai.handlers()); }
  else { pro = createPrologue(ctx); cam.world = PWORLD; gest.use(pro.handlers()); }
  return true;
}
function route() {
  const h = location.hash;
  if (h === "#essai" || h === "#jeu") {
    show("game");
    const m = h === "#essai" ? "essai" : "jeu", fresh = useMode(m);
    if (m === "essai") $("gt").textContent = "Essai des briques";
    carnetUI();
    if (fresh) requestAnimationFrame(() => { cam.refit(); (m === "essai" ? essai : pro).start(); });
    else { (m === "essai" ? essai : pro).refocus(); bubble.place(); }
  } else show("home");
}
$("h-go").onclick = () => { sound.unlock(); location.hash = "jeu"; };
$("back").onclick = () => { if (history.length > 1 && /^#(essai|jeu)$/.test(location.hash)) history.back(); else location.hash = ""; };
addEventListener("hashchange", route);
addEventListener("resize", () => { if (mode === "essai" && essai) essai.refocus(); if (mode === "jeu" && pro) pro.refocus(); bubble.place(); });
/* Un toucher sur la scène, à côté de ce qu'il y a à faire : la bulle suivante tout de suite. */
$("stage").addEventListener("pointerdown", e => { if (mode !== "jeu" || !naps.size) return; if (e.target.closest("[data-drag],[data-tap],#pnl,button")) return; wake(); });

/* ---------- le carnet d'Odette : revoir les pages déjà ouvertes ---------- */
function carnetUI() { $("carnet").hidden = !(mode === "jeu" && S().carnet.length); }
function openCarnet() {
  const list = () => {
    $("car-page").hidden = true; $("car-page").innerHTML = ""; $("car-list").hidden = false;
    $("car-list").innerHTML = S().carnet.filter(id => PAGES[id]).map(id => `<button class="tb car-b" data-p="${id}">${esc(PAGES[id].title)}</button>`).join("");
    $("car-list").querySelectorAll("[data-p]").forEach(b => b.onclick = () => {
      $("car-list").hidden = true; $("car-page").hidden = false;
      openPage($("car-page"), b.dataset.p, { review: true, okLabel: "Les autres pages", sound: k => sound.sfx(k), fast, onAny: () => sound.unlock(), onOk: list });
    });
  };
  list(); D.cut(); $("ov-car").classList.add("on"); gest.lock(true);
}
function closeCarnet() { $("ov-car").classList.remove("on"); $("car-page").innerHTML = ""; gest.lock(!!(pro && pro.panel())); gest.ignore(400); }
$("carnet").onclick = openCarnet; $("car-x").onclick = closeCarnet;

/* ---------- la voix : seulement une bonne voix française, au toucher du haut-parleur ---------- */
let VOICE = null;
function findVoice() { try { VOICE = pickVoice(speechSynthesis.getVoices()); } catch (e) { VOICE = null; } $("ov-set").querySelector('[data-set="voix"]').hidden = !VOICE; listenUI(); }
if (window.speechSynthesis) { findVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", findVoice); }
function listenUI() { $("listen").hidden = !(VOICE && S().set.voix); }
$("listen").onclick = () => {
  const b = bubble.current(); if (!b || !VOICE) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(sayText(b.say)); u.voice = VOICE; u.lang = VOICE.lang; u.rate = .95; speechSynthesis.speak(u); } catch (e) {}
};

/* ---------- les réglages ---------- */
function setUI() {
  $("pseudo").value = S().pseudo;
  document.querySelectorAll("#ov-set .sw").forEach(b => { const k = b.dataset.set; b.setAttribute("aria-pressed", k === "calme" ? String(!S().set.effets) : String(!!S().set[k])); });
}
function openSet() { setUI(); $("ov-set").classList.add("on"); gest.lock(true); }
function closeSet() { savePseudo(); $("ov-set").classList.remove("on"); gest.lock(!!(pro && pro.panel() && mode === "jeu")); gest.ignore(400); }
function savePseudo() { const p = cleanPseudo($("pseudo").value); if (p) S().pseudo = p; $("pseudo").value = S().pseudo; store.save(); }
$("h-set").onclick = openSet; $("g-set").onclick = openSet; $("set-x").onclick = closeSet;
$("pseudo").addEventListener("change", savePseudo);
$("pseudo-new").onclick = () => { $("pseudo").value = pseudoIdea(); savePseudo(); };
document.querySelectorAll("#ov-set .sw").forEach(b => b.onclick = () => {
  const k = b.dataset.set;
  if (k === "calme") S().set.effets = S().set.effets ? 0 : 1; else S().set[k] = S().set[k] ? 0 : 1;
  store.save(); setUI(); applySet();
});
/* « Pour l'adulte » : un appui long de 1,5 s (l'élève ne tombe pas dessus par hasard). Un toucher court ne fait rien. */
(function longPress() {
  const b = $("adulte"); let t = null;
  const start = e => { if (t) return; if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return; if (e.cancelable) e.preventDefault(); b.classList.add("hold"); t = setTimeout(() => { t = null; b.classList.remove("hold"); openAd(); }, 1500); };
  const stop = () => { if (t) { clearTimeout(t); t = null; } b.classList.remove("hold"); };
  b.addEventListener("pointerdown", start); b.addEventListener("keydown", start);
  ["pointerup", "pointerleave", "pointercancel", "keyup", "blur"].forEach(ev => b.addEventListener(ev, stop));
  b.addEventListener("contextmenu", e => e.preventDefault());
})();
function adUI() {
  document.querySelectorAll("#ov-ad [data-seg]").forEach(box => {
    const k = box.dataset.seg;
    box.innerHTML = CHOICES[k].map(([v, n]) => `<button data-v="${v}" aria-pressed="${S().set[k] === v}">${esc(n)}</button>`).join("");
    box.querySelectorAll("button").forEach(btn => btn.onclick = () => { S().set[k] = btn.dataset.v; store.save(); adUI(); });
  });
  $("sk").innerHTML = SKILLS.map(s => {
    const d = detail(S(), s.id), lv = level(S(), s.id);
    const more = d.any ? `<small>sans aide : ${d.sits} situation${d.sits > 1 ? "s" : ""}, ${d.days} jour${d.days > 1 ? "s" : ""}${s.fiche ? `, expliqué : ${d.explained ? "oui" : "pas encore"}` : ""}</small>` : "";
    return `<tr data-sk="${s.id}"><td>${esc(s.n)}${more}</td><td>${WORDS[lv]}</td></tr>`;
  }).join("");
  $("raz-row").innerHTML = `<button id="raz" class="tb">Effacer toute la partie</button>`;
  $("raz").onclick = () => {
    $("raz-row").innerHTML = `<span>Tout effacer sur cet appareil ?</span><button id="raz-oui" class="tb">Oui, tout effacer</button><button id="raz-non" class="tb">Non</button>`;
    $("raz-non").onclick = adUI;
    $("raz-oui").onclick = () => { store.reset(); S().pseudo = pseudoIdea(); store.save(); location.hash = ""; location.reload(); };
  };
}
function openAd() { $("ov-set").classList.remove("on"); adUI(); $("ov-ad").classList.add("on"); gest.lock(true); }
$("ad-x").onclick = () => { $("ov-ad").classList.remove("on"); gest.lock(!!(pro && pro.panel() && mode === "jeu")); gest.ignore(400); };
addEventListener("keydown", e => { if (e.key === "Escape") { if ($("ov-ad").classList.contains("on")) $("ad-x").click(); else if ($("ov-set").classList.contains("on")) closeSet(); else if ($("ov-car").classList.contains("on")) closeCarnet(); } });

applySet();
route();
/* Pour les tests (rien d'autre ne s'en sert). */
window.__q = { store, scene, cam, D, bubble, essai: () => essai, pro: () => pro, S, geo: ESSAI, teaser, wake };
