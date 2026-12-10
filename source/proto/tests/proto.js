/* Test du proto du Tableau (depuis source/proto : NODE_PATH=$(npm root -g) node tests/proto.js [N figures au hasard]).
   Vrais gestes au doigt (CDP : toucher, glisser, pincer), à 414 et 320 px.
   Ce qu'on vérifie sur CE QUI EST DESSINÉ (les vrais <text>, pas le calcul) :
   - aucun texte sur un autre, aucune mesure sur un point ni sur un trait ;
   - chaque mesure est dans son angle, vue depuis son sommet, plus près de son sommet que de tout autre point (on sait à qui elle est) ;
   - les nombres justes : autour d'un point = 360, dans un triangle = 180 ;
   - l'arc de chaque mesure va jusqu'à son nombre et ne passe sur aucun autre texte (on voit à quel angle est le nombre) ;
   - « 🔍 N » à côté de la figure où des mesures manquent (pas de l'autre), il les fait revenir ; toucher un point montre tous ses angles ;
   - pas de geste raté : un doigt posé sur un point pas choisi déplace la feuille ; un point se choisit (toucher) puis se glisse ;
   - toucher une petite figure l'amène au milieu ; toucher une grande ne fait rien sauter ;
   - pas de rectangle bleu (rien de « sélectionnable ») ; la figure reste après un rechargement ;
   - outils : point, segment, droite, angle colorié, ↶ ↷, déplacer la feuille, pincer. */
const { chromium, devices } = require("playwright");
const path = require("path");
const F = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/tableau.html"); /* URL=http://… : comme le vrai site (en file://, Chromium perd parfois le stockage au rechargement) */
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
  document.querySelectorAll("[data-avoid]").forEach(e => { if (e.hidden || !e.getClientRects().length) return; const q = e.getBoundingClientRect(), u = { x: q.left - r0.left + q.width / 2, y: q.top - r0.top + q.height / 2, w: q.width, h: q.height };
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
    /* son arc (même couleur) va jusqu'à lui : le nombre est collé à son arc, sans le couper */
    const arc = svg.querySelector(`.ov-arcs .arc[data-key="${CSS.escape(el.dataset.key)}"]`), r = +el.dataset.r, gap = pd(b, a.V) - r;
    if (!arc || !(r > 0)) bad.push(`« ${b.t} » (${a.v}) sans son arc`); else if (gap < -1 || gap > 12) bad.push(`« ${b.t} » (${a.v}) loin de son arc (${Math.round(gap)} px)`);
  }
  /* aucun arc ne passe sur un texte qui n'est pas le sien */
  for (const pa of svg.querySelectorAll(".ov-arcs .arc")) {
    const L = pa.getTotalLength(), own = pa.dataset.key;
    for (let s = 0; s <= L; s += 3) { const q = pa.getPointAtLength(s), ctm = pa.getScreenCTM(), x = ctm.a * q.x + ctm.e - r0.left, y = ctm.d * q.y + ctm.f - r0.top;
      const t = texts.find(t => t.el.dataset.key !== own && !(P.last.res.meas.find(m => m.key === t.el.dataset.key) || {}).forced && Math.abs(x - t.x) < t.w / 2 - 1 && Math.abs(y - t.y) < t.h / 2 - 1 && inV(t));
      if (t) { bad.push(`un arc (${own.split("|")[0]}) passe sur « ${t.t} »`); break; } }
  }
  return { bad, n: texts.length, meas: meas.length, hidden: P.last.res.hidden.length, badges: P.last.badges.length };
};

