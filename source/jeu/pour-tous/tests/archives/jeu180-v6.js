/* Test du jeu « 180 » (une seule version vivante, pour-tous/jeu180.html ; v6.1 : journal, avant de la voiture ; le robot débutant et la planche : tests/debutant.js)
   Historique : prototype 6, « 180 » (squelette.md, section 0 : lire le tag d'abord, le tag derrière toi, l'aide en 3 temps ;
   prototype 6 : le demi-tour « 180 » et le calcul dans la roue à toute la Ligne, lire obligatoire à toute la Ligne, le croisement suivant hors de la roue).
   NODE_PATH=$(npm root -g) node pour-tous/tests/jeu180.js [dossier des captures] [414|320|896couche|1024]
   Joué au doigt (414, 320, 896 couché : vrais glissés) et à la souris (1024), avec des erreurs exprès.
   Contrôlé à chaque arrêt : textes de 16 px au moins, dans l'écran, jamais l'un sur l'autre ;
   la roue et la sortie entières dans l'écran ; zones à toucher de 44 px ; aucun mot qui juge ; pas de rouge.
   LE TRICHEUR (règles 1 et 2) : toucher la sortie ne règle rien ; dans tout niveau où la vue ment,
   poser la flèche sur le rail qu'on voit fait tomber.
   Puis : le tag appris au Toit, la ville qui se redresse après un bon saut, la bande partie après 3 s,
   « Moins d'effets » (à 320), chute et retour au même croisement, rechargement,
   « Recommencer » en 2 touchers, le clavier, les sauvegardes des prototypes 3 et 4 reprises.
   Prototype 5 : la flèche sans poignée tant que le tag n'est pas lu (Toit 4, Glitch, Ligne 1) ; après une chute,
   « SUIS LA PEINTURE », puis « 130 + ? = 180 » et les crans ; 3 chutes exprès ne donnent plus la réponse (4e : oui, « PAS GRAVE »,
   un toucher sur la flèche suffit, et la sortie n'est pas « PROPRE ») ; le « ? » de la place vide au tag derrière toi.
   CHROME=chemin/chrome.exe : un autre Chromium que celui de Playwright (PC sans la bonne version). */
