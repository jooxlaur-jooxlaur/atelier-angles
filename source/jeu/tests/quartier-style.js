// « L'atelier du quartier », étape 2 (le style) : la page du guide de style, à 414 (iPhone XR), 320, 896 couché et 1024.
// Usage (depuis source/jeu/) : (cd quartier && node build.mjs) && NODE_PATH=$(npm root -g) node tests/quartier-style.js [dossier des captures]
// Doit finir par « STYLE : TOUT VA BIEN ». Puis regarder les captures.
// Il vérifie : rien ne déborde ni n'est coupé ; chacun se reconnaît en silhouette (mesuré : 2 silhouettes à la même hauteur
// ne se recouvrent jamais à plus de 80 %) ; les outils sont justes (2 rangées du rapporteur, croix au centre, centimètres de l'équerre,
// cadran de la scie, bulle du niveau, écrou au pivot de la sauterelle) ; Bolt a 13 expressions différentes, qui bougent, et s'arrêtent avec « Moins d'effets » ;
// les personnages respirent et clignent ; les mots (aucun qui juge, pas d'emoji, jamais un « ! » ou un « » » seul en début de ligne).
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const OUT = process.argv[2] || "/tmp/quartier-style";
fs.mkdirSync(OUT, { recursive: true });
const URL = "file://" + path.join(__dirname, "..", "..", "..", "jeu", "quartier-style.html");
let ok = 0; const err = [];
const check = (c, m) => { if (c) ok++; else { err.push(m); console.log("  ✗ " + m); } };
const SIZES = [["414", 414, 896], ["320", 320, 568], ["896couche", 896, 414], ["1024", 1024, 768]];
const SIL_MAX = .8;

