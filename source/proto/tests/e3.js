/* Étape E3 (début) « la mesure du livre » (depuis source/proto : NODE_PATH=$(npm root -g) node tests/e3.js ; URL=… ; SHOT=dossier).
   Retour du 8 décembre : « j'ai donné 35° et 32° à deux angles ; j'ai bougé les angles dans différentes positions et les mêmes mesures
   restaient, alors que ce n'était plus le cas » ; « j'ai enlevé la photo, je ne pouvais plus la remettre comme elle était ».
   À 414 et 320 px, avec de vrais gestes au doigt :
   - une mesure tapée : la figure la prend (un côté tourne) et la garde quand on glisse n'importe quel point ;
   - 2 mesures dans un triangle : tenues toutes les deux, le 3e angle suit (180° en tout) ;
   - une 3e mesure impossible : la figure ne peut pas, elle le dit, arc en pointillés (jamais un nombre faux sans le dire) ;
   - Enlever : la figure redevient libre ; ↶ ; rechargement ; effacer un point de l'angle ;
   - photo enlevée puis remise au même endroit ; après le repérage, seulement les mesures coloriées (le livre écrit déjà les siennes). */
const { chromium, devices } = require("playwright");
/* 📷 : en haut, ou dans ⋯ sur téléphone (« La photo… », 10 décembre : la barre du haut a aussi « ? ») */
const phOpen = async p => { if (await p.locator("#phb").isVisible()) await p.locator("#phb").tap(); else { await p.locator("#menu").tap(); await p.waitForTimeout(120); await p.locator("#m-ph").tap(); } };
const phOn = async p => await p.locator("#phb").isVisible() || await p.evaluate(() => !document.querySelector("#m-ph").hidden);
const path = require("path");
const URL0 = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const SHOT = process.env.SHOT || "";
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };
const TRI = { P: [{ n: "A", t: "f", x: 1, y: 1 }, { n: "B", t: "f", x: 8, y: 1.3 }, { n: "C", t: "f", x: 3.5, y: 5.5 }],
  L: [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "B", q: "C" }, { id: "l3", k: "seg", p: "C", q: "A" }], mk: {}, all: true };

