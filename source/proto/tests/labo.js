/* Le labo des gestes (depuis source/proto, après build.mjs : NODE_PATH=$(npm root -g) node tests/labo.js [dossier des captures]).
   Les 8 défis faits avec de vrais touchers (CDP), dans les 3 façons, à 414, 320, 1024 et 1920 px ; à 1920, aussi à la souris (↻, molette).
   On vérifie : chaque défi se termine ; la façon A ne bouge rien sans toucher d'abord ; la façon B bouge tout de suite ;
   la façon C bouge seulement le doigt posé exactement sur l'objet ;
   accrocher / glisser / décrocher (bulle et tirer) ; droite déplacée sans tourner, tournée (2 doigts et ↻) ; droite qui passe par M ;
   un angle se touche tout près du sommet et dans un coin de triangle (retour du 9 décembre) ;
   un côté du triangle = tout le triangle (glissé, ↻, 2 doigts), « Ce côté seul » ; un sommet glissé déforme ;
   2 doigts partis d'un trait pas choisi = le zoom (rien ne bouge) ; défi 8 compté (feuille, zoom, objet bougé = message neutre + Annuler + détail) ;
   les textes (lettres, mesures, noms) jamais l'un sur l'autre ni sur un point, aussi la figure petite (dézoomée) ;
   la carte ne cache jamais ce dont elle parle ; la bulle ne cache pas son objet ; rien ne sort de l'écran ; rechargement ; résultats. */
const { chromium, devices } = require("playwright");
const path = require("path");
const F = process.env.URL || "file://" + path.resolve(__dirname, "../../../proto/labo.html");
const OUT = process.argv[2] || null;
const R = [], errs = [];
const ok = (c, m) => { const l = (c ? "OK   " : "ÉCHEC ") + m; R.push(l); if (!c) process.exitCode = 1; if (process.env.V || !c) console.log(l); };
const HARSH = /faux|erreur|raté|nul\b|mauvais/i;

