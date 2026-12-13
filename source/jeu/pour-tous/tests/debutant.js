/* Le robot débutant (v6.1, « 180 ») : il joue tout le tutoriel comme quelqu'un qui découvre le jeu.
   Il ne touche pas les tags de lui-même ; il vise d'abord ce que ses yeux voient, puis il recopie le nombre du tag
   (le raccourci qui ment, à la Ligne) ; il ne suit l'aide qu'ensuite ; à la réponse donnée, il touche la flèche.
   Le test vérifie qu'il n'est jamais perdu (règle n° 1) :
   - à chaque arrêt, sans rien toucher, une aide se voit en moins de 8 s (main, phrase d'aide, « PAS GRAVE ») ;
   - après chaque chute, une aide se voit en moins de 4 s ;
   - aucun croisement ne demande plus de 5 essais ;
   - le journal de partie (?journal) note ce qu'il a fait.
   Il photographie chaque écran et fait LA PLANCHE : planche-1.png, planche-2.png… (12 écrans par image, dans l'ordre),
   pour relire tout le tutoriel d'un coup d'œil. Le journal est écrit dans journal.txt.
   NODE_PATH=$(npm root -g) node pour-tous/tests/debutant.js [dossier] [414|320]
   CHROME=chemin/chrome.exe : un autre Chromium que celui de Playwright. */
const {chromium} = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const FILE = process.env.FILE || path.join(__dirname, "..", "..", "..", "..", "jeu", "angles-180.html");
const OUT = process.argv[2] || "/tmp/debutant";
const VP = process.argv[3] === "320" ? {n: "320", w: 320, h: 568} : {n: "414", w: 414, h: 896};
fs.mkdirSync(OUT, {recursive: true});
for (const f of fs.readdirSync(OUT)) if (/\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f));
let fails = 0;
const bad = m => { fails++; console.log(`  ✗ [débutant ${VP.n}] ${m}`); };

