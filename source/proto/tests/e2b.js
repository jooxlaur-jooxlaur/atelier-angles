/* Étape E2 bis « décalque facile » (depuis source/proto : NODE_PATH=$(npm root -g) node tests/e2b.js ; URL=… pour la page en ligne ; SHOT=dossier pour les captures).
   Retour du 8 décembre : « je pensais que l'outil détectait les tracés », « je n'ai pas réussi à mettre les traits exactement dessus »,
   « je ne savais pas comment enlever l'image », « j'aimerais ouvrir ou fermer l'angle de cette droite », « perdu entre segment et droite ».
   Fausses photos fabriquées dans la page (jamais une vraie photo dans le dépôt). À 414 et 320 px, avec de vrais gestes au doigt :
   - l'appli repère les traits toute seule : triangle avec du texte, 3 droites par un point, parallèles + sécante, figure dans un encadré ;
     les points tombent sur ceux de la photo, les angles sont ceux de la photo (à 2° près), les traits passent exactement par leurs croisements ;
   - une page sans figure : rien de repassé, on décalque à la main ;
   - les lettres du livre en 2 touchers par point ; une lettre déjà prise s'échange ;
   - 📷 en haut : cacher / montrer, repérer les traits d'une photo déjà là ;
   - Bouger : toucher un trait le choisit, ses 2 points se glissent, il tourne ; ↶ le remet ;
   - Segment / Droite : la consigne dit la différence ;
   - ↶ enlève le repassage (la photo reste), ↷ le remet ; « + Un trait qui manque » ;
   - le petit carré d'un angle droit sur la photo ; quadrillage ; côtés qui dépassent des sommets ;
   - la mesure du livre : toucher la mesure, taper (clavier de l'appli), « ? », Enlever, 180 refusé, gardée au rechargement ;
   - la droite qui passe par un croisement : la consigne dit autour de quoi elle tourne. */
const { chromium, devices } = require("playwright");
/* 📷 : en haut, ou dans ⋯ sur téléphone (« La photo… », 10 décembre : la barre du haut a aussi « ? ») */
const phOpen = async p => { if (await p.locator("#phb").isVisible()) await p.locator("#phb").tap(); else { await p.locator("#menu").tap(); await p.waitForTimeout(120); await p.locator("#m-ph").tap(); } };
const phOn = async p => await p.locator("#phb").isVisible() || await p.evaluate(() => !document.querySelector("#m-ph").hidden);
const path = require("path");
const URL0 = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const SHOT = process.env.SHOT || "";
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };
const RADD = Math.PI / 180;

/* la fausse photo : une page (1200 × 900), du texte, des traits, des lettres ; optionnellement un encadré coloré */
const makePage = ({ lines, letters = [], text = true, box = false, grid = false, sq = [], lw = 4, checker = false, wedges = [], big = false, nums = [], bands = false }) => {
  const c = document.createElement("canvas"); c.width = 1200; c.height = 900; const g = c.getContext("2d");
  g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 1200, 900);
  const gr = g.createLinearGradient(0, 0, 1200, 0); gr.addColorStop(0, "rgba(0,0,0,0.18)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1200, 900);
  if (box) { g.fillStyle = "#f2b872"; g.fillRect(70, 40, 1060, 150); g.fillStyle = "#c9c9c9"; g.fillRect(70, 230, 760, 9); } /* un encadré coloré, et une bande grise fine sous le titre */
  if (text) { g.fillStyle = "#333"; g.font = "28px sans-serif"; g.fillText("Calcule la mesure de l'angle. Justifie ta réponse.", 90, 90); g.fillText("Exercice 24 : les droites sont sécantes.", 90, 140); }
  if (bands) { g.fillStyle = "#c9c9c9"; for (let y = 50; y < 230; y += 34) g.fillRect(60, y, 700, 14); } /* des lignes surlignées en gris, épaisses */
  if (checker) for (let x = 0; x < 1200; x += 40) for (let y = 0; y < 900; y += 40) if ((x + y) / 40 % 2) { g.fillStyle = "#dcdcdc"; g.fillRect(x, y, 40, 40); } /* le damier gris d'une image « transparente » */
  for (const [cx, cy, r, a0, a1, col] of wedges) { g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a0, a1); g.closePath(); g.fill(); } /* angles coloriés */
  if (grid) { g.lineWidth = 2; g.strokeStyle = "rgb(150,150,150)"; for (let x = 105; x < 1200; x += 90) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 900); g.stroke(); } for (let y = 45; y < 900; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(1200, y); g.stroke(); } } /* un quadrillage gris, comme sur une fiche */
  g.strokeStyle = "#222"; g.lineWidth = 3; for (const pl of sq) { g.beginPath(); pl.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } /* le petit carré d'un angle droit */
  g.strokeStyle = "#222"; g.lineWidth = lw; g.lineCap = "round";
  for (const [x1, y1, x2, y2] of lines) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  for (const [t, x, y, col] of nums) { g.fillStyle = col; g.font = "bold 66px serif"; g.fillText(t, x, y); } /* les mesures du livre, collées aux traits */
  g.fillStyle = "#222"; g.font = `bold ${big ? 80 : 40}px serif`; for (const [t, x, y] of letters) g.fillText(t, x, y);
  return new Promise(res => c.toBlob(b => { window.__trPick = b; res(); }, "image/jpeg", 0.9));
};
/* 3 droites par C = (600, 470), à 20°, 75° et 140° */
const C3 = [600, 470], A3 = [20, 75, 140], ray = (c, a, r) => [c[0] + r * Math.cos(a * RADD), c[1] - r * Math.sin(a * RADD)];
const TROIS = A3.map(a => [...ray(C3, a, -380), ...ray(C3, a, 380)].map(Math.round));
const TRI = { E: [260, 760], F: [980, 700], G: [560, 260] };

