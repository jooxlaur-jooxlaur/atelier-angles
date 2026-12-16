/* Le robot de « Rebonds » (démonstration en 4 tirs).
   NODE_PATH=… node pour-tous/tests/rebonds.js <dossier> [414|320|896couche|360|1280|568couche] [vite]
   Il vérifie : aucune erreur ; textes ≥ 16 px, dans l'écran, aucun sur un autre ni à moitié sous un bouton ; boutons ≥ 44 px ;
   tir 1 : un tir à côté ne marque pas, viser la cage marque ; tir 2 : le tir droit est bloqué, le rebond marque,
   et le jeu dit alors les 2 angles (le même nombre) ; tirs 3 et 4 : « le tricheur » (régler la cage à l'œil) rate toujours ;
   tir 2, jamais bloqué : après 4 tirs sans but, un rond montre où viser ;
   une cage ratée dit le bon pourquoi et amène un AUTRE nombre ; 3 ratés : la réponse est donnée (jamais bloqué) ; la fin, REJOUER. */
const { chromium } = require("playwright"); const path = require("path"), fs = require("fs");
const out = process.argv[2] || "captures-rebonds", size = process.argv[3] || "414", vite = process.argv.includes("vite");
const VP = { "414": [414, 896], "320": [320, 568], "896couche": [896, 414], "360": [360, 640], "1280": [1280, 720], "568couche": [568, 320] }[size];
fs.mkdirSync(out, { recursive: true });
const file = process.env.FICHIER ? path.resolve(process.env.FICHIER) : path.resolve(__dirname, "..", "rebonds-essai.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = []; let n = 0;
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const URL0 = "file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : ""); await p.goto(URL0); await p.waitForTimeout(400);
  const st = () => p.evaluate(() => api.st());
  const look = async nm => {
    n++; await p.evaluate(() => { api.hold = true; }); await p.waitForTimeout(40); await p.screenshot({ path: `${out}/${String(n).padStart(2, "0")}-${nm}.png` });
    const r = await p.evaluate(([W, H]) => {
      const T = api.txt(), B = api.hits().filter(h => h.btn), o = { t: [], b: [], x: [] };
      T.forEach(t => { if (t.x < -1 || t.x + t.w > W + 1 || t.y < -1 || t.y + t.h > H + 1 || t.size < 15.9) o.t.push(t.s + " (" + Math.round(t.size) + " px)"); });
      api.hits().forEach(h => { if (h.w < 44 || h.h < 44 || h.x < -1 || h.y < -1 || h.x + h.w > W + 1 || h.y + h.h > H + 1) o.b.push(h.id + " " + Math.round(h.w) + "×" + Math.round(h.h)); });
      const cut = (a, c) => Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x) > 4 && Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y) > 4;
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) if (cut(T[i], T[j])) o.x.push(T[i].s + " / " + T[j].s);
      T.forEach(t => B.forEach(h => { const inside = t.x >= h.x - 1 && t.x + t.w <= h.x + h.w + 1 && t.y >= h.y - 1 && t.y + t.h <= h.y + h.h + 1; if (!inside && cut(t, h)) o.x.push(t.s + " / bouton " + h.id); }));
      api.hold = false; return o; }, VP);
    r.t.forEach(s => pbs.push(nm + " : texte hors écran ou trop petit : " + s)); r.b.forEach(s => pbs.push(nm + " : bouton trop petit ou hors écran : " + s)); r.x.forEach(s => pbs.push(nm + " : l'un sur l'autre : " + s));
  };
  const until = async (f, why, ms = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await st(); if (f(s)) return s; await p.waitForTimeout(30); } throw new Error("bloqué : " + why + " " + JSON.stringify(await st())); };
  const wt = ms => p.waitForTimeout(vite ? ms / 3 : ms);
  const tap = async id => { const h = (await p.evaluate(() => api.hits())).find(h => h.id === id); if (!h) throw new Error("pas de bouton " + id); await p.mouse.click(h.x + h.w / 2, h.y + h.h / 2); };
  const aim = async w => { const [x, y] = await p.evaluate(w => api.xy(w), w), [cx, cy] = await p.evaluate(() => api.cannon()); await p.mouse.move(cx + (x - cx) * 0.5, cy + (y - cy) * 0.5); await p.mouse.down(); await p.mouse.move(x, y, { steps: 4 }); await p.mouse.up(); };
  const type = async v => { await p.waitForTimeout(vite ? 500 : 1700); await p.keyboard.type(String(v), { delay: 30 }); };
  const shot = async (w, nm) => {   // un tir : vrai s'il marque
    const s0 = await until(s => s.mode === "aim", "viser"); await aim(w); if (nm) await look(nm); await tap("go");
    const s = await until(s => s.lv > s0.lv || s.mode === "goal" || (s.mode === "aim" && s.shots > s0.shots), "le tir " + (nm || "")); return s.lv > s0.lv || s.mode === "goal"; };
  const guess = async (v, re, nm) => {   // une cage mal réglée : la balle passe à côté, le jeu dit le bon pourquoi
    let s = await until(s => s.mode === "set" && Math.abs(Math.abs(s.k) - 0.6) < 0.11, "la cage " + nm); const f0 = s.falls, a0 = s.a; await type(v); await look(nm + "-reglee"); await p.keyboard.press("Enter");
    s = await until(s => s.mode === "miss" || s.mode === "hit" || s.falls > f0, "la balle " + nm);
    if (s.mode === "hit") { pbs.push(nm + " : la cage à " + v + "° attrape la balle (" + a0 + "° attendu)"); return; }
    if (s.mode === "miss") { await wt(400); await look(nm + "-ratee"); if (!re.test(s.msg || "")) pbs.push(nm + " : le pourquoi attendu n'est pas dit (" + s.msg + ")"); }
    s = await until(s => s.mode === "set", "une nouvelle balle"); if (s.a === a0) pbs.push(nm + " : la nouvelle balle a le même nombre (" + a0 + ")");
  };
  try {
    await look("titre"); await p.mouse.click(VP[0] / 2, VP[1] * 0.4); await wt(300);
    let s; if (await shot([200, 0], "tir1-a-cote")) pbs.push("tir 1 : un tir sur le mur du haut marque"); await wt(200);
    if (!await shot([360, 95], "tir1-vise")) pbs.push("tir 1 : viser la cage ne marque pas"); await look("tir1-dedans");
    await until(s => s.lv === 1 && s.mode === "aim", "le tir 2"); await wt(300);
    if (await shot([360, 265], "tir2-tout-droit")) pbs.push("tir 2 : le tir droit passe à travers le mur"); await wt(200); await look("tir2-bloque");
    if (await shot([100, 0], null)) pbs.push("tir 2 : un rebond mal visé marque"); await wt(200); await look("tir2-trace");
    if (!/2 NOMBRES/.test((await st()).cap || "")) pbs.push("tir 2 : après 2 essais, rien n'invite à regarder les nombres");
    if (await shot([100, 0], null) || await shot([110, 0], null)) pbs.push("tir 2 : un rebond mal visé marque"); await wt(200); await look("tir2-le-rond");
    if (!await p.evaluate(() => api.tip()) || !/VISE LE ROND/.test((await st()).cap || "")) pbs.push("tir 2 : après 4 tirs sans but, rien ne montre où viser");
    if (!await shot([224.5, 0], "tir2-rebond")) pbs.push("tir 2 : le bon rebond ne marque pas");
    await wt(300); await look("tir2-meme-angle"); if (!/ARRIVE À 63°, ELLE REPART À 63°/.test((await st()).cap || "")) pbs.push("tir 2 : la règle n'est pas dite avec les 2 angles (" + (await st()).cap + ")");
    await until(s => /GARDE SON ANGLE/.test(s.cap || ""), "la règle en mots"); await wt(300); await look("tir2-la-regle");
    s = await until(s => s.lv === 2 && s.mode === "set", "le tir 3"); await wt(900); await look("tir3-panne");
    s = await until(s => /RÈGLE TA CAGE/.test(s.cap || ""), "la consigne du tir 3"); if (Math.abs(s.eye - s.a) < 17) pbs.push("tir 3 : l'œil voit " + s.eye + "° pour " + s.a + "° : trop près");
    await guess(s.eye, /TES YEUX MENTENT/, "tir3-tricheur");
    s = await st(); if (Math.abs(s.eye - s.a) < 17) pbs.push("tir 3 (2e balle) : l'œil voit " + s.eye + "° pour " + s.a + "°");
    await type(s.a); await look("tir3-bon-nombre"); await p.keyboard.press("Enter"); await until(s => s.mode === "hit", "la cage attrape"); await wt(300); await look("tir3-dedans");
    s = await until(s => s.lv === 3 && s.mode === "set", "le tir 4"); await wt(600); if (Math.abs(s.eye - s.a) < 17) pbs.push("tir 4 : l'œil voit " + s.eye + "° pour " + s.a + "°");
    await guess(s.tag, /AVEC LE POINTILLÉ, PAS AVEC LE MUR/, "tir4-le-nombre-du-pointille");
    s = await st(); await guess(s.eye, /TES YEUX MENTENT/, "tir4-tricheur");
    s = await st(); if (s.falls !== 2) pbs.push("tir 4 : 2 ratés attendus (" + s.falls + ")"); await look("tir4-peinture");
    await guess(s.a + 12, /90 − /, "tir4-autre");
    s = await until(s => s.mode === "set", "la réponse donnée"); await wt(300); await look("tir4-pas-grave");
    if (!s.given || s.th !== s.a || !/PAS GRAVE/.test(s.msg || "")) pbs.push("tir 4 : après 3 ratés, la réponse n'est pas donnée (" + s.msg + ")");
    await tap("go"); await until(s => s.mode === "hit" || s.ph === "end", "la cage attrape (réponse donnée)");
    await until(s => s.ph === "end", "la fin"); await wt(3200); await look("fin");
    await tap("again"); s = await until(s => s.ph === "play" && s.lv === 0, "REJOUER"); await wt(200); await look("rejouer");
    // le journal de partie, pour l'adulte : rien sans ?journal ; avec, un bouton carnet, le texte de ce qui a été joué
    if (await p.evaluate(() => api.hits().some(h => h.id === "journal"))) pbs.push("le bouton du journal est là sans ?journal");
    await p.goto(URL0 + (vite ? "&" : "?") + "journal"); await p.waitForTimeout(500); await look("journal-titre"); await p.mouse.click(VP[0] / 2, VP[1] * 0.4); await wt(300);
    if (!await shot([360, 95], "journal-bouton")) pbs.push("journal : le tir ne marque pas"); await tap("journal"); await p.waitForTimeout(200);
    const jt = await p.evaluate(() => { const t = document.querySelector("#journal textarea"); return t ? t.value : ""; });
    if (!/DÉPART/.test(jt) || !/tir · tir : 1 · essai : 1 .*but : oui/.test(jt)) pbs.push("journal : le texte ne dit pas le tir joué (" + jt.slice(0, 400) + ")");
    n++; await p.screenshot({ path: `${out}/${String(n).padStart(2, "0")}-journal-ouvert.png` });
    const bh = await p.$$eval("#journal button", l => l.map(b => Math.round(b.getBoundingClientRect().height))); if (bh.length !== 3 || bh.some(h => h < 44)) pbs.push("journal : boutons manquants ou trop petits (" + bh + ")");
    const fz = await p.$eval("#journal textarea", t => parseFloat(getComputedStyle(t).fontSize)); if (fz < 16) pbs.push("journal : texte de " + fz + " px");
    await p.click('#journal button[data-k="f"]'); if (await p.$("#journal")) pbs.push("journal : Fermer ne ferme pas");
  } catch (e) { pbs.push(String(e.message || e).slice(0, 500)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  console.log(n + " captures dans " + out);
  console.log(pbs.length ? "REBONDS : À REVOIR\n- " + pbs.join("\n- ") : "REBONDS : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
