// Compare les 2 essais « scie » : web (SVG) et Godot. Même scène, mêmes gestes au doigt, mêmes mesures.
// Usage : servir jeu/essais/ en http (compressé, comme GitHub Pages : tests/serveur-gz.js), puis
//   NODE_PATH=$(npm root -g) node tests/essais.js http://localhost:PORT /tmp/captures [scie|bille|web|godot]
// Mesure : prêt à jouer (réseau et processeur ralentis comme une vieille tablette), poids, gestes au doigt,
// 45° juste et 60° « recommence », texte lisible par le navigateur (lecteur d'écran, « Traduire la page »).
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:8766';
const OUT = process.argv[3] || '/tmp/captures';
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) bad++; };

async function run(b, name, url, vp, opt = {}) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: opt.dpr || 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/MSAA|fontconfig/.test(m.text())) errs.push(m.text()); });
  const c = await ctx.newCDPSession(p);
  let bytes = 0;
  c.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; });
  await c.send('Network.enable');
  if (opt.slow) { // vieille tablette sur le wifi du collège : 10 Mb/s, processeur 4 fois plus lent
    await c.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 10e6 / 8, uploadThroughput: 2e6 / 8 });
    await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  const t0 = Date.now();
  await p.goto(url);
  await p.waitForFunction(() => window.__g, null, { timeout: 180000 });
  const ready = Date.now() - t0;
  if (opt.slow) { await c.send('Emulation.setCPUThrottlingRate', { rate: 1 }); }
  await p.waitForTimeout(400);
  const tag = `${name}-${vp.width}x${vp.height}`;
  await p.screenshot({ path: `${OUT}/${tag}-1.png` });
  const box = await p.evaluate(() => { const el = document.querySelector('canvas') || document.querySelector('svg#w'); const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const at = f => ({ x: box.x + f[0] * box.w, y: box.y + f[1] * box.h });
  const g = () => p.evaluate(() => window.__g);
  const touch = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(q => ({ x: q.x, y: q.y, id: 1 })) });
  const drag = async (A, B, n = 12) => { await touch('touchStart', [A]); for (let i = 1; i <= n; i++) { await touch('touchMove', [{ x: A.x + (B.x - A.x) * i / n, y: A.y + (B.y - A.y) * i / n }]); await p.waitForTimeout(30); } await touch('touchEnd', []); await p.waitForTimeout(120); };
  const tap = async P => { await touch('touchStart', [P]); await p.waitForTimeout(40); await touch('touchEnd', []); await p.waitForTimeout(120); };
  async function play(target) {
    let s = await g();
    const pv = at([(s.bladeTop[0] + s.bladeBot[0]) / 2, (s.bladeTop[1] + s.bladeBot[1]) / 2]);
    const H = at(s.handle), R = Math.hypot(H.x - pv.x, H.y - pv.y);
    await drag(H, { x: pv.x + R * Math.cos(target * Math.PI / 180), y: pv.y - R * Math.sin(target * Math.PI / 180) });
    s = await g();
    const afterHandle = s.a;
    let n = 0; while (s.a !== target && n++ < 30) { await tap(at(s.a > target ? s.minus : s.plus)); s = await g(); }
    await p.screenshot({ path: `${OUT}/${tag}-2-${target}.png` });
    await drag(at(s.bladeTop), at(s.bladeBot), 16);
    await p.waitForTimeout(2600);
    await p.screenshot({ path: `${OUT}/${tag}-3-${target}.png` });
    await p.waitForFunction(() => window.__g.state === 'done', null, { timeout: 15000 });
    await p.waitForTimeout(800);
    await p.screenshot({ path: `${OUT}/${tag}-4-${target}.png` });
    return { afterHandle, s: await g() };
  }
  if (opt.kind === 'bille') {
    const setC = async v => { let s = await g(), n = 0; while (s.c !== v && n++ < 40) { await tap(at(s.c > v ? s.minus : s.plus)); s = await g(); } return s; };
    async function test(v) {
      let s = await setC(v); await p.screenshot({ path: `${OUT}/${tag}-2-${v}.png` });
      await tap(at(s.main)); await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/${tag}-3-${v}.png` });
      await p.waitForFunction(() => window.__g.state === 'done', null, { timeout: 15000 }); await p.waitForTimeout(400);
      await p.screenshot({ path: `${OUT}/${tag}-4-${v}.png` }); return g();
    }
    const a = await test(55);
    ok(a.verdict === 'ok' && Math.abs(a.tilt) < 0.01, `${tag} : cale 55° = l'étagère droite, la bille reste (${a.hint})`);
    await tap(at(a.main)); ok((await g()).state === 'set', `${tag} : « Recommencer »`);
    const c = await test(48);
    ok(c.verdict === 'no' && Math.abs(c.tilt - 7) < 0.01, `${tag} : cale 48° = penche de ${c.tilt.toFixed(0)}°, la bille roule (${c.hint})`);
    await tap(at(c.main)); const d = await test(62);
    ok(d.verdict === 'no' && Math.abs(d.tilt + 7) < 0.01, `${tag} : cale 62° = monte de ${(-d.tilt).toFixed(0)}°, la bille roule vers le mur (${d.hint})`);
    const text = (await p.evaluate(() => document.body.innerText)).trim();
    ok(errs.length === 0, `${tag} : aucune erreur${errs.length ? ' : ' + errs.slice(0, 2).join(' | ') : ''}`);
    await ctx.close();
    return { ready, bytes, text };
  }
  const r1 = await play(45);
  ok(Math.abs(r1.afterHandle - 45) <= 3, `${tag} : la poignée tournée au doigt donne ${r1.afterHandle}° (visé 45°)`);
  ok(r1.s.verdict === 'ok' && r1.s.cut === 45, `${tag} : coupe à 45° = juste (${r1.s.hint})`);
  await tap(at(r1.s.restart));
  ok((await g()).state === 'set', `${tag} : « Recommencer » remet la planche`);
  const r2 = await play(60);
  ok(r2.s.verdict === 'no' && r2.s.cut === 60, `${tag} : coupe à 60° = « ${r2.s.hint} »`);
  const text = (await p.evaluate(() => document.body.innerText)).trim();
  ok(errs.length === 0, `${tag} : aucune erreur${errs.length ? ' : ' + errs.slice(0, 2).join(' | ') : ''}`);
  await ctx.close();
  return { ready, bytes, text };
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const res = {};
  const only = process.argv[4] || '';
  for (const [name, url, kind] of [['web-scie', BASE + '/web-scie.html'], ['godot-scie', BASE + '/godot-scie/index.html'],
    ['web-bille', BASE + '/web-bille.html', 'bille'], ['godot-bille', BASE + '/godot-bille/index.html', 'bille']]) {
    if (only && !name.includes(only)) continue;
    console.log(`\n== ${name} ==`);
    for (const vp of [{ width: 414, height: 896 }, { width: 320, height: 568 }, { width: 896, height: 414 }]) await run(b, name, url, vp, { kind });
    res[name] = await run(b, name + '-lent', url, { width: 414, height: 896 }, { slow: true, kind });
  }
  console.log('\n== Mesures (vieille tablette : 10 Mb/s, processeur 4 fois plus lent) ==');
  for (const [k, v] of Object.entries(res)) console.log(`  ${k} : prêt en ${(v.ready / 1000).toFixed(1)} s · ${(v.bytes / 1e6).toFixed(2)} Mo téléchargés · texte lisible par le navigateur : ${v.text ? '« ' + v.text.replace(/\s+/g, ' ').slice(0, 60) + ' »' : 'aucun'}`);
  await b.close();
  console.log(bad ? `\nESSAIS : ${bad} à revoir` : '\nESSAIS : TOUT VA BIEN');
  process.exit(bad ? 1 : 0);
})();
