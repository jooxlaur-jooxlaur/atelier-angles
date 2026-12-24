/* Le robot des NOMS DANS LA PREUVE (début 0.17, 20 décembre 2026) : une fois la carte LE NOM gagnée à la radio,
   une preuve montrée du doigt s'écrit avec des noms d'angles (3 lettres sous un chapeau), comme dans un cahier.
   Ce qu'il vérifie en plus des contrôles communs (textes, boutons, garde-fou) :
   - sans la carte LE NOM, rien ne change (« TON 65° : COMMENT TU LE SAIS ? », aucune lettre sur le plan) ;
   - avec elle : une phrase le dit la 1re fois (elle attend) ; la question nomme l'angle entouré ; les 3 lettres du nom sont 3 points du plan, à l'écran,
     le sommet au milieu, et l'angle entouré est bien entre les 2 autres points ; aucune lettre en double ;
   - après l'angle montré : « ^AOB ET ^COD : QUELLE RÈGLE ? » (la question ne souffle toujours pas la règle) ;
   - la phrase finale a ses 3 lignes avec les noms (ON SAIT : ^AOB = 65°. / ^AOB ET ^COD … / DONC ^COD = 65°.), le calcul est juste, elle attend ;
   - le couple s'écrit avec le mot que le joueur a déjà (de la rue, puis du cahier) ;
   - 0.20 : un vrai nom déjà présenté à la radio (SAVE.pl.nv) s'écrit tout de suite dans le plan, et n'y est pas présenté une 2e fois.
   NODE_PATH=… node pour-tous/tests/noms.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), commun = require("./commun");
const out = process.argv[2] || "captures-noms", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "debut-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { st, wt, look, until, tap, has, reste } = T;
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : "");
  const ps = async () => (await st()).plan, up = async (f, why) => { const s = await until(q => q.plan && f(q.plan), why); await p.waitForTimeout(70); return s.plan; };
  const jour = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  const sauve = async plus => { const t = jour(), c = { day: t, ok: false }; await p.evaluate(v => localStorage.setItem("angles-180-debut", JSON.stringify(v)), { cmd: true, card: c, card2: c, card3: c, cases: 3, c2: 3, c3: 3, b1: 9, b2: 8, b3: 13, m4: { vu: true, hello: true, c: 3, card: c, b: 4 }, ...plus }); };
  const ph = async nm => { const r = await until(q => q.ph === nm, "arriver à l'écran « " + nm + " »"); await p.waitForTimeout(90); return r; };
  const ouvrir = async () => { for (let i = 0; i < 40 && !(await has("city")); i++) await p.waitForTimeout(100); await tap("city"); await until(s => s.ph === "city", "la ville"); await p.waitForTimeout(140); };
  const lire = async (re, nm, garde) => { const s = await up(q => q.wait && re.test(q.wait), "la phrase " + nm + " (" + re + ")"); await wt(500); await look(nm); if (garde) await reste("planWait", 8, nm); await tap("p:go"); return s; };
  const glisse = async (dx, dy) => { const s = await ps(), cx = s.view[0] + s.view[2] / 2, cy = s.view[1] + s.view[3] / 2; await p.mouse.move(cx, cy); await p.mouse.down(); for (let i = 1; i <= 6; i++) await p.mouse.move(cx + dx * i / 6, cy + dy * i / 6); await p.mouse.up(); await p.waitForTimeout(60); };
  const voir = async (n, k) => {
    for (let i = 0; i < 12; i++) {
      const s = await ps(), q = s.nodes[n].sec[k], v = s.view, inn = (x, y) => x > v[0] + 34 && x < v[0] + v[2] - 34 && y > v[1] + 24 && y < v[1] + v[3] - 24 && !(s.pan && x < v[0] + 70 && y > v[1] + v[3] - 116);
      if (inn(q.x, q.y) && inn(q.lx, q.ly)) return true;
      const mx = (q.x + q.lx) / 2, my = (q.y + q.ly) / 2, c = (a, m) => Math.max(-m, Math.min(m, a)), dx = c(v[0] + v[2] / 2 - mx, v[2] / 2 - 24), dy = c(v[1] + v[3] / 2 - my, v[3] / 2 - 24); if (Math.hypot(dx, dy) < 12) return true;
      await glisse(dx, dy);
    }
    { const s = await ps(), q = s.nodes[n].sec[k]; pbs.push("se promener : l'angle " + n + "/" + k + " n'arrive jamais à l'écran (" + JSON.stringify({ q: [q.x, q.y, q.lx, q.ly].map(Math.round), view: s.view.map(Math.round), z: s.z, zt: s.zt, pan: s.pan, id: s.id, wait: s.wait, msg: s.msg, pv: s.pv && { step: s.pv.step, rw: s.pv.rw }, nodes: s.nodes.map(N => [Math.round(N.x), Math.round(N.y)]) }) + ")"); } return false;   /* (l'état complet : ce raté est rare, il faut pouvoir le comprendre du premier coup) */
  };
  const touche = async (n, k) => { await T.calme(ps); await voir(n, k); const s = await ps(), q = s.nodes[n].sec[k]; await p.mouse.click(q.x, q.y); await p.waitForTimeout(60); return T.rails(ps); };   /* 0.26 : si la preuve passe d'un croisement à l'autre, le robot dit aussi les rails parallèles */
  const txt = re => p.evaluate(r => api.txt().some(t => new RegExp(r).test(t.s)), re.source);
  const PL = nm => ({ vu: true, hello: true, c: 3, card: { day: jour(), ok: false }, b: 5, pvu: true, pc: 3, pv: true, pvOn: false, prh: true, ptv: true, jv: true, zv: true, jhello: true, jc: 3, jcard: { day: jour(), ok: false }, nm });
  const RD = { vu: true, hello: true, c: 3, card: { day: jour(), ok: false }, b: 6 };
  const ang = (O, q) => Math.atan2(q.y - O.y, q.x - O.x), ecart = (a, b) => { let d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };
  const pose = async () => { let s = await ps(); for (let i = 0; i < 14 && s.pv && !s.pv.pts.every(q => q.vis); i++) { await p.waitForTimeout(130); s = await ps(); } await p.waitForTimeout(vite ? 200 : 500); return ps(); };   // la vue a fini de glisser (ou 2 secondes ont passé)
  const surNombre = (s, nm) => { const n0 = pbs.length, z = Math.min(1, s.z || 1); s.pv.pts.forEach(q => { if (!q.vis) return; s.nodes.forEach(N => N.sec.forEach(c => { if (c.val === undefined || c.val === null || !(c.g || c.lit)) return; if (Math.hypot(Math.max(0, Math.abs(q.x - c.lx) - 20 * z), Math.max(0, Math.abs(q.y - c.ly) - 9 * z)) < 12) pbs.push(nm + " : la lettre " + q.l + " est posée sur le nombre " + c.val + "° (zoom " + (s.z || 1).toFixed(2) + " ; point " + q.k + ", à " + q.d + " du sommet ; les points : " + s.pv.pts.map(o => o.l + " " + o.k + " " + o.d).join(", ") + ")"); })); }); return pbs.length > n0; };   /* (0.31 : vrai si une lettre touche un nombre : le robot en garde alors la photo) */
  let GROS = [];   // les mots interdits, lus dans la page une fois ouverte
  let faites = 0, horsVue = 0, coupes = 0, DV = false, deuxDroites = 0, NV = false, redits = 0;   /* DV : les droites sont vues à la radio (0.18) */ const chemins = {}, mots = {};
  const preuve = async (nm, photo) => {   // une preuve entière, du premier coup, avec les noms
    let s = await up(q => q.pv && q.pv.point && q.pv.step === 1 && !q.wait, nm + " : la question"); s = await pose();
    const g = (s.cap || "").match(/^\^([A-Z]{3}) = (\d+)° : COMMENT TU LE SAIS \? TOUCHE L'ANGLE QUI TE L'A DIT\.$/), nd = s.nodes[s.pv.n], t = nd.sec[s.pv.k];
    if (!g) { pbs.push(nm + " : la question doit nommer l'angle (« " + s.cap + " »)"); return false; }
    if (GROS.includes(g[1])) pbs.push(nm + " : le nom de l'angle écrit un mot interdit (" + g[1] + ")");
    if (!s.pv.abc || s.pv.tn !== g[1] || +g[2] !== t.val) pbs.push(nm + " : le nom ou le nombre de la question ne sont pas ceux de l'angle entouré (« " + s.cap + " », " + s.pv.tn + ", " + t.val + "°)");
    const P3 = [...g[1]].map(L => s.pv.pts.find(q => q.l === L)); if (P3.some(q => !q)) { pbs.push(nm + " : une lettre du nom n'est pas un point du plan (" + g[1] + ")"); return false; }
    if (new Set(s.pv.pts.map(q => q.l)).size !== s.pv.pts.length) pbs.push(nm + " : 2 points portent la même lettre (" + s.pv.pts.map(q => q.l).join("") + ")");
    if (Math.hypot(P3[1].x - nd.x, P3[1].y - nd.y) > 3) pbs.push(nm + " : la lettre du milieu n'est pas le sommet de l'angle entouré");
    { const a = ang(nd, P3[0]), c = ang(nd, P3[2]), m = ang(nd, t), w = ecart(a, c); if (Math.abs(ecart(a, m) + ecart(m, c) - w) > 0.05 || Math.abs(w * 180 / Math.PI - t.w) > 2) pbs.push(nm + " : l'angle entouré n'est pas entre les 2 points de son nom (" + g[1] + ")"); }
    P3.forEach(q => { if (!q.vis) { horsVue++; pbs.push(nm + " : le point " + q.l + " du nom " + g[1] + " n'est pas à l'écran (" + Math.round(q.x) + ", " + Math.round(q.y) + " ; vue " + s.view.map(Math.round).join(" ") + " ; zoom " + s.z + " ; promène " + s.pan + ")"); } });
    for (let i = 0; i < s.pv.pts.length; i++) for (let j = i + 1; j < s.pv.pts.length; j++) if (Math.hypot(s.pv.pts[i].x - s.pv.pts[j].x, s.pv.pts[i].y - s.pv.pts[j].y) < 26) pbs.push(nm + " : les points " + s.pv.pts[i].l + " et " + s.pv.pts[j].l + " se touchent");
    if (surNombre(s, nm)) await look(nm + "-LETTRE-question"); if (photo) await look(nm + "-question");
    const a = (DV && s.pv.src.find(x => x[0] !== s.pv.n)) || s.pv.src[0]; if (!a) { pbs.push(nm + " : aucun angle ne peut dire ce nombre"); return false; }
    await touche(a[0], a[1]); s = await up(q => q.pv && q.pv.step === 2, nm + " : la règle"); s = await pose();
    const q0 = /^OUI : /.test(s.msg || "") ? s.pv.cons : s.cap;   /* (0.26 : après les rails dits, « OUI : … ET LA RÈGLE ? » couvre la question : le robot la lit dessous) */
    if (s.pv.sn.length === 1) { const h = (q0 || "").match(/^\^([A-Z]{3}) ET \^([A-Z]{3}) : QUELLE RÈGLE \?$/); if (!h || h[1] !== s.pv.sn[0] || h[2] !== s.pv.tn) pbs.push(nm + " : la question de la règle doit nommer les 2 angles (« " + q0 + " »)"); }
    else if (!/^CES ANGLES-LÀ : QUELLE RÈGLE \?$/.test(q0 || "")) pbs.push(nm + " : à 3 angles, la question reste « CES ANGLES-LÀ » (« " + s.cap + " »)");
    if (/LIGNE DROITE|EN FACE|MÊME PLACE|LE Z|SUPPLÉMENTAIRES|OPPOSÉS|CORRESPONDANTS|ALTERNES/.test(q0 || "")) pbs.push(nm + " : la question souffle la règle (« " + s.cap + " »)");
    s.pv.sn.forEach(n3 => [...n3].forEach(L => { const q = s.pv.pts.find(x => x.l === L); if (!q) pbs.push(nm + " : une lettre de " + n3 + " n'est pas un point du plan"); else if (!q.vis && s.z <= 0.56) coupes++; else if (!q.vis) { horsVue++; pbs.push(nm + " : le point " + L + " du nom " + n3 + " n'est pas à l'écran (" + s.pv.pts.map(o => o.l + " " + Math.round(o.x) + "," + Math.round(o.y)).join(" ; ") + " ; vue " + s.view.map(Math.round).join(" ") + " ; zoom " + s.z + " ; promène " + s.pan + ")"); } }));
    if (new Set(s.pv.pts.map(q => q.l)).size !== s.pv.pts.length) pbs.push(nm + " : 2 points portent la même lettre (" + s.pv.pts.map(q => q.l).join("") + ")");
    if (surNombre(s, nm + "-regle")) await look(nm + "-LETTRE-regle"); if (photo || s.pv.at[0][0] !== s.pv.n) await look(nm + "-regle" + (s.pv.at[0][0] !== s.pv.n ? "-2-croisements" : ""));
    const i = s.pv.keys.indexOf(s.pv.path), chemin = s.pv.path, tn = s.pv.tn, sn = s.pv.sn.slice(); chemins[chemin] = (chemins[chemin] || 0) + 1; await tap("p:o" + i); await p.waitForTimeout(90); s = await ps();
    if (!s.wait || !/DONC/.test(s.wait)) { pbs.push(nm + " : la preuve finie devrait écrire son DONC (« " + s.wait + " » / « " + s.msg + " »)"); return false; }
    const w = s.wait, f = w.match(/^ON SAIT : \^([A-Z]{3}) = (\d+)°(?: ET \^([A-Z]{3}) = (\d+)°)?(, ET LES RAILS ROSES SONT PARALLÈLES| ET \([A-Z]{2}\) \/\/ \([A-Z]{2}\))?\. ¶ (?:\^([A-Z]{3}) ET \^([A-Z]{3}) ((?:SONT|FONT) [A-ZÀÉÈÊ' -]+)|AVEC \^([A-Z]{3}), ILS FONT UNE LIGNE DROITE)\. ¶ DONC \^([A-Z]{3}) = (?:180° − (\d+)°(?: − (\d+)°)? = )?(\d+)°\.$/);
    if (!f) pbs.push(nm + " : la phrase finale n'a pas la forme du cahier avec les noms (« " + w + " »)");
    else {
      if (f[10] !== tn || +f[13] !== +g[2]) pbs.push(nm + " : le DONC ne donne pas l'angle demandé (« " + w + " »)"); if (f[1] !== sn[0] || (f[3] || "") !== (sn[1] || "")) pbs.push(nm + " : ON SAIT ne nomme pas l'angle montré (« " + w + " »)");
      if (f[6] !== undefined && (f[6] !== sn[0] || f[7] !== tn)) pbs.push(nm + " : le couple ne nomme pas les 2 bons angles (« " + w + " »)"); if (f[9] !== undefined && f[9] !== tn) pbs.push(nm + " : « AVEC » ne nomme pas l'angle demandé (« " + w + " »)");
      if (f[11] !== undefined && (180 - f[11] - (f[12] || 0) !== +f[13] || f[11] !== f[2] || (f[12] || "") !== (f[4] || ""))) pbs.push(nm + " : le calcul écrit est faux (« " + w + " »)"); if (f[11] === undefined && f[2] !== f[13]) pbs.push(nm + " : sans calcul, le nombre doit être le même (« " + w + " »)");
      if ((chemin === "line") !== (f[11] !== undefined)) pbs.push(nm + " : la soustraction ne va qu'avec la ligne droite (« " + w + " »)"); if (!!f[5] !== (chemin === "corr" || chemin === "zed")) pbs.push(nm + " : « rails roses parallèles » ne va qu'avec 2 croisements (« " + w + " »)");
      if (f[5]) { const d = f[5].match(/^ ET \(([A-Z]{2})\) \/\/ \(([A-Z]{2})\)$/); if (!!d !== DV) pbs.push(nm + " : " + (DV ? "une fois les droites vues, les rails roses s'écrivent « (AB) // (CD) »" : "sans les droites vues, pas de signe //") + " (« " + w + " »)");   /* 0.18 : les 2 droites écrites sont bien les 2 rails roses */
        if (d) { deuxDroites++; const pt = L => s.pv.pts.find(q => q.l === L), dr = n2 => { const a = pt(n2[0]), c = pt(n2[1]), l = Math.hypot(c.x - a.x, c.y - a.y) || 1; return [(c.x - a.x) / l, (c.y - a.y) / l]; }, cr = (u, v) => Math.abs(u[0] * v[1] - u[1] * v[0]);
          if ([...d[1], ...d[2]].some(L => !pt(L))) pbs.push(nm + " : une lettre d'une droite n'est pas un point du plan (« " + w + " »)");
          else { if (![...d[1]].every(L => sn[0].includes(L)) || ![...d[2]].every(L => tn.includes(L))) pbs.push(nm + " : chaque droite doit s'écrire avec 2 points de son angle (« " + w + " »)"); if (cr(dr(d[1]), dr(d[2])) > 0.03) pbs.push(nm + " : les 2 droites écrites ne sont pas parallèles à l'écran (« " + w + " »)"); if (cr(dr(d[1]), dr(sn[0][1] + tn[1])) < 0.1) pbs.push(nm + " : la droite écrite est le rail commun aux 2 croisements, pas un rail rose (« " + w + " »)"); } } }
      if (f[8]) { mots[f[8]] = true; const ok = { line: /^(SONT SUPPLÉMENTAIRES|FONT UNE LIGNE DROITE)$/, face: /^(SONT OPPOSÉS PAR LE SOMMET|SONT EN FACE)$/, corr: /^(SONT CORRESPONDANTS|SONT À LA MÊME PLACE)$/, zed: /^(SONT ALTERNES-INTERNES|FONT UN Z)$/ }[chemin], lv = (s.nm[chemin] || 0) >= 2; if (!ok.test(f[8])) pbs.push(nm + " : le couple écrit n'est pas celui de la règle choisie (« " + f[8] + " » pour " + chemin + ")"); if (NV && !/SUPPLÉMENTAIRES|OPPOSÉS PAR LE SOMMET|CORRESPONDANTS|ALTERNES-INTERNES/.test(f[8])) pbs.push(nm + " : le vrai nom a été présenté à la radio : le plan doit l'écrire (« " + f[8] + " »)"); }
    }
    s = await pose(); [tn].concat(sn).forEach(n3 => [...n3].forEach(L => { const q = s.pv && s.pv.pts.find(x => x.l === L); if (q && !q.vis && s.z <= 0.56) coupes++; else if (!q || !q.vis) { horsVue++; pbs.push(nm + "-donc : le point " + L + " du nom " + n3 + " n'est pas à l'écran pendant la phrase (" + (s.pv ? s.pv.pts.map(o => o.l + " " + Math.round(o.x) + "," + Math.round(o.y)).join(" ; ") : "") + " ; vue " + s.view.map(Math.round).join(" ") + " ; zoom " + s.z + ")"); } }));
    if (s.pv && surNombre(s, nm + "-donc")) await look(nm + "-LETTRE-donc"); await wt(300); if (photo || chemin === "corr" || chemin === "zed" || sn.length > 1) await look(nm + "-donc-" + chemin); await reste("planWait", 6, nm + "-donc"); await tap("p:go"); await p.waitForTimeout(120); s = await ps();
    while (s && s.wait && /ON ÉCRIT :|S'APPELLE LE SOMMET|^ALTERNES :|^INTERNES :|^UN DEMI-TOUR AUTOUR|REMPLISSENT UN DEMI-TOUR|^L'ANGLE GLISSE|^LE Z SE VOIT DANS/.test(s.wait)) { if (NV) { redits++; pbs.push(nm + " : un vrai nom déjà présenté à la radio est présenté une 2e fois dans le plan (« " + s.wait + " »)"); } await wt(450); await tap("p:go"); await p.waitForTimeout(120); s = await ps(); }
    faites++; return true;
  };
  const partie = async (bouton, id, nmax, pre) => {   // des plans de LA PREUVE, jusqu'à nmax preuves
    await tap("piste"); await ph("piste"); await wt(150); await tap("gpreuve"); await up(q => q.mode === "menu" && q.pm, "le choix de LA PREUVE"); await p.waitForTimeout(90); await tap(bouton); let n = 0;
    for (let plan = 0; plan < Math.max(6, nmax / 3) && n < nmax; plan++) {
      await up(q => q.mode === "play" && q.id === id && (q.pv || q.wait), "un plan à prouver");
      for (let tour = 0; tour < 12 && n < nmax; tour++) { const s = await ps(); if (!s || s.mode !== "play" || (s.wait && /TOUT EST PROUVÉ/.test(s.wait))) break; if (!(await preuve(pre + "-" + (n + 1), n < 2))) break; n++; }
      let s = await ps(); if (s.mode === "play" && !(s.wait && /TOUT EST PROUVÉ/.test(s.wait))) break; await lire(/TOUT EST PROUVÉ/, pre + "-fin"); await up(q => q.mode === "end", "la fin du plan"); await wt(1300); if (n < nmax) { await tap("p:encore"); await p.waitForTimeout(120); }
    }
    let s = await ps(); if (s && s.mode === "end") { await tap("p:encore"); await up(q => q.mode === "play", "encore"); await p.waitForTimeout(140); } await p.evaluate(() => api.press("p:quit")); await ph("city"); await p.waitForTimeout(140); return n;
  };
  try {
    /* ---------- sans la carte LE NOM : rien ne change ---------- */
    await p.goto(URL0); await sauve({ pl: PL({ line: 1, face: 1, corr: 1, zed: 1 }) }); await p.reload(); await p.waitForTimeout(400); await ouvrir();
    await tap("piste"); await ph("piste"); await wt(150); await tap("gpreuve"); await up(q => q.mode === "menu" && q.pm, "le choix de LA PREUVE"); await p.waitForTimeout(90); await tap("p:v1");
    let s = await up(q => q.pv && q.pv.point && q.pv.step === 1 && !q.wait, "sans la carte : la question"); await look("sans-la-carte");
    if (!/^TON \d+° : COMMENT TU LE SAIS \?/.test(s.cap || "") || s.pv.abc || s.pv.pts.length) pbs.push("sans la carte LE NOM : ni nom ni lettres attendus (« " + s.cap + " »)"); await tap("p:quit"); await ph("city");
    GROS = await p.evaluate(() => GROS.slice()); if (GROS.length < 20) pbs.push("la liste des mots interdits est vide ou trop courte");
    { const r = await p.evaluate(() => [motOk("NUL"), motOk("CUL"), motOk("AOB"), motOk("LUN")]); if (r[0] || r[1] || !r[2] || !r[3]) pbs.push("les mots interdits : NUL et CUL doivent être refusés, AOB et LUN acceptés (" + r.join(" ") + ")"); }
    if (process.env.NOMS_SEUL) {   /* pour chercher un défaut rare : NOMS_SEUL=v2:prouve2:40 ne joue que des preuves à noms d'une taille de plan */
      const [bt, id, nb] = process.env.NOMS_SEUL.split(":"); DV = true; await sauve({ pl: { ...PL({ line: 6, face: 6, corr: 6, zed: 6 }), abc: true }, rd: { ...RD, dv: true } }); await p.reload(); await p.waitForTimeout(400); await ouvrir(); const n = await partie("p:" + bt, id, +nb, "seul"); console.log("preuves jouées : " + n); throw new Error("fin de NOMS_SEUL"); }
    /* ---------- avec la carte : la phrase de la 1re fois, puis des preuves à noms (les mots de la rue) ---------- */
    await sauve({ pl: PL({ line: 0, face: 0, corr: 0, zed: 0 }), rd: RD }); await p.reload(); await p.waitForTimeout(400); await ouvrir();
    await tap("piste"); await ph("piste"); await wt(150); await tap("gpreuve"); await up(q => q.mode === "menu" && q.pm, "le choix de LA PREUVE"); await p.waitForTimeout(90); await tap("p:v1");
    await lire(/TA CARTE LE NOM SERT ICI AUSSI : LES POINTS ONT LEURS LETTRES/, "premiere-fois", true); if (!(await st()).pl.prh) pbs.push("les phrases du début devraient rester notées lues");
    await preuve("rue-1", true); await preuve("rue-2", true); s = await ps(); if (s.wait && /LES POINTS ONT LEURS LETTRES/.test(s.wait)) pbs.push("la phrase de la 1re fois est redite");
    await p.evaluate(() => api.press("p:quit")); await ph("city"); await p.waitForTimeout(140);
    /* ---------- 0.20 : les 4 vrais noms ont été présentés à la radio (une preuve écrite les porte toujours) : le plan les écrit, sans les présenter une 2e fois ---------- */
    NV = true; await sauve({ pl: { ...PL({ line: 1, face: 1, corr: 1, zed: 1 }), abc: true, nv: { line: 1, face: 1, corr: 1, zed: 1 } }, rd: RD }); await p.reload(); await p.waitForTimeout(400); await ouvrir();
    { const n0 = await partie("p:v2", "prouve2", 6, "radio"); if (n0 < 4) pbs.push("trop peu de preuves jouées après la radio (" + n0 + ")"); } NV = false;
    /* ---------- les mots du cahier, sur les 3 tailles de plan ---------- */
    DV = true; await sauve({ pl: { ...PL({ line: 6, face: 6, corr: 6, zed: 6 }), abc: true }, rd: { ...RD, dv: true } }); await p.reload(); await p.waitForTimeout(400); await ouvrir();
    const n1 = await partie("p:v1", "prouve1", 6, "petit"), n2 = await partie("p:v2", "prouve2", 7, "moyen"), n3 = await partie("p:v3", "prouve3", 6, "grand");
    if (n1 + n2 + n3 < 12) pbs.push("trop peu de preuves jouées avec les noms (" + (n1 + n2 + n3) + ")");
    if (!Object.keys(mots).some(m => /SUPPLÉMENTAIRES|OPPOSÉS|CORRESPONDANTS|ALTERNES/.test(m))) pbs.push("aucun couple n'a été écrit avec son vrai nom");
    console.log("preuves à noms : " + faites + " ; avec 2 droites // : " + deuxDroites + " ; chemins " + JSON.stringify(chemins) + " ; couples écrits : " + Object.keys(mots).join(" | ") + " ; points hors de l'écran : " + horsVue + " ; lettres coupées quand 2 croisements sont plus loin que l'écran : " + coupes);
  } catch (e) { pbs.push(String(e.message || e).slice(0, 900)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  await T.planche(b, 8, 2, 200);
  console.log(T.count() + " captures dans " + out);
  console.log(pbs.length ? "NOMS : À REVOIR\n- " + pbs.join("\n- ") : "NOMS : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
