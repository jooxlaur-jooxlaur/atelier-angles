/* Le robot du GRAND PLAN (la croix) : il joue en débutant le 4e quartier des Rails, puis le grand plan de la piste libre (19 décembre 2026).
   Il part d'une sauvegarde où les 3 cartes des Rails et la carte REBOND sont réussies (la ville annonce alors « LA SUITE : LA CROIX »).
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - le pavé de chiffres n'est à l'écran qu'après le 1er angle touché ; un autre angle que celui qui clignote ne répond pas ;
   - chaque raté dit son pourquoi (recopier le voisin, croire à un petit carré, enlever par habitude en face) ; la réponse vient au 3e raté ;
   - la prédiction (« en face du 70° ? ») se fait SANS calcul affiché, et la règle n'est écrite qu'après ;
   - sans aide : aucun calcul à trous tant qu'on ne s'est pas trompé ; un croisement du premier coup = une case ; 3 cases = la carte CROIX ;
   - on se promène sur un plan plus grand que l'écran (glisser), et un toucher reste un toucher ;
   - le grand plan (piste libre) : 3 tailles, TOUT ALLUMER et LES CIBLES ; des plans au hasard dont aucun nombre ne touche un autre ;
   - la carte se confirme un autre jour ; ?plan fait entrer l'adulte directement.
   NODE_PATH=… node pour-tous/tests/plan.js <dossier> [414|320|896couche|360|1280|568couche] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-plan", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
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
    { const s = await ps(), q = s.nodes[n].sec[k]; pbs.push("se promener : l'angle " + n + "/" + k + " n'arrive jamais à l'écran (" + JSON.stringify({ q: [q.x, q.y, q.lx, q.ly].map(Math.round), view: s.view.map(Math.round), z: s.z, zt: s.zt, pan: s.pan, id: s.id, wait: s.wait, msg: s.msg, pv: s.pv && { step: s.pv.step, rw: s.pv.rw }, nodes: s.nodes.map(N => [Math.round(N.x), Math.round(N.y)]), lock: s.lock, sel: s.sel, jeu: await p.evaluate(() => ({ box: PLAN.box, cam: PLAN.cam, ct: PLAN.ct, drag: !!PLAN.drag, n0: [PLAN.nodes[0].x, PLAN.nodes[0].y], hits: api.hits().map(h => h.id + ":" + [h.x, h.y, h.w, h.h].map(Math.round).join(",")) })), essai: await (async () => { await glisse(0, 70); return p.evaluate(() => ({ cam: PLAN.cam, jl: JL.slice(-6) })); })() }) + ")"); } return false;   /* (l'état complet : ce raté est rare, il faut pouvoir le comprendre du premier coup) */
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
  try {
    await p.goto(URL0); await sauve(); await p.reload(); await p.waitForTimeout(400); await ouvrir(); let s = await st(); await look("ville-suite-croix");
    if (!/LA SUITE : LA CROIX/.test(s.cmsg || "") && !(await p.evaluate(() => api.txt().some(t => /LA SUITE : LA CROIX/.test(t.s))))) pbs.push("ville : « LA SUITE : LA CROIX » n'est pas annoncé");
    await tap("m0"); await ph("rails"); await look("rails-croix-ouverte"); if (!(await p.evaluate(() => api.txt().some(t => t.s === "LA CROIX")))) pbs.push("Rails : le 4e quartier n'a pas son nom");
    await tap("back"); await ph("city"); await tap("start"); await ph("plan");
    /* ---------- touche : un croisement, un nombre ; le geste nouveau, une règle déjà gagnée ---------- */
    await lire(/2 RAILS SE CROISENT/, "touche-bonjour", true); s = await up(q => q.id === "touche" && !q.lock, "le 1er croisement");
    if (await has("p:d1")) pbs.push("touche : le pavé de chiffres est là avant qu'un angle soit touché"); if (!s.ask || s.sel) pbs.push("touche : le 1er angle doit être touché par le joueur");
    await until(q => q.plan.hand, "la main qui montre l'angle"); await look("touche-main");
    await touche(0, 3); s = await ps(); await look("touche-pas-celui-la"); if (s.sel || !/PAS ENCORE CELUI-LÀ/.test(s.msg || "")) pbs.push("touche : un autre angle que celui qui clignote ne doit pas se choisir (« " + s.msg + " »)");
    s = await touche(0, 1); await look("touche-pave"); if (!(await has("p:d1"))) pbs.push("touche : pas de pavé après l'angle touché"); if (s.eq !== "50° + ? = 180°") pbs.push("touche : le calcul à trous attendu est 50° + ? = 180° (« " + s.eq + " »)");
    await tap("p:go"); s = await ps(); if (!/ÉCRIS SON NOMBRE/.test(s.msg || "")) pbs.push("touche : ALLUME sans nombre doit dire d'écrire"); if (s.nodes[0].sec[1].miss) pbs.push("touche : ALLUME sans nombre compte un raté");
    await rate(0, 1, 50, /RECOPIÉ LE NOMBRE DE SON VOISIN/, "touche-recopie"); await rate(0, 1, 40, /PAS DE PETIT CARRÉ ICI/, "touche-carre"); s = await rate(0, 1, 120, /PAS GRAVE\. 50° \+ 130° = 180°/, "touche-3e");
    if (s.typed !== "130") pbs.push("touche : au 3e raté, la réponse doit être écrite"); await tap("p:d7"); s = await ps(); if (s.typed !== "130") pbs.push("touche : la réponse donnée ne doit plus changer");
    await tap("p:go"); s = await up(q => q.nodes[0].sec[1].lit, "allumer le voisin"); if (!s.sel || s.sel[1] !== 2) pbs.push("touche : l'angle d'en face doit être choisi tout seul"); if (s.eq !== "130° + ? = 180°") pbs.push("touche : pour l'angle d'en face, l'aide passe par le voisin (« " + s.eq + " »)");
    await ecris(5); await tap("p:del"); await ecris(50); await look("touche-en-face"); await tap("p:go"); s = await up(q => q.nodes[0].sec[2].lit, "allumer l'angle d'en face");
    await allume(0, 3, "touche-dernier", true); await lire(/REGARDE BIEN SES 4 NOMBRES/, "touche-fin", true);
    /* ---------- predis : en face du 70° ? (sans calcul affiché) ; puis vérifier ; puis la règle ---------- */
    await lire(/UN AUTRE CROISEMENT/, "predis-bonjour"); s = await up(q => q.id === "predis" && !q.lock && q.sel, "le 2e croisement"); await wt(900); await look("predis");
    if (s.eq) pbs.push("predis : un calcul est affiché pendant la prédiction"); if (!/ÉCRIS CE QUE TU PENSES/.test(s.cap || "")) pbs.push("predis : la consigne n'est pas la prédiction (« " + s.cap + " »)"); if (s.vu) pbs.push("predis : la règle est déjà notée comme vue");
    s = await rate(1, 2, 110, /L'AUTRE CROISEMENT : EN FACE DU 50°/, "predis-enleve"); if (/GLISSE/.test(s.msg) !== !s.nodes[0].sec[2].vis && /GLISSE/.test(s.msg) !== !s.nodes[0].sec[0].vis) pbs.push("predis : « GLISSE » doit être dit seulement quand l'autre croisement n'est pas à l'écran (« " + s.msg + " »)");
    if (s.pan) { const a0 = s.nodes[0]; await voir(0, 2); await wt(300); await look("predis-promenade"); s = await ps(); if (Math.hypot(s.nodes[0].x - a0.x, s.nodes[0].y - a0.y) > 34 && !s.panned) pbs.push("predis : glisser ne promène pas la vue"); if (!s.sel) pbs.push("predis : se promener a fait perdre l'angle choisi"); }
    await voir(1, 2); await ecris(70); await tap("p:go"); s = await up(q => q.nodes[1].sec[2].lit, "la prédiction juste"); await look("predis-oui"); if (!/OUI : 70°\. VÉRIFIE/.test(s.msg || "")) pbs.push("predis : après la prédiction, on doit vérifier (« " + s.msg + " »)"); if (s.eq !== "70° + ? = 180°") pbs.push("predis : la vérification passe par la ligne droite (« " + s.eq + " »)");
    await allume(1, 1, "predis-voisin"); await allume(1, 3, "predis-voisin-2");
    /* 0.24 : le demi-tour, de la main, avant la règle en mots : le croisement tourne autour de son sommet, chaque angle se pose sur celui d'en face */
    s = await up(q => q.cq && q.cq.turn && !q.wait, "le demi-tour proposé"); await p.waitForTimeout(80); await look("predis-demi-tour"); if (!/^FAIS TOURNER CE CROISEMENT AVEC TON DOIGT : UN DEMI-TOUR\.$/.test(s.cap || "")) pbs.push("predis : le geste du demi-tour n'est pas dit (« " + s.cap + " »)"); if (await has("p:go")) pbs.push("predis : un bouton est là dès le début du demi-tour");
    { const c = [s.cq.x, s.cq.y], tour = async (a0, a1) => { await p.mouse.move(c[0] + 60 * Math.cos(a0), c[1] + 60 * Math.sin(a0)); await p.mouse.down(); for (let i = 1; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; await p.mouse.move(c[0] + 60 * Math.cos(a), c[1] + 60 * Math.sin(a)); } await p.mouse.up(); await p.waitForTimeout(70); };
      await tour(0, -Math.PI / 2); s = await ps(); await look("predis-demi-tour-en-route"); if (!s.cq || s.cq.done || Math.abs(s.cq.u - 0.5) > 0.07) pbs.push("predis : le croisement ne suit pas le doigt qui tourne (" + (s.cq ? s.cq.u : "plus de calque") + ")"); if (s.wait) pbs.push("predis : lâché en route, le demi-tour ne doit rien dire");
      await tour(-Math.PI / 2, -Math.PI * 1.02); s = await up(q => q.wait && /^UN DEMI-TOUR : CHAQUE ANGLE SE POSE PILE SUR CELUI D'EN FACE\.$/.test(q.wait), "le demi-tour fini"); await look("predis-demi-tour-pose"); if (!s.cq || !s.cq.done) pbs.push("predis : au bout du demi-tour, le croisement doit se poser");
      await tour(-Math.PI, -Math.PI / 2); s = await ps();   /* (il revient par où il est venu) */ if (!s.cq || s.cq.done || !s.wait) pbs.push("predis : posé, le demi-tour doit pouvoir se rejouer sans rien changer (" + JSON.stringify(s.cq) + ")"); await tour(-Math.PI / 2, -Math.PI * 1.02); s = await ps(); if (!s.cq || !s.cq.done) pbs.push("predis : rejoué jusqu'au bout, le demi-tour doit se reposer"); await wt(450); await tap("p:go"); await p.waitForTimeout(110); }
    await lire(/70° EN FACE DE 70°/, "predis-constat"); s = await ps(); if (s.vu) pbs.push("predis : la règle est notée vue avant d'être écrite");
    await lire(/LES ANGLES EN FACE SONT ÉGAUX/, "predis-regle", true);
    /* ---------- tordu : le tricheur (à l'œil) et celui qui enlève par habitude ---------- */
    await lire(/CE PLAN EST TORDU/, "tordu-bonjour"); s = await up(q => q.id === "tordu" && !q.lock && q.sel, "le plan tordu"); if (!s.vu) pbs.push("tordu : la règle devrait être vue"); await look("tordu");
    await rate(0, 2, 95, /REGARDE L'ANGLE EN FACE : 65°/, "tordu-a-l-oeil"); await rate(0, 2, 115, /EN FACE DU 65°, PAS À CÔTÉ/, "tordu-habitude"); await allume(0, 2, "tordu-face");
    s = await ps(); if (s.sel) pbs.push("tordu : après l'angle demandé, le joueur choisit lui-même"); if (!/ENCORE 2/.test(s.cap || "") && !/EN FACE/.test(s.msg || "")) pbs.push("tordu : il manque ce qui reste à allumer");
    await tout("tordu"); await lire(/CROISEMENT ALLUMÉ/, "tordu-fin");
    /* ---------- trois : 3 rails au même endroit ---------- */
    await lire(/3 RAILS SE CROISENT/, "trois-bonjour"); s = await up(q => q.id === "trois" && !q.lock && q.sel, "les 3 rails"); await look("trois"); if (s.eq !== "40° + 60° + ? = 180°") pbs.push("trois : le calcul à trous attendu est 40° + 60° + ? = 180° (« " + s.eq + " »)");
    await rate(0, 2, 120, /3 ANGLES SUR UNE LIGNE DROITE/, "trois-deux-seulement"); await allume(0, 2, "trois-3e"); await tout("trois", { aide: true, photo: true }); await lire(/CROISEMENT ALLUMÉ/, "trois-fin");
    /* ---------- le mélange : des plans au hasard, sans aide ; un raté au 1er croisement du 1er plan ---------- */
    await lire(/SANS AIDE : ALLUME TOUT LE PLAN/, "mix-bonjour"); await lire(/3 CROISEMENTS DU PREMIER COUP/, "mix-bonjour-2"); s = await up(q => q.id === "mix1" && !q.lock, "le 1er plan au hasard"); await wt(2600); await look("mix1");
    if (s.nodes.length !== 3) pbs.push("mix1 : 3 croisements attendus, " + s.nodes.length + " trouvés"); if (s.pan && !s.panned && !/GLISSE POUR TE PROMENER/.test(s.cap || "")) pbs.push("mix1 : le plan dépasse l'écran et rien ne dit qu'on peut glisser (« " + s.cap + " »)");
    if (s.pan && !s.panned) { s = await until(q => q.plan.hand, "la main qui montre le glissé").then(q => q.plan); await look("mix1-main-glisse"); }
    await tout("mix1", { rate: true, photo: true }); s = await lire(/TOUT LE PLAN EST ALLUMÉ/, "mix1-fin"); if (s.cases !== 2) pbs.push("mix1 : 2 cases attendues (un croisement raté sur 3), " + s.cases + " trouvées");
    s = await up(q => q.id === "mix2" && !q.lock, "le 2e plan au hasard"); await wt(400); await look("mix2"); if (!s.nodes.some(n => n.sec.some(q => q.sq))) console.log("(mix2 : pas de petit carré cette fois : le hasard n'en a pas trouvé)");
    await tout("mix2"); await lire(/TOUT LE PLAN EST ALLUMÉ/, "mix2-fin");
    s = await up(q => q.mode === "end", "la fin du quartier"); await wt(1600); await look("carte-croix"); if (!s.show || !s.card || s.card.ok) pbs.push("fin : la carte CROIX doit être réussie (pas encore confirmée)");
    if (!(await p.evaluate(() => api.txt().some(t => /OPPOSÉS/.test(t.s))))) pbs.push("fin : le vrai nom (angles opposés par le sommet) n'est pas donné");
    await tap("again"); s = await ph("city"); await wt(200); await look("ville-4-quartiers"); if (s.lit !== 4) pbs.push("ville : 4 quartiers des Rails attendus, " + s.lit + " trouvés");
    await tap("carnet"); await ph("carnet"); await wt(200); await look("mes-cartes-5"); await tap("back"); await ph("city");
    await tap("m0"); await ph("rails"); await look("rails-4-cartes"); await tap("back"); await ph("city");
    /* ---------- rejouer le quartier : 2 plans, la carte ne se regagne pas ---------- */
    await tap("m0"); await ph("rails"); await tap("q4"); s = await up(q => q.id === "encore1" && !q.lock, "rejouer la croix"); if (s.run !== "encore") pbs.push("rejouer : la partie devrait être « encore »"); await look("rejouer"); await tap("p:quit"); await ph("city");
    /* ---------- le grand plan (piste libre) ---------- */
    await tap("piste"); await ph("piste"); await wt(200); await look("piste-grand-plan"); if (!(await has("gplan"))) pbs.push("piste libre : pas de bouton LE GRAND PLAN");
    await tap("gplan"); s = await up(q => q.mode === "menu", "le choix du grand plan"); await look("grand-plan-choix"); const lum0 = (await st()).lum;
    await tap("p:t1"); s = await up(q => q.mode === "play" && q.id === "libre1" && !q.lock, "le petit plan"); await wt(300); await look("libre-petit"); if (s.cib) pbs.push("libre : le jeu par défaut est TOUT ALLUMER");
    { const q0 = s.nodes[0].sec.findIndex(q => !q.g && !q.sq); await voir(0, q0); await p.keyboard.press("Tab"); s = await ps(); if (!s.sel) pbs.push("clavier : Tab ne choisit pas d'angle"); else { const v = s.nodes[s.sel[0]].sec[s.sel[1]].val; await p.keyboard.type(String(v)); await p.keyboard.press("Enter"); await p.waitForTimeout(60); const r = await ps(); if (!r.nodes[s.sel[0]].sec[s.sel[1]].lit) pbs.push("clavier : les chiffres et Entrée n'allument pas l'angle"); } }
    await tout("libre-petit"); await lire(/TOUT LE PLAN EST ALLUMÉ/, "libre-petit-fin"); s = await up(q => q.mode === "end", "la fin du petit plan"); await wt(1400); await look("libre-fin"); if (s.gain !== 3 || (await st()).lum !== lum0 + 3) pbs.push("libre : 3 lumières attendues (3 croisements du premier coup), " + s.gain + " trouvées");
    await tap("p:encore"); s = await up(q => q.mode === "play" && !q.lock, "encore un plan"); await tap("p:quit"); await ph("city");
    await tap("piste"); await ph("piste"); await tap("gplan"); await up(q => q.mode === "menu", "le choix"); await p.waitForTimeout(90); await tap("p:jeu"); await p.waitForTimeout(80); await look("grand-plan-cibles");
    await tap("p:t2"); s = await up(q => q.mode === "play" && q.id === "libre2" && !q.lock, "le plan moyen"); await wt(300); await look("libre-moyen-cibles"); if (!s.cib) pbs.push("cibles : le jeu choisi n'est pas gardé"); if (s.left !== s.nodes.length) pbs.push("cibles : une cible par croisement attendue (" + s.left + " pour " + s.nodes.length + ")");
    await tout("cibles", { photo: true }); await lire(/TOUT LE PLAN EST ALLUMÉ/, "cibles-fin"); await up(q => q.mode === "end", "la fin des cibles"); await wt(1400); await look("cibles-fin-ecran"); await tap("again"); await ph("city");
    await tap("piste"); await ph("piste"); await tap("gplan"); await up(q => q.mode === "menu", "le choix"); await p.waitForTimeout(90); await tap("p:jeu"); await p.waitForTimeout(80); await tap("p:t3"); s = await up(q => q.mode === "play" && q.id === "libre3" && !q.lock, "le grand plan"); await wt(300); await look("libre-grand");
    if (!s.pan) pbs.push("grand : un plan de 5 rails devrait dépasser l'écran"); { const a = s.nodes[0]; await glisse(-90, -70); const r = await ps(); if (Math.hypot(r.nodes[0].x - a.x, r.nodes[0].y - a.y) < 20) pbs.push("grand : glisser ne déplace pas le plan"); if (r.sel) pbs.push("grand : glisser a choisi un angle"); await look("libre-grand-glisse"); }
    /* ---------- 0.13 : zoomer, dézoomer (boutons, molette, touches, pincer) ; toucher la vue d'ensemble y ramène ---------- */
    { let r = await ps(); const v = r.view, cx = v[0] + v[2] / 2, cy = v[1] + v[3] / 2, calme = (why) => up(q => Math.abs(q.z - q.zt) < 0.01, why);
      if (!(await has("p:zm")) || !(await has("p:zp"))) pbs.push("zoom : les 2 boutons manquent dans un plan qui dépasse l'écran"); if (r.z !== 1) pbs.push("zoom : un plan arrive à sa taille normale (" + r.z + ")");
      await tap("p:zm"); r = await calme("dézoomer d'un cran"); await wt(250); await look("zoom-moins-1"); if (!(r.z < 0.8)) pbs.push("zoom : le bouton − ne dézoome pas (" + r.z + ")");
      for (let i = 0; i < 6; i++) await tap("p:zm"); r = await calme("dézoomer à fond"); await wt(250); await look("zoom-a-fond"); if (r.z < 0.6 && !/VUE D'ENSEMBLE/.test(r.cap || "")) pbs.push("vue d'ensemble : la phrase qui dit quoi faire manque (« " + r.cap + " »)"); if (Math.abs(r.z - r.zmin) > 0.02) pbs.push("zoom : dézoomer à fond s'arrête au plus petit (" + r.z + " / " + r.zmin + ")");
      { const dehors = r.nodes.filter(q => q.x < v[0] || q.x > v[0] + v[2] || q.y < v[1] || q.y > v[1] + v[3]).length; if (r.zmin > 0.31 && dehors) pbs.push("zoom : à fond, tout le plan devrait se voir (" + dehors + " croisements dehors)"); }
      if (r.z < 0.6) { const dans = r.nodes.filter(q => q.x > v[0] + 30 && q.x < v[0] + v[2] - 30 && q.y > v[1] + 30 && q.y < v[1] + v[3] - 30 && !(q.x < v[0] + 80 && q.y > v[1] + v[3] - 120)), far = dans.reduce((a, q) => Math.hypot(q.x - cx, q.y - cy) > Math.hypot(a.x - cx, a.y - cy) ? q : a, dans[0]), i = r.nodes.indexOf(far);   // (un croisement qui se voit, pas sous les boutons)
        await p.mouse.click(far.x, far.y); r = await up(q => q.z > 0.99 && Math.abs(q.z - q.zt) < 0.01, "toucher la vue d'ensemble : la vue revient"); await wt(500); r = await ps(); await look("zoom-retour"); if (r.sel) pbs.push("vue d'ensemble : toucher ne doit pas choisir un angle"); if (r.nodes[i].x < v[0] || r.nodes[i].x > v[0] + v[2] || r.nodes[i].y < v[1] || r.nodes[i].y > v[1] + v[3]) pbs.push("vue d'ensemble : la vue ne revient pas à l'endroit touché"); }
      else { for (let i = 0; i < 6; i++) { r = await ps(); if (r.zt >= 1) break; await tap("p:zp"); } r = await calme("revenir à la taille normale"); if (r.zt !== 1) pbs.push("zoom : le bouton + doit s'arrêter pile à la taille normale (" + r.zt + ")"); }
      await p.mouse.move(cx, cy); await p.mouse.wheel(0, 300); await p.waitForTimeout(160); r = await ps(); if (!(r.z < 1)) pbs.push("zoom : la molette ne dézoome pas"); for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, -200); await p.waitForTimeout(60); } await p.waitForTimeout(160); r = await ps(); if (!(r.z > 1)) pbs.push("zoom : la molette ne zoome pas"); await wt(200); await look("zoom-plus");
      await p.keyboard.press("-"); await p.keyboard.press("-"); r = await calme("la touche -"); if (!(r.z < 1.2)) pbs.push("zoom : la touche - ne dézoome pas"); for (let i = 0; i < 6; i++) { r = await ps(); if (Math.abs(r.zt - 1) < 0.01) break; await p.keyboard.press(r.zt < 1 ? "+" : "-"); } r = await calme("revenir à 1 au clavier"); if (r.zt !== 1) pbs.push("zoom : au clavier, on doit pouvoir revenir pile à la taille normale (" + r.zt + ")");
      await p.evaluate(([x, y]) => { const c = document.querySelector("canvas"), ev = (t, id, px, py, prim) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: px, clientY: py, isPrimary: prim, bubbles: true, cancelable: true, pointerType: "touch" })); ev("pointerdown", 11, x - 70, y, true); ev("pointerdown", 12, x + 70, y, false); ev("pointermove", 12, x + 40, y, false); ev("pointermove", 11, x - 40, y, true); ev("pointerup", 11, x - 40, y, true); ev("pointerup", 12, x + 40, y, false); }, [cx, cy]);
      await p.waitForTimeout(120); r = await ps(); await look("zoom-pince"); if (!(r.z < 0.75)) pbs.push("zoom : pincer à 2 doigts ne dézoome pas (" + r.z + ")"); if (r.sel) pbs.push("zoom : pincer a choisi un angle");
      for (let i = 0; i < 6; i++) { r = await ps(); if (r.zt >= 1) break; await tap("p:zp"); } r = await calme("revenir après le pincement"); }
    /* ---------- 0.13 : un seul chiffre n'est jamais jugé ; le bouton touché s'éclaire ---------- */
    { let r = await ps(); const n = r.nodes.findIndex(q => q.sec.some(x => !x.g && !x.sq && !x.lit)), k = r.nodes[n].sec.findIndex(x => !x.g && !x.sq && !x.lit); r = await choisi(n, k, "un-chiffre"); const m0 = r.nodes[n].sec[k].miss;
      await ecris(6); if ((await p.evaluate(() => PRESSED.id)) !== "p:d6") pbs.push("toucher : la touche touchée n'est pas retenue (elle doit s'éclairer)"); await look("un-chiffre-ecrit"); await tap("p:go"); await p.waitForTimeout(60); r = await ps(); await look("un-chiffre-pas-juge");
      if (!/ÉCRIS TOUT LE NOMBRE/.test(r.msg || "")) pbs.push("un seul chiffre : la phrase attendue manque (« " + r.msg + " »)"); if (r.nodes[n].sec[k].miss !== m0) pbs.push("un seul chiffre : il ne doit pas compter comme un raté"); if (r.typed !== "6") pbs.push("un seul chiffre : le chiffre écrit doit rester, pour finir le nombre"); await tap("p:del"); }
    /* ---------- 0.13 : tout ce qui se voit est allumé, il en reste ailleurs : des flèches au bord, qu'on peut toucher ---------- */
    { let r = await ps(); if (r.fl.length) pbs.push("flèches : aucune tant qu'il reste un angle à allumer à l'écran (" + r.fl.length + ")");
      await p.evaluate(() => { const s = PLAN.st(), v = s.view; PLAN.nodes.forEach((nd, i) => { const q = s.nodes[i], dans = (x, y) => x > v[0] && x < v[0] + v[2] && y > v[1] && y < v[1] + v[3]; if (dans(q.x, q.y) || q.sec.some(x => dans(x.lx, x.ly))) nd.sec.forEach(x => { x.lit = true; }); });   /* (0.14 : aussi les croisements dont une étiquette « ? » se voit : pour le jeu, ceux-là sont « à l'écran », et il ne montre alors aucune flèche) */ }); await p.waitForTimeout(120); r = await ps();
      const reste2 = r.nodes.filter(q => q.sec.some(x => !x.g && !x.sq && !x.lit)).length; await look("fleches");
      if (reste2 && (r.fl.length < 1 || r.fl.length > Math.min(3, reste2))) pbs.push("flèches : au moins une quand il reste des croisements hors de l'écran, jamais plus qu'eux (" + r.fl.length + " pour " + reste2 + ")"); if (r.fl.some((f, i) => r.fl.some((g, j) => j > i && Math.hypot(f.x - g.x, f.y - g.y) < 46))) pbs.push("flèches : 2 flèches l'une sur l'autre"); if (!reste2) console.log("flèches : pas essayées (tout le plan tenait à l'écran)");
      if (r.fl.length) { const f = r.fl[0]; if (!(await has("p:n" + f.n))) pbs.push("flèches : la flèche ne se touche pas"); await tap("p:n" + f.n); await p.waitForTimeout(1100); r = await ps(); const q = r.nodes[f.n], v = r.view; await look("fleche-suivie"); if (q.x < v[0] || q.x > v[0] + v[2] || q.y < v[1] || q.y > v[1] + v[3]) pbs.push("flèches : toucher la flèche n'amène pas au croisement"); if (r.fl.some(x => x.n === f.n)) pbs.push("flèches : la flèche reste alors que le croisement est à l'écran"); } }
    /* ---------- des plans au hasard : aucun nombre ne touche un autre (les contrôles communs, croisement par croisement) ---------- */
    for (const t of [1, 2, 3]) for (let i = 0; i < (t === 3 ? 5 : 7); i++) { const n = await p.evaluate(([t, i]) => PLAN.essai(t, t === 2 ? { perp: i % 2 === 0 } : t === 3 && i % 2 ? { conc: true, kmin: 5, kmax: 8 } : {}), [t, i]); for (let k = 0; k < n; k++) { await p.evaluate(k => PLAN.voir(k), k); await p.waitForTimeout(40); await look("hasard-" + t + "-" + i + "-" + k); } }
    /* ---------- 0.27 : une flèche de bord ne se pose jamais sur un angle éteint (le toucher suivait la flèche au lieu de choisir l'angle) : 5 rails, LES CIBLES et TOUT ALLUMER, 240 vues au hasard ---------- */
    { const r = await p.evaluate(async () => { const out = { vues: 0, fleches: 0, sur: 0, ex: [] }, raf = () => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))), rho = w => Math.max(46, Math.min(86, 30 / Math.sin(w / 2 * Math.PI / 180)));
        for (const cib of [true, false]) for (let i = 0; i < 12; i++) { PLAN.essai(3, i % 2 ? { conc: true, kmin: 5, kmax: 8 } : {}); PLAN.cib = cib; PLAN.mode = "play"; PLAN.wait = null; PLAN.msg = null;
          for (let j = 0; j < 10; j++) { const nd = PLAN.nodes[Math.floor(Math.random() * PLAN.nodes.length)]; PLAN.nodes.forEach(n => n.sec.forEach(q => { if (!q.g && !q.sq) q.lit = Math.random() < 0.5; }));
            PLAN.cam = PLAN.ct = [nd.x + (Math.random() - 0.5) * 300, nd.y + (Math.random() - 0.5) * 300]; await raf(); const s = PLAN.st(), z = s.z || 1; out.vues++;
            for (const f of s.fl) { out.fleches++; let bad = null; s.nodes.forEach((N, n) => N.sec.forEach((q, k) => { if (q.g || q.sq || q.lit) return; const dl = Math.hypot(f.x - q.lx, f.y - q.ly), dn = Math.hypot(f.x - N.x, f.y - N.y), w0 = PLAN.nodes[n].sec[k], an = ((Math.atan2(f.y - N.y, f.x - N.x) * 180 / Math.PI) - w0.a0 + 720) % 360; if (dl < 24 * z || (dn < rho(w0.w) * z && dn > 8 && an < w0.w)) bad = [n, k, Math.round(dl), Math.round(dn)]; })); if (bad) { out.sur++; if (out.ex.length < 3) out.ex.push({ cib, f: [Math.round(f.x), Math.round(f.y)], bad }); } } } }
        return out; });
      if (r.sur) pbs.push("flèches : " + r.sur + " flèche(s) sur " + r.fleches + " posée(s) sur un angle éteint (" + JSON.stringify(r.ex) + ")"); if (r.fleches < 40) pbs.push("flèches : trop peu de flèches vues pour juger (" + r.fleches + " en " + r.vues + " vues)"); }
    await tap("p:quit"); await ph("city");
    /* ---------- un autre jour : confirmer la carte (raté d'abord, puis réussi) ---------- */
    await sauve({ pl: { vu: true, hello: true, c: 3, card: { day: "2000-1-1", ok: false }, b: 5 } }, true); await p.reload(); await p.waitForTimeout(400); await ouvrir(); await wt(200); await look("demain-ville");
    await tap("start"); await lire(/CONFIRME TA CARTE/, "demain-bonjour"); s = await up(q => q.id === "conf" && !q.lock, "confirmer"); if (s.run !== "conf") pbs.push("demain : la partie devrait être la confirmation");
    for (const n of [0, 1]) { const k = s.nodes[n].sec.findIndex(q => !q.g && !q.sq); await choisi(n, k, "demain"); await ecris(11); await tap("p:go"); await p.waitForTimeout(50); }
    await tout("demain-rate"); await lire(/TOUT LE PLAN EST ALLUMÉ/, "demain-rate-fin"); s = await up(q => q.mode === "end", "la fin (pas confirmée)"); await wt(1400); await look("demain-pas-confirmee"); if (s.card.ok) pbs.push("demain : 2 croisements ratés ne doivent pas confirmer la carte");
    await tap("again"); await ph("city"); await tap("start"); await lire(/CONFIRME TA CARTE/, "demain-bonjour-2"); s = await up(q => q.id === "conf" && !q.lock && !q.wait, "confirmer encore"); await tout("demain"); await lire(/TOUT LE PLAN EST ALLUMÉ/, "demain-fin"); s = await up(q => q.mode === "end", "la fin (confirmée)"); await wt(1400); await look("demain-confirmee"); if (!s.card.ok) pbs.push("demain : 3 croisements du premier coup doivent confirmer la carte");
    await tap("again"); await ph("city"); await tap("carnet"); await ph("carnet"); await wt(200); await look("demain-mes-cartes");
    /* ---------- ?plan : l'adulte entre sans les cartes d'avant ---------- */
    await p.evaluate(() => localStorage.removeItem("angles-180-debut")); await p.goto(URL0 + (vite ? "&" : "?") + "plan"); await p.waitForTimeout(400); await tap("start"); await lire(/2 RAILS SE CROISENT/, "direct-bonjour"); s = await st(); if (s.ph !== "plan" || s.card || s.card3) pbs.push("?plan : on doit entrer au plan sans recevoir les cartes d'avant");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "PLAN : À REVOIR\n- " + pbs.join("\n- ") : "PLAN : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
