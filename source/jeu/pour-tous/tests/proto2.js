/* Test du prototype 2 du vitrail (jeu.md, B17 et B18).
   NODE_PATH=$(npm root -g) node tests/proto2.js [dossier des captures] [414|320|896couche|1024]
   Tout est joué au doigt (414, 320, 896 couché) et à la souris (1024), avec des erreurs exprès.
   Contrôlé à chaque écran : aucun texte hors du dessin (pas de panneau), textes de 16 px au moins, jamais tournés,
   jamais l'un sur l'autre, dans l'écran ; zones à toucher de 44 px ; aucun mot qui juge ; pas de rouge ;
   lignes du carnet de 10 mots au plus. Puis le rechargement et « Recommencer ». */
const {chromium} = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const FILE = process.env.FILE || path.join(__dirname, "..", "proto2.html");
const OUT = process.argv[2] || "/tmp/captures-proto2";
const ONLY = process.argv[3] || "";
fs.mkdirSync(OUT, {recursive: true});
const VPS = [
  {n: "414", w: 414, h: 896, touch: true},
  {n: "320", w: 320, h: 568, touch: true},
  {n: "896couche", w: 896, h: 414, touch: true},
  {n: "1024", w: 1024, h: 768, touch: false},
].filter(v => !ONLY || v.n === ONLY);
const JUGE = /\b(nul|nulle|faux|fausse|raté|ratée|mauvais|mauvaise|erreur|perdu|échec|bravo|facile|copie|contrôle|justifie)\b/i;
let fails = 0;
const bad = (vp, m) => { fails++; console.log(`  ✗ [${vp}] ${m}`); };

