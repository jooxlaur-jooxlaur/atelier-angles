/* T8 : les visites guidées interactives (« Montre-moi » dans la consigne de chaque outil) — tableau-v2.md section 9.
   Depuis source/proto : NODE_PATH=$(npm root -g) node tests/e9.js ; SHOT=dossier pour les captures.
   À 414 et 320 px, au doigt, pour les 9 outils : « Montre-moi » → figure d'essai (celle de l'adulte mise de côté, stockage intact) ;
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
    let n = 0;
    for (const t of TOOLS) {
      await setUp(); await pick(t);
      const s0 = await st(); if (t === "move") ok(s0.store && /"E"/.test(s0.store), `${tag} : la figure de l'adulte est bien gardée dans le stockage avant l'essai`);
      const H0 = await p.evaluate(() => document.querySelector("#undo").disabled);
      if (t === "move") ok(!H0 && /"a"/.test(JSON.stringify(JSON.parse(s0.F).mk)), `${tag} : avant l'essai, l'adulte a un geste à annuler (angle colorié)`);
      const mm = p.locator('#hint [data-act="tour"]');
      ok(await mm.isVisible() && (await mm.boundingBox()).height >= 40, `${tag} ${t} : la consigne de l'outil a « Montre-moi » (${Math.round((await mm.boundingBox() || { height: 0 }).height)} px)`);
      await mm.tap(); await p.waitForTimeout(400);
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
      await p.locator('#hint button', { hasText: "J'ai compris" }).tap().catch(async () => { await p.locator('#hint button', { hasText: "Fermer" }).tap(); });
      await p.waitForTimeout(400); s = await st();
      ok(!s.tour && s.F === s0.F && s.store === s0.store && JSON.stringify(s.bb) === JSON.stringify(s0.bb), `${tag} ${t} : « J'ai compris » : la figure de l'adulte revient telle quelle (points, vue)`);
      ok(await p.evaluate(() => document.querySelector("#undo").disabled) === H0 && /ta figure est revenue/.test(await hint()) && await p.locator("#bar").isVisible(), `${tag} ${t} : Annuler comme avant, la barre revient ; « ${await hint()} »`);
    }
    /* « Fermer l'essai » au milieu */
    await setUp(); await pick("seg"); let s0 = await st();
    await p.locator('#hint [data-act="tour"]').tap(); await p.waitForTimeout(400);
    let d = await dot(); await tap(d);
    await p.locator('#hint button', { hasText: "Fermer" }).tap(); await p.waitForTimeout(400); let s = await st();
    ok(!s.tour && s.F === s0.F && s.store === s0.store, `${tag} : « Fermer l'essai » au milieu : la figure de l'adulte revient`);
    /* « Refaire » : l'essai recommence au début, toujours sans toucher à la figure de l'adulte */
    await pick("angle"); s0 = await st(); await p.locator('#hint [data-act="tour"]').tap(); await p.waitForTimeout(400);
    for (let k = 0; k < 2; k++) { d = await dot(); await tap(d); }
    await p.locator('#hint button', { hasText: "Refaire" }).tap(); await p.waitForTimeout(400);
    s = await st(); ok(s.tour && /^Touche l'intérieur/.test(await hint()) && JSON.stringify(JSON.parse(s.F).mk) === "{}", `${tag} : « Refaire » : l'essai recommence (« ${await hint()} »)`);
    await p.locator('#hint button', { hasText: "Fermer" }).tap(); await p.waitForTimeout(400); s = await st();
    ok(!s.tour && s.F === s0.F, `${tag} : après « Refaire » puis « Fermer » : la figure de l'adulte`);
    /* recharger pendant l'essai : la figure de l'adulte (gardée), pas l'essai */
    await setUp(); s0 = await st(); await pick("point"); await p.locator('#hint [data-act="tour"]').tap(); await p.waitForTimeout(300);
    await p.reload(); await p.waitForTimeout(700);
    const fr = await p.evaluate(() => __api.F.P.map(q => q.n).join(""));
    ok(fr === "EFGH" && !(await st()).tour, `${tag} : recharger pendant l'essai : la figure de l'adulte (${fr})`);
    ok(!leak.length, `${tag} : aucun élément caché qui se voit quand même${leak.length ? " : " + [...new Set(leak)].join(", ") : ""}`);
    await ctx.close();
  }
  } finally { await b.close(); }
  ok(!errs.length, "aucune erreur dans la page" + (errs.length ? " : " + errs.slice(0, 3).join(" | ") : ""));
  console.log(R.join("\n"));
  console.log(`\n${R.filter(r => r.startsWith("OK")).length} OK, ${R.filter(r => !r.startsWith("OK")).length} échec(s)`);
})();
