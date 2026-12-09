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

/* 6. Toutes les tailles d'écran : rien ne déborde, « Suivant » toujours atteignable et jamais sous la figure */
const VP=[[320,568,'petit Android'],[375,667,'iPhone SE'],[414,896,'iPhone XR'],[768,1024,'tablette debout'],[1024,768,'tablette couchée'],[896,414,'téléphone couché']];
let vpChecks=0;
for(const [w,h,nm] of VP){const q=await (await b.newContext({viewport:{width:w,height:h},isMobile:w<1000,hasTouch:true})).newPage();q.on('pageerror',e=>errs.push(nm+' : '+e.message));
  await q.goto(url('nature'));await q.evaluate(()=>localStorage.setItem('angles-intro','1'));
  for(const m of MODS){await q.goto(url(m));await q.reload();await q.waitForTimeout(120);
    const ow=await q.evaluate(()=>document.documentElement.scrollWidth);ok(ow<=w,`${nm} ${m} : déborde (${ow}px)`);
    await q.click(`#m-${m} .cta-row [data-ps="start"]`);await q.waitForTimeout(150);
    for(const k of [1,3]){await q.evaluate(([m,k])=>{const d=document.querySelector(`#ps-${m} [data-go="${k}"]`);if(d)d.click();},[m,k]);await q.waitForTimeout(60);
      await q.evaluate(m=>{document.querySelector(`#ps-${m} [data-ps="next"],#ps-${m} [data-ps="finish"]`).scrollIntoView({block:'end'});window.scrollBy(0,300);document.querySelector(`#ps-${m} [data-ps="next"],#ps-${m} [data-ps="finish"]`).scrollIntoView({block:'nearest'});},m);await q.waitForTimeout(60);
      const r=await q.evaluate(m=>{const R=s=>document.querySelector(s).getBoundingClientRect(),st=R(`#m-${m} .stage`),tb=R('#tabs'),nx=R(`#ps-${m} [data-ps="next"],#ps-${m} [data-ps="finish"]`);
        return{st:Math.round(st.bottom),stTop:Math.round(st.top),tb:Math.round(tb.bottom),nx:[Math.round(nx.top),Math.round(nx.bottom)],sticky:getComputedStyle(document.querySelector(`#m-${m} .stage`)).position==='sticky'};},m);vpChecks++;
      ok(r.nx[1]<=h+1&&r.nx[0]>=0,`${nm} ${m} étape ${k+1} : « Suivant » hors de l'écran ${JSON.stringify(r)}`);
      if(r.sticky){ok(r.nx[0]>=r.st-1,`${nm} ${m} étape ${k+1} : « Suivant » sous la figure ${JSON.stringify(r)}`);ok(r.stTop>=r.tb-1,`${nm} ${m} : la figure passe sur les onglets ${JSON.stringify(r)}`);
        ok(r.st-r.stTop<=h*0.42,`${nm} ${m} : la figure collée prend trop de place ${JSON.stringify(r)}`);}
      ok(r.sticky===(w<=860&&h>520),`${nm} ${m} : figure collée ${r.sticky?'alors qu\'il n\'y a pas la place':'absente'}`);}
    await q.click(`#ps-${m} [data-ps="stop"]`);}
  await q.context().close();}

/* 7. Après « Suivant » en bas d'une longue étape (rédaction à ranger) : le haut de la nouvelle étape n'est pas sous la figure */
await ph.goto(url('supplementaires'));await ph.waitForTimeout(150);
if(!(await ph.$('#m-supplementaires [data-fxred]')))await ph.click('#m-supplementaires [data-fxtog]');
await ph.click('#m-supplementaires [data-fxred]');await ph.waitForTimeout(200);
const NS=await ph.$$eval('#ps-supplementaires .dots button',x=>x.length);
for(let k=0;k<NS-1;k++){await ph.evaluate(()=>{document.querySelector('#ps-supplementaires [data-ps="next"]').scrollIntoView({block:'end'});window.scrollBy(0,400);});await ph.waitForTimeout(60);
  await ph.evaluate(()=>document.querySelector('#ps-supplementaires [data-ps="next"]').scrollIntoView({block:'end'}));await ph.click('#ps-supplementaires [data-ps="next"]');await ph.waitForTimeout(80);
  const r=await ph.evaluate(()=>({top:document.querySelector('#ps-supplementaires .ps-top').getBoundingClientRect().top,st:document.querySelector('#m-supplementaires .stage').getBoundingClientRect().bottom}));
  ok(r.top>=r.st-1,`après « Suivant », étape ${k+2} cachée sous la figure ${JSON.stringify(r)}`);}