(async () => {
  const b = await chromium.launch();
  try {
  for (const [tag, dev] of [["414", devices["iPhone XR"]], ["320", { ...devices["iPhone SE"], viewport: { width: 320, height: 568 } }]]) {
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: SHOT ? 2 : 1 }), p = await ctx.newPage();
    p.on("pageerror", e => errs.push(tag + " " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push(tag + " " + m.text()); });
    await p.goto(URL0); await p.waitForTimeout(500);
    const cdp = await ctx.newCDPSession(p);
    const T = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i })) });
    let taps = 0;
    const tap = async q => { taps++; await T("touchStart", [q]); await T("touchEnd", []); await p.waitForTimeout(140); };
    const btn = async sel => { taps++; await p.locator(sel).first().tap(); await p.waitForTimeout(160); };
    const drag = async (a, z, n = 12) => { await T("touchStart", [a]); for (let i = 1; i <= n; i++) { await T("touchMove", [{ x: a.x + (z.x - a.x) * i / n, y: a.y + (z.y - a.y) * i / n }]); await p.waitForTimeout(16); } await T("touchEnd", []); await p.waitForTimeout(220); };
    const hint = async () => (await p.locator("#hint").textContent()).trim().replace(/\n/g, " ");
    const toolOn = () => p.evaluate(() => document.querySelector('[data-tool][aria-pressed="true"]').dataset.tool);
    const onScr = ([px, py]) => p.evaluate(([px, py]) => { const ph = __api.F.ph, r0 = document.querySelector("#board").getBoundingClientRect();
      const s = __api.scr(ph.x + px / 1200 * ph.w, ph.y + ph.h - py / 900 * ph.h); return { x: s.x + r0.left, y: s.y + r0.top }; }, [px, py]);
    const pts = () => p.evaluate(() => { const r0 = document.querySelector("#board").getBoundingClientRect(); return __proto.last.sc.pts.map(q => ({ n: q.n, x: q.x + r0.left, y: q.y + r0.top })); });
    const nearest = async s => { let best = null; for (const q of await pts()) { const d = Math.hypot(q.x - s.x, q.y - s.y); if (!best || d < best.d) best = { ...q, d }; } return best; };
    const shot = async n => { if (SHOT) await p.screenshot({ path: `${SHOT}/e2b-${tag}-${n}.png` }); };
    /* une photo, de la feuille vide jusqu'aux traits repérés */
    const photo = async page => {
      await p.locator("#menu").tap(); await p.locator('[data-fig="vide"]').tap(); await p.waitForTimeout(150);
      await p.evaluate(makePage, page); taps = 0;
      await btn("#start [data-photo=cam]"); await p.waitForSelector(".ph-crop"); await p.waitForTimeout(250);
      const t0 = Date.now(); await btn('.ph-crop [data-ph="all"]');
      await p.waitForFunction(() => !/Je cherche/.test(document.querySelector("#hint").textContent), null, { timeout: 8000 }); await p.waitForTimeout(150);
      return Date.now() - t0;
    };

    /* 0. Segment / Droite : la consigne dit la différence (retour : « perdu entre segment et droite ») */
    await p.locator('#bar [data-tool="seg"]').tap(); const hs = await hint();
    await p.locator('#bar [data-tool="line"]').tap(); const hl = await hint();
    ok(/s'arrête aux 2 points/.test(hs) && /continue des 2 côtés/.test(hl), `${tag} px : Segment : « ${hs} » ; Droite : « ${hl} »`);
    await p.locator('#bar [data-tool="move"]').tap();
    ok(!(await phOn(p)), `${tag} px : pas de photo : pas de bouton 📷`);

    /* 1. le triangle EFG, avec du texte au-dessus : 3 traits repérés, sommets sur ceux de la photo, puis les lettres du livre */
    const ms = await photo({ lines: [[...TRI.E, ...TRI.F], [...TRI.F, ...TRI.G], [...TRI.G, ...TRI.E]], letters: [["E", 205, 800], ["F", 995, 735], ["G", 545, 235]] });
    let fig = await p.evaluate(() => ({ P: __api.F.P.map(q => q.n + q.t).join(" "), L: __api.F.L.map(l => l.k).join(" ") }));
    ok(fig.L === "seg seg seg" && fig.P.split(" ").length === 3, `${tag} px : triangle : 3 segments et 3 points repérés tout seuls (${fig.P} ; ${fig.L})`);
    ok(ms < 4000, `${tag} px : repérés en ${ms} ms (photo comprise)`);
    const h1 = await hint();
    ok(/3 traits repassés/.test(h1) && /lettres lues/.test(h1) && !/[↶↷]/.test(h1) && /Annuler/.test(await p.locator('#hint [data-act="undo"]').textContent()) && /Un trait qui manque/.test(await p.locator('#hint [data-act="miss"]').textContent()) && await toolOn() === "name", `${tag} px : la consigne : « ${h1} » ; l'outil Renommer est prêt`);
    let far = 0; const map = {};
    for (const n of "EFG") { const s = await onScr(TRI[n]), q = await nearest(s); far = Math.max(far, q.d); map[n] = q.n; }
    ok(far < 4, `${tag} px : chaque point repéré est sur un sommet de la photo (écart ${far.toFixed(1)} px à l'écran)`);
    await shot("1-repere");
    /* les lettres du livre : lues sur la photo (étape 2 du 9 décembre), rien à toucher */
    fig = await p.evaluate(() => ({ P: __api.F.P.map(q => q.n).sort().join(""), L: __api.F.L.map(l => [l.p, l.q].sort().join("")).sort().join(" "), unk: document.querySelectorAll("#board circle.unk").length }));
    ok(fig.P === "EFG" && fig.L === "EF EG FG" && !fig.unk, `${tag} px : le triangle EFG avec les lettres du livre, lues sur la photo (${fig.P} ; ${fig.L})`);
    ok(taps <= 3, `${tag} px : de la feuille vide au triangle EFG nommé : ${taps} touchers (3 au plus ; avant la lecture des lettres : 8 ; à la main : 11)`);
    const ang = await p.evaluate(() => Object.fromEntries(__proto.last.at.filter(a => "EFG".includes(a.v) && a.span < 180).map(a => [a.v, a.val])));
    const truth = v => { const o = Object.keys(TRI).filter(k => k !== v), V = TRI[v], a1 = Math.atan2(TRI[o[0]][1] - V[1], TRI[o[0]][0] - V[0]), a2 = Math.atan2(TRI[o[1]][1] - V[1], TRI[o[1]][0] - V[0]); let d = Math.abs(a1 - a2) / RADD; return d > 180 ? 360 - d : d; };
    const dE = Math.max(...["E", "F", "G"].map(v => Math.abs(ang[v] - truth(v))));
    ok(dE <= 2 && ang.E + ang.F + ang.G === 180, `${tag} px : ses angles sont ceux de la photo à ${dE.toFixed(1)}° près (E ${ang.E}°, F ${ang.F}°, G ${ang.G}° : 180°)`);
    /* une lettre déjà prise : les 2 points échangent */
    const eS = (await pts()).find(x => x.n === "E"); await tap(eS); await p.waitForTimeout(420);
    const used = await p.$$eval("#ren-chips button.used", bs => bs.map(b => b.textContent).join(""));
    await btn('#ren-chips button:text-is("F")');
    const sw = await p.evaluate(() => __proto.last.sc.pts.map(q => q.n + Math.round(q.x)).join(" ")), hsw = await hint(), fS = (await pts()).find(x => x.n === "F");
    ok(used === "FG" && /échangé/.test(hsw) && Math.hypot(fS.x - eS.x, fS.y - eS.y) < 2, `${tag} px : F et G en pointillés ; E touché puis F : les 2 points échangent leur lettre (« ${hsw} »)`);
    await p.locator("#undo").tap(); await p.waitForTimeout(200);

    /* 2. Bouger : toucher un trait le choisit ; ses 2 points se glissent : il tourne (retour : « ouvrir ou fermer l'angle de cette droite ») */
    await p.locator('#bar [data-tool="move"]').tap(); await p.waitForTimeout(100);
    let P = Object.fromEntries((await pts()).map(q => [q.n, q]));
    await tap({ x: (P.E.x + P.F.x) / 2, y: (P.E.y + P.F.y) / 2 });
    const hm = await hint(), foc = await p.evaluate(() => document.querySelectorAll("#board circle.focus").length), selL = await p.evaluate(() => !!document.querySelector("#board .selL"));
    ok(/\[EF\]|\[FE\]/.test(hm) && /Glisse/.test(hm) && /tourne/.test(hm) && foc === 2 && selL, `${tag} px : toucher le segment [EF] le choisit, ses 2 points sont montrés (« ${hm} »)`);
    const aG0 = await p.evaluate(() => __proto.last.at.find(a => a.v === "E" && a.span < 180).val);
    await drag(P.F, { x: P.F.x, y: P.F.y + 40 });
    P = Object.fromEntries((await pts()).map(q => [q.n, q]));
    const aG1 = await p.evaluate(() => __proto.last.at.find(a => a.v === "E" && a.span < 180).val);
    ok(aG1 !== aG0 && Math.abs(P.F.y - (fS.y + 40)) < 45, `${tag} px : glisser F : le segment tourne autour de E, l'angle en E passe de ${aG0}° à ${aG1}°`);
    await p.locator("#undo").tap(); await p.waitForTimeout(200);
    const aG2 = await p.evaluate(() => __proto.last.at.find(a => a.v === "E" && a.span < 180).val);
    ok(aG2 === aG0, `${tag} px : ↶ remet l'angle (${aG2}°)`);
    /* un point pas choisi ne bouge pas (la feuille bouge) */
    await tap({ x: 10, y: 300 }); P = Object.fromEntries((await pts()).map(q => [q.n, q]));
    const g0 = P.G, gm0 = await p.evaluate(() => JSON.stringify(__api.F.P)); await drag(P.G, { x: P.G.x + 30, y: P.G.y }); P = Object.fromEntries((await pts()).map(q => [q.n, q]));
    ok(Math.abs(P.G.x - g0.x - 30) < 4 && gm0 === (await p.evaluate(() => JSON.stringify(__api.F.P))), `${tag} px : rien de choisi : glisser G déplace la feuille (pas de point bougé sans le vouloir)`);
    await shot("2-trait-choisi");

    /* 3. 📷 en haut : cacher, montrer */
    ok(await phOn(p), `${tag} px : avec une photo : un bouton 📷 (en haut, ou dans ⋯ sur téléphone)`);
    await phOpen(p); await p.waitForTimeout(80); await shot("3-menu-photo");
    await p.locator("#ph-hide").tap(); await p.waitForTimeout(200);
    const hid = await p.evaluate(() => ({ im: !!document.querySelector("#board image"), col: [...document.querySelectorAll("#board line, #board path")].map(e => e.getAttribute("stroke")).filter(Boolean), P: __api.F.P.length }));
    ok(!hid.im && hid.P === 3 && !hid.col.includes("#1d4fd8") && /Montrer/.test(await hint()), `${tag} px : « Cacher la photo » : la figure seule, en noir (« ${await hint()} »)`);
    await phOpen(p); await p.waitForTimeout(80);
    ok(/Montrer la photo/.test(await p.locator("#ph-hide").textContent()) && await p.locator("#m-pale").isHidden(), `${tag} px : le bouton dit maintenant « Montrer la photo » (et « plus pâle » n'est pas proposé)`);
    await p.locator("#ph-hide").tap(); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !!document.querySelector("#board image")), `${tag} px : « Montrer la photo » : elle revient`);
    await p.reload(); await p.waitForTimeout(800);
    ok(await p.evaluate(() => !!document.querySelector("#board image") && __api.F.P.length === 3), `${tag} px : après rechargement : la photo et la figure`);

    /* 4. « Repérer les traits » sur une photo déjà là (sans figure : ↶ d'abord) */
    await p.locator("#menu").tap(); await p.locator('[data-fig="vide"]').tap(); await p.waitForTimeout(150);
    await photo({ lines: TROIS, letters: [["J", 625, 450]] });
    await p.locator("#undo").tap(); await p.waitForTimeout(150);
    ok(await p.evaluate(() => __api.F.P.length === 0 && !!__api.F.ph) && /Les remettre/.test(await hint()), `${tag} px : Annuler : rien de repassé, la photo reste, la consigne propose « Les remettre » (« ${(await hint()).replace(/\n/g, " ")} »)`);
    await p.locator("#redo").tap(); await p.waitForTimeout(150);
    ok(await p.evaluate(() => __api.F.P.length > 0 && __api.F.L.length === 3) && /Remis/.test(await hint()), `${tag} px : ↷ : le repassage revient (on peut changer d'avis)`);
    await p.locator("#undo").tap(); await p.waitForTimeout(150);
    await phOpen(p); await p.locator("#ph-det").tap();
    await p.waitForFunction(() => /repassé/.test(document.querySelector("#hint").textContent), null, { timeout: 8000 }).catch(() => {});
    /* 3 droites par un point : elles passent EXACTEMENT par lui (le point d'après E1), et les angles sont ceux de la photo */
    const t3 = await p.evaluate(() => { const sc = __proto.last.sc, c = __api.F.P.filter(q => sc.lines.filter(L => L.on.includes(q.n)).length === 3); return { nL: __api.F.L.length, c: c.map(q => q.n + q.t) }; });
    ok(t3.nL === 3 && t3.c.length === 1, `${tag} px : « 📷 → Repérer les traits » : 3 traits, qui passent tous exactement par le même point (${t3.c.join()})`);
    const cS = await onScr(C3), cq = await nearest(cS);
    const a3 = await p.evaluate(v => __proto.last.at.filter(a => a.v === v && a.span < 180).map(a => a.val).sort((x, y) => x - y), cq.n);
    const want3 = [55, 55, 60, 60, 65, 65];
    ok(cq.d < 4 && a3.length === 6 && a3.every((v, i) => Math.abs(v - want3[i]) <= 2) && a3.reduce((s, v) => s + v, 0) === 360, `${tag} px : autour de ${cq.n} (à ${cq.d.toFixed(1)} px du point de la photo) : ${a3.join(", ")}° (attendu ${want3.join(", ")}°, 360° en tout)`);
    await shot("4-trois-droites");
    /* la figure reste juste quand on bouge : choisir un trait, glisser un de ses points : les 3 traits passent encore par le même point */
    const moveLine = async lid => { await p.locator('#bar [data-tool="move"]').tap(); await p.waitForTimeout(80);
      const L = await p.evaluate(id => __api.F.L.find(l => l.id === id), lid), Q0 = await pts(), a = Q0.find(q => q.n === L.p), z = Q0.find(q => q.n === L.q);
      /* un endroit du trait loin de tout point (sinon on toucherait le point) */
      let at = null, bd = 0; const TX = await p.evaluate(() => [...document.querySelectorAll("#board text, .ov-labs text, .badge")].map(e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
      for (let t = 0.1; t <= 0.9; t += 0.05) { const c = { x: a.x + t * (z.x - a.x), y: a.y + t * (z.y - a.y) }, d = Math.min(...Q0.map(q => Math.hypot(q.x - c.x, q.y - c.y)), ...TX.map(q => Math.hypot(q.x - c.x, q.y - c.y) + 6)); if (d > bd) { bd = d; at = c; } }
      await tap(at); await p.waitForTimeout(450); const Q = Object.fromEntries((await pts()).map(q => [q.n, q])), h = await hint();
      const ends = await p.evaluate(() => [...document.querySelectorAll("#board circle.focus")].length);
      const free = await p.evaluate(id => { const L = __api.F.L.find(l => l.id === id); return [L.q, L.p].find(n => { const P = __api.F.P.find(q => q.n === n); return P.t === "f" || P.t === "o"; }); }, lid);
      if (free) await drag(Q[free], { x: Q[free].x + 40, y: Q[free].y - 12 }); return { ends, free, h }; };
    const lid3 = await p.evaluate(() => (__api.F.L.find(L => L.via) || __api.F.L[0]).id);
    const mv3 = await moveLine(lid3);
    ok(new RegExp("tourne autour de " + t3.c[0].slice(0, -1)).test(mv3.h), `${tag} px : la droite qui passe par le croisement : la consigne dit autour de quoi elle tourne (« ${mv3.h} »)`);
    const t3b = await p.evaluate(() => { const sc = __proto.last.sc; return __api.F.P.filter(q => sc.lines.filter(L => L.on.includes(q.n)).length === 3).map(q => q.n); });
    ok(mv3.free && t3b.length === 1 && t3b[0] === t3.c[0].slice(0, -1), `${tag} px : un trait choisi, ${mv3.free} glissé : les 3 traits passent encore exactement par ${t3b.join()} (la figure reste juste)`);

    /* 4 bis. #16 (retour du 10 décembre : « je n'arrive pas à enlever tes traits bleus », « la figure n'a pas été reproduite ») */
    { const F0 = await p.evaluate(() => JSON.stringify({ P: __api.F.P.map(q => q.n), L: __api.F.L.length, k: __api.F.ph.k }));
      /* repérer encore : les traits remplacent ceux déjà repassés (pas 2 fois l'un sur l'autre) */
      await phOpen(p); await p.locator("#ph-det").tap(); await p.waitForFunction(() => /repassé/.test(document.querySelector("#hint").textContent), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(150);
      ok(await p.evaluate(() => __api.F.L.length) === 3, `${tag} px : #16 : « Repérer les traits » une 2e fois : toujours 3 traits (pas 6 l'un sur l'autre)`);
      /* 📷 → « Effacer les traits » : la photo seule ; Annuler les remet */
      await phOpen(p); const clr = await p.locator("#ph-clr").isVisible(); if (clr) { await p.locator("#ph-clr").tap(); await p.waitForTimeout(200); }
      ok(clr && await p.evaluate(() => __api.F.L.length === 0 && __api.F.P.length === 0 && !!__api.F.ph) && /Traits effacés/.test(await hint()), `${tag} px : #16 : 📷 → « Effacer les traits » : la photo seule (« ${await hint()} »)`);
      await p.locator("#hint button", { hasText: "Les remettre" }).tap(); await p.waitForTimeout(200);
      ok(await p.evaluate(() => __api.F.L.length) === 3, `${tag} px : #16 : « Les remettre » : les 3 traits reviennent`);
      /* une nouvelle photo sur une figure déjà là = un nouvel exercice : l'ancienne figure n'est pas mélangée, Annuler la remet */
      await p.evaluate(makePage, { lines: [[...TRI.E, ...TRI.F], [...TRI.F, ...TRI.G], [...TRI.G, ...TRI.E]] });
      await p.locator("#menu").tap(); await p.waitForTimeout(120); await p.locator("#menu-list [data-photo=cam]").tap(); await p.waitForSelector(".ph-crop"); await p.waitForTimeout(250);
      await p.locator('.ph-crop [data-ph="all"]').tap(); await p.waitForFunction(() => !/Je cherche/.test(document.querySelector("#hint").textContent), null, { timeout: 8000 }); await p.waitForTimeout(200);
      const nw = await p.evaluate(() => ({ L: __api.F.L.length, P: __api.F.P.length, k: __api.F.ph.k }));
      ok(nw.L === 3 && nw.P === 3 && nw.k !== JSON.parse(F0).k, `${tag} px : #16 : nouvelle photo sur la figure : le triangle seul (${nw.L} traits, ${nw.P} points), l'ancienne figure n'est pas mélangée`);
      for (let i = 0; i < 2; i++) { await p.locator("#undo").tap(); await p.waitForTimeout(150); }
      ok(await p.evaluate(() => JSON.stringify({ P: __api.F.P.map(q => q.n), L: __api.F.L.length, k: __api.F.ph.k })) === F0, `${tag} px : #16 : Annuler 2 fois : l'ancienne figure et sa photo reviennent`); }

    /* 5. parallèles + sécante : 2 croisements, les angles correspondants égaux comme sur la photo */
    await photo({ lines: [[100, 330, 1100, 330], [100, 680, 1100, 680], [420, 190, 820, 820]] });
    const pr = await p.evaluate(() => { const sc = __proto.last.sc, xs = __api.F.P.filter(q => sc.lines.filter(L => L.on.includes(q.n)).length === 2);
      return { nL: __api.F.L.length, xs: xs.map(q => q.n), at: xs.map(q => __proto.last.at.filter(a => a.v === q.n && a.span < 180).map(a => a.val).sort((x, y) => x - y)) }; });
    const w5 = Math.round(Math.atan2(630, 400) / RADD);
    ok(pr.nL === 3 && pr.xs.length === 2 && pr.at.every(a => a.length === 4 && Math.abs(a[0] - w5) <= 2 && a[0] + a[3] === 180) && pr.at[0][0] === pr.at[1][0],
      `${tag} px : parallèles + sécante : 3 traits, 2 croisements (${pr.xs.join(", ")}), angles ${pr.at.map(a => a.join("/")).join(" et ")} (photo : ${w5}° et ${180 - w5}°)`);

    /* on fait tourner la sécante : elle passe encore par ses 2 croisements, les angles correspondants restent égaux */
    const sec = await p.evaluate(xs => __api.F.L.find(L => xs.every(x => __proto.last.sc.lines.find(m => m.id === L.id).on.includes(x))).id, pr.xs);
    const mv5 = await moveLine(sec);
    const pr2 = await p.evaluate(xs => xs.map(x => ({ n: __proto.last.sc.lines.filter(L => L.on.includes(x)).length, a: __proto.last.at.filter(a => a.v === x && a.span < 180).map(a => a.val).sort((u, v) => u - v)[0] })), pr.xs);
    ok(mv5.free && pr2.every(q => q.n === 2) && pr2[0].a === pr2[1].a && pr2[0].a !== pr.at[0][0], `${tag} px : la sécante tourne (${mv5.free} glissé) : elle passe encore par ${pr.xs.join(" et ")}, angles ${pr2.map(q => q.a).join(" et ")}° (égaux)`);

    /* 6. une figure sous un encadré coloré : le bord de l'encadré n'est pas un trait */
    await photo({ box: true, lines: [[200, 780, 1000, 780], [200, 780, 720, 400]] });
    const bx = await p.evaluate(() => __api.F.L.length);
    ok(bx === 2, `${tag} px : sous un encadré coloré : 2 traits repérés (le bord de l'encadré, la bande grise et le texte ne comptent pas) (${bx})`);

    /* 6 bis. des lignes surlignées en gris (bandes épaisses, plus d'encre que la figure) : elles ne changent pas l'épaisseur des traits attendue */
    await photo({ bands: true, text: false, lines: [[200, 780, 1000, 780], [200, 780, 720, 400]] });
    const bd6 = await p.evaluate(() => __api.F.L.length);
    ok(bd6 === 2, `${tag} px : à côté de bandes grises épaisses : 2 traits repérés (${bd6})`);

    /* 7. une page sans figure : rien de repassé, on décalque à la main */
    await photo({ lines: [] });
    const h7 = await hint();
    ok(await p.evaluate(() => __api.F.L.length === 0) && /pas trouvé/.test(h7) && /Décalque/.test(h7) && await toolOn() === "seg", `${tag} px : page sans figure : « ${h7} », l'outil Segment est prêt`);

    /* 8. angle droit codé sur la photo (petit carré) : un angle droit connu de la figure, avec son petit carré */
    const RT = { A: [300, 750], B: [950, 750], C: [300, 300] };
    await photo({ lines: [[...RT.A, ...RT.B], [...RT.B, ...RT.C], [...RT.C, ...RT.A]], sq: [[[345, 750], [345, 705], [300, 705]]] });
    const sAq = await nearest(await onScr(RT.A)), sBq = await nearest(await onScr(RT.B)), sCq = await nearest(await onScr(RT.C));
    const r8 = await p.evaluate(v => ({ val: Object.entries(__api.F.val || {}), sq: [...document.querySelectorAll("#board path.sq, svg path.sq")].map(e => e.dataset.key) }), sAq.n);
    ok(r8.val.length === 1 && r8.val[0][1] === 90 && r8.val[0][0].startsWith(sAq.n + "|") && r8.sq.includes(r8.val[0][0]) && /angle droit/.test(await hint()),
      `${tag} px : le petit carré de la photo : l'angle droit en ${sAq.n} est connu (90°) et codé par un petit carré (« ${await hint()} »)`);
    await shot("8-angle-droit");

    /* 9. taper la mesure du livre : toucher la mesure, le clavier, OK ; « ? » ; Enlever ; ↶ ; 180 refusé avec la raison ; rechargement */
    await p.locator('#bar [data-tool="move"]').tap(); await p.waitForTimeout(120);
    const kB = await p.evaluate(v => __proto.last.at.find(a => a.v === v && a.span < 90).key, sBq.n);
    const lab = async () => p.evaluate(k => { const t = document.querySelector(`text.meas[data-key="${CSS.escape(k)}"]`); if (!t) return null; const r = t.getBoundingClientRect(); return { t: t.textContent, c: t.getAttribute("class"), x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, kB);
    /* la mesure cachée faute de place (320 px) : toucher le sommet montre ses angles, comme le ferait l'adulte */
    const openVal = async () => { let l = await lab(); if (!l) { await tap(await nearest(await onScr(RT.B))); await p.waitForTimeout(500); l = await lab(); } await tap(l); await p.waitForTimeout(450); return l; };
    const key = async k => { await p.locator(`#val-keys [data-k="${k}"]`).tap(); await p.waitForTimeout(60); };
    const l0 = await openVal();
    const vr = await p.evaluate(() => { const f = document.querySelector("#val"), r = f.getBoundingClientRect(); return { open: !f.hidden, r: { l: r.left, t: r.top, rr: r.right, b: r.bottom }, W: innerWidth, H: innerHeight, read: document.querySelector("#val-r").textContent }; });
    const vB = await nearest(await onScr(RT.B));
    ok(vr.open && vr.read === l0.t && vr.r.l >= 0 && vr.r.rr <= vr.W && vr.r.t >= 0 && vr.r.b <= vr.H && !(vB.x > vr.r.l && vB.x < vr.r.rr && vB.y > vr.r.t && vB.y < vr.r.b),
      `${tag} px : toucher la mesure ${l0.t} ouvre « la mesure du livre » : dans l'écran, sans cacher le sommet ${sBq.n} (sur la figure : ${vr.read})`);
    await key("3"); await key("7"); await p.locator("#val button[type=submit]").tap(); await p.waitForTimeout(200);
    const l1 = await lab(), v1 = await p.evaluate(k => __api.F.val[k], kB);
    ok(v1 === 37 && l1.t === "37°" && /k-a/.test(l1.c) && await p.locator("#val").isHidden() && /37°/.test(await hint()), `${tag} px : 3, 7, OK : l'angle porte 37° en orange (la mesure du livre) (« ${await hint()} »)`);
    await openVal(); await key("?"); await p.waitForTimeout(150);
    const l2 = await lab();
    ok(l2.t.includes("?") && /k-c/.test(l2.c) && !(await p.evaluate(k => k in (__api.F.val || {}), kB)), `${tag} px : « ? » : l'angle est à trouver (${l2.t})`);
    /* T5 : toucher le « ? », c'est la fenêtre de la réponse de l'élève (pas « Enlever ») ; l'adulte enlève par la fenêtre de la mesure du livre */
    await openVal(); ok(/ta réponse/.test(await p.locator("#val label").innerText()) && await p.locator("#val-del").isHidden(), `${tag} px : toucher le « ? » : « ta réponse » (l'élève), pas « Enlever »`);
    await p.locator("#val-x").tap(); await p.waitForTimeout(450);
    await p.evaluate(k => __api.valOpen([...__proto.last.at].find(a => a.key === k), true), kB); await p.waitForTimeout(450); await p.locator("#val-del").tap(); await p.waitForTimeout(150);
    const l3 = await lab();
    /* (la figure avait tourné jusqu'à 37° pour le livre : elle garde cette forme, la mesure redevient celle qu'on lit, sans couleur) */
    ok(l3.t === "37°" && !/k-[abc]\b/.test(l3.c), `${tag} px : « Enlever » : la mesure lue sur la figure revient, sans couleur (${l3.t} : la figure avait pris la mesure du livre)`);
    await p.locator("#undo").tap(); await p.waitForTimeout(150);
    ok((await lab()).t.includes("?"), `${tag} px : ↶ : le « ? » revient`);
    await openVal(); await key("1"); await key("8"); await key("0"); await p.locator("#val button[type=submit]").tap(); await p.waitForTimeout(150);
    const m180 = await p.locator("#val-msg").textContent();
    ok(await p.locator("#val").isVisible() && /180/.test(m180), `${tag} px : 180 : la fenêtre reste, elle dit pourquoi (« ${m180} »)`);
    await shot("9-mesure");
    await key("<"); await key("<"); await key("<"); await key("4"); await key("2"); await p.locator("#val button[type=submit]").tap(); await p.waitForTimeout(150);
    await p.reload(); await p.waitForTimeout(800);
    ok((await lab())?.t === "42°", `${tag} px : après rechargement : 42° (la mesure du livre est gardée)`);

    /* 10. « + Un trait qui manque » : la photo n'a que 2 côtés repérés ; on ajoute le 3e, accroché aux points bleus */
    await photo({ lines: [[...RT.A, ...RT.B], [...RT.C, ...RT.A]] });
    const n10 = await p.evaluate(() => ({ P: __api.F.P.length, L: __api.F.L.length }));
    await btn('#hint [data-act="miss"]');
    const h10 = await hint();
    ok(n10.L === 2 && await toolOn() === "seg" && /trait qui manque/.test(h10) && /2 bouts/.test(h10), `${tag} px : « + Un trait qui manque » : l'outil Segment, la figure reste (« ${h10} »)`);
    await tap(await nearest(await onScr(RT.B))); await tap(await nearest(await onScr(RT.C)));
    const n10b = await p.evaluate(() => ({ P: __api.F.P.length, L: __api.F.L.length }));
    ok(n10b.L === 3 && n10b.P === n10.P, `${tag} px : le 3e côté est ajouté, accroché aux 2 points bleus (${n10b.P} points, ${n10b.L} traits)`);

    /* 11. un quadrillage gris (fiche) : seuls les 3 traits noirs */
    await photo({ grid: true, lines: [[600, 150, 612, 800], [300, 200, 900, 650], [300, 650, 900, 210]] });
    const g11 = await p.evaluate(() => __api.F.L.length);
    ok(g11 === 3, `${tag} px : sur un quadrillage : 3 traits repérés, le quadrillage ne compte pas (${g11})`);

    /* 12. des côtés qui dépassent un peu des sommets (dessin à la main) : pas de point en trop */
    const ov = (a, z, e) => { const d = Math.hypot(z[0] - a[0], z[1] - a[1]), u = [(z[0] - a[0]) / d, (z[1] - a[1]) / d]; return [a[0] - e * u[0], a[1] - e * u[1], z[0] + e * u[0], z[1] + e * u[1]].map(Math.round); };
    await photo({ lines: [ov(TRI.E, TRI.F, 28), ov(TRI.F, TRI.G, 28), ov(TRI.G, TRI.E, 28)], letters: [["E", 205, 800], ["F", 995, 735], ["G", 545, 235]] });
    const o12 = await p.evaluate(() => ({ P: __api.F.P.length, L: __api.F.L.length }));
    ok(o12.P === 3 && o12.L === 3, `${tag} px : côtés qui dépassent des sommets : ${o12.P} points, ${o12.L} traits (3 et 3 attendus)`);

    /* 13. l'étoile d'un site (retour du 8 décembre, photo d'écran) : traits épais, fond en damier, angles coloriés, grandes lettres */
    const ST = { A: [330, 150], B: [870, 150], E: [150, 760], D: [600, 760], C: [1050, 760] }, at2 = (P, Q) => Math.atan2(Q[1] - P[1], Q[0] - P[0]);
    const wd = (V, P, Q, col) => { let a0 = at2(V, P), a1 = at2(V, Q); if (((a1 - a0) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) > Math.PI) [a0, a1] = [a1, a0]; return [...V, 190, a0, a1, col]; };
    await photo({ text: false, checker: true, lw: 13, big: true, lines: [[...ST.A, ...ST.D], [...ST.A, ...ST.C], [...ST.B, ...ST.E], [...ST.B, ...ST.D], [...ST.E, ...ST.C]],
      wedges: [wd(ST.A, ST.D, ST.C, "#5f8f4e"), wd(ST.B, ST.E, ST.D, "#5f8f4e"), wd(ST.E, ST.C, ST.B, "#6fa8dc"), wd(ST.C, ST.A, ST.E, "#6fa8dc"), wd(ST.D, ST.A, ST.B, "#e06666")],
      letters: [["A", 250, 120], ["B", 890, 120], ["E", 70, 840], ["D", 570, 860], ["C", 1080, 840]],
      nums: [["24°", 380, 400, "#2f5f2a"], ["26°", 700, 400, "#2f5f2a"], ["45°", 280, 735, "#3d7cc9"], ["43°", 820, 735, "#3d7cc9"], ["?", 585, 640, "#d03b3b"]] });
    const st = await p.evaluate(() => ({ P: __api.F.P.length, L: __api.F.L.length }));
    ok(st.L === 5 && st.P === 8, `${tag} px : étoile d'un site (traits épais, damier, angles coloriés) : ${st.L} traits, ${st.P} points (5 et 8 attendus)`);
    await shot("13-etoile");
    await ctx.close();
  }
  } catch (e) { ok(false, "le test s'est arrêté : " + e.message.split("\n")[0]); }
  await b.close();
  console.log(R.join("\n")); console.log(errs.length ? "Erreurs de la page :\n" + errs.join("\n") : "Aucune erreur dans la page.");
  console.log(`${R.filter(r => r.startsWith("OK")).length}/${R.length} OK`);
})();
