/* Étape E1 « figure juste » (depuis source/proto : NODE_PATH=$(npm root -g) node tests/e1.js).
   La séance du 8 décembre : la droite (HG) passait « à l'œil » par J (croisement de (CD) et (EF)) ; l'appli ne le savait pas,
   et toucher l'angle HJE coloriait d'autres angles. On refait cette figure avec de vrais gestes au doigt, à 414 et 320 px :
   - (HG) tracée à quelques pixels de J passe exactement par J, et y reste quand on bouge H ;
   - H, J, E touchés dans l'outil Angle : ^HJE^ se colorie du premier coup (même s'il est fait de plusieurs petits angles), avec sa vraie mesure ;
   - un point libre tout près d'un nouveau trait est posé dessus ; 3 points qui ne vont pas : la raison est dite ;
   - « Autre lettre » juste après un point : les lettres libres en boutons, sans clavier ;
   - police Lexend ; effacer J garde (HG). */
const { chromium, devices } = require("playwright");
const path = require("path");
const F = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };

(async () => {
  const b = await chromium.launch();
  for (const [tag, dev] of [["414", devices["iPhone XR"]], ["320", { ...devices["iPhone SE"], viewport: { width: 320, height: 568 } }]]) {
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on("pageerror", e => errs.push(tag + " " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push(tag + " " + m.text()); });
    await p.goto(F); await p.waitForTimeout(500);
    const cdp = await ctx.newCDPSession(p);
    const T = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i })) });
    const tap = async q => { await T("touchStart", [q]); await T("touchEnd", []); await p.waitForTimeout(120); };
    const drag = async (a, z, n = 12) => { await T("touchStart", [a]); for (let i = 1; i <= n; i++) { await T("touchMove", [{ x: a.x + (z.x - a.x) * i / n, y: a.y + (z.y - a.y) * i / n }]); await p.waitForTimeout(16); } await T("touchEnd", []); await p.waitForTimeout(200); };
    const S = n => p.evaluate(n => { const q = window.__proto.last.sc.pts.find(x => x.n === n); return q && { x: q.x, y: q.y }; }, n);
    const tool = async t => { if (["perp", "par", "name", "del"].includes(t)) { await p.locator("#more").tap(); await p.waitForTimeout(80); await p.locator(`#more-list [data-tool="${t}"]`).tap(); } else await p.locator(`#bar [data-tool="${t}"]`).tap(); await p.waitForTimeout(80); };
    /* une place libre : loin des points, des traits, de la 🔍 et des boutons (sinon le toucher prend autre chose) */
    const freeSpot = (x0, y0) => p.evaluate(([x0, y0]) => { const P = __proto.last, sc = P.sc, W = innerWidth, H = innerHeight, r0 = document.querySelector("#board").getBoundingClientRect();
      const boxes = [...document.querySelectorAll("[data-avoid]")].filter(e => !e.hidden && e.getClientRects().length).map(e => e.getBoundingClientRect()), dl = (q, L) => { const dx = L.q.x - L.p.x, dy = L.q.y - L.p.y; return Math.abs((q.x - L.p.x) * dy - (q.y - L.p.y) * dx) / Math.hypot(dx, dy); };
      const good = q => q.x > 40 && q.x < W - 40 && sc.pts.every(p => Math.hypot(p.x - q.x, p.y - q.y) > 60) && sc.lines.every(L => dl(q, L) > 40) && (P.badges || []).every(b => Math.abs(b.x - q.x) > b.w / 2 + 30 || Math.abs(b.y - q.y) > b.h / 2 + 30)
        && boxes.every(b => q.x < b.left - 30 || q.x > b.right + 30 || q.y < b.top - r0.top - 30 || q.y > b.bottom - r0.top + 30) && (P.res.names || []).every(n => Math.hypot(n.x - q.x, n.y - q.y) > 40);
      for (let r = 0; r < 400; r += 8) for (let a = 0; a < 360; a += 15) { const q = { x: x0 + r * Math.cos(a * Math.PI / 180), y: y0 + r * Math.sin(a * Math.PI / 180) }; if (good(q)) return q; } return null; }, [x0, y0]);
    const hint = async () => (await p.locator("#hint").textContent()).trim();
    /* écart (en px) entre le point n et la droite (pq) telle que l'écran la montre */
    const off = (n, lid) => p.evaluate(([n, lid]) => { const P = __proto.last.sc, L = P.lines.find(l => l.id === lid), q = P.pts.find(x => x.n === n);
      const dx = L.q.x - L.p.x, dy = L.q.y - L.p.y; return Math.abs((q.x - L.p.x) * dy - (q.y - L.p.y) * dx) / Math.hypot(dx, dy); }, [n, lid]);

    /* 0. police Lexend (lisible pour les dys) */
    const fnt = await p.evaluate(async () => { await document.fonts.ready; return { fam: getComputedStyle(document.body).fontFamily, ok: document.fonts.check("700 16px Lexend") }; });
    ok(/^"?Lexend/.test(fnt.fam) && fnt.ok, `${tag} px : police Lexend, dans le fichier (${fnt.fam.split(",")[0]})`);

    /* 1. la figure du 8 décembre, au doigt */
    await p.locator("#menu").tap(); await p.locator('[data-fig="vide"]').tap(); await p.waitForTimeout(200);
    const W = await p.evaluate(() => innerWidth), cx = W / 2, cy = 260;
    await tool("line"); await tap({ x: cx - 120, y: cy - 90 }); await tap({ x: cx + 120, y: cy + 90 });       // (AB) (le livre : (CD))
    await tool("line"); await tap({ x: cx - 130, y: cy + 60 }); await tap({ x: cx + 130, y: cy - 60 });       // (CD) (le livre : (EF))
    await tool("point"); await tap({ x: cx + 3, y: cy - 2 });                                                  // le croisement : E (le livre : J)
    const J = await p.evaluate(() => { const P = __api.F.P; return P[P.length - 1]; });
    ok(J.t === "x", `${tag} px : toucher le croisement pose un point au croisement (${J.n}, ${J.t})`);
    /* (HG) tracée à l'œil : elle passe à 5 px du croisement */
    const Jp = await S(J.n);
    await tool("seg"); await tap({ x: Jp.x - 25, y: Jp.y - 140 }); await tap({ x: Jp.x + 25 + 5, y: Jp.y + 140 });
    const L3 = await p.evaluate(() => __api.F.L[2]), h1 = await hint();
    ok(L3 && (L3.via === J.n) && await off(J.n, L3.id) < 1e-6, `${tag} px : un segment tracé à 5 px du croisement ${J.n} passe exactement par lui (${JSON.stringify(L3)}, « ${h1} »)`);
    ok(new RegExp(`passe par ${J.n}`).test(h1), `${tag} px : la consigne le dit (« ${h1} »)`);
    const nr = await p.evaluate(n => { const P = __proto.last, at = P.at.filter(a => a.v === n); return { n: at.length, sum: at.reduce((s, a) => s + a.val, 0) }; }, J.n);
    ok(nr.n === 6 && nr.sum === 360, `${tag} px : en ${J.n}, 3 droites = 6 angles, total 360° (${JSON.stringify(nr)})`);
    /* bouger un bout de [HG] : il passe toujours par le croisement */
    const [hN, gN] = [L3.p, L3.q];
    await tool("move"); const h0 = await S(hN); await tap(h0); await drag(h0, { x: h0.x + 40, y: h0.y + 10 });
    const hMoved = await S(hN);
    ok(Math.hypot(hMoved.x - h0.x - 40, hMoved.y - h0.y - 10) < 30 && await off(J.n, L3.id) < 1e-6, `${tag} px : ${hN} glissé : [${hN}${gN}] passe toujours par ${J.n} (écart ${(await off(J.n, L3.id)).toExponential(1)} px)`);
    const g0 = await S(gN); await tap(g0); await drag(g0, { x: g0.x + 30, y: g0.y });
    ok(await off(J.n, L3.id) < 1e-6, `${tag} px : ${gN} glissé (il glisse sur la droite ${hN}${J.n}) : [${hN}${gN}] passe toujours par ${J.n}`);

    /* 2. l'angle par 3 points : ^HJE^ (un côté, le sommet, l'autre côté) = 2 petits angles collés */
    await tool("angle");
    const pick = await p.evaluate(([v, h]) => { const P = __proto.last.sc, V = P.pts.find(q => q.n === v), H = P.pts.find(q => q.n === h), d = q => (Math.atan2(q.y - V.y, q.x - V.x) * 180 / Math.PI + 360) % 360;
      /* le point d'un autre trait, à plus de 60° de [JH) d'un côté, pas aligné : l'angle HJ? contient un autre côté */
      const others = P.pts.filter(q => q.n !== v && q.n !== h).map(q => ({ n: q.n, a: ((d(q) - d(H)) % 360 + 360) % 360 })).map(o => ({ ...o, s: Math.min(o.a, 360 - o.a) }));
      return others.filter(o => o.s > 70 && o.s < 170).sort((a, b) => b.s - a.s)[0]; }, [J.n, hN]);
    for (const n of [hN, J.n, pick.n]) await tap(await S(n));
    const mk = await p.evaluate(() => ({ ...__api.F.mk })), key = Object.keys(mk)[0] || "";
    const big = await p.evaluate(([key, v, h, e]) => { const P = __proto.last, sc = P.sc, V = sc.pts.find(q => q.n === v), H = sc.pts.find(q => q.n === h), E = sc.pts.find(q => q.n === e);
      const d = q => (Math.atan2(q.y - V.y, q.x - V.x) * 180 / Math.PI + 360) % 360, s = ((d(E) - d(H)) % 360 + 360) % 360, real = Math.min(s, 360 - s);
      const m = P.res.meas.find(q => q.key === key), w = document.querySelector(`.ov-arcs .wedge.big`);
      const inside = P.at.filter(a => a.v === v && ((a.a - Math.min(d(H), d(E))) % 360 + 360) % 360 < real).length;
      /* la mesure = la somme des petits angles qu'il contient (directions arrondies au degré : autour d'un point, toujours 360) */
      const lo = ((d(E) - d(H)) % 360 + 360) % 360 < 180 ? d(H) : d(E), sumIn = P.at.filter(a => a.v === v && ((a.a - lo) % 360 + 360) % 360 < real - 0.5).reduce((t, a) => t + a.val, 0);
      return { real: Math.round(real), sumIn, shown: m && m.t, wedge: !!w, atoms: P.at.filter(a => a.v === v).some(a => a.key === key), hint: document.querySelector("#hint").textContent }; }, [key, J.n, hN, pick.n]);
    ok(Object.keys(mk).length === 1 && key.startsWith(J.n + "|") && !big.atoms && big.wedge, `${tag} px : ${hN}, ${J.n}, ${pick.n} touchés : l'angle ${hN}${J.n}${pick.n} (fait de 2 petits) se colorie, lui seul (${key})`);
    ok(big.shown === big.sumIn + "°" && Math.abs(big.sumIn - big.real) <= 1, `${tag} px : sa mesure est la vraie : ${big.shown} = la somme des 2 petits (${big.sumIn}°), à 1° près de la mesure exacte (${big.real}°)`);
    ok(new RegExp(`Angle ${hN}${J.n}${pick.n} colorié`).test(big.hint), `${tag} px : la consigne nomme l'angle comme le livre (« ${big.hint.trim()} »)`);
    /* re-toucher les 3 points : bleu, puis « ? » */
    for (const n of [hN, J.n, pick.n]) await tap(await S(n));
    ok(await p.evaluate(k => __api.F.mk[k], key) === "b", `${tag} px : les 3 points touchés une 2e fois : l'angle devient bleu`);
    await p.screenshot({ path: path.join(__dirname, `e1-hje-${tag}.png`) });
    /* 3 points qui ne vont pas */
    const lone = await p.evaluate(() => { __api.setTool("point"); return 1; }); const kq = await freeSpot(60, 380); ok(!!kq, `${tag} px : une place libre pour un point seul`); await tap(kq); const K = await p.evaluate(() => __api.F.P[__api.F.P.length - 1].n);
    await tool("angle"); await tap(await S(hN)); await tap(await S(K));
    const h2 = await hint();
    ok(/pas sur un même trait/.test(h2) && Object.keys(await p.evaluate(() => __api.F.mk)).length === 1, `${tag} px : ${hN} puis ${K} (pas sur un même trait) : rien ne se colorie, la raison est dite (« ${h2} »)`);
    await tool("move");

    /* 3. un point libre tout près d'un nouveau trait est posé dessus */
    const Kp = await S(K); await tool("seg"); await tap({ x: Kp.x - 30, y: Kp.y + 3 }); await tap({ x: Kp.x + 80, y: Kp.y - 5 });
    const Kn = await p.evaluate(k => __api.F.P.find(q => q.n === k), K), L4 = await p.evaluate(() => __api.F.L[__api.F.L.length - 1]);
    ok(Kn.t === "o" && Kn.l === L4.id && await off(K, L4.id) < 1e-6, `${tag} px : un segment tracé à 3 px du point libre ${K} : ${K} est posé dessus (${JSON.stringify(Kn)})`);

    /* 4. « Autre lettre » : les lettres libres en boutons, sans clavier */
    await tool("point"); await tap({ x: W - 60, y: 150 });
    const nN = await p.evaluate(() => __api.F.P[__api.F.P.length - 1].n);
    const act = p.locator("#hint .act");
    ok(await act.isVisible() && /Autre lettre/.test(await act.textContent()), `${tag} px : juste après le point ${nN} : un bouton « Autre lettre »`);
    const ab = await act.boundingBox(); ok(ab.height >= 44, `${tag} px : il fait au moins 44 px de haut (${Math.round(ab.height)})`);
    const bb0 = await p.evaluate(() => __proto.board.getBoundingBox().map(v => +v.toFixed(4)).join());
    await act.tap(); await p.waitForTimeout(450);
    const chips = await p.$$eval("#ren-chips button", bs => bs.map(b => ({ t: b.textContent, u: b.classList.contains("used") })));
    const used = await p.evaluate(() => __api.F.P.map(q => q.n));
    ok(await p.locator("#ren").isVisible() && chips.length === (/^[A-Z]$/.test(nN) ? 25 : 26) && !chips.some(c => c.t === nN) && chips.every(c => c.u === used.includes(c.t)),
      `${tag} px : la fenêtre montre les ${chips.length} lettres en boutons, toujours à la même place ; celles déjà prises en pointillés (elles s'échangent)`);
    ok(await p.evaluate(() => document.activeElement && document.activeElement.id) !== "ren-in", `${tag} px : le clavier ne s'ouvre pas tout seul (rien n'a le focus dans le champ)`);
    const cb = await p.locator("#ren-chips button").first().boundingBox(); ok(cb.height >= 44 && cb.width >= 40, `${tag} px : chaque lettre est assez grande pour le doigt (${Math.round(cb.width)} × ${Math.round(cb.height)})`);
    const vis = await p.evaluate(n => { const q = __proto.last.sc.pts.find(x => x.n === n), r0 = document.querySelector("#board").getBoundingClientRect(), r = document.querySelector("#ren").getBoundingClientRect(), y = q.y + r0.top;
      return { y: Math.round(y), t: Math.round(r.top), b: Math.round(r.bottom), ok: (y < r.top - 10 || y > r.bottom + 10) && y > 60 && y < document.querySelector("#hint").getBoundingClientRect().top }; }, nN);
    ok(vis.ok, `${tag} px : la fenêtre ne cache pas le point ${nN} qu'on renomme (point à y = ${vis.y}, fenêtre de ${vis.t} à ${vis.b})`);
    await p.screenshot({ path: path.join(__dirname, `e1-lettres-${tag}.png`) });
    await p.locator("#ren-chips button", { hasText: /^M$/ }).tap(); await p.waitForTimeout(150);
    ok(!(await p.locator("#ren").isVisible()) && await p.evaluate(() => __api.F.P[__api.F.P.length - 1].n) === "M", `${tag} px : toucher M : le point s'appelle M, la fenêtre se ferme`);
    ok(await p.evaluate(() => __proto.board.getBoundingBox().map(v => +v.toFixed(4)).join()) === bb0, `${tag} px : la fenêtre fermée, la feuille est revenue où elle était (si elle avait glissé pour montrer le point)`);
    /* pendant un segment : renommer le 1er point, puis toucher le 2e */
    await tool("seg"); await tap({ x: W - 30, y: 300 }); const s1 = await p.evaluate(() => __api.F.P[__api.F.P.length - 1].n);
    await p.locator("#hint .act").tap(); await p.waitForTimeout(450); await p.locator("#ren-chips button", { hasText: /^Q$/ }).tap(); await p.waitForTimeout(100);
    const h3 = await hint(); await tap({ x: W - 100, y: 330 });
    const L5 = await p.evaluate(() => __api.F.L[__api.F.L.length - 1]);
    ok(L5.p === "Q" && /2e point/.test(h3), `${tag} px : 1er point d'un segment renommé ${s1} → Q, on continue : le segment part de Q (« ${h3} »)`);

    /* 5. effacer le croisement : [HG] reste, son bout redevient libre ; ↶ remet tout */
    await tool("del"); await tap(await S(J.n));
    const st = await p.evaluate(id => ({ L: __api.F.L.find(l => l.id === id), errs: 0 }), L3.id);
    ok(st.L && !st.L.via && !st.L.pin, `${tag} px : effacer ${J.n} : [${hN}${gN}] reste, ses bouts redeviennent libres (${JSON.stringify(st.L)})`);
    await p.locator("#undo").tap(); await p.waitForTimeout(150);
    ok(await p.evaluate(id => __api.F.L.find(l => l.id === id).via, L3.id) === J.n && await off(J.n, L3.id) < 1e-6, `${tag} px : ↶ : [${hN}${gN}] passe de nouveau par ${J.n}`);
    /* rechargement : tout est gardé */
    await p.reload(); await p.waitForTimeout(500);
    ok(await off(J.n, L3.id) < 1e-6 && await p.evaluate(k => __api.F.mk[k], key) === "b", `${tag} px : après un rechargement : [${hN}${gN}] passe toujours par ${J.n}, l'angle reste colorié`);
    /* 6. un point exactement sur un trait, sans qu'on l'ait dit (figure venue d'ailleurs) : ses angles avec ce trait existent */
    await p.evaluate(() => { __api.F = { P: [{ n: "A", t: "f", x: 1, y: 1 }, { n: "B", t: "f", x: 9, y: 1 }, { n: "M", t: "f", x: 4, y: 1 }, { n: "C", t: "f", x: 6, y: 5 }], L: [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "M", q: "C" }], mk: {}, all: true }; __api.fitAll(false); });
    await p.waitForTimeout(300);
    const inc = await p.evaluate(() => { const P = __proto.last; return P.at.filter(a => a.v === "M").map(a => a.val).sort((a, b) => a - b); });
    ok(inc.length === 2 && inc[0] + inc[1] === 180, `${tag} px : M posé exactement sur [AB] (sans le dire) : ses 2 angles avec [MC] existent, total 180° (${inc.join(" + ")})`);
    /* 7. vérification du 8 décembre (après E1) */
    const st7 = await p.evaluate(() => { const P = []; for (let i = 0; i < 210; i++) P.push({ n: "P" + i, t: "f", x: i % 15, y: Math.floor(i / 15) }); __api.F = { P, L: [], mk: {}, all: true }; return Object.keys(__proto.E).length; });
    ok(st7 === 210, `${tag} px : une grande figure (210 points) est construite en entier (${st7}) — avant : 200 au plus`);
    const base = () => ({ P: [{ n: "A", t: "f", x: 0, y: 0 }, { n: "B", t: "f", x: 8, y: 0 }, { n: "C", t: "f", x: 0, y: 4 }, { n: "D", t: "f", x: 8, y: 4 }, { n: "J", t: "x", a: "l1", b: "l2" }, { n: "H", t: "f", x: 4, y: -3 }, { n: "G", t: "f", x: 4, y: 7 }],
      L: [{ id: "l1", k: "line", p: "A", q: "D" }, { id: "l2", k: "line", p: "C", q: "B" }, { id: "l3", k: "seg", p: "H", q: "G", via: "J", pin: "G" }], mk: {}, all: true });
    await p.evaluate(b => { __api.F = b; __api.fitAll(false); __api.setTool("perp"); }, base()); await p.waitForTimeout(200);
    const L3s = await p.evaluate(() => __proto.last.sc.lines.find(l => l.id === "l3")), Jq = await S("J");
    await p.evaluate(q => __api.onTap(q), { x: L3s.p.x + (L3s.q.x - L3s.p.x) * 0.2, y: L3s.p.y + (L3s.q.y - L3s.p.y) * 0.2 }); await p.evaluate(q => __api.onTap(q), Jq);
    const pp = await p.evaluate(() => ({ P: __api.F.P.length, sq: document.querySelectorAll(".ov-arcs .sq").length }));
    ok(pp.P === 7 && pp.sq === 1, `${tag} px : perpendiculaire à [HG] par J (J sur [HG] parce que [HG] passe par lui) : pas de 2e point sur J, le petit carré en J (${JSON.stringify(pp)})`);
    /* un point posé sur une droite, tout près d'un nouveau segment : il devient le croisement des deux */
    await p.evaluate(() => { __api.F = { P: [{ n: "A", t: "f", x: 0, y: 0 }, { n: "B", t: "f", x: 8, y: 0 }, { n: "K", t: "o", l: "l1", x: 4, y: 0 }, { n: "U", t: "o", l: "l1", x: 1, y: 0 }, { n: "V", t: "f", x: 7, y: 5 }], L: [{ id: "l1", k: "line", p: "A", q: "B" }], mk: {}, all: true }; __api.fitAll(false); __api.setTool("seg"); });
    await p.waitForTimeout(200);
    const V = await S("V"), Kq = await S("K"), far = { x: Kq.x + (Kq.x - V.x) * 0.6 + 4, y: Kq.y + (Kq.y - V.y) * 0.6 };
    await p.evaluate(q => __api.onTap(q), V); await p.evaluate(q => __api.onTap(q), far);
    const kk = await p.evaluate(() => { const K = __api.F.P.find(q => q.n === "K"), L = __api.F.L[__api.F.L.length - 1]; return { K, L }; });
    ok(kk.K.t === "x" && [kk.K.a, kk.K.b].sort().join() === ["l1", kk.kk = kk.L.id].sort().join() && await off("K", kk.L.id) < 1e-6, `${tag} px : K (sur (AB)), un segment tracé tout près : K devient le croisement de (AB) et du segment (${JSON.stringify(kk.K)})`);
    /* effacer ce segment : K reste, sur (AB) */
    await p.evaluate(id => __api.erase(id), kk.L.id); await p.evaluate(() => __api.build());
    const k2 = await p.evaluate(() => __api.F.P.find(q => q.n === "K"));
    ok(k2 && k2.t === "o" && k2.l === "l1", `${tag} px : le segment effacé, K n'est pas effacé avec lui : il reste sur (AB) (${JSON.stringify(k2)})`);
    /* le point seul du test 3 (posé sur un segment tracé ensuite) : le segment effacé, il reste, libre */
    await p.evaluate(() => { __api.F = { P: [{ n: "A", t: "f", x: 0, y: 0 }, { n: "B", t: "f", x: 8, y: 2 }, { n: "K", t: "f", x: 4, y: 1.03 }], L: [], mk: {}, all: true }; __api.fitAll(false); __api.setTool("seg"); });
    await p.waitForTimeout(200); await p.evaluate(async () => { const S = n => __proto.last.sc.pts.find(q => q.n === n); __api.onTap(S("A")); __api.onTap(S("B")); });
    const k3 = await p.evaluate(() => __api.F.P.find(q => q.n === "K")); await p.evaluate(() => { __api.erase(__api.F.L[0].id); __api.build(); });
    const k4 = await p.evaluate(() => __api.F.P.find(q => q.n === "K"));
    ok(k3.t === "o" && k4 && k4.t === "f", `${tag} px : K libre, posé sur [AB] parce que [AB] passait par lui ; [AB] effacé : K reste, libre (${k3.t} → ${k4 && k4.t})`);
    /* les 2 bouts du segment déjà posés sur des droites : il passe quand même exactement par le croisement J (un bout va au croisement de sa droite et de (HJ)) */
    await p.evaluate(() => { __api.F = { P: [{ n: "A", t: "f", x: 0, y: 0 }, { n: "B", t: "f", x: 8, y: 0 }, { n: "C", t: "f", x: 0, y: 4 }, { n: "D", t: "f", x: 8, y: 4 }, { n: "J", t: "x", a: "l1", b: "l2" },
      { n: "M", t: "f", x: 0, y: -2 }, { n: "N", t: "f", x: 8, y: -2 }, { n: "R", t: "f", x: 0, y: 6 }, { n: "T", t: "f", x: 8, y: 6 }, { n: "H", t: "o", l: "l3", x: 3.9, y: -2 }, { n: "G", t: "o", l: "l4", x: 4.15, y: 6 }],
      L: [{ id: "l1", k: "line", p: "A", q: "D" }, { id: "l2", k: "line", p: "C", q: "B" }, { id: "l3", k: "line", p: "M", q: "N" }, { id: "l4", k: "line", p: "R", q: "T" }], mk: {}, all: true }; __api.fitAll(false); __api.setTool("seg"); });
    await p.waitForTimeout(200); await p.evaluate(() => { const S = n => __proto.last.sc.pts.find(q => q.n === n); __api.onTap(S("H")); __api.onTap(S("G")); });
    const L6 = await p.evaluate(() => __api.F.L[__api.F.L.length - 1]), o6 = await off("J", L6.id);
    const on6 = await p.evaluate(id => { const L = __proto.last.sc.lines, a = L.find(l => l.id === id); return a.on.includes("J"); }, L6.id);
    ok(L6.via === "J" && o6 < 1e-6 && on6, `${tag} px : segment entre 2 points déjà posés sur des droites, tracé près du croisement J : il passe exactement par J (${JSON.stringify(L6)}, écart ${o6.toExponential(1)})`);
    const pinT = await p.evaluate(n => { const P = __api.F.P.find(q => q.n === n), L = __proto.last.sc.lines.find(l => l.id === P.l); return { t: P.t, on: L.on.includes(n) }; }, L6.pin);
    ok(pinT.t === "o" && pinT.on, `${tag} px : son bout ${L6.pin} reste sur sa droite (au croisement de sa droite et de (${L6.pin === "H" ? "G" : "H"}J))`);
    /* H, J, H : on dit que H est déjà touché */
    await p.evaluate(b => { __api.F = b; __api.fitAll(false); __api.setTool("angle"); }, base()); await p.waitForTimeout(200);
    for (const n of ["H", "J", "H"]) await p.evaluate(q => __api.onTap(q), await S(n));
    const h7 = await hint(); ok(/H est déjà touché/.test(h7) && !/H et H/.test(h7), `${tag} px : H, J, puis H de nouveau : « ${h7.split("\n")[0]} »`);
    await ctx.close();
  }
  ok(!errs.length, "aucune erreur dans la page" + (errs.length ? " → " + errs.slice(0, 4).join(" ; ") : ""));
  await b.close();
  console.log(R.join("\n")); console.log(`${R.filter(r => r.startsWith("OK")).length}/${R.length}`);
})();
