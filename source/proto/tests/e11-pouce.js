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
    /* pouce posé : glisser un point le bouge (Bouger), glisser la feuille la déplace sans zoomer (avant : JSXGraph voyait 2 doigts et zoomait) */
    await p.evaluate(() => { const A = window.__api; A.F = { P: [{ n: "A", t: "f", x: 1, y: 1 }, { n: "B", t: "f", x: 7, y: 1 }, { n: "C", t: "f", x: 3, y: 5 }], L: [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "B", q: "C" }, { id: "l3", k: "seg", p: "C", q: "A" }], mk: {}, all: false }; A.fitAll(false); A.setTool("move"); });
    await p.waitForTimeout(400);
    const cP = () => p.evaluate(() => { const A = window.__api, C = A.F.P.find(q => q.n === "C"), s = A.scr(C.x, C.y), r = document.querySelector("#board").getBoundingClientRect(); return { x: Math.round(s.x + r.left), y: Math.round(s.y + r.top), X: C.x }; });
    const bbox = () => p.evaluate(() => { const b = JXG.boards[Object.keys(JXG.boards)[0]].getBoundingBox(); return b[2] - b[0]; });
    let c0 = await cP(); const th2 = at(0.05, 0.85, 20), fc = { x: c0.x, y: c0.y, id: 21 };
    await T("touchStart", [th2]); await p.waitForTimeout(900);
    await T("touchStart", [th2, fc]); await p.waitForTimeout(60); await T("touchEnd", [fc]); await p.waitForTimeout(300);
    await T("touchStart", [th2, fc]); for (let k = 1; k <= 6; k++) { await T("touchMove", [th2, { ...fc, x: fc.x + 8 * k }]); await p.waitForTimeout(20); }
    await T("touchEnd", [{ ...fc, x: fc.x + 48 }]); await p.waitForTimeout(300);
    ok(Math.abs((await cP()).X - c0.X) > 0.2, `${W} : pouce posé : C choisi puis glissé, il bouge`);
    /* le pouce se lève et se repose : le geste d'après est le 1er avec lui (c'est là que JSXGraph voyait 2 doigts) */
    await T("touchEnd", [th2]); await p.waitForTimeout(200); await T("touchStart", [th2]); await p.waitForTimeout(900);
    const w0 = await bbox(), fg = { ...at(0.6, 0.3, 22) };
    await T("touchStart", [th2, fg]); for (let k = 1; k <= 8; k++) { await T("touchMove", [th2, { ...fg, x: fg.x - 12 * k }]); await p.waitForTimeout(20); }
    await T("touchEnd", [{ ...fg, x: fg.x - 96 }]); await p.waitForTimeout(300); await T("touchEnd", [th2]); await p.waitForTimeout(200);
    const w1 = await bbox(); ok(Math.abs(w1 - w0) < 0.01, `${W} : pouce posé + un doigt qui glisse sur la feuille : elle se déplace, sans zoomer (largeur ${w0.toFixed(2)} → ${w1.toFixed(2)})`);
    /* 2 touchers au doigt à 14-16 px d'une droite (la vidéo : 2 traits presque l'un sur l'autre) : les points vont sur la droite, pas de 2e trait */
    await p.evaluate(() => { const A = window.__api; A.F = { P: [{ n: "A", t: "f", x: 1, y: 1 }, { n: "B", t: "f", x: 7, y: 1 }], L: [{ id: "l1", k: "seg", p: "A", q: "B" }], mk: {}, all: false }; A.fitAll(false); });
    await p.waitForTimeout(300);
    const PS = nm => p.evaluate(nm => { const A = window.__api, q = A.F.P.find(x => x.n === nm), s = A.scr(q.x, q.y), r = document.querySelector("#board").getBoundingClientRect(); return { x: s.x + r.left, y: s.y + r.top }; }, nm);
    const pa = await PS("A"), pb = await PS("B"), tp = async (x, y) => { await p.touchscreen.tap(Math.round(x), Math.round(y)); await p.waitForTimeout(250); };
    await p.locator('[data-tool="seg"]').tap(); await p.waitForTimeout(150);
    await tp((pa.x * 3 + pb.x) / 4, pa.y + 14); await tp((pa.x + pb.x * 3) / 4, pa.y + 16);
    const st2 = await p.evaluate(() => ({ L: window.__api.F.L.length, on: window.__api.F.P.filter(q => q.t === "o" && q.l === "l1").length, h: document.querySelector("#hint").textContent }));
    ok(st2.L === 1 && st2.on === 2, `${W} : 2 touchers à 14-16 px de [AB] : les 2 points sont sur [AB], pas de 2e trait (${st2.L} trait(s), ${st2.on} point(s) dessus)`);
    ok(/déjà sur \(AB\)/.test(st2.h), `${W} : la consigne le dit (« ${st2.h} »)`);
    await p.locator('[data-tool="line"]').tap(); await p.waitForTimeout(150); await tp(pa.x, pa.y); await tp(pb.x, pb.y);
    ok(await p.evaluate(() => window.__api.F.L.length === 1 && window.__api.F.L[0].k === "line"), `${W} : Droite sur A et B d'un segment [AB] : il devient la droite (AB), pas un 2e trait`);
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
    await fr.evaluate(() => { const A = window.__api; A.F = { P: [{ n: "A", t: "f", x: 1, y: 1 }, { n: "B", t: "f", x: 7, y: 1 }, { n: "C", t: "f", x: 3, y: 5 }], L: [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "B", q: "C" }], mk: {}, all: false }; A.setTool("move"); });
    await p.waitForTimeout(200);
    ok(/L'angle cherché : outil Angle/.test(await fr.locator("#hint").textContent()), "appli : barre cachée, pas encore de « ? » : la consigne dit comment marquer l'angle cherché");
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