await ph.click('#ps-supplementaires [data-ps="stop"]');

/* 8. Clavier ouvert : la case tapée est ramenée entre la figure et le clavier */
await ph.goto(url('complementaires'));await ph.waitForTimeout(150);await ph.click('#m-complementaires .cta-row [data-ps="start"]');await ph.waitForTimeout(150);
const qi=await ph.evaluate(()=>window.__angles.BUILTIN.complementaires[0].steps.findIndex(s=>s.q&&s.q.k==='n'));
await ph.evaluate(i=>document.querySelector(`#ps-complementaires [data-go="${i}"]`).click(),qi);await ph.waitForTimeout(80);
for(const pos of ['under','below']){
  const r=await ph.evaluate(pos=>{const A=window.__angles,inp=document.querySelector('#ps-complementaires input[data-trin]'),st=document.querySelector('#m-complementaires .stage');
    document.documentElement.classList.add('kb');window.scrollTo(0,0);inp.scrollIntoView({block:'start'});
    if(pos==='under')window.scrollBy(0,inp.getBoundingClientRect().top-st.getBoundingClientRect().top-10);else window.scrollBy(0,inp.getBoundingClientRect().top-innerHeight+5);
    const visBot=innerHeight-330;A.fitInput(inp,0,visBot);const a=inp.getBoundingClientRect(),s=st.getBoundingClientRect();
    return{top:a.top,bot:a.bottom,st:s.bottom,visBot,stH:s.height,pos};},pos);
  ok(r.top>=r.st-1&&r.bot<=r.visBot+1,'clavier ouvert : case cachée '+JSON.stringify(r));ok(r.stH<=896*0.25,'clavier ouvert : la figure ne rapetisse pas '+JSON.stringify(r));}
await ph.evaluate(()=>document.documentElement.classList.remove('kb'));await ph.click('#ps-complementaires [data-ps="stop"]');

