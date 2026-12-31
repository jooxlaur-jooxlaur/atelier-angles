/* Le robot de la PREUVE (« COMMENT TU LE SAIS ? », 0.9, 19 décembre 2026, nuit) : il joue en débutant l'histoire de la preuve
   (après la carte CROIX), puis le grand plan AVEC PREUVE. Il part d'une sauvegarde où la carte CROIX est réussie.
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - avant une preuve, le jeu ne dit pas d'où vient le nombre ; les 3 boutons remplacent le pavé ; toucher le plan ne choisit rien ;
   - chaque choix refusé dit son pourquoi (à l'œil, un nombre qui manque, la mauvaise règle) et s'éteint ; le raté n'allume ni n'éteint rien ;
   - les 2 chemins justes sont acceptés quand les 2 sont connus (« ÇA MARCHE AUSSI ») ; le mot « preuve » ne vient qu'après la 1re ;
   - le DONC est écrit avec les nombres du joueur, en 3 lignes comme dans un cahier (0.15 : ON SAIT … / le couple / DONC …) ; au clavier : 1, 2, 3 ;
   - une preuve du premier coup = une case ; 3 cases = le pouvoir (pas une carte) ; moins de 3 : les cases sont gardées ;
   - le grand plan : la case à cocher PREUVE PARTOUT (0.14 : décochée d'office = « de temps en temps », voir tests/reflexe.js), une lumière de plus par preuve du premier coup ;
   - hors de l'histoire, la preuve se montre du doigt (prouveD) ;
   - ?preuve fait entrer l'adulte directement.
   NODE_PATH=… node pour-tous/tests/preuve.js <dossier> [414|320|896couche|360|1280|568couche] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-preuve", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : "");
  const ps = async () => (await st()).plan, up = async (f, why) => { const s = await until(q => q.plan && f(q.plan), why); await p.waitForTimeout(70); return s.plan; };   // (70 ms : le temps qu'une image soit dessinée, les boutons sont ceux de l'écran)
  const jour = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  const sauve = async (plus = {}, ok = false) => { const t = jour(), c = { day: ok ? "2000-1-1" : t, ok }; await p.evaluate(v => localStorage.setItem("angles-180-debut", JSON.stringify(v)), { cmd: true, card: c, card2: c, card3: c, cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c, b: 4 }, ...plus }); };
  const ph = async nm => { const r = await until(q => q.ph === nm, "arriver à l'écran « " + nm + " »"); await p.waitForTimeout(90); return r; };
  const ouvrir = async () => { await tap("city"); await until(s => s.ph === "city", "la ville"); await p.waitForTimeout(90); };
  const lire = async (re, nm, garde) => { const s = await up(q => q.wait && re.test(q.wait), "la phrase " + nm + " (" + re + ")"); await wt(500); await look(nm); if (garde) await reste("planWait", 8, nm); await tap("p:go"); return s; };
  const glisse = async (dx, dy) => { const s = await ps(), cx = s.view[0] + s.view[2] / 2, cy = s.view[1] + s.view[3] / 2; await p.mouse.move(cx, cy); await p.mouse.down(); for (let i = 1; i <= 6; i++) await p.mouse.move(cx + dx * i / 6, cy + dy * i / 6); await p.mouse.up(); await p.waitForTimeout(60); };
  const voir = async (n, k) => {   // se promener (au doigt) jusqu'à voir cet angle en entier
    for (let i = 0; i < 12; i++) {
      const s = await ps(), q = s.nodes[n].sec[k], v = s.view, inn = (x, y) => x > v[0] + 34 && x < v[0] + v[2] - 34 && y > v[1] + 24 && y < v[1] + v[3] - 24 && !(s.pan && x < v[0] + 70 && y > v[1] + v[3] - 116);   // (pas sous les 2 boutons du zoom)
      if (inn(q.x, q.y) && inn(q.lx, q.ly)) return true;
      const mx = (q.x + q.lx) / 2, my = (q.y + q.ly) / 2, c = (a, m) => Math.max(-m, Math.min(m, a)), dx = c(v[0] + v[2] / 2 - mx, v[2] / 2 - 24), dy = c(v[1] + v[3] / 2 - my, v[3] / 2 - 24); if (Math.hypot(dx, dy) < 12) return true;
      await glisse(dx, dy);
    }
    { const s = await ps(), q = s.nodes[n].sec[k]; pbs.push("se promener : l'angle " + n + "/" + k + " n'arrive jamais à l'écran (" + JSON.stringify({ q: [q.x, q.y, q.lx, q.ly].map(Math.round), view: s.view.map(Math.round), z: s.z, zt: s.zt, pan: s.pan, id: s.id, wait: s.wait, msg: s.msg, pv: s.pv && { step: s.pv.step, rw: s.pv.rw }, nodes: s.nodes.map(N => [Math.round(N.x), Math.round(N.y)]) }) + ")"); } return false;   /* (l'état complet : ce raté est rare, il faut pouvoir le comprendre du premier coup) */
  };
  const touche = async (n, k) => { await T.calme(ps); await voir(n, k); const s = await ps(), q = s.nodes[n].sec[k]; await p.mouse.click(q.x, q.y); await p.waitForTimeout(50); return T.rails(ps); };   /* 0.26 : si la preuve passe d'un croisement à l'autre, le robot dit aussi les rails parallèles */
  const ecris = async v => { for (const d of String(v)) await tap("p:d" + d); await p.waitForTimeout(30); const s = await ps(); if (s.typed !== String(v)) pbs.push("écrire : « " + s.typed + " » au lieu de « " + v + " »"); };
  const choisi = async (n, k, nm) => { let s = await ps(); if (!s.sel || s.sel[0] !== n || s.sel[1] !== k) s = await touche(n, k); if (!s.sel || s.sel[0] !== n || s.sel[1] !== k) pbs.push(nm + " : l'angle touché n'est pas choisi"); return s; };
  const rate = async (n, k, v, re, nm) => { const s0 = await choisi(n, k, nm); await ecris(v); await tap("p:go"); await p.waitForTimeout(60); const s = await ps(); await look(nm + "-pourquoi"); if (s.nodes[n].sec[k].lit) pbs.push(nm + " : une réponse fausse allume l'angle"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " »)"); if (s.nodes[n].sec[k].miss !== s0.nodes[n].sec[k].miss + 1) pbs.push(nm + " : le raté n'est pas compté"); return s; };
  const allume = async (n, k, nm, photo) => { const s0 = await choisi(n, k, nm), q = s0.nodes[n].sec[k]; if (!q.given) await ecris(q.val); if (photo) await look(nm + "-ecrit"); await tap("p:go"); await p.waitForTimeout(60); const s = await st(); if (s.plan && s.plan.mode === "play" && s.plan.nodes[n] && !s.plan.nodes[n].sec[k].lit && s.plan.id === s0.id) pbs.push(nm + " : la bonne réponse n'allume pas l'angle"); return s.plan; };
  const tout = async (nm, o = {}) => {   // allumer tout ce qui reste (ou seulement les cibles), croisement par croisement ; o.rate : un raté au 1er croisement
    let s = await ps(), raté = false; const id = s.id;
    for (let n = 0; n < s.nodes.length; n++) for (let k = 0; k < s.nodes[n].m; k++) {
      s = await ps(); if (!s || s.mode !== "play" || s.id !== id || s.wait) return; const q = s.nodes[n].sec[k]; if (q.g || q.sq || q.lit || (s.cib && !q.tg)) continue;
      if (s.eq && !q.miss && !o.aide) pbs.push(nm + " : un calcul à trous est affiché sans qu'il se soit trompé (« " + s.eq + " »)");
      if (o.rate && n === 0 && !raté) { raté = true; await choisi(n, k, nm); await ecris(q.val === 17 ? 18 : 17); await tap("p:go"); await p.waitForTimeout(60); const r = await ps(); if (!r.msg) pbs.push(nm + " : un raté sans pourquoi"); await look(nm + "-rate"); }
      await allume(n, k, nm + "-" + n + "-" + k, o.photo && n === 0 && k < 3);
    }
  };
  const txt = re => p.evaluate(r => api.txt().some(t => new RegExp(r).test(t.s)), re.source);
  const pv = async (why) => (await up(q => q.pv && q.pv.step < 3 && !q.wait, why || "la question de la preuve")).pv;
  const R180 = /^ENSEMBLE : 180°$/, REG = /^ILS SONT ÉGAUX$/, R90 = /^ENSEMBLE : 90°$/, ou = (s, re) => s.pv.labs.findIndex(l => re.test(l));   // (les 3 règles changent de place : le robot les cherche par leur texte)
  const regle = async re => { const s = await ps(), i = ou(s, re); await tap("p:o" + i); return i; };
  const refuse = async (i, re, nm) => {   // un choix refusé : son pourquoi, le bouton s'éteint, rien d'autre ne change
    const a = await ps(); if (i instanceof RegExp) i = ou(a, i); await tap("p:o" + i); await p.waitForTimeout(70); const s = await ps(); await look(nm);
    if (!s.pv || s.pv.step !== a.pv.step) pbs.push(nm + " : un choix refusé ne doit pas faire avancer la preuve"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " »)");
    if (s.pv && s.pv.miss !== a.pv.miss + 1) pbs.push(nm + " : le choix refusé n'est pas compté"); if (await has("p:o" + i)) pbs.push(nm + " : le bouton refusé reste un bouton"); return s;
  };
  const prouveD = async (nm, o = {}) => {   // 0.14 : hors de l'histoire, la preuve se montre du doigt (on touche l'angle qui a dit le nombre, puis la règle)
    let s = await ps(); for (const id of ["p:o0", "p:d1"]) if (await has(id)) pbs.push(nm + " : au 1er pas (du doigt), le bouton " + id + " ne doit pas être là"); if (o.photo) await look(nm + "-question");
    if (o.rate) { await touche(s.pv.n, s.pv.k); const r = await ps(); await look(nm + "-lui"); if (!/C'EST LUI QU'ON PROUVE/.test(r.msg || "")) pbs.push(nm + " : toucher l'angle à prouver doit dire pourquoi ça ne va pas (« " + r.msg + " »)"); }
    s = await ps(); const a = s.pv.src[0]; if (!a) { pbs.push(nm + " : aucun angle ne peut dire ce nombre"); return s; } await touche(a[0], a[1]); s = await ps(); if (!s.pv || s.pv.step !== 2) { pbs.push(nm + " : le bon angle touché ne mène pas à la règle"); return s; } if (o.photo) await look(nm + "-regle");
    await tap("p:o" + s.pv.keys.indexOf(s.pv.path)); await p.waitForTimeout(70); s = await ps(); if (s.pv && s.pv.step === 2) pbs.push(nm + " : la bonne règle ne finit pas la preuve");
    if (s.wait && /DONC/.test(s.wait)) { if (o.photo) await look(nm + "-donc"); await wt(450); await tap("p:go"); await p.waitForTimeout(110); s = await ps(); while (s.wait && /ON ÉCRIT :|S'APPELLE LE SOMMET|^ALTERNES :|^INTERNES :|^UN DEMI-TOUR AUTOUR|REMPLISSENT UN DEMI-TOUR|^L'ANGLE GLISSE|^LE Z SE VOIT DANS/.test(s.wait)) { await look(nm + "-vrai-nom"); await wt(450); await tap("p:go"); await p.waitForTimeout(110); s = await ps(); } } else if (!/PROUVÉ\./.test(s.msg || "")) pbs.push(nm + " : la preuve finie ne dit rien (« " + s.msg + " » / « " + s.wait + " »)");
    return s;
  };
  const prouve = async (nm, o = {}) => {   // une preuve (o.rate : un choix refusé d'abord) ; rend l'état après le dernier choix
    let v = await pv(nm + " : la preuve"); if (v.point) return prouveD(nm, o); if (await has("p:d1")) pbs.push(nm + " : le pavé de chiffres est encore là pendant la preuve"); for (const i of [0, 1, 2]) if (!(await has("p:o" + i))) pbs.push(nm + " : il manque un des 3 choix");
    if (o.photo) await look(nm + "-question");
    if (o.rate) await refuse(2, /L'ŒIL/, nm + "-oeil");
    await tap("p:o" + (v.line ? 0 : 1)); await p.waitForTimeout(70); let s = await ps(); if (!s.pv || s.pv.step !== 2) { pbs.push(nm + " : le bon choix ne mène pas à la règle"); return s; } if (o.photo) await look(nm + "-regle");
    if (ou(s, s.pv.path === "line" ? R180 : REG) === (v.line ? 0 : 1)) pbs.push(nm + " : la bonne règle est sous le doigt qui vient de choisir"); await regle(s.pv.path === "line" ? R180 : REG); await p.waitForTimeout(70); s = await ps(); if (s.pv && s.pv.step === 2) pbs.push(nm + " : la bonne règle ne finit pas la preuve");
    if (s.wait && /DONC/.test(s.wait)) { if (o.photo) await look(nm + "-donc"); await wt(450); await tap("p:go"); await p.waitForTimeout(110); s = await ps(); } else if (!/PROUVÉ\./.test(s.msg || "")) pbs.push(nm + " : la preuve finie ne dit rien (« " + s.msg + " » / « " + s.wait + " »)");
    return s;
  };
  const toutP = async (nm, o = {}) => {   // allumer tout ce qui reste, en prouvant quand le jeu le demande ; o.rate(n) : rater la preuve de ce croisement ; rend le nombre de preuves
    let s = await ps(), np = 0; const id = s.id;
    for (let n = 0; n < s.nodes.length; n++) for (let k = 0; k < s.nodes[n].m; k++) {
      s = await ps(); if (!s || s.mode !== "play" || s.id !== id || s.wait) return np; const q = s.nodes[n].sec[k]; if (q.g || q.sq || q.lit || (s.cib && !q.tg)) continue;
      s = await allume(n, k, nm + "-" + n + "-" + k); if (s && s.pv) { np++; await voir(n, k); await prouve(nm + "-" + n, { rate: o.rate && o.rate(n), photo: o.photo && np <= 2 }); } else if (o.sans && s && s.pv) pbs.push(nm + " : une preuve est demandée alors que le réglage est enlevé");
    }
    return np;
  };
  const PL = { vu: true, hello: true, c: 3, card: { day: jour(), ok: false }, b: 5 };
  try {
    await p.goto(URL0); await sauve({ pl: PL }); await p.reload(); await p.waitForTimeout(400); await ouvrir(); let s = await st(); await look("ville-suite-preuve");
    if (!(await txt(/COMMENT TU LE/))) pbs.push("ville : « LA SUITE : COMMENT TU LE SAIS ? » n'est pas annoncé"); if (!(await txt(/^CONTINUER$/))) pbs.push("ville : le gros bouton devrait dire CONTINUER");
    await tap("start"); await ph("plan");
    /* ---------- pv1 : un croisement connu ; la 1re preuve (un seul chemin), puis la 2e (2 chemins) ---------- */
    await lire(/UN CROISEMENT QUE TU CONNAIS/, "pv1-bonjour", true); s = await up(q => q.id === "pv1" && !q.lock && q.sel, "le 1er croisement"); if (s.run !== "preuve") pbs.push("pv1 : la partie devrait être « preuve »");
    if (s.eq) pbs.push("pv1 : un calcul à trous est affiché sans raté"); if (await has("p:o0")) pbs.push("pv1 : les choix de la preuve sont là avant l'angle allumé");
    await allume(0, 1, "pv1-voisin"); await lire(/UN RIDER NE TE CROIT PAS/, "pv1-rider", true); let v = await pv(); s = await ps(); await look("pv1-question");
    if (s.msg) pbs.push("pv1 : avant la preuve, le jeu ne doit pas dire d'où vient le nombre (« " + s.msg + " »)"); if (!/TON 130° : COMMENT TU LE SAIS \?/.test(s.cap || "")) pbs.push("pv1 : la question attendue n'est pas posée (« " + s.cap + " »)");
    if (!v.line || v.face) pbs.push("pv1 : pour le voisin du 50°, seul le chemin de la ligne droite est connu"); if (await has("p:d1")) pbs.push("pv1 : le pavé est encore là pendant la preuve"); if (await txt(/PREUVE/)) pbs.push("pv1 : le mot « preuve » est écrit avant la 1re preuve");
    await touche(0, 3); s = await ps(); if (s.sel) pbs.push("pv1 : toucher le plan pendant la preuve choisit un angle"); await p.keyboard.press("7"); s = await ps(); if (s.typed) pbs.push("pv1 : un chiffre s'écrit pendant la preuve");
    await refuse(2, /L'ŒIL PEUT SE TROMPER/, "pv1-a-l-oeil"); await refuse(1, /L'ANGLE EN FACE N'A PAS ENCORE SON NOMBRE/, "pv1-en-face-inconnu");
    await tap("p:o0"); await p.waitForTimeout(70); s = await ps(); await look("pv1-regle"); if (!s.pv || s.pv.step !== 2 || s.pv.path !== "line") pbs.push("pv1 : « SON VOISIN » devrait mener à la règle"); if (!/SON VOISIN ET LUI : UNE LIGNE DROITE\. LA RÈGLE \?/.test(s.cap || "")) pbs.push("pv1 : la 2e question ne rappelle pas le choix (« " + s.cap + " »)");
    for (const i of [0, 1, 2]) if (!(await has("p:o" + i))) pbs.push("pv1 : à la règle, les 3 choix doivent être de nouveau là");
    await refuse(REG, /ÉGAUX : C'EST POUR LES ANGLES EN FACE/, "pv1-egaux"); await refuse(R90, /IL FAUT UN PETIT CARRÉ/, "pv1-90");
    await regle(R180); await lire(/^ON SAIT : 50°\. ¶ LIGNE DROITE : 180° ENSEMBLE\. ¶ DONC 180° − 50° = 130°\.$/, "pv1-donc", true); await lire(/ÇA, C'EST UNE PREUVE/, "pv1-le-mot", true);
    s = await up(q => q.sel && q.sel[1] === 2 && !q.pv, "l'angle d'en face choisi tout seul"); if (await has("p:o0")) pbs.push("pv1 : les choix restent après la preuve"); if (!(await has("p:d1"))) pbs.push("pv1 : le pavé ne revient pas après la preuve");
    await allume(0, 2, "pv1-face"); v = await pv(); await look("pv1-2-chemins"); if (!v.line || !v.face) pbs.push("pv1 : pour l'angle d'en face, les 2 chemins sont connus"); s = await ps(); if (s.wait) pbs.push("pv1 : le rider ne se présente qu'une fois");
    await p.keyboard.press("2"); await p.waitForTimeout(70); s = await ps(); await look("pv1-face-regle"); if (!s.pv || s.pv.path !== "face") pbs.push("clavier : la touche 2 ne choisit pas « L'ANGLE EN FACE »"); if (!/LUI ET L'ANGLE EN FACE\. LA RÈGLE \?/.test(s.cap || "")) pbs.push("pv1 : la 2e question (en face) n'est pas posée (« " + s.cap + " »)");
    await p.keyboard.press(String(ou(s, R180) + 1)); await p.waitForTimeout(70); s = await ps(); if (!/180° ENSEMBLE : C'EST POUR LA LIGNE DROITE/.test(s.msg || "")) pbs.push("pv1 : « ensemble 180° » pour 2 angles en face doit dire son pourquoi (« " + s.msg + " »)"); await look("pv1-180-refuse");
    await p.keyboard.press(String(ou(s, REG) + 1)); await lire(/^ON SAIT : 50°\. ¶ EN FACE : ÉGAUX\. ¶ DONC 50° AUSSI\.$/, "pv1-donc-face"); await lire(/ÇA MARCHE AUSSI PAR LA LIGNE DROITE/, "pv1-aussi", true);
    await up(q => q.sel && q.sel[1] === 3 && !q.wait && !q.pv, "le dernier angle choisi tout seul"); s = await allume(0, 3, "pv1-dernier"); if (s.pv) pbs.push("pv1 : le dernier angle ne demande pas de preuve"); await lire(/CROISEMENT ALLUMÉ/, "pv1-fin");
    /* ---------- pv2 : le plan tordu ; seul l'angle d'en face a son nombre ---------- */
    await lire(/CE PLAN EST TORDU/, "pv2-bonjour"); s = await up(q => q.id === "pv2" && !q.lock && q.sel, "le plan tordu"); if (!(await st()).pl.pvu) pbs.push("pv2 : la 1re preuve devrait être notée faite");
    await allume(0, 2, "pv2-face"); v = await pv(); await look("pv2-question"); if (v.line || !v.face) pbs.push("pv2 : seul le chemin « en face » est connu"); s = await ps(); if (s.wait) pbs.push("pv2 : le rider ne se présente qu'une fois");
    await refuse(2, /CE PLAN EST TORDU : L'ŒIL NE PROUVE RIEN/, "pv2-a-l-oeil"); await refuse(0, /SES VOISINS N'ONT PAS ENCORE LEUR NOMBRE/, "pv2-voisins-inconnus"); if (!(await has("p:o1"))) pbs.push("pv2 : le bon choix doit rester");
    await tap("p:o1"); await p.waitForTimeout(70); await regle(REG); await lire(/^ON SAIT : 65°\. ¶ EN FACE : ÉGAUX\. ¶ DONC 65° AUSSI\.$/, "pv2-donc"); s = await ps(); if (s.wait && /AUSSI PAR/.test(s.wait)) pbs.push("pv2 : « ça marche aussi » alors qu'un seul chemin était connu");
    if ((await toutP("pv2")) !== 0) pbs.push("pv2 : une seule preuve à ce croisement"); await lire(/CROISEMENT ALLUMÉ/, "pv2-fin");
    /* ---------- pv3 : 3 rails ---------- */
    await lire(/3 RAILS SE CROISENT AU MÊME ENDROIT/, "pv3-bonjour"); s = await up(q => q.id === "pv3" && !q.lock && q.sel, "les 3 rails");
    await allume(0, 2, "pv3-3e"); v = await pv(); await look("pv3-question"); if (!/^SES VOISINS : UNE LIGNE DROITE$/.test(v.labs[0])) pbs.push("pv3 : à 3 rails, le 1er choix parle de ses voisins (« " + v.labs[0] + " »)");
    await refuse(1, /L'ANGLE EN FACE N'A PAS ENCORE SON NOMBRE/, "pv3-en-face-inconnu"); await tap("p:o0"); await p.waitForTimeout(70); s = await ps(); await look("pv3-regle"); if (!/SES VOISINS ET LUI : UNE LIGNE DROITE/.test(s.cap || "")) pbs.push("pv3 : la 2e question ne rappelle pas le choix (« " + s.cap + " »)");
    await regle(R180); await lire(/^ON SAIT : 40° ET 60°\. ¶ LIGNE DROITE : 180° ENSEMBLE\. ¶ DONC 180° − 40° − 60° = 80°\.$/, "pv3-donc"); await toutP("pv3"); await lire(/CROISEMENT ALLUMÉ/, "pv3-fin");
    /* ---------- les plans au hasard : une preuve par croisement ; une preuve ratée au 1er croisement ---------- */
    await lire(/À CHAQUE CROISEMENT : UNE PREUVE/, "pvm-bonjour"); await lire(/3 PREUVES DU PREMIER COUP : UN POUVOIR/, "pvm-bonjour-2", true); s = await up(q => q.id === "pvm1" && !q.lock, "le 1er plan au hasard"); await wt(300); await look("pvm1");
    let np = await toutP("pvm1", { rate: n => n === 0, photo: true }); if (np !== s.nodes.length) pbs.push("pvm1 : une preuve par croisement attendue (" + np + " pour " + s.nodes.length + ")"); s = await lire(/TOUT LE PLAN EST ALLUMÉ/, "pvm1-fin"); if (s.pc !== 2) pbs.push("pvm1 : 2 cases attendues (une preuve ratée sur 3), " + s.pc + " trouvées");
    s = await up(q => q.id === "pvm2" && !q.lock, "le 2e plan au hasard"); await wt(300); await look("pvm2"); np = await toutP("pvm2", { photo: true }); if (np !== 1) pbs.push("pvm2 : la 3e case devrait finir la partie tout de suite (" + np + " preuves faites)");
    s = await up(q => q.mode === "end", "la fin de la preuve"); await wt(1600); await look("pouvoir-gagne"); if (!s.show || !s.pouvoir || s.pvOn) pbs.push("fin : le pouvoir doit être gagné, et la preuve réglée sur « de temps en temps » (pas « partout »)"); if (!(await txt(/POUVOIR GAGNÉ/)) || !(await txt(/GRAND PLAN/))) pbs.push("fin : l'écran ne dit pas le pouvoir ni où il sert");
    s = await st(); if (s.pl.card.ok || s.pl.c !== 3) pbs.push("fin : la carte CROIX ne doit pas changer");
    await tap("again"); await ph("city"); await wt(200); await look("ville-apres-pouvoir"); if (await txt(/COMMENT TU LE SAIS/)) pbs.push("ville : la preuve est encore annoncée après le pouvoir");
    await tap("carnet"); await ph("carnet"); await wt(200); await look("mes-cartes-pouvoir"); if (!(await txt(/TON POUVOIR/))) pbs.push("mes cartes : le pouvoir n'est pas écrit"); await tap("back"); await ph("city");
    /* ---------- le grand plan AVEC PREUVE ---------- */
    await tap("piste"); await ph("piste"); await tap("gplan"); await up(q => q.mode === "menu", "le choix du grand plan"); await p.waitForTimeout(90); if (!(await has("p:pvt"))) pbs.push("grand plan : pas de case PREUVE PARTOUT"); await tap("p:pvt"); await p.waitForTimeout(80); if (!(await st()).pl.pvOn) pbs.push("grand plan : la case PREUVE PARTOUT ne se coche pas"); await look("grand-plan-avec-preuve"); const lum0 = (await st()).lum;
    await tap("p:t1"); s = await up(q => q.mode === "play" && q.id === "libre1" && !q.lock, "le petit plan"); await wt(300); np = await toutP("libre-preuve", { photo: true }); if (np !== s.nodes.length) pbs.push("libre : une preuve par croisement attendue (" + np + " pour " + s.nodes.length + ")");
    await lire(/TOUT LE PLAN EST ALLUMÉ/, "libre-preuve-fin"); s = await up(q => q.mode === "end", "la fin du petit plan"); await wt(1400); await look("libre-preuve-ecran"); if (s.gain !== 6 || s.gainP !== 3 || (await st()).lum !== lum0 + 6) pbs.push("libre : 6 lumières attendues (3 croisements et 3 preuves du premier coup), " + s.gain + " trouvées"); if (!(await txt(/3 PREUVES : \+ 3 LUMIÈRES/))) pbs.push("libre : la fin ne dit pas ce que les preuves ont rapporté");
    await tap("again"); await ph("city"); await tap("piste"); await ph("piste"); await tap("gplan"); await up(q => q.mode === "menu", "le choix"); await p.waitForTimeout(90); await tap("p:pvt"); await p.waitForTimeout(80); await look("grand-plan-sans-preuve"); if ((await st()).pl.pvOn) pbs.push("grand plan : la case AVEC PREUVE ne se décoche pas");
    await tap("p:t1"); s = await up(q => q.mode === "play" && q.id === "libre1" && !q.lock, "le petit plan sans preuve"); np = await toutP("libre-parfois"); console.log("grand plan, case décochée (de temps en temps) : " + np + " preuve(s) pour " + s.nodes.length + " croisements"); await lire(/TOUT LE PLAN EST ALLUMÉ/, "libre-sans-fin"); await up(q => q.mode === "end", "la fin"); await wt(1300); await tap("again"); await ph("city");
    await tap("piste"); await ph("piste"); await tap("gplan"); await up(q => q.mode === "menu", "le choix"); await p.waitForTimeout(90); await tap("p:pvt"); await p.waitForTimeout(60); await tap("p:jeu"); await p.waitForTimeout(80); await look("grand-plan-cibles-preuve");
    await tap("p:t2"); s = await up(q => q.mode === "play" && q.id === "libre2" && !q.lock, "les cibles avec preuve"); await wt(300); if (!s.cib) pbs.push("cibles : le jeu choisi n'est pas gardé"); np = await toutP("cibles-preuve", { photo: true }); await lire(/TOUT LE PLAN EST ALLUMÉ/, "cibles-preuve-fin");
    await up(q => q.mode === "end", "la fin des cibles"); await wt(1300); await look("cibles-preuve-ecran"); await tap("again"); await ph("city");
    /* ---------- rejouer la croix : la preuve y revient ---------- */
    await tap("m0"); await ph("rails"); await tap("q4"); s = await up(q => q.id === "encore1" && !q.lock, "rejouer la croix"); { s = await allume(0, s.nodes[0].sec.findIndex(q => !q.g && !q.sq), "rejouer"); if (!s.pv) pbs.push("rejouer la croix : avec le pouvoir, la preuve devrait revenir"); else await prouve("rejouer", { photo: true }); } await tap("p:quit"); await ph("city");
    /* ---------- moins de 3 preuves du premier coup : les cases sont gardées, la 1re preuve ne se rejoue pas ---------- */
    await sauve({ pl: { ...PL, pvu: true, pc: 0 } }); await p.reload(); await p.waitForTimeout(400); await ouvrir(); await tap("start"); await ph("plan"); await lire(/CE PLAN EST TORDU/, "retour-bonjour"); s = await up(q => q.id === "pv2" && !q.lock && q.sel, "le retour : pv2 d'abord"); await allume(0, 2, "retour-pv2"); await prouve("retour-pv2"); await toutP("retour-pv2"); await lire(/CROISEMENT ALLUMÉ/, "retour-pv2-fin");
    await lire(/3 RAILS SE CROISENT/, "retour-pv3"); await up(q => q.id === "pv3" && !q.lock && q.sel, "pv3"); await allume(0, 2, "retour-pv3"); await prouve("retour-pv3"); await toutP("retour-pv3"); await lire(/CROISEMENT ALLUMÉ/, "retour-pv3-fin");
    await lire(/À CHAQUE CROISEMENT/, "retour-pvm"); await lire(/3 PREUVES DU PREMIER COUP/, "retour-pvm-2"); await up(q => q.id === "pvm1" && !q.lock, "pvm1"); await toutP("retour-pvm1", { rate: n => n > 0 }); await lire(/TOUT LE PLAN EST ALLUMÉ/, "retour-pvm1-fin");
    await up(q => q.id === "pvm2" && !q.lock, "pvm2"); await toutP("retour-pvm2", { rate: () => true }); await lire(/TOUT LE PLAN EST ALLUMÉ/, "retour-pvm2-fin"); s = await up(q => q.mode === "end", "la fin sans pouvoir"); await wt(1600); await look("pas-encore-le-pouvoir");
    if (s.pouvoir || s.show) pbs.push("retour : 1 seule preuve du premier coup ne doit pas donner le pouvoir"); if (s.pc !== 1) pbs.push("retour : 1 case attendue, " + s.pc + " trouvées"); if (!(await txt(/PREUVE : 1 CASE( SUR 3)?$|PREUVE : 1 CASE SUR 3/))) pbs.push("retour : la fin ne dit pas la case gardée");
    await tap("again"); await ph("city"); await wt(200); if (!(await txt(/COMMENT TU LE/))) pbs.push("ville : sans le pouvoir, la suite reste la preuve");
    /* ---------- ?preuve : l'adulte entre sans les cartes d'avant ---------- */
    await p.evaluate(() => localStorage.removeItem("angles-180-debut")); await p.goto(URL0 + (vite ? "&" : "?") + "preuve"); await p.waitForTimeout(400); await tap("start"); await lire(/UN CROISEMENT QUE TU CONNAIS/, "direct-bonjour"); s = await st(); if (s.ph !== "plan" || s.card || s.card3 || s.plan.run !== "preuve") pbs.push("?preuve : on doit entrer à la preuve sans recevoir les cartes d'avant");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "PREUVE : À REVOIR\n- " + pbs.join("\n- ") : "PREUVE : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