(async () => {
  const b = await chromium.launch();
  try {
  for (const [tag, dev] of [["414", devices["iPhone XR"]], ["320", { ...devices["iPhone SE"], viewport: { width: 320, height: 568 } }]]) {
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: SHOT ? 2 : 1 }), p = await ctx.newPage();
    p.on("pageerror", e => errs.push(tag + " " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push(tag + " " + m.text()); });
    await p.goto(URL0); await p.waitForTimeout(500);
    const cdp = await ctx.newCDPSession(p);
    const T = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i })) });
    const tap = async q => { await T("touchStart", [q]); await T("touchEnd", []); await p.waitForTimeout(160); };
    const drag = async (a, z, n = 12) => { await T("touchStart", [a]); for (let i = 1; i <= n; i++) { await T("touchMove", [{ x: a.x + (z.x - a.x) * i / n, y: a.y + (z.y - a.y) * i / n }]); await p.waitForTimeout(16); } await T("touchEnd", []); await p.waitForTimeout(250); };
    const hint = async () => (await p.locator("#hint").textContent()).trim().replace(/\n/g, " ");
    const pt = n => p.evaluate(n => { const r0 = document.querySelector("#board").getBoundingClientRect(), q = __proto.last.sc.pts.find(x => x.n === n); return q && { x: q.x + r0.left, y: q.y + r0.top }; }, n);
    /* la mesure que la figure montre vraiment (pas celle du livre) à un sommet, dans le triangle */
    const real = v => p.evaluate(v => { const a = __proto.last.at.find(a => a.v === v && a.span < 180); return a ? (a.read !== undefined ? a.read : a.val) : null; }, v);
    const keyAt = v => p.evaluate(v => __proto.last.at.find(a => a.v === v && a.span < 180).key, v);
    const shot = async n => { if (SHOT) await p.screenshot({ path: `${SHOT}/e3-${tag}-${n}.png` }); };
    /* choisir un point puis le glisser (comme l'adulte : toucher, puis glisser) */
    const move = async (n, dx, dy) => { await p.locator('#bar [data-tool="move"]').tap(); await p.waitForTimeout(80); const s = await pt(n); await tap(s); await p.waitForTimeout(350); const s2 = await pt(n); await drag(s2, { x: s2.x + dx, y: s2.y + dy }); };
    const typeVal = async (v, digits) => { await p.evaluate(v => __api.valOpen(__proto.last.at.find(a => a.v === v && a.span < 180)), v); await p.waitForTimeout(450);
      for (const k of digits) { await p.locator(`#val-keys [data-k="${k}"]`).tap(); await p.waitForTimeout(50); } await p.locator("#val button[type=submit]").tap(); await p.waitForTimeout(250); };
    await p.evaluate(f => { __api.F = JSON.parse(JSON.stringify(f)); __api.fitAll(false); __api.setTool("move"); }, TRI); await p.waitForTimeout(300);

    /* 1. taper 35 en A : la figure prend 35° (un côté tourne) */
    const a0 = await real("A");
    await typeVal("A", "35");
    const h1 = await hint(), l1 = await p.evaluate(() => __api.F.lk || []);
    ok(l1.length === 1 && await real("A") === 35 && /garde/.test(h1), `${tag} px : 35 tapé en A (la figure faisait ${a0}°) : un côté tourne, la figure fait 35° (« ${h1} »)`);
    await shot("1-35");
    /* 2. on glisse chaque point : A garde 35° */
    const after = [];
    for (const [n, dx, dy] of [["A", 40, -30], ["B", -30, 50], ["C", 35, 25], ["A", -50, 20]]) { await move(n, dx, dy); after.push(n + ":" + await real("A")); }
    ok(after.every(x => x.endsWith(":35")), `${tag} px : A, B, C glissés : l'angle en A reste 35° (${after.join(" ")})`);
    /* le point qui tourne, choisi : la consigne dit qu'il glisse sur son côté et que l'angle garde sa mesure */
    const lb = l1[0].b; await p.locator('#bar [data-tool="move"]').tap(); await p.evaluate(() => __api.fitAll(false)); await p.waitForTimeout(200); await tap(await pt(lb)); const hb = await hint();
    ok(/glisse sur son côté/.test(hb) && /35°/.test(hb), `${tag} px : ${lb} choisi : « ${hb} »`);
    await tap(await pt(lb));
    /* 3. 32 en B : tenu aussi ; le 3e angle suit */
    await typeVal("B", "32");
    await move("A", 30, 30); await move("C", -40, -10);
    const r3 = [await real("A"), await real("B"), await real("C")];
    ok(r3[0] === 35 && r3[1] === 32 && r3[2] === 113, `${tag} px : 35° en A et 32° en B tenus, on bouge : la figure fait ${r3.join(", ")}° (C suit : 113°)`);
    /* 4. une 3e mesure impossible (50° en C : 35 + 32 + 50 ≠ 180) : la figure ne peut pas, elle le dit, arc en pointillés */
    await typeVal("C", "50");
    const h4 = await hint(), off = await p.evaluate(() => document.querySelectorAll(".arc.off").length);
    ok(await real("C") === 113 && /113°/.test(h4) && /50°/.test(h4) && off === 1, `${tag} px : 50° en C, impossible : la figure fait toujours 113°, elle le dit et l'arc est en pointillés (« ${h4} »)`);
    await shot("4-impossible");
    await p.locator("#undo").tap(); await p.waitForTimeout(200);
    ok(await p.evaluate(() => !__api.F.val[Object.keys(__api.F.val).find(k => k.startsWith("C|"))]) && await p.evaluate(() => document.querySelectorAll(".arc.off").length) === 0, `${tag} px : ↶ : la mesure impossible s'en va, plus de pointillés`);
    /* 5. rechargement : toujours tenues */
    await p.reload(); await p.waitForTimeout(800);
    await move("B", 20, -40);
    ok(await real("A") === 35 && await real("B") === 32, `${tag} px : après rechargement, on bouge B : 35° et 32° toujours tenus`);
    /* 6. Enlever la mesure en A : la figure redevient libre en A */
    await p.evaluate(() => __api.valOpen(__proto.last.at.find(a => a.v === "A" && a.span < 180))); await p.waitForTimeout(450);
    await p.locator("#val-del").tap(); await p.waitForTimeout(200);
    await move("C", 60, 40);
    const a6 = await real("A"), l6 = await p.evaluate(() => (__api.F.lk || []).map(k => k.key.split("|")[0]).join());
    ok(a6 !== 35 && l6 === "B" && await real("B") === 32, `${tag} px : « Enlever » en A : A redevient libre (${a6}°), B garde 32°`);
    /* 7. effacer un point de l'angle tenu : rien ne casse, la mesure tenue s'en va */
    const kB = await keyAt("B"), gone = kB.split("|").find((x, i) => i > 0 && x !== "B");
    await p.evaluate(n => { __api.erase(n); __api.build(); }, gone); await p.waitForTimeout(200);
    ok(await p.evaluate(() => !(__api.F.lk || []).length && __api.F.P.every(q => q.t !== "o" || __api.F.L.some(L => L.id === q.l))), `${tag} px : ${gone} effacé : la mesure tenue en B s'en va, aucun point accroché à rien`);

    /* 8. la photo : enlevée, puis remise au même endroit (pas seulement par ↶) */
    await p.locator("#menu").tap(); await p.locator('[data-fig="vide"]').tap(); await p.waitForTimeout(150);
    await p.evaluate(() => { const c = document.createElement("canvas"); c.width = 1200; c.height = 900; const g = c.getContext("2d"); g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 1200, 900);
      g.strokeStyle = "#222"; g.lineWidth = 4; for (const [x1, y1, x2, y2] of [[260, 760, 980, 700], [980, 700, 560, 260], [560, 260, 260, 760]]) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
      return new Promise(r => c.toBlob(bl => { window.__trPick = bl; r(); }, "image/jpeg", 0.9)); });
    await p.locator("#start [data-photo=cam]").tap(); await p.waitForSelector(".ph-crop"); await p.waitForTimeout(250); await p.locator('.ph-crop [data-ph="all"]').tap();
    await p.waitForFunction(() => /repassé/.test(document.querySelector("#hint").textContent), null, { timeout: 8000 }); await p.waitForTimeout(200);
    ok(await p.evaluate(() => __api.F.all === false && document.querySelectorAll("text.meas").length === 0), `${tag} px : après le repérage : pas de mesures de l'appli par-dessus celles du livre (« 45° » les montre)`);
    const ph0 = await p.evaluate(() => JSON.stringify(__api.F.ph));
    await phOpen(p); await p.locator("#m-unph").tap(); await p.waitForTimeout(200);
    const h8 = await hint();
    ok(await p.evaluate(() => !__api.F.ph && !document.querySelector("#board image")) && await phOn(p) && /Remettre/.test(h8), `${tag} px : « Enlever la photo » : la figure seule, 📷 reste en haut (« ${h8} »)`);
    /* on dessine encore (le trait oublié), puis on la remet : même photo, même place, le trait reste */
    await p.evaluate(() => { const F = __api.F; F.L.push({ id: "lz", k: "seg", p: F.P[0].n, q: F.P[1].n }); __api.build(); });
    await phOpen(p); await p.waitForTimeout(80);
    const vis = await p.evaluate(() => [...document.querySelectorAll("#ph-list button")].filter(b => !b.hidden).map(b => b.textContent.trim()));
    ok(vis.length === 1 && /Remettre/.test(vis[0]), `${tag} px : 📷 propose seulement : ${vis.join(" / ")}`);
    await shot("8-remettre");
    await p.locator("#ph-back").tap(); await p.waitForTimeout(300);
    ok(await p.evaluate(() => JSON.stringify(__api.F.ph)) === ph0 && await p.evaluate(() => !!document.querySelector("#board image") && __api.F.L.some(L => L.id === "lz")), `${tag} px : « Remettre la photo » : la même photo, au même endroit, et le trait ajouté reste`);
    await p.reload(); await p.waitForTimeout(800);
    ok(await p.evaluate(() => !!document.querySelector("#board image")), `${tag} px : après rechargement : la photo est là`);
    await ctx.close();
  }
  } catch (e) { ok(false, "le test s'est arrêté : " + e.message.split("\n")[0]); }
  await b.close();
  console.log(R.join("\n")); console.log(errs.length ? "Erreurs de la page :\n" + errs.join("\n") : "Aucune erreur dans la page.");
  console.log(`${R.filter(r => r.startsWith("OK")).length}/${R.length} OK`);
})();