/* 9. « Texte plus grand » : la figure collée suit la nouvelle hauteur des onglets */
await ph.evaluate(()=>{const e=document.getElementById('bigtxt');e.checked=!e.checked;e.dispatchEvent(new Event('change'));});await ph.waitForTimeout(150);
const th=await ph.evaluate(()=>[document.getElementById('tabs').offsetHeight,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tabs-h'))]);
ok(th[0]===th[1],'« Texte plus grand » : la figure ne suit pas les onglets '+th);
await ph.evaluate(()=>{const e=document.getElementById('bigtxt');e.checked=!e.checked;e.dispatchEvent(new Event('change'));});

/* 10. « Plus… » refermé avec un outil allumé : il reste fermé quand on bouge la figure, une pastille dit qu'un outil est allumé */
await ph.goto(url('somme'));await ph.waitForTimeout(150);
await ph.evaluate(()=>{const M=window.__angles.ALL.somme;M.setState({});M.render();const b=document.querySelector('#tl-somme .more-btn');if(b.getAttribute('aria-expanded')!=='true')b.click();});
await ph.click('#tl-somme [data-act="trap"]');await ph.waitForTimeout(100);await ph.click('#tl-somme .more-btn');
await ph.evaluate(()=>{const M=window.__angles.ALL.somme;M.render();M.render();});await ph.waitForTimeout(50);
const pl=await ph.evaluate(()=>{const b=document.querySelector('#tl-somme .more-btn');return{closed:document.getElementById('more-somme').hidden,dot:b.classList.contains('has-on'),lab:b.getAttribute('aria-label')};});
ok(pl.closed&&pl.dot&&/allumé/.test(pl.lab),'« Plus… » refermé : '+JSON.stringify(pl));
await ph.click('#tl-somme .more-btn');ok(await ph.evaluate(()=>!document.querySelector('#tl-somme .more-btn').classList.contains('has-on')),'« Plus… » ouvert : la pastille reste');

/* 11. Un onglet touché par erreur en plein pas à pas : au retour, « Reprendre à l'étape N » est LE bouton, l'étape est retrouvée */
await ph.goto(url('opposes'));await ph.waitForTimeout(150);await ph.click('#m-opposes .cta-row [data-ps="start"]');await ph.waitForTimeout(100);
await ph.evaluate(()=>document.querySelector('#ps-opposes [data-go="3"]').click());await ph.waitForTimeout(60);
await ph.evaluate(()=>{location.hash='#bissectrice';});await ph.waitForTimeout(200);await ph.evaluate(()=>{location.hash='#opposes';});await ph.waitForTimeout(250);
const rb=await ph.evaluate(()=>{const c=document.querySelector('#m-opposes .cta-row'),b=c.querySelector('.btn.primary');return{t:b&&b.textContent,n:document.querySelectorAll('#m-opposes [data-ps="resume"]').length,start:!!c.querySelector('[data-ps="start"]'),restart:!!c.querySelector('[data-ps="restart"]')};});
ok(/Reprendre à l'étape 4/.test(rb.t)&&rb.n===1&&!rb.start&&rb.restart,'retour après un autre onglet : '+JSON.stringify(rb));
await ph.click('#m-opposes .cta-row [data-ps="resume"]');await ph.waitForTimeout(100);
ok(await ph.evaluate(()=>{const A=window.__angles;return A.LS.mod==='opposes'&&A.LS.i===3;}),'« Reprendre » ne revient pas à l\'étape 4');
await ph.evaluate(()=>{location.hash='#bissectrice';});await ph.waitForTimeout(150);await ph.evaluate(()=>{location.hash='#opposes';});await ph.waitForTimeout(200);
await ph.click('#m-opposes .cta-row [data-ps="restart"]');await ph.waitForTimeout(100);
ok(await ph.evaluate(()=>{const A=window.__angles;return A.LS.mod==='opposes'&&A.LS.i===0&&!A.LS.resume;}),'« Depuis le début » ne repart pas de l\'étape 1');
await ph.click('#ps-opposes [data-ps="stop"]');await ph.waitForTimeout(60);
ok(await ph.evaluate(()=>/Démarrer/.test(document.querySelector('#m-opposes .cta-row').innerText)),'après « Quitter », « Démarrer » ne revient pas');
/* fin d'un exercice lancé depuis un pas à pas : « Reprendre » le pas à pas laissé, dans la carte Bravo */
await ph.goto(url('adjacents'));await ph.waitForTimeout(150);await ph.click('#m-adjacents .cta-row [data-ps="start"]');await ph.waitForTimeout(100);
await ph.evaluate(()=>{document.querySelector('#ps-adjacents [data-go="2"]').click();document.querySelector('#ps-adjacents [data-ps="myfig"]').click();});await ph.waitForTimeout(100);
await ph.evaluate(()=>{const r=document.querySelector('#ro-adjacents [data-fxrnd]');if(r)r.click();const g=document.querySelector('#ro-adjacents [data-fxgo]');if(g)g.click();});await ph.waitForTimeout(150);
const fxRun=await ph.evaluate(()=>window.__angles.LS.mod==='adjacents');
if(fxRun){const k=await ph.$$eval('#ps-adjacents .dots button',x=>x.length);await ph.evaluate(k=>{document.querySelector(`#ps-adjacents [data-go="${k-1}"]`).click();document.querySelector('#ps-adjacents [data-ps="finish"]').click();},k);await ph.waitForTimeout(100);
  const fb=await ph.evaluate(()=>{const b=document.querySelector('#ps-adjacents .fin [data-ps="resume"]');return b&&b.textContent;});
  ok(/étape 3/.test(fb||''),'fin de l\'exercice : pas de « Reprendre » le pas à pas laissé ('+fb+')');}
else bad.push('adjacents : l\'exercice au hasard ne démarre pas');

console.log(bad.length||errs.length?'ERREURS\n'+[...bad,...errs].join('\n'):`lot 5 : tout est bon (${MODS.length} notions, ${VP.length} tailles d'écran, ${vpChecks} étapes vérifiées, figure collée ${sticky} fois)`);
await b.close();process.exit(bad.length||errs.length?1:0);})();
