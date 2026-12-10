/* T2 : toucher, puis agir — la bulle à côté de l'objet touché (tableau-v2.md 10 bis, diagnostic.md H2 ; 10 décembre, nuit).
   Depuis source/proto : NODE_PATH=$(npm root -g) node tests/e6.js ; SHOT=dossier pour les captures.
   À 414 et 320 px, au doigt. Chemins : point (Lettre, Décrocher, Effacer + Annuler), trait (Nom, Prolonger, Perpendiculaire par…, Parallèle :
   construire ou « le livre le dit », Effacer), retour tout seul à Bouger (0 erreur de mode), bulle à côté de l'objet, jamais dessus,
   cachée pendant le glissé et revenue après, fermée par un toucher ailleurs, un autre outil, Annuler ; nombre de touchers avant / après. */
const { chromium, devices } = require("playwright");
const path = require("path");
const URL0 = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const SHOT = process.env.SHOT || "";
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };
/* triangle ABC (segments), D posé sur [AB], une droite (EF) à part */
const FIG = { P: [{ n: "A", t: "f", x: 0, y: 0 }, { n: "B", t: "f", x: 6, y: 0 }, { n: "C", t: "f", x: 2, y: 4 }, { n: "D", t: "o", l: "l1", x: 3, y: 0 },
  { n: "E", t: "f", x: 7, y: 5 }, { n: "F", t: "f", x: 10, y: 1 }],
  L: [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "B", q: "C" }, { id: "l3", k: "seg", p: "C", q: "A" }, { id: "l4", k: "line", p: "E", q: "F" }], mk: {}, all: false };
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
    const tap = async q => { taps++; await T("touchStart", [q]); await T("touchEnd", []); await p.waitForTimeout(160); };
    const hint = async () => (await p.locator("#hint").textContent()).trim().replace(/\n/g, " ");
    const pt = n => p.evaluate(n => { const r0 = document.querySelector("#board").getBoundingClientRect(), q = __proto.last.sc.pts.find(x => x.n === n); return q && { x: q.x + r0.left, y: q.y + r0.top }; }, n);
    const lineSpot0 = id => p.evaluate(id => { const r0 = document.querySelector("#board").getBoundingClientRect(), sc = __proto.last.sc, L = sc.lines.find(m => m.id === id), W = r0.width, H = r0.height;
      let best = null; for (let t = -3; t <= 4; t += 0.02) { if (L.k === "seg" && (t < 0.05 || t > 0.95)) continue; const x = L.p.x + t * (L.q.x - L.p.x), y = L.p.y + t * (L.q.y - L.p.y); if (x < 30 || x > W - 30 || y < 120 || y > H - 200) continue;
        const d = Math.min(...sc.pts.map(q => Math.hypot(q.x - x, q.y - y)), ...sc.lines.filter(m => m.id !== id).map(m => { const dx = m.q.x - m.p.x, dy = m.q.y - m.p.y; return Math.abs((x - m.p.x) * dy - (y - m.p.y) * dx) / Math.hypot(dx, dy); }));
        if (!best || d > best.d) best = { x: x + r0.left, y: y + r0.top, d }; } return best; }, id);
    /* le trait est peut-être hors de la vue (la feuille s'est approchée d'un point) : toute la figure d'abord */
    const spot = async id => { let q = await lineSpot0(id); if (!q) { await p.locator("#home").tap(); await p.waitForTimeout(450); q = await lineSpot0(id); } return q; };
    /* un endroit vide : dans la feuille, loin des points et des traits, pas sous la bulle ni un bouton */
    const empty = () => p.evaluate(() => { const r0 = document.querySelector("#board").getBoundingClientRect(), sc = __proto.last.sc, fa = __api.freeArea(), bb = document.querySelector("#bub").getBoundingClientRect();
      for (let y = fa.top + 20; y < fa.bot - 20; y += 13) for (let x = 20; x < fa.W - 20; x += 13) { const X = x + r0.left, Y = y + r0.top;
        if (X > bb.left - 10 && X < bb.right + 10 && Y > bb.top - 10 && Y < bb.bottom + 10) continue; if (document.elementFromPoint(X, Y).closest("button,[data-avoid]")) continue;
        if (sc.pts.some(q => Math.hypot(q.x - x, q.y - y) < 60)) continue;
        if (sc.lines.some(m => { const dx = m.q.x - m.p.x, dy = m.q.y - m.p.y; return Math.abs((x - m.p.x) * dy - (y - m.p.y) * dx) / Math.hypot(dx, dy) < 40; })) continue; return { x: X, y: Y }; } return null; });
    const shot = async n => { if (SHOT) await p.screenshot({ path: `${SHOT}/e6-${tag}-${n}.png` }); };
    const load = async f => { await p.evaluate(f => { __api.F = JSON.parse(JSON.stringify(f)); __api.fitAll(false); __api.setTool("move"); }, f); await p.waitForTimeout(400); };
    /* la bulle : ses boutons, sa boîte, et ce qu'elle cache */
    const bub = (n, at) => p.evaluate(([n, at]) => { const e = document.querySelector("#bub"); if (e.hidden) return { on: false };
      const r = e.getBoundingClientRect(), r0 = document.querySelector("#board").getBoundingClientRect(), q = n ? __proto.last.sc.pts.find(x => x.n === n) : null, A = q ? { x: q.x + r0.left, y: q.y + r0.top } : at;
      const dx = Math.max(r.left - A.x, 0, A.x - r.right), dy = Math.max(r.top - A.y, 0, A.y - r.bottom);
      const name = n && [...document.querySelectorAll(".ov-labs text.name")].find(t => t.textContent === n), nb = name && name.getBoundingClientRect();
      return { on: true, bs: [...e.querySelectorAll("button")].map(b => b.dataset.b), t: [...e.querySelectorAll("button")].map(b => b.textContent), small: [...e.querySelectorAll("button")].filter(b => b.getBoundingClientRect().height < 44).length,
        inV: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, gap: Math.hypot(dx, dy), cover: dx === 0 && dy === 0, coverName: !!nb && !(nb.right <= r.left || nb.left >= r.right || nb.bottom <= r.top || nb.top >= r.bottom),
        hid: [...__proto.last.sc.pts.filter(q => !q.n.startsWith("~") && q.x + r0.left > r.left - 6 && q.x + r0.left < r.right + 6 && q.y + r0.top > r.top - 6 && q.y + r0.top < r.bottom + 6).map(q => q.n),
          ...[...document.querySelectorAll(".ov-labs text.name")].filter(t => { const b = t.getBoundingClientRect(); return !(b.right <= r.left || b.left >= r.right || b.bottom <= r.top || b.top >= r.bottom); }).map(t => "lettre " + t.textContent)] }; }, [n, at]);
    const press = async id => { await p.waitForTimeout(450); taps++; await p.locator(`#bub [data-b="${id}"]`).tap(); await p.waitForTimeout(250); };
    const st = () => p.evaluate(() => ({ tool: document.querySelector('#bar [data-tool="move"]').getAttribute("aria-pressed"), F: __api.F }));

    /* 0. au démarrage, rien n'est écrit (sinon une lecture ratée écraserait la figure gardée par une feuille vide) ; au 1er geste, si */
    ok(await p.evaluate(() => localStorage.getItem("proto-tableau-v1")) === null, `${tag} : ouvert sans figure gardée : le Tableau n'écrit rien tant qu'on ne change rien`);
    await load(FIG);
    /* 1. un point libre */
    await tap(await pt("A")); await p.waitForTimeout(300);
    let u = await bub("A");
    ok(u.on && u.bs.join() === "nom,eff" && !u.small && u.inV && !u.cover && !u.coverName && !u.hid.length && u.gap < 60, `${tag} : toucher A (Bouger) : la bulle s'ouvre à côté de lui (${Math.round(u.gap)} px), sans le cacher ni aucun point ou lettre : Lettre, Effacer ; boutons de 44 px (${JSON.stringify(u)})`);
    await shot("point");
    /* pendant le glissé de A : la bulle se cache ; après : elle revient à côté de lui */
    { const a = await pt("A"); await T("touchStart", [a]); for (let i = 1; i <= 8; i++) { await T("touchMove", [{ x: a.x - 3 * i, y: a.y - 2 * i }]); await p.waitForTimeout(16); }
      const mid = await p.evaluate(() => document.querySelector("#bub").hidden); await T("touchEnd", []); await p.waitForTimeout(300); u = await bub("A");
      ok(mid && u.on && !u.cover && u.gap < 60, `${tag} : glisser A : la bulle se cache pendant le geste, puis revient à côté de A (${JSON.stringify({ mid, gap: Math.round(u.gap || -1) })})`); }
    /* Lettre : la fenêtre des lettres s'ouvre (la bulle se range) */
    await press("nom");
    ok(await p.evaluate(() => !document.querySelector("#ren").hidden && document.querySelector("#bub").hidden), `${tag} : « Lettre » ouvre les lettres, la bulle se range`);
    await p.waitForTimeout(450); await p.locator("#ren-chips button", { hasText: /^K$/ }).tap(); await p.waitForTimeout(250);
    ok((await st()).F.P.some(q => q.n === "K") && /s'appelle maintenant K/.test(await hint()), `${tag} : A devient K`);
    await p.locator("#undo").tap(); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.querySelector("#bub").hidden), `${tag} : Annuler ferme la bulle`);
    ok(await p.evaluate(() => (localStorage.getItem("proto-tableau-v1") || "").includes('"D"')), `${tag} : après un geste, la figure est gardée`);
    /* 2. un point posé sur un trait : Décrocher */
    await tap(await pt("D")); await p.waitForTimeout(300); u = await bub("D");
    ok(u.on && u.bs.join() === "nom,libre,eff", `${tag} : D (posé sur [AB]) : Lettre, Décrocher, Effacer (${u.bs})`);
    await press("libre");
    let s = await st();
    ok(s.F.P.find(q => q.n === "D").t === "f" && /libre/.test(await hint()), `${tag} : « Décrocher » : D est libre, la consigne le dit (« ${await hint()} »)`);
    { const d0 = await pt("D"); await T("touchStart", [d0]); for (let i = 1; i <= 10; i++) { await T("touchMove", [{ x: d0.x, y: d0.y - 4 * i }]); await p.waitForTimeout(16); } await T("touchEnd", []); await p.waitForTimeout(300);
      s = await st(); const D = s.F.P.find(q => q.n === "D"); ok(D.y > 0.3, `${tag} : D décroché se glisse hors du trait (y = ${D.y})`); }
    await p.locator("#undo").tap(); await p.waitForTimeout(150); await p.locator("#undo").tap(); await p.waitForTimeout(250);
    s = await st(); ok(s.F.P.find(q => q.n === "D").t === "o" && s.F.P.find(q => q.n === "D").l === "l1", `${tag} : Annuler 2 fois : D est de nouveau sur [AB]`);
    /* 3. un trait : Nom, Prolonger, Perpendiculaire, Parallèle, Effacer */
    let sp = await spot("l2"); await tap(sp); await p.waitForTimeout(300); u = await bub(null, sp);
    ok(u.on && u.bs.join() === "nom,pro,perp,par,eff" && !u.small && u.inV && !u.cover && !u.hid.length && u.gap < 130, `${tag} : toucher [BC] : la bulle près de l'endroit touché (${Math.round(u.gap)} px : elle s'écarte pour ne cacher aucun point ni lettre) : ${u.t.join(", ")} (${JSON.stringify(u)})`);
    await shot("trait");
    await press("pro");
    s = await st(); u = await bub(null, sp);
    ok(s.F.L.find(l => l.id === "l2").k === "line" && /droite/.test(await hint()) && u.on && !u.bs.includes("pro"), `${tag} : « Prolonger » : [BC] devient une droite, la bulle reste (sans « Prolonger ») (« ${await hint()} »)`);
    await p.locator("#undo").tap(); await p.waitForTimeout(200);
    /* perpendiculaire à [BC] par A : 3 touchers (avant : Plus, Perpendiculaire, [BC], A = 4), et l'outil revient tout seul à Bouger */
    taps = 0; sp = await spot("l2"); await tap(sp); await p.waitForTimeout(300); await press("perp");
    ok(/perpendiculaire/.test(await hint()) && await p.evaluate(() => document.querySelector("#bub").hidden), `${tag} : « Perpendiculaire » : la consigne dit quoi toucher (« ${await hint()} »), la bulle se range`);
    await tap(await pt("A")); s = await st();
    const pl = s.F.L.find(l => l.k === "perp");
    ok(pl && pl.of === "l2" && pl.p === "A" && s.tool === "true" && taps === 3, `${tag} : perpendiculaire à [BC] par A en ${taps} touchers (4 avant), puis l'outil revient à Bouger (Bouger allumé : ${s.tool})`);
    await tap(await pt("C")); await p.waitForTimeout(300);
    ok((await st()).F.L.length === 5 && (await bub("C")).on, `${tag} : après, toucher C le choisit (pas de perpendiculaire en plus : 0 erreur de mode)`);
    await p.locator("#undo").tap(); await p.waitForTimeout(200);
    /* « Perpendiculaire » puis Annuler : seulement le choix est annulé (rien n'était tracé) */
    { const n0 = (await st()).F.L.length; sp = await spot("l2"); await tap(sp); await p.waitForTimeout(300); await press("perp"); await p.locator("#undo").tap(); await p.waitForTimeout(200); s = await st();
      ok(s.tool === "true" && s.F.L.length === n0 && /Rien n'est tracé/.test(await hint()), `${tag} : « Perpendiculaire » puis Annuler : retour à Bouger, la figure ne change pas (« ${await hint()} »)`); }
    /* parallèle « le livre le dit » : (EF) // [BC] */
    taps = 0; sp = await spot("l4"); await tap(sp); await p.waitForTimeout(300); await press("par"); await tap(await spot("l2")); s = await st();
    ok((s.F.par || []).some(f => f.includes("l4") && f.includes("l2")) && s.tool === "true" && taps === 3, `${tag} : (EF) // (BC) « le livre le dit » en ${taps} touchers (4 avant), retour à Bouger`);
    await p.locator("#undo").tap(); await p.waitForTimeout(200);
    /* parallèle par un point : construire */
    sp = await spot("l1"); await tap(sp); await p.waitForTimeout(300); await press("par"); await tap(await pt("C")); s = await st();
    ok(s.F.L.some(l => l.k === "par" && l.of === "l1" && l.p === "C") && s.tool === "true", `${tag} : « Parallèle » puis C : la parallèle à [AB] par C est tracée, retour à Bouger`);
    await p.locator("#undo").tap(); await p.waitForTimeout(200);
    /* Nom d'un trait */
    sp = await spot("l4"); await tap(sp); await p.waitForTimeout(300); await press("nom");
    ok(await p.evaluate(() => !document.querySelector("#ren").hidden && document.querySelector("#ren").classList.contains("ln")), `${tag} : « Nom » ouvre (d), (d')… pour ce trait`);
    await p.waitForTimeout(450); await p.locator("#ren-chips button", { hasText: /^\(d\)$/ }).tap(); await p.waitForTimeout(250);
    ok((await st()).F.L.find(l => l.id === "l4").nm === "d", `${tag} : (EF) s'appelle (d)`);
    ok((await bub(null, sp)).on, `${tag} : le nom donné, le trait reste choisi : sa bulle revient (pour une autre action)`);
    await tap(await empty()); await p.waitForTimeout(200);
    /* Effacer un trait, puis un point ; Annuler dans la consigne */
    taps = 0; sp = await spot("l4"); await tap(sp); await p.waitForTimeout(300); await press("eff"); s = await st();
    ok(!s.F.L.some(l => l.id === "l4") && taps === 2 && /effacé/.test(await hint()) && await p.locator('#hint [data-act], #hint button.act').count() > 0, `${tag} : Effacer un trait en ${taps} touchers (avant : Plus, Effacer, le trait, puis Bouger = 4), « Annuler » à côté du message`);
    await p.locator("#hint button.act").first().tap(); await p.waitForTimeout(250);
    ok((await st()).F.L.some(l => l.id === "l4"), `${tag} : « Annuler » le remet`);
    await p.locator("#home").tap(); await p.waitForTimeout(450);
    await tap(await pt("C")); await p.waitForTimeout(300); await press("eff"); s = await st();
    ok(!s.F.P.some(q => q.n === "C") && /Point C effacé/.test(await hint()), `${tag} : Effacer C (« ${await hint()} »)`);
    await p.locator("#undo").tap(); await p.waitForTimeout(250);
    /* fermée : toucher ailleurs, un autre outil */
    await tap(await pt("B")); await p.waitForTimeout(300); ok((await bub("B")).on, `${tag} : B choisi : sa bulle`);
    await tap(await empty()); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.querySelector("#bub").hidden), `${tag} : toucher la feuille vide ferme la bulle`);
    await tap(await pt("B")); await p.waitForTimeout(300); await p.locator('#bar [data-tool="seg"]').tap(); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.querySelector("#bub").hidden), `${tag} : un autre outil ferme la bulle`);
    await p.locator('#bar [data-tool="move"]').tap(); await p.waitForTimeout(150); await tap(await pt("B")); await p.waitForTimeout(300); await p.locator("#menu").tap(); await p.waitForTimeout(150);
    ok(await p.evaluate(() => document.querySelector("#bub").hidden && !document.querySelector("#menu-list").hidden), `${tag} : le menu ⋯ ouvert : la bulle se range (elle ne passe jamais devant un menu)`);
    await p.locator("#menu").tap(); await p.waitForTimeout(150);
    /* déplacer la feuille : la bulle suit son point */
    await p.locator('#bar [data-tool="move"]').tap(); await p.waitForTimeout(150); await tap(await pt("B")); await p.waitForTimeout(300);
    { const a = { x: 30, y: 260 }; await T("touchStart", [a]); for (let i = 1; i <= 8; i++) { await T("touchMove", [{ x: a.x + 3 * i, y: a.y - 3 * i }]); await p.waitForTimeout(16); } await T("touchEnd", []); await p.waitForTimeout(300); }
    u = await bub("B"); ok(u.on && !u.cover && u.gap < 60, `${tag} : la feuille déplacée : la bulle suit B (${Math.round(u.gap || -1)} px)`);
    await shot("suit");
  }
  } catch (e) { ok(false, "le test s'arrête : " + e.message); } finally { await b.close(); }
  ok(!errs.length, "aucune erreur dans la page" + (errs.length ? " : " + errs.slice(0, 3).join(" | ") : ""));
  console.log(R.join("\n")); console.log(process.exitCode ? "\nIL Y A DES ÉCHECS" : `\nTout est OK (${R.length})`);
})();
