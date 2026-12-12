// Maquettes de la suite du « Chantier sous le toit » : chaque moment clé joué comme un joueur, avec des erreurs exprès.
// Usage (depuis source/jeu/, après bash publier.sh) : NODE_PATH=$(npm root -g) node tests/chantier-suite.js [dossier des captures]
// 414 au doigt (vrais glissés), 320 au doigt (touchers), 896 couché au doigt, 1024 à la souris et au clavier.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const OUT = process.argv[2] || "/tmp/chantier-suite";
fs.mkdirSync(OUT, { recursive: true });
const PUB = path.join(__dirname, "..", "..", "..", "jeu", "chantier-suite.html");
const FILE = process.env.FILE || (fs.existsSync(PUB) ? PUB : path.join(__dirname, "..", "chantier-suite.html"));
const URL = "file://" + FILE;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0; const err = []; const notes = new Set();
const check = (c, m) => { if (c) ok++; else if (!err.includes(m)) { err.push(m); console.log("  ✗ " + m); } };

const VPS = [
  { n: "414", w: 414, h: 896, touch: true, drag: "touch", saw: "drag", rm: false, shots: true },
  { n: "320", w: 320, h: 568, touch: true, drag: "tap", saw: "drag", rm: true, shots: true },
  { n: "896couche", w: 896, h: 414, touch: true, drag: "touch", saw: "taps", rm: true, shots: true },
  { n: "1024", w: 1024, h: 768, touch: false, drag: "mouse", saw: "keys", rm: false, shots: false }
];
/* Les maths de chaque coupe, refaites ici avec les nombres de l'énoncé */
const ANS = { 2: [180 - 53], 3: [90 - 37], 4: [67], 5: [130 / 2], 7: [60], 8: [180 - 118, 62 - 58], 9: [180 - 64] };