(async () => {
  const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html; charset=utf-8"); r.end(fs.readFileSync(FILE)); }).listen(0);
  const URL = `http://localhost:${srv.address().port}/?vite`;
  const browser = await chromium.launch();
  for (const vp of VPS) {
    console.log(`— ${vp.n}`);
    const ctx = await browser.newContext({viewport: {width: vp.w, height: vp.h}, hasTouch: vp.touch, isMobile: vp.touch, deviceScaleFactor: 1});
    const pg = await ctx.newPage();
    const errs = []; pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    const cdp = vp.touch ? await ctx.newCDPSession(pg) : null;
    let shot = 0;
    const snap = async name => { await pg.screenshot({path: path.join(OUT, `${vp.n}-${String(++shot).padStart(2, "0")}-${name}.png`)}); };
    const mode = () => pg.evaluate(() => __p2.T.mode);
    const waitMode = async (m, ms) => { try { await pg.waitForFunction(m => __p2.T.mode === m && !__p2.T.busy, m, {timeout: ms || 8000}); } catch (e) { bad(vp.n, `attendu le moment « ${m} », on est à « ${await mode()} »`); throw e; } };
    const waitPage = async () => { try { await pg.waitForFunction(() => __p2.T.mode === "page" && __p2.T.pageReady, null, {timeout: 8000}); } catch (e) { bad(vp.n, "le carnet ne s'ouvre pas"); throw e; } };
    const box = async sel => { const e = await pg.waitForSelector(sel, {timeout: 5000, state: "attached"}).catch(() => null); if (!e) { bad(vp.n, `introuvable : ${sel}`); throw new Error(sel); } return e.boundingBox(); };
    const at = async (x, y) => { if (vp.touch) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); await pg.waitForTimeout(60); };
    const tap = async sel => { const b = await box(sel); await at(b.x + b.width / 2, b.y + b.height / 2); };
    const drag = async (a, b) => {
      if (vp.touch) {
        const T = (type, p) => cdp.send("Input.dispatchTouchEvent", {type, touchPoints: p ? [{x: p[0], y: p[1], id: 1}] : []});
        await T("touchStart", a); for (let i = 1; i <= 12; i++) { await T("touchMove", [a[0] + (b[0] - a[0]) * i / 12, a[1] + (b[1] - a[1]) * i / 12]); await pg.waitForTimeout(16); } await T("touchEnd");
      } else { await pg.mouse.move(a[0], a[1]); await pg.mouse.down(); for (let i = 1; i <= 12; i++) { await pg.mouse.move(a[0] + (b[0] - a[0]) * i / 12, a[1] + (b[1] - a[1]) * i / 12); await pg.waitForTimeout(16); } await pg.mouse.up(); }
      await pg.waitForTimeout(80); };
    const center = async sel => { const b = await box(sel); return [b.x + b.width / 2, b.y + b.height / 2]; };
    const holeCenter = id => pg.evaluate(id => { const h = __p2.F0.holes.find(q => q.id === id); const r = h.r * .5, a = (h.a1 + h.a2) / 2;
      return __p2.toS([h.V[0] + r * Math.cos(a * Math.PI / 180), h.V[1] - r * Math.sin(a * Math.PI / 180)]); }, id);
    // toucher la prochaine part du trou (là où un joueur toucherait : au milieu de la part qui luit)
    const countTap = async () => { const q = await pg.evaluate(() => { const T = __p2.T, p = __p2.PANES[T.hole], h = p.reg.find(r => r.hole), a = (h.a1 + T.count.i * 10 + 5) * Math.PI / 180, r = p.rb * .7;
      return __p2.toS([p.V[0] + r * Math.cos(a), p.V[1] - r * Math.sin(a)]); }); await at(q[0], q[1]); };
    const pagePass = async name => { await waitPage(); await check(name); await snap(name); await tap("[data-hit=page]"); };

    /* Les contrôles d'écran */
    async function check(where) {
      const r = await pg.evaluate(({JS}) => {
        const JUGE = new RegExp(JS, "i"), out = [], W = innerWidth, H = innerHeight;
        const vis = e => { for (let n = e; n && n.nodeType === 1; n = n.parentNode) { const cs = getComputedStyle(n); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < .05 || (n.getAttribute && n.getAttribute("opacity") != null && +n.getAttribute("opacity") < .05)) return false; } return true; };
        // aucun texte à côté du jeu : rien d'autre que le dessin dans la page
        const others = [...document.body.children].filter(e => !/^(svg|script)$/i.test(e.tagName));
        if (others.length) out.push("éléments hors du dessin : " + others.map(e => e.tagName).join(","));
        const texts = [...document.querySelectorAll("svg text")].filter(t => t.textContent.trim() && vis(t));
        const boxes = [];
        texts.forEach(t => { const m = t.getScreenCTM(), fs = parseFloat(t.getAttribute("font-size")) * Math.hypot(m.a, m.b);
          if (fs < 15.9) out.push(`texte trop petit (${fs.toFixed(1)} px) : « ${t.textContent} »`);
          if (Math.abs(m.b) > .01 || Math.abs(m.c) > .01 || m.a < 0 || m.d < 0) out.push(`texte tourné : « ${t.textContent} »`);
          const b = t.getBoundingClientRect(); if (b.left < -1 || b.top < -1 || b.right > W + 1 || b.bottom > H + 1) out.push(`texte hors de l'écran : « ${t.textContent} »`);
          if (JUGE.test(t.textContent)) out.push(`mot qui juge : « ${t.textContent} »`);
          boxes.push({b, s: t.textContent, g: t.closest(".lbl,[data-line]")}); });
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i].b, c = boxes[j].b;
          const ov = Math.min(a.right, c.right) - Math.max(a.left, c.left), oh = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
          if (ov > 2 && oh > 2) out.push(`textes l'un sur l'autre : « ${boxes[i].s} » et « ${boxes[j].s} »`); }
        // les étiquettes ne se chevauchent pas non plus (leur papier)
        const tags = [...document.querySelectorAll("#tags .lbl")].filter(vis).map(g => g.getBoundingClientRect());
        for (let i = 0; i < tags.length; i++) for (let j = i + 1; j < tags.length; j++) { const a = tags[i], c = tags[j];
          if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 2 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 2) out.push("2 étiquettes l'une sur l'autre"); }
        // zones à toucher de 44 px, dans l'écran
        [...document.querySelectorAll("[data-hit]")].filter(vis).forEach(e => { const b = e.getBoundingClientRect(); const n = e.getAttribute("data-hit");
          if (e.tagName === "line") { const sw = parseFloat(e.getAttribute("stroke-width")) * e.getScreenCTM().a; if (sw < 32) out.push(`trait à toucher trop fin : ${n}`); return; }
          if (Math.max(b.width, b.height) < 43.5 || Math.min(b.width, b.height) < 30) out.push(`zone à toucher trop petite : ${n} (${b.width.toFixed(0)} × ${b.height.toFixed(0)})`);
          if (b.right < 0 || b.bottom < 0 || b.left > W || b.top > H) out.push(`zone à toucher hors de l'écran : ${n}`); });
        // pas de rouge
        [...document.querySelectorAll("svg *")].forEach(e => ["fill", "stroke"].forEach(k => { const v = e.getAttribute(k); if (!v || !/^#[0-9a-f]{6}$/i.test(v)) return;
          const R = parseInt(v.slice(1, 3), 16), G = parseInt(v.slice(3, 5), 16), B = parseInt(v.slice(5, 7), 16); if (R > 190 && G < 90 && B < 90) out.push("rouge : " + v); }));
        return [...new Set(out)];
      }, {JS: JUGE.source});
      r.forEach(m => bad(vp.n, `${where} : ${m}`));
    }

    try {
      await pg.goto(URL); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(300);
      // les textes du jeu : 10 mots au plus par ligne, aucun mot qui juge (filet de sécurité)
      const TXT = await pg.evaluate(() => { const m = document.querySelector("script:not([src])").textContent.match(/const TXT = (\{[\s\S]*?\n\});/); return m ? m[1] : ""; });
      const lines = [...TXT.matchAll(/"([^"]+)"/g)].map(m => m[1]).filter(s => / /.test(s));
      if (lines.length < 20) bad(vp.n, "textes du carnet introuvables");
      lines.forEach(l => { const n = l.replace(/[−=+:…?.,]/g, " ").split(/\s+/).filter(Boolean).length; if (n > 10) bad(vp.n, `ligne trop longue (${n} mots) : « ${l} »`); if (JUGE.test(l)) bad(vp.n, `mot qui juge : « ${l} »`); });

      /* 1. La serre dans l'ombre : seul le carnet luit ; pas un mot avant le 1er toucher */
      if (await mode() !== "intro") bad(vp.n, "le jeu ne commence pas par la serre");
      if (await pg.evaluate(() => [...document.querySelectorAll("svg text")].some(t => t.textContent.trim()))) bad(vp.n, "du texte avant le 1er toucher");
      await check("serre"); await snap("serre");
      // sans geste, une main dessinée montre quoi toucher (jamais tout de suite)
      await pg.reload(); await pg.waitForTimeout(150);
      if (await pg.evaluate(() => __p2.T.handShown)) bad(vp.n, "la main apparaît tout de suite");
      await pg.waitForFunction(() => __p2.T.handShown > 0, null, {timeout: 4000}).catch(() => bad(vp.n, "pas de main après un moment sans geste"));
      await tap("[data-hit=carnet]"); await pagePass("histoire");

      /* 2. Fenêtre 0 : le verre long dans le coin le plus ouvert (erreur prouvée par la recherche), puis un autre faux */
      await waitMode("f0"); await check("fenetre0"); await snap("fenetre0");
      await drag(await center("[data-hit='verre:v35']"), await holeCenter("h120"));
      await pg.waitForTimeout(120); await snap("verre-long-ne-rentre-pas");
      if (await pg.evaluate(() => !!__p2.S.f0.h120)) bad(vp.n, "le verre de 35° est entré dans le coin de 120°");
      await waitMode("f0");
      if (vp.touch) { await tap("[data-hit='verre:v90']"); await tap("[data-hit='h0:h35']"); } else await drag(await center("[data-hit='verre:v90']"), await holeCenter("h35"));
      await waitMode("f0");
      if (!(await pg.evaluate(() => __p2.T.f0arcs))) bad(vp.n, "après 2 essais, les ouvertures ne sont pas montrées");
      await check("aide-ouvertures"); await snap("aide-ouvertures");
      await drag(await center("[data-hit='verre:v35']"), await holeCenter("h35")); await waitMode("f0");
      await tap("[data-hit='verre:v90']"); await tap("[data-hit='h0:h90']");
      await pg.waitForFunction(() => __p2.T.mode === "f0" && !__p2.T.busy || __p2.T.mode === "page" || __p2.T.mode === "busy");
      if (await mode() === "f0") await drag(await center("[data-hit='verre:v120']"), await holeCenter("h120"));
      await pagePass("angle"); await pagePass("angle-droit");
      if (!(await pg.evaluate(() => __p2.S.carre0 && __p2.S.lit0))) bad(vp.n, "le petit carré ou la lumière manquent");

      /* 3. Fenêtre 1 */
      await waitMode("serre1"); await check("serre-allumee"); await snap("serre-fenetre0-allumee");
      if (vp.n === "320") { await pg.reload(); await waitMode("serre1"); if (!(await pg.evaluate(() => __p2.S.lit0))) bad(vp.n, "rechargement : la fenêtre 0 s'est éteinte"); }
      await tap("[data-hit=f1]"); await waitMode("f1"); await check("fenetre1"); await snap("fenetre1");
      // A : l'angle droit
      await tap("#tags [data-hit='hole:A']"); await waitMode("clue"); await check("trou-A"); await snap("trou-A");
      await tap("[data-hit='clue:carre']"); await pagePass("degre");
      await waitMode("count"); await check("compter-A"); await snap("compter-A");
      for (let i = 0; i < 3; i++) { await countTap(); await pg.waitForTimeout(60); }
      await waitMode("cut"); await check("calibre-A"); await snap("calibre-A");
      if (await pg.evaluate(() => [...document.querySelectorAll("#tags text")].map(t => t.textContent).join("|")).then(s => !s.includes("30°"))) bad(vp.n, "le total des parts (30°) ne s'écrit pas au 1er trou");
      for (let i = 0; i < 4; i++) await tap("[data-hit='cal+']");
      const G = await pg.evaluate(() => { const r = document.querySelector("[data-hit=roul]").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
      await drag(G, [G[0] + 300, G[1]]);
      await pg.waitForFunction(() => document.querySelector("#tags [data-kind=err]"), null, {timeout: 6000}).catch(() => bad(vp.n, "verre trop grand : pas d'étiquette « de trop »"));
      await check("trop-grand"); await snap("trop-grand");
      const errTxt = await pg.evaluate(() => document.querySelector("#tags [data-kind=err] text")?.textContent || "");
      if (errTxt !== "10° de trop") bad(vp.n, `étiquette attendue « 10° de trop », lue « ${errTxt} »`);
      await waitMode("count");   // 1er palier : on recompte
      for (let i = 0; i < 3; i++) await countTap();
      await waitMode("cut"); await tap("[data-hit='cal-']"); await tap("[data-hit='sw:1']"); await tap("[data-hit=roul]");
      await pagePass("preuve-A");
      if (await pg.evaluate(() => __p2.S.holes.A) !== 30) bad(vp.n, "trou A : 30° pas gardé");
      // B : la ligne droite
      await waitMode("f1"); await tap("#tags [data-hit='hole:B']"); await waitMode("clue");
      await tap("[data-hit='clue:ligne']"); await pagePass("ligne-droite");
      await waitMode("count"); await check("compter-B"); await snap("compter-B");
      const tens = await pg.evaluate(() => [...document.querySelectorAll("#tags text")].filter(t => t.textContent === "10").length);
      if (tens !== 5) bad(vp.n, `trou B : 5 parts « 10 » attendues, ${tens} vues`);
      for (let i = 0; i < 5; i++) await countTap();
      await waitMode("cut"); for (let i = 0; i < 4; i++) await tap("[data-hit='cal+']"); await tap("[data-hit=roul]");
      await pg.waitForFunction(() => document.querySelector("#tags [data-kind=err]"), null, {timeout: 6000}).catch(() => bad(vp.n, "verre trop petit : pas d'étiquette « il manque »"));
      await check("trop-petit"); await snap("trop-petit");
      const errB = await pg.evaluate(() => document.querySelector("#tags [data-kind=err] text")?.textContent || "");
      if (errB !== "il manque 10°") bad(vp.n, `étiquette attendue « il manque 10° », lue « ${errB} »`);
      await waitMode("count"); for (let i = 0; i < 5; i++) await countTap();
      await waitMode("cut"); await tap("[data-hit='cal+']"); await tap("[data-hit=roul]");
      await pagePass("preuve-B");
      // C : le croisement ; d'abord une ligne droite (bute sur le gris), puis le croisement
      await waitMode("f1"); await tap("#tags [data-hit='hole:C']"); await waitMode("clue"); await check("trou-C"); await snap("trou-C");
      const L0 = await pg.evaluate(() => { const l = document.querySelector("[data-hit='clue:ligne0']"); const m = l.getScreenCTM();
        const p = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; const x1 = +l.getAttribute("x1"), y1 = +l.getAttribute("y1"), x2 = +l.getAttribute("x2"), y2 = +l.getAttribute("y2");
        return p(x1 + (x2 - x1) * .15, y1 + (y2 - y1) * .15); });
      await at(L0[0], L0[1]); await pagePass("gris-inconnu");
      await waitMode("clue"); await tap("[data-hit='clue:croix']");
      await waitMode("cut"); await check("demi-tour"); await snap("demi-tour");
      for (let i = 0; i < 5; i++) await tap("[data-hit='cal+']"); await tap("[data-hit=roul]");
      await pagePass("preuve-C"); await pagePass("fin");
      await waitMode("end"); await check("fin"); await snap("serre-fin");
      const S = await pg.evaluate(() => __p2.S);
      if (S.holes.A !== 30 || S.holes.B !== 50 || S.holes.C !== 50 || !S.lit1 || S.plants[1] !== 2) bad(vp.n, "fin : verres, lumière ou plante pas gardés " + JSON.stringify(S.holes));
      if (!S.aide.A || !S.aide.B || !S.aide.C) bad(vp.n, "« avec de l'aide » pas noté pour l'adulte");
      // rechargement, puis Recommencer (2 touchers)
      await pg.reload(); await waitMode("end");
      await tap("[data-hit=raz]"); if (await mode() !== "end") bad(vp.n, "Recommencer efface dès le 1er toucher");
      await tap("[data-hit=raz]"); await pg.waitForTimeout(500); await waitMode("intro");
      if (await pg.evaluate(() => Object.keys(__p2.S.holes).length)) bad(vp.n, "Recommencer n'a pas tout effacé");
    } catch (e) { bad(vp.n, "arrêt : " + e.message.split("\n")[0]); await snap("arret"); }
    if (errs.length) bad(vp.n, "erreurs JS : " + errs.join(" | "));
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(fails ? `PROTO 2 : ${fails} échec(s)` : "PROTO 2 : TOUT VA BIEN");
  process.exit(fails ? 1 : 0);
})();
