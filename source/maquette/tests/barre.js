/* La barre aimantée (démonstration, 9 décembre) : vrais gestes au doigt.
   Vérifie : tirée par la poignée, elle se colle au bord le plus proche (gauche, droite, bas) ; verticale sur un côté ;
   la figure se met dans la place qui reste (jamais sous la barre ni sous la consigne) ; place gardée au rechargement ;
   un toucher qui tremble ne la déplace pas ; toucher un outil ne la déplace pas ; clavier ; grand écran couché = à droite.
   Usage : NODE_PATH=$(npm root -g) node tests/barre.js [dossier-captures] */
const { chromium } = require("playwright");
const path = require("path");
const FILE = "file://" + path.join(__dirname, "..", "..", "..", "maquette", "barre.html");
const OUT = process.argv[2];
let fails = 0; const ok = (c, m) => { console.log((c ? "  ok  " : "  ÉCHEC ") + m); if (!c) fails++; };
const gapOf = (a, b) => Math.hypot(Math.max(0, a.left - b.right, b.left - a.right), Math.max(0, a.top - b.bottom, b.top - a.bottom));
const inter = (a, b) => !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
(async () => {
  const br = await chromium.launch();
  for (const [w, h] of [[414, 896], [320, 568], [896, 414], [1024, 768], [1920, 1080]]) {
    console.log(`— ${w} × ${h}`);
    const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 1200 });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(FILE); await p.waitForTimeout(300);
    const st = () => p.evaluate(() => { const b = document.querySelector("#bar").getBoundingClientRect(), f = document.querySelector("#fig svg").getBoundingClientRect(), t = document.querySelector("#tip").getBoundingClientRect(); return { side: window.__barre.side, b: { left: b.left, right: b.right, top: b.top, bottom: b.bottom, w: b.width, h: b.height }, f: { left: f.left, right: f.right, top: f.top, bottom: f.bottom, w: f.width, h: f.height }, t: { left: t.left, right: t.right, top: t.top, bottom: t.bottom }, W: innerWidth, H: innerHeight }; });
    const c = await ctx.newCDPSession(p);
    const T = (type, pts) => c.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map((q, i) => ({ x: q[0], y: q[1], id: i })) });
    const drag = async (to, n = 14) => { const g = await p.locator("#grip").boundingBox(); const a = [g.x + g.width / 2, g.y + g.height / 2]; await T("touchStart", [a]); for (let i = 1; i <= n; i++) { await T("touchMove", [[a[0] + (to[0] - a[0]) * i / n, a[1] + (to[1] - a[1]) * i / n]]); await p.waitForTimeout(12); } await T("touchEnd", []); await p.waitForTimeout(350); };
    const check = async (side, name) => {
      const s = await st();
      ok(s.side === side, `${name} : la barre est ${side} (${s.side})`);
      const vert = s.b.h > s.b.w; ok(side === "bottom" ? !vert : vert, `${name} : ${side === "bottom" ? "horizontale" : "verticale"}`);
      ok(s.b.left >= 0 && s.b.right <= s.W && s.b.top >= 0 && s.b.bottom <= s.H, `${name} : la barre est dans l'écran`);
      ok(!inter(s.f, s.b), `${name} : la figure n'est pas sous la barre`);
      ok(!inter(s.f, s.t), `${name} : la figure n'est pas sous la consigne`);
      ok(s.f.w > 80 && s.f.h > 60, `${name} : la figure garde de la place (${s.f.w.toFixed(0)} × ${s.f.h.toFixed(0)})`);
      if (side === "bottom") ok(Math.abs((s.b.left + s.b.right) / 2 - s.W / 2) < 2, `${name} : centrée en bas`);
      else ok(Math.abs((s.b.top + s.b.bottom) / 2 - s.H / 2) < 2, `${name} : centrée sur le côté`);
      if (OUT) await p.screenshot({ path: path.join(OUT, `barre-${name}-${w}.png`) });
    };
    /* la bulle : ce qu'elle dit, et collée à ce dont elle parle (retour du 9 décembre : la consigne était en haut, la barre en bas) */
    const bub = async (sel) => p.evaluate(s => { const b = document.querySelector("#bub"), a = document.querySelector(s), r = b.getBoundingClientRect(), q = a.getBoundingClientRect(), bar = document.querySelector("#bar").getBoundingClientRect();
      return { ...window.__barreSay(), shown: !b.hidden, r: { left: r.left, right: r.right, top: r.top, bottom: r.bottom }, a: { left: q.left, right: q.right, top: q.top, bottom: q.bottom }, bar: { left: bar.left, right: bar.right, top: bar.top, bottom: bar.bottom }, W: innerWidth, H: innerHeight }; }, sel);
    const near = (B, name, max = 30) => {
      ok(B.shown, `${name} : la bulle est là`);
      ok(gapOf(B.r, B.a) <= max, `${name} : collée à ce dont elle parle (${gapOf(B.r, B.a).toFixed(0)} px)`);
      ok(!inter(B.r, B.bar), `${name} : elle ne cache pas la barre`);
      ok(B.r.left >= 0 && B.r.right <= B.W && B.r.top >= 0 && B.r.bottom <= B.H, `${name} : dans l'écran`);
    };
    const big = w >= 1200;
    await check(big ? "right" : "bottom", "départ");
    { const B = await bub("#grip"); near(B, "départ"); ok(/barre d'outils/.test(B.text) && /languette/.test(B.text), `départ : la bulle nomme la barre d'outils et la languette (« ${B.text} »)`);
      ok(!/Tire la barre/.test(await p.locator("body").innerText()), "plus de « Tire la barre » loin de la barre");
      ok(await p.evaluate(() => matchMedia("(prefers-reduced-motion:reduce)").matches || document.querySelector("#ghost").classList.contains("go")), "un doigt montre le geste (sauf mouvement réduit)"); }
    /* toucher un outil : il ne s'allume pas pour rien, une bulle à côté dit pourquoi */
    { const tb = await p.locator('#bar [data-t="Trait"]').boundingBox(); await T("touchStart", [[tb.x + tb.width / 2, tb.y + tb.height / 2]]); await T("touchEnd", []); await p.waitForTimeout(250);
      const B = await bub('#bar [data-t="Trait"]'); near(B, "outil Trait touché", 64);
      ok(B.about === "Trait" && /Trait/.test(B.text) && /étape suivante/.test(B.text), `outil touché : la bulle dit qu'il marchera à l'étape suivante (« ${B.text} »)`);
      ok(await p.evaluate(() => ![...document.querySelectorAll("#bar [data-t]")].some(b => b.getAttribute("aria-pressed") === "true")), "l'outil ne s'allume pas (il ne fait rien ici)");
      ok(!/nul|faux|erreur/i.test(B.text), "pas de mot qui juge"); }
    /* toucher qui tremble : rien ne bouge */
    const g0 = await p.locator("#grip").boundingBox(); await T("touchStart", [[g0.x + 15, g0.y + 15]]); await T("touchMove", [[g0.x + 19, g0.y + 17]]); await T("touchEnd", []); await p.waitForTimeout(200);
    ok((await st()).side === (big ? "right" : "bottom"), "un toucher qui tremble sur la poignée ne déplace pas la barre");
    { const B = await bub("#grip"); ok(/Garde le doigt/.test(B.text), "et la bulle dit comment faire"); near(B, "toucher qui tremble"); }
    /* toucher un outil ne déplace rien */
    const tb = await p.locator("#bar [data-t]").nth(1).boundingBox(); await T("touchStart", [[tb.x + 20, tb.y + 20]]); await T("touchMove", [[tb.x + 120, tb.y - 80]]); await T("touchEnd", []); await p.waitForTimeout(200);
    ok((await st()).side === (big ? "right" : "bottom"), "glisser depuis un outil ne déplace pas la barre (seule la poignée)");
    await drag([20, h / 2]); await check("left", "gauche");
    { const B = await bub("#grip"); near(B, "après le glissé"); ok(/barre d'outils est à gauche/.test(B.text), `après le glissé, la bulle le dit à côté (« ${B.text} »)`);
      await p.waitForTimeout(3300); ok(!(await bub("#grip")).shown, "puis elle s'en va (le geste est compris)");
      ok(!(await p.evaluate(() => document.querySelector("#ghost").classList.contains("go"))), "le doigt qui montre s'arrête (le geste est fait)"); }
    /* pendant le glissé : les bords s'éclairent */
    { const g = await p.locator("#grip").boundingBox(); const a = [g.x + g.width / 2, g.y + g.height / 2]; await T("touchStart", [a]); for (let i = 1; i <= 8; i++) { await T("touchMove", [[a[0] + (w - 30 - a[0]) * i / 8, a[1]]]); await p.waitForTimeout(12); }
      const z = await p.evaluate(() => ({ on: [...document.querySelectorAll(".zone.on")].map(e => e.id), all: document.body.classList.contains("dragging") }));
      ok(z.all && z.on.length === 1 && z.on[0] === "z-right", `pendant le glissé : un seul bord s'éclaire, le plus proche (${z.on})`);
      if (OUT) await p.screenshot({ path: path.join(OUT, `barre-glisse-${w}.png`) });
      await T("touchEnd", []); await p.waitForTimeout(350); }
    await check("right", "droite");
    await p.reload(); await p.waitForTimeout(300); ok((await st()).side === "right", "rechargée : la barre reste à droite");
    await drag([w / 2, h - 20]); await check("bottom", "bas");
    await p.locator("#grip").focus(); await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(250); ok((await st()).side === "left", "clavier : flèche gauche = à gauche");
    await p.locator("#reset").click(); await p.waitForTimeout(250); ok((await st()).side === (big ? "right" : "bottom"), "« Remettre… » = place de départ");
    const small = await p.evaluate(() => [...document.querySelectorAll("#bar button,#reset")].filter(b => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length);
    ok(small === 0, "tout ce qui se touche fait 44 px au moins");
    ok(errs.length === 0, "aucune erreur JS " + errs.join(" | "));
    await ctx.close();
  }
  await br.close();
  console.log(fails ? `BARRE AIMANTÉE : ${fails} ÉCHEC(S)` : "BARRE AIMANTÉE : TOUT EST OK");
  process.exit(fails ? 1 : 0);
})();