(async () => {
  const { judges, badStyle, wordCount, BUB_LONG } = await import("../quartier/src/words.js");
  const browser = await chromium.launch();
  for (const vp of VPS.filter(v => !process.env.VP || process.env.VP.split(",").includes(v.n))) {
    console.log(`— ${vp.n}`);
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, hasTouch: vp.touch, isMobile: vp.touch, reducedMotion: vp.rm ? "reduce" : "no-preference" });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", e => errs.push(e.message));
    page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    const cdp = vp.drag === "touch" ? await ctx.newCDPSession(page) : null;
    await page.goto(URL);
    await page.evaluate(() => localStorage.clear());
    await page.goto(URL);

    /* ---------- outils ---------- */
    const tapXY = async (x, y) => { if (vp.touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); await sleep(70); };
    async function tapSel(sel) {
      const b = await page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; });
      if (!b.w) throw new Error("invisible " + sel);
      await page.evaluate(sel => document.querySelector(sel).scrollIntoView({ block: "nearest" }), sel);
      const c = await page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      await tapXY(c.x, c.y);
    }
    // un point qui touche vraiment l'objet (pas seulement sa boîte), le plus près de son milieu
    const ptIn = id => page.evaluate(id => {
      const sel = `[data-tap="${id}"]`, e = document.querySelector(sel); if (!e) return null;
      const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, pts = [];
      for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) pts.push({ x: r.left + r.width * i / 12, y: r.top + r.height * j / 12 });
      pts.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy));
      for (const p of pts) { const h = document.elementFromPoint(p.x, p.y); if (h && h.closest(sel) === e) return p; }
      return null;
    }, id);
    async function tapId(id) { const p = await ptIn(id); check(!!p, `${vp.n} : « ${id} » ne se touche pas`); if (p) await tapXY(p.x, p.y); }
    const w2c = p => page.evaluate(p => window.__suite.w2c(p), p);
    async function dragPts(pts) {
      if (vp.drag === "mouse") { await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(p.x, p.y, { steps: 3 }); await page.mouse.up(); }
      else {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: pts[0].x, y: pts[0].y, id: 1 }] });
        for (const p of pts.slice(1)) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: p.x, y: p.y, id: 1 }] }); await sleep(16); }
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      }
      await sleep(450); // un vrai joueur lève le doigt puis vise ; un toucher 0,1 s après un glissé rapide est pris pour « arrêter le défilement »
    }
    const arc = async (c, r, a0, a1, n = 14) => { const out = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; out.push(await w2c({ x: c.x + r * Math.cos(a), y: c.y - r * Math.sin(a) })); } return out; };

    /* ---------- ce qui se voit : mots, tailles, bulle, textes du dessin ---------- */
    let bubMax = 0, nWaits = 0, calcs = 0;
    async function look(where) {
      const s = await page.evaluate(() => {
        const st = document.getElementById("stage"), b = document.getElementById("bub");
        const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const out = { panel: (document.getElementById("panel") || document.getElementById("app")).innerText, top: document.getElementById("ttl").textContent, over: document.documentElement.scrollWidth - innerWidth };
        out.small = [...document.querySelectorAll("#app button, #top button")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (Math.min(r.width, r.height) < 43.5); }).map(e => e.textContent.trim().slice(0, 20) || e.getAttribute("aria-label"));
        if (b && !b.hidden) {
          out.bub = b.textContent; const br = R(b), sr = R(st);
          out.bubIn = br.l >= sr.l - 1 && br.r <= sr.r + 1 && br.t >= sr.t - 1 && br.b <= sr.b + 1;
          out.cover = [...document.querySelectorAll("#sv .lab, #sv .ptl, #sv .lnm")].map(e => { const r = R(e); const ox = Math.min(r.r, br.r) - Math.max(r.l, br.l), oy = Math.min(r.b, br.b) - Math.max(r.t, br.t); return { s: e.textContent, k: ox > 0 && oy > 0 ? ox * oy / (r.w * r.h) : 0 }; }).filter(o => o.k > .3).map(o => o.s);
        }
        if (st) {
          const sr = R(st), ts = [...document.querySelectorAll("#sv .lab, #sv .ptl, #sv .lnm")].map(e => ({ s: e.textContent, r: R(e) })).filter(o => o.r.w);
          out.txt = [];
          ts.forEach((a, i) => {
            if (a.r.l < sr.l - 1 || a.r.r > sr.r + 1 || a.r.t < sr.t - 1 || a.r.b > sr.b + 1) out.txt.push("sort : " + a.s);
            ts.slice(i + 1).forEach(c => { const ox = Math.min(a.r.r, c.r.r) - Math.max(a.r.l, c.r.l), oy = Math.min(a.r.b, c.r.b) - Math.max(a.r.t, c.r.t); if (ox > 2 && oy > 2) out.txt.push(a.s + " sur " + c.s); });
          });
          const act = document.querySelector("#panel .b[data-b]:not(.alt)") || [...document.querySelectorAll("#panel [data-b]")].pop();
          if (act) { const r = R(act); out.act = { s: act.textContent, vis: r.b <= innerHeight + 1 && r.t >= 0 }; }
          out.cards = [...document.querySelectorAll("#panel .card")].filter(c => !c.querySelector('[data-b="next"]')).map(c => [...c.querySelectorAll(".t, :scope > p:not(.note)")].map(p => p.textContent).join(" "));
        }
        return out;
      });
      const all = (s.panel || "") + " " + (s.bub || "") + " " + s.top;
      const j = judges(all); check(!j, `${where} : un mot qui juge (« ${j} »)`);
      check(!badStyle(all), `${where} : « c'est pas »`);
      check(s.over <= 1, `${where} : la page déborde sur le côté (${s.over} px)`);
      check(!s.small.length, `${where} : trop petit à toucher : ${s.small.join(", ")}`);
      if (s.bub) {
        const n = wordCount(s.bub); bubMax = Math.max(bubMax, n);
        check(n <= BUB_LONG, `${where} : bulle de ${n} mots (« ${s.bub} »)`);
        check(s.bubIn, `${where} : la bulle sort du dessin`);
        // à 320 px, la figure est petite : la bulle peut cacher un moment une lettre de point, jamais un nombre ni un « ? »
        const hard = s.cover.filter(x => vp.n !== "320" || /[\d?]/.test(x));
        check(!hard.length, `${where} : la bulle « ${s.bub} » cache ${hard.join(", ")}`);
        s.cover.filter(x => !hard.includes(x)).forEach(x => notes.add(`${where.replace(/ \(.*\)/, "")} : la bulle cache la lettre ${x}`));
      }
      if (s.txt) check(!s.txt.length, `${where} : textes du dessin : ${s.txt.join(" ; ")}`);
      if (s.act) check(s.act.vis, `${where} : « ${s.act.s.trim()} » est sous l'écran`);
      (s.cards || []).forEach(t => { const n = wordCount(t), ph = (t.match(/[.!?](\s|$)/g) || []).length; check(n <= 32 && ph <= 4, `${where} : carte de ${n} mots, ${ph} phrases (« ${t.slice(0, 60)}… »)`); });
      // les calculs écrits sont justes
      for (const m of all.matchAll(/(\d+)°?((?:\s*[−+÷×]\s*\d+°?)+)\s*=\s*(\d+)°?/g)) {
        let v = +m[1]; for (const o of m[2].matchAll(/([−+÷×])\s*(\d+)/g)) { const x = +o[2]; v = o[1] === "−" ? v - x : o[1] === "+" ? v + x : o[1] === "÷" ? v / x : v * x; }
        check(v === +m[3], `${where} : calcul faux « ${m[0]} »`); calcs++;
      }
      return s;
    }
    let shotN = 0;
    const shot = async name => { if (vp.shots || /p1-|p7-|carte|chantier1|prog/.test(name)) await page.screenshot({ path: path.join(OUT, `${vp.n}-${name}.png`) }); shotN++; };

    /* ---------- les pages ---------- */
    await look(`${vp.n} carte`);
    await page.screenshot({ path: path.join(OUT, `${vp.n}-carte.png`), fullPage: true });
    for (let r = 1; r <= 9; r++) {
      await page.evaluate(r => window.__suite.go("room/" + r), r); await sleep(60);
      await look(`${vp.n} chantier ${r}`);
      if (vp.n === "414" || r === 1 || r === 7) await page.screenshot({ path: path.join(OUT, `${vp.n}-chantier${r}.png`), fullPage: true });
    }
    for (const h of ["prog", "fin"]) { await page.evaluate(h => window.__suite.go(h), h); await sleep(60); await look(`${vp.n} ${h}`); if (vp.n === "414") await page.screenshot({ path: path.join(OUT, `${vp.n}-${h}.png`), fullPage: true }); }
    // la carte s'ouvre en touchant une carte, le retour revient
    await page.evaluate(() => window.__suite.go("map")); await sleep(60);
    await tapSel('[data-go="room/4"]'); await sleep(80);
    check(/Le salon/.test(await page.textContent("#ttl")), `${vp.n} : toucher la carte 4 n'ouvre pas le salon`);
    await tapSel("#back"); await sleep(120);
    check(/la suite/.test(await page.textContent("#ttl")), `${vp.n} : le retour ne revient pas à la maison`);

    /* ---------- les 9 moments clés ---------- */
    for (let r = 1; r <= 9; r++) {
      if (process.env.ONLY && !process.env.ONLY.split(",").includes(String(r))) continue;
      await page.evaluate(r => window.__suite.go("room/" + r), r); await sleep(60);
      await tapSel(`[data-go="play/${r}"]`);
      let last = 0, sawN = 0, wrongOpt = 0, binN = 0, missDone = false, nameSeq = ["S", "R", "S", "T"], shots = 0, done = false, seenRe = false, cuts = [];
      for (let g = 0; g < 160 && !done; g++) {
        try { await page.waitForFunction(last => window.__w && window.__w.n > last, last, { timeout: 8000 }); }
        catch (e) { check(false, `${vp.n} p${r} : bloqué (rien n'attend le joueur), panneau : ${(await page.textContent("#panel")).slice(0, 80)}`); break; }
        await sleep(vp.rm ? 40 : 140);
        const w = await page.evaluate(() => window.__w); last = w.n; nWaits++;
        const where = `${vp.n} p${r} ${w.k}`;
        const s = await look(where);
        const take = async tag => { if (shots < 7) { shots++; await shot(`p${r}-${String(shots).padStart(2, "0")}-${tag}`); } };
        if (w.k === "btn") {
          const keys = await page.$$eval("#panel [data-b]", b => b.map(e => e.dataset.b));
          if (keys.includes("next")) {
            await take("fin");
            const sv = await page.evaluate(r => JSON.parse(localStorage.getItem("chantier-suite-v1") || "{}").done?.[r], r);
            check(sv === 1, `${vp.n} p${r} : le moment fini n'est pas gardé`);
            done = true; break;
          }
          if (w.pre === "bin:") {
            const fam = await page.evaluate(() => window.__fam);
            const est = /l'œil/.test(s.panel);
            if (!shots) await take("bacs");
            if (est) { await tapSel(`[data-b="bin:${binN++ === 2 ? (fam === "obtus" ? "aigu" : "obtus") : fam}"]`); }
            else if (binN++ === 0) { await tapSel(`[data-b="bin:${fam === "aigu" ? "obtus" : "aigu"}"]`); await sleep(80); const why = await page.textContent("#why"); if (process.env.DBG) console.log("DBG", JSON.stringify(why), await page.evaluate(() => { const e = document.querySelector('[data-b="bin:aigu"]'); const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [r.left, r.top, r.width, r.height, h && h.outerHTML.slice(0, 60), window.__w]; })); check(/Ici/.test(why), `${where} : un mauvais bac sans explication`); await look(where + " (mauvais bac)"); await take("mauvais-bac"); await tapSel(`[data-b="bin:${fam}"]`); }
            else await tapSel(`[data-b="bin:${fam}"]`);
          } else if (w.pre === "opt") {
            const oks = await page.evaluate(() => window.__stamp);
            if (!wrongOpt++) { const bad = oks.findIndex(o => !o); await tapSel(`[data-b="opt${bad}"]`); await sleep(80); const why = await page.textContent("#why"); check(why.length > 20, `${where} : un mauvais mot sans explication`); await look(where + " (mauvais mot)"); await take("tampon"); }
            await tapSel(`[data-b="opt${oks.indexOf(true)}"]`);
          } else {
            if (keys.includes("re") && !seenRe) { seenRe = true; await take("ca-penche"); }
            const k = keys.includes("flip") ? "flip" : keys[0];
            await tapSel(`[data-b="${k}"]`);
          }
        } else if (w.k === "saw") {
          const A = w.A; cuts.push(A);
          const plan = r === 2 ? [A - 9, A + 3, A + 20] : [w.cale ? A + 3 : A - 7];
          const want = sawN < plan.length ? plan[sawN] : A; sawN++;
          const cur = async () => parseInt(await page.textContent("#sawv"));
          let v = await cur();
          if (v !== want && vp.saw === "drag") {
            const b = await page.$eval("#sawprev", e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; });
            const dx = Math.max(-b.w / 2 + 4, Math.min(b.w / 2 - 4, (want - v) * 3));
            const pts = []; for (let i = 0; i <= 8; i++) pts.push({ x: b.x - dx / 2 + dx * i / 8, y: b.y });
            if (cdp) await dragPts(pts); else { await page.touchscreen.tap(b.x, b.y); const c2 = await ctx.newCDPSession(page); await c2.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: pts[0].x, y: pts[0].y }] }); for (const p of pts.slice(1)) await c2.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: p.x, y: p.y }] }); await c2.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await c2.detach(); await sleep(450); }
            v = await cur();
          }
          for (let i = 0; i < 80 && v !== want; i++) {
            if (vp.saw === "keys") await page.keyboard.press(v < want ? "ArrowRight" : "ArrowLeft");
            else await tapSel(`[data-st="${v < want ? 1 : -1}"]`);
            v = await cur();
          }
          check(v === want, `${where} : la scie ne se règle pas (${v} au lieu de ${want})`);
          if (sawN === 1) await take("scie");
          await tapSel('[data-b="cut"]');
        } else if (w.k === "tap") {
          let id = w.ids[0];
          if (w.ids.join() === "R,S,T") { id = nameSeq.shift() || "T"; if (shots < 7 && id === "S" && nameSeq.length === 2) await take("nommer"); }
          if (r === 9 && !missDone && w.ids.includes("sF")) { missDone = true; await tapId("sO"); await sleep(120); const t = await page.textContent("#bub"); check(/pas encore connu/.test(t), `${where} : toucher l'angle d'en face ne dit rien`); await look(where + " (en face)"); await take("en-face"); }
          await tapId(id);
        } else if (w.k === "eq") {
          if (shots < 7) await take("equerre");
          if (vp.drag === "tap") await tapId0("#eq");
          else { const a = await page.$eval("#eq", e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width * .3, y: r.top + r.height * .75 }; }); const b = await w2c(w.to); const pts = []; for (let i = 0; i <= 10; i++) pts.push({ x: a.x + (b.x - a.x) * i / 10, y: a.y + (b.y - a.y) * i / 10 }); await dragPts(pts); }
        } else if (w.k === "knob" || w.k === "fold") {
          if (shots < 7) await take(w.k);
          if (vp.drag === "tap") await tapId0(`[data-drag="${w.k}"]`);
          else await dragPts(await arc(w.c, w.r, w.a0, w.a1));
        } else if (w.k === "sau") {
          if (shots < 7) await take("sauterelle");
          if (vp.drag === "tap") await tapId0('[data-drag="sau"]');
          else { const pts = []; for (let i = 0; i <= 10; i++) pts.push(await w2c({ x: w.from.x + w.by.x * i / 10, y: w.from.y + w.by.y * i / 10 })); await dragPts(pts); }
        } else if (w.k === "flip") {
          if (vp.drag === "tap") await tapSel('[data-b="flip"]'); else await tapId0('[data-drag="sau"]');
        }
      }
      check(done, `${vp.n} p${r} : le moment clé ne va pas jusqu'au bout`);
      if (ANS[r]) check(JSON.stringify(cuts.filter((v, i, a) => a.indexOf(v) === i)) === JSON.stringify(ANS[r]), `${vp.n} p${r} : coupes ${cuts} au lieu de ${ANS[r]}`);
    }
    async function tapId0(sel) { const b = await page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); await tapXY(b.x, b.y); }

    // rejouer, puis quitter en plein moment clé : rien ne reste en route
    await page.evaluate(() => window.__suite.go("play/2")); await sleep(300);
    await tapSel("#back"); await sleep(200);
    check(/Le palier/.test(await page.textContent("#ttl")), `${vp.n} : quitter le moment clé ne revient pas au chantier`);
    check(await page.evaluate(() => !document.getElementById("bub")), `${vp.n} : la bulle reste après avoir quitté`);
    await page.reload(); await sleep(150);
    const gab = await page.evaluate(() => { window.__suite.go("map"); return [...document.querySelectorAll(".gab.bois")].length; });
    if (!process.env.ONLY) check(gab === 9, `${vp.n} : après rechargement, ${gab} gabarits en bois sur 9`);
    check(!errs.length, `${vp.n} : erreurs dans la page : ${errs.slice(0, 3).join(" | ")}`);
    console.log(`  ${nWaits} attentes jouées, bulle la plus longue : ${bubMax} mots, ${calcs} calculs relus`);
    await ctx.close();
  }
  await browser.close();
  if (notes.size) console.log("\nÀ savoir (pas une erreur) :\n  " + [...notes].join("\n  "));
  console.log(err.length ? `\nCHANTIER SUITE : ${err.length} PROBLÈME(S) (${ok} vérifications justes)` : `\nCHANTIER SUITE : TOUT VA BIEN (${ok} vérifications)`);
  process.exit(err.length ? 1 : 0);
})();
