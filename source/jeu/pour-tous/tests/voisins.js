/* Le robot du 3e quartier des Rails : LES ANGLES VOISINS (19 décembre 2026, début 0.7).
   Il part d'une sauvegarde où les 2 premières cartes des Rails et la carte REBOND sont réussies : la ville doit proposer les voisins.
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - l'écran LES RAILS : on y choisit son quartier ; un quartier dans le noir dit pourquoi et ne lance rien ;
   - « colle » : le petit arc du tout n'existe pas avant que le joueur ait fait ses 2 virages ; 50° + 70° = 120° est fait de ses nombres ;
   - chaque chute dit son pourquoi (une seule part, enlever au lieu d'ajouter, la mauvaise règle, viser le dessin tordu), l'aide vient
     par marches, la réponse à la 3e chute ; viser le trait d'un dessin tordu ne fait jamais passer ;
   - le mélange : les 4 sortes de figures ; seules les figures de voisins réussies du premier coup remplissent les cases ;
   - la carte VOISINS (et son vrai nom), la ville à 3 quartiers, « mes cartes » à 4 cartes, la piste libre qui reçoit les voisins ;
   - des centaines de figures au hasard : aucun nombre sur un autre ;
   - un autre jour (?demain) : 3 cartes à confirmer ensemble ; ?voisins : l'adulte entre droit au quartier.
   NODE_PATH=… node pour-tous/tests/voisins.js <dossier> [414|320|896couche|360|1280|568couche] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-voisins", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : ""), URL1 = x => URL0 + (vite ? "&" : "?") + x;
  const ecrit = async () => (await p.evaluate(() => api.txt().map(t => t.s))).join(" ");
  const plate = async id => { const s = await until(s => s.ph === "play" && s.mode === "turn" && s.id === id, "arriver au plateau " + id); await wt(900); return s; };
  const turnTo = async target => {
    const s = await st(), R = s.r * 0.8, pt = t => [s.cx + R * Math.cos((s.h0 + t) * Math.PI / 180), s.cy + R * Math.sin((s.h0 + t) * Math.PI / 180)], k = Math.max(2, Math.ceil(Math.abs(target - s.turn) / 12));
    await p.mouse.move(...pt(s.turn)); await p.mouse.down(); for (let i = 1; i <= k; i++) await p.mouse.move(...pt(s.turn + (target - s.turn) * i / k)); await p.mouse.up(); await p.waitForTimeout(40);
  };
  const want = async (target, nm) => { await turnTo(target); const s = await st(); if (s.turn !== target && !s.wait) pbs.push(nm + " : le virage réglé est " + s.turn + " au lieu de " + target); };
  const fall = async (target, re, nm) => {
    const s0 = await st(); await want(target, nm); await look(nm + "-regle"); await tap("go");
    const s = await until(s => s.mode === "turn" && s.falls > s0.falls, "la chute " + nm); await wt(300); await look(nm + "-pourquoi");
    if (s.k !== s0.k) pbs.push(nm + " : une mauvaise réponse fait passer"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (« " + s.msg + " »)"); return s;
  };
  const pass = async (target, nm, eq, vu = true) => {
    const s0 = await st(); if (s0.given) { await until(s => s.turn === target, "le phare se pose sur la réponse (" + nm + ")"); await p.waitForTimeout(250); } else await want(target, nm); if (vu) await look(nm + "-juste"); await tap("go");
    if (eq) { await until(s => s.wait === "eq", "le calcul affiché " + nm); await wt(600); if (vu) { await look(nm + "-calcul"); await reste("wait", 8, nm + " (le calcul)"); } if (!await has("go")) pbs.push(nm + " : pas de bouton SUITE"); await tap("go"); }
    return until(s => s.k > s0.k || s.ph !== "play", "passer " + nm);
  };
  const hello = async (id, re, nm, garde) => {
    let s = await until(s => s.ph === "play" && s.id === id && !!s.wait, "la phrase d'arrivée de " + id); await wt(500); await look(nm + "-" + id + "-phrase");
    if (!re.test(s.wait)) pbs.push(id + " : la phrase d'arrivée est « " + s.wait + " »"); if (!s.lock) pbs.push(id + " : le plateau n'attend pas la fin de la phrase");
    if (garde) await reste("wait", 12, id + " (la phrase d'arrivée)"); await tap("go"); s = await until(s => !s.wait && !s.lock, "le plateau " + id + " rendu au joueur"); await wt(300); await look(nm + "-" + id); return s;
  };
  const ville = async (par = "city") => { await tap(par); await p.waitForTimeout(90); if ((await st()).ph === "rails") await tap("back");   /* (0.28 : une étape choisie dans le tableau y ramène ; RETOUR mène à la ville) */ const q = await until(s => s.ph === "city", "la ville"); await p.waitForTimeout(90); return q; };
  const sauve = (ok, plus = {}) => p.evaluate(([ok, plus]) => { const d = new Date(), t = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(), c = () => ({ day: t, ok }); localStorage.setItem("angles-180-debut", JSON.stringify(Object.assign({ cmd: true, card: c(), card2: c(), cases: 3, c2: 3, b1: 9, b2: 8, m4: { c: 3, vu: true, hello: true, card: c(), b: 6 } }, plus))); }, [ok, plus]);
  const colle = async (nm, deb) => {   // le plateau qui montre : 2 virages, 2 nombres, et le compteur donne le tout
    let s = await plate("colle"); await look(nm + "-colle-arrivee");
    if (s.run !== "voisins" || s.k !== 0) pbs.push("le 3e quartier ne commence pas à « colle »"); if (!/TRAIT ROSE/.test(s.cap || "")) pbs.push("colle : la consigne est « " + s.cap + " »"); if (await has("go")) pbs.push("colle : ROULE est là avant les 2 mesures");
    if (s.known.includes("arc")) pbs.push("colle : le petit arc du tout est « présenté » avant le geste");
    if (deb) { await reste("cap", 12, "colle (la consigne)"); await turnTo(-30); await wt(600); s = await st(); if (s.m1 || s.wait) pbs.push("colle : tourner du mauvais côté mesure quelque chose"); }
    await turnTo(50); s = await until(s => s.m1, "le 1er angle mesuré"); await wt(400); await look(nm + "-colle-1"); if (!/DERNIER TRAIT/.test(s.cap || "")) pbs.push("colle : après le 1er angle, la consigne est « " + s.cap + " »");
    await turnTo(85); await wt(500); await look(nm + "-colle-en-route"); if ((await st()).m2) pbs.push("colle : le petit arc arrive avant la fin du 2e virage");
    await turnTo(120); s = await until(s => s.wait === "eq", "le calcul des 2 angles collés"); await wt(500); await look(nm + "-colle-calcul"); if (!s.m2 || !s.known.includes("arc")) pbs.push("colle : le petit arc du tout n'est pas né du geste");
    if (deb) await reste("wait", 12, "colle (le calcul)"); await tap("go");
    s = await until(s => !!s.wait && /2 ANGLES COLLÉS : LEURS NOMBRES S'AJOUTENT/.test(s.wait), "la règle, après les 2 virages"); await wt(500); await look(nm + "-colle-regle"); if (deb) await reste("wait", 12, "colle (la règle)"); await tap("go");
    s = await until(s => s.step === "exit", "le rail après colle"); await wt(700); if (s.exit !== 120) pbs.push("colle : le rail ne part pas du bout des 2 angles (" + s.exit + ")"); await pass(120, nm + "-colle-sortie");
  };
  const kind = s => s.fig.sum ? "A" : s.fig.w ? "E" : s.fig.tot === 180 ? "L" : "C";
  try {
    /* ---------- la ville propose les voisins ; l'écran LES RAILS ---------- */
    await p.goto(URL0); await sauve(false); await p.reload(); await p.waitForTimeout(400);
    let s = await ville(); await look("ville-suite-voisins"); if (s.lit !== 2) pbs.push("ville : 2 quartiers allumés attendus (" + s.lit + ")"); if (!/LA SUITE : LES ANGLES VOISINS/.test(await ecrit())) pbs.push("ville : la suite annoncée n'est pas les angles voisins (« " + await ecrit() + " »)");
    await tap("m0"); await until(s => s.ph === "rails", "l'écran LES RAILS"); await p.waitForTimeout(90); await look("rails"); for (const id of ["q1", "q2", "q3", "q4", "tpv", "q5", "back", "tpage"]) if (!await has(id)) pbs.push("LES RAILS : il manque " + id);   /* (0.28 : le tableau des étapes, page 1) */
    let t = await ecrit(); if (!/LES ANGLES VOISINS/.test(t) || /LA CROIX|LE TOUR COMPLET/.test(t)) pbs.push("LES RAILS : le 3e quartier doit être nommé, pas les 2 suivants (« " + t + " »)");
    await tap("q4"); await p.waitForTimeout(90); s = await st(); if (s.ph !== "rails" || !/ENCORE DANS LE NOIR/.test(s.cmsg || "")) pbs.push("LES RAILS : un quartier dans le noir doit dire pourquoi, sans rien lancer"); await look("rails-quartier-noir");
    await tap("q2"); s = await plate("demi"); if (s.run !== "ligne") pbs.push("LES RAILS : le 2e quartier ne se rejoue pas"); await p.goto(URL0); await p.waitForTimeout(400); await ville();
    await tap("start");
    /* ---------- 1. le débutant ---------- */
    await colle("deb", true);
    s = await hello("vaide1", /2 ANGLES COLLÉS : 35° ET 70°\. LES DEUX ENSEMBLE : \?/, "deb", true); if (!s.fig.sum || s.fig.dr !== null || !s.skel || s.exit !== -105) pbs.push("vaide1 : il faut 2 angles collés, le dessin vrai et le calcul à trous"); if (!/ANGLE ENTIER/.test(s.cap || "")) pbs.push("vaide1 : la consigne est « " + s.cap + " »");
    await fall(-35, /35°, C'EST UN SEUL DES 2 ANGLES/, "deb-vaide1-une-part"); await fall(105, /LES 2 ANGLES SONT DE L'AUTRE CÔTÉ/, "deb-vaide1-autre-cote"); await pass(-105, "deb-vaide1", true);
    s = await hello("vaide2", /TOUT L'ANGLE MESURE 140°\. UNE PART : 60°\. L'AUTRE : \?/, "deb", true); if (!s.fig.w || s.fig.tot !== 140 || s.fig.dr !== null || !s.skel || s.exit !== 80) pbs.push("vaide2 : il faut le tout écrit (140), le dessin vrai et le calcul à trous"); if (!/PART QUI MANQUE/.test(s.cap || "")) pbs.push("vaide2 : la consigne est « " + s.cap + " »");
    await fall(60, /60°, C'EST L'AUTRE PART/, "deb-vaide2-recopie"); await fall(120, /PAS DE LIGNE DROITE ICI\. TOUT L'ANGLE FAIT 140°/, "deb-vaide2-comme-une-ligne"); await pass(80, "deb-vaide2", true);
    s = await plate("vaide3"); await look("deb-vaide3"); if (!s.fig.sum || s.fig.dr !== 160 || s.skel) pbs.push("vaide3 : il faut 2 angles collés, le dessin tordu, sans calcul à trous avant une chute");
    await wt(9500); s = await st(); if (!s.nudge) pbs.push("vaide3 : rien ne bouge après 8 s sans toucher"); if (s.hand) pbs.push("vaide3 : une main montre la réponse"); await look("deb-vaide3-attente");
    s = await fall(-160, /LE DESSIN EST TORDU/, "deb-vaide3-vise-le-trait"); if (!s.skel) pbs.push("vaide3 : pas de calcul à trous après la 1re chute");
    await fall(-35, /ILS SONT COLLÉS : AJOUTE-LES, N'ENLÈVE PAS/, "deb-vaide3-enleve"); s = await fall(-100, /PAS GRAVE\. 45° \+ 80° = 125°/, "deb-vaide3-3e"); if (!s.given) pbs.push("vaide3 : 3e chute sans la réponse"); await pass(-125, "deb-vaide3", true);
    /* le mélange : angle droit, ligne droite, coller, enlever */
    s = await hello("vmix1", /SANS AIDE, ET TOUT EST MÉLANGÉ\. REGARDE BIEN CHAQUE FIGURE/, "deb", true); if (s.fig.sum || s.fig.w || s.skel || s.fig.dr === null) pbs.push("vmix1 : il faut une règle d'avant, tordue, sans calcul à trous"); await pass(s.exit, "deb-vmix1", true);
    let c3 = 0, seen = { A: 0, E: 0, C: 0, L: 0 }, tri = false; seen[kind(s)]++;
    for (let i = 2; i <= 8; i++) {
      s = await until(s => s.ph !== "play" || (s.mode === "turn" && s.id === "vmix" + i), "arriver à vmix" + i); if (s.ph !== "play") break; await wt(900); s = await st();
      const k = kind(s), sd = Math.sign(s.exit), g = s.fig.g; seen[k]++; if (s.fig.dr === null || s.skel) pbs.push("vmix" + i + " : il faut un dessin tordu, sans aide");
      if (k === "A" && seen.A === 1) { await look("deb-vmix-colle"); await fall(sd * s.fig.p, /C'EST UN SEUL DES 2 ANGLES/, "deb-vmix-colle-une-part"); await pass(s.exit, "deb-vmix" + i, true); }
      else if (k === "E" && seen.E === 1) { await look("deb-vmix-enleve"); await fall(sd * g, /C'EST L'AUTRE PART/, "deb-vmix-enleve-recopie"); await pass(s.exit, "deb-vmix" + i, true); }
      else if ((k === "A" || k === "E") && !tri) { tri = true; await fall(sd * s.fig.dr, /./, "deb-vmix-tricheur"); await pass(s.exit, "deb-vmix" + i, true); }   // le tricheur vise le trait dessiné : il doit tomber
      else { await pass(s.exit, "deb-vmix" + i, true, i < 5); if (k === "A" || k === "E") c3++; }
      s = await st(); if (s.cases3 !== c3) pbs.push("vmix" + i + " (" + k + ") : " + s.cases3 + " cases au lieu de " + c3);
    }
    if (c3 !== 3 || seen.A < 2 || seen.E < 2 || seen.C + seen.L < 2) pbs.push("mélange : la carte doit venir de 3 figures de voisins réussies du premier coup, au milieu des règles d'avant (" + JSON.stringify(seen) + ", " + c3 + " cases)");
    s = await until(s => s.ph === "card", "la carte VOISINS"); await wt(2400); await look("deb-carte-voisins"); s = await st(); if (!s.card3 || s.card3.ok || s.show.join() !== "3") pbs.push("carte VOISINS : elle doit être réussie, pas encore confirmée"); if (!/ANGLES ADJACENTS/.test(await ecrit())) pbs.push("carte VOISINS : le vrai nom n'est pas donné");
    await tap("next"); s = await until(s => s.ph === "end", "la fin du 3e quartier"); await wt(2800); await look("deb-fin-3"); if (s.next || !await has("again")) pbs.push("fin du 3e quartier : il ne doit rester que LA VILLE"); s = await st(); if (s.band !== 9 + 8 + 6 + s.crew || s.crew < 7) pbs.push("fin du 3e quartier : la bande ne garde pas tout (" + s.band + " pour " + s.crew + " relevés ici)");
    s = await ville("again"); await look("ville-3-quartiers"); if (s.lit !== 3) pbs.push("ville : 3 quartiers doivent être allumés (" + s.lit + ")");
    await tap("carnet"); await until(s => s.ph === "carnet", "mes cartes"); await p.waitForTimeout(90); await look("mes-cartes-4"); await ville("back");
    await tap("m0"); await until(s => s.ph === "rails", "LES RAILS"); await p.waitForTimeout(90); await look("rails-3-cartes"); await ville("back");
    /* ---------- 2. celui qui a compris : le quartier rejoué ne redonne pas la carte ---------- */
    if (!/LA SUITE : LA CROIX/.test(await ecrit())) pbs.push("ville : après la carte VOISINS, la suite annoncée doit être la croix");   // (depuis la 0.8 : le gros bouton mène à la croix ; le 3e quartier se rejoue par LES RAILS)
    await tap("m0"); await until(s => s.ph === "rails", "LES RAILS"); await p.waitForTimeout(90); await tap("q3"); await colle("bon", false);
    for (const id of ["vaide1", "vaide2"]) { s = await hello(id, /./, "bon"); await pass(s.exit, "bon-" + id, true, false); } s = await plate("vaide3"); await pass(s.exit, "bon-vaide3", true, false);
    s = await hello("vmix1", /SANS AIDE/, "bon"); await pass(s.exit, "bon-vmix1", true, false); for (let i = 2; i <= 4; i++) { s = await plate("vmix" + i); await pass(s.exit, "bon-vmix" + i, true, false); }
    s = await until(s => s.ph !== "play", "la fin du quartier rejoué"); if (s.ph !== "end") pbs.push("quartier rejoué : la carte VOISINS est redonnée"); await wt(2800); await look("bon-fin-3");
    /* ---------- 3. la piste libre reçoit les voisins ---------- */
    await ville("again"); await tap("piste"); await until(s => s.ph === "piste", "la piste libre"); await p.waitForTimeout(90); await look("piste-menu-voisins"); if (!/VOISINS/.test(await ecrit())) pbs.push("piste libre : les voisins ne sont pas dans « tes règles »");
    await tap("lv1"); const vus = {};
    for (let i = 1; i <= 8; i++) { s = await plate("piste" + i); const k = kind(s); if (!s.skel || s.fig.dr !== null) pbs.push("piste 1 : il faut le dessin vrai et le calcul affiché"); if (!vus[k]) { vus[k] = 1; await look("piste1-" + k); } await pass(s.exit, "piste1-" + i, true, false); }
    await until(s => s.ph === "tend", "la fin de la série"); await p.waitForTimeout(90);
    /* ---------- 4. des centaines de figures au hasard : aucun nombre sur un autre, chaque nombre près de son angle ---------- */
    await ville("again"); await tap("piste"); await until(s => s.ph === "piste", "la piste libre"); await p.waitForTimeout(120); await tap("lv2"); await plate("piste1");
    for (const [kd, vrai, fini] of [["A", false, false], ["A", true, false], ["A", false, true], ["E", false, false], ["E", true, false], ["E", false, true]]) {
      const bad = await p.evaluate(async ([kd, vrai, fini]) => {
        const cut = (a, c) => Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x) > 2 && Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y) > 2, o = [];
        for (let i = 0; i < 160; i++) {
          const f = api.essai(kd, vrai, fini); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const T = api.txt().filter(t => /^(\d+°|\?)$/.test(t.s)); for (let a = 0; a < T.length; a++) for (let c = a + 1; c < T.length; c++) if (cut(T[a], T[c])) o.push(kd + " " + f.join("/") + " : " + T[a].s + " sur " + T[c].s);
          if (T.length < 3) o.push(kd + " " + f.join("/") + " : il manque un nombre (" + T.map(t => t.s).join(" ") + ")");
          api.st().anc.forEach(a => { const d = Math.hypot(a.x - a.ax, a.y - a.ay); if (d > a.max + 0.5) o.push(kd + " " + f.join("/") + " : « " + a.s + " » loin de son angle"); });
          if (o.length > 4) break;
        }
        return o;
      }, [kd, vrai, fini]);
      if (bad.length) { bad.slice(0, 4).forEach(x => pbs.push("figure au hasard (" + (vrai ? "vraie" : "tordue") + (fini ? ", finie" : "") + ") : " + x)); await look("hasard-probleme-" + kd); } else await look("hasard-" + kd + (vrai ? "-vraie" : "-tordue") + (fini ? "-finie" : ""));
    }
    /* ---------- 5. un autre jour : 3 cartes à confirmer ensemble ---------- */
    await sauve(false, { card3: { day: "2026-1-1", ok: false }, c3: 3, b3: 8 }); await p.goto(URL1("demain")); await p.waitForTimeout(400); s = await ville(); await look("demain-ville"); if (!/CONFIRME TES 3 CARTES/.test(await ecrit())) pbs.push("demain : la ville n'annonce pas les 3 cartes à confirmer (« " + await ecrit() + " »)");
    await tap("start"); s = await hello("conf1", /CONFIRME TES 3 CARTES : 6 FIGURES SANS AIDE/, "demain"); const ks = [];
    for (let i = 1; i <= 6; i++) { s = i === 1 ? s : await plate("conf" + i); const k = kind(s); ks.push(k); if (k === "L" && !ks.slice(0, -1).includes("L")) await fall(Math.sign(s.exit) * s.fig.g, /C'EST L'AUTRE PART/, "demain-chute-ligne"); await pass(s.exit, "demain-conf" + i, true, k === "A" || k === "E"); }
    if (ks.join("") !== "CLACLE") pbs.push("demain : les 6 figures doivent être 2 par carte, mélangées (" + ks.join("") + ")");
    s = await until(s => s.ph === "card", "les cartes confirmées"); await wt(2400); await look("demain-cartes-1-et-3"); s = await st(); if (s.show.join() !== "1,3" || !s.card.ok || !s.card3.ok || s.card2.ok) pbs.push("demain : une chute sur une ligne droite : seules les cartes 1 et 3 se confirment (" + s.show + ")");
    await tap("next"); await until(s => s.ph === "end", "la fin"); await wt(2800); await look("demain-fin-1-et-3"); t = await ecrit(); if (!/ANGLE PLAT : PAS ENCORE CONFIRMÉE/.test(t) || !/VOISINS : CONFIRMÉE/.test(t)) pbs.push("demain : la fin ne dit pas l'état de chaque carte (« " + t + " »)");
    await sauve(false, { card3: { day: "2026-1-1", ok: false }, c3: 3, b3: 8 }); await p.goto(URL1("demain")); await p.waitForTimeout(400); await ville(); await tap("start"); s = await hello("conf1", /CONFIRME TES 3 CARTES/, "demain2");
    for (let i = 1; i <= 6; i++) { s = i === 1 ? s : await plate("conf" + i); await pass(s.exit, "demain2-conf" + i, true, false); }
    s = await until(s => s.ph === "card", "les 3 cartes confirmées"); await wt(2400); await look("demain-3-cartes"); if (s.show.join() !== "1,2,3") pbs.push("demain : les 3 cartes doivent se confirmer ensemble (" + s.show + ")");
    await tap("next"); await until(s => s.ph === "end", "la fin"); await wt(2800); await look("demain-fin-3-cartes"); await ville("again"); await look("demain-ville-apres"); await tap("carnet"); await until(s => s.ph === "carnet", "mes cartes"); await p.waitForTimeout(90); await look("mes-cartes-confirmees");
    /* ---------- 6. ?voisins : l'adulte entre droit au quartier, sans les cartes d'avant ---------- */
    await p.evaluate(() => localStorage.removeItem("angles-180-debut")); await p.goto(URL1("voisins")); await p.waitForTimeout(400); await look("direct-titre"); await tap("start"); await colle("direct", false);
    s = await hello("vaide1", /2 ANGLES COLLÉS/, "direct"); if (s.card || s.card2) pbs.push("?voisins : on ne doit pas recevoir les cartes d'avant"); await pass(s.exit, "direct-vaide1", true, false);
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "VOISINS : À REVOIR\n- " + pbs.join("\n- ") : "VOISINS : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
