/* T8 : le bouton « ? » (toucher ce qu'on veut comprendre) et les visites guidées interactives — tableau-v2.md section 9.
   Depuis source/proto : NODE_PATH=$(npm root -g) node tests/e9.js ; SHOT=dossier pour les captures.
   À 414 et 320 px, au doigt, pour les 9 outils : « ? » puis l'outil → figure d'essai (celle de l'adulte mise de côté, stockage intact) ;
   chaque étape attend le vrai geste, fait au doigt là où le rond pulse (le rond est dans l'écran, pas sous la consigne) ; « Bravo » ;
   « J'ai compris » → la figure de l'adulte revient telle quelle (points, Annuler, vue, outil) ; « Fermer l'essai » au milieu ; « Refaire » ;
   Annuler pendant l'essai ne remonte jamais jusqu'à la figure de l'adulte ; recharger pendant l'essai = la figure de l'adulte. */
const { chromium, devices } = require("playwright");
const path = require("path");
const URL0 = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const SHOT = process.env.SHOT || "";
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };
/* la figure de l'adulte : un quadrilatère EFGH et un angle « ? » (rien à voir avec les figures d'essai) */
const MINE = { P: [{ n: "E", t: "f", x: 0, y: 0 }, { n: "F", t: "f", x: 6, y: -1 }, { n: "G", t: "f", x: 7, y: 4 }, { n: "H", t: "f", x: 1, y: 5 }],
  L: [{ id: "l1", k: "seg", p: "E", q: "F" }, { id: "l2", k: "seg", p: "F", q: "G" }, { id: "l3", k: "seg", p: "G", q: "H" }, { id: "l4", k: "seg", p: "H", q: "E" }], mk: {}, all: false };
