// Navigation commune (NAV) : accueil à 3 portes, barre du haut, « ‹ Retour » qui ramène à la page d'avant.
// Lancer depuis source/ : NODE_PATH=$(npm root -g) node commun/tests/nav.js angles   (ou fractions)
const { chromium } = require('playwright');
const path = require('path');
const app = process.argv[2] || 'angles';
const SRC = path.resolve(app === 'angles' ? 'atelier-angles.html' : 'fractions/atelier-fractions.html');
const U = 'file://' + SRC;
const LESSON = app === 'angles' ? 'adjacents' : 'egales', LESSON2 = app === 'angles' ? 'opposes' : 'comparer';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('ÉCHEC : ' + m); } };
(async () => {
  const b = await chromium.launch();
  for (const [W, H] of [[414, 896], [320, 568], [896, 414]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    await p.goto(U); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await p.goto(U + '#'); await p.reload(); await p.waitForTimeout(500);
    const st = () => p.evaluate(() => {
      const q = k => document.querySelector(`#tabs [data-nv="${k}"]`), vis = e => !!e && !e.hidden && e.getBoundingClientRect().width > 0;
      const sec = document.querySelector('main section.mod:not([hidden])');
      return { page: sec && sec.id, n: document.querySelectorAll('main section.mod:not([hidden])').length, back: vis(q('back')) ? q('back').querySelector('.nv-to').textContent : null,
        home: vis(q('home')), brand: vis(q('brand')), resume: vis(document.querySelector('.nv-resume-row')) ? document.querySelector('.nv-resume small').textContent : null, y: Math.round(scrollY),
        barTop: Math.round(document.getElementById('tabs').getBoundingClientRect().top) };
    });
    const tag = `[${app} ${W}×${H}]`;
    // 1. L'accueil : une phrase, 3 portes, « Pour l'adulte » fermé, rien d'autre à toucher
    let s = await st();
    ok(s.page === 'm-accueil' && s.n === 1, tag + ' on n\'arrive pas sur l\'accueil : ' + JSON.stringify(s));
    ok(!s.back && s.brand && !s.home && !s.resume, tag + ' barre de l\'accueil : ' + JSON.stringify(s));
    const acc = await p.evaluate(() => {
      const sec = document.getElementById('m-accueil');
      const T = [...document.querySelectorAll('#m-accueil a, #m-accueil button, #m-accueil summary, #tabs a, #tabs button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest('details:not([open]) > :not(summary)'); });
      return { doors: sec.querySelectorAll('.nv-door').length, open: !!sec.querySelector('details.nv-adult[open]'), touch: T.length, small: T.filter(e => e.getBoundingClientRect().height < 44).map(e => e.textContent.trim().slice(0, 20)),
        words: sec.innerText.split(/\s+/).filter(Boolean).length, over: document.documentElement.scrollWidth > innerWidth };
    });
    ok(acc.doors === 3 && !acc.open, tag + ' 3 portes, adulte fermé : ' + JSON.stringify(acc));
    ok(acc.touch <= 6, tag + ' plus de 6 choses à toucher sur l\'accueil : ' + acc.touch);
    ok(acc.small.length === 0, tag + ' cibles de moins de 44 px sur l\'accueil : ' + acc.small.join(', '));
    ok(acc.words <= 30, tag + ' trop de mots sur l\'accueil : ' + acc.words);
    ok(!acc.over, tag + ' l\'accueil déborde en largeur');
    // 2. Porte « leçon » → Leçons ; le retour dit « Accueil » et la maison n'est pas en double
    await p.click('.nv-door >> nth=1'); await p.waitForTimeout(300);
    s = await st();
    ok(s.page === 'm-sommaire' && s.back === 'Accueil' && !s.home, tag + ' Leçons : ' + JSON.stringify(s));
    // 3. Une leçon : retour = « Leçons », la maison est là
    await p.evaluate(h => { location.hash = '#' + h; }, LESSON); await p.waitForTimeout(400);
    s = await st();
    ok(s.page === 'm-' + LESSON && s.back === 'Leçons' && s.home, tag + ' leçon : ' + JSON.stringify(s));
    // 4. La barre reste en haut quand on descend
    await p.evaluate(() => scrollTo(0, 900)); await p.waitForTimeout(150);
    s = await st(); ok(s.barTop <= 1, tag + ' la barre ne reste pas en haut : ' + s.barTop);
    const yKeep = s.y;
    // 5. Une 2e leçon puis Retour = la 1re, à la même hauteur ; puis Leçons ; puis Accueil avec « Reprendre »
    await p.evaluate(h => { location.hash = '#' + h; }, LESSON2); await p.waitForTimeout(400);
    s = await st(); ok(s.back === (app === 'angles' ? 'Adjacents' : 'Fractions égales') && s.y === 0, tag + ' 2e leçon : ' + JSON.stringify(s));
    await p.click('#tabs [data-nv="back"]'); await p.waitForTimeout(400);
    s = await st(); ok(s.page === 'm-' + LESSON && Math.abs(s.y - yKeep) < 4, tag + ' retour à la 1re leçon, même hauteur (' + yKeep + ') : ' + JSON.stringify(s));
    await p.click('#tabs [data-nv="back"]'); await p.waitForTimeout(400);
    s = await st(); ok(s.page === 'm-sommaire', tag + ' 2e retour → Leçons : ' + JSON.stringify(s));
    await p.click('#tabs [data-nv="back"]'); await p.waitForTimeout(400);
    s = await st(); ok(s.page === 'm-accueil' && s.resume, tag + ' 3e retour → accueil avec « Reprendre » : ' + JSON.stringify(s));
    // 6. Le bouton retour du navigateur fait pareil que « ‹ »
    await p.click('.nv-door >> nth=1'); await p.waitForTimeout(300);
    await p.goBack(); await p.waitForTimeout(400);
    s = await st(); ok(s.page === 'm-accueil', tag + ' retour du navigateur : ' + JSON.stringify(s));
    // 7. « Reprendre » ouvre la dernière leçon
    await p.click('.nv-resume'); await p.waitForTimeout(400);
    s = await st(); ok(s.page === 'm-' + LESSON2 || s.page === 'm-' + LESSON, tag + ' « Reprendre » : ' + JSON.stringify(s));
    // 8. Arrivé par un lien direct (rien avant) : « ‹ Leçons », et Retour reste dans l'appli
    const q = await ctx.newPage(); await q.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    await q.goto(U + '#' + LESSON2); await q.waitForTimeout(500);
    const back0 = await q.evaluate(() => document.querySelector('#tabs [data-nv="back"] .nv-to').textContent);
    ok(back0 === 'Leçons', tag + ' lien direct : le retour devrait dire Leçons : ' + back0);
    await q.click('#tabs [data-nv="back"]'); await q.waitForTimeout(400);
    const after = await q.evaluate(() => ({ url: location.href, page: (document.querySelector('main section.mod:not([hidden])') || {}).id }));
    ok(after.url.startsWith(U) && after.page === 'm-sommaire', tag + ' lien direct puis retour : ' + JSON.stringify(after));
    await q.click('#tabs [data-nv="back"]'); await q.waitForTimeout(400);
    const after2 = await q.evaluate(() => ({ url: location.href, page: (document.querySelector('main section.mod:not([hidden])') || {}).id }));
    ok(after2.url.startsWith(U) && after2.page === 'm-accueil', tag + ' lien direct, 2e retour → accueil : ' + JSON.stringify(after2));
    // 9. Rechargement : la page d'avant est toujours connue
    await q.evaluate(h => { location.hash = '#' + h; }, LESSON); await q.waitForTimeout(300);
    await q.reload(); await q.waitForTimeout(500);
    const rb = await q.evaluate(() => document.querySelector('#tabs [data-nv="back"] .nv-to').textContent);
    ok(rb === 'Accueil', tag + ' après rechargement, le retour devrait dire Accueil : ' + rb);
    await q.close();
    // 10. Réglages s'ouvre depuis la barre et se ferme
    await p.click('#set-btn'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => !document.getElementById('set-panel').hidden), tag + ' Réglages ne s\'ouvre pas');
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    ok(await p.evaluate(() => document.getElementById('set-panel').hidden), tag + ' Réglages ne se ferme pas');
    // 11. Porte 1 : le bon endroit
    await p.evaluate(() => { location.hash = '#'; }); await p.waitForTimeout(300);
    await p.click('.nv-door >> nth=0'); await p.waitForTimeout(500);
    if (app === 'angles') { s = await st(); ok(s.page === 'm-livre', tag + ' porte 1 → nouveau Tableau (page livre) : ' + JSON.stringify(s)); }
    else {
      const c = await p.evaluate(() => { const c = document.querySelector('#prep .calc-card'); const r = c.getBoundingClientRect(); return { open: c.open, top: r.top, h: innerHeight }; });
      ok(c.open && c.top >= 0 && c.top < c.h / 2, tag + ' porte 1 → « Les calculs du prof » ouverts, à l\'écran : ' + JSON.stringify(c));
    }
    ok(errs.length === 0, tag + ' erreurs : ' + errs.join(' | '));
    await ctx.close();
  }
  await b.close();
  console.log(fails ? `${fails} échec(s)` : `Navigation ${app} : tout est bon`);
  process.exit(fails ? 1 : 0);
})();
