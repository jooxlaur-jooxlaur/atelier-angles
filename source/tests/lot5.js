/* Lot 5 de l'audit : la figure reste visible sur téléphone pendant le pas à pas, écrans allégés.
   1. Téléphone (iPhone XR) : pendant le pas à pas, la figure reste collée sous les onglets quand on lit l'étape, sans les cacher ;
   2. une seule entrée vers le pas à pas (le bouton en haut de la notion), le choix du parcours à côté s'il y en a plusieurs ;
   3. carte d'étape : l'essentiel visible, le reste dans « ⋯ Plus » ; texte caché = « Montrer le texte » juste là ;
   4. barres d'outils longues repliées sous « Plus… », qui s'ouvre seul si un outil replié est actif ;
   5. « Cacher les mesures » : un seul interrupteur à l'écran (au-dessus du résultat), l'autre dans Réglages, les deux liés. */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
const errs=[],bad=[];const ok=(c,m)=>{if(!c)bad.push(m);};
const url=h=>'file://'+process.cwd()+'/test.html#'+h;
const MODS=['nature','lire','adjacents','complementaires','supplementaires','somme','opposes','bissectrice','paralleles','triangle'];
const ph=await (await b.newContext({viewport:{width:414,height:896},isMobile:true,hasTouch:true})).newPage();ph.on('pageerror',e=>errs.push(e.message));
await ph.goto(url('nature'));await ph.waitForTimeout(250);await ph.evaluate(()=>localStorage.setItem('angles-intro','1'));
let sticky=0;
for(const m of MODS){await ph.goto(url(m));await ph.reload();await ph.waitForTimeout(200);
  /* 2. une seule entrée */
  const e=await ph.evaluate(m=>({start:document.querySelectorAll(`#m-${m} [data-ps="start"]`).length,inCta:!!document.querySelector(`#m-${m} .cta-row [data-ps="start"]`),psSel:document.querySelectorAll(`#ps-${m} [data-psel]`).length,
    n:window.__angles.BUILTIN[m].length,selShown:(()=>{const s=document.querySelector(`#m-${m} .cta-row [data-psel]`);return s&&!s.hidden;})()}),m);
  ok(e.start===1&&e.inCta&&!e.psSel,m+' : une seule entrée vers le pas à pas '+JSON.stringify(e));
  ok(e.selShown===(e.n>1),m+' : choix du parcours '+(e.n>1?'absent':'inutile')+' ('+e.n+' parcours)');
  await ph.click(`#m-${m} .cta-row [data-ps="start"]`);await ph.waitForTimeout(450);
  ok(await ph.evaluate(m=>document.querySelector(`#m-${m} .cta-row`).hidden,m),m+' : le bouton du haut reste pendant le pas à pas');
  /* 1. on lit l'étape jusqu'en bas : la figure reste à l'écran, sous les onglets */
  for(const k of [0,2]){await ph.evaluate(([m,k])=>{const d=document.querySelector(`#ps-${m} [data-go="${k}"]`);if(d)d.click();},[m,k]);await ph.waitForTimeout(80);
    await ph.evaluate(m=>document.querySelector(`#ps-${m} [data-ps="next"],#ps-${m} [data-ps="finish"]`).scrollIntoView({block:'end'}),m);await ph.waitForTimeout(120);
    const r=await ph.evaluate(m=>{const R=s=>document.querySelector(s).getBoundingClientRect(),st=R(`#m-${m} .stage`),tb=R('#tabs'),nx=R(`#ps-${m} [data-ps="next"],#ps-${m} [data-ps="finish"]`);
      return{st:[st.top,st.bottom],tb:tb.bottom,nx:[nx.top,nx.bottom],h:innerHeight,y:scrollY};},m);
    ok(r.st[0]>=r.tb-1,`${m} étape ${k+1} : la figure passe sous les onglets ${JSON.stringify(r)}`);
    ok(r.nx[1]<=r.h+1&&r.nx[0]>=r.st[1]-1,`${m} étape ${k+1} : « Suivant » caché par la figure ${JSON.stringify(r)}`);
    /* on descend encore (longue consigne, réponse, « À retenir ») : la figure reste collée juste sous les onglets, en petit */
    await ph.evaluate(()=>window.scrollBy(0,500));await ph.waitForTimeout(80);
    const s2=await ph.evaluate(m=>{const st=document.querySelector(`#m-${m} .stage`).getBoundingClientRect(),tb=document.getElementById('tabs').getBoundingClientRect();return{st:[st.top,st.bottom],tb:tb.bottom,h:innerHeight};},m);
    ok(Math.abs(s2.st[0]-s2.tb)<3&&s2.st[1]<=s2.h*0.52,`${m} étape ${k+1} : la figure ne reste pas collée sous les onglets ${JSON.stringify(s2)}`);
    if(Math.abs(s2.st[0]-s2.tb)<3)sticky++;}
  /* 3. carte d'étape allégée */
  const c=await ph.evaluate(m=>{const el=document.getElementById('ps-'+m),vis=x=>x.offsetParent!==null;
    const btns=[...el.querySelectorAll('button')].filter(vis).filter(x=>!x.closest('.dots')&&!x.closest('.try'));
    return{names:btns.map(x=>x.textContent.trim()),hidden:!vis(el.querySelector('[data-ps="restore"]'))};},m);
  ok(c.names.length<=6&&c.hidden,m+' : carte d\'étape chargée : '+c.names.join(' | '));
  await ph.click(`#ps-${m} [data-ps="more"]`);await ph.waitForTimeout(60);
  ok(await ph.evaluate(m=>document.querySelector(`#ps-${m} [data-ps="restore"]`).offsetParent!==null,m),m+' : « ⋯ Plus » ne montre rien');
  await ph.click(`#ps-${m} [data-ps="next"]`);await ph.waitForTimeout(60);
  ok(await ph.evaluate(m=>document.querySelector(`#ps-${m} [data-ps="restore"]`).offsetParent!==null,m),m+' : « ⋯ Plus » se referme d\'une étape à l\'autre');
  await ph.click(`#ps-${m} [data-ps="more"]`);await ph.click(`#ps-${m} [data-ps="stop"]`);await ph.waitForTimeout(60);
  ok(await ph.evaluate(m=>!document.querySelector(`#m-${m} .cta-row`).hidden,m),m+' : après « Quitter », le bouton du pas à pas ne revient pas');}
