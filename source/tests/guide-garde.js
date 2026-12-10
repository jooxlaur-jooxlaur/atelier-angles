/* P2 bis (diagnostic.md 11.6) : le guide du livre gardé au rechargement (une tablette en veille recharge la page).
   Chemins : recharger en plein guide → « Reprendre à l'étape N » sur la même étape, même texte, compte du « premier coup » gardé ;
   « Depuis le début » ; « Plus tard » oublie ; Terminer oublie ; Quitter oublie ; la figure changée → rien à reprendre (jamais un guide sur une autre figure) ;
   sauvegarde abîmée ou trop vieille → rien, sans erreur. Site servi comme sur GitHub Pages (après proto/build.mjs et publier.sh). 414 et 320. */
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".pdf": "application/pdf", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html"; const f = path.join(ROOT, u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
let fails = 0; const ok = (c, m) => { console.log((c ? "  ok  " : "  ÉCHEC ") + m); if (!c) fails++; };
const IF = (p, fn, arg) => p.evaluate(([s, a]) => { const w = document.querySelector("iframe").contentWindow; return new Function("w", "a", s)(w, a); }, [`return (${fn})(w, a)`, arg]);
const tri = mk => ({ P: [{ n: "A", t: "f", x: 1.75, y: 1.5 }, { n: "B", t: "f", x: 8.25, y: 1.5 }, { n: "C", t: "f", x: 3.75, y: 5.75 }],
  L: [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "B", q: "C" }, { id: "l3", k: "seg", p: "C", q: "A" }], mk, val: {}, all: false });
