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
    const big = w >= 1200;
    await check(big ? "right" : "bottom", "départ");
    /* toucher qui tremble : rien ne bouge */
    const g0 = await p.locator("#grip").boundingBox(); await T("touchStart", [[g0.x + 15, g0.y + 15]]); await T("touchMove", [[g0.x + 19, g0.y + 17]]); await T("touchEnd", []); await p.waitForTimeout(200);
    ok((await st()).side === (big ? "right" : "bottom"), "un toucher qui tremble sur la poignée ne déplace pas la barre");
    ok(/Garde le doigt/.test(await p.locator("#tip").innerText()), "et la consigne dit comment faire");
    /* toucher un outil ne déplace rien */
    const tb = await p.locator("#bar [data-t]").nth(1).boundingBox(); await T("touchStart", [[tb.x + 20, tb.y + 20]]); await T("touchMove", [[tb.x + 120, tb.y - 80]]); await T("touchEnd", []); await p.waitForTimeout(200);
    ok((await st()).side === (big ? "right" : "bottom"), "glisser depuis un outil ne déplace pas la barre (seule la poignée)");
    await drag([20, h / 2]); await check("left", "gauche");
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
