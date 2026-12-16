/* Le robot du « début » (180 · le début). Il joue 2 fois :
   1. LE DÉBUTANT : il ne sait rien. Il attend, il appuie sur ROULE sans tourner, il prend le cul-de-sac, il vise au hasard dans le
      brouillard (le tricheur : il doit tomber), il recopie le nombre du croquis. Le jeu doit dire le bon pourquoi à chaque chute,
      aider plus à la 2e, donner la réponse à la 3e (jamais bloqué), et ne jamais faire partir une phrase toute seule.
   2. CELUI QUI A COMPRIS : tout du premier coup, en tournant de l'autre côté quand c'est permis ; puis le journal (?journal).
   À chaque photo, tests/commun.js vérifie les textes, les boutons et le garde-fou (rien avant d'être présenté, une nouveauté par
   moment, chaque nombre près de son angle).
   NODE_PATH=… node pour-tous/tests/debut.js <dossier> [414|320|896couche|360|1280|568couche] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-debut", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : "");
  const plate = async id => { const s = await until(s => s.ph === "play" && s.mode === "turn" && s.id === id, "arriver au plateau " + id); await wt(900); return s; };
  const turnTo = async target => {   // tourner au doigt, le long d'un arc, jusqu'à ce virage (compté depuis « tout droit »)
    const s = await st(), R = s.r * 0.8, pt = t => [s.cx + R * Math.cos((s.h0 + t) * Math.PI / 180), s.cy + R * Math.sin((s.h0 + t) * Math.PI / 180)], k = Math.max(2, Math.ceil(Math.abs(target - s.turn) / 12));
    await p.mouse.move(...pt(s.turn)); await p.mouse.down(); for (let i = 1; i <= k; i++) await p.mouse.move(...pt(s.turn + (target - s.turn) * i / k)); await p.mouse.up(); await p.waitForTimeout(40);
  };
  const want = async (target, nm) => { await turnTo(target); const s = await st(); if (s.turn !== target && !s.wait) pbs.push(nm + " : le virage réglé est " + s.turn + " au lieu de " + target); };
  const fall = async (target, re, nm) => {   // une mauvaise réponse : le rider tombe (ou bute), revient, et le jeu dit le bon pourquoi
    const s0 = await st(); await want(target, nm); await look(nm + "-regle"); await tap("go");
    const s = await until(s => s.mode === "turn" && s.falls > s0.falls, "la chute " + nm); await wt(300); await look(nm + "-pourquoi");
    if (s.k !== s0.k) pbs.push(nm + " : une mauvaise réponse fait passer"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " »)"); return s;
  };
  const pass = async (target, nm, eq) => {
    const s0 = await st(); if (s0.given) await until(s => s.turn === target, "le phare se pose sur la réponse (" + nm + ")"); else await want(target, nm); await look(nm + "-juste"); await tap("go");
    if (eq) { let s = await until(s => s.wait === "eq", "le calcul affiché " + nm); await wt(600); await look(nm + "-calcul"); await reste("wait", 12, nm + " (le calcul)"); if (!await has("go")) pbs.push(nm + " : pas de bouton SUITE"); await tap("go"); }
    await until(s => s.k > s0.k || s.ph === "end", "passer " + nm);
  };
  const figures = async (quart, nm) => {
    let s = await plate("figures"); await look(nm + "-figures-arrivee");
    if (await has("go")) pbs.push(nm + " : ROULE est là avant la fin des figures");
    for (const [stp, t, re] of [["demi", 180, /180/], ["tour", s.turn === 0 ? 360 : 360, /360/], ["quart", quart, /90/]]) {
      s = await until(s => s.step === stp && !s.wait, "la figure " + stp); if (nm === "deb") await reste("cap", 12, "figures " + stp + " (la consigne)");
      await turnTo(stp === "tour" ? (await st()).turn + 200 * Math.sign((await st()).turn || 1) : t); if (stp === "tour") { const q = await st(); if (!q.wait) await turnTo(q.turn + 200 * Math.sign(q.turn || 1)); }
      s = await until(s => !!s.wait, "la figure " + stp + " reconnue"); if (!re.test(s.wait)) pbs.push("figures : après " + stp + ", le jeu dit « " + s.wait + " »"); await wt(500); await look(nm + "-figure-" + stp);
      if (nm === "deb") await reste("wait", 12, "figures " + stp + " (le nom de la figure)"); await tap("go");
    }
    s = await until(s => s.step === "exit", "le rail qui se construit"); await wt(700); if (!s.known.includes("carre")) pbs.push("figures : le petit carré n'est pas présenté au quart de tour");
    await pass(quart, nm + "-figures-sortie");
  };
  try {
    await p.goto(URL0); await p.waitForTimeout(400); await look("titre"); await p.mouse.click(VP[0] / 2, VP[1] * 0.45);
    /* ---------- 1. le débutant ---------- */
    let s = await plate("geste"); if (s.known.length) pbs.push("geste : des choses sont déjà « présentées » avant tout geste (" + s.known + ")");
    await wt(1500); s = await st(); if (!s.hand) pbs.push("geste : la main ne montre pas le geste"); await look("deb-geste-main"); await reste("cap", 12, "geste (la consigne)");
    await fall(0, /PAS DE RAIL/, "deb-geste-sans-tourner"); await pass(60, "deb-geste");
    s = await plate("choix"); await fall(40, /CUL-DE-SAC/, "deb-choix-barriere"); await fall(180, /TU VIENS DE LÀ/, "deb-choix-demi-tour"); await pass(-110, "deb-choix");
    await figures(90, "deb");
    s = await plate("bulle"); if (!s.known.includes("compteur")) pbs.push("bulle : pas de compteur");
    await look("deb-bulle"); await fall(100, /IL A DIT 40. TON COMPTEUR DISAIT 100/, "deb-bulle-autre-rail"); await reste("msg", 12, "bulle (le pourquoi)"); await pass(40, "deb-bulle");
    s = await plate("brouillard1"); await look("deb-brouillard"); if (s.crew !== 1) pbs.push("brouillard1 : le rider relevé ne suit pas (" + s.crew + ")");
    s = await fall(70, /70, OUI. MAIS DANS L'AUTRE SENS/, "deb-brouillard-autre-sens"); if (s.grad) pbs.push("brouillard1 : l'aide arrive dès la 1re chute");
    s = await fall(-65, /PRESQUE. IL A DIT 70. TON COMPTEUR DISAIT 65/, "deb-brouillard-presque"); if (!s.grad) pbs.push("brouillard1 : 2e chute sans l'aide des nombres sur le bord");
    s = await fall(-120, /PAS GRAVE. 70, C'EST ICI/, "deb-brouillard-3e"); if (!s.given) pbs.push("brouillard1 : 3e chute sans la réponse");
    await until(s => s.turn === -70, "le phare se pose sur la réponse"); await pass(-70, "deb-brouillard-donnee");
    s = await plate("brouillard2"); await wt(9500); s = await st(); if (!s.nudge) pbs.push("brouillard2 : rien ne bouge après 8 s sans toucher"); if (s.hand) pbs.push("brouillard2 : une main montre un côté dans le brouillard"); await look("deb-brouillard2-attente");
    for (const v of [40, 90, 160]) { await turnTo(v); await tap("go"); const q = await until(s => s.mode === "turn" && (s.falls > 0 || s.k > 5), "le tricheur"); if (q.k > 5) { pbs.push("brouillard2 : viser au hasard (" + v + ") fait passer"); break; } if (q.given) break; }   // le tricheur : sans le nombre, on ne passe pas
    s = await st(); if (s.id === "brouillard2") await pass(130, "deb-brouillard2");
    s = await plate("carre"); await look("deb-carre"); await fall(-45, /LE PETIT CARRÉ, C'EST LE QUART DE TOUR : 90/, "deb-carre-45"); await pass(-90, "deb-carre");
    s = await plate("coin"); await look("deb-coin"); await fall(90, /CUL-DE-SAC/, "deb-coin-mur"); await pass(55, "deb-coin", true);
    s = await plate("defi"); await look("deb-defi"); if (s.lift) pbs.push("défi : le brouillard est déjà levé");
    await fall(-25, /25, C'EST LA PART PEINTE/, "deb-defi-recopie"); s = await fall(-90, /90, C'EST TOUT LE COIN/, "deb-defi-90"); if (!s.lift) pbs.push("défi : 2e chute sans lever le brouillard");
    s = await fall(-60, /PAS GRAVE. 65 \+ 25 = 90/, "deb-defi-3e"); await until(s => s.turn === -65, "le phare se pose sur 65"); await pass(-65, "deb-defi-donnee", true);
    s = await until(s => s.ph === "end", "la fin"); await wt(2600); await look("deb-fin"); s = await st(); if (s.crew !== 6) pbs.push("fin : " + s.crew + " riders au lieu de 6");
    /* ---------- 2. celui qui a compris ---------- */
    await tap("again"); s = await plate("geste"); if (s.known.length || s.crew) pbs.push("REJOUER ne repart pas de zéro");
    await turnTo(200); await turnTo(380); s = await st(); if (Math.abs(s.turn) >= 360) pbs.push("geste : après un tour complet le virage ne revient pas à 0 (" + s.turn + ")"); await pass(60, "bon-geste");
    await plate("choix"); await pass(-110, "bon-choix"); await figures(-90, "bon");
    await plate("bulle"); await pass(40, "bon-bulle"); await plate("brouillard1"); await pass(-70, "bon-brouillard1"); await plate("brouillard2"); await pass(130, "bon-brouillard2");
    await plate("carre"); await pass(-90, "bon-carre"); await plate("coin"); await pass(55, "bon-coin", true);
    s = await plate("defi"); await fall(-55, /55 \+ 25 = 80. LE COIN FAIT 90/, "bon-defi-80"); await fall(65, /LE COIN EST DE L'AUTRE CÔTÉ/, "bon-defi-autre-cote"); await pass(-65, "bon-defi", true);
    await until(s => s.ph === "end", "la 2e fin"); await wt(2600); await look("bon-fin");
    /* ---------- le journal de l'adulte ---------- */
    if (await has("journal")) pbs.push("le bouton du journal est là sans ?journal");
    /* ---------- 3. le bouton sous le doigt (l'adulte, 16 décembre : « quand j'appuyais sur rouler, ça faisait tourner le curseur vers cet endroit ») ---------- */
    await p.goto(URL0); await p.waitForTimeout(400); await p.mouse.click(VP[0] / 2, VP[1] * 0.45); s = await plate("geste");
    const goB = async () => (await p.evaluate(() => api.hits())).find(h => h.id === "go"), land = VP[0] > VP[1] * 1.2 && VP[1] < 600;
    let g = await goB(); if (!g) pbs.push("bouton : pas de ROULE au 1er plateau");
    else {
      await p.mouse.click(...(land ? [g.x + g.w / 2, g.y - 60] : [1, VP[1] - 1])); await wt(300); s = await st();   // à côté du bouton : rien ne doit bouger
      if (s.turn !== 0 || s.falls) pbs.push("bouton : un toucher à côté du bouton fait tourner le phare (" + s.turn + ") ou tomber");
      await p.evaluate(() => { document.getElementById("c").style.height = "88%"; }); await p.waitForTimeout(300);   // la toile change de taille sans prévenir (comme une barre d'adresse qui bouge)
      const h2 = await p.evaluate(() => document.getElementById("c").clientHeight), g2 = await goB();
      if (!g2 || g2.y + g2.h > h2 || g2.y + g2.h < h2 - 40) pbs.push("bouton : après un changement de taille sans prévenir, ROULE n'est plus à sa place (bas du bouton " + (g2 && Math.round(g2.y + g2.h)) + ", toile " + h2 + ")");
      await look("bouton-toile-changee"); await p.evaluate(() => { document.getElementById("c").style.height = ""; }); await p.waitForTimeout(300);
      await want(60, "bouton"); g = await goB(); await p.mouse.click(g.x + g.w / 2, g.y - 6);   // sur le bord du bouton : ça compte comme le bouton, et le phare ne bouge pas
      s = await until(s => s.k >= 1 || s.falls > 0, "le toucher sur le bord de ROULE"); if (s.falls) pbs.push("bouton : un toucher sur le bord de ROULE a fait tourner le phare, puis tomber");
    }
    await p.goto(URL0 + (vite ? "&" : "?") + "journal"); await p.waitForTimeout(500); await look("journal-titre"); await p.mouse.click(VP[0] / 2, VP[1] * 0.45);
    await plate("geste"); await fall(120, /PAS DE RAIL/, "journal-chute"); await pass(60, "journal-geste"); await plate("choix"); await tap("journal"); await p.waitForTimeout(200);
    const jt = await p.evaluate(() => { const t = document.querySelector("#journal textarea"); return t ? t.value : ""; });
    if (!/DÉPART/.test(jt) || !/chute · n : 1 · nom : geste · attendu : 60 · reponse : 120 .*par : doigt/.test(jt) || !/passé · n : 1/.test(jt) || !/nouveau à l'écran · quoi : trace/.test(jt)) pbs.push("journal : le texte ne dit pas ce qui a été joué (" + jt.slice(0, 500) + ")");
    await p.screenshot({ path: `${out}/zy-journal.png` }); await p.click('#journal button[data-k="f"]'); if (await p.$("#journal")) pbs.push("journal : Fermer ne ferme pas");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "DÉBUT : À REVOIR\n- " + pbs.join("\n- ") : "DÉBUT : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
