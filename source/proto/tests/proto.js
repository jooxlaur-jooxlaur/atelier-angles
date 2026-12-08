/* Test du proto du Tableau (depuis source/proto : NODE_PATH=$(npm root -g) node tests/proto.js [N figures au hasard]).
   Vrais gestes au doigt (CDP : toucher, glisser, pincer), à 414 et 320 px.
   Ce qu'on vérifie sur CE QUI EST DESSINÉ (les vrais <text>, pas le calcul) :
   - aucun texte sur un autre, aucune mesure sur un point ni sur un trait ;
   - chaque mesure est dans son angle, vue depuis son sommet, plus près de son sommet que de tout autre point (on sait à qui elle est) ;
   - les nombres justes : autour d'un point = 360, dans un triangle = 180 ;
   - « Voir les mesures cachées » les fait revenir ; toucher un point montre tous ses angles ;
   - outils : point, segment, droite, angle colorié, ↶ ↷, glisser un point, déplacer la feuille, pincer. */
const { chromium, devices } = require("playwright");
const path = require("path");
const F = "file://" + path.resolve(__dirname, "../../../proto/tableau.html");
const NR = +process.argv[2] || 60;
const R = [], errs = [];
const ok = (c, m) => { R.push((c ? "OK   " : "ÉCHEC ") + m); if (!c) process.exitCode = 1; };

/* le détecteur : lit le dessin réel */
const CHECK = () => {
  const P = window.__proto, sc = P.last.sc, svg = P.board.renderer.svgRoot, r0 = svg.getBoundingClientRect();
  const box = t => { const b = t.getBoundingClientRect(); return { x: b.left - r0.left + b.width / 2, y: b.top - r0.top + b.height / 2, w: b.width, h: b.height, t: t.textContent, el: t }; };
  const texts = [...svg.querySelectorAll(".ov-labs text")].map(box), bad = [];
  const segs = sc.lines.map(L => { const dx = L.q.x - L.p.x, dy = L.q.y - L.p.y, n = Math.hypot(dx, dy) || 1, u = { x: dx / n, y: dy / n }, F = 6000;
    return L.k === "line" ? { a: { x: L.p.x - u.x * F, y: L.p.y - u.y * F }, b: { x: L.p.x + u.x * F, y: L.p.y + u.y * F } } : L.k === "ray" ? { a: L.p, b: { x: L.p.x + u.x * F, y: L.p.y + u.y * F } } : { a: L.p, b: L.q }; });
  const hit = (b, s, sh = 2) => { const x0 = b.x - b.w / 2 + sh, x1 = b.x + b.w / 2 - sh, y0 = b.y - b.h / 2 + sh, y1 = b.y + b.h / 2 - sh, dx = s.b.x - s.a.x, dy = s.b.y - s.a.y; let t0 = 0, t1 = 1;
    for (const [p, q] of [[-dx, s.a.x - x0], [dx, x1 - s.a.x], [-dy, s.a.y - y0], [dy, y1 - s.a.y]]) { if (p === 0) { if (q < 0) return false; } else { const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } } } return true; };
  const pd = (b, p) => Math.hypot(Math.max(Math.abs(p.x - b.x) - b.w / 2, 0), Math.max(Math.abs(p.y - b.y) - b.h / 2, 0));
  const cross = (a, b, c, d) => { const o = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x), d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d); return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)); };
  const W = svg.clientWidth, H = svg.clientHeight, inV = b => b.x > -b.w && b.x < W + b.w && b.y > -b.h && b.y < H + b.h;
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i], b = texts[j], ox = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2), oy = Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2); if (ox > 1 && oy > 1 && inV(a)) bad.push(`« ${a.t} » sur « ${b.t} »`); }
  /* l'interface : aucun texte dessous */
  document.querySelectorAll("[data-avoid]").forEach(e => { if (e.hidden || !e.offsetParent) return; const q = e.getBoundingClientRect(), u = { x: q.left - r0.left + q.width / 2, y: q.top - r0.top + q.height / 2, w: q.width, h: q.height };
    texts.forEach(t => { if (Math.abs(t.x - u.x) < (t.w + u.w) / 2 - 1 && Math.abs(t.y - u.y) < (t.h + u.h) / 2 - 1) bad.push(`« ${t.t} » sous un bouton (${e.id || e.className}) ${Math.round(t.x)},${Math.round(t.y)}`); }); });
  /* aucun texte (nom ou mesure) sur la croix d'un point */
  texts.forEach(t => { const f = P.last.res.meas.find(q => q.key === t.el.dataset.key); if (f && f.forced) return; sc.pts.forEach(p => { if (pd(t, p) < 3 && inV(t)) bad.push(`« ${t.t} » sur le point ${p.n}`); }); });
  const meas = [...svg.querySelectorAll(".ov-labs .meas")];
  for (const el of meas) {
    const b = box(el), m = P.last.res.meas.find(q => q.key === el.dataset.key); if (!m) { bad.push("mesure sans angle " + b.t); continue; }
    const a = m.a; if (m.forced) continue;
    sc.pts.forEach(p => { if (pd(b, p) < 4) bad.push(`« ${b.t} » sur le point ${p.n}`); });
    segs.forEach(s => { if (hit(b, s)) bad.push(`« ${b.t} » (${a.v}) sur un trait`); });
    const d = q => ((Math.atan2(q.y - a.V.y, q.x - a.V.x) * 180 / Math.PI - a.a) % 360 + 360) % 360;
    if (!(d(b) > 0 && d(b) < a.span)) bad.push(`« ${b.t} » hors de son angle (${a.v})`);
    if (segs.some((s, k) => !sc.lines[k].on.includes(a.v) && cross(a.V, b, s.a, s.b))) bad.push(`« ${b.t} » pas vue depuis ${a.v}`);
    const dv = Math.hypot(b.x - a.V.x, b.y - a.V.y); sc.pts.forEach(p => { if (p.n !== a.v && Math.hypot(b.x - p.x, b.y - p.y) < dv) bad.push(`« ${b.t} » de ${a.v} plus près de ${p.n}`); });
  }
  return { bad, n: texts.length, meas: meas.length, hidden: P.last.res.hidden.length };
};