const TOOLS = ["move", "point", "seg", "line", "angle", "perp", "par", "name", "del"];
(async () => {
  const b = await chromium.launch();
  try {
  for (const [tag, dev] of [["414", devices["iPhone XR"]], ["320", { ...devices["iPhone SE"], viewport: { width: 320, height: 568 } }]]) {
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: SHOT ? 2 : 1 }), p = await ctx.newPage();
    p.on("pageerror", e => errs.push(tag + " " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push(tag + " " + m.text()); });
    await p.goto(URL0); await p.waitForTimeout(500);
    const cdp = await ctx.newCDPSession(p);
    const T = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i })) });
    const tap = async q => { await T("touchStart", [q]); await T("touchEnd", []); await p.waitForTimeout(260); };
    const drag = async (q, dx, dy) => { await T("touchStart", [q]); for (let k = 1; k <= 8; k++) { await T("touchMove", [{ x: q.x + dx * k / 8, y: q.y + dy * k / 8 }]); await p.waitForTimeout(16); } await T("touchEnd", []); await p.waitForTimeout(300); };
    const hint = async () => (await p.locator("#hint").innerText()).trim().replace(/\n/g, " ");
    const leak = [];
    const shot = async n => { leak.push(...(await p.evaluate(() => [...document.querySelectorAll("[hidden]")].filter(e => e.getClientRects().length).map(e => "#" + (e.id || e.className)))).map(x => n + " " + x));
      if (SHOT) await p.screenshot({ path: `${SHOT}/e9-${tag}-${n}.png` }); };
    const st = () => p.evaluate(() => ({ F: JSON.stringify(__api.F), store: localStorage.getItem("proto-tableau-v1"), bb: __proto.board.getBoundingBox().map(v => Math.round(v * 100) / 100), tour: document.documentElement.classList.contains("tour"),
      tool: document.querySelector("#bar [aria-pressed=true]")?.dataset.tool || document.querySelector("#more[aria-pressed=true]") && "more" }));
    /* le rond : dans l'écran, sur rien qui prenne le doigt à sa place (consigne, boutons du haut) sauf ce qu'il montre */
    const dot = () => p.evaluate(() => { const d = document.querySelector("#tour-dot"); if (!d || d.hidden) return null; const r = d.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const top = document.elementFromPoint(x, y), h = document.querySelector("#hint").getBoundingClientRect();
      return { x, y, in: x >= 0 && x <= innerWidth && y >= 0 && y <= innerHeight, hint: x > h.left && x < h.right && y > h.top && y < h.bottom, on: top ? (top.id || top.tagName) : "" }; });
    const setUp = async () => { await p.evaluate(f => { __api.F = JSON.parse(JSON.stringify(f)); __api.fitAll(false); __api.setTool("move"); __api.draw(); }, MINE); await p.waitForTimeout(300);
      /* un geste de l'adulte : un point glissé (Annuler a quelque chose) ; puis la figure est gardée */
      await p.evaluate(() => { const F = __api.F; F.P[0].x = 0.4; __api.F = F; __api.draw(); });
      /* et un vrai geste qui laisse quelque chose à Annuler : l'angle en E colorié (outil Angle) */
      await p.evaluate(() => { __api.setTool("angle"); const a = __proto.last.at.find(q => q.v === "E"), d = (a.a + a.span / 2) * Math.PI / 180; __api.onTap({ x: a.V.x + 45 * Math.cos(d), y: a.V.y + 45 * Math.sin(d) }); __api.setTool("move"); });
      await p.waitForTimeout(150); };
    const pick = async t => { if (t === "move") return p.evaluate(() => __api.setTool("move"));
      if (["perp", "par", "name", "del"].includes(t)) { await p.locator("#more").tap(); await p.waitForTimeout(200); await p.locator(`#more-list [data-tool="${t}"]`).tap(); }
      else await p.locator(`#bar [data-tool="${t}"]`).tap(); await p.waitForTimeout(250); };
    /* « ? » puis l'outil (un outil de « Plus » : « Plus » s'ouvre, toujours en mode aide) */
    const openTour = async t => { await p.locator("#help").tap(); await p.waitForTimeout(250);
      if (["perp", "par", "name", "del"].includes(t)) { await p.locator("#more").tap(); await p.waitForTimeout(250); await p.locator(`#more-list [data-tool="${t}"]`).tap(); }
      else await p.locator(`#bar [data-tool="${t}"]`).tap(); await p.waitForTimeout(400); };
    let n = 0;
    /* 0. le mode « ? » : barre du haut sans chevauchement, explications, rien ne se fait à la place */
    await setUp();
    { const r = await p.evaluate(() => { const bs = [...document.querySelectorAll(".top button")].filter(e => e.getClientRects().length).map(e => ({ id: e.id, r: e.getBoundingClientRect() }));
        const ov = []; for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i].r, b = bs[j].r; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) ov.push(bs[i].id + "/" + bs[j].id); }
        const h = document.querySelector("#help").getBoundingClientRect(); return { ov, w: h.width, in: h.right <= innerWidth, montre: !!document.querySelector('#hint [data-act="tour"]') }; });
      ok(!r.ov.length && r.w >= 44 && r.in && !r.montre, `${tag} : « ? » en haut (${Math.round(r.w)} px), rien ne se chevauche${r.ov.length ? " : " + r.ov.join(", ") : ""} ; plus de « Montre-moi » dans les consignes`); }
    /* avec une photo (mise de côté : 📷 en haut) : sur téléphone, 📷 passe dans ⋯ ; rien ne se chevauche */
    { await p.evaluate(() => { const F = __api.F; F.phOff = { k: "ph-x", x: 0, y: 0, w: 4, h: 3, o: 1 }; __api.F = F; });
      const r = await p.evaluate(() => { const bs = [...document.querySelectorAll(".top button")].filter(e => e.getClientRects().length).map(e => ({ id: e.id, r: e.getBoundingClientRect() }));
        const ov = []; for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i].r, b = bs[j].r; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) ov.push(bs[i].id + "/" + bs[j].id); }
        return { ov, ids: bs.map(b => b.id).join(" ") }; });
      await p.locator("#menu").tap(); await p.waitForTimeout(200); const mph = await p.locator("#m-ph").isVisible(), phb = await p.locator("#phb").isVisible();
      if (mph) { await p.locator("#m-ph").tap(); await p.waitForTimeout(200); }
      const back = await p.locator("#ph-back").isVisible();
      ok(!r.ov.length && (phb || (mph && back)), `${tag} : avec une photo : ${r.ids} sans chevauchement ; 📷 ${phb ? "en haut" : "dans ⋯ (« La photo… » ouvre ses choix)"}`);
      await p.evaluate(() => { document.querySelector("#ph-list").hidden = true; document.querySelector("#menu-list").hidden = true; const F = __api.F; delete F.phOff; __api.F = F; }); }
    await p.locator("#help").tap(); await p.waitForTimeout(250);
    ok(/Touche ce que tu veux comprendre/.test(await hint()) && await p.evaluate(() => document.documentElement.classList.contains("help")), `${tag} : « ? » : « ${await hint()} »`);
    await shot("aide-1");
    { const all0 = await p.evaluate(() => __api.F.all); await p.locator("#all").tap(); await p.waitForTimeout(250); const d = await dot();
      ok(/^Mesures/.test(await hint()) && /preuve/.test(await hint()) && await p.evaluate(() => __api.F.all) === all0 && d, `${tag} : « ? » puis Mesures : « ${await hint()} » ; les mesures ne changent pas ; un rond l'entoure`); }
    { const e = await p.evaluate(() => { const r0 = document.querySelector("#board").getBoundingClientRect(), q = __proto.last.sc.pts.find(x => x.n === "G"); return { x: q.x + r0.left, y: q.y + r0.top }; });
      await tap(e); ok(/^Un point/.test(await hint()) && await p.evaluate(() => __proto.focus) === null && /Essayer/.test(await hint()), `${tag} : « ? » puis un point : « ${await hint()} » ; le point n'est pas choisi`);
      await shot("aide-2"); }
    { const fb = await p.evaluate(() => __api.F.P.length); const r0 = await p.locator("#board").boundingBox(); await tap({ x: r0.x + 20, y: r0.y + r0.height * 0.55 });
      ok(/^La feuille/.test(await hint()) && await p.evaluate(() => __api.F.P.length) === fb, `${tag} : « ? » puis la feuille : « ${await hint()} » ; aucun point posé`); }
    await p.locator('#hint button', { hasText: "Fermer" }).tap(); await p.waitForTimeout(250);
    ok(!(await p.evaluate(() => document.documentElement.classList.contains("help"))) && /Touche un point/.test(await hint()), `${tag} : « Fermer » : la consigne de l'outil revient (« ${await hint()} »)`);
    await p.locator("#help").tap(); await p.waitForTimeout(200); await p.locator("#help").tap(); await p.waitForTimeout(200);
    ok(!(await p.evaluate(() => document.documentElement.classList.contains("help"))), `${tag} : « ? » touché 2 fois : le mode aide s'arrête`);
    for (const t of TOOLS) {
      await setUp(); await pick(t);
      const s0 = await st(); if (t === "move") ok(s0.store && /"E"/.test(s0.store), `${tag} : la figure de l'adulte est bien gardée dans le stockage avant l'essai`);
      const H0 = await p.evaluate(() => document.querySelector("#undo").disabled);
      if (t === "move") ok(!H0 && /"a"/.test(JSON.stringify(JSON.parse(s0.F).mk)), `${tag} : avant l'essai, l'adulte a un geste à annuler (angle colorié)`);
      await openTour(t);
      let s = await st(); const f1 = JSON.parse(s.F);
      ok(s.tour && !f1.P.some(q => q.n === "E") && s.store === s0.store, `${tag} ${t} : l'essai a sa petite figure, celle de l'adulte est de côté (stockage intact)`);
      ok(await p.locator("#bar").isHidden() && await p.locator("#undo").isVisible(), `${tag} ${t} : pendant l'essai : pas de barre d'outils, Annuler reste`);
      if (n++ === 0) await shot(t + "-1");
      /* les étapes, au doigt, là où le rond pulse */
      for (let k = 0; k < 3 && !/Bravo/.test(await hint()); k++) {
        const d = await dot(), h = await hint();
        ok(d && d.in && !d.hint, `${tag} ${t} : « ${h.replace(/ Fermer l'essai$/, "")} » : le rond est dans l'écran${d && d.hint ? " (sous la consigne !)" : ""}`);
        if (!d) break;
        if (t === "move" && /Glisse/.test(h)) await drag({ x: d.x, y: d.y }, 50, -40); else await tap({ x: d.x, y: d.y });
        await p.waitForTimeout(150);
      }
      const hb = await hint();
      ok(/^Bravo/.test(hb) && /J'ai compris/.test(hb) && /Refaire/.test(hb), `${tag} ${t} : « ${hb} »`);
      ok(hb.replace(/Refaire|J'ai compris/g, "").split(/\s+/).filter(Boolean).length <= 20, `${tag} ${t} : 20 mots au plus`);
      if (t === "del") await shot("del-bravo");
      s = await st(); ok(s.store === s0.store, `${tag} ${t} : rien de l'essai n'est écrit dans le stockage`);
      /* Annuler pendant l'essai : jamais jusqu'à la figure de l'adulte */
      for (let k = 0; k < 6; k++) { const dis = await p.evaluate(() => document.querySelector("#undo").disabled); if (dis) break; await p.locator("#undo").tap(); await p.waitForTimeout(120); }
      s = await st(); ok(!JSON.parse(s.F).P.some(q => q.n === "E"), `${tag} ${t} : Annuler pendant l'essai s'arrête au début de l'essai`);
      await p.locator('#hint button', { hasText: "J'ai compris" }).tap().catch(async () => { const h = await hint(); ok(false, `${tag} ${t} : ni « J'ai compris » ni « Fermer » : « ${h} »`); await p.locator('#hint button', { hasText: "Fermer" }).tap({ timeout: 2000 }); });
      await p.waitForTimeout(400); s = await st();
      ok(!s.tour && s.F === s0.F && s.store === s0.store && JSON.stringify(s.bb) === JSON.stringify(s0.bb), `${tag} ${t} : « J'ai compris » : la figure de l'adulte revient telle quelle (points, vue)${s.F !== s0.F ? " [points]" : ""}${s.store !== s0.store ? " [stockage]" : ""}${JSON.stringify(s.bb) !== JSON.stringify(s0.bb) ? " [vue " + JSON.stringify(s0.bb) + " → " + JSON.stringify(s.bb) + "]" : ""}${s.tour ? " [essai encore ouvert]" : ""}`);
      ok(await p.evaluate(() => document.querySelector("#undo").disabled) === H0 && /ta figure est revenue/.test(await hint()) && await p.locator("#bar").isVisible(), `${tag} ${t} : Annuler comme avant, la barre revient ; « ${await hint()} »`);
    }
    /* « Fermer l'essai » au milieu */
    await setUp(); await pick("seg"); let s0 = await st();
    await openTour("seg");
    let d = await dot(); await tap(d);
    await p.locator('#hint button', { hasText: "Fermer" }).tap(); await p.waitForTimeout(400); let s = await st();
    ok(!s.tour && s.F === s0.F && s.store === s0.store, `${tag} : « Fermer l'essai » au milieu : la figure de l'adulte revient`);
    /* « Refaire » : l'essai recommence au début, toujours sans toucher à la figure de l'adulte */
    await pick("angle"); s0 = await st(); await openTour("angle");
    for (let k = 0; k < 2; k++) { d = await dot(); await tap(d); }
    await p.locator('#hint button', { hasText: "Refaire" }).tap(); await p.waitForTimeout(400);
    s = await st(); ok(s.tour && /^Touche l'intérieur/.test(await hint()) && JSON.stringify(JSON.parse(s.F).mk) === "{}", `${tag} : « Refaire » : l'essai recommence (« ${await hint()} »)`);
    await p.locator('#hint button', { hasText: "Fermer" }).tap(); await p.waitForTimeout(400); s = await st();
    ok(!s.tour && s.F === s0.F, `${tag} : après « Refaire » puis « Fermer » : la figure de l'adulte`);
    /* recharger pendant l'essai : la figure de l'adulte (gardée), pas l'essai */
    await setUp(); s0 = await st(); await pick("point"); await openTour("point");
    await p.reload(); await p.waitForTimeout(700);
    const fr = await p.evaluate(() => __api.F.P.map(q => q.n).join(""));
    ok(fr === "EFGH" && !(await st()).tour, `${tag} : recharger pendant l'essai : la figure de l'adulte (${fr})`);
    ok(!leak.length, `${tag} : aucun élément caché qui se voit quand même${leak.length ? " : " + [...new Set(leak)].join(", ") : ""}`);
    await ctx.close();
  }
  } catch (e) { R.push("ÉCHEC plantage : " + e.message.split("\n")[0]); process.exitCode = 1; } finally { await b.close(); }
  ok(!errs.length, "aucune erreur dans la page" + (errs.length ? " : " + errs.slice(0, 3).join(" | ") : ""));
  console.log(R.join("\n"));
  console.log(`\n${R.filter(r => r.startsWith("OK")).length} OK, ${R.filter(r => !r.startsWith("OK")).length} échec(s)`);
})();
