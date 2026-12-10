/* T5 : les 4 états d'un angle (donné, à trouver, ma réponse, vérifiée) — tableau-v2.md section 6.
   Depuis source/proto : NODE_PATH=$(npm root -g) node tests/e8.js ; SHOT=dossier pour les captures.
   À 414 et 320 px, au doigt. Chemins : toucher le « ? » → « ta réponse » (pas la mesure de la figure) ; Écrire (au crayon) ; Vérifier : trop petite,
   l'angle d'à côté (180°), une mesure du livre, 3e essai = la réponse ; juste → ✓ ; l'adulte change une donnée → à revérifier ; Effacer ma réponse
   (les données ne bougent pas) + Annuler ; rechargement ; un point posé sur un côté (la clé change, la réponse suit) ; l'adulte garde « la mesure
   du livre » par « Une mesure » ; Tableau seul : vérifié d'après la figure, et il le dit ; pendant le guide : pas de réponse montrée. */
const { chromium, devices } = require("playwright");
const path = require("path");
const URL0 = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const SHOT = process.env.SHOT || "";
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };
/* (d) // (d'), sécante : G donné 67° (orange), un angle en H à trouver */
const PAR = { P: [{ n: "~1", t: "f", x: 0, y: 1 }, { n: "~2", t: "f", x: 8, y: 1.5 }, { n: "~3", t: "f", x: 0.3, y: 4.5 }, { n: "~4", t: "f", x: 8.3, y: 5 },
  { n: "~5", t: "f", x: 2.6, y: -1 }, { n: "~6", t: "f", x: 5.4, y: 7 }, { n: "G", t: "x", a: "l1", b: "l3" }, { n: "H", t: "x", a: "l2", b: "l3" }],
  L: [{ id: "l1", k: "line", p: "~1", q: "~2", nm: "d" }, { id: "l2", k: "line", p: "~3", q: "~4", nm: "d'" }, { id: "l3", k: "line", p: "~5", q: "~6" }], mk: {}, all: false, par: [["l1", "l2"]] };
