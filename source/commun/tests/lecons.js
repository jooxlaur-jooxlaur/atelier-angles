/* #18 (retour du 10 décembre, photo de la tablette) : les cartes du sommaire des leçons et du lexique ne s'écrasent jamais.
   Les 2 applis, 6 largeurs : aucun titre ni texte qui dépasse de sa carte, colonne de texte d'au moins 160 px (sinon un mot par ligne).
   Depuis source/ : NODE_PATH=$(npm root -g) node commun/tests/lecons.js [angles|fractions] */
const { chromium } = require("playwright"); const path = require("path");
const APPS = { angles: "atelier-angles.html", fractions: "fractions/atelier-fractions.html" };
const which = process.argv[2] ? [process.argv[2]] : Object.keys(APPS);
let fails = 0; const ok = (c, m) => { console.log((c ? "  ok  " : "  ÉCHEC ") + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const app of which) for (const pg of ["sommaire", "lexique"]) for (const [w, h] of [[320, 568], [414, 896], [600, 960], [800, 1280], [1024, 768], [1280, 800]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto("file://" + path.resolve(__dirname, "../..", APPS[app]) + "#" + pg); await p.waitForTimeout(600);
    const r = await p.evaluate(pg => { const cards = [...document.querySelectorAll(`#m-${pg} a.lex, #m-${pg} .lex`)].filter(e => e.getClientRects().length);
      const bad = []; let minW = 1e9;
      for (const c of cards) { const t = c.querySelector("div"); if (!t) continue; const cw = t.getBoundingClientRect().width; minW = Math.min(minW, cw);
        for (const e of t.querySelectorAll("b, p")) if (e.scrollWidth > e.clientWidth + 1) bad.push(e.textContent.trim().slice(0, 24));
        const rc = c.getBoundingClientRect(), rt = t.getBoundingClientRect(); if (rt.right > rc.right + 1) bad.push("sort de la carte : " + t.textContent.trim().slice(0, 20)); }
      return { n: cards.length, bad, minW: Math.round(minW) }; }, pg);
    ok(r.n > 0 && !r.bad.length && r.minW >= 160, `${app} ${pg} ${w} px : ${r.n} cartes, texte large d'au moins ${r.minW} px${r.bad.length ? " ; dépasse : " + r.bad.slice(0, 3).join(" | ") : ""}`);
    await p.close();
  }
  await b.close(); console.log(fails ? `\n${fails} échec(s)` : "\nTout est bon."); process.exitCode = fails ? 1 : 0;
})();