ok(sticky>=8,'la figure collée n\'a presque jamais été testée en défilant ('+sticky+')');

/* 3 bis. texte caché : « Montrer le texte » est dans la consigne, pas dans un menu */
await ph.goto(url('opposes'));await ph.waitForTimeout(150);await ph.click('#m-opposes .cta-row [data-ps="start"]');await ph.waitForTimeout(200);
await ph.click('#ps-opposes [data-ps="more"]');await ph.click('#ps-opposes [data-ps="hidetxt"]');await ph.waitForTimeout(60);
const ht=await ph.evaluate(()=>{const b=document.querySelector('#ps-opposes .consigne.txt-hidden [data-ps="hidetxt"]');return{inline:!!b&&b.offsetParent!==null,n:document.querySelectorAll('#ps-opposes [data-ps="hidetxt"]').length};});
ok(ht.inline&&ht.n===1,'texte caché : « Montrer le texte » pas à portée '+JSON.stringify(ht));
await ph.click('#ps-opposes .consigne [data-ps="hidetxt"]');await ph.waitForTimeout(60);
ok(await ph.evaluate(()=>!document.querySelector('#ps-opposes .consigne.txt-hidden')),'« Montrer le texte » ne remontre pas le texte');
await ph.click('#ps-opposes [data-ps="stop"]');

