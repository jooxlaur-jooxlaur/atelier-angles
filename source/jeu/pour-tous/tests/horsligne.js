/* Le robot du HORS LIGNE (début 0.25, 22 décembre 2026) : « l'app devra pouvoir être installée hors ligne » (l'adulte, 21 décembre).
   Il sert le site publié (la racine du dépôt) comme GitHub Pages le fait, sous /atelier-angles/, puis coupe le réseau pour de vrai (le serveur ne répond plus).
   Ce qu'il vérifie :
   - la page du jeu dit comment s'installer : sa fiche (180.webmanifest : nom, adresse de départ, couleurs) et ses 3 icônes, qui sont de vraies images à la bonne taille ;
   - le gardien (sw-180.js) met le jeu en réserve ; le menu l'écrit (« prêt hors ligne »), sans rien recouvrir ;
   - réseau coupé : le jeu s'ouvre, avec ?vite, ?journal ou ?adulte ; le menu s'ouvre ; l'accès adulte s'ouvre par le menu (si MOT_ADULTE est donné) ;
   - l'appli des angles (à la racine) garde sa réserve à elle et s'ouvre toujours sans réseau : le jeu ne lui prend rien et ne lui efface rien ;
   - le gardien du jeu ne garde que le jeu : une autre page du dossier jeu/ ne vient pas de sa réserve ;
   - réseau lent (la page met 7 secondes) : le jeu s'ouvre quand même en moins de 6 secondes, depuis la réserve ;
   - une version nouvelle en ligne : elle arrive tout de suite, l'ancienne réserve est remplacée (une seule réserve « jeu180- »), et c'est la nouvelle qui s'ouvre sans réseau.
   SITE=<racine du site> NODE_PATH=… node pour-tous/tests/horsligne.js <dossier> [414|320|896couche|360|1280|568couche|393] [vite] */