const MK = { "B|A|C": "a", "A|B|C": "a", "C|A|B": "c" };
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = `http://localhost:${srv.address().port}/`;
  const br = await chromium.launch();
  for (const [w, h] of [[414, 896], [320, 568]]) {
    console.log(`— ${w} × ${h}`);
    const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, serviceWorkers: "block" });
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    const open = async () => { await p.waitForFunction(() => { const f = document.querySelector("iframe"); try { return f && !!f.contentWindow.__api; } catch (e) { return false; } }, null, { timeout: 15000 }); await p.waitForTimeout(400); };
    const stepI = () => p.evaluate(() => [...document.querySelectorAll('#ps-livre .dots button')].findIndex(b => b.classList.contains('on')));
    const cons = () => p.locator("#ps-livre .consigne").textContent();
    const next = async () => { await p.locator('#ps-livre [data-ps="next"]').click(); await p.waitForTimeout(200); };
    const kept = () => p.evaluate(() => JSON.parse(localStorage.getItem("angles-livre-guide") || "null"));
    const reload = async () => { await p.reload(); await open(); };
    const resumeBtn = () => p.locator('#ps-livre [data-ps="resume"]');
    await p.goto(base + "index.html#livre"); await p.evaluate(() => localStorage.clear()); await p.reload(); await open();
    const gb = p.frameLocator("iframe").locator("#gbtn");
    await IF(p, (w, f) => { w.__api.F = f; w.__api.fitAll(false); }, tri(MK)); await p.waitForTimeout(200);
    await gb.tap(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.documentElement.classList.contains("lv-guide")), "le guide démarre");
    /* 1re étape : toucher l'angle C (réponse donnée = « du premier coup ») */
    await p.evaluate(() => { const b = document.querySelector('#ps-livre [data-ps="next"]'); return !!b; });
    await next(); await next();
    const i0 = await stepI(), t0 = await cons(), k0 = await kept();
    ok(i0 === 2 && k0 && k0.i === 2 && !!k0.sig, `en plein guide, l'étape est gardée sur l'appareil (étape ${i0 + 1}, gardée ${k0 && k0.i + 1})`);
    /* 1. recharger (tablette en veille) */
    await reload();
    ok(await resumeBtn().count() === 1 && /étape 3/.test(await resumeBtn().textContent()), "rechargé : « ▶ Reprendre à l'étape 3 »");
    ok(await p.locator('#ps-livre [data-ps="restart"]').count() === 1, "et « Depuis le début »");
    ok(!(await IF(p, w => !!w.__api.G)), "en attendant, la figure est à l'adulte (pas de guide à moitié)");
    await resumeBtn().click(); await p.waitForTimeout(300);
    ok(await stepI() === 2 && await cons() === t0, `Reprendre : la même étape, le même texte (« ${t0.slice(0, 50)}… »)`);
    ok(await IF(p, w => !!w.__api.G), "le Tableau est de nouveau piloté par le guide");
    /* 2. recharger, « Depuis le début » */
    await reload(); await p.locator('#ps-livre [data-ps="restart"]').click(); await p.waitForTimeout(300);
    ok(await stepI() === 0, "« Depuis le début » : étape 1");
    await next();
    /* 3. « Plus tard » oublie */
    await reload(); await p.locator('#ps-livre [data-ps="lvclose"]').click(); await p.waitForTimeout(200);
    ok(!(await kept()), "« Plus tard » : rien n'est gardé");
    await reload(); ok(await resumeBtn().count() === 0, "rechargé après « Plus tard » : pas de « Reprendre »");
    /* 4. Quitter oublie */
    await gb.tap(); await p.waitForTimeout(300); await next();
    const stop = p.locator('#ps-livre [data-ps="stop"]');
    if (await stop.count()) { await stop.first().click(); await p.waitForTimeout(200); ok(!(await kept()), "Quitter : rien n'est gardé"); await reload(); ok(await resumeBtn().count() === 0, "rechargé après Quitter : pas de « Reprendre »"); }
    else ok(false, "un bouton Quitter dans la carte");
    /* 5. Terminer oublie */
    await gb.tap(); await p.waitForTimeout(300);
    for (let n = 0; n < 20 && await p.locator('#ps-livre [data-ps="next"]').count(); n++) await next();
    await p.locator('#ps-livre [data-ps="finish"]').click(); await p.waitForTimeout(200);
    ok(!(await kept()), "Terminer : rien n'est gardé");
    await p.locator('#ps-livre [data-ps="lvclose"]').click(); await p.waitForTimeout(200);
    /* 6. la figure changée pendant l'absence → rien à reprendre */
    await gb.tap(); await p.waitForTimeout(300); await next(); await next();
    ok(!!(await kept()), "guide en cours, gardé");
    await reload();
    await IF(p, (w, f) => { w.__api.F = f; }, { ...tri(MK), P: tri(MK).P.map(q => q.n === "C" ? { ...q, x: 5.5 } : q) }); await p.waitForTimeout(200);
    await reload();
    ok(await resumeBtn().count() === 0 && !(await kept()), "la figure a changé : pas de « Reprendre » (jamais le guide d'une autre figure), l'ancien est oublié");
    /* 7. sauvegarde abîmée, trop vieille */
    await p.evaluate(() => localStorage.setItem("angles-livre-guide", "{abîmé")); await reload();
    ok(await resumeBtn().count() === 0, "sauvegarde abîmée : rien, sans erreur");
    await gb.tap(); await p.waitForTimeout(300); await next();
    await p.evaluate(() => { const k = JSON.parse(localStorage.getItem("angles-livre-guide")); k.t -= 8 * 864e5; localStorage.setItem("angles-livre-guide", JSON.stringify(k)); });
    await reload(); ok(await resumeBtn().count() === 0, "gardée il y a plus de 7 jours : rien à reprendre");
    /* 8. « Texte plus grand » de l'appli : le Tableau suit tout de suite (même stockage, événement storage), et au rechargement */
    const bigIn = () => IF(p, w => w.document.documentElement.classList.contains("big"));
    const nameH = () => IF(p, w => { const t = w.document.querySelector(".ov-labs .name"); return t ? t.getBoundingClientRect().height : 0; });
    const h0 = await nameH();
    await p.locator("#set-btn").click(); await p.waitForTimeout(150); await p.locator('label[for="bigtxt"]').click(); await p.waitForTimeout(400);
    const h1 = await nameH();
    ok(await bigIn() && h1 > h0 * 1.1, `« Texte plus grand » touché dans l'appli : les lettres du Tableau grandissent tout de suite (${h0.toFixed(1)} → ${h1.toFixed(1)} px)`);
    await reload(); ok(await bigIn(), "et après un rechargement");
    await p.locator("#set-btn").click(); await p.waitForTimeout(150); await p.locator('label[for="bigtxt"]').click(); await p.waitForTimeout(400);
    ok(!(await bigIn()), "décoché : le Tableau revient à la taille normale");
    ok(errs.length === 0, "aucune erreur JS " + errs.join(" | "));
    await ctx.close();
  }
  await br.close(); srv.close();
  console.log(fails ? `${fails} ÉCHEC(S)` : "GUIDE GARDÉ AU RECHARGEMENT : TOUT EST OK"); process.exit(fails ? 1 : 0);
})();