/* 4. outils repliés */
for(const [m,a] of [['somme','trap'],['paralleles','turn'],['triangle','build']]){await ph.goto(url(m));await ph.waitForTimeout(150);
  const v=await ph.evaluate(([m,a])=>{const tl=document.getElementById('tl-'+m),vis=x=>x.offsetParent!==null;return{n:[...tl.querySelectorAll('button')].filter(vis).length,hid:!vis(tl.querySelector(`[data-act="${a}"]`)),more:!!tl.querySelector('.more-btn')};},[m,a]);
  ok(v.more&&v.hid&&v.n<=6,m+' : barre d\'outils pas repliée '+JSON.stringify(v));
  await ph.click(`#tl-${m} .more-btn`);await ph.click(`#tl-${m} [data-act="${a}"]`);await ph.waitForTimeout(m==='paralleles'?900:200);
  ok(await ph.evaluate(([m,a])=>document.querySelector(`#tl-${m} [data-act="${a}"]`).getAttribute('aria-pressed')==='true',[m,a]),m+' : l\'outil replié « '+a+' » ne marche pas');
  /* l'outil reste actif : « Plus… » refermé se rouvre seul (on voit toujours ce qui est allumé) */
  await ph.click(`#tl-${m} .more-btn`);
  const st=await ph.evaluate(m=>window.__angles.ALL[m].getState(),m);
  await ph.evaluate(([m,st])=>{const M=window.__angles.ALL[m];M.setState({});M.render();M.setState(st);M.render();},[m,st]);await ph.waitForTimeout(80);
  ok(await ph.evaluate(([m,a])=>document.querySelector(`#tl-${m} [data-act="${a}"]`).offsetParent!==null,[m,a]),m+' : outil actif caché sous « Plus… »');}

/* 5. « Cacher les mesures » : un seul interrupteur à l'écran, l'autre dans Réglages, liés */
await ph.goto(url('complementaires'));await ph.waitForTimeout(150);
const g=await ph.evaluate(()=>{const lab=document.querySelector('label[for="guess"]');return{inHead:!!document.querySelector('.switches label[for="guess"]'),inSet:!!(lab&&lab.closest('#set-panel'))};});
ok(!g.inHead&&g.inSet,'« Cacher les mesures » : '+JSON.stringify(g));
await ph.click('#ro-complementaires [data-guess]');await ph.waitForTimeout(60);
ok(await ph.evaluate(()=>document.getElementById('guess').checked&&document.querySelector('#ro-complementaires [data-guess]').getAttribute('aria-pressed')==='true'),'les deux « Cacher les mesures » ne sont pas liés');
await ph.click('#ro-complementaires [data-guess]');

/* vue élève : pas de carte vide « Pas à pas » ; la fin et « Reprendre » restent */
await ph.evaluate(()=>{const e=document.getElementById('eleve');if(!e.checked){e.checked=true;e.dispatchEvent(new Event('change'));}});await ph.waitForTimeout(60);
ok(await ph.evaluate(()=>document.getElementById('ps-complementaires').offsetParent===null),'vue élève : carte du pas à pas vide affichée');
await ph.click('#m-complementaires .cta-row [data-ps="start"]');await ph.waitForTimeout(100);
const n=await ph.$$eval('#ps-complementaires .dots button',x=>x.length);await ph.evaluate(n=>document.querySelector(`#ps-complementaires [data-go="${n-1}"]`).click(),n);
await ph.click('#ps-complementaires [data-ps="finish"]');await ph.waitForTimeout(80);
ok(await ph.evaluate(()=>{const e=document.getElementById('ps-complementaires');return e.offsetParent!==null&&/Bravo/.test(e.innerText);}),'vue élève : la carte « Bravo » n\'apparaît pas');
await ph.evaluate(()=>{const e=document.getElementById('eleve');e.checked=false;e.dispatchEvent(new Event('change'));});

/* rien ne déborde sur téléphone */
for(const m of MODS){await ph.goto(url(m));await ph.waitForTimeout(60);const w=await ph.evaluate(()=>document.documentElement.scrollWidth);ok(w<=414,m+' : déborde ('+w+'px)');}

console.log(bad.length||errs.length?'ERREURS\n'+[...bad,...errs].join('\n'):`lot 5 : tout est bon (${MODS.length} notions sur téléphone, figure collée vérifiée ${sticky} fois)`);
await b.close();process.exit(bad.length||errs.length?1:0);})();
