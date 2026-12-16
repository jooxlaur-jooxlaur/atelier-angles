/* Le robot du « début » (180 · le début, 0.3 : les commandes, puis l'angle droit). Il joue plusieurs fois :
   1. LE DÉBUTANT : il ne sait rien. Il attend, il appuie sur ROULE sans tourner, il prend le cul-de-sac, il vise au hasard dans le
      brouillard, il vise le trait d'un dessin tordu, il recopie le nombre donné (le tricheur : il doit tomber). Le jeu doit dire le bon
      pourquoi à chaque chute, aider plus ensuite (le calcul à trous), donner la réponse à la 3e (jamais bloqué), ne jamais faire partir
      une phrase toute seule, et ne donner une case de la carte que pour une réussite du premier coup, sans aide.
   2. « CONTINUER » : on reprend à l'angle droit, les commandes ne sont pas à refaire.
   3. CELUI QUI A COMPRIS : tout du premier coup, depuis le début, en tournant de l'autre côté quand c'est permis.
   4. LE BOUTON SOUS LE DOIGT, puis LE JOURNAL (?journal).
   5. UN AUTRE JOUR (?demain) : la carte se confirme (2 figures sans aide), ou pas encore.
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
    await until(s => s.k > s0.k || s.ph !== "play", "passer " + nm);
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
    s = await until(s => s.step === "exit", "le rail qui se construit"); await wt(700); if (s.known.includes("carre")) pbs.push("figures : le petit carré arrive déjà ici (il doit naître du quart de tour dessiné, plus loin)");
    await pass(quart, nm + "-figures-sortie");
  };
  const hello = async (id, re, nm) => {   // une phrase d'arrivée : elle attend un toucher ; rien ne bouge avant
    let s = await until(s => s.ph === "play" && s.id === id && !!s.wait, "la phrase d'arrivée de " + id); await wt(500); await look(nm + "-" + id + "-phrase");
    if (!re.test(s.wait)) pbs.push(id + " : la phrase d'arrivée est « " + s.wait + " »"); if (!s.lock) pbs.push(id + " : le plateau n'attend pas la fin de la phrase");
    if (nm === "deb") await reste("wait", 12, id + " (la phrase d'arrivée)"); await tap("go"); s = await until(s => !s.wait && !s.lock, "le plateau " + id + " rendu au joueur"); await wt(300); await look(nm + "-" + id); return s;
  };
  const angleDroit = async nm => {   // le quart de tour qui reste dessiné, le petit carré dans le brouillard, les 2 parts mesurées par 2 virages
    const q = nm === "deb" ? 90 : -90; let s = await plate("dessin"); await look(nm + "-dessin-arrivee");
    if (!s.cmd) pbs.push("dessin : les commandes ne sont pas notées comme apprises"); if (!/REFAIS UN QUART DE TOUR/.test(s.cap || "")) pbs.push("dessin : la consigne est « " + s.cap + " »"); if (await has("go")) pbs.push("dessin : ROULE est là avant le dessin");
    if (nm === "deb") await reste("cap", 12, "dessin (la consigne)"); await turnTo(q);
    const steps = [[/TON VIRAGE LAISSE UN DESSIN : UN ANGLE/, "angle"], [/LE PETIT CARRÉ : LA MARQUE DU QUART DE TOUR/, "carre"], [/90 DEGRÉS\. ON ÉCRIT : 90°/, "degre"], [/UN ANGLE DE 90°, C'EST UN ANGLE DROIT/, null], [/TRAITS LONGS OU COURTS : TOUJOURS 90°/, null]];
    for (let i = 0; i < steps.length; i++) {
      s = await until(s => !!s.wait && steps[i][0].test(s.wait), "dessin, étape " + (i + 1)); await wt(500); await look(nm + "-dessin-" + (i + 1));
      if (steps[i][1] && !s.known.includes(steps[i][1])) pbs.push("dessin : « " + steps[i][1] + " » n'est pas présenté à l'étape " + (i + 1));
      if (i < 4 && steps[i + 1][1] && s.known.includes(steps[i + 1][1])) pbs.push("dessin : « " + steps[i + 1][1] + " » arrive une étape trop tôt");
      if (nm === "deb" && i < 3) await reste("wait", 12, "dessin, étape " + (i + 1)); await tap("go");
    }
    s = await until(s => s.step === "exit", "le rail après le dessin"); await wt(700); await pass(q, nm + "-dessin-sortie");
    s = await plate("carre"); await look(nm + "-carre"); if (nm === "deb") await fall(-45, /LE PETIT CARRÉ, C'EST LE QUART DE TOUR : 90°/, "deb-carre-45"); await pass(-90, nm + "-carre");
    s = await plate("parts"); await look(nm + "-parts-arrivee"); if (!/TRAIT ROSE/.test(s.cap || "")) pbs.push("parts : la consigne est « " + s.cap + " »"); if (await has("go")) pbs.push("parts : ROULE est là avant les 2 mesures");
    if (nm === "deb") { await reste("cap", 12, "parts (la consigne)"); await turnTo(-30); await wt(600); s = await st(); if (s.m1 || s.wait) pbs.push("parts : tourner du mauvais côté mesure quelque chose"); }
    await turnTo(55); s = await until(s => s.m1, "la 1re part mesurée"); await wt(400); await look(nm + "-parts-1"); if (!/DERNIER TRAIT/.test(s.cap || "")) pbs.push("parts : après la 1re part, la consigne est « " + s.cap + " »");
    await turnTo(90); s = await until(s => s.wait === "eq", "le calcul des 2 parts"); await wt(500); await look(nm + "-parts-calcul"); if (!s.known.includes("calcul")) pbs.push("parts : le calcul n'est pas présenté");
    if (nm === "deb") await reste("wait", 12, "parts (le calcul)"); await tap("go");
    s = await until(s => !!s.wait && /LES PARTS D'UN ANGLE DROIT FONT 90° ENSEMBLE/.test(s.wait), "la règle, après les 2 mesures"); await wt(500); await look(nm + "-parts-regle"); if (nm === "deb") await reste("wait", 12, "parts (la règle)"); await tap("go");
    s = await until(s => s.step === "exit", "le rail après les parts"); await wt(700); await pass(90, nm + "-parts-sortie");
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
    await angleDroit("deb");
    /* les 3 marches d'aide */
    s = await hello("aide1", /UNE PART MESURE 40°\. L'AUTRE : \?/, "deb"); if (!s.skel || s.fig.dr !== null) pbs.push("aide1 : il faut le dessin vrai et le calcul à trous");
    await fall(-40, /40°, C'EST L'AUTRE PART/, "deb-aide1-recopie"); await reste("msg", 12, "aide1 (le pourquoi)"); await pass(-50, "deb-aide1", true);
    s = await hello("aide2", /CE DESSIN EST TORDU\. SEULS LES NOMBRES SONT VRAIS/, "deb"); if (!s.skel || s.fig.dr !== 45 || s.tw < 1) pbs.push("aide2 : il faut le dessin tordu et le calcul à trous");
    if (!s.known.includes("tordu")) pbs.push("aide2 : le dessin tordu n'est pas présenté");
    await fall(45, /LE DESSIN EST TORDU : LA VUE MENT\. CALCULE/, "deb-aide2-vise-le-trait"); await fall(90, /90°, C'EST TOUT L'ANGLE DROIT/, "deb-aide2-90");
    s = await fall(115, /PAS GRAVE\. 65° \+ 25° = 90°/, "deb-aide2-3e"); if (!s.given) pbs.push("aide2 : 3e chute sans la réponse"); await pass(65, "deb-aide2-donnee", true);
    s = await plate("aide3"); await look("deb-aide3"); if (s.skel || s.lock) pbs.push("aide3 : le calcul à trous est déjà là (il ne doit venir qu'après une chute)");
    s = await fall(30, /L'ANGLE DROIT EST DE L'AUTRE CÔTÉ/, "deb-aide3-autre-cote"); if (!s.skel) pbs.push("aide3 : pas de calcul à trous après la 1re chute");
    await fall(-120, /L'ANGLE DROIT FAIT 90°, PAS 180°/, "deb-aide3-180"); await pass(-30, "deb-aide3", true);
    /* sans aide : les 3 cases de la carte */
    s = await hello("sans1", /SANS AIDE\. 3 RÉUSSITES DU PREMIER COUP : TA CARTE/, "deb"); if (!s.known.includes("cases")) pbs.push("sans1 : les cases ne sont pas présentées"); if (s.skel || s.fig.dr === null) pbs.push("sans1 : il faut un dessin tordu, sans calcul à trous");
    let sd = Math.sign(s.exit); await fall(sd * s.fig.dr, /LE DESSIN EST TORDU/, "deb-sans1-vise-le-trait"); await pass(s.exit, "deb-sans1", true); s = await st(); if (s.cases !== 0) pbs.push("sans1 : une case est donnée après une chute");
    s = await plate("sans2"); sd = Math.sign(s.exit); s = await fall(sd * s.fig.g, /C'EST L'AUTRE PART/, "deb-sans2-recopie"); if (s.skel) pbs.push("sans2 : le calcul à trous arrive dès la 1re chute");
    s = await fall(sd * 90, /C'EST TOUT L'ANGLE DROIT/, "deb-sans2-90"); if (!s.skel) pbs.push("sans2 : 2e chute sans le calcul à trous"); await pass(s.exit, "deb-sans2", true);
    for (let i = 3; i <= 5; i++) { s = await plate("sans" + i); if (i === 3) await look("deb-sans3"); await pass(s.exit, "deb-sans" + i, true); s = await st(); if (s.cases !== i - 2) pbs.push("sans" + i + " : " + s.cases + " cases au lieu de " + (i - 2)); }
    s = await until(s => s.ph === "card", "la carte"); await wt(2400); await look("deb-carte"); s = await st(); if (!s.card || s.card.ok) pbs.push("carte : elle doit être réussie, pas encore confirmée");
    await tap("next"); s = await until(s => s.ph === "end", "la fin"); await wt(2800); await look("deb-fin"); s = await st(); if (s.crew !== 12) pbs.push("fin : " + s.crew + " riders au lieu de 12");
    /* ---------- 2. « continuer » : on reprend à l'angle droit ---------- */
    await tap("again"); await until(s => s.ph === "title", "le retour au titre"); await wt(300); await look("titre-continuer"); if (!await has("start0")) pbs.push("titre : pas de bouton DEPUIS LE DÉBUT"); if ((await st()).canConf) pbs.push("titre : la carte se confirme le jour même");
    await tap("start"); s = await plate("dessin"); if (s.run !== "coin" || !s.known.includes("compteur") || s.k !== 0) pbs.push("CONTINUER ne reprend pas à l'angle droit"); await look("continuer-dessin");
    /* ---------- 3. celui qui a compris ---------- */
    await p.goto(URL0); await p.waitForTimeout(400); await tap("start0"); s = await plate("geste"); if (s.known.length || s.crew) pbs.push("DEPUIS LE DÉBUT ne repart pas de zéro");
    await turnTo(200); await turnTo(380); s = await st(); if (Math.abs(s.turn) >= 360) pbs.push("geste : après un tour complet le virage ne revient pas à 0 (" + s.turn + ")"); await pass(60, "bon-geste");
    await plate("choix"); await pass(-110, "bon-choix"); await figures(-90, "bon");
    await plate("bulle"); await pass(40, "bon-bulle"); await plate("brouillard1"); await pass(-70, "bon-brouillard1"); await plate("brouillard2"); await pass(130, "bon-brouillard2");
    await angleDroit("bon");
    for (const id of ["aide1", "aide2"]) { s = await hello(id, /./, "bon"); await pass(s.exit, "bon-" + id, true); }
    s = await plate("aide3"); await pass(s.exit, "bon-aide3", true);
    for (let i = 1; i <= 3; i++) { s = i === 1 ? await hello("sans1", /SANS AIDE/, "bon") : await plate("sans" + i); await pass(s.exit, "bon-sans" + i, true); }
    s = await until(s => s.ph !== "play", "la 2e fin"); if (s.ph !== "end") pbs.push("2e partie : la carte est rejouée alors qu'elle est déjà réussie"); await wt(2800); await look("bon-fin");
    /* ---------- le journal de l'adulte ---------- */
    if (await has("journal")) pbs.push("le bouton du journal est là sans ?journal");
    /* ---------- 3. le bouton sous le doigt (l'adulte, 16 décembre : « quand j'appuyais sur rouler, ça faisait tourner le curseur vers cet endroit ») ---------- */
    await p.goto(URL0); await p.waitForTimeout(400); await tap("start0"); s = await plate("geste");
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
    await p.goto(URL0 + (vite ? "&" : "?") + "journal"); await p.waitForTimeout(500); await look("journal-titre"); await tap("start0");
    await plate("geste"); await fall(120, /PAS DE RAIL/, "journal-chute"); await pass(60, "journal-geste"); await plate("choix"); await tap("journal"); await p.waitForTimeout(200);
    const jt = await p.evaluate(() => { const t = document.querySelector("#journal textarea"); return t ? t.value : ""; });
    if (!/DÉPART/.test(jt) || !/chute · n : 1 · nom : geste · attendu : 60 · reponse : 120 .*par : doigt/.test(jt) || !/passé · n : 1/.test(jt) || !/nouveau à l'écran · quoi : trace/.test(jt)) pbs.push("journal : le texte ne dit pas ce qui a été joué (" + jt.slice(0, 500) + ")");
    await p.screenshot({ path: `${out}/zy-journal.png` }); await p.click('#journal button[data-k="f"]'); if (await p.$("#journal")) pbs.push("journal : Fermer ne ferme pas");
    /* ---------- 5. un autre jour : la carte se confirme (ou pas encore) ---------- */
    await p.goto(URL0 + (vite ? "&" : "?") + "demain"); await p.waitForTimeout(400); s = await st(); if (!s.canConf) pbs.push("demain : la carte ne peut pas être confirmée"); await look("demain-titre");
    await tap("start"); s = await hello("conf1", /CONFIRME TA CARTE : 2 FIGURES SANS AIDE/, "demain"); if (s.run !== "conf" || s.n !== 2 || s.skel) pbs.push("demain : il faut 2 figures sans aide");
    await pass(s.exit, "demain-conf1", true); s = await plate("conf2"); await fall(Math.sign(s.exit) * s.fig.g, /C'EST L'AUTRE PART/, "demain-conf2-recopie"); await pass(s.exit, "demain-conf2", true);
    s = await until(s => s.ph !== "play", "la fin de la confirmation ratée"); if (s.ph !== "end" || s.card.ok) pbs.push("demain : la carte est confirmée malgré une chute"); await wt(2800); await look("demain-pas-encore");
    await tap("again"); await until(s => s.ph === "title", "le retour au titre"); await wt(200); await tap("start"); s = await hello("conf1", /CONFIRME/, "demain2"); await pass(s.exit, "demain2-conf1", true); s = await plate("conf2"); await pass(s.exit, "demain2-conf2", true);
    s = await until(s => s.ph !== "play", "la carte confirmée"); if (s.ph !== "card" || !s.card.ok) pbs.push("demain : 2 réussites du premier coup ne confirment pas la carte"); await wt(2400); await look("demain-carte-confirmee");
    await tap("next"); await until(s => s.ph === "end", "la fin après la carte confirmée"); await wt(2800); await look("demain-fin");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "DÉBUT : À REVOIR\n- " + pbs.join("\n- ") : "DÉBUT : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
