/* Test du prototype 3, « 180 » (squelette.md).
   NODE_PATH=$(npm root -g) node tests/proto3.js [dossier des captures] [414|320|896couche|1024]
   Joué au doigt (414, 320, 896 couché) et à la souris (1024), avec des erreurs exprès.
   Contrôlé à chaque arrêt : textes de 16 px au moins, dans l'écran, jamais l'un sur l'autre ;
   la roue entière dans l'écran ; zones à toucher de 44 px ; aucun mot qui juge ; pas de rouge.
   Puis : chute et retour au même croisement, aide après 3 essais, rechargement, « Recommencer » en 2 touchers,
   le chemin au clavier. */
const {chromium} = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const FILE = process.env.FILE || path.join(__dirname, "..", "..", "..", "..", "jeu", "angles-180.html");   // la version publiée (avec Lexend) : lancer publier.sh avant
const OUT = process.argv[2] || "/tmp/captures-proto3";
const ONLY = process.argv[3] || "";
fs.mkdirSync(OUT, {recursive: true});
const VPS = [
  {n: "414", w: 414, h: 896, touch: true},
  {n: "320", w: 320, h: 568, touch: true},
  {n: "896couche", w: 896, h: 414, touch: true},
  {n: "1024", w: 1024, h: 768, touch: false},
].filter(v => !ONLY || v.n === ONLY);
const JUGE = /\b(nul|nulle|faux|fausse|raté|ratée|rate|mauvais|mauvaise|erreur|perdu|échec|bravo|facile|copie|contrôle|justifie|leçon|exercice|bonne réponse)\b/i;
let fails = 0;
const bad = (vp, m) => { fails++; console.log(`  ✗ [${vp}] ${m}`); };