(async () => {
  const W = await import(path.join(__dirname, "..", "quartier", "src", "words.js"));
  const b = await chromium.launch();
  for (const [n, w, h] of SIZES) {
    console.log("— " + n);
    const page = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const errs = []; page.on("pageerror", e => errs.push(e.message)); page.on("console", m => m.type() === "error" && errs.push(m.text()));
    await page.goto(URL); await page.waitForTimeout(250);
    check(!errs.length, `${n} : aucune erreur dans la page (${errs.join(" | ")})`);
    check(await page.evaluate(() => document.fonts.check("16px Lexend")), `${n} : la police Lexend est dans le fichier`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${n} : rien ne déborde sur le côté`);
    const counts = await page.evaluate(() => ({ pers: document.querySelectorAll(".pers-card").length, sil: document.querySelectorAll(".sil-card").length, bolt: document.querySelectorAll(".bolt-card").length, tool: document.querySelectorAll(".tool-card").length, decor: document.querySelectorAll(".decor-card").length, gram: document.querySelectorAll(".gram .card").length }));
    check(counts.pers === 11 && counts.sil === 11 && counts.bolt === 13 && counts.tool === 7 && counts.decor === 7 && counts.gram === 8, `${n} : toutes les planches sont là ${JSON.stringify(counts)}`);

    // Chaque dessin tient dans son cadre (rien de coupé), et le texte d'une carte ne passe ni sur le dessin ni sur un autre texte.
    const cut = await page.evaluate(() => {
      const bad = [];
      for (const c of document.querySelectorAll(".card")) {
        const s = c.querySelector("svg"); if (!s) continue;
        const vb = s.viewBox.baseVal, g = s.firstElementChild, bb = g.getBBox();
        const decor = c.classList.contains("decor-card");
        if (decor && !s.querySelector("[clip-path]")) bad.push(`${c.querySelector("h3").textContent} : le décor n'a pas de cadre (il déborde)`);
        if (!decor && (bb.x < vb.x - 1 || bb.y < vb.y - 1 || bb.x + bb.width > vb.x + vb.width + 1 || bb.y + bb.height > vb.y + vb.height + 1)) bad.push(`${c.querySelector("h3").textContent} : dessin coupé (${[bb.x, bb.y, bb.width, bb.height].map(Math.round)} dans ${[vb.x, vb.y, vb.width, vb.height]})`);
        const sr = s.getBoundingClientRect(), txt = [...c.querySelectorAll("h3,p,.pal")].map(e => e.getBoundingClientRect());
        for (const r of txt) if (r.top < sr.bottom - 1) bad.push(`${c.querySelector("h3").textContent} : texte sur le dessin`);
        for (let i = 0; i < txt.length; i++) for (let j = i + 1; j < txt.length; j++) { const a = txt[i], z = txt[j]; if (a.left < z.right - 1 && z.left < a.right - 1 && a.top < z.bottom - 1 && z.top < a.bottom - 1) bad.push(`${c.querySelector("h3").textContent} : 2 textes l'un sur l'autre`); }
        // Dans le dessin : un morceau qui porte un texte (pastille de mesure, mot « Ça ferme ») ne touche aucun autre morceau.
        if (c.closest(".gram")) { const parts = [...g.children].map(e => ({ t: !!(e.matches("text") || e.querySelector("text")), r: e.getBoundingClientRect() })); for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) { const a = parts[i], z = parts[j]; if ((a.t || z.t) && a.r.left < z.r.right + 1 && z.r.left < a.r.right + 1 && a.r.top < z.r.bottom + 1 && z.r.top < a.r.bottom + 1) bad.push(`${c.querySelector("h3").textContent} : 2 morceaux du dessin se touchent`); } }
        const cr = c.getBoundingClientRect(); for (const e of c.querySelectorAll("h3,p")) { const r = e.getBoundingClientRect(); if (r.right > cr.right + 1 || e.scrollWidth > e.clientWidth + 1) bad.push(`${c.querySelector("h3").textContent} : texte qui dépasse`); }
      }
      return bad;
    });
    check(!cut.length, `${n} : rien de coupé, aucun texte sur un autre (${cut.slice(0, 4).join(" ; ")})`);
    const small = await page.evaluate(() => [...document.querySelectorAll(".card p,.card h3,.sub,.lead,button")].filter(e => parseFloat(getComputedStyle(e).fontSize) < 15).length);
    check(small === 0, `${n} : textes de 15 px au moins (${small} plus petits)`);
    const btn = await page.$eval("#calme", e => e.getBoundingClientRect().height);
    check(btn >= 44, `${n} : le bouton « Moins d'effets » fait 44 px au moins (${btn})`);

    if (n === "414") {
      // Les silhouettes : chacune dessinée à la même hauteur (140 px), puis comparée à toutes les autres.
      const sil = await page.evaluate(async () => {
        const masks = [];
        for (const c of document.querySelectorAll(".sil-card")) {
          const s = c.querySelector("svg"), bb = s.firstElementChild.getBBox(), H = 140, sc = H / bb.height, w = Math.min(160, bb.width * sc);
          const cl = s.cloneNode(true); cl.setAttribute("xmlns", "http://www.w3.org/2000/svg"); cl.setAttribute("viewBox", `${bb.x} ${bb.y} ${bb.width} ${bb.height}`); cl.setAttribute("width", w); cl.setAttribute("height", H); cl.setAttribute("preserveAspectRatio", "xMidYMid meet");
          const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(cl.outerHTML); await img.decode();
          const cv = document.createElement("canvas"); cv.width = 160; cv.height = H; const x = cv.getContext("2d"); x.drawImage(img, (160 - w) / 2, 0, w, H);
          const d = x.getImageData(0, 0, 160, H).data, m = new Uint8Array(160 * H); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 100 ? 1 : 0;
          masks.push({ n: c.querySelector("h3").textContent, m, px: m.reduce((a, v) => a + v, 0) });
        }
        const pairs = [];
        for (let i = 0; i < masks.length; i++) for (let j = i + 1; j < masks.length; j++) { let I = 0, U = 0; const a = masks[i].m, z = masks[j].m; for (let k = 0; k < a.length; k++) { I += a[k] & z[k]; U += a[k] | z[k]; } pairs.push([masks[i].n, masks[j].n, I / U]); }
        pairs.sort((p, q) => q[2] - p[2]);
        return { pairs, empty: masks.filter(m => m.px < 500).map(m => m.n) };
      });
      check(!sil.empty.length, `les silhouettes ne sont pas vides (${sil.empty})`);
      console.log("    silhouettes les plus proches : " + sil.pairs.slice(0, 3).map(p => `${p[0]} / ${p[1]} ${(p[2] * 100).toFixed(0)} %`).join(", "));
      for (const [a, z, v] of sil.pairs) check(v < SIL_MAX, `silhouettes trop proches : ${a} et ${z} (${(v * 100).toFixed(0)} % en commun)`);

      // Les outils, justes.
      const t = await page.evaluate(() => {
        const R = {}, sv = c => document.querySelector(`.t-${c}`);
        const r = sv("rapporteur"), num = row => [...r.querySelectorAll(`[data-row="${row}"]`)].map(e => ({ n: +e.dataset.n, x: +e.getAttribute("x"), y: +e.getAttribute("y") }));
        const out = num("out"), inn = num("in");
        R.rows = [out.length, inn.length];
        R.out = out.find(o => o.n === 0).x < out.find(o => o.n === 180).x; R.inn = inn.find(o => o.n === 0).x > inn.find(o => o.n === 180).x;
        // le long d'une rangée, les nombres vont de 10 en 10, chacun à 10° du suivant (angle mesuré depuis la croix)
        const ang = o => (Math.atan2(-o.y, o.x) * 180) / Math.PI;
        const dd = (a, z) => Math.abs((((a - z) % 360) + 540) % 360 - 180);
        R.outStep = out.every(o => dd(ang(o), 180 - o.n) < .5); R.inStep = inn.every(o => dd(ang(o), o.n) < .5);
        R.ticks = (r.querySelector('[data-k="graduations"]').getAttribute("d").match(/M/g) || []).length;
        const cc = r.querySelector('[data-k="croix"] circle'); R.croix = Math.hypot(+cc.getAttribute("cx"), +cc.getAttribute("cy")) + (/M-10 0h20M0 -10v10/.test(r.querySelector('[data-k="croix"] path').getAttribute("d")) ? 0 : 9);
        const q = sv("equerre"), cm = [...q.querySelectorAll("[data-cm]")].map(e => [+e.dataset.cm, +e.getAttribute("x")]);
        R.cm = cm.every(([c, x], i) => c === i && Math.abs(x - c * 10) < .01) && cm.length >= 10;
        const pts = q.querySelector('[data-k="corps"]').getAttribute("d").match(/M0 0H(\d+(?:\.\d+)?)L0 (-?\d+(?:\.\d+)?)Z/);
        R.droit = !!pts; // le coin en 0,0, un bord sur x, l'autre sur y : un angle droit
        const dl = [...sv("scie").querySelectorAll("[data-dial]")].map(e => [+e.dataset.dial, +e.getAttribute("x"), e.textContent]);
        R.dial = dl.map(d => d[0]).join() === "-45,-30,-15,0,15,30,45" && dl.every(d => +d[2] === Math.abs(d[0])) && dl.every(([a, x]) => { const o = dl.find(e => e[0] === -a); return Math.abs(o[1] + x) < .5; });
        R.lame = !!sv("scie").querySelector('[data-k="lame"]') && !!sv("scie").querySelector('[data-k="poignee"]') && !!sv("scie").querySelector('[data-k="ginette"]');
        const fi = sv("niveau").querySelector('[data-k="fiole"]').getBBox(), bu = sv("niveau").querySelector('[data-k="bulle"]').getBBox();
        R.bulle = bu.x > fi.x && bu.x + bu.width < fi.x + fi.width && Math.abs(bu.x + bu.width / 2 - (fi.x + fi.width / 2)) < .5 && bu.width < 18;
        const ec = sv("sauterelle").querySelector('[data-k="ecrou"] circle'), lm = sv("sauterelle").querySelector('[data-k="lame"]').parentNode.getAttribute("transform");
        R.ecrou = +ec.getAttribute("cx") === 0 && +ec.getAttribute("cy") === 0 && /rotate\(-?[\d.]+ 0 0\)/.test(lm);
        R.metre = !!sv("metre") && !!sv("crayon").querySelector('[data-k="mine"]');
        return R;
      });
      check(t.rows[0] === 19 && t.rows[1] === 19, `rapporteur : 2 rangées de 19 nombres (${t.rows})`);
      check(t.out && t.inn, "rapporteur : une rangée part de 0 à gauche, l'autre de 0 à droite");
      check(t.outStep && t.inStep, "rapporteur : chaque nombre est à sa vraie place (10 en 10, vu depuis la croix)");
      check(t.ticks === 181, `rapporteur : un trait par degré, de 0 à 180 (${t.ticks})`);
      check(t.croix < .6, `rapporteur : la croix est au centre (${t.croix.toFixed(2)})`);
      check(t.cm && t.droit, "équerre : un angle droit au coin, les centimètres partent de 0 au coin, tous les 10");
      check(t.dial && t.lame, "scie à onglet : cadran 45 30 15 0 15 30 45 (symétrique), lame, poignée, Ginette");
      check(t.bulle, "niveau : la bulle au milieu de la fiole, entre les 2 traits");
      check(t.ecrou, "sauterelle : la lame tourne autour de l'écrou");
      check(t.metre, "mètre pliant et crayon de menuisier dessinés");

      // Les décors : ce qui fait reconnaître chaque lieu est dessiné.
      const keys = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll(".decor")].map(d => [d.getAttribute("class").split("d-")[1], [...new Set([...d.querySelectorAll("[data-k]")].map(e => e.dataset.k))]])));
      const NEED = { atelier: ["etabli", "vitrine", "escalier", "casquette", "coffre", "enseigne"], skatepark: ["rampe", "projecteur", "banc"], basket: ["panneau"], parc: ["chene", "barriere", "kiosque"], stade: ["gradins", "but", "projecteur"], marche: ["etal", "etal-sans-toit", "lampions"], quartier: ["atelier", "tilleul", "guirlande"] };
      for (const [d, ks] of Object.entries(NEED)) check(ks.every(k => (keys[d] || []).includes(k)), `décor ${d} : ${ks.join(", ")} (vu : ${keys[d]})`);
      // Le coffre de l'atelier a ses 5 molettes ; la casquette est au clou (histoire.md).
      check(await page.evaluate(() => document.querySelector('.d-atelier [data-k="coffre"]').querySelectorAll("circle").length === 5), "décor atelier : le coffre a 5 molettes");

      // Bolt : 13 visages tous différents ; le corps bouge ; tout s'arrête avec « Moins d'effets ».
      const bo = await page.evaluate(() => {
        const cards = [...document.querySelectorAll(".bolt-card .bolt")];
        const faces = cards.map(c => c.querySelector(".b-face").innerHTML + "|" + c.querySelector(".b-fx").innerHTML);
        const an = (x, sel) => { const b = document.querySelector(`.bolt-card .bolt.${x}`), e = sel ? b.querySelector(sel) : b; return e ? getComputedStyle(e).animationName : "?"; };
        const tr = (x, sel) => getComputedStyle(document.querySelector(`.bolt-card .bolt.${x} ${sel}`)).transform;
        return { n: cards.length, distinct: new Set(faces).size, anim: { peur: an("peur"), danse: an("danse"), surpris: an("surpris"), fier: an("fier", ".b-body"), innocent: an("innocent", ".b-light"), reflechit: an("reflechit", ".b-light"), vapeur: an("vapeur", ".b-steam circle"), amour: an("amour", ".b-hearts path"), dort: an("dort", ".b-z text"), oups: an("oups", ".b-drop") }, triste: tr("triste", ".b-ant"), eyes: getComputedStyle(document.querySelector(".pers .p-eyes")).animationName, up: getComputedStyle(document.querySelector(".pers .p-up")).animationName };
      });
      check(bo.n === 13 && bo.distinct === 13, `Bolt : 13 expressions, toutes différentes (${bo.distinct})`);
      for (const [x, a] of Object.entries(bo.anim)) check(a && a !== "none" && a !== "?", `Bolt « ${x} » : son corps ou son effet bouge (${a})`);
      check(bo.triste !== "none", "Bolt triste : l'antenne tombe");
      check(bo.eyes === "cligne" && bo.up === "p-souffle", `les personnages clignent des yeux et respirent (${bo.eyes}, ${bo.up})`);
      await page.click("#calme");
      const still = await page.evaluate(() => [...document.querySelectorAll(".bolt, .bolt *, .pers *")].filter(e => getComputedStyle(e).animationName !== "none").length);
      check(still === 0, `« Moins d'effets » arrête tout mouvement (${still} encore en mouvement)`);
      check(await page.$eval("#calme", e => e.getAttribute("aria-pressed")) === "true", "« Moins d'effets » dit qu'il est allumé");
      await page.click("#calme");

      // Les mots de la page.
      const txt = await page.evaluate(() => document.body.innerText);
      check(!W.judges(txt), `aucun mot qui juge (${W.judges(txt)})`);
      check(!/\p{Extended_Pictographic}/u.test(txt), "pas d'emoji");
      check(!/\bla r[eè]gle\b|\ble lien\b|contr[oô]le|score/i.test(txt), "pas de mot à 2 sens (« la règle », « le lien ») ni de contrôle ou de score");
      const bare = await page.evaluate(() => { const bad = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { if (t.parentElement.closest("svg,script,style")) continue; if (/ [!?:;»]|« /.test(t.nodeValue)) bad.push(t.nodeValue.trim().slice(0, 40)); } return bad; });
      check(!bare.length, `espaces insécables avant ! ? : ; » (${bare.slice(0, 3).join(" | ")})`);
    }
    for (const s of ["s-trait", "s-pers", "s-sil", "s-bolt", "s-outils", "s-lieux"]) { await page.emulateMedia({ reducedMotion: "reduce" }); const el = await page.$("#" + s); await el.screenshot({ path: path.join(OUT, `${n}-${s}.png`) }); }
    await page.close();
  }
  await b.close();
  console.log(err.length ? `STYLE : ${err.length} problème(s) sur ${ok + err.length}` : `STYLE : TOUT VA BIEN (${ok} vérifications)`);
  process.exit(err.length ? 1 : 0);
})();
