// Test du moteur de MIRAGE TD (lot L1), sans navigateur : node tests/mirage-moteur.js [N]
// - cartes générées : chaque « ? » se prouve avec les liens du monde, chaque mesure est refaite ;
// - aucun lien faux n'est accepté (même quand les nombres tombent pareil) ;
// - la rédaction suit le prof (On sait que / le lien / Donc, jamais « Or » ni « face à face ») ;
// - réglage : un bon joueur gagne, les seuls terrains donnés n'arrêtent pas plus de la moitié des illusions ;
// - même code = même carte ; même vague = même résultat.
const path = require("path");
const M = p => import(path.join(__dirname, "../mirage/src/moteur", p));
(async () => {
  const { genererCarte, CAMPAGNE, LIENS_MONDE, planModele, jouerPlan, seulsDonnes } = await M("generateur.js");
  const { etatDepart, resoudre } = await M("solveur.js");
  const { verifier, coups, relation } = await M("liens.js");
  const { rediger } = await M("preuve.js");
  const { versCode, depuisCode } = await M("code.js");
  const { Vague } = await M("vague.js");
  const N = +process.argv[2] || 2000;
  let fails = 0, cartes = 0, preuves = 0, refus = 0, piege = 0, mir = [0, 0];
  const bad = (m, ...x) => { fails++; if (fails < 30) console.log("ÉCHEC", m, ...x); };
  const t0 = Date.now();
  // 1. géométrie et preuves, sur N cartes sans réglage
  for (let i = 0; i < N; i++) {
    const monde = i % 7, modele = Math.floor(i / 7) % CAMPAGNE[monde].modeles.length, graine = 1 + Math.floor(i / 25);
    const g = genererCarte(monde, modele, graine, { sansReglage: true });
    if (!g) { bad("carte impossible", monde, modele, graine); continue; }
    cartes++;
    const { C, carteJeu } = g, links = LIENS_MONDE[monde], st0 = etatDepart(C, carteJeu.givens);
    const R = resoudre(C, st0, links);
    if (!R.tout) bad("un « ? » ne se prouve pas", carteJeu.code);
    for (const T of C.terrains) {
      if (st0.val[T] != null) continue;
      const s = C.sectors[T];
      if (Math.abs(s.dv - s.tv) >= 5) mir[0]++; mir[1]++;
      for (const m of R.preuves[T] || []) {
        preuves++;
        if (Math.abs(m.value - s.tv) > 1e-9) bad("mesure fausse", carteJeu.code, T, m.link, m.value, s.tv);
        const r = rediger(C, T, m, R.st.val);
        if (!r || !r.s || !r.d.length) bad("pas de rédaction", m.link);
        const txt = [r.s, r.o || "", ...r.d].join(" ");
        if (/\bOr\b|face à face/.test(txt)) bad("rédaction pas comme le prof", txt);
        if (!txt.includes(String(Math.round(m.value * 100) / 100).replace(".", ","))) bad("le résultat n'est pas écrit", txt);
      }
      // aucun lien faux : toute source connue, tout lien du monde ; accepté => la vraie mesure
      const known = Object.keys(R.st.val).filter(id => C.sectors[id] && id !== T && R.prof[id] < (R.prof[T] || 99));
      for (const link of links) for (const a of known) {
        const v = verifier(C, R.st, T, link, [a]);
        if (v.ok && Math.abs(v.value - s.tv) > 1e-9) bad("lien faux accepté", link, T, a);
        if (!v.ok) { refus++; if (!v.pourquoi) bad("refus sans pourquoi"); }
        // le piège : même nombre, mais pas le bon lien
        const rel = relation(C, T, a).r;
        if (Math.abs(C.sectors[a].tv - s.tv) < 1e-9 && (rel === "aucun" || rel === "sommet" || rel === "autre") && v.ok) bad("accepté parce que le nombre tombe pareil", link, T, a, rel);
        if (Math.abs(C.sectors[a].tv - s.tv) < 1e-9 && !v.ok) piege++;
      }
    }
  }
  console.log(`1. ${cartes} cartes, ${preuves} preuves refaites, ${refus} liens refusés (${piege} où le nombre tombait pareil), Mirage : ${Math.round(100 * mir[0] / mir[1])} % des « ? » dessinés à 5° ou plus de leur mesure (${Math.round((Date.now() - t0) / 1000)} s)`);
  // 2. réglage, sur les cartes de la campagne et des cartes défi
  const t1 = Date.now(); let reg = 0;
  for (let monde = 0; monde < 7; monde++) for (let modele = 0; modele < CAMPAGNE[monde].modeles.length; modele++) for (const graine of [1, 2, 3, 77, 4242]) {
    const g = genererCarte(monde, modele, graine);
    if (!g) { bad("carte non réglée", monde, modele, graine); continue; }
    reg++;
    const { C, carteJeu } = g;
    const j = jouerPlan(C, carteJeu, planModele(C, carteJeu, carteJeu.liens), carteJeu.hpk);
    if (j.vies < 7) bad("le bon joueur perd", carteJeu.code, j.vies);
    // un débutant (Bornes d'abord) gagne aussi : Noyau à 5 au monde 1, à 1 ensuite
    if (carteJeu.modele !== 0 || carteJeu.monde !== 0) { const jn = jouerPlan(C, carteJeu, planModele(C, carteJeu, carteJeu.liens, true), carteJeu.hpk); if (jn.vies < (carteJeu.monde <= 0 ? 5 : 1)) bad("le débutant perd", carteJeu.code, jn.vies); }
    const d = seulsDonnes(C, carteJeu);
    if (d > 0.5) bad("les terrains donnés suffisent", carteJeu.code, d);
    // même code = même carte
    const c = depuisCode(carteJeu.code);
    if (!c || c.monde !== monde || c.modele !== modele || c.graine !== graine) bad("code", carteJeu.code);
    const g2 = genererCarte(c.monde, c.modele, c.graine);
    if (JSON.stringify(g2.carteJeu) !== JSON.stringify(carteJeu)) bad("même code, autre carte", carteJeu.code);
    // même vague = même résultat
    const tours = carteJeu.givens.filter(id => C.sectors[id]).map(T => ({ T, link: "borne", coup: null }));
    const a = new Vague(C, carteJeu, tours, carteJeu.vagues[2], carteJeu.hpk).jusquauBout(), b = new Vague(C, carteJeu, tours, carteJeu.vagues[2], carteJeu.hpk).jusquauBout();
    if (JSON.stringify(a) !== JSON.stringify(b)) bad("vague pas reproductible");
  }
  console.log(`2. ${reg} cartes réglées : le bon joueur gagne, les données seules ne suffisent pas, même code = même carte (${Math.round((Date.now() - t1) / 1000)} s)`);
  if (versCode(5, 3, 123456) !== versCode(5, 3, 123456) || depuisCode("abc") !== null) bad("code");
  console.log(fails ? `${fails} ÉCHEC(S)` : "TOUT EST JUSTE");
  process.exit(fails ? 1 : 0);
})();