(async () => {
  const b = await chromium.launch();
  for (const [tag, dev] of [["414", devices["iPhone XR"]], ["320", { ...devices["iPhone SE"], viewport: { width: 320, height: 568 } }]]) {
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on("pageerror", e => errs.push(tag + " " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push(tag + " " + m.text()); });
    await p.goto(F); await p.waitForTimeout(500);
    const cdp = await ctx.newCDPSession(p);
    const T = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: q.id ?? i })) });
    const tap = async q => { await T("touchStart", [q]); await T("touchEnd", []); await p.waitForTimeout(120); };
    const drag = async (a, z, n = 12) => { await T("touchStart", [a]); for (let i = 1; i <= n; i++) { await T("touchMove", [{ x: a.x + (z.x - a.x) * i / n, y: a.y + (z.y - a.y) * i / n }]); await p.waitForTimeout(16); } await T("touchEnd", []); await p.waitForTimeout(200); };
    const chk = async (what, extra = "") => { const c = await p.evaluate(CHECK); ok(!c.bad.length, `${tag} px, ${what} : ${c.n} textes, ${c.meas} mesures, ${c.hidden} cachées, rien d'empilé ni d'ambigu ${extra}${c.bad.length ? " → " + c.bad.slice(0, 6).join(" ; ") : ""}`); return c; };
    const S = n => p.evaluate(n => { const P = window.__proto, q = P.last.sc.pts.find(x => x.n === n); return q && { x: q.x, y: q.y }; }, n);
    const cnt = () => p.evaluate(() => ({ P: __api.F.P.length, L: __api.F.L.length }));

    /* 1. la figure de l'utilisateur */
    let c = await chk("ta figure, au départ");
    ok(c.hidden > 0, `${tag} px : au départ, des mesures ne tiennent pas (${c.hidden}) : la pastille le dit (« ${await p.locator("#chip").textContent()} »)`);
    const sums = await p.evaluate(() => { const at = __proto.last.at, s = v => at.filter(a => a.v === v).reduce((t, a) => t + a.val, 0); const tri = ["A", "B", "C"].reduce((t, v) => t + at.filter(a => a.v === v).reduce((x, a) => x + a.val, 0), 0); return { I: s("I"), tri }; });
    ok(sums.I === 360 && sums.tri === 180, `${tag} px : nombres justes : autour de I = ${sums.I}°, triangle ABC = ${sums.tri}°`);
    for (let k = 0; k < 6 && c.hidden; k++) { await p.locator("#chip").tap(); await p.waitForTimeout(450); c = await chk(`après « Voir les mesures cachées » n° ${k + 1}`); }
    ok(c.hidden === 0, `${tag} px : en touchant la pastille, toutes les mesures finissent par se montrer (reste ${c.hidden})`);
    await p.screenshot({ path: path.join(__dirname, `proto-zoom-${tag}.png`) });
    await p.locator("#home").tap(); await p.waitForTimeout(450); await chk("⌂ toute la figure");
    /* toucher G : tous ses angles */
    await tap(await S("G")); await p.waitForTimeout(150);
    const fg = await p.evaluate(() => { const P = window.__proto, all = P.last.at.filter(a => a.v === "G").map(a => a.key), shown = P.last.res.meas.map(m => m.key); return { all: all.length, shown: all.filter(k => shown.includes(k)).length, focus: P.focus }; });
    ok(fg.focus === "G" && fg.shown === fg.all, `${tag} px : toucher G montre ses ${fg.all} angles (${fg.shown} montrés), même au zoom de départ`);
    await p.screenshot({ path: path.join(__dirname, `proto-focus-${tag}.png`) });
    await tap(await p.evaluate(() => ({ x: innerWidth / 2, y: 90 }))); ok(await p.evaluate(() => __proto.focus) === null, `${tag} px : toucher ailleurs : on revient`);

    /* 2. glisser un point, ↶, déplacer la feuille, pincer */
    const g0 = await S("G"), u0 = await p.evaluate(() => __api.F.P.find(q => q.n === "G").x);
    await drag(g0, { x: g0.x - 30, y: g0.y + 10 });
    const u1 = await p.evaluate(() => __api.F.P.find(q => q.n === "G").x);
    ok(Math.abs(u1 - u0) > 0.1, `${tag} px : G glissé au doigt (x ${u0} → ${u1})`); await chk("G déplacé");
    await p.locator("#undo").tap(); await p.waitForTimeout(150);
    ok(await p.evaluate(() => __api.F.P.find(q => q.n === "G").x) === u0, `${tag} px : ↶ remet G à sa place`);
    const o0 = await p.evaluate(() => [...__proto.board.origin.scrCoords]);
    await drag({ x: 60, y: 120 }, { x: 140, y: 170 });
    const o1 = await p.evaluate(() => [...__proto.board.origin.scrCoords]);
    ok(Math.abs(o1[1] - o0[1] - 80) < 3 && Math.abs(o1[2] - o0[2] - 50) < 3, `${tag} px : un doigt sur le vide déplace la feuille (${Math.round(o1[1] - o0[1])}, ${Math.round(o1[2] - o0[2])})`);
    ok(await p.evaluate(() => __api.F.P.find(q => q.n === "G").x) === u0, `${tag} px : la figure n'a pas bougé (seulement la vue)`);
    const z0 = await p.evaluate(() => __proto.board.unitX), mid = { x: 200 * (tag === "320" ? .8 : 1), y: 300 };
    await T("touchStart", [{ x: mid.x - 30, y: mid.y, id: 0 }, { x: mid.x + 30, y: mid.y, id: 1 }]);
    for (let i = 1; i <= 10; i++) { await T("touchMove", [{ x: mid.x - 30 - i * 8, y: mid.y, id: 0 }, { x: mid.x + 30 + i * 8, y: mid.y, id: 1 }]); await p.waitForTimeout(16); }
    await T("touchEnd", []); await p.waitForTimeout(250);
    const z1 = await p.evaluate(() => __proto.board.unitX);
    ok(z1 > z0 * 1.8, `${tag} px : 2 doigts qui s'écartent = zoom (×${(z1 / z0).toFixed(2)})`); c = await chk("après le pincement");
    ok(await p.evaluate(() => __api.F.P.length) === 9, `${tag} px : pincer n'a créé aucun point`);

    /* 3. outils, sur une feuille vide */
    await p.locator("#menu").tap(); await p.locator('[data-fig="vide"]').tap(); await p.waitForTimeout(200);
    await p.locator('[data-tool="point"]').tap();
    await tap({ x: 80, y: 200 }); await tap({ x: 250, y: 190 });
    ok((await cnt()).P === 2, `${tag} px : outil Point : 2 touchers = 2 points`);
    await p.locator('[data-tool="seg"]').tap();
    await tap({ x: 82, y: 202 }); await tap({ x: 248, y: 189 });
    let k = await cnt(); ok(k.P === 2 && k.L === 1, `${tag} px : outil Segment sur 2 points : 1 segment, aucun point en plus (${JSON.stringify(k)})`);
    await tap({ x: 150, y: 330 }); await tap({ x: 165, y: 196 });
    k = await cnt(); const lastP = await p.evaluate(() => __api.F.P[__api.F.P.length - 1]);
    ok(k.P === 4 && k.L === 2 && lastP.t === "o", `${tag} px : outil Segment, 2e toucher sur [AB] : un point posé SUR [AB] (${JSON.stringify(lastP)})`);
    await p.locator('[data-tool="line"]').tap(); await tap({ x: 80, y: 200 }); await tap({ x: 150, y: 330 });
    k = await cnt(); ok(k.L === 3 && (await p.evaluate(() => __api.F.L[2].k)) === "line", `${tag} px : outil Droite : une droite (${JSON.stringify(k)})`);
    await p.locator('[data-tool="angle"]').tap();
    await p.locator("#undo").tap(); await p.waitForTimeout(100);
    ok((await cnt()).L === 2, `${tag} px : ↶ enlève la droite`); await p.locator("#redo").tap(); await p.waitForTimeout(100); ok((await cnt()).L === 3, `${tag} px : ↷ la remet`);
    await chk("figure faite aux outils");
    /* angle colorié : le triangle */
    await p.locator("#menu").tap(); await p.locator('[data-fig="tri"]').tap(); await p.waitForTimeout(250);
    await p.locator('[data-tool="angle"]').tap();
    const A = await S("A"), Bp = await S("B"), Cp = await S("C");
    const inA = { x: A.x + (Bp.x + Cp.x - 2 * A.x) * 0.12, y: A.y + (Bp.y + Cp.y - 2 * A.y) * 0.12 };
    await tap(inA); await tap(inA);
    ok(await p.evaluate(() => __api.F.mk["A|B|C"]) === "c", `${tag} px : outil Angle : l'angle en A (orange) touché 2 fois → bleu → rose « ? »`);
    c = await chk("triangle colorié");
    await p.screenshot({ path: path.join(__dirname, `proto-tri-${tag}.png`) });

    /* 4. au hasard : figures, zooms et vues */
    let worst = [];
    for (let i = 0; i < NR; i++) {
      const res = await p.evaluate(([i, CHECKs]) => {
        let s = i * 7919 + 13; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        const n = 4 + Math.floor(rnd() * 6), P = [], L = [], sc = rnd() < .4 ? 0.6 : 3;
        for (let j = 0; j < n; j++) P.push({ n: String.fromCharCode(65 + j), t: "f", x: +(rnd() * 4 * sc).toFixed(3), y: +(rnd() * 3 * sc).toFixed(3) });
        for (let j = 0; j < n; j++) { const a = P[j].n, b2 = P[(j + 1 + Math.floor(rnd() * (n - 1))) % n].n; if (a !== b2 && !L.some(l => [l.p, l.q].sort().join() === [a, b2].sort().join())) L.push({ id: "l" + (L.length + 1), k: rnd() < .15 ? "line" : "seg", p: a, q: b2 }); }
        __api.F = { P, L, mk: {}, all: true }; __api.fitAll(false);
        const z = [1, 2.5, 0.6][i % 3]; const bb = __proto.board.getBoundingBox(), cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2, w = (bb[2] - bb[0]) / 2 / z, h = (bb[1] - bb[3]) / 2 / z;
        __proto.board.setBoundingBox([cx - w, cy + h, cx + w, cy - h], false); __api.draw();
        return (0, eval)("(" + CHECKs + ")")();
      }, [i, CHECK.toString()]);
      if (res.bad.length) worst.push(`n° ${i} : ${res.bad.slice(0, 3).join(" ; ")}`);
    }
    ok(!worst.length, `${tag} px : ${NR} figures au hasard (petites et grandes, 3 zooms) : rien d'empilé ni d'ambigu${worst.length ? " → " + worst.slice(0, 4).join(" | ") : ""}`);
    await ctx.close();
  }
  await b.close();
  ok(!errs.length, "aucune erreur dans la page" + (errs.length ? " : " + errs.slice(0, 3).join(" | ") : ""));
  console.log(R.join("\n"));
})();
