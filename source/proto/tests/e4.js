/* Fin d'E3 (depuis source/proto : NODE_PATH=$(npm root -g) node tests/e4.js ; URL=… ; SHOT=dossier).
   Retour du 9 décembre : « quand l'énoncé dit que 2 droites sont parallèles, la figure doit les tenir parallèles quand on bouge
   (même leçon que le 35°) » ; le livre nomme ses angles â, b̂ ; « On sait / On cherche » ; message après le repérage en 2 lignes.
   À 414 et 320 px, avec de vrais gestes au doigt. Chemins : déclarer, bouger chaque point, ↶ / ↷, rechargement, renommer, effacer,
   impossible (dit, flèches en pointillés), droites repérées sur une photo. */
const { chromium, devices } = require("playwright");
const path = require("path");
const URL0 = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const SHOT = process.env.SHOT || "";
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };
/* 2 droites presque parallèles (le livre dit qu'elles le sont) et une sécante qui les coupe en G et H */
const PAR = { P: [{ n: "A", t: "f", x: 0, y: 1 }, { n: "B", t: "f", x: 8, y: 1.5 }, { n: "C", t: "f", x: 0.3, y: 4 }, { n: "D", t: "f", x: 8.2, y: 5.1 },
  { n: "E", t: "f", x: 3, y: -1 }, { n: "F", t: "f", x: 5.2, y: 7 }, { n: "G", t: "x", a: "l1", b: "l3" }, { n: "H", t: "x", a: "l2", b: "l3" }],
  L: [{ id: "l1", k: "line", p: "A", q: "B" }, { id: "l2", k: "line", p: "C", q: "D" }, { id: "l3", k: "line", p: "E", q: "F" }], mk: {}, all: false };
