/* Le robot du placement (v11.6, demande de l'adulte du 15 décembre : « aucun nombre ni aucun tag à la mauvaise place, nulle part »).
   NODE_PATH=… node pour-tous/tests/placement.js [414|320|896couche|360|1280] [nombre de figures par sorte, 30 par défaut]
   Il fabrique des milliers de figures (chaque chapitre, chaque sorte de niveau, chaque taille d'écran), plus l'animation de chaque règle,
   et revérifie chacune avec SES PROPRES mesures (pas celles du jeu) :
   - chaque nombre (ou « ? ») : nettement plus près de son sommet que de tout autre point, plus près de son arc que de tout autre arc,
     à 44 px au plus de son arc, son arc jamais sous l'anneau du rapporteur ;
   - chaque lettre : nettement plus près de son point ; chaque nom de ligne : nettement plus près de sa ligne ;
   - aucun texte sur un autre ;
   - le calcul tagué après une réussite : plus près de son sommet que de tout autre point.
   Réponse : « PLACEMENT : TOUT VA BIEN » ou la liste des figures fautives. */
const { chromium } = require("playwright"); const path = require("path");
const size = process.argv[2] || "414", N = +(process.argv[3] || 30);
const VP = { "414": [414, 896], "320": [320, 568], "896couche": [896, 414], "360": [360, 640], "1280": [1280, 720] }[size];
const file = path.resolve(__dirname, "..", "jeu180-v11.html");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] } });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto("file:///" + file.replace(/\\/g, "/") + "?seed=11"); await p.waitForTimeout(400);
  const r = await p.evaluate(N => {
    const hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const sd = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l)); return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy); };
    const m2 = a => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const toArc = (q, l) => { const a = Math.atan2(q[1] - l.p[1], q[0] - l.p[0]); if (m2(l.sa - a) <= l.sw + 1e-6) return Math.abs(hyp(q, l.p) - l.ra);
      return Math.min(...[l.sa, l.sa - l.sw].map(t => hyp(q, [l.p[0] + Math.cos(t) * l.ra, l.p[1] + Math.sin(t) * l.ra]))); };
    const over = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
    function check(L, ringV, R) {
      const o = [], VS = L.VS;
      L.labs.forEach(l => {
        const d0 = hyp(l.c, l.p), u = [(l.c[0] - l.p[0]) / (d0 || 1), (l.c[1] - l.p[1]) / (d0 || 1)], he = Math.abs(u[0]) * l.b.w / 2 + Math.abs(u[1]) * l.b.h / 2;
        if (VS.some((q, j) => j !== l.v && hyp(l.c, q) < 1.12 * d0)) o.push(l.s + " presque aussi près d'un autre point");
        if (d0 - he - l.ra > 44) o.push(l.s + " loin de son arc");
        const own = toArc(l.c, l); if (L.labs.some(m => m !== l && toArc(l.c, m) < own - 0.5)) o.push(l.s + " plus près d'un autre arc");
        if (ringV === l.v && l.ra > R - 12 && l.ra < R + 24) o.push("l'arc de " + l.s + " sous l'anneau");
      });
      (L.letters || []).forEach(t => { const P = t.v !== undefined ? VS[t.v] : t.mark; if (!P) return; const d0 = hyp(t.c, P);
        if (VS.some(q => hyp(q, P) > 3 && hyp(t.c, q) < 1.12 * d0)) o.push("la lettre " + t.s + " presque aussi près d'un autre point"); });
      (L.lnames || []).forEach(n => { const sg = L.segs[n.ti]; if (!sg) return; const d0 = sd(n.c, sg.A, sg.B);
        if (L.segs.some(q => q && q !== sg && sd(n.c, q.A, q.B) < 1.12 * d0)) o.push("le nom " + n.s + " presque aussi près d'une autre ligne"); });
      const bx = L.labs.map(l => [l.s, l.b]).concat((L.letters || []).map(l => [l.s, l.b]), (L.lnames || []).map(l => [l.s, l.b]), L.chip ? [[L.chip.s, L.chip.b]] : []);
      for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) if (over(bx[i][1], bx[j][1])) o.push(bx[i][0] + " sur " + bx[j][0]);
      return o;
    }
    const res = { figs: 0, sprays: 0, demos: 0, bad: [], notOk: 0, ms: 0 }; const t0 = performance.now();
    const note = (where, o) => { if (o.length && res.bad.length < 40) res.bad.push(where + " : " + o.join(" ; ")); if (o.length) res.badN = (res.badN || 0) + 1; };
    for (const c of CH) {
      for (const k of ["aide1", "aide2", "libre", "mur", "feuille", "train"]) {
        const nd = k === "train" ? 1 : c.spec[k].length;
        for (let i = 0; i < N; i++) for (let d = 0; d < nd; d++) {
          const lv = genLevel(k, d, c); if (!lv) continue; res.figs++;
          if (!lv.L.ok) { res.notOk++; note(c.id + " " + k + ":" + d, ["figure refusée par le jeu et montrée quand même : " + lv.L.iss.join(", ")]); continue; }
          note(c.id + " " + k + ":" + d, check(lv.L, k === "mur" ? -1 : lv.v, rapR(k)));
          if (i % 3 === 0 && k !== "mur") {   // le calcul tagué après la réussite
            G.lv = lv; G.sprays = []; addSpray(lv.ps.length ? lv.ps.join(" + ") + " = " + lv.want : c.spray + lv.want + "°"); res.sprays++; if (!G.sprays[0]) res.noTag = (res.noTag || 0) + 1;
            const s = G.sprays[0] || { x: lv.L.VS[lv.v][0], y: lv.L.VS[lv.v][1], s: "" }, P = lv.L.VS[lv.v], d0 = hyp([s.x, s.y], P);   // pas de place nette : le jeu ne l'écrit pas
            if (lv.L.VS.some((q, j) => j !== lv.v && hyp([s.x, s.y], q) <= d0)) note(c.id + " " + k + ":" + d + " tag", ["le calcul « " + s.s + " » plus près d'un autre point que du sien"]);
          }
        }
      }
      G.ch = c; startVoir(); res.demos++; const L = G.demo.L;   // l'animation de la règle
      if (!L.ok) note(c.id + " règle", ["figure de l'animation refusée : " + L.iss.join(", ")]); else note(c.id + " règle", check(L, -1, 0));
    }
    res.ms = Math.round(performance.now() - t0); return res;
  }, N);
  console.log(size + " : " + r.figs + " figures, " + r.sprays + " calculs tagués (" + (r.noTag || 0) + " sans place nette, pas écrits), " + r.demos + " animations, " + (r.ms / 1000).toFixed(0) + " s");
  r.bad.forEach(x => console.log("  " + x));
  errs.forEach(e => console.log("  erreur : " + e));
  console.log(!r.bad.length && !errs.length && r.figs > 1000 ? "PLACEMENT : TOUT VA BIEN" : "PLACEMENT : À REVOIR (" + (r.badN || 0) + " figure(s))");
  await b.close();
})();
