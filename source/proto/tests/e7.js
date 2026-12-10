/* T4 : les 3 temps (1 Figure · 2 Énoncé · 3 Chercher), dans l'appli seulement (le guide est branché : __api.guideBtn).
   Depuis source/proto : NODE_PATH=$(npm root -g) node tests/e7.js ; SHOT=dossier pour les captures.
   À 414 et 320 px, au doigt. Chemins : feuille vide = temps 1 ; « Figure finie » ; « Une mesure » (angle touché → clavier → 35 → OK) ;
   « Parallèles » (un point refusé avec la raison, 2 droites) ; Annuler pendant un choix ; « L'angle cherché » → temps 3 et « Aide-moi à trouver » ;
   replier / déplier ; revenir au temps 2 ; rechargement ; rien dans le Tableau seul ; la figure jamais sous le panneau ; touchers et mots comptés. */
const { chromium, devices } = require("playwright");
const path = require("path");
const URL0 = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const SHOT = process.env.SHOT || "";
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };
/* l'exercice du livre : (d) // (d'), une sécante qui les coupe en G et H */
const PAR = { P: [{ n: "~1", t: "f", x: 0, y: 1 }, { n: "~2", t: "f", x: 8, y: 1.5 }, { n: "~3", t: "f", x: 0.3, y: 4.5 }, { n: "~4", t: "f", x: 8.3, y: 5 },
  { n: "~5", t: "f", x: 2.6, y: -1 }, { n: "~6", t: "f", x: 5.4, y: 7 }, { n: "G", t: "x", a: "l1", b: "l3" }, { n: "H", t: "x", a: "l2", b: "l3" }],
  L: [{ id: "l1", k: "line", p: "~1", q: "~2", nm: "d" }, { id: "l2", k: "line", p: "~3", q: "~4", nm: "d'" }, { id: "l3", k: "line", p: "~5", q: "~6" }], mk: {}, all: false };