(async () => {
  const b = await chromium.launch();
  for (const [tag, dev] of [["414", devices["iPhone XR"]], ["320", { ...devices["iPhone SE"], viewport: { width: 320, height: 568 } }], ["896", devices["iPhone XR landscape"]]].filter(([t]) => !process.env.ONLY || process.env.ONLY === t)) {
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1 }), p = await ctx.newPage();
    /* BIG=1 : « Texte plus grand » de l'appli (clé angles-big) : tout le détecteur repasse avec les textes agrandis */
    if (process.env.BIG) await p.addInitScript(() => { try { if (localStorage.getItem("angles-big") !== "1") localStorage.setItem("angles-big", "1"); } catch (e) { /* rien */ } }); /* écrire à chaque chargement faisait perdre la figure gardée juste avant (page file://, écritures en différé) */
    p.on("pageerror", e => errs.push(tag + " " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push(tag + " " + m.text()); });
    await p.goto(F); await p.waitForTimeout(500);
    const cdp = await ctx.newCDPSession(p);
    const T = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: q.id ?? i })) });
    const tap = async q => { await T("touchStart", [q]); await T("touchEnd", []); await p.waitForTimeout(120); };
    const drag = async (a, z, n = 12) => { await T("touchStart", [a]); for (let i = 1; i <= n; i++) { await T("touchMove", [{ x: a.x + (z.x - a.x) * i / n, y: a.y + (z.y - a.y) * i / n }]); await p.waitForTimeout(16); } await T("touchEnd", []); await p.waitForTimeout(200); };
    const chk = async (what, extra = "") => { const c = await p.evaluate(CHECK); ok(!c.bad.length, `${tag} px, ${what} : ${c.n} textes, ${c.meas} mesures, ${c.hidden} cachées, rien d'empilé ni d'ambigu ${extra}${c.bad.length ? " → " + c.bad.slice(0, 6).join(" ; ") : ""}`); return c; };
    const S = n => p.evaluate(n => { const P = window.__proto, q = P.last.sc.pts.find(x => x.n === n); return q && { x: q.x, y: q.y }; }, n);
    const cnt = () => p.evaluate(() => ({ P: __api.F.P.length, L: __api.F.L.length }));

    /* 0. T1 (H5) : 1er lancement = feuille vide et la carte de départ, jamais la figure de quelqu'un d'autre ; « Mesures » en mot (pas « 45° ») */
    { const st = await p.evaluate(() => ({ start: !document.querySelector("#start").hidden, hint: getComputedStyle(document.querySelector("#hint")).visibility === "visible", P: __api.F.P.length, all: document.querySelector("#all").textContent.trim(), dev: /Prototype|JSXGraph/.test(document.querySelector("#menu-list").textContent) }));
      ok(st.start && !st.hint && st.P === 0 && st.all === "Mesures" && !st.dev, `${tag} px : 1er lancement : carte de départ (seule consigne à l'écran) sur une feuille vide, bouton « Mesures », pas de texte de développeur dans ⋯ (${JSON.stringify(st)})`); }
    await p.locator("#menu").tap(); await p.locator('[data-fig="efhg"]').tap(); await p.waitForTimeout(400);
    /* 1. la figure de l'utilisateur (2 figures sur la page : le triangle ABC et EFGHDI) */
    let c = await chk("ta figure, au départ");
    ok(await p.evaluate(() => document.querySelectorAll("#board [tabindex]").length) === 0, `${tag} px : rien de « sélectionnable » dans le dessin (sinon l'iPhone dessine un rectangle bleu autour du trait touché)`);
    const BD = () => p.evaluate(() => { const fa = __api.freeArea(); return __proto.last.badges.map(b => { const f = b.f; return { x: b.x, y: b.y, t: b.t, pts: f.pts.join(""), d: Math.hypot(Math.max(f.x1 - b.x, 0, b.x - f.x2), Math.max(f.y1 - b.y, 0, b.y - f.y2)), vis: f.x2 > 0 && f.x1 < fa.W && f.y2 > 0 && f.y1 < fa.H }; }); });
    let bds = await BD(); const nf = await p.evaluate(() => __proto.last.figs.filter(f => __proto.last.res.hidden.some(a => f.pts.includes(a.v))).length);
    ok(c.hidden > 0 && bds.length === nf && bds.every(q => q.d < 90), `${tag} px : au départ, ${c.hidden} mesures ne tiennent pas : une 🔍 à côté de chaque figure où il en manque, et pas ailleurs (${bds.map(q => `« ${q.t} » à ${Math.round(q.d)} px de ${q.pts}`).join(", ")})`);
    const sums = await p.evaluate(() => { const at = __proto.last.at, s = v => at.filter(a => a.v === v).reduce((t, a) => t + a.val, 0); const tri = ["A", "B", "C"].reduce((t, v) => t + at.filter(a => a.v === v).reduce((x, a) => x + a.val, 0), 0); return { I: s("I"), tri }; });
    ok(sums.I === 360 && sums.tri === 180, `${tag} px : nombres justes : autour de I = ${sums.I}°, triangle ABC = ${sums.tri}°`);
    for (let k = 0; k < 8 && c.hidden; k++) { bds = await BD(); const q = bds.find(q => q.pts.includes("E")); if (!q) break; await tap(q); await p.waitForTimeout(450); c = await chk(`après « 🔍 » n° ${k + 1}`); }
    const hidE = await p.evaluate(() => __proto.last.res.hidden.filter(a => "EFGHDI".includes(a.v)).length);
    ok(hidE === 0, `${tag} px : en touchant la 🔍 de EFGHDI, toutes ses mesures finissent par se montrer (reste ${hidE})`);
    await p.screenshot({ path: path.join(__dirname, `proto-zoom-${tag}.png`) });
    await p.locator("#home").tap(); await p.waitForTimeout(450); await chk("⌂ toute la figure");
    /* toucher G : tous ses angles */
    await tap(await S("G")); await p.waitForTimeout(450);
    const fg = await p.evaluate(() => { const P = window.__proto, all = P.last.at.filter(a => a.v === "G").map(a => a.key), shown = P.last.res.meas.map(m => m.key); return { all: all.length, shown: all.filter(k => shown.includes(k)).length, focus: P.focus }; });
    ok(fg.focus === "G" && fg.shown === fg.all, `${tag} px : toucher G montre ses ${fg.all} angles (${fg.shown} montrés), même au zoom de départ`);
    await chk("G choisi");
    await p.screenshot({ path: path.join(__dirname, `proto-focus-${tag}.png`) });
    /* toucher ailleurs (loin des 2 figures) : on revient */
    const empty = await p.evaluate(() => { const fa = __api.freeArea(), fs = __proto.last.figs; for (let y = fa.top + 30; y < fa.bot - 20; y += 17) for (let x = 20; x < fa.W - 20; x += 17) if (!fs.some(f => x > f.x1 - 40 && x < f.x2 + 40 && y > f.y1 - 40 && y < f.y2 + 40) && !__proto.last.badges.some(b => Math.abs(b.x - x) < 50 && Math.abs(b.y - y) < 30) && !document.elementFromPoint(x, y).closest("button,[data-avoid]")) return { x, y }; return null; });
    if (empty) { await tap(empty); ok(await p.evaluate(() => __proto.focus) === null, `${tag} px : toucher ailleurs (loin des figures) : G n'est plus choisi`); }
    else { await tap(await S("G")); ok(await p.evaluate(() => __proto.focus) === null, `${tag} px : retoucher G : il n'est plus choisi`); }

    /* 2. pas de geste raté : le doigt sur un point pas choisi déplace la feuille ; choisir puis glisser ; ↶ */
    await p.locator("#home").tap(); await p.waitForTimeout(450);
    const Fx = () => p.evaluate(() => { const q = __api.F.P.find(q => q.n === "F"); return q.x + "," + q.y; }), f0 = await Fx(), sF = await S("F"), oF = await p.evaluate(() => [...__proto.board.origin.scrCoords]);
    await drag(sF, { x: sF.x - 40, y: sF.y + 30 });
    const oF1 = await p.evaluate(() => [...__proto.board.origin.scrCoords]);
    ok(await Fx() === f0 && oF[1] - oF1[1] > 40 * .85 && oF[1] - oF1[1] < 43 && oF1[2] - oF[2] > 30 * .85 && oF1[2] - oF[2] < 33, `${tag} px : un doigt posé sur F (pas choisi) qui glisse déplace la feuille, F ne bouge pas (${Math.round(oF1[1] - oF[1])}, ${Math.round(oF1[2] - oF[2])})`);
    await p.locator("#home").tap(); await p.waitForTimeout(450);
    await tap(await S("G")); await p.waitForTimeout(450);
    const g0 = await S("G"), u0 = await p.evaluate(() => __api.F.P.find(q => q.n === "G").x);
    await drag(g0, { x: g0.x - 30, y: g0.y + 10 });
    const u1 = await p.evaluate(() => __api.F.P.find(q => q.n === "G").x);
    ok(Math.abs(u1 - u0) > 0.05, `${tag} px : G touché (choisi), puis glissé au doigt (x ${u0} → ${u1})`); await chk("G déplacé");
    /* la figure reste après un rechargement de la page (sur cet appareil seulement) ; Chromium écrit le stockage par lots (1 s) : on attend comme une vraie personne */
    await p.waitForTimeout(1200); await p.reload(); await p.waitForTimeout(500);
    ok(await p.evaluate(() => __api.F.P.find(q => q.n === "G").x) === u1, `${tag} px : après un rechargement, la figure est toujours là (G en ${u1})`);
    await p.locator("#menu").tap(); await p.locator('[data-fig="efhg"]').tap(); await p.waitForTimeout(300);
    ok(await p.evaluate(() => __api.F.P.find(q => q.n === "G").x) === u0, `${tag} px : ⋯ → « Ta figure » la remet comme au départ`);
    await tap(await S("G")); await p.waitForTimeout(450); const g1 = await S("G");
    await drag(g1, { x: g1.x + 25, y: g1.y - 15 });
    await p.locator("#undo").tap(); await p.waitForTimeout(150);
    ok(await p.evaluate(() => __api.F.P.find(q => q.n === "G").x) === u0, `${tag} px : ↶ remet G à sa place`);
    /* toucher une petite figure : elle vient au milieu, en grand ; toucher une grande : rien ne saute */
    await p.locator("#home").tap(); await p.waitForTimeout(450);
    const fb = () => p.evaluate(() => { const f = __proto.last.figs.find(f => f.pts.includes("E")), fa = __api.freeArea(); return { w: f.x2 - f.x1, h: f.y2 - f.y1, cx: (f.x1 + f.x2) / 2, cy: (f.y1 + f.y2) / 2, small: __api.small(f), mx: fa.W / 2, my: (fa.top + fa.bot) / 2 }; });
    const b0 = await fb();
    const spot = name => p.evaluate(nm => { const P = __proto.last, f = P.figs.find(f => f.pts.includes(nm)); for (const r of [30, 20]) for (let y = f.y1 + 4; y < f.y2; y += 3) for (let x = f.x1 + 4; x < f.x2; x += 3) {
      if (P.sc.pts.some(q => Math.hypot(q.x - x, q.y - y) < r) || P.res.meas.some(m => Math.abs(m.x - x) < m.w / 2 + 10 && Math.abs(m.y - y) < m.h / 2 + 10) || P.badges.some(b => Math.abs(b.x - x) < b.w / 2 + 10 && Math.abs(b.y - y) < b.h / 2 + 10)) continue; return { x, y }; } return null; }, name);
    if (b0.small) {
      const sp = await spot("E"); ok(!!sp, `${tag} px : une place libre dans la petite figure, pour la toucher`); if (sp) await tap(sp); await p.waitForTimeout(450); const b1 = await fb();
      ok(Math.max(b1.w / b0.w, b1.h / b0.h) > 1.6 && Math.abs(b1.cx - b1.mx) < 40 && Math.abs(b1.cy - b1.my) < 40, `${tag} px : toucher la petite figure EFGHDI l'amène au milieu, en grand (×${(b1.h / b0.h).toFixed(1)}, centre décalé de ${Math.round(b1.cx - b1.mx)}, ${Math.round(b1.cy - b1.my)})`);
      await p.locator("#home").tap(); await p.waitForTimeout(450);
    } else R.push(`—    ${tag} px : EFGHDI n'est pas petite à cet écran (rien à amener au milieu)`);
    const oB = await p.evaluate(() => [...__proto.board.origin.scrCoords, __proto.board.unitX]), spB = await spot("A");
    await tap(spB); await p.waitForTimeout(450);
    const oB1 = await p.evaluate(() => [...__proto.board.origin.scrCoords, __proto.board.unitX]);
    ok(oB.every((v, i) => Math.abs(v - oB1[i]) < 0.5), `${tag} px : toucher la grande figure ABC ne fait pas sauter la vue`);
    /* toucher un trait (outil Segment, puis Bouger) : rien n'est « sélectionné » par le navigateur */
    ok(await p.evaluate(() => !document.activeElement || !document.activeElement.closest("#board")), `${tag} px : après un toucher, rien du dessin n'a le « focus » (pas de rectangle bleu)`);

    /* déplacer la feuille, pincer */
    const o0 = await p.evaluate(() => [...__proto.board.origin.scrCoords]);
    await drag({ x: 60, y: 120 }, { x: 140, y: 170 });
    const o1 = await p.evaluate(() => [...__proto.board.origin.scrCoords]);
    ok(o1[1] - o0[1] > 80 * .85 && o1[1] - o0[1] < 83 && o1[2] - o0[2] > 50 * .85 && o1[2] - o0[2] < 53, /* le 1er des 12 mouvements peut se perdre au démarrage (machine chargée) : 73, 46 */ `${tag} px : un doigt qui glisse déplace la feuille (${Math.round(o1[1] - o0[1])}, ${Math.round(o1[2] - o0[2])})`);
    ok(await p.evaluate(() => __api.F.P.find(q => q.n === "G").x) === u0, `${tag} px : la figure n'a pas bougé (seulement la vue)`);
    const z0 = await p.evaluate(() => __proto.board.unitX), mid = { x: 200 * (tag === "320" ? .8 : 1), y: tag === "896" ? 200 : 300 };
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

    /* 3 bis. outils du collège (sous « Plus ») : perpendiculaire (petit carré), parallèle (flèches), renommer, effacer */
    await p.locator("#menu").tap(); await p.locator('[data-fig="vide"]').tap(); await p.waitForTimeout(200);
    const W = await p.evaluate(() => innerWidth), yb = tag === "896" ? 300 : 330;
    await p.locator('[data-tool="line"]').tap(); await tap({ x: 40, y: yb - 40 }); await tap({ x: W - 40, y: yb - 20 });
    await p.locator('[data-tool="point"]').tap(); await tap({ x: W * 0.55, y: tag === "896" ? 120 : 150 });
    const more = async t => { await p.locator("#more").tap(); await p.waitForTimeout(80); await p.locator(`#more-list [data-tool="${t}"]`).tap(); await p.waitForTimeout(80); };
    const onAB = async t => { const a = await S("A"), b = await S("B"); return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; };
    await more("perp"); await tap(await onAB(0.2)); await tap(await S("C"));
    const perp = () => p.evaluate(() => { const P = __proto.last, L = P.sc.lines.find(l => __api.F.L.find(m => m.id === l.id).k === "perp"), M = P.sc.lines.find(l => l.id === "l1"); if (!L || !M) return null;
      const u = { x: L.q.x - L.p.x, y: L.q.y - L.p.y }, v = { x: M.q.x - M.p.x, y: M.q.y - M.p.y }; return (u.x * v.x + u.y * v.y) / Math.hypot(u.x, u.y) / Math.hypot(v.x, v.y); });
    let st = await p.evaluate(() => { const F = __api.F, foot = F.P.find(q => q.t === "x"), P = __proto.last, right = P.at.filter(a => a.v === (foot && foot.n));
      return { foot: foot && foot.n, n90: right.filter(a => a.val === 90).length, sq: document.querySelectorAll(".ov-arcs .sq").length, t90: [...document.querySelectorAll(".ov-labs .meas")].filter(t => right.some(a => a.key === t.dataset.key)).length, hid: P.res.hidden.filter(a => a.v === (foot && foot.n)).length }; });
    ok(st.foot === "D" && st.n90 === 4 && st.sq === 1 && st.t90 === 0 && st.hid === 0 && Math.abs(await perp()) < 1e-9, `${tag} px : Perpendiculaire à (AB) par C : elle coupe (AB) en D, 4 angles de 90°, un seul petit carré, pas de « 90° » écrit en plus (${JSON.stringify(st)})`);
    await p.locator('[data-tool="move"]').tap(); await tap(await S("C")); const c0 = await S("C"); await drag(c0, { x: c0.x + 50, y: c0.y + 15 });
    ok(Math.abs(await perp()) < 1e-9 && await p.evaluate(() => __api.F.P.find(q => q.n === "C").x) !== null, `${tag} px : C glissé : la perpendiculaire suit, toujours à 90°`);
    await more("par"); await tap(await onAB(0.9)); await tap({ x: W * 0.25, y: tag === "896" ? 110 : 140 });
    st = await p.evaluate(() => { const F = __api.F, L = F.L.find(l => l.k === "par"), P = __proto.last, a = P.sc.lines.find(l => l.id === L.id), b = P.sc.lines.find(l => l.id === "l1");
      const cr = (a.q.x - a.p.x) * (b.q.y - b.p.y) - (a.q.y - a.p.y) * (b.q.x - b.p.x); return { p: L.p, cr: cr / Math.hypot(a.q.x - a.p.x, a.q.y - a.p.y) / Math.hypot(b.q.x - b.p.x, b.q.y - b.p.y), chev: [...document.querySelectorAll(".ov-arcs .chev")].map(c => c.dataset.line).sort().join(",") }; });
    ok(st.p === "E" && Math.abs(st.cr) < 1e-9 && st.chev === ["l1", "l3"].sort().join(","), `${tag} px : Parallèle à (AB) par un nouveau point E : même direction, une flèche sur chacune (${JSON.stringify(st)})`);
    const nL = await p.evaluate(() => __api.F.L.length); await more("par"); await tap(await onAB(0.9)); await tap(await S("A"));
    const hp = await p.locator("#hint").textContent();
    ok(await p.evaluate(() => __api.F.L.length) === nL && /sur la droite/.test(hp), `${tag} px : une parallèle par un point de la droite elle-même est refusée, avec la raison (« ${hp} »)`);
    await p.locator('[data-tool="move"]').tap();
    await chk("perpendiculaire et parallèle");
    await p.screenshot({ path: path.join(__dirname, `proto-perp-${tag}.png`) });
    /* colorier un angle en D, puis renommer D : l'angle colorié suit */
    await p.locator('[data-tool="angle"]').tap(); const d0 = await S("D"), cC = await S("C"), bB = await S("B");
    const ang = (u, v) => Math.atan2(v.y - u.y, v.x - u.x); const md = (ang(d0, cC) + ang(d0, bB)) / 2; await tap({ x: d0.x + 40 * Math.cos(md), y: d0.y + 40 * Math.sin(md) });
    const mk0 = await p.evaluate(() => Object.keys(__api.F.mk));
    await more("name"); await tap(await S("D")); await p.waitForTimeout(450);
    ok(await p.locator("#ren").isVisible(), `${tag} px : Renommer, toucher D : la petite fenêtre « Nouvelle lettre pour D » s'ouvre`);
    await p.locator("#ren-in").fill("A"); await p.locator('#ren button[type="submit"]').tap(); await p.waitForTimeout(100);
    /* une lettre déjà prise : les 2 points échangent leur lettre (E2 bis : les points repérés sur la photo ont des lettres au hasard) */
    const sw = await p.evaluate(() => ({ mk: Object.keys(__api.F.mk), open: !document.querySelector("#ren").hidden, h: document.querySelector("#hint").textContent })), a1 = await S("A");
    ok(/échangé/.test(sw.h) && !sw.open && Math.hypot(a1.x - d0.x, a1.y - d0.y) < 2 && sw.mk.length === 1 && sw.mk[0].startsWith("A|"), `${tag} px : lettre déjà prise (A pour D) : les 2 points échangent leur lettre, l'angle colorié suit (« ${sw.h.split("\n")[0]} », ${sw.mk[0]})`);
    await p.locator("#undo").tap(); await p.waitForTimeout(200); await tap(await S("D")); await p.waitForTimeout(450);
    await p.locator("#ren-in").fill("h"); await p.locator('#ren button[type="submit"]').tap(); await p.waitForTimeout(150);
    st = await p.evaluate(() => ({ n: __api.F.P.map(q => q.n).join(""), mk: Object.keys(__api.F.mk), open: !document.querySelector("#ren").hidden }));
    ok(mk0.length === 1 && mk0[0].startsWith("D|") && st.n.includes("H") && !st.n.includes("D") && st.mk.length === 1 && st.mk[0].startsWith("H|") && !st.open, `${tag} px : D devient H (minuscule acceptée), l'angle colorié suit (${mk0[0]} → ${st.mk[0]})`);
    /* effacer la perpendiculaire : son pied H et l'angle colorié partent avec ; ↶ remet tout */
    await more("del"); const pl = await p.evaluate(() => { const P = __proto.last, L = P.sc.lines.find(l => __api.F.L.find(m => m.id === l.id).k === "perp"), c = P.sc.pts.find(q => q.n === "C"), u = { x: L.q.x - L.p.x, y: L.q.y - L.p.y }, n = Math.hypot(u.x, u.y); return { x: c.x - u.x / n * 60, y: c.y - u.y / n * 60, x2: c.x + u.x / n * 60, y2: c.y + u.y / n * 60 }; });
    const ty = pl.y > 80 && pl.y < 400 ? { x: pl.x, y: pl.y } : { x: pl.x2, y: pl.y2 };
    await tap(ty);
    st = await p.evaluate(() => ({ L: __api.F.L.map(l => l.k).join(","), P: __api.F.P.map(q => q.n).join(""), mk: Object.keys(__api.F.mk).length }));
    ok(st.L === "line,par" && !st.P.includes("H") && st.mk === 0, `${tag} px : Effacer la perpendiculaire : son pied H et l'angle colorié partent avec (${JSON.stringify(st)})`);
    await p.locator("#undo").tap(); await p.waitForTimeout(150);
    st = await p.evaluate(() => ({ L: __api.F.L.map(l => l.k).join(","), P: __api.F.P.map(q => q.n).join(""), mk: Object.keys(__api.F.mk).length }));
    ok(st.L === "line,perp,par" && st.P.includes("H") && st.mk === 1, `${tag} px : ↶ remet la perpendiculaire, H et l'angle colorié`);
    await tap(await S("A"));
    st = await p.evaluate(() => ({ L: __api.F.L.length, P: __api.F.P.map(q => q.n).join("") }));
    ok(st.L === 0 && st.P === "BCE", `${tag} px : Effacer A efface (AB) et tout ce qui était construit dessus (perpendiculaire, H, parallèle), garde B, C et E (${JSON.stringify(st)})`);
    await p.locator("#undo").tap(); await p.waitForTimeout(150);
    await p.locator('[data-tool="move"]').tap();

    /* 3 ter. vérification après v3 : pied hors du segment, toucher le pied, Renommer et ↶, panneau « Plus » ouvert */
    const feet = async (Cs) => p.evaluate(Cs => {
      const P = [{ n: "A", t: "f", x: 3, y: 3 }, { n: "B", t: "f", x: 6, y: 3 }], L = [{ id: "l1", k: "seg", p: "A", q: "B" }], ft = "DEFG";
      Cs.forEach((c, i) => { const n = "CHIJ"[i]; P.push({ n, t: "f", x: c[0], y: c[1] }); L.push({ id: "l" + (i + 2), k: "perp", of: "l1", p: n }); P.push({ n: ft[i], t: "x", a: "l1", b: "l" + (i + 2) }); });
      __api.F = { P, L, mk: {}, all: true }; __api.fitAll(false); __api.draw();
      const s = __proto.last.sc, l1 = s.lines.find(l => l.id === "l1"), fa = __api.freeArea(), vis = n => { const q = s.pts.find(q => q.n === n); return !!q && q.x > 0 && q.x < fa.W && q.y > fa.top && q.y < fa.bot; };
      return { edge: Math.round(Math.min(...s.pts.map(q => Math.min(q.x, fa.W - q.x)))), ends: [l1.p.x, l1.q.x].map(Math.round), A: Math.round(s.pts.find(q => q.n === "A").x), B: Math.round(s.pts.find(q => q.n === "B").x), feet: Cs.map((c, i) => vis(ft[i])), fx: Cs.map((c, i) => Math.round((s.pts.find(q => q.n === ft[i]) || { x: NaN }).x)), ext: document.querySelectorAll(".ov-arcs .ext").length, sq: document.querySelectorAll(".ov-arcs .sq").length };
    }, Cs);
    st = await feet([[7.5, 5]]);
    ok(st.edge >= 40, `${tag} px : toute la figure : aucun point à moins de 40 px des côtés (sinon une droite au bord se confond avec le bord de l'écran ; ${st.edge} px)`);
    ok(st.feet[0] && st.ext === 1 && st.sq === 1 && Math.abs(st.ends[1] - st.fx[0]) < 2 && Math.abs(st.ends[0] - st.A) < 2, `${tag} px : perpendiculaire à [AB] qui tombe au-delà de B : le pied D se voit, [AB] est prolongé en pointillés jusqu'à lui, le petit carré est là (${JSON.stringify(st)})`);
    st = await feet([[1.5, 5], [7.5, 1]]);
    ok(st.feet.every(Boolean) && st.ext === 2 && st.sq === 2 && Math.abs(st.ends[0] - st.fx[0]) < 2 && Math.abs(st.ends[1] - st.fx[1]) < 2, `${tag} px : 2 pieds, un de chaque côté : [AB] est prolongé des 2 côtés (${JSON.stringify(st)})`);
    st = await feet([[1.5, 5], [5.5, 1]]);
    ok(st.feet.every(Boolean) && st.ext === 1 && st.sq === 2 && Math.abs(st.ends[0] - st.fx[0]) < 2 && Math.abs(st.ends[1] - st.B) < 2, `${tag} px : un pied avant A, un autre DANS [AB] près de B : prolongé seulement côté A, jamais raccourci côté B (${JSON.stringify(st)})`);
    await p.evaluate(() => { __api.F = { P: [{ n: "A", t: "f", x: 2, y: 3 }, { n: "B", t: "f", x: 9, y: 3 }, { n: "C", t: "f", x: 5, y: 6 }, { n: "D", t: "x", a: "l1", b: "l2" }], L: [{ id: "l1", k: "line", p: "A", q: "B" }, { id: "l2", k: "perp", of: "l1", p: "C" }], mk: {}, all: true }; __api.fitAll(false); __api.setTool("move"); });
    await p.waitForTimeout(200); await tap(await S("D")); await p.waitForTimeout(200);
    const hD = await p.locator("#hint").textContent();
    ok(await p.evaluate(() => __proto.focus) === "D" && /croisement/.test(hD) && !/Glisse/.test(hD), `${tag} px : toucher le pied D (sur le petit carré) le choisit, et la consigne dit qu'il suit ses droites (« ${hD.trim()} »)`);
    await more("name"); await tap(await S("C")); await p.waitForTimeout(150);
    const cN = await p.evaluate(() => __api.F.P.some(q => q.n === "C"));
    ok(cN, `${tag} px : la fenêtre s'ouvre sous le doigt qui a touché C : le « clic » qui suit le toucher ne choisit pas une lettre (C garde son nom)`);
    const renO = await p.locator("#ren").isVisible(), unD = await p.locator("#undo").isDisabled(); await p.locator("#undo").tap(); await p.waitForTimeout(150);
    ok(renO && !(await p.locator("#ren").isVisible()), `${tag} px : la fenêtre Renommer se ferme quand on touche ↶ (ouverte : ${renO}, ↶ ${unD ? "grisé" : "actif"})`);
    await p.locator('[data-tool="point"]').tap(); await p.locator("#more").tap(); await p.waitForTimeout(100);
    const ae1 = await p.locator("#more").getAttribute("aria-expanded"), nP = (await cnt()).P;
    const fr = await p.evaluate(() => { const fa = __api.freeArea(), r = document.querySelector("#more-list").getBoundingClientRect(), s = __proto.last.sc;
      /* (pas sous un élément de l'interface : le résumé On sait, à gauche quand le téléphone est couché, en est un) */
      const ui = [...document.querySelectorAll("[data-avoid]")].filter(e => !e.hidden && e.getClientRects().length).map(e => e.getBoundingClientRect()), under = (x, y) => ui.some(b => x > b.left - 6 && x < b.right + 6 && y > b.top - 6 && y < b.bottom + 6);
      for (let y = fa.top + 20; y < fa.bot - 20; y += 13) for (let x = 20; x < fa.W - 20; x += 13) if ((x < r.left - 10 || x > r.right + 10 || y < r.top - 10 || y > r.bottom + 10) && !under(x, y) && !s.pts.some(q => Math.hypot(q.x - x, q.y - y) < 40)) return { x, y }; return null; });
    await tap(fr);
    ok(ae1 === "true" && (await cnt()).P === nP && !(await p.locator("#more-list").isVisible()) && await p.locator("#more").getAttribute("aria-expanded") === "false", `${tag} px : « Plus » ouvert, un toucher sur la feuille ferme le panneau sans poser de point (aria-expanded ${ae1} → false)`);
    await p.locator('[data-tool="move"]').tap();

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
