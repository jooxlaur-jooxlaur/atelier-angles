/* Le robot de « la course » (essai, 16 décembre) : il joue toute la course comme un joueur, au doigt.
   NODE_PATH=… node pour-tous/tests/course.js <dossier> [414|320|896couche|360|1280|568couche] [vite]
   Il vérifie : aucune erreur ; textes ≥ 16 px et dans l'écran ; boutons ≥ 44 px et dans l'écran ;
   1er carrefour : le rider attend, la main montre le geste ; un cul-de-sac = chute, puis il repart du carrefour ;
   des choix tôt = BOOST ; le carrefour à trou : le rail qui s'enfonce dans le noir = chute, le nombre du panneau passe ;
   le Glitch (« le tricheur ») : viser le rail à l'œil DOIT tomber, puis le bras réglé sur le nombre passe ; la fin : ta bande entière. */
const { chromium } = require("playwright"); const path = require("path"), fs = require("fs");
const out = process.argv[2] || "captures-course", size = process.argv[3] || "414", vite = process.argv.includes("vite");
const VP = { "414": [414, 896], "320": [320, 568], "896couche": [896, 414], "360": [360, 640], "1280": [1280, 720], "568couche": [568, 320] }[size];
fs.mkdirSync(out, { recursive: true });
const file = path.resolve(__dirname, "..", "course-180.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = [], pbs = []; let n = 0;
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto("file:///" + file.replace(/\\/g, "/") + (vite ? "?vite" : "")); await p.waitForTimeout(400);
  const st = () => p.evaluate(() => api.st());
  const look = async nm => {   // une photo, et ce qui se lit sur l'écran
    n++; await p.screenshot({ path: `${out}/${String(n).padStart(2, "0")}-${nm}.png` });
    const r = await p.evaluate(([W, H]) => ({
      t: api.txt().filter(t => t.x < -1 || t.x + t.w > W + 1 || t.y < -1 || t.y + t.h > H + 1 || t.size < 15.9).map(t => t.s + " (" + Math.round(t.size) + " px)"),
      b: api.hits().filter(h => h.w < 44 || h.h < 44 || h.x < -1 || h.y < -1 || h.x + h.w > W + 1 || h.y + h.h > H + 1).map(h => h.id)
    }), VP);
    r.t.forEach(s => pbs.push(nm + " : texte hors écran ou trop petit : " + s)); r.b.forEach(s => pbs.push(nm + " : bouton trop petit ou hors écran : " + s));
  };
  const until = async (f, why, ms = 60000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await st(); if (f(s)) return s; await p.waitForTimeout(40); } throw new Error("bloqué : " + why + " " + JSON.stringify(await st())); };
  const wt = ms => p.waitForTimeout(vite ? ms / 3 : ms);
  const drag = async i => {   // poser le doigt vers le rail i, à l'œil, comme un joueur : il glisse en suivant l'écran qui bouge, puis le relève
    let [x, y] = await p.evaluate(i => api.exitXY(i, 0.8), i); await p.mouse.move(x, y); await p.mouse.down();
    for (let k = 0; k < 4; k++) { await p.waitForTimeout(40); [x, y] = await p.evaluate(i => api.exitXY(i, 0.8), i); await p.mouse.move(x, y); }
    await p.mouse.up();
  };
  try {
    await look("titre"); await p.mouse.click(VP[0] / 2, VP[1] / 2);
    await wt(1100); await look("histoire");
    let boosts = 0;
    for (let j = 0; j < 7; j++) {
      let s = await until(s => s.act === j, "carrefour " + (j + 1)); await wt(250);
      const ok = await p.evaluate(() => api.okIndex()), bad = ok === 0 ? 1 : 0;
      if (j === 0) {   // il attend sans choix ; la main ; un cul-de-sac
        s = await until(s => s.mode === "wait", "le rider attend"); await look("c1-attend");
        await drag(bad); s = await until(s => s.mode === "crash", "chute au cul-de-sac"); await wt(350); await look("c1-chute");
        if (!/CUL-DE-SAC/.test(s.msg || "")) pbs.push("c1 : la chute ne dit pas « CUL-DE-SAC » (" + s.msg + ")");
        s = await until(s => s.mode === "wait", "il repart du carrefour");
      }
      if (j === 5) {   // le trou : le rail qui s'enfonce dans le noir
        await drag(bad); s = await until(s => s.mode === "crash", "chute au trou"); await wt(300); await look("c6-trou");
        if (!/PANNEAU DISAIT 112/.test(s.msg || "")) pbs.push("c6 : la chute ne dit pas le nombre du panneau (" + s.msg + ")");
        await until(s => s.mode === "wait", "il repart du carrefour 6");
      }
      if (j === 6) {   // le Glitch, « le tricheur » : viser le rail à l'œil
        await wt(400); await look("c7-glitch"); await drag(ok);
        s = await st(); if (!s.choice || !s.choice.rail) pbs.push("c7 : à l'œil, le bras ne se pose pas sur le rail");
        const eye = s.choice && s.choice.th;
        s = await until(s => s.mode === "unwarp", "la ville se redresse"); await wt(500); await look("c7-redresse");
        s = await until(s => s.mode === "crash" || s.leg === 7, "le tricheur");
        if (s.leg === 7) pbs.push("c7 : LE TRICHEUR PASSE (l'œil a suffi au Glitch, à " + eye + "°)");
        else { await wt(450); await look("c7-yeux-mentent"); if (!s.ban) pbs.push("c7 : pas de « TES YEUX MENTENT »"); if (Math.abs(eye - 76) < 16) pbs.push("c7 : l'œil voit " + eye + "°, trop près de 76°"); }
        s = await until(s => s.mode === "wait", "le ré-essai"); await wt(600); await look("c7-reessai");
        if (!/76/.test(s.msg || "")) pbs.push("c7 : le ré-essai ne dit pas 76 (" + s.msg + ")");
        let g = 0; while (g++ < 300) { s = await st(); if (s.mode !== "wait") break; const cur = s.choice ? s.choice.sd * s.choice.th : 0; if (s.choice && s.choice.th === 76) { await p.waitForTimeout(60); continue; } await p.evaluate(id => api.press(id), Math.abs(cur) < 76 ? "plus" : "minus"); }
        await until(s => s.leg === 7, "le Glitch passe au nombre"); await wt(400); await look("c7-passe"); continue;
      }
      if (j >= 1 && j <= 3) await drag(ok); else { await wt(500); await drag(ok); }   // 2 à 4 : tôt (BOOST) ; 1, 5, 6 : plus tard
      const before = (await p.evaluate(() => api.JL())).length;
      await until(s => s.leg === j + 1, "carrefour " + (j + 1) + " passé"); await wt(200); await look(`c${j + 1}-apres`);
      const jl = await p.evaluate(() => api.JL()); const last = jl.slice(before).find(e => e.what === "carrefour" && e.ok); if (last && last.boost) boosts++;
    }
    if (boosts < 2) pbs.push("les choix tôt ne donnent pas le BOOST (" + boosts + ")");
    let s = await until(s => s.ph === "end", "la fin"); await wt(6500); await look("fin");
    if (s.crew !== 6) pbs.push("la fin : la bande compte " + s.crew + " riders au lieu de 6");
    const btn = (await p.evaluate(() => api.hits())).find(h => h.id === "again"); if (!btn) pbs.push("la fin : pas de bouton REJOUER");
    else { await p.mouse.click(btn.x + btn.w / 2, btn.y + btn.h / 2); await wt(300); s = await st(); if (s.ph !== "run" || s.leg !== 0 || s.crew !== 0) pbs.push("REJOUER ne repart pas du début"); }
  } catch (e) { pbs.push(String(e.message || e).slice(0, 300)); await p.screenshot({ path: `${out}/zz-bloque.png` }); }
  errs.forEach(e => pbs.push("erreur : " + e));
  console.log(n + " captures dans " + out);
  console.log(pbs.length ? "COURSE : À REVOIR\n- " + pbs.join("\n- ") : "COURSE : TOUT VA BIEN");
  await b.close(); process.exit(pbs.length ? 1 : 0);
})();