const VIDE = { P: [], L: [], mk: {}, all: false };
(async () => {
  const b = await chromium.launch();
  try {
  for (const [tag, dev] of [["414", devices["iPhone XR"]], ["320", { ...devices["iPhone SE"], viewport: { width: 320, height: 568 } }]]) {
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: SHOT ? 2 : 1 }), p = await ctx.newPage();
    p.on("pageerror", e => errs.push(tag + " " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push(tag + " " + m.text()); });
    await p.goto(URL0); await p.waitForTimeout(500);
    const cdp = await ctx.newCDPSession(p);
    const T = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i })) });
    const tap = async q => { await T("touchStart", [q]); await T("touchEnd", []); await p.waitForTimeout(200); };
    const hint = async () => (await p.locator("#hint").textContent()).trim().replace(/\n/g, " ");
    /* à chaque capture : un élément marqué caché (attribut hidden) ne se voit pas (leçon du 10 décembre : #sum.tp{display:flex} passait devant) */
    const leak = [];
    const shot = async n => { leak.push(...(await p.evaluate(() => [...document.querySelectorAll("[hidden]")].filter(e => e.getClientRects().length).map(e => "#" + (e.id || e.className)))).map(x => n + " " + x));
      if (SHOT) await p.screenshot({ path: `${SHOT}/e7-${tag}-${n}.png` }); };
    const load = async (f, guide = true) => { await p.evaluate(([f, g]) => { __api.F = JSON.parse(JSON.stringify(f)); __api.fitAll(false); __api.setTool("move"); __api.guideBtn(g ? () => {} : null); }, [f, guide]); await p.waitForTimeout(400); };
    const S = () => p.evaluate(() => { const e = document.querySelector("#sum"), cur = e.querySelector("[data-tp][aria-current=step]");
      return { on: e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden", tp: e.classList.contains("tp"), cur: cur ? +cur.dataset.tp : 0, txt: e.innerText.replace(/\s+/g, " ").trim(), acts: [...e.querySelectorAll("[data-tpa]")].map(x => x.dataset.tpa),
        btns: [...e.querySelectorAll("button:not([data-tpx])")].filter(x => x.getClientRects().length).length, x: !!e.querySelector("[data-tpx]") && e.querySelector("[data-tpx]").getClientRects().length > 0, small: [...e.querySelectorAll("button")].filter(x => x.getClientRects().length && x.getBoundingClientRect().height < 44).length,
        tool: document.querySelector("#bar [aria-pressed=true]")?.dataset.tool, F: __api.F, gb: !document.querySelector("#gbtn").hidden }; });
    const act = async a => { await p.locator(`#sum [data-tpa="${a}"]`).tap(); await p.waitForTimeout(250); };
    const pill = async t => { await p.locator(`#sum [data-tp="${t}"]`).tap(); await p.waitForTimeout(250); };
    /* l'ouverture d'un angle (à 45 px du sommet, au milieu) */
    const angAt = (v, i = 0) => p.evaluate(([v, i]) => { const a = __proto.last.at.filter(q => q.v === v)[i], d = (a.a + a.span / 2) * Math.PI / 180, r = document.querySelector("#board").getBoundingClientRect();
      return { key: a.key, x: r.left + a.V.x + 45 * Math.cos(d), y: r.top + a.V.y + 45 * Math.sin(d) }; }, [v, i]);
    const lineSpot = id => p.evaluate(id => { const r0 = document.querySelector("#board").getBoundingClientRect(), sc = __proto.last.sc, L = sc.lines.find(m => m.id === id), W = r0.width, H = r0.height, sb = document.querySelector("#sum").getBoundingClientRect();
      let best = null; for (let t = -3; t <= 4; t += 0.02) { const x = L.p.x + t * (L.q.x - L.p.x), y = L.p.y + t * (L.q.y - L.p.y); if (x < 30 || x > W - 30 || y < 80 || y > H - 200) continue;
        if (x + r0.left > sb.left - 10 && x + r0.left < sb.right + 10 && y + r0.top > sb.top - 10 && y + r0.top < sb.bottom + 10) continue;
        if (document.elementFromPoint(x + r0.left, y + r0.top).closest("button,[data-avoid]")) continue;
        const d = Math.min(...sc.pts.map(q => Math.hypot(q.x - x, q.y - y)), ...sc.lines.filter(m => m.id !== id).map(m => { const dx = m.q.x - m.p.x, dy = m.q.y - m.p.y; return Math.abs((x - m.p.x) * dy - (y - m.p.y) * dx) / Math.hypot(dx, dy); }));
        if (!best || d > best.d) best = { x: x + r0.left, y: y + r0.top, d }; } return best; }, id);
    const pt = n => p.evaluate(n => { const r0 = document.querySelector("#board").getBoundingClientRect(), q = __proto.last.sc.pts.find(x => x.n === n); return q && { x: q.x + r0.left, y: q.y + r0.top }; }, n);
    /* aucun point nommé de la figure sous le panneau */
    const under = () => p.evaluate(() => { const r = document.querySelector("#sum").getBoundingClientRect(), r0 = document.querySelector("#board").getBoundingClientRect();
      return __proto.last.sc.pts.filter(q => !q.n.startsWith("~") && q.x + r0.left > r.left - 6 && q.x + r0.left < r.right + 6 && q.y + r0.top > r.top - 6 && q.y + r0.top < r.bottom + 6).map(q => q.n); });

    /* 0. le Tableau seul (pas dans l'appli) : pas de temps, le résumé d'avant */
    await load(PAR, false); let s = await S();
    ok(!s.tp && !s.on, `${tag} : Tableau seul : pas de 3 temps (rien à dire : le résumé est caché)`);
    /* 1. feuille vide, dans l'appli : temps 1 */
    await load(VIDE); s = await S();
    ok(!s.on && await p.locator("#start").isVisible(), `${tag} : feuille vide : la carte de départ est la seule consigne (les 3 temps attendent)`);
    await p.locator("#start-draw").tap(); await p.waitForTimeout(250); s = await S();
    ok(s.on && s.tp && s.cur === 1 && s.btns === 3 && s.x && !/Repasse la figure/.test(s.txt) && !s.acts.length && /^Touche la feuille 2 fois/.test(await hint()),
      `${tag} : « Dessiner sans photo » : « 1 Figure », replié (les 3 pastilles et ✕ pour cacher la barre : retour du 10 décembre « ce gros bloc en permanence ») ; consigne « ${await hint()} »`);
    /* un 1er trait au doigt : « Figure finie » arrive, la consigne parle de points */
    { const r0 = await p.locator("#board").boundingBox(), y = r0.y + r0.height * 0.62; for (const x of [r0.x + r0.width * 0.25, r0.x + r0.width * 0.75]) { await p.touchscreen.tap(x, y); await p.waitForTimeout(250); } }
    s = await S();
    const nx = await p.evaluate(() => [...document.querySelectorAll("#sum [data-tp].next")].map(b => b.dataset.tp).join());
    await p.locator('#bar [data-tool="move"]').tap(); await p.waitForTimeout(200);
    ok(s.F.L.length === 1 && s.btns === 3 && nx === "2" && /Figure finie \? Touche « 2 Énoncé »/.test(await hint()), `${tag} : 1er trait : toujours replié ; « 2 Énoncé » montré (${nx}) ; Bouger : « ${await hint()} »`);
    await shot("1");
    await pill(1); s = await S();
    ok(s.acts.join() === "go2" && /Repasse la figure/.test(s.txt) && s.btns <= 4 && !s.x && s.small === 0, `${tag} : « 1 Figure » touché : il s'ouvre, une action (Figure finie), pas de ✕ (6 boutons au plus) ; ${s.btns} boutons, tous de 44 px au moins`);
    await act("go2"); s = await S();
    ok(s.cur === 2 && s.F.tp === 2 && /Une mesure/.test(s.txt) && /livre/.test(await hint()), `${tag} : « Figure finie » → « 2 Énoncé » ouvert ; consigne « ${await hint()} »`);
    /* (un endroit de la feuille sous rien : ni bouton, ni consigne, ni panneau) */
    { const q = await p.evaluate(() => { const r0 = document.querySelector("#board").getBoundingClientRect(); for (let fy = 0.5; fy < 0.8; fy += 0.03) for (let fx = 0.15; fx < 0.9; fx += 0.1) { const x = r0.left + r0.width * fx, y = r0.top + r0.height * fy, e = document.elementFromPoint(x, y);
        if (e && e.closest("#board") && !e.closest("button,[data-avoid]")) return { x, y }; } }); await tap(q); } s = await S();
    ok(s.btns === 3 && !/Une mesure/.test(s.txt), `${tag} : un toucher sur la feuille replie le panneau (3 pastilles)`);
    /* 2. la figure du livre : temps 2 tout seul (2 traits ou plus, pas de « ? ») ; rien sous le panneau */
    await load(PAR); s = await S();
    ok(s.cur === 2 && s.btns === 3 && /« 2 Énoncé » en haut/.test(await hint()), `${tag} : figure du livre : « 2 Énoncé », replié ; la consigne dit où est la suite (« ${await hint()} »)`);
    await pill(2); s = await S();
    ok(s.cur === 2 && s.acts.join() === "val,par,ask" && !s.gb, `${tag} : figure du livre : « 2 Énoncé » (Une mesure, Parallèles, L'angle cherché) ; « Aide-moi à trouver » pas encore là`);
    ok(s.btns <= 6 && s.small === 0, `${tag} : temps 2 : ${s.btns} boutons au plus 6, tous de 44 px au moins`);
    const words = s.txt.replace(/Figure|Énoncé|Chercher|Une mesure|Parallèles|L'angle cherché|L’angle cherché|\d/g, "").trim().split(/\s+/).filter(Boolean).length;
    ok(words <= 20, `${tag} : temps 2 : ${words} mots à lire (20 au plus)`);
    ok((await under()).length === 0, `${tag} : aucun point sous le panneau (${(await under()).join(",") || "aucun"})`);
    await shot("2");
    /* 3. « Une mesure » : l'angle touché ouvre le clavier ; 35 ; OK → On sait, retour à Bouger */
    await act("val"); s = await S();
    ok(s.tool === "angle" && /Touche l'angle/i.test(await hint()) && s.btns === 3 && !/Une mesure/.test(s.txt), `${tag} : « Une mesure » : outil Angle le temps d'un geste, le panneau se réduit aux 3 temps (la figure a la place) ; « ${await hint()} »`);
    ok(await p.evaluate(q => !!document.elementFromPoint(q.x, q.y).closest("#board") && !document.elementFromPoint(q.x, q.y).closest("#sum,#hint,button"), await angAt("G", 0)), `${tag} : l'ouverture de l'angle en G n'est sous rien (ni panneau, ni consigne)`);
    const aG = await angAt("G", 0); await tap(aG); await p.waitForTimeout(450);
    ok(await p.locator("#val").isVisible(), `${tag} : l'angle touché : la fenêtre de la mesure s'ouvre (clavier de l'appli)`);
    for (const k of "35") await p.locator(`#val-keys [data-k="${k}"]`).tap({ timeout: 3000 }); await p.locator("#val button[type=submit]").tap(); await p.waitForTimeout(300);
    s = await S();
    ok(s.F.val[aG.key] === 35 && s.btns === 3 && s.tool === "move", `${tag} : 35 tapé : panneau replié, revenu à Bouger`);
    await pill(2); s = await S();
    ok(/On sait/.test(s.txt) && /= 35°/.test(s.txt), `${tag} : « 2 Énoncé » rouvert : « ${s.txt} »`);
    /* 4. Annuler pendant un choix : rien n'est perdu, retour à Bouger */
    await act("val"); await p.locator("#undo").tap(); await p.waitForTimeout(200); s = await S();
    ok(s.tool === "move" && s.F.val[aG.key] === 35 && /Rien n'est tracé/.test(await hint()), `${tag} : « Une mesure » puis Annuler : retour à Bouger, 35° toujours là`);
    /* 5. « Parallèles » : un point est refusé (avec la raison), puis les 2 droites */
    await pill(2); await act("par"); const h5 = await hint();
    await tap(await pt("G")); const h5b = await hint(); s = await S();
    ok(/2 droites/.test(h5) && /pas un point/.test(h5b) && !(s.F.par || []).length, `${tag} : « Parallèles » : « ${h5} » ; G touché : « ${h5b} »`);
    await tap(await lineSpot("l1")); await tap(await lineSpot("l2")); s = await S();
    await pill(2); s = await S();
    ok((s.F.par || []).length === 1 && /\(d\) \/\/ \(d'\)/.test(s.txt) && s.tool === "move", `${tag} : (d) puis (d') : « ${s.txt} » ; revenu à Bouger`);
    await shot("5");
    /* 6. « L'angle cherché » : un toucher → « ? », temps 3, « Aide-moi à trouver » arrive */
    await act("ask"); const aH = await angAt("H", 1); await tap(aH); s = await S();
    ok(s.F.mk[aH.key] === "c" && s.cur === 3 && s.gb && s.btns === 3 && s.tool === "move" && /à trouver/.test(await hint()), `${tag} : « L'angle cherché », H touché : « ? », « 3 Chercher » replié, « Aide-moi à trouver » ; « ${await hint()} »`);
    await pill(3); s = await S();
    ok(/On cherche/.test(s.txt), `${tag} : « 3 Chercher » ouvert : « ${s.txt} »`);
    ok((await under()).length === 0, `${tag} : temps 3 : aucun point sous le panneau`);
    await shot("6");
    /* 7. replier : seulement les 3 temps ; déplier */
    await pill(3); s = await S(); const folded = !/On sait/.test(s.txt) && s.btns === 3;
    await pill(3); s = await S();
    ok(folded && /On sait/.test(s.txt), `${tag} : toucher le temps en cours le replie (3 boutons), encore une fois le déplie`);
    /* 8. revenir au temps 2 (ajouter une donnée), le « ? » reste */
    await pill(2); s = await S();
    ok(s.cur === 2 && s.F.mk[aH.key] === "c" && s.gb, `${tag} : « 2 Énoncé » touché : on y revient, l'angle cherché reste`);
    /* 9. rechargement : le temps choisi est gardé */
    await p.waitForTimeout(1200); await p.reload(); await p.waitForTimeout(600); await p.evaluate(() => __api.guideBtn(() => {})); await p.waitForTimeout(300); s = await S();
    ok(s.cur === 2 && s.F.val[aG.key] === 35 && (s.F.par || []).length === 1, `${tag} : rechargé : « 2 Énoncé », 35° et (d) // (d') gardés`);
    /* 9 bis. clic fantôme : « Aide-moi à trouver » arrive sous le doigt qui vient de toucher l'angle ; le clic de ce toucher ne lance pas le guide ; un vrai toucher après, si.
       Arrivé sans toucher (figure rechargée) : il marche tout de suite. */
    const gh = await p.evaluate(async () => { let n = 0; __api.guideBtn(() => { n++; }); const F = __api.F, k = Object.keys(F.mk).find(x => F.mk[x] === "c"); delete F.mk[k]; __api.draw();
      const b = document.querySelector("#gbtn"), was = b.hidden; document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); F.mk[k] = "c"; __api.draw();
      b.click(); const n0 = n; await new Promise(r => setTimeout(r, 450)); b.click(); const n1 = n;
      delete F.mk[k]; __api.draw(); await new Promise(r => setTimeout(r, 700)); F.mk[k] = "c"; __api.draw(); b.click(); return { was, n0, n1, n2: n }; });
    ok(gh.was && gh.n0 === 0 && gh.n1 === 1 && gh.n2 === 2, `${tag} : « Aide-moi à trouver » arrivé sous le doigt : le clic fantôme ne compte pas, le toucher d'après oui ; arrivé sans toucher : tout de suite (${JSON.stringify(gh)})`);
    await p.evaluate(() => __api.guideBtn(() => {}));
    /* 10. pendant le guide : pas de 3 temps (la carte de l'étape parle) */
    const inG = await p.evaluate(() => { __api.guideShow({ mk: {}, val: {}, hl: [] }); return document.querySelector("#sum").classList.contains("tp"); });
    ok(!inG, `${tag} : pendant le guide : pas de 3 temps`);
    ok(!leak.length, `${tag} : aucun élément caché qui se voit quand même${leak.length ? " : " + [...new Set(leak)].join(", ") : ""}`);
    await ctx.close();
  }
  /* 11. #17 (photo de la tablette couchée) : la consigne passe à 2 lignes + « Remettre », « Aide-moi à trouver » remonte avec elle :
     aucun point ni mesure de la figure dessous (la figure va dans la place qui reste) */
  for (const [w, h] of [[1024, 600], [1280, 800], [800, 1280]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true }), p = await ctx.newPage();
    await p.goto(URL0); await p.waitForTimeout(500);
    await p.evaluate(() => { __api.F = { P: [{ n: "A", t: "f", x: 1.75, y: 1.5 }, { n: "B", t: "f", x: 8.25, y: 1.5 }, { n: "C", t: "f", x: 3.75, y: 5.75 }], L: [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "B", q: "C" }, { id: "l3", k: "seg", p: "C", q: "A" }],
      mk: { "B|A|C": "a", "A|B|C": "a", "C|A|B": "c" }, val: { "B|A|C": 50, "A|B|C": 60 }, all: false }; __api.fitAll(false); __api.setTool("move"); __api.guideBtn(() => {}); });
    await p.waitForTimeout(500);
    await p.evaluate(() => __api.say("Annulé : le point C est revenu.\nTouche un point ou un trait, puis glisse.", [{ label: "Remettre", fn: () => {} }])); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const r0 = document.querySelector("#board").getBoundingClientRect(), bs = ["#gbtn", "#hint"].map(q => document.querySelector(q).getBoundingClientRect());
      const under = (x, y) => bs.some(r => x > r.left - 4 && x < r.right + 4 && y > r.top - 4 && y < r.bottom + 4), bad = [];
      for (const q of __proto.last.sc.pts) if (under(q.x + r0.left, q.y + r0.top)) bad.push(q.n);
      for (const t of document.querySelectorAll(".ov-labs text, .ov-labs .meas")) { const b = t.getBoundingClientRect(); if (b.width && under(b.left + b.width / 2, b.top + b.height / 2)) bad.push(t.textContent); }
      return bad; });
    ok(!r.length, `${w} × ${h} : consigne de 2 lignes + « Remettre » : rien de la figure sous « Aide-moi à trouver » ni sous la consigne${r.length ? " (" + r.join(", ") + ")" : ""}`);
    if (SHOT) await p.screenshot({ path: `${SHOT}/e7-${w}-bas.png` });
    await ctx.close();
  }
  } catch (e) { R.push("ÉCHEC le test s'arrête : " + e.message.split("\n")[0]); process.exitCode = 1; } finally { await b.close(); }
  console.log(R.join("\n")); if (errs.length) { console.log("ERREURS JS :\n" + errs.join("\n")); process.exitCode = 1; }
  console.log(`\n${R.filter(r => r.startsWith("OK")).length} OK, ${R.filter(r => !r.startsWith("OK")).length} échec(s)`);
})();
