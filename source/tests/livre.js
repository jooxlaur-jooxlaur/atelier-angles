/* P2 : le nouveau Tableau dans l'appli (page « livre »).
   Le site est servi comme sur GitHub Pages (racine du dépôt, après publier.sh et proto/build.mjs).
   Vérifie : chargé seulement à la demande ; tout l'écran sous la barre ; un seul « retour » pour sortir ;
   la figure reste quand on revient (pas rechargé) ; rechargement ; on peut poser un point au doigt ;
   repli quand le Tableau n'est pas joignable (fichier téléchargé) ; rien ne déborde. */
const { chromium, devices } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webmanifest": "application/manifest+json", ".png": "image/png", ".pdf": "application/pdf", ".css": "text/css", ".woff2": "font/woff2" };
let block = false;
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html";
  if (block && u.includes("proto/tableau.html")) { r.writeHead(404); return r.end("absent"); }
  const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
});
let fails = 0; const ok = (c, m) => { console.log((c ? "  ok  " : "  ÉCHEC ") + m); if (!c) fails++; };
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = `http://localhost:${srv.address().port}/`;
  const br = await chromium.launch();
  for (const [w, h] of [[414, 896], [320, 568], [896, 414]]) {
    console.log(`— ${w} × ${h}`);
    const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 800, serviceWorkers: "block" });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(base + "index.html#accueil"); await p.waitForTimeout(300);
    ok(await p.locator("iframe").count() === 0, "accueil : le Tableau n'est pas chargé (l'appli s'ouvre aussi vite qu'avant)");
    const link = p.locator('.nv-door[href="#livre"]'); ok(await link.count() === 1 && /exercice du livre/.test(await link.textContent()), "porte 1 « Un exercice du livre » → le nouveau Tableau");
    await p.evaluate(() => { const d = document.querySelector(".nv-adult"); if (d) d.open = true; });
    ok(await p.locator('.nv-adult a[href="#tableau"]').count() === 1, "l'ancien Tableau reste sous « Pour l'adulte »");
    await link.click();
    await p.waitForFunction(() => window.LV_ok === true || (document.querySelector("iframe") && (() => { try { return !!document.querySelector("iframe").contentWindow.__api; } catch (e) { return false; } })()), null, { timeout: 15000 });
    await p.waitForTimeout(400);
    const g = await p.evaluate(() => { const b = document.querySelector(".lv-box"), bar = document.querySelector("#tabs"), rb = b.getBoundingClientRect(), rt = bar.getBoundingClientRect();
      return { top: rb.top, barB: rt.bottom, bottom: rb.bottom, H: innerHeight, W: innerWidth, w: rb.width, vis: getComputedStyle(b).visibility, sy: document.documentElement.scrollHeight - innerHeight, back: (document.querySelector("#tabs .nv-back")||{}).textContent || "" }; });
    ok(Math.abs(g.top - g.barB) < 1.5, `le Tableau commence juste sous la barre (${g.top.toFixed(0)} / ${g.barB.toFixed(0)})`);
    ok(Math.abs(g.bottom - g.H) < 1.5 && Math.abs(g.w - g.W) < 1, "il prend tout le reste de l'écran");
    ok(g.vis === "visible", "il se voit");
    ok(g.sy <= 1, `la page ne défile pas derrière (reste ${g.sy})`);
    ok(/Accueil/.test(g.back), `la barre dit « ‹ Accueil » (${g.back.trim()})`);
    const fr = p.frameLocator("iframe");
    /* dans le Tableau : rien sous la barre de l'appli, les boutons sont là */
    const r = await fr.locator("#undo").boundingBox(); ok(r && r.y >= g.barB - 1, "↶ du Tableau sous la barre de l'appli, pas dessous");
    const icon = await fr.locator("#home svg").innerHTML(); ok(!/M3 11 12 4l9 7/.test(icon), "« toute la figure » n'a plus l'icône de la maison (la maison = l'accueil)");
    /* nouvel exercice vide, poser un point au doigt */
    await fr.locator("#menu").click(); await fr.locator('[data-fig="vide"]').click(); await fr.locator('#bar [data-tool="point"]').click();
    await p.waitForTimeout(200);
    const fb = await p.locator("iframe").boundingBox();
    await p.touchscreen.tap(fb.x + fb.width / 2, fb.y + fb.height * 0.45); await p.waitForTimeout(300);
    const n1 = await p.evaluate(() => Object.keys(document.querySelector("iframe").contentWindow.__api.F.P).length);
    ok(n1 >= 1, `un point posé au doigt (${n1})`);
    await p.evaluate(() => { document.querySelector("iframe").contentWindow.__marque = 1; });
    /* un seul retour pour sortir */
    await p.goBack(); await p.waitForTimeout(300);
    ok(await p.evaluate(() => location.hash) === "#accueil", "un seul « retour » ramène à l'accueil (l'iframe n'ajoute rien à l'historique)");
    const off = await p.evaluate(() => ({ vis: getComputedStyle(document.querySelector(".lv-box")).visibility, cls: document.documentElement.className }));
    ok(off.vis === "hidden" && !/on-livre/.test(off.cls), "sur l'accueil, le Tableau est caché et la page défile");
    const doorsOk = await p.locator(".nv-door").first().isVisible(); ok(doorsOk, "les portes de l'accueil se voient et se touchent");
    await p.goForward(); await p.waitForTimeout(300);
    const same = await p.evaluate(() => { const w = document.querySelector("iframe").contentWindow; return { m: w.__marque, n: Object.keys(w.__api.F.P).length, nf: document.querySelectorAll("iframe").length }; });
    ok(same.m === 1 && same.n === n1 && same.nf === 1, "en revenant : le même Tableau, la même figure (pas rechargé)");
    /* rechargement */
    await p.reload(); await p.waitForFunction(() => { const f = document.querySelector("iframe"); try { return f && !!f.contentWindow.__api; } catch (e) { return false; } }, null, { timeout: 15000 });
    const n2 = await p.evaluate(() => Object.keys(document.querySelector("iframe").contentWindow.__api.F.P).length);
    ok(n2 === n1, `rechargé : la figure revient (${n2} point)`);
    ok(errs.length === 0, "aucune erreur JS " + errs.join(" | "));
    await ctx.close();
  }
  /* repli : Tableau absent (fichier téléchargé, autre hébergeur) */
  block = true;
  { const ctx = await br.newContext({ viewport: { width: 414, height: 896 }, serviceWorkers: "block" }); const p = await ctx.newPage();
    await p.goto(base + "index.html#livre"); await p.waitForSelector("#lv-msg a[href='#tableau']", { timeout: 20000 });
    const t = await p.locator("#lv-msg").textContent(); ok(/ne s'ouvre pas/.test(t), "Tableau absent : on le dit, sans « erreur »");
    ok(await p.evaluate(() => getComputedStyle(document.querySelector(".lv-box")).visibility) === "hidden", "le cadre vide est caché");
    await p.click("#lv-msg a"); await p.waitForTimeout(300);
    ok(await p.evaluate(() => location.hash) === "#tableau" && await p.locator("#m-tableau").isVisible(), "« Ouvrir l'ancien Tableau » marche");
    await ctx.close(); }
  await br.close(); srv.close();
  console.log(fails ? `${fails} ÉCHEC(S)` : "NOUVEAU TABLEAU DANS L'APPLI : TOUT EST OK"); process.exit(fails ? 1 : 0);
})();