(async () => {
  const b = await chromium.launch();
  const sizes = [["414", { ...devices["iPhone XR"] }], ["320", { ...devices["iPhone SE"], viewport: { width: 320, height: 568 } }],
    ["1024", { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true }], ["1920", { viewport: { width: 1920, height: 1080 }, hasTouch: true, isMobile: false }]];
  for (const [tag, dev] of sizes.filter(s => !process.env.ONLY || s[0] === process.env.ONLY)) for (const fac of ["A", "B", "C", "D"].filter(f => !process.env.FAC || f === process.env.FAC)) {
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1 }), p = await ctx.newPage(), T0 = `${tag} px, façon ${fac}`;
    p.on("pageerror", e => errs.push(T0 + " " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push(T0 + " " + m.text()); });
    await p.goto(F); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
    const cdp = await ctx.newCDPSession(p);
    const T = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i })) });
    const tap = async q => { await T("touchStart", [q]); await T("touchEnd", []); await p.waitForTimeout(90); };
    /* façon D : le doigt reste posé un instant avant de glisser (hold en ms ; 0 = glissé tout de suite) */
    const drag = async (a, z, n = 14, hold = fac === "D" ? 330 : 0) => { await T("touchStart", [a]); if (hold) await p.waitForTimeout(hold); for (let i = 1; i <= n; i++) { await T("touchMove", [{ x: a.x + (z.x - a.x) * i / n, y: a.y + (z.y - a.y) * i / n }]); await p.waitForTimeout(12); } await T("touchEnd", []); await p.waitForTimeout(330); };
    /* 2 doigts : de (a0, b0) à (a1, b1) */
    const two = async (a0, b0, a1, b1, n = 14) => { await T("touchStart", [a0]); await T("touchStart", [a0, b0]);
      for (let i = 1; i <= n; i++) { const k = i / n; await T("touchMove", [{ x: a0.x + (a1.x - a0.x) * k, y: a0.y + (a1.y - a0.y) * k }, { x: b0.x + (b1.x - b0.x) * k, y: b0.y + (b1.y - b0.y) * k }]); await p.waitForTimeout(12); }
      await T("touchEnd", []); await p.waitForTimeout(330); };
    const rot = (q, c, a) => { const r = a * Math.PI / 180, x = q.x - c.x, y = q.y - c.y; return { x: c.x + x * Math.cos(r) - y * Math.sin(r), y: c.y + x * Math.sin(r) + y * Math.cos(r) }; };
    const S = n => p.evaluate(n => { const q = __labo.S.fig.P.find(x => x.n === n); return q && { ...__labo.scr(q), w: { x: q.x, y: q.y }, on: q.on }; }, n);
    const prog = () => p.evaluate(() => JSON.parse(JSON.stringify(__labo.S.prog)));
    const btn = async t => { await p.locator(`#bar [data-t="${t}"]`).tap(); await p.waitForTimeout(90); };
    const bub = async t => { await p.locator("#bub button", { hasText: t }).tap(); await p.waitForTimeout(90); };
    const goto = async i => { await p.evaluate(i => __labo.start(i), i); await p.waitForTimeout(200); };
    const shot = async n => { if (OUT) await p.screenshot({ path: path.join(OUT, `labo-${tag}-${fac}-${n}.png`) }); };
    /* le milieu visible d'une droite, et sa direction à l'écran */
    const lineMid = id => p.evaluate(id => { const L = __labo.ln(id), a = __labo.scr(__labo.pt(L.a)), b = __labo.scr(__labo.pt(L.b)); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, ux: (b.x - a.x) / Math.hypot(b.x - a.x, b.y - a.y), uy: (b.y - a.y) / Math.hypot(b.x - a.x, b.y - a.y), dir: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }; }, id);
    /* la carte ne cache pas son ancre ; tout est dans l'écran */
    const layoutOK = async lab => {
      const r = await p.evaluate(() => { const c = document.querySelector("#card").getBoundingClientRect(), a = __labo.DEFIS[__labo.S.defi].anchor(), W = innerWidth, H = innerHeight;
        const ov = a ? Math.max(0, Math.min(a.r, c.right) - Math.max(a.l, c.left)) * Math.max(0, Math.min(a.b, c.bottom) - Math.max(a.t, c.top)) : 0;
        const out = [...document.querySelectorAll("#top *, #bar button, #card button")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1); }).map(e => e.textContent.trim() || e.id);
        const ptsUnder = __labo.S.fig.P.filter(q => { const s = __labo.scr(q); return s.x > c.left - 6 && s.x < c.right + 6 && s.y > c.top - 6 && s.y < c.bottom + 6; }).map(q => q.n);
        return { ov, out, ptsUnder, gap: a ? Math.hypot(Math.max(0, c.left - a.r, a.l - c.right), Math.max(0, c.top - a.b, a.t - c.bottom)) : 0 }; });
      ok(r.ov === 0 && !r.out.length && !r.ptsUnder.length, `${T0}, ${lab} : la carte ne cache ni ce dont elle parle ni un point, rien ne sort de l'écran (${JSON.stringify(r)})`);
      return r;
    };
    const bubOK = async (lab, rect) => { const r = await p.evaluate(a => { const e = document.querySelector("#bub"); if (e.hidden) return { hidden: true }; const c = e.getBoundingClientRect();
      return { ov: Math.max(0, Math.min(a.r, c.right) - Math.max(a.l, c.left)) * Math.max(0, Math.min(a.b, c.bottom) - Math.max(a.t, c.top)), in: c.left >= 0 && c.right <= innerWidth && c.top >= 0 && c.bottom <= innerHeight, txt: e.textContent }; }, rect);
      ok(!r.hidden && r.ov === 0 && r.in, `${T0}, ${lab} : la bulle est à côté, dans l'écran, sans cacher l'objet (${JSON.stringify(r)})`); return r; };
    if (fac !== "A") { await p.locator(`#fac [data-f="${fac}"]`).tap(); await p.waitForTimeout(200); }
    /* les textes du dessin : aucun sur un autre, aucun sur un point (le rond de la croix) */
    const labelsOK = async (lab, dense) => {
      const r = await p.evaluate(() => { __labo.draw(); const T = [...document.querySelectorAll("#sheet text")].map(t => { const b = t.getBBox(); return { s: t.textContent, l: b.x, r: b.x + b.width, t: b.y, b: b.y + b.height }; });
        const A = { t: document.querySelector("#top").getBoundingClientRect().bottom, b: document.querySelector("#bar").getBoundingClientRect().top };
        const vis = T.filter(b => b.b > A.t && b.t < A.b && b.r > 0 && b.l < innerWidth), bad = [];
        for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const a = vis[i], c = vis[j], o = Math.max(0, Math.min(a.r, c.r) - Math.max(a.l, c.l)) * Math.max(0, Math.min(a.b, c.b) - Math.max(a.t, c.t)); if (o > 3) bad.push(a.s + "/" + c.s); }
        for (const q of __labo.S.fig.P) { const s = __labo.scr(q); for (const b of vis) if (s.x > b.l - 3 && s.x < b.r + 3 && s.y > b.t - 3 && s.y < b.b + 3) bad.push(b.s + " sur " + q.n); }
        return { n: vis.length, bad, arcs: document.querySelectorAll("#sheet .arc").length, ms: document.querySelectorAll("#sheet .ms").length }; });
      ok(!r.bad.length, `${T0}, ${lab} : ${r.n} textes, aucun sur un autre ni sur un point (${r.bad.join(", ")})`);
      if (!dense && tag !== "320") ok(r.ms === r.arcs, `${T0}, ${lab} : chaque angle montré a sa mesure écrite (${r.ms} mesures, ${r.arcs} arcs)`);
      else if (r.ms < r.arcs) console.log(`     (${T0}, ${lab} : ${r.arcs - r.ms} mesure(s) sur ${r.arcs} sans place sûre : pas écrite, dans la bulle)`);
    };
    const allAngles = (keys) => p.evaluate(keys => { for (const v of __labo.verts()) { if (keys && !keys.some(k => v.key === k)) continue; const R = v.rays;
      for (let i = 0; i < R.length; i++) { const r1 = R[i], r2 = R[(i + 1) % R.length], sw = ((r2.a - r1.a) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (sw > 0 && sw < Math.PI - 1e-3) __labo.S.fig.A.push({ v: v.key, r1: r1.id, r2: r2.id }); } } __labo.draw(); }, keys || null);
    const unzoom = k => p.evaluate(k => { const r = document.querySelector("#sheet").getBoundingClientRect(); __labo.zoomAt({ x: innerWidth / 2, y: innerHeight / 2 }, k); __labo.draw(); }, k);
    ok(await p.evaluate(f => __labo.S.facon === f && document.querySelector(`#fac [data-f="${f}"]`).getAttribute("aria-checked") === "true", fac), `${T0} : l'interrupteur montre la façon ${fac}`);

    /* ---- défi 1 : 2 droites qui se coupent ---- */
    await goto(0); await layoutOK("défi 1");
    const W = await p.evaluate(() => innerWidth), A0 = await p.evaluate(() => { const t = document.querySelector("#top").getBoundingClientRect().bottom, c = document.querySelector("#card").getBoundingClientRect(); return { t, ct: c.top }; });
    const cy = Math.min(A0.ct - 120, A0.t + 160), cx = W / 2;
    await btn("droite"); ok(await p.locator('#bar [data-t="droite"]').getAttribute("aria-pressed") === "true", `${T0}, défi 1 : « Droite » allumée (elle marche ici)`);
    await tap({ x: cx - 110, y: cy - 60 }); await tap({ x: cx + 110, y: cy + 60 });
    ok(await p.evaluate(() => __labo.S.fig.L.length === 1 && __labo.S.fig.P.length === 2) && await p.locator('#bar [data-t="droite"]').getAttribute("aria-pressed") === "false", `${T0}, défi 1 : 2 touchers = une droite, l'outil s'éteint tout seul`);
    await btn("droite"); await drag({ x: cx - 110, y: cy + 60 }, { x: cx + 110, y: cy - 60 });
    let P = await prog();
    ok(P.done && P.steps.every(Boolean), `${T0}, défi 1 fait (${P.touch} touchers)`);
    ok(P.touch === 5, `${T0}, défi 1 : 5 touchers comptés (2 boutons, 2 touchers, 1 glissé) (${P.touch})`);

    /* ---- défi 2 : montrer un angle, le cacher ---- */
    await goto(1); await layoutOK("défi 2");
    const X = await p.evaluate(() => { const v = __labo.verts().find(v => v.key.startsWith("X:")), s = __labo.scr(v), r = v.rays, a = (r[0].a + r[1].a) / 2; return { x: s.x + 46 * Math.cos(a), y: s.y + 46 * Math.sin(a) }; });
    await tap(X);
    const ang = await p.evaluate(() => ({ n: __labo.S.fig.A.length, arc: document.querySelectorAll("#sheet .arc").length, txt: [...document.querySelectorAll("#sheet .ms")].map(t => t.textContent) }));
    ok(ang.n === 1 && ang.arc === 1 && /^\d+°$/.test(ang.txt[0] || ""), `${T0}, défi 2 : un toucher dans l'angle le montre (${JSON.stringify(ang)})`);
    await shot("angle");
    await tap(X); P = await prog();
    ok(P.done && await p.evaluate(() => __labo.S.fig.A.length === 0), `${T0}, défi 2 fait : touché encore, il se cache`);
    /* tout près du sommet (2 mm, dans l'ouverture) : l'angle, pas la droite (retour du 9 décembre) */
    const Xn = await p.evaluate(() => { const v = __labo.verts().find(v => v.key.startsWith("X:")), s = __labo.scr(v), r = v.rays, a = (r[1].a + r[2].a) / 2, d = __labo.mm(2.2); return { x: s.x + d * Math.cos(a), y: s.y + d * Math.sin(a) }; });
    await tap(Xn); const an = await p.evaluate(() => ({ n: __labo.S.fig.A.length, sel: __labo.sel && __labo.sel.t }));
    ok(an.n === 1 && an.sel === "ang", `${T0}, défi 2 : un toucher à 2 mm du sommet, dans l'ouverture, montre l'angle (pas la droite) (${JSON.stringify(an)})`);
    await p.evaluate(() => { __labo.S.fig.A = []; }); await allAngles(); await labelsOK("défi 2, les 4 angles");
    await shot("4angles");
    await unzoom(0.4); await labelsOK("défi 2, les 4 angles, figure petite", true); await shot("4angles-petit");

    /* ---- défi 3 : accrocher P, le faire glisser ---- */
    await goto(2); await layoutOK("défi 3");
    let Pp = await S("P"), foot = await p.evaluate(() => { const L = __labo.ln("d"), P = __labo.pt("pP"), a = __labo.pt(L.a), b = __labo.pt(L.b), t = ((P.x - a.x) * (b.x - a.x) + (P.y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2); return __labo.scr({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); });
    if (fac === "A") {
      /* pas choisi : glisser P déplace la feuille, P ne bouge pas dans la figure */
      await drag(Pp, { x: Pp.x + 30, y: Pp.y + 25 }); const P2 = await S("P");
      ok(Math.hypot(P2.w.x - Pp.w.x, P2.w.y - Pp.w.y) < 1e-6 && Math.hypot(P2.x - Pp.x - 30, P2.y - Pp.y - 25) < 3, `${T0}, défi 3 : P pas choisi, le glisser déplace la feuille (P reste à sa place dans la figure)`);
      Pp = P2; foot = { x: foot.x + 30, y: foot.y + 25 };
      await tap(Pp); ok(await p.evaluate(() => __labo.sel && __labo.sel.t === "pt"), `${T0}, défi 3 : toucher P le choisit`);
      await bubOK("bulle de P", { l: Pp.x - 8, r: Pp.x + 8, t: Pp.y - 8, b: Pp.y + 8 });
    }
    if (fac === "D") {
      /* glissé tout de suite depuis P : la feuille ; P ne bouge pas dans la figure */
      await drag(Pp, { x: Pp.x + 30, y: Pp.y + 25 }, 14, 0); const P2 = await S("P");
      ok(Math.hypot(P2.w.x - Pp.w.x, P2.w.y - Pp.w.y) < 1e-6 && Math.hypot(P2.x - Pp.x - 30, P2.y - Pp.y - 25) < 3 && (await p.evaluate(() => !__labo.sel)), `${T0}, défi 3 : glisser P tout de suite déplace la feuille (P reste à sa place)`);
      Pp = P2; foot = { x: foot.x + 30, y: foot.y + 25 };
      /* appui un instant : P s'entoure */
      await T("touchStart", [Pp]); await p.waitForTimeout(330); const held = await p.evaluate(() => document.querySelectorAll("#sheet circle.held").length);
      await T("touchEnd", []); await p.waitForTimeout(120); const after = await p.evaluate(() => document.querySelectorAll("#sheet circle.held").length);
      ok(held === 1 && after === 0, `${T0}, défi 3 : un appui sur P l'entoure, lâché le rond s'en va (${held} → ${after})`);
      await p.evaluate(() => __labo.start(2)); await p.waitForTimeout(200); Pp = await S("P");
      foot = await p.evaluate(() => { const L = __labo.ln("d"), P = __labo.pt("pP"), a = __labo.pt(L.a), b = __labo.pt(L.b), t = ((P.x - a.x) * (b.x - a.x) + (P.y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2); return __labo.scr({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); });
      /* 120 ms (moins que l'appui) puis glissé : la feuille */
      await drag(Pp, { x: Pp.x + 20, y: Pp.y }, 10, 120); const P3 = await S("P");
      ok(Math.hypot(P3.w.x - Pp.w.x, P3.w.y - Pp.w.y) < 1e-6, `${T0}, défi 3 : un appui trop court puis glissé = la feuille`);
      await p.evaluate(() => __labo.start(2)); await p.waitForTimeout(200); Pp = await S("P");
      foot = await p.evaluate(() => { const L = __labo.ln("d"), P = __labo.pt("pP"), a = __labo.pt(L.a), b = __labo.pt(L.b), t = ((P.x - a.x) * (b.x - a.x) + (P.y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2); return __labo.scr({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); });
    }
    await drag(Pp, { x: foot.x + 2, y: foot.y - 6 });
    const on = await S("P"), lit = await p.evaluate(() => __labo.S.fig.P.find(q => q.n === "P").on);
    ok(lit && lit.l === "d", `${T0}, défi 3 : P lâché près de (d) s'accroche (${JSON.stringify(lit)})`);
    const msg = await p.evaluate(() => !document.querySelector("#msg").hidden && document.querySelector("#msg").textContent);
    ok(/accroché/.test(msg || ""), `${T0}, défi 3 : un mot le dit, à côté (« ${msg} »)`);
    const mid = await lineMid("d");
    await drag(on, { x: on.x + mid.ux * 80, y: on.y + mid.uy * 80 });
    const on2 = await S("P"); P = await prog();
    ok(P.done && on2.on && Math.abs((on2.x - on.x) * mid.uy - (on2.y - on.y) * mid.ux) < 1, `${T0}, défi 3 fait : P glisse sur (d) sans la quitter`);

    /* ---- défi 4 : décrocher (A : la bulle ; B : tirer) ---- */
    await goto(3); await layoutOK("défi 4");
    Pp = await S("P");
    if (fac === "A") { await tap(Pp); await bubOK("bulle de P accroché", { l: Pp.x - 8, r: Pp.x + 8, t: Pp.y - 8, b: Pp.y + 8 }); await bub("Décrocher"); }
    else { const m4 = await lineMid("d"); await drag(Pp, { x: Pp.x - m4.uy * 140, y: Pp.y + m4.ux * 140 }, 20); }
    P = await prog();
    ok(P.done && !(await S("P")).on && P.notes.decrocher === (fac === "A" ? "bulle" : "tirer"), `${T0}, défi 4 fait : P décroché (${P.notes.decrocher})`);

    /* ---- défi 5 : déplacer (d) sans la tourner, puis la tourner ---- */
    await goto(4); await layoutOK("défi 5");
    let m5 = await lineMid("d"); const d0 = m5.dir;
    if (fac === "A") { await drag({ x: m5.x, y: m5.y }, { x: m5.x, y: m5.y - 40 }); const m5b = await lineMid("d");
      ok(Math.abs(m5b.dir - d0) < 0.01 && Math.abs(m5b.y - m5.y + 40) < 3 && !(await prog()).steps[0], `${T0}, défi 5 : (d) pas choisie, la glisser déplace la feuille (elle ne bouge pas dans la figure)`);
      m5 = m5b; await tap(m5); }
    await drag({ x: m5.x, y: m5.y }, { x: m5.x - 20, y: m5.y + 45 });
    const m5c = await lineMid("d");
    ok(Math.abs(m5c.dir - d0) < 0.01 && (await prog()).steps[0], `${T0}, défi 5 : glissée par le milieu, (d) se déplace sans tourner (${d0.toFixed(2)}° → ${m5c.dir.toFixed(2)}°)`);
    if (fac === "A") {
      const a0 = { x: m5c.x - m5c.ux * 50, y: m5c.y - m5c.uy * 50 }, b0 = { x: m5c.x + m5c.ux * 50, y: m5c.y + m5c.uy * 50 };
      await two(a0, b0, rot(a0, m5c, 25), rot(b0, m5c, 25));
    } else {
      await tap(m5c); const h = await p.evaluate(() => __labo.UI.rot);
      ok(!!h, `${T0}, défi 5 : la droite touchée a son rond ↻`);
      const c = await p.evaluate(() => { const L = __labo.ln("d"), a = __labo.scr(__labo.pt(L.a)), b = __labo.scr(__labo.pt(L.b)); return null; });
      void c; await drag(h, rot(h, m5c, 30), 18);
      await shot("tourner");
    }
    P = await prog(); const m5d = await lineMid("d");
    ok(P.done && Math.abs(m5d.dir - d0) > 8, `${T0}, défi 5 fait : (d) tournée (${P.notes.tourner}, ${d0.toFixed(0)}° → ${m5d.dir.toFixed(0)}°)`);

    /* ---- défi 6 : (d) passe par M ---- */
    await goto(5); await layoutOK("défi 6");
    const M = await S("M"), m6 = await lineMid("d"), off = (M.x - m6.x) * -m6.uy + (M.y - m6.y) * m6.ux;   // écart signé de M à (d), perpendiculaire
    const g6 = { x: m6.x - m6.ux * 60, y: m6.y - m6.uy * 60 };
    if (fac === "A") await tap(g6);
    await drag(g6, { x: g6.x - m6.uy * (off - 6), y: g6.y + m6.ux * (off - 6) }, 18);
    P = await prog(); const Mon = await S("M");
    const mc = await p.evaluate(() => { const a = document.querySelector("#msg"), b = document.querySelector("#card"); if (a.hidden) return 0; const r = a.getBoundingClientRect(), c = b.getBoundingClientRect(); return Math.max(0, Math.min(r.right, c.right) - Math.max(r.left, c.left)) * Math.max(0, Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top)); });
    ok(mc === 0, `${T0}, défi 6 : le petit mot ne se pose pas sur la carte « C'est fait » (${mc})`);
    ok(P.done && Mon.on && Mon.on.l === "d" && Math.hypot(Mon.w.x - M.w.x, Mon.w.y - M.w.y) < 1e-6, `${T0}, défi 6 fait : (d) lâchée à 6 px de M passe par lui, M n'a pas bougé (${P.notes.comment})`);
    await shot("passe");

    /* ---- défi 7 : la figure entière (un côté = tout le triangle) ---- */
    await goto(6);
    /* d'abord : un angle dans un coin du triangle (à 3,5 mm du sommet A) se touche, puis les textes avec les 3 angles */
    const cornA = await p.evaluate(() => { const v = __labo.verts().find(v => v.key === "P:pA"), s = __labo.scr(v), r = v.rays; let best = null;
      for (let i = 0; i < r.length; i++) { const r2 = r[(i + 1) % r.length], sw = ((r2.a - r[i].a) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (sw < Math.PI) best = r[i].a + sw / 2; }
      const d = __labo.mm(3.5); return { x: s.x + d * Math.cos(best), y: s.y + d * Math.sin(best) }; });
    await tap(cornA); const ca = await p.evaluate(() => ({ n: __labo.S.fig.A.length, sel: __labo.sel && __labo.sel.t }));
    ok(ca.n === 1 && ca.sel === "ang", `${T0}, défi 7 : un toucher dans le coin A (3,5 mm du sommet) montre l'angle, pas le point (${JSON.stringify(ca)})`);
    await p.evaluate(() => { __labo.S.fig.A = []; }); await allAngles(["P:pA", "P:pB", "P:pC"]); await labelsOK("défi 7, les 3 angles du triangle"); await shot("triangle");
    await unzoom(0.45); await labelsOK("défi 7, figure petite", true);
    await goto(6); await layoutOK("défi 7");
    const len0 = await p.evaluate(() => ["l1", "l2", "l3"].map(id => { const L = __labo.ln(id), a = __labo.pt(L.a), b = __labo.pt(L.b); return Math.hypot(b.x - a.x, b.y - a.y); }));
    const lens = () => p.evaluate(() => ["l1", "l2", "l3"].map(id => { const L = __labo.ln(id), a = __labo.pt(L.a), b = __labo.pt(L.b); return Math.hypot(b.x - a.x, b.y - a.y); }));
    const same = (l, m) => l.every((v, i) => Math.abs(v - m[i]) < 1e-6);
    let mAB = await lineMid("l1");
    if (fac === "A") {
      await tap(mAB); const sg = await p.evaluate(() => __labo.sel);
      ok(sg && sg.t === "grp" && !!(await p.evaluate(() => __labo.UI.grot)), `${T0}, défi 7 : toucher un côté choisit tout le triangle, avec son ↻ (${JSON.stringify(sg)})`);
      const bt = await bubOK("bulle du triangle", { l: mAB.x - 8, r: mAB.x + 8, t: mAB.y - 8, b: mAB.y + 8 });
      ok(/Triangle ABC/.test(bt.txt || "") && /Ce côté seul/.test(bt.txt || ""), `${T0}, défi 7 : la bulle dit « Triangle ABC » et propose « Ce côté seul » (${bt.txt})`);
      await shot("figure");
      /* « Ce côté seul » : glisser [AB] déforme (puis Annuler) */
      await bub("Ce côté seul"); await drag(mAB, { x: mAB.x, y: mAB.y + 30 });
      ok(!same(await lens(), len0) && await p.evaluate(() => __labo.sel.t === "ln"), `${T0}, défi 7 : « Ce côté seul », glisser [AB] le déplace seul (le triangle change)`);
      await btn("undo"); mAB = await lineMid("l1"); await tap(mAB);
    }
    /* glisser le côté = tout le triangle (A : choisi ; B : tout de suite ; C : le doigt exactement dessus) */
    await drag(mAB, { x: mAB.x + 50, y: mAB.y - 30 });
    P = await prog();
    ok(P.steps[0] && same(await lens(), len0) && P.notes.deplacer === "trait glissé", `${T0}, défi 7 : glisser un côté déplace tout le triangle sans le déformer (${P.notes.deplacer})`);
    const Ew0 = await S("E");
    if (fac === "C") {
      const m1 = await lineMid("l1"), a0 = { x: m1.x - m1.ux * 40, y: m1.y - m1.uy * 40 }, b0 = { x: m1.x + m1.ux * 40, y: m1.y + m1.uy * 40 };
      await two(a0, b0, rot(a0, m1, 30), rot(b0, m1, 30));
    } else {
      const g = await p.evaluate(() => __labo.UI.grot), cc = await p.evaluate(() => { const b = ["pA", "pB", "pC"].map(id => __labo.scr(__labo.pt(id))); const xs = b.map(q => q.x), ys = b.map(q => q.y); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }; });
      ok(!!g, `${T0}, défi 7 : le triangle glissé reste choisi, avec son ↻`);
      await drag(g, rot(g, cc, 35), 18);
    }
    P = await prog(); const Ew = await S("E");
    ok(P.done && same(await lens(), len0) && Math.abs(Ew.w.x - 300) < 1e-6, `${T0}, défi 7 fait : triangle déplacé puis tourné, sans se déformer, (d) à part n'a pas bougé (${P.notes.tourner})`);
    void Ew0;
    if (fac === "B") {   /* un sommet glissé déforme (c'est voulu), Annuler le remet */
      await p.evaluate(() => { __labo.S.fig.A = []; }); const Cp = await S("C"); await drag(Cp, { x: Cp.x + 30, y: Cp.y }); const l2 = await lens();
      ok(!same(l2, len0) && (await S("C")).w.x !== Cp.w.x, `${T0}, défi 7 : glisser un sommet déforme le triangle`);
      await btn("undo");
    }

    /* ---- défi 8 : la feuille, sans rien bouger, puis zoomer ---- */
    await goto(7); await layoutOK("défi 8");
    await allAngles(["P:pE", "P:pG", "P:pH", "P:pC", "P:pF", "P:pD"]); await labelsOK("défi 8, angles en E, F, G, H, D, C", true); await shot("dense");
    await unzoom(0.6); await labelsOK("défi 8, figure plus petite", true); await shot("dense-petit");
    await goto(7);
    const names = ["E", "F", "G", "H", "A"];
    const free = async () => p.evaluate(gr => { const L = __labo, A = { t: document.querySelector("#top").getBoundingClientRect().bottom + 20, b: document.querySelector("#bar").getBoundingClientRect().top - 20 }, c = document.querySelector("#card").getBoundingClientRect();
      const segs = L.S.fig.L.map(l => [L.scr(L.pt(l.a)), L.scr(L.pt(l.b))]), dS = (q, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(q.x - a.x - dx * t, q.y - a.y - dy * t); };
      for (let y = A.t; y < A.b; y += 9) for (let x = 30; x < innerWidth - 30; x += 9) { const q = { x, y }; if (q.x > c.left - 80 && q.x < c.right + 80 && q.y > c.top - 30 && q.y < c.bottom + 30) continue;   // 2 doigts écartés de 15 px autour : jamais sur la carte
        if (L.S.fig.P.every(p => { const s = L.scr(p); return Math.hypot(s.x - x, s.y - y) > gr + 14; }) && segs.every(([a, b]) => dS(q, a, b) > gr + 10) && segs.some(([a, b]) => dS(q, a, b) < 120)) return q; } return null; }, await p.evaluate(() => __labo.mm(__labo.S.set.grab)));
    for (let i = 0; i < 5; i++) {
      let a;
      if (fac === "A" || fac === "D") { a = await S(names[i]); const on = await p.evaluate(q => !!document.elementFromPoint(q.x, q.y).closest("#sheet"), a); ok(on, `${T0}, défi 8 : le point ${names[i]} est à toucher (rien dessus)`); }
      else if (fac === "C") { /* à 3,6 mm du point : la façon B le prendrait, la façon C laisse glisser la feuille */
        const q = await S(names[i]), d = await p.evaluate(() => __labo.mm(3.6)), cand = [0, 1, 2, 3, 4, 5, 6, 7].map(k => ({ x: q.x + d * Math.cos(k * Math.PI / 4 + 0.3), y: q.y + d * Math.sin(k * Math.PI / 4 + 0.3) }));
        a = await p.evaluate(([cand, d]) => { const segs = __labo.S.fig.L.map(l => [__labo.scr(__labo.pt(l.a)), __labo.scr(__labo.pt(l.b))]), dS = (q, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(q.x - a.x - dx * t, q.y - a.y - dy * t); };
          const c = document.querySelector("#card").getBoundingClientRect();
          return cand.find(q => segs.every(([a, b]) => dS(q, a, b) > __labo.mm(1.2)) && __labo.S.fig.P.every(p => { const s = __labo.scr(p); return Math.hypot(s.x - q.x, s.y - q.y) > __labo.mm(2.7); }) && !(q.x > c.left && q.x < c.right && q.y > c.top && q.y < c.bottom)) || null; }, [cand, d]);
        ok(!!a, `${T0}, défi 8 : une place à 3,6 mm de ${names[i]}`); if (!a) a = await free(); }
      else a = await free();
      await drag({ x: a.x, y: a.y }, { x: a.x + (i % 2 ? -18 : 18), y: a.y + (i % 2 ? -14 : 14) }, 14, 0);
    }
    P = await prog();
    ok(P.pans === 5 && P.err === 0 && P.steps[0], `${T0}, défi 8 : 5 glissés ${fac === "A" || fac === "D" ? "partis des points E, F, G, H, A" : fac === "C" ? "partis à 3,6 mm des points" : "dans les espaces vides"} = la feuille, rien n'a bougé (feuille ${P.pans}, bougés ${P.err})`);
    if (fac === "A") { /* 2 doigts dont l'un sur un trait pas choisi : le zoom, rien ne bouge (retour du 9 décembre) */
      const m = await lineMid("l1"), s0 = await p.evaluate(() => __labo.S.view.s), f0 = await p.evaluate(() => JSON.stringify(__labo.S.fig.P));
      await two({ x: m.x, y: m.y }, { x: m.x + 30, y: m.y + 30 }, { x: m.x - 10, y: m.y - 10 }, { x: m.x + 45, y: m.y + 45 });
      const r8 = await p.evaluate(() => ({ s: __labo.S.view.s, f: JSON.stringify(__labo.S.fig.P), err: __labo.S.prog.err }));
      ok(r8.f === f0 && r8.err === 0 && r8.s > s0 * 1.1, `${T0}, défi 8 : 2 doigts partis d'un trait pas choisi = le zoom, rien ne bouge (×${(r8.s / s0).toFixed(2)}, bougés ${r8.err})`);
    }
    if (fac !== "A") {
      const Gp = await S("G"); await drag(Gp, { x: Gp.x + 20, y: Gp.y + 10 });
      P = await prog(); const m8 = await p.evaluate(() => !document.querySelector("#msg").hidden && document.querySelector("#msg").textContent);
      ok(P.err === 1 && P.errd && P.errd["point glissé"] === 1 && /G a bougé/.test(m8 || "") && /Annuler/.test(m8) && !HARSH.test(m8), `${T0}, défi 8 : glisser un point (exactement dessus) le bouge : compté (point glissé), mot neutre à côté (« ${m8} »)`);
      await shot("bouge");
      await btn("undo"); const G2 = await S("G");
      ok(Math.hypot(G2.w.x - Gp.w.x, G2.w.y - Gp.w.y) < 1e-6, `${T0}, défi 8 : « Annuler » remet G`);
    }
    const z = await free(), s0 = await p.evaluate(() => __labo.S.view.s);
    await two({ x: z.x - 15, y: z.y }, { x: z.x + 15, y: z.y }, { x: z.x - 70, y: z.y }, { x: z.x + 70, y: z.y });
    P = await prog(); const s1 = await p.evaluate(() => __labo.S.view.s);
    ok(P.done && s1 > s0 * 1.5, `${T0}, défi 8 fait : 2 doigts qui s'écartent zooment (×${(s1 / s0).toFixed(1)})`);
    await p.locator("#card button.go").tap(); await p.waitForTimeout(150);
    const txt = await p.evaluate(() => document.querySelector("#panel textarea")?.value || "");
    const lines = txt.split("\n"), sec = lines.slice(lines.indexOf(`Façon ${fac}`) + 1, lines.indexOf(`Façon ${fac}`) + 9);
    ok(!(await p.locator("#panel").isHidden()) && sec.length === 8 && sec.every(l => / : fait, \d+ touchers, \d+ s, \d+ annulation/.test(l)), `${T0} : « Voir les résultats » = 8 défis faits dans le texte à copier`);
    ok(!/@|\b(élève|prénom)\b/i.test(txt), `${T0} : le texte des résultats n'a rien de personnel`);
    if (fac !== "A") ok(/bougés sans le vouloir : 1 \(1 point glissé\)/.test(txt), `${T0} : le texte dit ce qui a bougé (point glissé)`);
    await shot("resultats");
    await p.locator('#panel [data-a="close"]').tap();

    /* ---- rechargement : la façon, le défi et la figure reviennent ---- */
    await goto(2); Pp = await S("P"); if (fac === "A") await tap(Pp);
    const ft = await p.evaluate(() => { const L = __labo.ln("d"), P = __labo.pt("pP"), a = __labo.pt(L.a), b = __labo.pt(L.b), t = ((P.x - a.x) * (b.x - a.x) + (P.y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2); return __labo.scr({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); });
    await drag(Pp, { x: ft.x, y: ft.y - 4 }); await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(300);
    const rl = await p.evaluate(() => ({ f: __labo.S.facon, d: __labo.S.defi, on: __labo.pt("pP").on, step: __labo.S.prog.steps[0], ck: document.querySelector(`#fac [aria-checked=true]`).dataset.f }));
    ok(rl.f === fac && rl.ck === fac && rl.d === 2 && rl.on && rl.step, `${T0} : rechargé, la façon, le défi et P accroché reviennent (${JSON.stringify(rl)})`);
    await ctx.close();
  }

  /* ---- 1920 à la souris (tableau au mur, sans 2 doigts) : ↻ de la droite, molette ---- */
  {
    const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }), p = await ctx.newPage(), T0 = "1920 px, souris";
    p.on("pageerror", e => errs.push(T0 + " " + e.message));
    await p.goto(F); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
    await p.evaluate(() => __labo.start(4)); await p.waitForTimeout(200);
    const m = await p.evaluate(() => { const L = __labo.ln("d"), a = __labo.scr(__labo.pt(L.a)), b = __labo.scr(__labo.pt(L.b)); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }; });
    await p.mouse.click(m.x, m.y); await p.waitForTimeout(100);
    await p.mouse.move(m.x, m.y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(m.x + 4 * i, m.y + 5 * i); await p.mouse.up(); await p.waitForTimeout(100);
    const h = await p.evaluate(() => __labo.UI.rot); const c = await p.evaluate(() => { const L = __labo.ln("d"), a = __labo.scr(__labo.pt(L.a)), b = __labo.scr(__labo.pt(L.b)); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; });
    await p.mouse.move(h.x, h.y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { const r = i * 3 * Math.PI / 180, x = h.x - c.x, y = h.y - c.y; await p.mouse.move(c.x + x * Math.cos(r) - y * Math.sin(r), c.y + x * Math.sin(r) + y * Math.cos(r)); } await p.mouse.up(); await p.waitForTimeout(150);
    const P = await p.evaluate(() => __labo.S.prog);
    ok(P.done && P.notes.tourner === "rond ↻", `${T0}, défi 5 : à la souris, glisser puis ↻ (${JSON.stringify(P.notes)})`);
    /* changer de façon au défi 8 : on part du 1er défi pas fait dans la nouvelle façon (retour du 9 décembre) */
    await p.evaluate(() => __labo.start(7)); await p.waitForTimeout(200); await p.click('#fac [data-f="C"]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => __labo.S.facon === "C" && __labo.S.defi === 0), `${T0} : passer à la façon C depuis le défi 8 ouvre le défi 1 (${await p.evaluate(() => __labo.S.defi + 1)})`);
    await p.evaluate(() => { for (let i = 0; i < 5; i++) __labo.S.res.A[i] = { touch: 1, undo: 0, ms: 1000, err: 0, notes: {} }; });
    await p.click('#fac [data-f="A"]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => __labo.S.defi === 5), `${T0} : revenir en A ouvre le 1er défi pas fait en A (le 6e : ${await p.evaluate(() => __labo.S.defi + 1)})`);
    await p.evaluate(() => __labo.start(7)); await p.waitForTimeout(200);
    await p.mouse.move(400, 500); await p.mouse.wheel(0, -300); await p.waitForTimeout(150);
    ok((await p.evaluate(() => __labo.S.prog.steps[1])), `${T0}, défi 8 : la molette zoome`);
    await ctx.close();
  }
  ok(!errs.length, "aucune erreur dans la page" + (errs.length ? " : " + errs.slice(0, 5).join(" | ") : ""));
  await b.close();
  console.log(R.filter(x => x.startsWith("ÉCHEC")).length ? "\n" + R.filter(x => x.startsWith("ÉCHEC")).length + " ÉCHEC(S)" : "\nTout est OK (" + R.length + ")");
})();
