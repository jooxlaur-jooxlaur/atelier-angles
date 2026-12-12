/* L'atelier du quartier — l'entrée du jeu (étape 1 : les briques).
   Elle branche les briques : sauvegarde, réglages, sons, scène, caméra, metteur en scène, bulle, gestes ; et « Pour l'adulte » (appui long). */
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
const D = createDirector({
  say(b) { if (!bubbleOK(b.say, b.long)) console.warn("bulle trop longue :", b.say); bubble.show({ ...b, html: bubHTML(b.say) }); sound.bips(b.who, b.say); },
  clear() { bubble.hide(); },
  sleep: ms => new Promise(r => setTimeout(r, ms))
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
const ctx = { scene, cam, D, sound, store, ghost, stopGhost, dust, fast, bubble, gest };

/* ---------- les écrans ---------- */
let essai = null;
function show(id) {
  ["home", "game"].forEach(s => $(s).classList.toggle("on", s === id));
  gest.ignore(450);
  if (id !== "game") { D.cut(); stopGhost(); }
}
function route() {
  if (location.hash === "#essai") {
    show("game");
    if (!essai) { essai = createEssai(ctx); gest.use(essai.handlers()); requestAnimationFrame(() => { cam.refit(); essai.start(); }); }
    else { essai.refocus(); bubble.place(); }
  } else show("home");
}
$("h-essai").onclick = () => { location.hash = "essai"; };
$("back").onclick = () => { if (history.length > 1 && location.hash === "#essai") history.back(); else location.hash = ""; };
addEventListener("hashchange", route);
addEventListener("resize", () => { if (essai) { essai.refocus(); } bubble.place(); });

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
function closeSet() { savePseudo(); $("ov-set").classList.remove("on"); gest.lock(false); gest.ignore(400); }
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
$("ad-x").onclick = () => { $("ov-ad").classList.remove("on"); gest.lock(false); gest.ignore(400); };
addEventListener("keydown", e => { if (e.key === "Escape") { if ($("ov-ad").classList.contains("on")) $("ad-x").click(); else if ($("ov-set").classList.contains("on")) closeSet(); } });

applySet();
route();
/* Pour les tests (rien d'autre ne s'en sert). */
window.__q = { store, scene, cam, D, bubble, essai: () => essai, S, geo: ESSAI };