const { chromium } = require("playwright"); const path = require("path"), fs = require("fs"), http = require("http"), commun = require("./commun");
const out = process.argv[2] || "captures-horsligne", size = process.argv[3] || "414", vite = process.argv.includes("vite"), VP = commun.TAILLES[size];
const site = path.resolve(process.env.SITE || path.resolve(__dirname, "..", "..", "..", "..")), PRE = "/atelier-angles/";
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".webmanifest": "application/manifest+json", ".json": "application/json", ".png": "image/png", ".pdf": "application/pdf", ".css": "text/css" };
(async () => {
  const pbs = [], errs = [];
  let down = false, maj = false, lent = 0, V0 = "";
  const srv = http.createServer((req, res) => {
    if (down) return req.socket.destroy();
    let rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (!rel.startsWith(PRE)) { res.writeHead(404); return res.end("absent"); }
    rel = rel.slice(PRE.length); if (rel === "" || rel.endsWith("/")) rel += "index.html";
    const f = path.join(site, rel); if (!f.startsWith(site) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("absent"); }
    let body = fs.readFileSync(f);
    if (maj && /angles-180-debut\.html$/.test(rel)) body = Buffer.from(body.toString("utf8").replace('const VERSION = "' + V0 + '"', 'const VERSION = "' + V0 + ' bis"'));
    if (maj && /sw-180\.js$/.test(rel)) body = Buffer.from(body.toString("utf8").replace(/jeu180-[0-9a-f]+/, "jeu180-suivante"));
    const send = () => { if (res.destroyed) return; res.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" }); res.end(body); };
    if (lent && /angles-180-debut\.html$/.test(rel)) setTimeout(send, lent); else send();
  });
  await new Promise(ok => srv.listen(0, "127.0.0.1", ok));
  const base = "http://127.0.0.1:" + srv.address().port + PRE, jeu = base + "jeu/angles-180-debut.html";
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const cx = await b.newContext({ viewport: { width: VP[0], height: VP[1] } }), p = await cx.newPage();
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !down && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text()); });
  const T = commun({ p, out, VP, pbs, vite }), { look, tap, has } = T;
  const pause = ms => p.waitForTimeout(ms), menu = () => p.evaluate(() => api.menu());
  const pret = async (nm, ms = 12000) => { try { await p.waitForFunction(() => typeof api !== "undefined" && api.hits && api.hits().some(h => h.id === "menu"), null, { timeout: ms }); return true; } catch (e) { pbs.push(nm + " : le jeu ne s'ouvre pas"); return false; } };
  const cles = () => p.evaluate(() => caches.keys());
  const couper = async v => { down = v; await cx.setOffline(v); };
  const ouvre = async (url, nm, ms) => { try { await p.goto(url, { timeout: ms || 15000, waitUntil: "load" }); } catch (e) { pbs.push(nm + " : la page ne s'ouvre pas (" + String(e.message).split("\n")[0].slice(0, 90) + ")"); return false; } return true; };
  const dit = async re => p.evaluate(r => api.txt().some(t => new RegExp(r).test(t.s)), re.source);
  try {
    /* ---------- 1. l'appli des angles d'abord (comme chez quelqu'un qui l'a déjà) : sa réserve à elle ---------- */
    await ouvre(base, "appli des angles"); const titre0 = await p.title();
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise(ok => { const t = () => (navigator.serviceWorker.controller ? ok() : setTimeout(t, 50)); t(); }))).catch(() => {});
    let k = await cles(); const racine = k.filter(x => /^angles-/.test(x));
    if (racine.length !== 1) pbs.push("appli des angles : sa réserve « angles-… » devrait être là, seule (" + k + ")");
    /* ---------- 2. le jeu, avec le réseau : la fiche d'installation, les icônes, la réserve, le mot dans le menu ---------- */
    if (await ouvre(jeu + (vite ? "?vite" : ""), "le jeu") && await pret("le jeu, en ligne")) {
      V0 = await p.evaluate(() => VERSION);
      const fiche = await p.evaluate(async () => {
        const l = document.querySelector('link[rel="manifest"]'), a = document.querySelector('link[rel="apple-touch-icon"]'); if (!l || !a) return { err: "la page n'a pas sa fiche d'installation ou son icône (balises link)" };
        const r = await fetch(l.href); if (!r.ok) return { err: "180.webmanifest ne vient pas (" + r.status + ")" };
        const m = await r.json(), o = { m, type: r.headers.get("content-type"), ic: [] };
        for (const i of m.icons.concat([{ src: a.getAttribute("href"), sizes: "180x180" }])) { const u = new URL(i.src, l.href).href, q = await fetch(u); if (!q.ok) { o.ic.push(i.src + " ne vient pas"); continue; } const im = await createImageBitmap(await q.blob()); if (im.width + "x" + im.height !== i.sizes) o.ic.push(i.src + " fait " + im.width + "x" + im.height + ", la fiche dit " + i.sizes); }
        o.start = new URL(m.start_url, l.href).href; o.scope = new URL(m.scope, l.href).href; return o;
      });
      if (fiche.err) pbs.push("installer : " + fiche.err);
      else {
        if (!/^180/.test(fiche.m.name) || !fiche.m.short_name || fiche.m.display !== "standalone") pbs.push("installer : la fiche doit dire le nom, un nom court et « standalone » (" + JSON.stringify(fiche.m).slice(0, 160) + ")");
        if (fiche.start !== jeu || fiche.scope !== jeu) pbs.push("installer : l'appli installée doit s'ouvrir sur le jeu et ne tenir que lui (" + fiche.start + " ; " + fiche.scope + ")");
        if (!fiche.m.icons.some(i => i.sizes === "192x192") || !fiche.m.icons.some(i => i.sizes === "512x512") || !fiche.m.icons.some(i => /maskable/.test(i.purpose || ""))) pbs.push("installer : il faut une icône de 192, une de 512, et une qui accepte d'être découpée en rond");
        fiche.ic.forEach(x => pbs.push("installer : " + x));
        if (fiche.m.background_color !== "#0b0d1a" || fiche.m.theme_color !== "#0b0d1a") pbs.push("installer : les couleurs de la fiche ne sont pas celles du jeu");
      }
      try { await p.waitForFunction(() => api.hl() === 1, null, { timeout: 20000 }); } catch (e) { pbs.push("le gardien n'a pas mis le jeu en réserve en 20 secondes"); }
      const g = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration("./angles-180-debut.html"), c = navigator.serviceWorker.controller; return { scope: r && r.scope, ctl: c && c.scriptURL }; });
      if (g.scope !== jeu) pbs.push("le gardien du jeu doit tenir le jeu seul, pas le dossier (" + g.scope + ")");
      for (let i = 0; i < 40 && !/sw-180\.js$/.test((await p.evaluate(() => (navigator.serviceWorker.controller || {}).scriptURL || ""))); i++) await pause(100);
      if (!/sw-180\.js$/.test(await p.evaluate(() => (navigator.serviceWorker.controller || {}).scriptURL || ""))) pbs.push("la page du jeu n'est pas tenue par son gardien (" + g.ctl + ")");
      k = await cles(); if (k.filter(x => /^jeu180-/.test(x)).length !== 1) pbs.push("une seule réserve « jeu180-… » attendue (" + k + ")"); if (!k.includes(racine[0])) pbs.push("le jeu a effacé la réserve de l'appli des angles (" + k + ")");
      const dedans = await p.evaluate(async () => { const c = await caches.open((await caches.keys()).find(x => /^jeu180-/.test(x))); return (await c.keys()).map(r => new URL(r.url).pathname.split("/").pop()).sort(); });
      if (dedans.join() !== ["180.webmanifest", "angles-180-debut.html", "icone-180-192.png", "icone-180-512.png", "icone-180-apple.png"].join()) pbs.push("la réserve du jeu doit tenir ses 5 fichiers, rien d'autre (" + dedans + ")");
      await tap("menu"); await pause(120); let m = await menu();
      if (!m) pbs.push("en ligne : le menu ne s'ouvre pas"); else { if (!(await dit(/^prêt hors ligne$/))) pbs.push("en ligne, réserve faite : le menu doit écrire « prêt hors ligne »"); if (!(await dit(new RegExp("^essai " + V0.replace(".", "\\.") + "$")))) pbs.push("le menu n'écrit plus le numéro de la version"); await look("menu-pret-hors-ligne"); await tap("mn:go"); await pause(80); }
    }
    /* ---------- 3. réseau coupé : le jeu s'ouvre, se joue, le menu et l'accès adulte aussi ---------- */
    await couper(true);
    for (const q of ["", "?vite", "?journal", "?journal&vite"]) {
      if (await ouvre(jeu + q, "sans réseau " + (q || "(adresse nue)")) && await pret("sans réseau " + q)) { if ((await p.evaluate(() => VERSION)) !== V0) pbs.push("sans réseau " + q + " : ce n'est pas la bonne version"); if (/journal/.test(q) && !(await p.evaluate(() => JOURNAL0))) pbs.push("sans réseau : ?journal n'ouvre pas le journal"); }
    }
    await look("sans-reseau-accueil");
    if (await has("start")) { await tap("start"); await pause(vite ? 300 : 900); await look("sans-reseau-on-joue"); if (!(await has("menu"))) pbs.push("sans réseau : après COMMENCER, plus de bouton MENU"); } else pbs.push("sans réseau : pas de bouton pour commencer");
    await tap("menu"); await pause(120); let m = await menu();
    if (!m) pbs.push("sans réseau : le menu ne s'ouvre pas");
    else {
      if (!(await dit(/^prêt hors ligne$/))) pbs.push("sans réseau : le menu doit toujours écrire « prêt hors ligne »"); await look("sans-reseau-menu");
      await tap("mn:cartes"); await pause(120); await look("sans-reseau-antiseche"); await tap("mn:back"); await pause(80);
      await tap("mn:adulte"); await pause(200);
      if (!(await p.evaluate(() => !!document.querySelector("#dev input")))) pbs.push("sans réseau : le menu n'ouvre pas la fenêtre de l'accès adulte");
      else if (process.env.MOT_ADULTE) { await p.fill("#dev input", process.env.MOT_ADULTE); await p.keyboard.press("Enter"); await pause(200); if (!(await p.evaluate(() => !!SAVE.dev && /Accès adulte/.test((document.getElementById("dev") || {}).textContent || "")))) pbs.push("sans réseau : le mot n'ouvre pas l'accès adulte depuis le menu"); else if (!(await p.evaluate(() => /Installer le jeu/.test(document.getElementById("dev").textContent) && /il s'ouvre sans internet/.test(document.querySelector("#dev [data-hl]").textContent) && /Android/.test(document.getElementById("dev").textContent) && /iPhone/.test(document.getElementById("dev").textContent)))) pbs.push("sans réseau : le panneau de l'adulte doit dire que le jeu est gardé, et comment l'installer (Android, iPhone)"); await p.screenshot({ path: out + "/sans-reseau-adulte.png" }); }
    }
    if (await ouvre(jeu + "?adulte", "sans réseau ?adulte") && await pret("sans réseau ?adulte")) { try { await p.waitForFunction(() => !!document.getElementById("dev"), null, { timeout: 4000 }); } catch (e) { pbs.push("sans réseau : ?adulte n'ouvre pas l'accès adulte"); } }   /* (la fenêtre s'ouvre 0,4 s après la page) */
    await p.evaluate(() => { try { const s = JSON.parse(localStorage.getItem("angles-180-debut") || "{}"); delete s.dev; localStorage.setItem("angles-180-debut", JSON.stringify(s)); } catch (e) {} });
    /* l'appli des angles, sans réseau : toujours là */
    if (await ouvre(base, "sans réseau, l'appli des angles")) { if ((await p.title()) !== titre0) pbs.push("sans réseau : l'appli des angles ne s'ouvre plus comme avant (« " + (await p.title()) + " »)"); }
    k = await cles(); if (!k.includes(racine[0])) pbs.push("sans réseau : la réserve de l'appli des angles a disparu (" + k + ")");
    /* une autre page du dossier jeu/ : pas dans la réserve du jeu */
    let autre = true; try { const r = await p.goto(base + "jeu/angles-180.html", { timeout: 6000 }); autre = !!(r && r.ok()); } catch (e) { autre = false; }
    if (autre) pbs.push("sans réseau : une autre page du dossier jeu/ s'ouvre : le gardien du jeu garde trop");
    /* ---------- 4. réseau lent : la réserve répond avant ---------- */
    await couper(false); lent = 7000; const t0 = Date.now();
    if (await ouvre(jeu + (vite ? "?vite" : ""), "réseau lent", 12000) && await pret("réseau lent")) { const d = Date.now() - t0; if (d > 6000) pbs.push("réseau lent : le jeu a mis " + (d / 1000).toFixed(1) + " s à s'ouvrir (la réserve doit répondre après 4 s)"); }
    lent = 0; await pause(3500);
    /* ---------- 5. une version nouvelle en ligne : elle arrive tout de suite, et c'est elle qui reste sans réseau ---------- */
    maj = true;
    if (await ouvre(jeu + (vite ? "?vite" : ""), "version nouvelle") && await pret("version nouvelle")) {
      if ((await p.evaluate(() => VERSION)) !== V0 + " bis") pbs.push("en ligne, la version nouvelle n'arrive pas tout de suite (" + (await p.evaluate(() => VERSION)) + ")");
      let ok = false; for (let i = 0; i < 150 && !ok; i++) { k = await cles(); ok = k.includes("jeu180-suivante") && k.filter(x => /^jeu180-/.test(x)).length === 1; if (!ok) await pause(100); }
      if (!ok) pbs.push("version nouvelle : l'ancienne réserve du jeu n'est pas remplacée (" + k + ")"); if (!k.includes(racine[0])) pbs.push("version nouvelle : la réserve de l'appli des angles a disparu (" + k + ")");
      await couper(true);
      if (await ouvre(jeu, "version nouvelle, sans réseau") && await pret("version nouvelle, sans réseau")) { if ((await p.evaluate(() => VERSION)) !== V0 + " bis") pbs.push("sans réseau, après une mise à jour : c'est l'ancienne version qui s'ouvre"); }
    }
    errs.forEach(e => pbs.push("erreur de la page : " + e));
  } catch (e) { pbs.push("le robot s'est arrêté : " + String(e.message).slice(0, 400)); }
  await b.close(); srv.close();
  console.log(pbs.length ? "HORS LIGNE : À REVOIR\n- " + [...new Set(pbs)].join("\n- ") : "HORS LIGNE : TOUT VA BIEN (" + size + ")");
  process.exit(pbs.length ? 1 : 0);
})();
