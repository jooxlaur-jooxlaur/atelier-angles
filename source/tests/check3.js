const { chromium } = require('playwright');
/* outils repliés sous « Plus… » (somme, parallèles, triangle) : les ouvrir avant de les toucher */
const openMore = (p,m) => p.evaluate(m => { const b = document.querySelector('#tl-'+m+' .more-btn'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); }, m);
const fs = require('fs');
const cwd = process.cwd();
const mock = (canWrite) => `
<script>
window.__writes=[];
const snapDocs=[{id:"nature",exists:true,data:()=>({parcours:[{id:"t1",name:"Parcours de l'équipe",steps:[{state:{th:120},text:"Étape équipe",answer:"",hide:false}]}],retenir:["Remarque équipe"],questions:[]}),metadata:{fromCache:false,hasPendingWrites:false}}];
const db={collection:()=>({onSnapshot:(cb)=>{setTimeout(()=>cb({docs:snapDocs,empty:false,size:1,metadata:{fromCache:false,hasPendingWrites:false},docChanges:()=>[]}),50);return()=>{};}}),doc:(p)=>({set:async(d)=>{if(!${canWrite})throw {code:"permission_denied"};window.__writes.push(p);}})};
const user={can:async()=>${canWrite},isOwner:async()=>${canWrite}};
window.claude={use:async(n)=>n==="db"?db:n==="user"?user:n==="downloads"?{save:async()=>({status:"saved"})}:null};
</script>`;
(async () => {
  const body = fs.readFileSync('atelier-angles.html','utf8');
  const head = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}</style>';
  fs.writeFileSync('test.html', head+'</head><body>'+body+'</body></html>');
  fs.writeFileSync('test-ro.html', head+mock(false)+'</head><body>'+body+'</body></html>');
  fs.writeFileSync('test-rw.html', head+mock(true)+'</head><body>'+body+'</body></html>');
  const b = await chromium.launch();
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1200, height: 950 } });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('PAGEERR '+e.message));
  p.on('console', m => { if (m.type()==='error' && !/fonts\.g/.test(m.text())) errs.push(m.text()); });
  const url = 'file://'+cwd+'/test.html';
  const mods = ['nature','lire','adjacents','complementaires','supplementaires','somme','opposes','bissectrice','paralleles','triangle'];
  const stepsRun = {};
  for (const m of mods) {
    await p.goto(url+'#'+m); await p.waitForTimeout(120);
    const opts = await p.$$eval(`#m-${m} .cta-row [data-psel] option`, os => os.map(o => o.value));
    stepsRun[m] = 0;
    for (const o of opts) {
      await p.evaluate(([m,o])=>{const s=document.querySelector(`#m-${m} .cta-row [data-psel]`);s.value=o;s.dispatchEvent(new Event('change',{bubbles:true}));},[m,o]);
      await p.click(`#m-${m} .cta-row [data-ps="start"]`);
      for (let k=0;k<25;k++) {
        stepsRun[m]++;
        const ans = await p.$(`#ps-${m} [data-ps="ans"]`); if (ans) await ans.click();
        const nx = await p.$(`#ps-${m} [data-ps="next"]`);
        if (!nx) break; await nx.click(); await p.waitForTimeout(25);
      }
      await p.click(`#ps-${m} [data-ps="stop"]`);
    }
    await openMore(p,m);
    const acts = await p.$$eval(`#tl-${m} button[data-act]`, bs => bs.map(x => x.dataset.act));
    for (const a of acts) { const bt = await p.$(`#tl-${m} [data-act="${a}"]`); if (await bt.isEnabled()) { await bt.click(); await p.waitForTimeout(a==='spin'||a==='tear'||a==='scissors'||a==='fold'?1800:120); } }
  }
  // lire: explore taps + quiz + pair
  await p.goto(url+'#lire'); await p.waitForTimeout(100);
  await p.click('#tl-lire [data-act="explore"]'); await p.click('#tf-lire [data-fig="deux"]');
  const tap = async (name) => { const pos = await p.evaluate((n)=>{const t=[...document.querySelectorAll('#sv-lire .ptL')].find(e=>e.textContent===n);const dot=t.previousElementSibling;return {x:+dot.getAttribute('cx'),y:+dot.getAttribute('cy')};}, name); const box = await p.locator('#sv-lire').boundingBox(); const sc=box.width/400; await p.mouse.click(box.x+pos.x*sc, box.y+pos.y*sc); };
  await tap('E'); await tap('K'); await tap('H');
  const exploreTxt = await p.$eval('#ro-lire', e=>e.innerText.slice(0,160));
  await p.screenshot({ path: 'v3-lire-explore.png' });
  await p.click('#tl-lire [data-act="quiz"]');
  const target = await p.evaluate(()=>null);
  await p.click('#tf-lire [data-fig="etoile"]'); await p.waitForTimeout(80);
  await p.click('#ro-lire [data-qans]');
  const ansTxt = await p.$eval('#ro-lire .answer', e=>e.innerText);
  const nm = ansTxt.match(/Réponse : (\w{3})/);
  // hat renders letters; extract from innerText
  await p.screenshot({ path: 'v3-lire-star.png' });
  await p.click('#tl-lire [data-act="pair"]'); await p.click('#tf-lire [data-fig="trois"]');
  await p.click('#ro-lire [data-pick="adj"]'); await p.click('#ro-lire [data-pcheck]');
  const pairTxt = await p.$eval('#ro-lire', e=>e.innerText.slice(0,300));
  await p.screenshot({ path: 'v3-lire-pair.png' });
  // somme trap
  await p.goto(url+'#somme'); await openMore(p,'somme'); await p.click('#tl-somme [data-act="trap"]'); await p.click('#tl-somme [data-act="redac"]');
  await p.screenshot({ path: 'v3-somme.png' });
  // paralleles turned
  await p.goto(url+'#paralleles'); await openMore(p,'paralleles'); await p.click('#tl-paralleles [data-act="turn"]'); await p.click('#tl-paralleles [data-act="co"]');
  await p.screenshot({ path: 'v3-par-turn.png' });
  await p.goto(url+'#lexique'); await p.waitForTimeout(100);
  await p.screenshot({ path: 'v3-meth.png' });
  // read-only colleague mode
  const ro = await ctx.newPage(); ro.on('pageerror', e => errs.push('RO '+e.message));
  await ro.goto('file://'+cwd+'/test-ro.html#nature'); await ro.waitForTimeout(400);
  const roOpts = await ro.$$eval('#m-nature .cta-row [data-psel] optgroup', g => g.map(x=>x.label+':'+x.children.length));
  const roRem = await ro.$eval('#mr-nature', e=>e.innerText);
  await ro.click('#ps-nature [data-ps="new"]'); await ro.fill('#ps-nature textarea[data-f="text"]','Ma création collègue'); await ro.click('#ps-nature [data-ps="done"]'); await ro.click('#ps-nature [data-ps="stop"]');
  await ro.waitForTimeout(900);
  const roOpts2 = await ro.$$eval('#m-nature .cta-row [data-psel] optgroup', g => g.map(x=>x.label+':'+x.children.length));
  const roSync = await ro.$eval('#sync', e=>e.textContent);
  // writable owner mode
  const rw = await b.newContext().then(c=>c.newPage()); rw.on('pageerror', e => errs.push('RW '+e.message));
  await rw.goto('file://'+cwd+'/test-rw.html#nature'); await rw.waitForTimeout(400);
  const rwOpts = await rw.$$eval('#m-nature .cta-row [data-psel] optgroup', g => g.map(x=>x.label+':'+x.children.length));
  await rw.click('#ps-nature [data-ps="new"]'); await rw.waitForTimeout(900);
  const writes = await rw.evaluate(()=>window.__writes);
  // phone overflow
  const ph = await b.newPage({ viewport: { width: 390, height: 844 } });
  const widths = {};
  for (const m of [...mods,'lexique']) { await ph.goto(url+'#'+m); await ph.waitForTimeout(60); widths[m] = await ph.evaluate(()=>document.documentElement.scrollWidth); }
  await ph.goto(url+'#lire'); await ph.screenshot({ path: 'v3-phone-lire.png' });
  // offline
  const off = await b.newContext({ offline: true, viewport:{width:390,height:844} }); const op = await off.newPage(); op.on('pageerror', e => errs.push('OFF '+e.message));
  await op.goto('file://'+cwd+'/atelier-angles-hors-ligne.html#somme'); await op.waitForTimeout(300);
  console.log(JSON.stringify({errs, stepsRun, exploreTxt, ansTxt, pairTxt, roOpts, roRem, roOpts2, roSync, rwOpts, writes, widths}, null, 1));
  await b.close();
})();