/* pas de rouge dans le fichier (orange et rose seulement) */
{
  const src = fs.readFileSync(FILE, "utf8");
  for (const m of src.matchAll(/#([0-9a-f]{6})\b/gi)) {
    const [r, g, b] = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16) / 255);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (d < 0.25) continue;
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
    if ((h < 14 || h > 348) && l > 0.25 && l < 0.75) bad("fichier", `couleur rouge #${m[1]}`);
  }
  if (/\b(red|crimson)\b/.test(src.replace(/\/\*[\s\S]*?\*\//g, ""))) bad("fichier", "le mot de couleur « red »");
}

(async () => {
  const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html; charset=utf-8"); r.end(fs.readFileSync(FILE)); }).listen(0);
  const URL = `http://localhost:${srv.address().port}/?vite`;
  const browser = await chromium.launch();
  for (const vp of VPS) {
    console.log(`— ${vp.n}`);
    const ctx = await browser.newContext({viewport: {width: vp.w, height: vp.h}, hasTouch: vp.touch, isMobile: vp.touch, deviceScaleFactor: 1});
    const pg = await ctx.newPage();
    const errs = []; pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    let shot = 0;
    const snap = async name => { await pg.screenshot({path: path.join(OUT, `${vp.n}-${String(++shot).padStart(2, "0")}-${name}.png`)}); };
    const st = () => pg.evaluate(() => ({ph: __g.ph, lv: __g.lv, node: __g.api.node(), want: __g.node ? __g.api.want() : null, th: __g.th}));
    const waitPh = async (phs, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await st(); if (phs.includes(s.ph)) return s; await pg.waitForTimeout(40); } const s = await st(); bad(vp.n, `attendu ${phs.join("/")}, on est à « ${s.ph} » (niveau ${s.lv})`); throw new Error("bloqué"); };
    const at = async (x, y) => { if (vp.touch) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); await pg.waitForTimeout(60); };
    const turn = async th => { const p = await pg.evaluate(t => __g.api.dialPoint(t), th); await at(p[0], p[1]); };
    const hitBox = id => pg.evaluate(id => __g.api.hits().find(h => h.id === id), id);
    const tapHit = async id => { const h = await hitBox(id); if (!h) { bad(vp.n, `rien à toucher : ${id}`); return; } await at(h.x + h.w / 2, h.y + h.h / 2); };

    /* ce qui se voit, à chaque écran posé */
    const check = async (where, dial) => {
      await pg.waitForTimeout(450);   // la caméra a fini de glisser
      const T = await pg.evaluate(() => __g.api.texts().map(t => ({...t})));
      const H = await pg.evaluate(() => __g.api.hits().map(t => ({...t})));
      for (const t of T) {
        if (t.size < 15.9) bad(vp.n, `${where} : « ${t.s} » en ${t.size.toFixed(1)} px`);
        if (t.x < -1 || t.y < -1 || t.x + t.w > vp.w + 1 || t.y + t.h > vp.h + 1) bad(vp.n, `${where} : « ${t.s} » sort de l'écran`);
        if (JUGE.test(t.s)) bad(vp.n, `${where} : mot qui juge dans « ${t.s} »`);
      }
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
        const a = T[i], b = T[j], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox > 2 && oy > 2) bad(vp.n, `${where} : « ${a.s} » sur « ${b.s} »`);
      }
      for (const h of H) if (h.w < 44 || h.h < 44) bad(vp.n, `${where} : zone « ${h.id} » de ${h.w.toFixed(0)} × ${h.h.toFixed(0)} px`);
      if (dial) {
        const d = await pg.evaluate(() => ({c: __g.dialC, R: __g.api.R()}));
        if (!d.c || d.c[0] - d.R < -2 || d.c[0] + d.R > vp.w + 2 || d.c[1] - d.R < 56 || d.c[1] + d.R > vp.h + 2) bad(vp.n, `${where} : la roue sort de l'écran`);
      }
    };

    try {
      await pg.goto(URL);
      await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(500);
      await check("titre"); await snap("titre");
      await at(vp.w / 2, vp.h / 2);
      // [virage] ; ["err", virage] ; ["tag", i] ; ["aide"] = 3 erreurs puis l'aide
      const plan = [[180], [-60], [90], [150], ["aide", 90], [60], ["err", 130], ["tag", 0], ["tag", 0], ["tag", 1]];
      for (const step of plan) {
        let s = await waitPh(["stop", "map"]);
        if (s.ph === "map") { bad(vp.n, "la carte arrive trop tôt"); break; }
        await check(`niveau ${s.lv}, croisement ${s.node}`, true);
        await snap(`L${s.lv}-${s.node}`);
        if (step[0] === "err" || step[0] === "aide") {
          const n = step[0] === "aide" ? 3 : 1, node = s.node;
          for (let i = 0; i < n; i++) {
            await turn(step[1]);
            await waitPh(["bail"], 4000);
            if (i === 0) await snap(`L${s.lv}-chute`);
            s = await waitPh(["stop"]);
            if (s.node !== node) bad(vp.n, `après la chute, on n'est pas revenu au même croisement (${s.node} au lieu de ${node})`);
          }
          await check(`niveau ${s.lv}, après ${n} chute(s)`, true);
          s = await st();
          if (step[0] === "aide") {
            if (s.th !== s.want) bad(vp.n, `après 3 essais, la roue n'est pas posée sur ${s.want} (elle est sur ${s.th})`);
            await snap(`L${s.lv}-aide`);
          }
          continue;
        }
        if (step[0] === "tag") {
          await tapHit("tag:" + step[1]);
          await pg.waitForTimeout(300);
          const p = await pg.evaluate(() => __g.paint.length);
          if (!p) bad(vp.n, `niveau ${s.lv} : le tag touché ne peint pas la roue`);
          await check(`niveau ${s.lv}, tag peint`, true);
          await snap(`L${s.lv}-tag`);
          s = await st();
          await turn(s.want);
          continue;
        }
        if (s.want !== step[0]) bad(vp.n, `niveau ${s.lv} : le virage attendu est ${s.want}, le test pensait ${step[0]}`);
        await turn(step[0]);
      }
      await waitPh(["map"], 20000);
      await check("carte"); await snap("carte");
      const save = await pg.evaluate(() => JSON.parse(localStorage.getItem("angles-180-v1") || "{}"));
      if (!save.done) bad(vp.n, "la sauvegarde ne retient pas la fin");
      // rechargement : le titre, puis la carte
      await pg.reload(); await pg.waitForTimeout(500);
      await waitPh(["title"]);
      await at(vp.w / 2, vp.h / 2);
      await waitPh(["map"]);
      // « Recommencer » : un toucher ne fait rien, le 2e recommence
      await tapHit("restart");
      if ((await st()).ph !== "map") bad(vp.n, "« Recommencer » agit dès le 1er toucher");
      await check("recommencer, 1er toucher"); await snap("recommencer");
      await tapHit("restart");
      await waitPh(["title"], 3000);
      const s2 = await pg.evaluate(() => JSON.parse(localStorage.getItem("angles-180-v1") || "{}"));
      if (s2.lv || s2.done) bad(vp.n, "« Recommencer » ne remet pas à zéro");
      // le clavier : Entrée, flèches, Entrée
      if (!vp.touch) {
        await pg.focus("canvas");
        await pg.keyboard.press("Enter");
        let s = await waitPh(["stop"]);
        for (let i = 0; i < 18; i++) await pg.keyboard.press("ArrowLeft");
        s = await st(); if (s.th !== 180) bad(vp.n, `clavier : 18 flèches donnent ${s.th}, pas 180`);
        await pg.keyboard.press("Enter");
        s = await waitPh(["stop"]);
        for (let i = 0; i < 6; i++) await pg.keyboard.press("ArrowRight");
        await pg.keyboard.press("Enter");
        await pg.waitForFunction(() => __g.lv === 1, null, {timeout: 8000}).catch(() => bad(vp.n, "clavier : le 1er niveau ne se finit pas"));
      }
    } catch (e) { if (e.message !== "bloqué") bad(vp.n, e.message); }
    if (errs.length) bad(vp.n, "erreurs JS : " + errs.join(" | "));
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(fails ? `PROTO 3 : ${fails} PROBLÈME(S)` : "PROTO 3 : TOUT VA BIEN");
  process.exit(fails ? 1 : 0);
})();
