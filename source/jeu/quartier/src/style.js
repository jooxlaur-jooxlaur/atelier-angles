/* La page du guide de style (étape 2) : elle montre les dessins du jeu, faits par le même code (art/, bolt.js, draw.js). */
import { injectArtCSS } from "./art/css.js";
import { INK, LW, SKIN, PAL, grain, shadow } from "./art/kit.js";
import { CHARS, personSVG, PEOPLE } from "./art/people.js";
import { boltSVG, EXPR, EXPR_N } from "./bolt.js";
import { TOOLS } from "./art/tools.js";
import { DECORS, decorSVG } from "./art/decor.js";
import { pose, pasjuste, measure, check, sbtn, hand, T, esc } from "./draw.js";

injectArtCSS();
const svg = (vb, body, label) => `<svg viewBox="${vb.join(" ")}" role="img" aria-label="${esc(label)}"><g class="art">${body}</g></svg>`;
const VBP = [-72, -204, 144, 212];
/* Espaces insécables : jamais un « ! » ou un « » » seul en début de ligne. */
const nb = t => esc(t).replace(/ ([!?:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const card = (inner, cls = "") => `<div class="card${cls ? " " + cls : ""}">${inner}</div>`;

const gram = [
  ["Le trait", svg([0, 0, 120, 70], `<path d="M14 52q30 -40 92 -30" fill="none" stroke="${INK}" stroke-width="${LW}" stroke-linecap="round"/><g transform="translate(60 62)">${shadow(30)}</g>`, "le trait et l'ombre"), "Encre chaude, un seul trait. Une ombre pâle au sol."],
  ["Le bois veiné", svg([0, 0, 120, 70], grain(10, 18, 100, 34), "du bois veiné"), "Les veines vont dans le sens de la pièce."],
  ["Pose ici", svg([0, 0, 120, 70], pose([[20, 20], [100, 20], [100, 50], [20, 50]]), "pose ici"), "Une ombre pâle qui respire. Jamais de pointillés."],
  ["Pas encore juste", svg([0, 0, 120, 70], pasjuste([[20, 20], [100, 20], [100, 50], [20, 50]]), "pas encore juste"), "Pointillés orange. Jamais de rouge."],
  ["Donné, trouvé, à trouver", svg([0, 0, 176, 70], measure(26, 35, "35°", "donne") + measure(86, 35, "145°", "trouve") + measure(150, 35, "?", "cherche"), "donné, trouvé, à trouver"), "Orange : donné. Bleu : trouvé par toi. Rose : à trouver."],
  ["Juste", svg([0, 0, 120, 80], check(60, 26, 1.4) + T(60, 60, "Ça ferme", { fs: 15, fw: 700, c: "#2E7D55" }), "juste"), "Une coche et un mot. Jamais la couleur seule."],
  ["La suite", svg([0, 0, 140, 70], sbtn("x", "Rejouer", 70, 35, 120, .9), "bouton de la suite"), "Un bouton graphite, dans la scène."],
  ["Le geste à faire", svg([0, 0, 120, 70], hand(60, 26, false), "le doigt dessiné"), "Le doigt dessiné, la 1re fois seulement."]
];

const charCard = c => card(`${svg(VBP, personSVG(c.id), c.n)}<h3>${esc(c.n)}${c.age ? `, ${c.age} ans` : ""}</h3>
  <p><span class="sw" style="background:${c.col}"></span>${esc(c.forme)}</p><p>${esc(c.trait)}</p><p class="q">${nb("« " + c.catch + " »")}</p><p>${esc(c.lieu === "partout" ? "Partout" : "Lieu : " + c.lieu)}</p>`, "pers-card");
const silCard = (id, n, body) => card(`${svg(VBP, body, "silhouette : " + n)}<h3>${esc(n)}</h3>`, "sil-card");

const app = document.getElementById("app");
app.innerHTML = `
<section id="s-trait"><h2>Le trait et les signes du jeu</h2><p class="sub">Les mêmes signes partout : on les apprend une fois.</p>
  <div class="gram">${gram.map(([h, s, p]) => card(`${s}<h3>${nb(h)}</h3><p>${nb(p)}</p>`)).join("")}</div></section>
<section id="s-pers"><h2>Les personnages en pied</h2><p class="sub">Rond = doux, carré = solide, pointu = vif. Chacun respire et cligne des yeux.</p>
  <div class="grid people">${CHARS.map(charCard).join("")}${card(`${svg(VBP, `<g transform="translate(0 0) scale(1.4)">${personSVG("chat")}</g>`, "le chat du marché")}<h3>Le chat du marché</h3><p>Un petit en plus, qui passe.</p>`, "pers-card")}</div></section>
<section id="s-sil"><h2>Les silhouettes</h2><p class="sub">Tout en noir, à la même échelle : chacun se reconnaît quand même.</p>
  <div class="grid sil">${CHARS.map(c => silCard(c.id, c.n, personSVG(c.id, { sil: true }))).join("")}${silCard("bolt", "Bolt", boltSVG("neutre").replace(/fill="(?!none)[^"]*"/g, `fill="${INK}"`).replace(/stroke="[^"]*"/g, `stroke="${INK}"`).replace(/opacity="[^"]*"/g, "").replace(/<text[\s\S]*?<\/text>/g, "").replace(/<ellipse class="p-shadow"[^>]*\/>/g, "").replace(/<g class="b-fx">[\s\S]*?<\/g><\/g>$/, "</g>"))}</div></section>
<section id="s-bolt" class="boucle"><h2>Bolt et ses expressions</h2><p class="sub">Son écran change, et son corps joue aussi : l'antenne, les épaules, les sauts.</p>
  <div class="grid bolts">${EXPR.map(x => card(`${svg([-50, -136, 100, 144], boltSVG(x), "Bolt : " + EXPR_N[x])}<h3>${nb(EXPR_N[x])}</h3>`, "bolt-card")).join("")}</div></section>
<section id="s-outils"><h2>Les outils de l'atelier</h2><p class="sub">Dessinés comme les vrais.</p>
  <div class="grid wide">${TOOLS.map(t => card(`${svg(t.vb, t.svg(), t.n)}<h3>${esc(t.n)}</h3><p>${nb(t.real)}</p>`, "tool-card")).join("")}</div></section>
<section id="s-lieux"><h2>Un décor par lieu</h2><p class="sub">Chaque lieu a sa lumière et ses couleurs.</p>
  <div class="grid wide">${DECORS.map(d => { const p = PAL[d]; return card(`${svg([0, 0, 400, 240], decorSVG(d), p.n)}<h3>${esc(p.n)}</h3><p>${esc(p.mood)}</p>
    <div class="pal">${["sky", "far", "ground", "main", "accent"].map(k => `<span><i class="sw" style="background:${p[k]}"></i>${{ sky: "ciel", far: "loin", ground: "sol", main: "le lieu", accent: "lumière" }[k]}</span>`).join("")}</div>`, "decor-card"); }).join("")}</div></section>`;

/* Espaces insécables partout dans le texte de la page (hors dessins) : jamais « : », « ! » ou « » » seul en début de ligne. */
const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let tn;
while ((tn = tw.nextNode())) if (!tn.parentElement.closest("svg,script,style")) tn.nodeValue = tn.nodeValue.replace(/ ([!?:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const b = document.getElementById("calme");
b.addEventListener("click", () => { const on = document.documentElement.classList.toggle("calme"); b.setAttribute("aria-pressed", String(on)); });
window.__style = { CHARS, PEOPLE, personSVG, EXPR, boltSVG, TOOLS, DECORS, SKIN };
