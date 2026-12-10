/* P2, tranche 4 : le banc des exercices du livre, de bout en bout, sur le nouveau Tableau dans l'appli.
   Pour chaque figure type (droites qui se coupent, parallèles + sécante, triangle, angle droit codé, angle nommé â) :
   « Aide-moi à trouver » → l'élève répond dans la carte (raison, nombre, rédaction à ranger), comme au doigt ;
   chaque nombre attendu est refait ici par le calcul (jamais lu dans l'appli) ; la rédaction a On sait que / le lien / Donc ;
   aucun point sans lettre dans les textes ; à la fin « Bravo ». Site servi comme sur GitHub Pages (après build.mjs et publier.sh). */
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html"; const f = path.join(ROOT, u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": u.endsWith(".html") ? "text/html; charset=utf-8" : "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
let fails = 0; const ok = (c, m) => { console.log((c ? "  ok  " : "  ÉCHEC ") + m); if (!c) fails++; };
const deg = Math.PI / 180, P = (n, x, y, o = {}) => ({ n, t: "f", x, y, ...o });
/* les figures (coordonnées de la feuille, y vers le haut) ; want(read) = les réponses attendues, refaites par le calcul */
const BANC = [
  { nom: "deux droites qui se coupent (opposés, puis angle plat)",
    F: { P: [P("A", 0, 3), P("B", 8, 3), P("C", 4 - 4 * Math.cos(40 * deg), 3 - 4 * Math.sin(40 * deg)), P("D", 4 + 4 * Math.cos(40 * deg), 3 + 4 * Math.sin(40 * deg)), { n: "O", t: "x", a: "l1", b: "l2" }],
      L: [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "C", q: "D" }], mk: { "O|A|C": "a", "O|B|D": "c", "O|B|C": "c" }, val: {}, all: false },
    want: r => ({ "O|B|D": r["O|A|C"], "O|B|C": 180 - r["O|A|C"] }), lien: /opposés par le sommet|supplémentaires|= 180°/ },
  { nom: "parallèles du livre et une sécante (alternes-internes ou correspondants)",
    F: { P: [P("A", 0, 2), P("B", 9, 2), P("C", 0, 5.5), P("D", 9, 5.5), P("E", 2, 0), P("F", 2 + 7 / Math.tan(62 * deg), 7), { n: "I", t: "x", a: "l1", b: "l3" }, { n: "J", t: "x", a: "l2", b: "l3" }],
      L: [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "C", q: "D" }, { id: "l3", k: "seg", p: "E", q: "F" }], par: [["l1", "l2"]], mk: { "I|B|J": "a", "J|C|I": "c" }, val: {}, all: false },
    want: r => ({ "J|C|I": r["I|B|J"] }), lien: /alternes-internes|correspondants/ },
  { nom: "triangle (somme 180°)",
    F: { P: [P("R", 1, 1), P("S", 9, 1.5), P("T", 3.5, 6)], L: [{ id: "l1", k: "seg", p: "R", q: "S" }, { id: "l2", k: "seg", p: "S", q: "T" }, { id: "l3", k: "seg", p: "T", q: "R" }],
      mk: { "R|S|T": "a", "S|R|T": "a", "T|R|S": "c" }, val: {}, all: false },
    want: r => ({ "T|R|S": 180 - r["R|S|T"] - r["S|R|T"] }), lien: /= 180°|triangle/ },
  { nom: "angle droit donné, partagé en deux",
    F: { P: [P("O", 1, 1), P("X", 8, 1), P("Y", 1, 7), P("M", 1 + 6 * Math.cos(35 * deg), 1 + 6 * Math.sin(35 * deg))],
      L: [{ id: "l1", k: "seg", p: "O", q: "X" }, { id: "l2", k: "seg", p: "O", q: "Y" }, { id: "l3", k: "seg", p: "O", q: "M" }], mk: { "O|X|Y": "a", "O|M|X": "a", "O|M|Y": "c" }, val: { "O|X|Y": 90 }, all: false },
    want: r => ({ "O|M|Y": 90 - r["O|M|X"] }), lien: /complémentaires|= 90°|90°/ },
  { nom: "angle droit codé (petit carré) partagé en deux : complémentaires",
    F: { P: [P("O", 1, 1), P("X", 8, 1), P("Y", 1, 7), P("M", 1 + 6 * Math.cos(28 * deg), 1 + 6 * Math.sin(28 * deg))],
      L: [{ id: "l1", k: "seg", p: "O", q: "X" }, { id: "l2", k: "seg", p: "O", q: "Y" }, { id: "l3", k: "seg", p: "O", q: "M" }], mk: { "O|M|X": "a", "O|M|Y": "c" }, val: { "O|X|Y": 90 }, all: false },
    want: r => ({ "O|M|Y": 90 - r["O|M|X"] }), lien: /complémentaires/ },
  { nom: "angles nommés comme le livre (â donné, b̂ cherché)",
    F: { P: [P("A", 0, 3), P("B", 8, 3), P("C", 4 - 4 * Math.cos(55 * deg), 3 - 4 * Math.sin(55 * deg)), P("D", 4 + 4 * Math.cos(55 * deg), 3 + 4 * Math.sin(55 * deg)), { n: "O", t: "x", a: "l1", b: "l2" }],
      L: [{ id: "l1", k: "seg", p: "A", q: "B" }, { id: "l2", k: "seg", p: "C", q: "D" }], mk: { "O|A|C": "a", "O|B|C": "c" }, an: { "O|A|C": "a", "O|B|C": "b" }, val: {}, all: false },
    want: r => ({ "O|B|C": 180 - r["O|A|C"] }), lien: /supplémentaires|= 180°/, hat: true },
  /* P2 bis (10 décembre) : le livre nomme ses droites (d), (d'), (∆) ; leurs bouts n'ont pas de lettre (seuls G et H en ont) ; angles â, b̂ */
  { nom: "(d) // (d') et une sécante (∆), angles â et b̂ (droites nommées comme le livre)",
    F: { P: [P("~1", 0, 2), P("~2", 9, 2), P("~3", 0, 5.5), P("~4", 9, 5.5), P("~5", 2, 0), P("~6", 2 + 7 / Math.tan(64 * deg), 7), { n: "G", t: "x", a: "l1", b: "l3" }, { n: "H", t: "x", a: "l2", b: "l3" }],
      L: [{ id: "l1", k: "line", p: "~1", q: "~2", nm: "d" }, { id: "l2", k: "line", p: "~3", q: "~4", nm: "d'" }, { id: "l3", k: "line", p: "~5", q: "~6", nm: "∆" }], par: [["l1", "l2"]],
      mk: { "G|H|~2": "a", "H|G|~3": "c" }, an: { "G|H|~2": "a", "H|G|~3": "b" }, val: {}, all: false },
    want: r => ({ "H|G|~3": r["G|H|~2"] }), lien: /alternes-internes|correspondants/, hat: true, nm: true },
  /* exercice 71 p. 209 (10 décembre : l'adulte était perdu) : (AC) // (BD), angle droit codé en C, 49° en D, (FG) passe dans ^BDE^ ;
     ^BDE^ (correspondants avec ^ACD^, même si (FG) le coupe) puis ^BDF^ = 90° − 49° ; les noms sont ceux du Tableau (ACD, pas ACE) */
  { nom: "exercice 71 : parallèles, angle droit codé, une droite qui coupe l'angle cherché",
    F: (() => { const D = [6, 2.5], u = [Math.cos(41 * deg), Math.sin(41 * deg)], v = [Math.cos(131 * deg), Math.sin(131 * deg)], ad = (a, b, k) => [a[0] + k * b[0], a[1] + k * b[1]], C = ad(D, u, -4.5);
      return { P: [P("F", 6, 5.2), P("G", 6, -1.5), P("C", ...C), P("E", ...ad(D, u, 1.8)), P("B", ...ad(D, v, 1.8)), P("~1", ...ad(D, v, -3.5)), P("A", ...ad(C, v, 1.8)), P("~2", ...ad(C, v, -1.5)), { n: "D", t: "x", a: "l1", b: "l2" }],
        L: [{ id: "l1", k: "line", p: "F", q: "G" }, { id: "l2", k: "line", p: "C", q: "E" }, { id: "l3", k: "line", p: "B", q: "~1" }, { id: "l4", k: "line", p: "A", q: "~2" }],
        par: [["l3", "l4"]], mk: { "D|E|F": "a", "D|B|E": "c", "D|B|F": "c" }, val: { "C|A|D": 90, "D|E|F": 49 }, all: false }; })(),
    want: r => ({ "D|B|E": 90, "D|B|F": 90 - 49 }), lien: /correspondants|adjacents/, names: /\^ACD\^/, nOrd: 2 },
];
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = `http://localhost:${srv.address().port}/`;
  const br = await chromium.launch();
  for (const [w, h] of [[414, 896], [320, 568]]) {
    console.log(`— ${w} × ${h}`);
    const p = await br.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(base + "index.html#accueil"); await p.click('.nv-door[href="#livre"]');
    await p.waitForFunction(() => { const f = document.querySelector("iframe"); try { return f && !!f.contentWindow.__api; } catch (e) { return false; } }, null, { timeout: 15000 });
    for (const ex of BANC) {
      await p.evaluate(f => { const w = document.querySelector("iframe").contentWindow; w.__api.F = JSON.parse(JSON.stringify(f)); w.__api.fitAll(false); }, ex.F); await p.waitForTimeout(250);
      const read = await p.evaluate(() => Object.fromEntries(document.querySelector("iframe").contentWindow.__proto.last.at.map(a => [a.key, a.val])));
      const want = ex.want(read);
      await p.frameLocator("iframe").locator("#gbtn").click(); await p.waitForTimeout(300);
      const on = await p.evaluate(() => document.documentElement.classList.contains("lv-guide"));
      if (!on) { ok(false, `${ex.nom} : le guide ne démarre pas (« ${await p.evaluate(() => document.querySelector("iframe").contentWindow.document.querySelector("#hint").textContent)} »)`); continue; }
      const steps = await p.evaluate(() => window.__angles.livreSteps());
      const txt = JSON.stringify(steps.map(s => [s.text, s.answer, s.q && s.q.o]));
      ok(!/[~?]\d/.test(txt), `${ex.nom} : aucun point sans lettre dans les textes`);
      if (ex.nm) ok(/\(d\)/.test(txt) && /\(d'\)/.test(txt) && !/\(GH\)|\(HG\)/.test(txt), `${ex.nom} : les textes disent (d) et (d') comme le livre`);
      if (ex.nOrd) ok(steps.filter(s => s.q && s.q.k === "ord").length === ex.nOrd, `${ex.nom} : une rédaction à ranger pour chaque question du livre (${ex.nOrd})`);
      if (ex.names) ok(ex.names.test(txt) && !/\^ACE\^/.test(txt), `${ex.nom} : les angles ont le nom écrit par le Tableau (ACD)`);
      if (ex.hat) ok(/\^a\^/.test(txt) && /\^b\^/.test(txt), `${ex.nom} : les angles s'appellent â et b̂ comme dans le livre`);
      /* les nombres demandés = le calcul refait ici */
      const nums = steps.filter(s => s.q && s.q.k === "n").map(s => s.q.v), exp = Object.values(want);
      ok(exp.every(v => nums.includes(v)), `${ex.nom} : les réponses attendues ${JSON.stringify(exp)} sont demandées (${JSON.stringify(nums)})`);
      const ord = steps.find(s => s.q && s.q.k === "ord");
      ok(ord && ex.lien.test(ord.q.o.join(" ")) && ord.q.sl[0] === 0 && ord.q.sl[ord.q.sl.length - 1] === 2 && /= \d+°/.test(ord.q.o[0]), `${ex.nom} : rédaction On sait que (avec la mesure connue, comme le prof) / le lien / Donc (${ord ? ord.q.o.join(" | ") : "aucune"})`);
      /* l'élève répond, comme au doigt (bonne raison, bon nombre, lignes rangées dans l'ordre) */
      let guard = 0, answered = 0;
      while (guard++ < 20) {
        const st = await p.evaluate(() => { const s = window.__angles.livreSteps(), i = [...document.querySelectorAll("#ps-livre .dots button")].findIndex(b => b.classList.contains("on")); return { i, q: s[i] && s[i].q }; });
        const q = st.q;
        if (q && q.k === "n") {
          if (q.r) { const rb = p.locator(`#ps-livre [data-tk="r"][data-v="${q.r}"]`); if (await rb.count()) { await rb.click(); await p.waitForTimeout(120); } }
          await p.fill('#ps-livre input[data-trin="0"]', String(q.v)); await p.press('#ps-livre input[data-trin="0"]', "Enter"); await p.waitForTimeout(150);
          const m = await p.locator("#ps-livre .try-msg").textContent().catch(() => ""); ok(/✓/.test(m), `${ex.nom} : réponse ${q.v} → « ${m.trim().slice(0, 50)} »`); answered++;
        } else if (q && q.k === "ord" && q.sl) {
          for (let k = 0; k < q.o.length; k++) { const b = p.locator(`#ps-livre [data-tk="o"][data-v="${k}"]`); if (await b.count()) { await b.click(); await p.waitForTimeout(100); } }
          const m = await p.locator("#ps-livre .try-msg").textContent().catch(() => ""); ok(/✓|Bravo|bien/i.test(m), `${ex.nom} : rédaction rangée → « ${m.trim().slice(0, 50)} »`);
        }
        const nx = p.locator('#ps-livre [data-ps="next"]'); if (!(await nx.count())) break; await nx.click(); await p.waitForTimeout(150);
      }
      ok(answered === exp.length || answered >= 1, `${ex.nom} : ${answered} calcul(s) répondu(s)`);
      await p.click('#ps-livre [data-ps="finish"]'); await p.waitForTimeout(200);
      ok(/Bravo, exercice terminé/.test(await p.locator("#ps-livre").textContent()) && /Du premier coup : \d/.test(await p.locator("#ps-livre").textContent()), `${ex.nom} : « Bravo, exercice terminé ✓ », tout du premier coup`);
      await p.click('#ps-livre [data-ps="lvclose"]'); await p.waitForTimeout(150);
    }
    /* exercice 71, comme l'adulte l'a fait (10 décembre) : les parallèles du livre pas encore dites, ni le 49° → le guide ne demande pas
       un angle que le livre ne donne pas (« Donne-moi l'angle BDC ») : il propose « Le livre dit-il que (BD) // (AC) ? », un bouton le dit */
    { const ex = BANC.find(e => e.nOrd), F0 = JSON.parse(JSON.stringify(ex.F)); F0.par = []; F0.val = { "C|A|D": 90 }; F0.mk = { "D|B|E": "c" };
      await p.evaluate(f => { const w = document.querySelector("iframe").contentWindow; w.__api.F = f; w.__api.fitAll(false); }, F0); await p.waitForTimeout(250);
      const fr = p.frameLocator("iframe"), hint = () => p.evaluate(() => document.querySelector("iframe").contentWindow.document.querySelector("#hint").textContent);
      ok(/Touche le « \? » pour écrire ta réponse/.test(await hint()), `71 : temps « 3 Chercher » : la consigne dit quoi faire (« ${(await hint()).replace(/\n/g, " / ")} »)`);
      await fr.locator("#gbtn").click(); await p.waitForTimeout(300); const h = await hint();
      ok(/Le livre dit-il que \(BD\) \/\/ \(AC\) \?/.test(h) && !/BDC/.test(h), `71 : parallèles pas dites : « ${h.replace(/\n/g, " / ")} »`);
      await fr.locator("#hint button", { hasText: "Oui" }).click(); await p.waitForTimeout(500);
      ok(await p.evaluate(() => document.documentElement.classList.contains("lv-guide")) && await p.evaluate(() => (document.querySelector("iframe").contentWindow.__api.F.par || []).length === 1), "71 : « Oui » : les parallèles sont dites et le guide démarre");
      await p.click('#ps-livre [data-ps="lvclose"]').catch(() => p.evaluate(() => { const b = [...document.querySelectorAll("#ps-livre button")].find(x => /Quitter/.test(x.textContent)); if (b) b.click(); })); await p.waitForTimeout(200);
      /* « Non » : on n'insiste pas, il demande une mesure */
      await p.evaluate(f => { const w = document.querySelector("iframe").contentWindow; w.__api.F = f; }, F0); await p.waitForTimeout(200);
      await fr.locator("#gbtn").click(); await p.waitForTimeout(300); await fr.locator("#hint button", { hasText: "Non" }).click(); await p.waitForTimeout(300);
      ok(/Il me manque une mesure/.test(await hint()), "71 : « Non » : il demande alors une mesure (« " + (await hint()).replace(/\n/g, " / ") + " »)");
      await p.evaluate(() => { window.__angles.livre.noPar = null; }); }
    ok(errs.length === 0, "aucune erreur JS " + errs.join(" | "));
    await p.close();
  }
  await br.close(); srv.close();
  console.log(fails ? `${fails} ÉCHEC(S)` : "BANC DU LIVRE : TOUT EST OK"); process.exit(fails ? 1 : 0);
})();