(async () => {
  const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html; charset=utf-8"); r.end(fs.readFileSync(FILE)); }).listen(0);
  const URL = `http://localhost:${srv.address().port}/?vite&journal`;
  const browser = await chromium.launch(process.env.CHROME ? {executablePath: process.env.CHROME} : {});
  const ctx = await browser.newContext({viewport: {width: VP.w, height: VP.h}, hasTouch: true, isMobile: true, deviceScaleFactor: 1});
  const pg = await ctx.newPage();
  const cdp = await ctx.newCDPSession(pg);
  const errs = []; pg.on("pageerror", e => errs.push(e.message));
  const shots = [];
  // chaque écran photographié est aussi relu : textes de 16 px au moins, jamais l'un sur l'autre, ni sur une bombe
  const snap = async name => {
    const f = `${String(shots.length + 1).padStart(3, "0")}-${name}.png`; await pg.screenshot({path: path.join(OUT, f)}); shots.push({f, name});
    const T = await pg.evaluate(() => __g.api.texts().map(t => ({...t}))), K = await pg.evaluate(() => __g.L && __g.ph !== "map" ? canAvoid().map(c => [c[0], c[1]]) : []);
    for (let i = 0; i < T.length; i++) {
      const a = T[i]; if (a.size < 15.9) bad(`${f} : « ${a.s} » en ${a.size.toFixed(1)} px`);
      for (const [x, y] of K) if (x > a.x - 8 && x < a.x + a.w + 8 && y > a.y - 10 && y < a.y + a.h + 10) bad(`${f} : « ${a.s} » sur une bombe ou un rider tombé`);
      for (let j = i + 1; j < T.length; j++) { const b = T[j], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (ox > 2 && oy > 2) bad(`${f} : « ${a.s} » sur « ${b.s} »`); }
    }
  };
  const st = () => pg.evaluate(() => ({ph: __g.ph, lv: __g.lv, name: __g.L && __g.L.name, node: __g.api.node(), want: __g.node ? __g.api.want() : null, th: __g.th, lock: locked(), preset: !!__g.preset,
    tag: (() => { const t = nodeTag(); return t ? {v: t.v, read: __g.paint.includes(t), i: __g.L.tags.indexOf(t)} : null; })()}));
  const waitPh = async (phs, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await st(); if (phs.includes(s.ph)) return s; await pg.waitForTimeout(40); } return st(); };
  const at = async (x, y) => { await pg.touchscreen.tap(x, y); await pg.waitForTimeout(60); };
  // une aide visible : la main, une phrase d'aide écrite, ou « PAS GRAVE »
  const guide = () => pg.evaluate(() => { const T = __g.api.texts(); if (__g.hand) return "main " + __g.hand.ty; if (__g.helpTxt && T.some(t => t.s === __g.helpTxt)) return __g.helpTxt; const p = T.find(t => /^PAS GRAVE/.test(t.s)); return p ? p.s : null; });
  const waitGuide = async ms => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const g = await guide(); if (g) return g; await pg.waitForTimeout(80); } return null; };
  const touch = (type, p) => cdp.send("Input.dispatchTouchEvent", {type, touchPoints: p ? [{x: p[0], y: p[1]}] : []});
  const turn = async th => {
    const k = await pg.evaluate(() => __g.api.knob()); if (!k) { bad("pas de poignée sur la flèche"); return; }
    const steps = await pg.evaluate(t => { const out = [], a = __g.th; for (let i = 1; i <= 6; i++) out.push(__g.api.dialPoint(a + (t - a) * i / 6)); return out; }, th);
    await touch("touchStart", k); for (const q of steps) { await touch("touchMove", q); await pg.waitForTimeout(30); }
    await snap(`glisse-${th}`); await touch("touchEnd");
  };

  await pg.goto(URL); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(500);
  await snap("titre"); await at(VP.w / 2, VP.h / 3);
  let guard = 0;
  while (guard++ < 60) {
    let s = await waitPh(["stop", "map"]);
    if (s.ph === "map") break;
    const where = `${s.name} (niveau ${s.lv + 1}), ${s.node}`;
    await pg.waitForTimeout(500); await snap(`L${s.lv + 1}-arrivee`);
    let n = 0;
    while (true) {
      s = await st();
      // il ne sait pas quoi faire : il attend, le jeu doit le guider
      if (n === 0) { const g = await waitGuide(8000); if (!g) bad(`${where} : à l'arrêt, rien ne guide en 8 s`); await snap(`L${s.lv + 1}-attend`); }
      s = await st();
      if (s.tag && !s.tag.read) {
        const h = await pg.evaluate(() => __g.hand && __g.hand.ty);
        if (h === "tap" || s.lock) { await pg.waitForTimeout(200); const hb = await pg.evaluate(i => __g.api.hits().find(h => h.id === "tag:" + i), s.tag.i); if (hb) { await at(hb.x + hb.w / 2, hb.y + hb.h / 2); await pg.waitForTimeout(700); await snap(`L${s.lv + 1}-tag-lu`); } }
        s = await st(); if (s.lock) { bad(`${where} : la flèche reste fermée après avoir suivi la main`); break; }
      }
      let th;
      if (s.preset) { const k = await pg.evaluate(() => __g.api.knob()); await snap(`L${s.lv + 1}-reponse-donnee`); await at(k[0], k[1]); }
      else {
        const eye = await pg.evaluate(() => __g.L.k ? __g.api.eye() : __g.api.want());
        const copy = s.tag && s.tag.read ? Math.sign(s.want || 1) * s.tag.v : eye;
        th = n === 0 ? eye : n === 1 ? copy : s.want;
        if (th === 0) th = s.want;
        await turn(th);
      }
      const r = await waitPh(["bail", "jump", "ride", "exit"], 5000);
      if (r.ph !== "bail") break;
      n++; await pg.waitForTimeout(300); await snap(`L${s.lv + 1}-chute${n}`);
      await waitPh(["stop"]);
      const g = await waitGuide(4000); if (!g) bad(`${where} : après la chute ${n}, rien ne dit quoi faire en 4 s`);
      await pg.waitForTimeout(600); await snap(`L${s.lv + 1}-aide${n}`);
      if (n > 5) { bad(`${where} : plus de 5 essais`); break; }
    }
  }
  const s = await st(); if (s.ph !== "map") bad(`le tutoriel ne finit pas (${s.ph}, niveau ${s.lv + 1})`);
  await snap("fin");
  // le journal de partie
  const J = await pg.evaluate(() => jText());
  fs.writeFileSync(path.join(OUT, "journal.txt"), J);
  for (const w of ["tag lu", "chute", "sortie propre", "LA LIGNE"]) if (!J.includes(w)) bad(`le journal ne dit pas « ${w} »`);
  await pg.evaluate(() => press("journal")); await pg.waitForTimeout(300);
  if (!(await pg.$("#jr textarea"))) bad("le bouton du journal n'ouvre rien");
  await snap("journal");
  if (errs.length) bad("erreurs JavaScript : " + errs.join(" | "));
  // la planche : 12 écrans par image, dans l'ordre
  const per = 12, cols = 4, cw = 260, ch = Math.round(cw * VP.h / VP.w);
  const pp = await browser.newPage({viewport: {width: cols * (cw + 12) + 12, height: 400}});
  for (let p = 0; p * per < shots.length; p++) {
    const part = shots.slice(p * per, (p + 1) * per);
    const html = `<body style="margin:0;background:#222;font:14px sans-serif;color:#fff;display:flex;flex-wrap:wrap;gap:12px;padding:12px;width:${cols * (cw + 12)}px">` +
      part.map(x => `<div style="width:${cw}px"><div>${x.f.replace(".png", "")}</div><img style="width:${cw}px;height:${ch}px;display:block" src="data:image/png;base64,${fs.readFileSync(path.join(OUT, x.f)).toString("base64")}"></div>`).join("") + "</body>";
    await pp.setContent(html); await pp.waitForTimeout(100);
    await pp.screenshot({path: path.join(OUT, `planche-${p + 1}.png`), fullPage: true});
  }
  console.log(`${shots.length} écrans, ${Math.ceil(shots.length / per)} planche(s), journal : ${J.split("\n").length} lignes`);
  console.log(fails ? `DÉBUTANT : ${fails} PROBLÈME(S)` : "DÉBUTANT : JAMAIS PERDU");
  await browser.close(); srv.close();
  process.exit(fails ? 1 : 0);
})();