(async () => {
  const b = await chromium.launch();
  try {
  for (const [tag, dev] of [["414", devices["iPhone XR"]], ["320", { ...devices["iPhone SE"], viewport: { width: 320, height: 568 } }], ["896", { ...devices["iPhone XR landscape"] }]]) {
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
      if (SHOT) await p.screenshot({ path: `${SHOT}/e8-${tag}-${n}.png` }); };
    const F = () => p.evaluate(() => JSON.parse(JSON.stringify(__api.F)));
    const lab = k => p.evaluate(k => { const t = document.querySelector(`text.meas[data-key="${CSS.escape(k)}"]`); if (!t) return null; const r = t.getBoundingClientRect();
      const u = [...document.querySelectorAll("path.uline")].map(x => x.getAttribute("class"));
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, t: t.textContent, cls: t.getAttribute("class"), ans: t.dataset.ans || "", u, fill: getComputedStyle(t).fill }; }, k);
    const keys = async () => { await p.locator("#val-keys").waitFor({ state: "visible" }); await p.waitForTimeout(450); };
    const type = async s => { await keys(); await p.locator('#val-keys [data-k="<"]').tap(); await p.locator('#val-keys [data-k="<"]').tap(); await p.locator('#val-keys [data-k="<"]').tap(); for (const k of s) await p.locator(`#val-keys [data-k="${k}"]`).tap(); };
    const msg = async () => (await p.locator("#val-msg").textContent()).replace(/\n/g, " ");
    const open = async k => { await tap(await lab(k)); await p.waitForTimeout(250); };
    /* l'appli calcule avec les données du livre ; ici une réponse fixe (celle du calcul : 67°), comme l'appli */
    let G0, H0;
    const setup = async (check = true) => {
      const r = await p.evaluate(([f, check]) => { __api.F = JSON.parse(JSON.stringify(f)); __api.fitAll(false); __api.setTool("move");
        const at = __proto.last.at, g = at.find(a => a.v === "G"), h = at.find(a => a.v === "H" && Math.abs(a.val - g.val) < 1 && a.key !== g.key) || at.find(a => a.v === "H");
        const F = __api.F; F.val = { [g.key]: Math.round(g.val) }; F.mk = { [g.key]: "a", [h.key]: "c" }; __api.F = F; __api.holdAll();
        __api.checkFn(check ? (k => k === h.key ? { v: Math.round(g.val) } : null) : null); __api.draw(); return { g: g.key, h: h.key, v: Math.round(g.val) }; }, [PAR, check]);
      await p.waitForTimeout(350); return r; };
    const K = await setup(); G0 = K.g; H0 = K.h; const V = K.v;
    /* 1. toucher le « ? » : la fenêtre dit « ta réponse », sans la mesure lue sur la figure, sans « ? » ni nom */
    let l = await lab(H0); ok(l && l.t === "?", `${tag} : l'angle cherché : « ? » rose (${l && l.t})`);
    await open(H0);
    const w1 = await p.evaluate(() => ({ t: document.querySelector("#val label").innerText, rs: !document.querySelector("#val-rs").hidden, ask: getComputedStyle(document.querySelector('#val-keys [data-k="?"]')).visibility,
      ab: !document.querySelector("#val-ab").hidden, chk: !document.querySelector("#val-chk").hidden, del: !document.querySelector("#val-del").hidden, ans: document.querySelector("#val").classList.contains("ans") }));
    ok(w1.ans && /ta réponse/.test(w1.t) && !w1.rs && w1.ask === "hidden" && !w1.ab && w1.chk && !w1.del, `${tag} : « ? » touché : « ${w1.t.trim()} » ; ni la mesure de la figure, ni « ? », ni nom ; Vérifier ; pas d'Effacer (rien d'écrit)`);
    /* la fenêtre ne cache ni le sommet, ni le « ? », ni la mesure du livre ; elle tient dans l'écran (petit écran : compacte, en bas ou à droite) */
    const cover = async () => p.evaluate(([h, g]) => { const f = document.querySelector("#val").getBoundingClientRect(), W = innerWidth, H = innerHeight;
      const under = r => r && r.right > f.left && r.left < f.right && r.bottom > f.top && r.top < f.bottom;
      const tb = k => { const t = document.querySelector(`text.meas[data-key="${CSS.escape(k)}"]`); return t && t.getBoundingClientRect(); };
      const pt = n => { const P = __proto.last.sc.pts.find(q => q.n === n), r0 = document.querySelector("#board").getBoundingClientRect(); return P && { left: P.x + r0.left - 8, right: P.x + r0.left + 8, top: P.y + r0.top - 8, bottom: P.y + r0.top + 8 }; };
      const vis = r => r && r.left >= 0 && r.right <= W && r.top >= 0 && r.bottom <= H;
      return { cmp: document.querySelector("#val").classList.contains("cmp"), inScr: f.left >= 0 && f.right <= W + 0.5 && f.top >= 0 && f.bottom <= H + 0.5, h: f.height,
        bad: [["H", pt("H")], ["G", pt("G")], ["?", tb(h)], ["67°", tb(g)]].filter(([, r]) => !r || under(r) || !vis(r)).map(([n]) => n),
        sum: !!document.querySelector("#sum") && document.querySelector("#sum").getClientRects().length > 0 }; }, [H0, G0]);
    let cv = await cover();
    ok(cv.inScr && !cv.bad.length, `${tag} : fenêtre ouverte (${cv.cmp ? "compacte" : "normale"}, ${Math.round(cv.h)} px) : H, G, le « ? » et la mesure du livre restent visibles${cv.bad.length ? " — cachés : " + cv.bad.join(", ") : ""}`);
    await shot("1");
    /* 2. Écrire sans vérifier : au crayon */
    await type("55"); await p.locator("#val-ok").tap(); await p.waitForTimeout(300);
    l = await lab(H0); let f = await F();
    ok(f.ans && f.ans[H0] === 55 && l.t === "55°" && l.ans === "w" && l.u.some(c => c === "uline") && /Vérifier/.test(await hint()) && f.mk[H0] === "c" && f.val[G0] === V,
      `${tag} : « Écrire » : « ${l.t} » au crayon (trait dessous), l'angle reste à trouver, les données ne bougent pas ; « ${await hint()} »`);
    ok(/ta réponse : 55°/.test(await p.locator("#sum").textContent()), `${tag} : « On cherche » rappelle la réponse`);
    await shot("2");
    /* 3. Vérifier : trop petite (piste) */
    await open(H0); await keys(); await p.locator("#val-chk").tap(); await p.waitForTimeout(250); let m = await msg();
    ok(/Pas encore juste/.test(m) && /trop petite/.test(m) && /Piste/.test(m) && !new RegExp(String(V)).test(m) && (await F()).chk[H0].ok === false, `${tag} : 55 vérifié : « ${m} » (sans donner la réponse)`);
    cv = await cover(); ok(cv.inScr && !cv.bad.length, `${tag} : message plus long : la figure se replace, rien de caché${cv.bad.length ? " — cachés : " + cv.bad.join(", ") : ""}`);
    await shot("3");
    await p.locator("#val-x").tap(); await p.waitForTimeout(500); l = await lab(H0);
    ok(l && l.t === "55°" && l.ans === "no" && l.u.includes("uline no"), `${tag} : fenêtre fermée : « 55° » souligné en pointillés (pas encore juste ; jamais rouge, jamais barré)`);
    await open(H0);
    /* 4. 2e essai : l'angle d'à côté (180 − V) */
    await type(String(180 - V)); await p.locator("#val-chk").tap(); await p.waitForTimeout(250); m = await msg();
    ok(/180°/.test(m) && /à côté/.test(m) && /Coup de pouce/.test(m), `${tag} : ${180 - V} : « ${m} »`);
    await shot("4");
    /* 5. 3e essai : « Ce n'est pas grave » + la réponse */
    await type("99"); await p.locator("#val-chk").tap(); await p.waitForTimeout(250); m = await msg();
    ok(/pas grave/.test(m) && new RegExp(`${V}°`).test(m) && !/nul|faux/i.test(m), `${tag} : 3e essai : « ${m} »`);
    ok(m.split(/\s+/).length <= 40, `${tag} : ${m.split(/\s+/).length} mots au plus 40`);
    /* 6. juste → ✓ */
    await type(String(V)); await p.locator("#val-chk").tap(); await p.waitForTimeout(300);
    l = await lab(H0); f = await F();
    ok(await p.locator("#val").isHidden() && l.t === `${V}° ✓` && l.ans === "ok" && l.u.includes("uline ok") && /Juste/.test(await hint()) && f.chk[H0].ok,
      `${tag} : ${V} : « ${l.t} » (coche + trait plein) ; « ${await hint()} »`);
    await shot("6");
    /* 7. l'adulte change la mesure du livre : la réponse reste, à revérifier */
    await p.evaluate(g => { const F = __api.F; F.val[g] = F.val[g] + 1; __api.F = F; }, G0); await p.waitForTimeout(250);
    l = await lab(H0); ok(l.t === `${V}°` && l.ans === "w", `${tag} : une donnée du livre change : la réponse reste au crayon, sans ✓ (« ${l.t} »)`);
    await p.evaluate(g => { const F = __api.F; F.val[g] = F.val[g] - 1; __api.F = F; }, G0); await p.waitForTimeout(250);
    ok((await lab(H0)).ans === "ok", `${tag} : la donnée revient : ✓ revient (même réponse, mêmes données)`);
    /* 8. rechargement : réponse et ✓ gardés */
    await p.waitForTimeout(1200); await p.reload(); await p.waitForTimeout(700);
    l = await lab(H0); ok(l && l.t === `${V}° ✓`, `${tag} : rechargé : « ${l && l.t} »`);
    /* 9. un point posé sur un côté : la clé de l'angle change, la réponse suit */
    const rk = await p.evaluate(h => { const [v, a, b] = h.split("|"), E = __proto.E, s = [a, b].find(n => ["G", "~5", "~6"].includes(n)); if (!s) return null;
      const F = __api.F; F.P.push({ n: "K", t: "o", l: "l3", x: (E[v].X() + E[s].X()) / 2, y: (E[v].Y() + E[s].Y()) / 2 }); __api.F = F; return { ans: __api.F.ans, chk: Object.keys(__api.F.chk || {}) }; }, H0);
    const nk = rk && Object.keys(rk.ans)[0];
    ok(rk && nk !== H0 && nk.includes("K") && rk.ans[nk] === V && rk.chk.includes(nk) && (await lab(nk)).t === `${V}° ✓`, `${tag} : point K posé sur un côté : la réponse suit l'angle (${H0} → ${nk})`);
    H0 = nk; await p.evaluate(() => __api.checkFn(null));
    /* 10. Effacer ma réponse : seulement elle ; Annuler la remet */
    await open(H0); await keys(); const delT = await p.locator("#val-del").textContent(); await p.locator("#val-del").tap(); await p.waitForTimeout(300);
    f = await F(); l = await lab(H0);
    ok(/Effacer ma réponse/.test(delT) && !(f.ans && f.ans[H0]) && l.t === "?" && f.val[G0] === V && f.mk[G0] === "a" && f.mk[H0] === "c" && /pas bougé/.test(await hint()), `${tag} : « Effacer ma réponse » : « ? » revient, la donnée du livre reste ; « ${await hint()} »`);
    await p.locator("#undo").tap(); await p.waitForTimeout(300); l = await lab(H0);
    ok(l.t === `${V}° ✓`, `${tag} : Annuler : la réponse revient (« ${l.t} »)`);
    /* 11. Tableau seul (pas d'appli) : vérifié d'après la figure, et il le dit */
    await open(H0); await type(String(V)); await p.locator("#val-chk").tap(); await p.waitForTimeout(300);
    ok(/D'après la figure/.test(await hint()) && /calcule/.test(await hint()), `${tag} : sans l'appli : « ${await hint()} »`);
    /* 12. l'adulte : « Une mesure » sur le « ? » = la mesure du livre (pas « ta réponse ») */
    await p.evaluate(h => { const a = __proto.last.at.find(q => q.key === h); __api.valOpen(a, true); }, H0); await p.waitForTimeout(450);
    ok(/la mesure du livre/.test(await p.locator("#val label").innerText()) && await p.locator("#val-chk").isHidden(), `${tag} : ouverte par l'adulte : « la mesure du livre »`);
    await p.locator("#val-x").tap(); await p.waitForTimeout(500);
    /* 13. pendant le guide : la carte de l'étape parle, pas de réponse au crayon */
    const inG = await p.evaluate(h => { __api.guideShow({ mk: { [h]: "c" }, val: {}, hl: [h] }); const t = document.querySelector(`text.meas[data-key="${CSS.escape(h)}"]`); const r = t && t.textContent; __api.guideShow(null); return r; }, H0);
    ok(inG === "?", `${tag} : pendant le guide : « ${inG} » (pas la réponse)`);
    /* 14. couleur : la réponse est au crayon (graphite), pas la couleur du livre ni celle du « ? » */
    l = await lab(H0); ok(/ans/.test(l.cls) && l.fill !== (await p.evaluate(() => getComputedStyle(document.querySelector("text.meas.k-a")).fill)), `${tag} : couleur de la réponse : ${l.fill}`);
    ok(!leak.length, `${tag} : aucun élément caché qui se voit quand même${leak.length ? " : " + [...new Set(leak)].join(", ") : ""}`);
    await ctx.close();
  }
  } finally { await b.close(); }
  console.log(R.join("\n")); if (errs.length) { console.log("ERREURS JS :\n" + errs.join("\n")); process.exitCode = 1; }
  console.log(`\n${R.filter(r => r.startsWith("OK")).length} OK, ${R.filter(r => !r.startsWith("OK")).length} échec(s)`);
})();