/* une droite et sa perpendiculaire : le livre ne peut pas les dire parallèles */
const PERP = { P: [{ n: "A", t: "f", x: 0, y: 1 }, { n: "B", t: "f", x: 8, y: 1.5 }, { n: "C", t: "f", x: 4, y: 5 }],
  L: [{ id: "l1", k: "line", p: "A", q: "B" }, { id: "l2", k: "perp", of: "l1", p: "C" }], mk: {}, all: false };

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
    /* un endroit de la droite loin de tout point (pour la toucher, elle et pas un point) */
    const lineSpot = id => p.evaluate(id => { const r0 = document.querySelector("#board").getBoundingClientRect(), sc = __proto.last.sc, L = sc.lines.find(m => m.id === id), W = r0.width, H = r0.height;
      let best = null; for (let t = -3; t <= 4; t += 0.05) { const x = L.p.x + t * (L.q.x - L.p.x), y = L.p.y + t * (L.q.y - L.p.y); if (x < 30 || x > W - 30 || y < 120 || y > H - 200) continue;
        const d = Math.min(...sc.pts.map(q => Math.hypot(q.x - x, q.y - y)), ...sc.lines.filter(m => m.id !== id).map(m => { const dx = m.q.x - m.p.x, dy = m.q.y - m.p.y; return Math.abs((x - m.p.x) * dy - (y - m.p.y) * dx) / Math.hypot(dx, dy); }));
        if (!best || d > best.d) best = { x: x + r0.left, y: y + r0.top, d }; } return best; }, id);
    /* l'angle entre 2 droites de la figure, en degrés (0 = parallèles) */
    const gap = (a, b) => p.evaluate(([a, b]) => { const E = __proto.E, dir = id => { const e = E[id]; return Math.atan2(e.point2.Y() - e.point1.Y(), e.point2.X() - e.point1.X()) * 180 / Math.PI; };
      const d = Math.abs(((dir(a) - dir(b)) % 180 + 180) % 180); return Math.min(d, 180 - d); }, [a, b]);
    const shot = async n => { if (SHOT) await p.screenshot({ path: `${SHOT}/e4-${tag}-${n}.png` }); };
    const tool = async t => { if (["perp", "par", "name", "del"].includes(t)) { await p.locator("#more").tap(); await p.waitForTimeout(80); await p.locator(`#more-list [data-tool="${t}"]`).tap(); } else await p.locator(`#bar [data-tool="${t}"]`).tap(); await p.waitForTimeout(100); };
    const move = async (n, dx, dy) => { await tool("move"); const s = await pt(n); await tap(s); await p.waitForTimeout(350); const s2 = await pt(n); await drag(s2, { x: s2.x + dx, y: s2.y + dy }); };
    const load = async f => { await p.evaluate(f => { __api.F = JSON.parse(JSON.stringify(f)); __api.fitAll(false); __api.setTool("move"); }, f); await p.waitForTimeout(400); };

    /* 1. déclarer : Parallèle, une droite, puis l'autre droite */
    await load(PAR);
    const g0 = await gap("l1", "l2");
    await tool("par"); await tap(await lineSpot("l1")); const h0 = await hint(); await tap(await lineSpot("l2"));
    const h1 = await hint(), g1 = await gap("l1", "l2");
    ok(/2e droite/.test(h0) && /\(AB\) \/\/ \(CD\)/.test(h1) && /garde/.test(h1) && g0 > 3 && g1 < 0.01, `${tag} px : Parallèle, (AB) puis (CD) : la figure les rend parallèles (${g0.toFixed(1)}° → ${g1.toFixed(3)}°) ; « ${h0} » puis « ${h1} »`);
    ok(await p.evaluate(() => new Set([...document.querySelectorAll(".chev:not(.off)")].map(c => c.dataset.line)).size) === 2, `${tag} px : une flèche sur chacune des 2 droites`);
    await shot("1-declare");
    /* 2. on glisse chaque point libre : toujours parallèles */
    const after = [];
    for (const [n, dx, dy] of [["A", 30, -40], ["B", -20, 50], ["C", 25, 30], ["D", -30, -25], ["E", 40, 10], ["F", -35, 20]]) { await move(n, dx, dy); after.push(n + ":" + (await gap("l1", "l2")).toFixed(3)); }
    ok(after.every(x => +x.split(":")[1] < 0.01), `${tag} px : A, B, C, D, E, F glissés : (AB) et (CD) restent parallèles (${after.join(" ")})`);
    /* le point qui glisse pour la parallèle, choisi : la consigne le dit ; la droite tenue, choisie : elle se déplace sans tourner */
    const lk = await p.evaluate(() => (__api.F.lk || []).find(k => k.t === "par"));
    await tool("move"); await tap(await pt(lk.b)); const hb = await hint(); await tap(await pt(lk.b));
    ok(/reste parallèle/.test(hb), `${tag} px : ${lk.b} choisi : « ${hb} »`);
    await tap(await lineSpot(lk.line)); const hl = await hint(); await tap(await lineSpot(lk.line));
    ok(/parallèle à/.test(hl) && /sans tourner/.test(hl), `${tag} px : la droite tenue, choisie : « ${hl} »`);
    /* 3. le résumé : On sait */
    const s3 = await p.locator("#sum").textContent();
    ok(await p.locator("#sum").isVisible() && /On sait/.test(s3) && /\(AB\) \/\/ \(CD\)/.test(s3), `${tag} px : en haut : « ${s3.trim()} »`);
    /* 4. un angle nommé comme le livre : â, à trouver ; b̂ = 70° */
    const atG = await p.evaluate(() => __proto.last.at.filter(a => a.v === "G").map(a => a.key));
    await p.evaluate(k => __api.valOpen(__proto.last.at.find(a => a.key === k)), atG[0]); await p.waitForTimeout(450);
    await p.locator("#val-ab").tap(); await p.waitForTimeout(60);
    const abcOn = await p.locator("#val-abc").isVisible() && !(await p.locator("#val-keys").isVisible());
    await p.locator('#val-abc [data-n="a"]').tap(); await p.waitForTimeout(60);
    const backDig = await p.locator("#val-keys").isVisible(), outA = await p.locator("#val-in").textContent();
    await p.locator('#val-keys [data-k="?"]').tap(); await p.waitForTimeout(250);
    const h4 = await hint(), lab4 = await p.evaluate(k => { const t = document.querySelector(`text.meas[data-key="${CSS.escape(k)}"]`); return t && t.textContent; }, atG[0]);
    ok(abcOn && backDig && outA.startsWith("a") && lab4 === "a = ?" && await p.evaluate(() => document.querySelectorAll("path.hat").length) === 1 && /On cherche/.test(h4),
      `${tag} px : « Son nom dans le livre » → a → ? : l'angle s'écrit « â = ? » (chapeau dessiné) ; « ${h4} »`);
    await p.evaluate(k => __api.valOpen(__proto.last.at.find(a => a.key === k)), atG[1]); await p.waitForTimeout(450);
    await p.locator("#val-ab").tap(); await p.locator('#val-abc [data-n="b"]').tap(); for (const k of "70") await p.locator(`#val-keys [data-k="${k}"]`).tap(); await p.locator("#val button[type=submit]").tap(); await p.waitForTimeout(300);
    const s4 = await p.locator("#sum").textContent(), hats = await p.locator("#sum .hat").count();
    ok(/On sait/.test(s4) && /b = 70°/.test(s4) && /On cherche : a/.test(s4) && hats === 2, `${tag} px : « ${s4.trim()} » (${hats} chapeaux)`);
    const realK = k => p.evaluate(k => { const a = __proto.last.at.find(a => a.key === k); return a ? (a.read !== undefined ? a.read : a.val) : null; }, k);
    const r70 = await realK(atG[1]), h70 = await hint();
    ok(r70 === 70 && await p.evaluate(() => document.querySelectorAll(".arc.off").length) === 0 && /garde/.test(h70) && await gap("l1", "l2") < 0.01, `${tag} px : b̂ = 70° au croisement G : la sécante tourne, la figure fait ${r70}°, toujours parallèles (« ${h70} »)`);
    await shot("4-noms");
    /* le même nom sur un autre angle : il y va (jamais 2 â) */
    await p.evaluate(k => __api.valOpen(__proto.last.at.find(a => a.key === k)), atG[2] || atG[1]); await p.waitForTimeout(450);
    await p.locator("#val-ab").tap(); await p.locator('#val-abc [data-n="a"]').tap(); await p.locator("#val button[type=submit]").tap(); await p.waitForTimeout(250);
    ok(await p.evaluate(() => Object.values(__api.F.an).filter(x => x === "a").length) === 1 && /autre angle/.test(await hint()), `${tag} px : â donné à un autre angle : il n'y en a toujours qu'un (« ${await hint()} »)`);
    /* le résumé se replie d'un toucher, et revient */
    await p.locator("#sum").tap(); await p.waitForTimeout(100); const sMin = await p.locator("#sum").textContent(); await p.locator("#sum").tap(); await p.waitForTimeout(100);
    ok(/On sait \(\d\)/.test(sMin) && /On sait :/.test(await p.locator("#sum").textContent()), `${tag} px : résumé replié : « ${sMin.trim()} », puis rouvert`);
    /* 5. ↶ / ↷ */
    await p.locator("#undo").tap(); await p.waitForTimeout(200); await p.locator("#undo").tap(); await p.waitForTimeout(200);
    const u5 = await p.evaluate(() => JSON.stringify(__api.F.an || {}));
    await p.locator("#redo").tap(); await p.waitForTimeout(200); await p.locator("#redo").tap(); await p.waitForTimeout(200);
    ok(!/"b"/.test(u5) && /"b"/.test(await p.evaluate(() => JSON.stringify(__api.F.an))), `${tag} px : ↶ ↶ enlève b̂ (${u5}), ↷ ↷ le remet`);
    /* 6. rechargement : parallèles toujours tenues */
    await p.reload(); await p.waitForTimeout(800);
    await move("A", 20, 40); await move("D", -30, 20);
    await move("E", 30, 0); await move("F", -40, 10);
    const k70 = await p.evaluate(() => Object.keys(__api.F.val)[0]), r6 = await p.evaluate(k => { const a = __proto.last.at.find(a => a.key === k); return a ? (a.read !== undefined ? a.read : a.val) : null; }, k70);
    ok(await gap("l1", "l2") < 0.01 && r6 === 70 && await p.evaluate(() => (__api.F.par || []).length === 1 && Object.keys(__api.F.an).length === 2), `${tag} px : après rechargement, A, D, E, F glissés : toujours parallèles, b̂ toujours ${r6}°, noms â et b̂ gardés`);
    /* 7. renommer C en K : le résumé suit, toujours parallèles */
    await p.evaluate(() => { __api.rename("C", "K"); __api.build(); }); await p.waitForTimeout(200); await move("K", -20, -30);
    const s7 = await p.locator("#sum").textContent();
    ok(/\(AB\) \/\/ \(KD\)/.test(s7) && await gap("l1", "l2") < 0.01, `${tag} px : C renommé K : « ${s7.trim()} », toujours parallèles`);
    /* 8. effacer (CD) : le fait du livre s'en va, aucun point accroché à rien */
    await tool("del"); await tap(await lineSpot("l2"));
    ok(await p.evaluate(() => !__api.F.par && !(__api.F.lk || []).some(k => k.t === "par") && __api.F.P.every(q => q.t !== "o" || __api.F.L.some(L => L.id === q.l) || (__api.F.lk || []).some(k => k.id === q.l)) && document.querySelectorAll(".chev").length === 0),
      `${tag} px : (KD) effacée : plus de parallèle du livre ni de flèches, rien d'accroché à rien`);
    await p.locator("#undo").tap(); await p.waitForTimeout(250);
    ok(await gap("l1", "l2") < 0.01 && await p.evaluate(() => (__api.F.par || []).length === 1), `${tag} px : ↶ : (KD) revient, toujours parallèle`);
    /* 9. impossible : une droite et sa perpendiculaire */
    await load(PERP);
    await tool("par"); await tap(await lineSpot("l1")); await tap(await lineSpot("l2"));
    const h9 = await hint();
    ok(/ne peut pas/.test(h9) && await p.evaluate(() => document.querySelectorAll(".chev.off").length) >= 2 && /On sait/.test(await p.locator("#sum").textContent()), `${tag} px : une droite et sa perpendiculaire dites parallèles : « ${h9} », flèches en pointillés`);
    await shot("9-impossible");
    /* 10. sur une photo : 2 droites repérées, dites parallèles, tenues quand on bouge ; message de 2 lignes après le repérage */
    await p.locator("#menu").tap(); await p.locator('[data-fig="vide"]').tap(); await p.waitForTimeout(150);
    await p.evaluate(() => { const c = document.createElement("canvas"); c.width = 1200; c.height = 900; const g = c.getContext("2d"); g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 1200, 900);
      g.strokeStyle = "#222"; g.lineWidth = 4; for (const [x1, y1, x2, y2] of [[100, 300, 1100, 280], [100, 600, 1100, 610], [420, 100, 780, 820]]) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
      return new Promise(r => c.toBlob(bl => { window.__trPick = bl; r(); }, "image/jpeg", 0.9)); });
    await p.locator("#start [data-photo=cam]").tap(); await p.waitForSelector(".ph-crop"); await p.waitForTimeout(250); await p.locator('.ph-crop [data-ph="all"]').tap();
    await p.waitForFunction(() => /repassé/.test(document.querySelector("#hint").textContent), null, { timeout: 8000 }); await p.waitForTimeout(250);
    const lines = await p.evaluate(() => { const ht = document.querySelector("#hint .ht"), lh = parseFloat(getComputedStyle(ht).lineHeight); return Math.round(ht.getBoundingClientRect().height / lh); });
    const btns = await p.evaluate(() => [...document.querySelectorAll("#hint .hb button")].map(b => b.textContent));
    ok(lines <= (tag === "414" ? 2 : 3) && !/[↶↷]/.test(await hint()) && btns.includes("Annuler"), `${tag} px : après le repérage : ${lines} lignes, boutons ${btns.join(" / ")}, pas de ↶ dans le texte (« ${await hint()} »)`);
    await shot("10-photo");
    const ids = await p.evaluate(() => { const sc = __proto.last.sc; return sc.lines.map(m => ({ id: m.id, a: Math.abs(Math.atan2(m.q.y - m.p.y, m.q.x - m.p.x) * 180 / Math.PI) % 180 })).filter(m => m.a < 20 || m.a > 160).map(m => m.id); });
    ok(ids.length === 2, `${tag} px : les 2 droites presque horizontales repérées (${ids.join(", ")})`);
    if (ids.length === 2) {
      const gp0 = await gap(ids[0], ids[1]);
      await tool("par"); await tap(await lineSpot(ids[0])); await tap(await lineSpot(ids[1]));
      const gp1 = await gap(ids[0], ids[1]), lk2 = await p.evaluate(() => (__api.F.lk || []).find(k => k.t === "par"));
      ok(gp0 > 0.5 && gp1 < 0.01 && !!lk2, `${tag} px : photo : les 2 droites dites parallèles (${gp0.toFixed(2)}° → ${gp1.toFixed(3)}°) ; « ${await hint()} »`);
      /* on glisse les ronds de la droite tenue et de l'autre */
      const hs = await p.evaluate(() => __api.F.P.filter(q => q.n[0] === "~" && q.t === "f").map(q => q.n));
      const res = [];
      for (const n of hs.slice(0, 3)) { await tool("move"); const ln = await p.evaluate(n => __api.F.L.find(L => L.p === n || L.q === n).id, n); await tap(await lineSpot(ln)); await p.waitForTimeout(300);
        const s = await pt(n); if (!s) continue; await drag(s, { x: s.x + 15, y: s.y - 40 }); res.push((await gap(ids[0], ids[1])).toFixed(3)); await tap(await lineSpot(ln)); }
      ok(res.length > 0 && res.every(x => +x < 0.01), `${tag} px : photo : on glisse les ronds des droites : toujours parallèles (${res.join(" ")})`);
    }
    /* 12. un croisement sans lettre (poignée invisible) reçoit une lettre déjà prise : l'autre point devient « sans lettre » (entouré), jamais invisible */
    await load({ P: [{ n: "A", t: "f", x: 0, y: 1 }, { n: "~1", t: "f", x: 8, y: 1.5 }, { n: "~2", t: "f", x: 3, y: -1 }, { n: "~3", t: "f", x: 5, y: 6 }, { n: "~4", t: "x", a: "l1", b: "l2" }],
      L: [{ id: "l1", k: "line", p: "A", q: "~1" }, { id: "l2", k: "line", p: "~2", q: "~3" }], mk: {}, all: false });
    await p.evaluate(() => __api.renOpen("~4")); await p.waitForTimeout(450);
    const lab12 = await p.locator("#ren-o").textContent();
    await p.locator("#ren-chips button", { hasText: /^A$/ }).tap(); await p.waitForTimeout(250);
    const r12 = await p.evaluate(() => ({ x: __api.F.P.find(q => q.n === "A").t, old: __api.F.P.filter(q => q.n[0] === "?").map(q => q.t).join(), unk: document.querySelectorAll("circle.unk").length }));
    ok(lab12 === "ce point" && r12.x === "x" && r12.old === "f" && r12.unk === 1, `${tag} px : croisement sans lettre renommé A (lettre prise) : A est au croisement, l'ancien A est entouré (« ${await hint()} »)`);
    /* 13. un point posé sur un côté d'un angle nommé et mesuré : l'angle garde son nom, sa mesure et sa couleur (sa clé change) */
    await load(PAR);
    const k13 = await p.evaluate(() => { const a = __proto.last.at.find(a => a.v === "G" && a.n1 !== "H" && a.n2 !== "H"); __api.F.mk[a.key] = "a"; __api.F.an = { [a.key]: "a" }; __api.F.val = { [a.key]: 70 }; __api.holdAll(); __api.fitAll(false); return a.key; });
    await p.waitForTimeout(300);
    const side = k13.split("|")[1], mid = await p.evaluate(([s]) => { const r0 = document.querySelector("#board").getBoundingClientRect(), q = __proto.last.sc.pts, G = q.find(x => x.n === "G"), S = q.find(x => x.n === s); return { x: r0.left + G.x + (S.x - G.x) * 0.5, y: r0.top + G.y + (S.y - G.y) * 0.5 }; }, [side]);
    await tool("point"); await tap(mid); await p.waitForTimeout(250);
    const r13 = await p.evaluate(() => ({ an: JSON.stringify(__api.F.an), val: JSON.stringify(__api.F.val), lab: [...document.querySelectorAll("text.meas")].map(t => t.textContent).join() }));
    const nk = Object.keys(JSON.parse(r13.an))[0] || "";
    ok(nk !== k13 && nk.startsWith("G|") && JSON.parse(r13.val)[nk] === 70 && /a = 70°/.test(r13.lab), `${tag} px : point posé sur le côté [G${side}) : l'angle garde â = 70° (clé ${k13} → ${nk})`);
    await p.locator("#undo").tap(); await p.waitForTimeout(250);
    ok(await p.evaluate(k => __api.F.an && __api.F.an[k] === "a", k13), `${tag} px : ↶ : le point s'en va, â revient à sa clé d'avant`);
    await ctx.close();
  }
  /* 11. navigation privée (la photo ne peut pas être rangée du tout) : le message le dit, et reste de 2 lignes */
  { const ctx = await b.newContext({ ...devices["iPhone XR"] }), p = await ctx.newPage();
    await ctx.addInitScript(() => { const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function () { throw new DOMException("refusé", "UnknownError"); }; });
    p.on("pageerror", e => errs.push("privée " + e.message));
    await p.goto(URL0); await p.waitForTimeout(500);
    await p.locator("#menu").tap(); await p.locator('[data-fig="vide"]').tap(); await p.waitForTimeout(150);
    await p.evaluate(() => { const c = document.createElement("canvas"); c.width = 1200; c.height = 900; const g = c.getContext("2d"); g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 1200, 900);
      g.strokeStyle = "#222"; g.lineWidth = 4; for (const [x1, y1, x2, y2] of [[260, 760, 980, 700], [980, 700, 560, 260], [560, 260, 260, 760]]) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
      return new Promise(r => c.toBlob(bl => { window.__trPick = bl; r(); }, "image/jpeg", 0.9)); });
    await p.locator("#start [data-photo=cam]").tap(); await p.waitForSelector(".ph-crop"); await p.waitForTimeout(250); await p.locator('.ph-crop [data-ph="all"]').tap();
    await p.waitForFunction(() => /repassé/.test(document.querySelector("#hint").textContent), null, { timeout: 8000 }); await p.waitForTimeout(250);
    const t = (await p.locator("#hint .ht").textContent()).trim(), n = await p.evaluate(() => { const ht = document.querySelector("#hint .ht"); return Math.round(ht.getBoundingClientRect().height / parseFloat(getComputedStyle(ht).lineHeight)); });
    ok(/photo pas gardée/.test(t) && n <= 2, `414 px, navigation privée : « ${t.replace(/\n/g, " / ")} » (${n} lignes)`);
    await ctx.close(); }
  } catch (e) { ok(false, "le test s'est arrêté : " + e.message.split("\n")[0]); }
  await b.close();
  console.log(R.join("\n")); console.log(errs.length ? "Erreurs de la page :\n" + errs.join("\n") : "Aucune erreur dans la page.");
  console.log(`${R.filter(r => r.startsWith("OK")).length}/${R.length} OK`);
})();
