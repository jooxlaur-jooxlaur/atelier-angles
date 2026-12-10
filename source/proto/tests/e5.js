/* Noms de droites (d), (d'), (∆) dans le Tableau (P2 bis, 10 décembre ; diagnostic.md 11.6 : le guide doit dire « (d) et (d') sont parallèles » comme le livre).
   Depuis source/proto : NODE_PATH=$(npm root -g) node tests/e5.js ; SHOT=dossier pour les captures.
   À 414 et 320 px, au doigt. Chemins : nommer, nom dessiné à côté de sa droite (sur aucun texte), échanger, « Sans nom », Annuler, rechargement,
   effacer + Annuler, toucher un point = sa lettre (pas la droite), « On sait », nom donné au guide (guideGeom), fenêtre dans l'écran. */
const { chromium, devices } = require("playwright");
const path = require("path");
const URL0 = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const SHOT = process.env.SHOT || "";
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };
/* le livre : (d) // (d'), une sécante (∆) ; les bouts des droites n'ont pas de lettre (poignées ~), seuls G et H en ont */
const FIG = { P: [{ n: "~1", t: "f", x: 0, y: 1 }, { n: "~2", t: "f", x: 8, y: 1.5 }, { n: "~3", t: "f", x: 0.3, y: 4.5 }, { n: "~4", t: "f", x: 8.3, y: 5 },
  { n: "~5", t: "f", x: 2.6, y: -1 }, { n: "~6", t: "f", x: 5.4, y: 7 }, { n: "G", t: "x", a: "l1", b: "l3" }, { n: "H", t: "x", a: "l2", b: "l3" }],
  L: [{ id: "l1", k: "line", p: "~1", q: "~2" }, { id: "l2", k: "line", p: "~3", q: "~4" }, { id: "l3", k: "line", p: "~5", q: "~6" }], mk: {}, par: [["l1", "l2"]], all: false };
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
    const shot = async n => { if (SHOT) await p.screenshot({ path: `${SHOT}/e5-${tag}-${n}.png` }); };
    const tool = async t => { if (["perp", "par", "name", "del"].includes(t)) { await p.locator("#more").tap(); await p.waitForTimeout(80); await p.locator(`#more-list [data-tool="${t}"]`).tap(); } else await p.locator(`#bar [data-tool="${t}"]`).tap(); await p.waitForTimeout(100); };
    const move = async (n, dx, dy) => { await tool("move"); const s = await pt(n); await tap(s); await p.waitForTimeout(350); const s2 = await pt(n); await drag(s2, { x: s2.x + dx, y: s2.y + dy }); };
    const load = async f => { await p.evaluate(f => { __api.F = JSON.parse(JSON.stringify(f)); __api.fitAll(false); __api.setTool("move"); }, f); await p.waitForTimeout(400); };
    const nms = () => p.evaluate(() => Object.fromEntries(__api.F.L.map(l => [l.id, l.nm || ""])));
    const chip = async t => { await p.waitForTimeout(450); await p.locator("#ren-chips button", { hasText: t }).filter({ hasText: new RegExp("^" + t.replace(/[()']/g, m => "\\" + m) + "$") }).first().tap(); await p.waitForTimeout(250); };
    /* le texte « (d) » dessiné : près de sa droite, sur aucun autre texte */
    const drawn = () => p.evaluate(() => { const sc = __proto.last.sc, T = [...document.querySelectorAll(".ov-labs text")].map(t => ({ t: t.textContent, c: t.getAttribute("class"), line: t.dataset.line, b: t.getBoundingClientRect() }));
      const r0 = document.querySelector("#board").getBoundingClientRect();
      return T.filter(t => t.c === "lnm").map(t => { const L = sc.lines.find(m => m.id === t.line), x = (t.b.left + t.b.right) / 2 - r0.left, y = (t.b.top + t.b.bottom) / 2 - r0.top, dx = L.q.x - L.p.x, dy = L.q.y - L.p.y;
        const d = Math.abs((x - L.p.x) * dy - (y - L.p.y) * dx) / Math.hypot(dx, dy), others = sc.lines.filter(m => m.id !== L.id).map(m => { const ex = m.q.x - m.p.x, ey = m.q.y - m.p.y; return Math.abs((x - m.p.x) * ey - (y - m.p.y) * ex) / Math.hypot(ex, ey); });
        const over = T.filter(o => o !== t && !(o.b.right <= t.b.left || o.b.left >= t.b.right || o.b.bottom <= t.b.top || o.b.top >= t.b.bottom)).map(o => o.t);
        return { t: t.t, line: t.line, d, nearest: d <= Math.min(...others), over, cross: d < t.b.height / 2 * 0.9 && d < t.b.width / 2 * 0.9 }; }); });
    await load(FIG);
    await tool("name");
    ok(/une droite/.test(await hint()), `${tag} : la consigne de Renommer parle aussi des droites (« ${await hint()} »)`);
    await tap(await lineSpot("l1"));
    const rf = await p.evaluate(() => { const f = document.querySelector("#ren"), r = f.getBoundingClientRect(); return { on: !f.hidden && f.classList.contains("ln"), lab: document.querySelector("#ren-lab").textContent, inV: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, chips: [...document.querySelectorAll("#ren-chips button")].map(b => b.textContent), small: [...document.querySelectorAll("#ren-chips button")].filter(b => b.getBoundingClientRect().height < 44).length }; });
    ok(rf.on && /droite/.test(rf.lab) && rf.chips.includes("(d)") && rf.chips.includes("(d')") && rf.chips.includes("(∆)") && rf.inV && !rf.small, `${tag} : toucher une droite ouvre « Nom de cette droite » : (d), (d'), (∆)… en boutons de 44 px, dans l'écran (${JSON.stringify(rf)})`);
    await shot("choix");
    await chip("(d)");
    ok((await nms()).l1 === "d" && /s'appelle \(d\)/.test(await hint()), `${tag} : (d) choisi : la droite s'appelle (d), la consigne le dit`);
    let dr = await drawn();
    ok(dr.length === 1 && dr[0].t === "(d)" && dr[0].line === "l1" && dr[0].nearest && dr[0].d < 40 && !dr[0].over.length && !dr[0].cross, `${tag} : « (d) » est écrit à côté de sa droite (la plus proche), sur aucun texte ni sur le trait (${JSON.stringify(dr)})`);
    await tap(await lineSpot("l2")); await chip("(d')");
    await tap(await lineSpot("l3")); await chip("(∆)");
    dr = await drawn();
    ok(dr.length === 3 && dr.every(x => x.nearest && !x.over.length && !x.cross), `${tag} : (d), (d') et (∆) écrits, chacun à côté de sa droite (${dr.map(x => x.t + " " + x.d.toFixed(0)).join(", ")})`);
    await shot("noms");
    const sum = await p.evaluate(() => document.querySelector("#sum").textContent);
    ok(/\(d\) \/\/ \(d'\)|\(d'\) \/\/ \(d\)/.test(sum), `${tag} : « On sait » dit (d) // (d') (« ${sum} »)`);
    const gg = await p.evaluate(() => __api.guideGeom().lines.map(l => l.nm || ""));
    ok(gg.includes("(d)") && gg.includes("(d')") && gg.includes("(∆)"), `${tag} : le guide reçoit les noms (${gg.join(" ")})`);
    /* échanger : (d) touché sur (d') */
    await tap(await lineSpot("l2")); await chip("(d)");
    let n = await nms(); ok(n.l2 === "d" && n.l1 === "d'" && /échangé/.test(await hint()), `${tag} : un nom déjà pris s'échange (${JSON.stringify(n)})`);
    /* Sans nom, puis Annuler */
    await tap(await lineSpot("l1")); await chip("Sans nom");
    n = await nms(); ok(n.l1 === "" && (await drawn()).length === 2, `${tag} : « Sans nom » enlève le nom (et son texte)`);
    await p.locator("#undo").tap(); await p.waitForTimeout(250);
    ok((await nms()).l1 === "d'", `${tag} : Annuler remet (d')`);
    /* rechargement */
    await p.reload(); await p.waitForTimeout(800);
    n = await nms(); ok(n.l1 === "d'" && n.l2 === "d" && n.l3 === "∆" && (await drawn()).length === 3, `${tag} : après un rechargement, les noms sont là (${JSON.stringify(n)})`);
    /* effacer une droite : son nom part ; Annuler le remet */
    await tool("del"); await tap(await lineSpot("l2"));
    ok(!(await drawn()).some(x => x.t === "(d)"), `${tag} : (d) effacée : son nom aussi`);
    await p.locator("#undo").tap(); await p.waitForTimeout(250);
    ok((await drawn()).some(x => x.t === "(d)"), `${tag} : Annuler : (d) revient avec son nom`);
    /* toucher un point en Renommer = sa lettre, pas la droite */
    await tool("name"); await tap(await pt("G"));
    ok(await p.evaluate(() => !document.querySelector("#ren").hidden && !document.querySelector("#ren").classList.contains("ln") && /G/.test(document.querySelector("#ren-lab").textContent)), `${tag} : toucher G ouvre sa lettre (pas le nom de la droite)`);
    await p.waitForTimeout(450); await p.locator("#ren-x").tap(); await p.waitForTimeout(300);
    /* zoom arrière : les noms restent à côté de leur droite */
    await p.evaluate(() => { const bb = __proto.board.getBoundingBox(), cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2; __proto.board.setBoundingBox([cx + (bb[0] - cx) * 2, cy + (bb[1] - cy) * 2, cx + (bb[2] - cx) * 2, cy + (bb[3] - cy) * 2], false); }); await p.waitForTimeout(300);
    dr = await drawn(); ok(dr.length === 3 && dr.every(x => x.nearest && !x.over.length), `${tag} : figure plus petite : les 3 noms toujours à côté de leur droite (${dr.map(x => x.t).join(" ")})`);
    await shot("petit");
    await ctx.close();
  }
  } finally { await b.close(); }
  console.log(R.join("\n")); console.log(errs.length ? "Erreurs de la page :\n" + errs.join("\n") : "Aucune erreur dans la page.");
  console.log(`${R.filter(r => r.startsWith("OK")).length}/${R.length} OK`);
})();
