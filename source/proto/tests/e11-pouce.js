/* 10 décembre, vidéo de la tablette couchée : « ça ne fonctionne plus » et « comment enlever la barre Figure, Énoncé, Chercher ? ».
   1. Un doigt posé et immobile sur la figure (le pouce qui tient la tablette) bloquait TOUS les touchers suivants : on comptait les doigts posés,
      un 2e doigt = un geste. Maintenant : un doigt posé depuis plus de 0,6 s et qui ne bouge pas ne compte pas. Pincer, 2 doigts ensemble : rien n'est posé.
   2. La barre des 3 temps se cache (✕ au bout, ou ⋯), gardé sur l'appareil, et revient par ⋯.
   Depuis source/proto, racine du dépôt servie en http : URL=http://localhost:PORT/ node tests/e11-pouce.js */
const { chromium } = require("playwright");
const ROOT = (process.env.URL || "http://localhost:8765/").replace(/proto\/tableau\.html$/, "");
(async () => { const b = await chromium.launch(); let f = 0; const ok = (c, m) => { console.log((c ? "OK   " : "ÉCHEC ") + m); if (!c) f++; };
  /* ---- 1. les touchers, avec de vrais doigts (événements tactiles du navigateur, chacun son numéro ; touchEnd donne les doigts qui se lèvent) ---- */
  for (const [W, H] of [[1280, 800], [414, 896]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 500 }); const p = await ctx.newPage();
    await p.goto(ROOT + "proto/tableau.html"); await p.waitForTimeout(1200);
    const st = await p.$("#start-draw"); if (st && await st.isVisible()) await st.tap(); await p.waitForTimeout(200);
    const cdp = await ctx.newCDPSession(p); let on = [];
    const T = async (type, pts) => { on = pts; await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(q => ({ x: q.x, y: q.y, id: q.id })) }); };
    const n = () => p.evaluate(() => window.__api.F.P.length);
    const free = await p.evaluate(() => { const r = document.querySelector("#board").getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
    const at = (fx, fy, id) => ({ x: Math.round(free.l + free.w * fx), y: Math.round(free.t + free.h * fy), id });
    await p.locator('[data-tool="point"]').tap(); await p.waitForTimeout(150);
    const thumb = at(0.08, 0.6, 1);
    let n0 = await n(); await T("touchStart", [at(0.4, 0.3, 5)]); await p.waitForTimeout(60); await T("touchEnd", []); await p.waitForTimeout(250);
    ok(await n() === n0 + 1, `${W} : un toucher pose un point`);
    /* le pouce posé, immobile, 1 s : puis 3 touchers d'un autre doigt */
    n0 = await n(); await T("touchStart", [thumb]); await p.waitForTimeout(1000);
    for (const [i, fx] of [[2, 0.35], [3, 0.5], [4, 0.65]]) { const q = at(fx, 0.18, i); await T("touchStart", [thumb, q]); await p.waitForTimeout(70); await T("touchEnd", [q]); await p.waitForTimeout(250); }
    ok(await n() === n0 + 3, `${W} : pouce posé sur la figure : les 3 touchers d'un autre doigt posent 3 points (${(await n()) - n0})`);
    await T("touchEnd", []); await p.waitForTimeout(250);
    ok(await n() === n0 + 3, `${W} : le pouce qui se lève ne pose rien`);
    /* 2 doigts posés presque ensemble, levés sans bouger : un geste, pas un point */
    n0 = await n(); const a = at(0.3, 0.5, 6), c = at(0.6, 0.5, 7);
    await T("touchStart", [a]); await p.waitForTimeout(30); await T("touchStart", [a, c]); await p.waitForTimeout(80); await T("touchEnd", [a]); await T("touchEnd", []); await p.waitForTimeout(250);
    ok(await n() === n0, `${W} : 2 doigts ensemble : aucun point`);
    /* pincer (les 2 doigts s'écartent) : aucun point */
    n0 = await n(); await T("touchStart", [a]); await p.waitForTimeout(30); await T("touchStart", [a, c]);
    for (let k = 1; k <= 5; k++) { await T("touchMove", [{ ...a, x: a.x - 12 * k }, { ...c, x: c.x + 12 * k }]); await p.waitForTimeout(16); }
    await T("touchEnd", [{ ...a, x: a.x - 60 }]); await T("touchEnd", []); await p.waitForTimeout(250);
    ok(await n() === n0, `${W} : pincer : aucun point`);
    /* pouce posé, l'autre doigt glisse (déplacer la feuille) : aucun point */
    n0 = await n(); await T("touchStart", [thumb]); await p.waitForTimeout(800); const g = at(0.5, 0.4, 8);
    await T("touchStart", [thumb, g]); for (let k = 1; k <= 5; k++) { await T("touchMove", [thumb, { ...g, y: g.y + 10 * k }]); await p.waitForTimeout(16); }
    await T("touchEnd", [{ ...g, y: g.y + 50 }]); await T("touchEnd", []); await p.waitForTimeout(250);
    ok(await n() === n0, `${W} : pouce posé + un doigt qui glisse : aucun point`);
    /* et ensuite tout marche encore (rien de coincé) */
    n0 = await n(); await T("touchStart", [at(0.45, 0.7, 9)]); await p.waitForTimeout(60); await T("touchEnd", []); await p.waitForTimeout(250);
    ok(await n() === n0 + 1, `${W} : après tout ça, un toucher pose encore un point`);
    /* Segment avec le pouce posé : 2 touchers = un trait */
    await p.locator('[data-tool="seg"]').tap(); await p.waitForTimeout(150); const l0 = await p.evaluate(() => window.__api.F.L.length);
    await T("touchStart", [thumb]); await p.waitForTimeout(900);
    for (const [i, fx] of [[10, 0.25], [11, 0.75]]) { const q = at(fx, 0.6, i); await T("touchStart", [thumb, q]); await p.waitForTimeout(70); await T("touchEnd", [q]); await p.waitForTimeout(250); }
    await T("touchEnd", []); await p.waitForTimeout(200);
    ok(await p.evaluate(() => window.__api.F.L.length) === l0 + 1, `${W} : pouce posé : Segment, 2 touchers = un trait`);
    await ctx.close();
  }
  /* ---- 2. la barre des 3 temps se cache, dans l'appli ---- */
  { const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true }); const p = await ctx.newPage();
    await p.goto(ROOT + "index.html#livre"); await p.waitForTimeout(2500);
    const fr = p.frames().find(x => /tableau\.html/.test(x.url())); const st = await fr.$("#start-draw"); if (st && await st.isVisible()) await st.tap(); await p.waitForTimeout(300);
    const seen = sel => fr.evaluate(s => { const e = document.querySelector(s); return !!e && !e.closest("[hidden]") && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; }, sel);
    ok(await seen("#sum [data-tp='1']"), "appli : la barre Figure · Énoncé · Chercher est là au départ");
    ok(await seen("#sum [data-tpx]"), "appli : son ✕ est là");
    const bx = await fr.evaluate(() => { const r = document.querySelector("#sum [data-tpx]").getBoundingClientRect(); return [r.width, r.height]; });
    ok(bx[0] >= 44 && bx[1] >= 44, `appli : le ✕ fait 44 px au moins (${bx.map(Math.round).join(" × ")})`);
    await fr.locator("#sum [data-tpx]").tap(); await p.waitForTimeout(300);
    ok(!(await seen("#sum")), "appli : ✕ touché : la barre n'est plus à l'écran");
    ok(/⋯/.test(await fr.locator("#hint").textContent()), "appli : la consigne dit comment la remettre (⋯)");
    ok(!/Énoncé/.test(await fr.evaluate(() => { window.__api.setTool("move"); return document.querySelector("#hint").textContent; })), "appli : Bouger ne parle plus de « 2 Énoncé »");
    await p.reload(); await p.waitForTimeout(2500); const fr2 = p.frames().find(x => /tableau\.html/.test(x.url())); const st2 = await fr2.$("#start-draw"); if (st2 && await st2.isVisible()) await st2.tap(); await p.waitForTimeout(200);
    ok(!(await fr2.evaluate(() => { const e = document.querySelector("#sum"); return !e.hidden && e.getClientRects().length > 0; })), "appli : après rechargement, toujours cachée");
    await fr2.locator("#menu").tap(); await p.waitForTimeout(200);
    ok(/Montrer Figure, Énoncé, Chercher/.test(await fr2.locator("#m-temps").textContent()), "appli : ⋯ propose « Montrer Figure, Énoncé, Chercher »");
    await fr2.locator("#m-temps").tap(); await p.waitForTimeout(300);
    ok(await fr2.evaluate(() => !!document.querySelector("#sum [data-tp='1']") && document.querySelector("#sum").getClientRects().length > 0), "appli : elle revient");
    await ctx.close();
    /* le Tableau seul (sans l'appli) : pas de barre, pas d'entrée dans ⋯ */
    const c2 = await b.newContext({ viewport: { width: 414, height: 896 }, hasTouch: true }); const q = await c2.newPage(); await q.goto(ROOT + "proto/tableau.html"); await q.waitForTimeout(800);
    ok(await q.evaluate(() => document.querySelector("#m-temps").hidden), "Tableau seul : pas d'entrée « Cacher Figure… » dans ⋯"); await c2.close();
  }
  await b.close(); console.log(f ? `${f} échec(s)` : "Tout est OK"); process.exitCode = f ? 1 : 0; })();