const {chromium} = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const FILE = process.env.FILE || path.join(__dirname, "..", "..", "..", "..", "jeu", "angles-180.html");   // la version publiée (avec Lexend) : lancer publier.sh avant
const OUT = process.argv[2] || "/tmp/captures-180";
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
  const browser = await chromium.launch(process.env.CHROME ? {executablePath: process.env.CHROME} : {});
  for (const vp of VPS) {
    console.log(`— ${vp.n}`);
    const ctx = await browser.newContext({viewport: {width: vp.w, height: vp.h}, hasTouch: vp.touch, isMobile: vp.touch, deviceScaleFactor: 1});
    const pg = await ctx.newPage();
    const cdp = vp.touch ? await ctx.newCDPSession(pg) : null;
    const errs = []; pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    let shot = 0;
    const snap = async name => { await pg.screenshot({path: path.join(OUT, `${vp.n}-${String(++shot).padStart(2, "0")}-${name}.png`)}); };
    const st = () => pg.evaluate(() => ({ph: __g.ph, lv: __g.lv, q: __g.L && __g.L.q, k: __g.L && __g.L.k, node: __g.api.node(), want: __g.node ? __g.api.want() : null, th: __g.th, lock: locked(), help: __g.helpTxt, preset: !!__g.preset}));
    const txts = () => pg.evaluate(() => __g.api.texts().map(t => t.s));
    const waitPh = async (phs, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await st(); if (phs.includes(s.ph)) return s; await pg.waitForTimeout(40); } const s = await st(); bad(vp.n, `attendu ${phs.join("/")}, on est à « ${s.ph} » (niveau ${s.lv})`); throw new Error("bloqué"); };
    const at = async (x, y) => { if (vp.touch) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); await pg.waitForTimeout(60); };
    /* un vrai glissé : poser le doigt sur la poignée de la flèche, glisser le long de la roue, lâcher */
    const turn = async th => {
      await pg.waitForTimeout(80);
      const k = await pg.evaluate(() => __g.api.knob());
      if (!k) { bad(vp.n, "pas de poignée sur la flèche"); return; }
      // un cercle autour du centre : on passe par l'arc, comme un doigt (jamais par le centre de la roue)
      // même virage qu'avant (après une chute) : le doigt part un peu et revient, comme un vrai joueur
      const steps = await pg.evaluate(t => { const out = [], a = __g.th; if (a === t) { for (const v of [t + 15, t + 30, t + 15, t]) out.push(__g.api.dialPoint(v)); return out; } for (let i = 1; i <= 6; i++) out.push(__g.api.dialPoint(a + (t - a) * i / 6)); return out; }, th);
      let from = k; for (const q of steps) {
        const lastOne = q === steps[steps.length - 1];
        if (lastOne && vp.touch) {   // le doigt encore posé : aucune mesure sous le doigt ni sous la main (retour de l'adulte, 13 déc.)
          await pg.waitForTimeout(60);
          const r = await pg.evaluate(() => ({lv: __g.lv, f: __g.finger, T: __g.api.texts().map(t => ({s: t.s, x: t.x, y: t.y, w: t.w, h: t.h}))}));
          if (!r.f) bad(vp.n, "glissé au doigt : le jeu ne sait pas où est le doigt");
          else for (const t of r.T) for (const [cx, cy, rr, w] of [[r.f[0], r.f[1], 30, "le doigt"], [r.f[0], r.f[1] + 75, 44, "la main"]]) {
            const nx = Math.max(t.x, Math.min(cx, t.x + t.w)), ny = Math.max(t.y, Math.min(cy, t.y + t.h));
            if (Math.hypot(nx - cx, ny - cy) < rr) bad(vp.n, `glissé au doigt : « ${t.s} » est sous ${w} (texte ${Math.round(t.x)},${Math.round(t.y)} ; doigt ${r.f.map(Math.round)} ; niveau ${r.lv})`);
          }
        }
        await dragPart(from, q, from === k, lastOne); from = q;
      }
    };
    const dragPart = async (a, b, first, lastOne) => {
      if (vp.touch) {
        if (first) await cdp.send("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [{x: a[0], y: a[1]}]});
        await cdp.send("Input.dispatchTouchEvent", {type: "touchMove", touchPoints: [{x: b[0], y: b[1]}]});
        if (lastOne) await cdp.send("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
      } else {
        if (first) { await pg.mouse.move(a[0], a[1]); await pg.mouse.down(); }
        await pg.mouse.move(b[0], b[1], {steps: 2});
        if (lastOne) await pg.mouse.up();
      }
    };
    const hitBox = id => pg.evaluate(id => __g.api.hits().find(h => h.id === id), id);
    const tapHit = async id => { const h = await hitBox(id); if (!h) { bad(vp.n, `rien à toucher : ${id}`); return; } await at(h.x + h.w / 2, h.y + h.h / 2); };

    /* ce qui se voit, à chaque écran posé */
    const check = async (where, dial) => {
      await pg.waitForTimeout(450);   // la caméra a fini de glisser
      const T = await pg.evaluate(() => __g.api.texts().map(t => ({...t})));
      const H = await pg.evaluate(() => __g.api.hits().map(t => ({...t})));
      const DBG = await pg.evaluate(() => [__g.ph, __g.th, ...__g.sprays.map(p => p.s + "@" + JSON.stringify(p.at && p.at.map(Math.round)))].join(" "));
      for (const t of T) {
        if (t.size < 15.9) bad(vp.n, `${where} : « ${t.s} » en ${t.size.toFixed(1)} px`);
        if (t.x < -1 || t.y < -1 || t.x + t.w > vp.w + 1 || t.y + t.h > vp.h + 1) bad(vp.n, `${where} : « ${t.s} » sort de l'écran (${Math.round(t.x)},${Math.round(t.y)} ${Math.round(t.w)}×${Math.round(t.h)}) ${DBG}`);
        if (JUGE.test(t.s)) bad(vp.n, `${where} : mot qui juge dans « ${t.s} »`);
      }
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
        const a = T[i], b = T[j], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox > 2 && oy > 2) bad(vp.n, `${where} : « ${a.s} » sur « ${b.s} » (${[a.x, a.y, b.x, b.y].map(Math.round)}) ${process.env.DBG ? JSON.stringify(await pg.evaluate(() => ({h: __g.h, th: __g.th, paint: __g.paint.map(t => t.v), f: __g.finger, c: __g.dialC, ph: __g.ph}))) : ""}`);
      }
      for (const h of H) if (h.w < 44 || h.h < 44) bad(vp.n, `${where} : zone « ${h.id} » de ${h.w.toFixed(0)} × ${h.h.toFixed(0)} px`);
      if (dial) {
        const d = await pg.evaluate(() => ({c: __g.dialC, R: __g.api.R()}));
        if (!d.c || d.c[0] - d.R < -2 || d.c[0] + d.R > vp.w + 2 || d.c[1] - d.R < 56 || d.c[1] + d.R > vp.h + 2) bad(vp.n, `${where} : la roue sort de l'écran`);
        // la poignée de la flèche : rien d'écrit dessus (c'est elle qu'on attrape)
        const k = await pg.evaluate(() => __g.api.knob());
        if (k) for (const t of T) { const nx = Math.max(t.x, Math.min(k[0], t.x + t.w)), ny = Math.max(t.y, Math.min(k[1], t.y + t.h)); if (Math.hypot(nx - k[0], ny - k[1]) < 13) bad(vp.n, `${where} : « ${t.s} » est sur la poignée de la flèche`); }
        const e = await pg.evaluate(() => __g.api.exitPt());
        if (e[0] < 28 || e[0] > vp.w - 28 || e[1] < 58 + 28 || e[1] > vp.h - 28) bad(vp.n, `${where} : la sortie n'est pas entière dans l'écran (${e.map(Math.round)})`);
      }
    };

    try {
      await pg.goto(URL);
      await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(500);
      if (vp.n === "320") {      // « Moins d'effets » : coché sur l'écran titre
        await tapHit("calm");
        const c = await pg.evaluate(() => JSON.parse(localStorage.getItem("angles-180-v1") || "{}").calm);
        if (c !== true) bad(vp.n, "« Moins d'effets » ne se coche pas");
      }
      await check("titre"); await snap("titre");
      await at(vp.w / 2, vp.h / 3);
      const calm = vp.n === "320";
      // [virage] ; ["tag", i] ; ["triche", n] = n fois la flèche posée sur le rail qu'on voit (n = 3 : puis l'aide)
      const plan = [[180], [-60], [90], [150], ["tag", 0], ["triche", 4], ["tag", 0], ["triche", 1], ["tag", 0], ["tag", 0], ["tag", 1]];
      let eyeSeen = 0;
      for (const step of plan) {
        let s = await waitPh(["stop", "map"]);
        if (s.ph === "map") { bad(vp.n, "la carte arrive trop tôt"); break; }
        await check(`niveau ${s.lv}, croisement ${s.node}`, true);
        // prototype 6 : le croisement suivant n'est jamais dans la roue (« fouillis »)
        const inDial = await pg.evaluate(() => __g.L.nodes.filter(n => { const p = S(n), d = Math.hypot(p[0] - __g.dialC[0], p[1] - __g.dialC[1]); return d > 1 && d < R + 20; }).length);
        if (inDial) bad(vp.n, `niveau ${s.lv}, ${s.node} : un autre croisement est dans la roue`);
        await snap(`L${s.lv}-${s.node}`);
        // règle 2 : toucher la sortie ne règle rien
        const e = await pg.evaluate(() => __g.api.exitPt()), onBtn = await pg.evaluate(p => __g.api.hits().some(h => p[0] >= h.x && p[0] <= h.x + h.w && p[1] >= h.y && p[1] <= h.y + h.h), e);
        if (!onBtn) { await at(e[0], e[1]); const s1 = await st(); if (s1.ph !== "stop" || s1.th !== s.th) bad(vp.n, `niveau ${s.lv} : toucher la sortie a réglé la roue (${s1.th}°, ${s1.ph})`); }
        // règle 1 : dans tout niveau de calcul (après le Toit), l'œil ne donne jamais le bon virage
        if (s.k) { const eye = await pg.evaluate(() => __g.api.eye()); eyeSeen++; const raw = await pg.evaluate(() => __g.api.eye(true)); if (Math.abs(((raw - s.want) % 360 + 540) % 360 - 180) < 15) bad(vp.n, `niveau ${s.lv}, ${s.node} : la flèche posée sur le rail qu'on voit (${raw.toFixed(0)}°) tombe à moins de 15° du vrai virage (${s.want}°)`); }
        if (step[0] === "triche") {
          const node = s.node;
          if (s.lock) { await tapHit("tag:0"); await pg.waitForTimeout(500); s = await st(); if (s.lock) bad(vp.n, `niveau ${s.lv} : le tag touché n'ouvre pas la flèche`); }
          for (let i = 0; i < step[1]; i++) {
            const eye = await pg.evaluate(() => __g.api.eye());
            await turn(eye);
            const r = await waitPh(["bail", "jump", "ride"], 4000);
            if (r.ph !== "bail") { bad(vp.n, `niveau ${s.lv} : LE TRICHEUR GAGNE (la flèche sur le rail qu'on voit, ${eye}°)`); break; }
            if (i === 0) await snap(`L${s.lv}-tricheur`);
            s = await waitPh(["stop"]);
            if (s.node !== node) bad(vp.n, `après la chute, on n'est pas revenu au même croisement (${s.node} au lieu de ${node})`);
            await pg.waitForTimeout(900);   // la phrase d'aide arrive après le « 30 DE TROP »
            s = await st();
            const painted = await pg.evaluate(() => __g.paint.length > 0);
            const hd = i === 0 && !painted ? await pg.waitForFunction(() => __g.hand && __g.hand.ty === "tap", null, {timeout: 2000}).then(() => "tap").catch(() => null) : null;
            // 1re aide : le tag pas encore lu → la main montre le tag ; lu → « SUIS LA PEINTURE »
            // (tag derrière soi, à la Ligne : le calcul « 120 + ? = 180 » est déjà écrit)
            if (i === 0 && painted && s.help !== "SUIS LA PEINTURE" && !/^\d+ \+ (\?|\d+) = \d+$/.test(s.help || "")) bad(vp.n, `niveau ${s.lv}, 1re chute : ni « SUIS LA PEINTURE » ni le calcul (${s.help})`);
            if (i === 0 && !painted && hd !== "tap") bad(vp.n, `niveau ${s.lv}, 1re chute sans avoir lu le tag : la main ne montre pas le tag (${hd})`);
            if (i === 0) await snap(`L${s.lv}-aide1`);
            if (i === 1) await snap(`L${s.lv}-aide2`);
            if (i < 3 && s.preset) bad(vp.n, `niveau ${s.lv} : la réponse est donnée après ${i + 1} chute(s) (on gagnerait sans calculer)`);
          }
          await check(`niveau ${s.lv}, après ${step[1]} chute(s)`, true);
          s = await st();
          if (step[1] >= 4) {
            if (s.th !== s.want || !s.preset) bad(vp.n, `après 4 essais, la roue n'est pas posée sur ${s.want} (elle est sur ${s.th})`);
            if (!(await txts()).some(t => /^PAS GRAVE/.test(t))) bad(vp.n, "réponse donnée sans « PAS GRAVE »");
            await snap(`L${s.lv}-aide`);
            // la bande « TES YEUX MENTENT » est partie (3 s)
            await pg.waitForFunction(() => __g.banA === 0, null, {timeout: 6000}).catch(() => bad(vp.n, "la bande du Glitch reste à l'écran"));
            await check(`niveau ${s.lv}, bande partie`, true);
            // un toucher sur la flèche (sans glisser) suffit pour sauter
            const k = await pg.evaluate(() => __g.api.knob()); await at(k[0], k[1]);
            const r = await waitPh(["jump", "ride", "exit"], 3000);
            if (!(await pg.evaluate(() => __g.helped))) bad(vp.n, "la sortie après la réponse donnée serait « PROPRE »");
          }
          continue;
        }
        if (step[0] === "tag") {
          if (s.lock) {   // la flèche attend le tag : pas de poignée, un toucher sur la flèche ne règle rien, la main montre le tag
            if (await pg.evaluate(() => __g.api.knob())) bad(vp.n, `niveau ${s.lv} : la flèche a une poignée avant que le tag soit lu`);
            const p = await pg.evaluate(() => __g.api.dialPoint(0)); await at(p[0], p[1]); await pg.waitForTimeout(250);
            const s1 = await st(); if (s1.th !== s.th || s1.ph !== "stop") bad(vp.n, `niveau ${s.lv} : la flèche bouge avant que le tag soit lu`);
            const hd = await pg.waitForFunction(() => __g.hand && __g.hand.ty === "tap", null, {timeout: 2000}).then(() => "tap").catch(() => null); if (hd !== "tap") bad(vp.n, `niveau ${s.lv} : la main ne montre pas le tag (${hd})`);
            await snap(`L${s.lv}-verrou`);
          } else if (s.q === 2 && !(await pg.evaluate(() => __g.paint.length))) bad(vp.n, `la Ligne (niveau ${s.lv}) : la flèche n'attend pas le tag`);
          if (!(await pg.evaluate(() => __g.paint.length))) await tapHit("tag:" + step[1]);   // (déjà lu à l'étape « triche » : on ne le retouche pas)
          await pg.waitForTimeout(300);
          const p = await pg.evaluate(() => __g.paint.length);
          if (!p) bad(vp.n, `niveau ${s.lv} : le tag touché ne peint pas la roue`);
          await pg.waitForTimeout(500);
          await check(`niveau ${s.lv}, tag peint`, true);
          await snap(`L${s.lv}-tag`);
          if (s.lv === 5) await pg.waitForFunction(() => __g.api.texts().some(t => t.s === "?"), null, {timeout: 2500}).catch(() => {});   // v6.2 : le « ? » arrive après la peinture et le 180
          if (s.lv === 5 && !(await txts()).includes("?")) bad(vp.n, "Ligne 1 : le tag derrière toi est peint, mais la place vide n'a pas son « ? »");
          if (s.q === 2) {   // prototype 6 : le pourquoi du 180 se voit (le demi-tour « 180 ») et le calcul est écrit
            await pg.waitForFunction(() => __g.helpTxt && __g.api.texts().some(t => t.s === __g.helpTxt), null, {timeout: 3000}).catch(() => {});   // (après une chute, l'écart s'écrit d'abord)
            const tx = await txts(), h = (await st()).help || "";
            if (!tx.includes("180")) bad(vp.n, `la Ligne (niveau ${s.lv}) : le tag est peint, mais le demi-tour « 180 » ne se voit pas`);
            if (!/^\d+ \+ (\?|\d+) = \d+$/.test(h) || !tx.includes(h)) bad(vp.n, `la Ligne (niveau ${s.lv}) : le calcul « … + ? = 180 » n'est pas écrit (${h})`);
          }
          s = await st();
          await turn(s.want);
          continue;
        }
        if (s.want !== step[0]) bad(vp.n, `niveau ${s.lv} : le virage attendu est ${s.want}, le test pensait ${step[0]}`);
        await turn(step[0]);
        if (s.k) {     // la ville se redresse un instant après un bon saut
          await pg.waitForFunction(() => __g.truth && __g.truth.b > 0.95 && Math.abs(__g.k) < 0.03, null, {timeout: 4000}).then(() => snap(`L${s.lv}-redressee`)).catch(() => bad(vp.n, `niveau ${s.lv} : la ville ne se redresse pas après le bon saut`));
        }
      }
      if (eyeSeen < 5) bad(vp.n, `le tricheur n'a été essayé que sur ${eyeSeen} arrêts des niveaux de calcul`);
      if (calm) { const fx = await pg.evaluate(() => ({sh: __g.shake, parts: __g.parts.length})); if (fx.sh || fx.parts) bad(vp.n, "« Moins d'effets » laisse des secousses ou des étincelles"); }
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
        const m0 = await pg.evaluate(() => JSON.parse(localStorage.getItem("angles-180-v1") || "{}").calm);
        await pg.keyboard.press("m"); await pg.waitForTimeout(100);
        const m1 = await pg.evaluate(() => JSON.parse(localStorage.getItem("angles-180-v1") || "{}").calm);
        if (m1 === m0 || typeof m1 !== "boolean") bad(vp.n, "clavier : M ne change pas « Moins d'effets »");
        await pg.keyboard.press("m");
        await pg.keyboard.press("Enter");
        let s = await waitPh(["stop"]);
        for (let i = 0; i < 18; i++) await pg.keyboard.press("ArrowLeft");
        s = await st(); if (s.th !== 180) bad(vp.n, `clavier : 18 flèches donnent ${s.th}, pas 180`);
        await pg.keyboard.press("Enter");
        s = await waitPh(["stop"]);
        for (let i = 0; i < 6; i++) await pg.keyboard.press("ArrowRight");
        await pg.keyboard.press("Enter");
        await pg.waitForFunction(() => __g.lv === 1, null, {timeout: 8000}).catch(() => bad(vp.n, "clavier : le 1er niveau ne se finit pas"));
        // une sauvegarde du prototype 3 (niveau 4 = la Ligne) : reprise au même endroit, décalée d'un cran
        await pg.evaluate(() => localStorage.setItem("angles-180-v1", JSON.stringify({lv: 4, cans: ["1:0", "4:0"], board: 1, mute: false, done: false})));
        await pg.reload(); await pg.waitForTimeout(400);
        const g = await pg.evaluate(() => ({lv: __g.lv}));
        if (g.lv !== 5) bad(vp.n, `sauvegarde du prototype 3 : niveau ${g.lv} au lieu de 5 (la Ligne)`);
        // une sauvegarde du prototype 4 (niveau 6 = la Ligne 2) : un cran plus loin
        await pg.evaluate(() => localStorage.setItem("angles-180-v1", JSON.stringify({lv: 6, cans: ["5:0"], board: 1, mute: false, done: false, v: 4})));
        await pg.reload(); await pg.waitForTimeout(400);
        const g4 = await pg.evaluate(() => ({lv: __g.lv, cans: SAVE.cans}));
        if (g4.lv !== 7 || g4.cans[0] !== "6:0") bad(vp.n, `sauvegarde du prototype 4 : niveau ${g4.lv} au lieu de 7, bombes ${g4.cans}`);
      }
    } catch (e) { if (e.message !== "bloqué") bad(vp.n, e.message); }
    if (errs.length) bad(vp.n, "erreurs JS : " + errs.join(" | "));
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(fails ? `180 : ${fails} PROBLÈME(S)` : "180 : TOUT VA BIEN");
  process.exit(fails ? 1 : 0);
})();
