/* P2 : le guide pilote le nouveau Tableau (page « livre »). Site servi comme sur GitHub Pages (après publier.sh et proto/build.mjs).
   Chemins : pas de « ? » ; une donnée qui manque ; une donnée impossible ; le pas à pas (toucher l'angle, raison, nombre, rédaction) ;
   la figure ne bouge pas pendant le guide ; ce que montre la figure à chaque étape ; changer de page puis Reprendre ; la fin ;
   la figure rendue ; le Tableau seul n'a pas le bouton. 414, 320, 896 couché. */
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".pdf": "application/pdf", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html"; const f = path.join(ROOT, u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
let fails = 0; const ok = (c, m) => { console.log((c ? "  ok  " : "  ÉCHEC ") + m); if (!c) fails++; };
const api = p => p.evaluate(() => !!(document.querySelector("iframe") && document.querySelector("iframe").contentWindow.__api));
/* dans l'iframe */
const IF = (p, fn, arg) => p.evaluate(([s, a]) => { const w = document.querySelector("iframe").contentWindow; return new Function("w", "a", s)(w, a); }, [`return (${fn})(w, a)`, arg]);
const hint = p => IF(p, w => w.document.querySelector("#hint").textContent);
const tri = (mk, val) => ({ P: [{ n: "A", t: "f", x: 1.75, y: 1.5 }, { n: "B", t: "f", x: 8.25, y: 1.5 }, { n: "C", t: "f", x: 3.75, y: 5.75 }],
  L: [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "B", q: "C" }, { id: "l3", k: "seg", p: "C", q: "A" }], mk, val: val || {}, all: false });
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = `http://localhost:${srv.address().port}/`;
  const br = await chromium.launch();
  /* le Tableau seul (proto/tableau.html) : pas de bouton du guide */
  { const p = await br.newPage({ viewport: { width: 414, height: 896 } }); await p.goto(base + "proto/tableau.html"); await p.waitForTimeout(500);
    await p.evaluate(() => { const b = [...document.querySelectorAll("[data-fig]")].find(x => x.dataset.fig === "tri"); b.click(); }); await p.waitForTimeout(200);
    ok(await p.locator("#gbtn").isHidden(), "Tableau seul : pas de « Aide-moi à trouver » (il n'y a pas de guide)"); await p.close(); }
  for (const [w, h] of [[414, 896], [320, 568], [896, 414]]) {
    console.log(`— ${w} × ${h}`);
    const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 800, serviceWorkers: "block" });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(base + "index.html#livre"); await p.waitForFunction(() => { const f = document.querySelector("iframe"); try { return f && !!f.contentWindow.__api; } catch (e) { return false; } }, null, { timeout: 15000 });
    const fr = p.frameLocator("iframe"), gb = fr.locator("#gbtn");
    /* 1. pas de « ? » */
    await IF(p, (w, f) => { w.__api.F = f; w.__api.fitAll(false); }, tri({ "B|A|C": "a", "A|B|C": "a" }));
    await p.waitForTimeout(250);
    /* T1 (H6) : pas de « ? » → pas de bouton qui refuserait ; T4 : le temps « 2 Énoncé » propose « L'angle cherché » */
    ok(await gb.isHidden(), "pas de « ? » : « Aide-moi à trouver » n'est pas encore là (il refuserait)");
    /* (replié par défaut, 10 décembre : on touche la pastille « 2 Énoncé » pour voir ses actions) */
    ok(await fr.locator('#sum [data-tpa]').count() === 0 && /« 2 Énoncé » en haut/.test(await hint(p)), "temps « 2 Énoncé » replié : la consigne dit où est la suite");
    await fr.locator('#sum [data-tp="2"]').tap(); await p.waitForTimeout(200);
    const sa = fr.locator('#sum [data-tpa="ask"]'); ok(await sa.isVisible() && await fr.locator('#sum [data-tp="2"][aria-current="step"]').count() === 1, "temps « 2 Énoncé » : « L'angle cherché » se voit");
    await sa.tap(); await p.waitForTimeout(150);
    ok(/l'angle que cherche le livre/.test(await hint(p)) && await IF(p, w => w.document.querySelector('[data-tool="angle"]').getAttribute("aria-pressed") === "true"), "le toucher : l'outil Angle est pris, la consigne dit quoi faire");
    /* l'adulte touche une fois l'angle C : « ? » → le bouton du guide arrive */
    /* 28 px du sommet : à 320 px le triangle est petit (fait pour le panneau ouvert) ; à 45 px, on serait plus près de A que de C */
    { const cp = await IF(p, w => { const a = w.__proto.last.at.find(q => q.key === "C|A|B"), d = (a.a + a.span / 2) * Math.PI / 180, r = w.document.querySelector("#board").getBoundingClientRect(); return { x: r.left + a.V.x + 28 * Math.cos(d), y: r.top + a.V.y + 28 * Math.sin(d) }; });
      const fb0 = await p.locator("iframe").boundingBox(); await p.touchscreen.tap(fb0.x + cp.x, fb0.y + cp.y); await p.waitForTimeout(300); }
    ok(await IF(p, w => w.__api.F.mk["C|A|B"] === "c") && await gb.isVisible() && await fr.locator('#sum [data-tp="3"][aria-current="step"]').count() === 1, "C touché une fois : « ? » rose, temps « 3 Chercher », « Aide-moi à trouver » arrive");
    /* 2. il manque une donnée */
    await IF(p, (w, f) => { w.__api.F = f; }, tri({ "B|A|C": "a", "C|A|B": "c" })); await p.waitForTimeout(150);
    await gb.tap(); await p.waitForTimeout(150);
    const h2 = await hint(p); ok(/Il me manque une mesure pour trouver l'angle (ACB|BCA)/.test(h2) && /Donne-moi l'angle (BAC|CAB)/.test(h2), "une donnée manque : il dit laquelle donner (" + h2.replace(/\n/g, " / ") + ")");
    ok(await p.evaluate(() => !document.documentElement.classList.contains("lv-guide")), "le guide n'a pas démarré");
    /* 3. une donnée impossible (le livre dit 100°, la figure ne peut pas) */
    await IF(p, (w, f) => { w.__api.F = f; }, tri({ "B|A|C": "a", "A|B|C": "a", "C|A|B": "c" }, { "B|A|C": 100 })); await p.waitForTimeout(150);
    const lockd = await IF(p, w => (w.__api.F.lk || []).length);
    await gb.tap(); await p.waitForTimeout(150);
    ok(!/ne tient pas/.test(await hint(p)), "plus jamais « une donnée ne tient pas… touche-la » (l'adulte ne savait pas quoi faire)");
    /* #15 : une mesure du livre que la figure ne tient pas (figure repassée à la main : le livre dit 90°, la figure fait 84°).
       Le guide ne bloque plus : il calcule avec les nombres du livre. Loin de la figure (20° et plus) : il demande (Corriger / Calculer avec le livre). */
    if (w === 414) {
      await IF(p, (w, f) => { w.__api.F = f; w.__api.fitAll(false); }, tri({ "B|A|C": "a", "A|B|C": "a", "C|A|B": "c" })); await p.waitForTimeout(200);
      const rd = await IF(p, w => Object.fromEntries(w.__proto.last.at.map(a => [a.key, Math.round(a.val)])));
      const forge = d => p.evaluate(([d, rd]) => { const L = window.__angles.livre, g = L.geom(), k = "B|A|C", X = rd[k] + d;
        g.given[k] = X; g.off = [k]; g.read = { [k]: { r: rd[k], b: X, n: "ABC" } }; L.__g0 = L.__g0 || L.geom; L.geom = () => JSON.parse(JSON.stringify(g)); return X; }, [d, rd]);
      const unforge = () => p.evaluate(() => { const L = window.__angles.livre; if (L.__g0) { L.geom = L.__g0; delete L.__g0; } L.offOk = null; });
      /* petit écart : pas de question, les étapes calculent avec le livre */
      { const X = await forge(6), b = await p.evaluate(() => { const b = window.__angles.livre.build(); return { msg: b.msg || "", s: JSON.stringify(b.steps || "") }; }), want = 180 - X - rd["A|B|C"];
        const ck = await p.evaluate(() => window.__angles.livre.check("C|A|B"));
        ok(!b.msg && b.s.includes(want + "°") && !b.s.includes((180 - rd["B|A|C"] - rd["A|B|C"]) + "°"), `#15 : livre ${X}°, figure ${rd["B|A|C"]}° : le guide démarre et calcule avec le livre (C = ${want}°)`);
        ok(ck && ck.v === want, `#15 : « Vérifier » aussi avec le livre (${ck && ck.v}°)`); }
      /* grand écart : la question, nommée */
      { const X = await forge(40); await gb.tap(); await p.waitForTimeout(250); const h = await hint(p);
        ok(new RegExp(`Le livre dit : ABC = ${X}°`).test(h) && new RegExp(`fait ${rd["B|A|C"]}°`).test(h) && /Corriger/.test(h) && /Calculer avec le livre/.test(h) && await p.evaluate(() => !document.documentElement.classList.contains("lv-guide")), "#15 : 40° d'écart : il nomme l'angle, les 2 nombres et propose Corriger / Calculer avec le livre (" + h.replace(/\n/g, " / ") + ")");
        await fr.locator("#hint button", { hasText: "Corriger" }).tap(); await p.waitForTimeout(300);
        ok(await fr.locator("#val").isVisible() && await IF(p, w => /ABC/.test(w.document.querySelector("#val").textContent)), "« Corriger » : la fenêtre de la mesure de ABC (clé B|A|C : sommet B) s'ouvre");
        await fr.locator("#val-x").tap(); await p.waitForTimeout(200);
        await gb.tap(); await p.waitForTimeout(250); await fr.locator("#hint button", { hasText: "Calculer avec le livre" }).tap(); await p.waitForTimeout(500);
        ok(await p.evaluate(() => document.documentElement.classList.contains("lv-guide")), "« Calculer avec le livre » : le guide démarre");
        await p.evaluate(() => { const b = [...document.querySelectorAll("#ps-livre button")].find(x => /Quitter/.test(x.textContent)); if (b) b.click(); }); await p.waitForTimeout(300); }
      /* données qui se contredisent (A = 100, B = 100) : il le dit, avec les noms */
      { await p.evaluate(rd => { const L = window.__angles.livre, g = (L.__g0 || L.geom)(); g.given["B|A|C"] = 100; g.given["A|B|C"] = 100; L.__g0 = L.__g0 || L.geom; L.geom = () => JSON.parse(JSON.stringify(g)); }, rd);
        const b = await p.evaluate(() => window.__angles.livre.build());
        ok(/ne vont pas ensemble/.test(b.msg || "") && /\((?:[ABC]{3}(?:, )?)+\)/.test(b.msg || ""), "#15 : données qui se contredisent : « " + (b.msg || "").replace(/\n/g, " / ") + " »"); }
      await unforge(); await p.evaluate(() => { if (document.documentElement.classList.contains("lv-guide")) window.__angles.livre.fx = null; });
    }
    /* 4. le vrai départ : A et B donnés, C cherché */
    await IF(p, (w, f) => { w.__api.F = f; w.__api.fitAll(false); }, tri({ "B|A|C": "a", "A|B|C": "a", "C|A|B": "c" })); await p.waitForTimeout(200);
    const read = await IF(p, w => Object.fromEntries(w.__proto.last.at.map(a => [a.key, a.val])));
    /* T5 : « Vérifier » la réponse de l'élève : l'appli calcule avec les données (180 − A − B), pas la mesure lue ; sans assez de données : rien (pas de verdict) */
    { const ck = await p.evaluate(() => window.__angles.livre.check("C|A|B")), want = 180 - read["B|A|C"] - read["A|B|C"];
      ok(ck && ck.v === want && await IF(p, w => typeof w.__api.checkFn === "function"), `T5 : « Vérifier » sur C : l'appli calcule ${ck && ck.v}° (180 − ${read["B|A|C"]} − ${read["A|B|C"]})`);
      await IF(p, (w, f) => { w.__api.F = f; }, tri({ "B|A|C": "a", "C|A|B": "c" })); await p.waitForTimeout(150);
      ok(await p.evaluate(() => window.__angles.livre.check("C|A|B")) === null, "T5 : une seule donnée : l'appli ne vérifie pas (il manque une donnée, c'est dit)");
      await IF(p, (w, f) => { w.__api.F = f; w.__api.fitAll(false); }, tri({ "B|A|C": "a", "A|B|C": "a", "C|A|B": "c" })); await p.waitForTimeout(200); }
    await gb.tap(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.documentElement.classList.contains("lv-guide")), "le pas à pas démarre");
    const lay = await p.evaluate(() => { const c = document.querySelector("#ps-livre").getBoundingClientRect(), b = document.querySelector(".lv-box").getBoundingClientRect(); return { c: [c.left, c.top, c.right, c.bottom], b: [b.left, b.top, b.right, b.bottom], W: innerWidth, H: innerHeight }; });
    ok(lay.c[1] >= lay.b[3] - 1 || lay.c[0] >= lay.b[2] - 1, "la carte de l'étape est à côté de la figure, pas dessus");
    ok(lay.c[3] <= lay.H + 1 && lay.c[2] <= lay.W + 1, "la carte tient dans l'écran");
    ok(await fr.locator("#bar").isHidden() && await fr.locator("#undo").isHidden(), "pendant le guide : les outils qui changent la figure sont rangés");
    ok(/donné/.test(await p.locator("#ps-livre .lv-leg").textContent()), "la légende : donné, trouvé, ? à trouver");
    let G = await IF(p, w => { const g = w.__api.G; return g && { mk: g.mk, val: g.val, tap: !!g.tap }; });
    ok(G && G.mk["C|A|B"] === "c" && G.mk["B|A|C"] === "a" && G.val["B|A|C"] === read["B|A|C"], "la figure montre : A et B donnés (leur mesure), C « ? »");
    ok(G && G.tap, "1re étape : toucher l'angle par lequel commencer");
    /* toucher l'angle C sur la figure (au doigt) */
    const cpt = await IF(p, w => { const a = w.__proto.last.at.find(q => q.key === "C|A|B"), d = (a.a + a.span / 2) * Math.PI / 180, r = w.document.querySelector("#board").getBoundingClientRect(); return { x: r.left + a.V.x + 45 * Math.cos(d), y: r.top + a.V.y + 45 * Math.sin(d) }; });
    const fb = await p.locator("iframe").boundingBox();
    await p.touchscreen.tap(fb.x + cpt.x, fb.y + cpt.y); await p.waitForTimeout(250);
    ok(/✓ Oui/.test(await p.locator("#ps-livre").textContent()), "toucher C sur la figure : « ✓ Oui » dans la carte");
    /* la figure ne bouge pas pendant le guide */
    const before = await IF(p, w => JSON.stringify(w.__api.F.P));
    const A = await IF(p, w => { const q = w.__proto.last.sc.pts.find(q => q.n === "A"); return { x: q.x, y: q.y }; });
    await p.mouse.move(fb.x + A.x, fb.y + A.y); await p.mouse.down(); await p.mouse.move(fb.x + A.x + 40, fb.y + A.y - 30, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(200);
    ok(await IF(p, w => JSON.stringify(w.__api.F.P)) === before, "glisser A pendant le guide : la figure ne change pas");
    /* étapes jusqu'au calcul de C : la figure suit */
    let sawCalc = false, n = 0;
    while (n++ < 12 && await p.locator('#ps-livre [data-ps="next"]').count()) {
      const t = await p.locator("#ps-livre .consigne").textContent();
      G = await IF(p, w => { const g = w.__api.G; return g && { mk: g.mk, hl: [...g.hl], val: g.val }; });
      if (/Combien mesure/.test(t)) { sawCalc = true; ok(G.hl.includes("C|A|B") && G.mk["C|A|B"] === "c", "étape du calcul : C colorié, encore « ? »"); }
      if (await p.locator("#ps-livre .try").count() && await p.locator('#ps-livre [data-ps="ans"]').count()) { /* pas de réponse : on avance comme l'adulte qui montre */ }
      if (/Range la rédaction/.test(t)) ok(G.val["C|A|B"] === 180 - read["B|A|C"] - read["A|B|C"], `rédaction : C trouvé, ${G.val["C|A|B"]}° (= 180 − ${read["B|A|C"]} − ${read["A|B|C"]})`);
      /* changer de page au milieu, puis revenir : « Reprendre » */
      if (n === 3) { const stepI = () => p.evaluate(() => [...document.querySelectorAll('#ps-livre .dots button')].findIndex(b => b.classList.contains('on'))), i0 = await stepI(); await p.evaluate(() => { location.hash = "#accueil"; }); await p.waitForTimeout(250);
        ok(await p.evaluate(() => !document.documentElement.classList.contains("lv-guide") && getComputedStyle(document.querySelector(".lv-box")).visibility === "hidden"), "sur l'accueil : ni carte ni Tableau");
        await p.goBack(); await p.waitForTimeout(300);
        const rb = p.locator('#ps-livre [data-ps="resume"]'); ok(await rb.count() === 1 && /étape \d/.test(await rb.textContent()), "de retour : « ▶ Reprendre à l'étape N »");
        ok(!(await IF(p, w => !!w.__api.G)), "en attendant, la figure est rendue (pas de guide à moitié)");
        await rb.click(); await p.waitForTimeout(250); ok(await stepI() === i0 && i0 > 0, `Reprendre : la même étape (${i0 + 1})`); }
      await p.locator('#ps-livre [data-ps="next"]').click(); await p.waitForTimeout(200);
    }
    ok(sawCalc, "une étape « Combien mesure ACB ? »");
    const fin = p.locator('#ps-livre [data-ps="finish"]'); ok(await fin.count() === 1, "dernière étape : Terminer");
    ok(await p.locator('#ps-livre [data-ps="fxmore"]').count() === 0, "pas d'« autre exercice » inventé : c'est l'exercice du livre");
    await fin.click(); await p.waitForTimeout(250);
    ok(/Bravo, exercice terminé/.test(await p.locator("#ps-livre").textContent()), "la fin : « Bravo, exercice terminé ✓ »");
    ok(!(await IF(p, w => !!w.__api.G)) && await fr.locator("#bar").isVisible(), "la figure est rendue, outils compris");
    await p.locator('#ps-livre [data-ps="lvclose"]').click(); await p.waitForTimeout(250);
    ok(await p.evaluate(() => !document.documentElement.classList.contains("lv-guide")), "« Revenir à ma figure » : la figure reprend toute la place");
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(ov <= 1, "rien ne déborde");
    await p.screenshot({ path: path.join(require("os").tmpdir(), `guide-${w}.png`) });
    ok(errs.length === 0, "aucune erreur JS " + errs.join(" | "));
    await ctx.close();
  }
  await br.close(); srv.close();
  console.log(fails ? `${fails} ÉCHEC(S)` : "GUIDE SUR LE NOUVEAU TABLEAU : TOUT EST OK"); process.exit(fails ? 1 : 0);
})();
