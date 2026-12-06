/* Lot 7 : dans les rédactions, séparer ce qui s'écrit sur la copie (On sait que / Or / Donc)
   de ce qui aide seulement à comprendre (bulle 💡). Légende, bouton « Seulement ce que j'écris » gardé en mémoire. */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:414,height:896}});const p=await ctx.newPage();
const errs=[],bad=[];p.on('pageerror',e=>errs.push(e.message));const ok=(c,m)=>{if(!c)bad.push(m);};
const url=h=>'file://'+process.cwd()+'/test.html#'+h;
await p.goto(url('complementaires'));await p.waitForTimeout(300);await p.evaluate(()=>{localStorage.setItem('angles-intro','1');localStorage.removeItem('angles-copie');});
await p.reload();await p.waitForTimeout(300);

/* 1. Chaque modèle de rédaction a sa légende ; une bulle 💡 n'est jamais une ligne On sait que / Or / Donc */
const SEEN=/sont alignés|angle droit|angle plat|bissectrice|parallèles|triangle|isocèle|se coupent|adjacents|opposés/;
const notes=[];let nRed=0,nAide=0;
for(const id of ['complementaires','supplementaires','somme','opposes','bissectrice','paralleles','triangle']){
  await p.goto(url(id));await p.waitForTimeout(200);
  const R=await p.evaluate(id=>{const m=window.__angles.ALL[id];if(!('redac' in m))return null;m.redac=true;if(m.render)m.render();
    return [...document.querySelectorAll(`#m-${id} .redac`)].map(r=>({key:!!r.querySelector('.redac-key'),rk:[...r.querySelectorAll('.rk')].map(x=>x.textContent),
      aides:[...r.querySelectorAll('.aide')].map(a=>({t:a.textContent,prev:a.previousElementSibling&&a.previousElementSibling.querySelector('.rk')?1:0})),
      tog:!!r.querySelector('[data-copyonly]')}));},id);
  if(R===null)continue;
  for(const r of R){nRed++;ok(r.key,id+' : modèle sans légende');ok(r.rk.join('|')==='On sait que|Or|Donc',id+' : lignes '+r.rk.join('|'));
    ok(r.tog===r.aides.length>0,id+' : bouton « Seulement ce que j\'écris » '+(r.tog?'sans bulle':'manquant'));
    for(const a of r.aides){nAide++;ok(a.prev,id+' : bulle 💡 pas sous une ligne');ok(!/On sait que|^\s*Or\b|Donc/.test(a.t),id+' : bulle qui ressemble à une ligne de copie : '+a.t);}}
}
ok(nRed>=7,'modèles trouvés '+nRed);

/* 2. Complémentaires : « le petit carré » est dans la bulle, plus dans la ligne On sait que */
await p.goto(url('complementaires'));await p.waitForTimeout(200);
await p.evaluate(()=>{const m=window.__angles.ALL.complementaires;m.redac=true;m.render();});
const C=await p.evaluate(()=>{const r=document.querySelector('#m-complementaires .redac');const ps=[...r.querySelectorAll('p')];
  return{lines:ps.filter(x=>x.querySelector('.rk')).map(x=>x.textContent),aide:ps.filter(x=>x.classList.contains('aide')).map(x=>x.textContent)};});
ok(C.aide.length===1&&/petit carré/.test(C.aide[0]),'complémentaires : bulle '+JSON.stringify(C.aide));
ok(!C.lines.some(l=>/petit carré/.test(l))&&/On sait que\s*AOB est un angle droit/.test(C.lines[0].replace(/\s+/g,' ')),'complémentaires : ligne '+C.lines[0]);

/* 3. Le bouton : cache les bulles, reste après rechargement, se remet */
const vis=()=>p.evaluate(()=>[...document.querySelectorAll('#m-complementaires .redac .aide, #m-complementaires .redac .k-aide')].map(a=>a.getClientRects().length>0));
ok((await vis()).every(Boolean),'bulles visibles au départ');
await p.click('#m-complementaires [data-copyonly]');await p.waitForTimeout(80);
ok((await vis()).every(x=>!x),'« Seulement ce que j\'écris » ne cache pas les bulles');
ok(await p.evaluate(()=>localStorage.getItem('angles-copie')==='1'&&document.querySelector('[data-copyonly]').getAttribute('aria-pressed')==='true'),'réglage pas gardé');
await p.reload();await p.waitForTimeout(300);await p.evaluate(()=>{const m=window.__angles.ALL.complementaires;m.redac=true;m.render();});
ok(await p.evaluate(()=>document.body.classList.contains('copy-only')),'réglage perdu au rechargement');
ok((await vis()).every(x=>!x),'bulles revenues après rechargement');
await p.click('#m-complementaires [data-copyonly]');await p.waitForTimeout(80);
ok((await vis()).every(Boolean)&&await p.evaluate(()=>localStorage.getItem('angles-copie')==='0'),'bouton ne se remet pas');

/* 4. Somme : angle droit partagé = petit carré dessiné + bulle ; plus de carré si ce n'est plus 90° */
await p.goto(url('somme'));await p.waitForTimeout(200);
const S=await p.evaluate(()=>{const m=window.__angles.ALL.somme,s=m.getState();s.d=[0,35,90];s.ask='part';s.preset=null;m.setState(s);m.redac=true;m.render();
  const a={sq:document.querySelectorAll('#m-somme svg .rmark').length,aide:[...document.querySelectorAll('#m-somme .redac .aide')].map(x=>x.textContent)};
  s.d=[0,35,100];m.setState(s);m.redac=true;m.render();a.sq2=document.querySelectorAll('#m-somme svg .rmark').length;return a;});
ok(S.sq===1&&S.aide.some(t=>/petit carré/.test(t)),'somme 90° : carré '+S.sq+' bulle '+S.aide);ok(S.sq2===0,'somme 100° : carré dessiné quand même');

/* 5. Exercices sur la figure : la bulle accompagne la consigne « Range… », jamais une ligne à ranger */
const F=await p.evaluate(()=>{const A=window.__angles,out={ord:0,h:0,bad:[]};
  for(const id of A.NOTION_ORDER){const m=A.ALL[id];if(!m.geom)continue;const figs=id==='lire'?['deux','trois','plat','paral','etoile']:[null];
    for(const f of figs){if(f)m.setState({fig:f});const g=m.geom();if(g.msg)continue;const M=A.fxModel(g);
      const chk=(S,w)=>S.forEach(s=>{if(!s.q||s.q.k!=='ord')return;out.ord++;
        if(s.q.o.some(l=>/💡|petit carré|^Le petit/.test(l)))out.bad.push(w+' : bulle dans une ligne à ranger : '+s.q.o.join(' / '));
        const h=/💡/.test(s.q.ask||'');if(h){out.h++;if(!/💡/.test(s.text))out.bad.push(w+' : bulle dans la question, pas dans le texte');
          const L=A.sentLines(s.q.ask);if(!L.some(l=>/^\s*💡/.test(l)))out.bad.push(w+' : la bulle n\'a pas sa ligne');}});
      for(let t=0;t<25;t++){const x=A.fxRandom(M);if(x){const S=A.fxLesson(m,M,x.giv,x.find);if(S)chk(S,id+' exercice');}
        const r=A.fxRedPick(m,M);if(r){const S=A.fxRedLesson(m,M,r.giv,r.find);if(S)chk(S,id+' rédiger');}}}}
  return out;});
ok(!F.bad.length,[...new Set(F.bad)].slice(0,8).join('\n'));ok(F.h>0,'aucune bulle trouvée dans les exercices ('+F.ord+' rédactions)');

/* 6. À l'écran : la ligne 💡 est à part, en italique, et la voix ne lit pas l'emoji */
await p.goto(url('complementaires'));await p.waitForTimeout(200);
const T=await p.evaluate(()=>{const A=window.__angles,m=A.ALL.complementaires,M=A.fxModel(m.geom());
  for(let t=0;t<60;t++){const r=A.fxRedPick(m,M);if(!r)continue;const S=A.fxRedLesson(m,M,r.giv,r.find);const s=S&&S.find(s=>s.q&&s.q.k==='ord'&&/💡/.test(s.q.ask));if(s)return s.q.ask;}return null;});
ok(T,'complémentaires : pas de rédaction avec bulle');
if(T){const H=await p.evaluate(t=>{const d=document.createElement('p');d.className='consigne';d.innerHTML=window.__angles.stepHTML(t);document.body.append(d);
  const a=d.querySelector('.ln.aide');const r={n:d.querySelectorAll('.ln').length,aide:!!a,it:a&&getComputedStyle(a).fontStyle,sp:window.__angles.speakable(t)};d.remove();return r;},T);
  ok(H.n>=2&&H.aide&&H.it==='italic','ligne bulle : '+JSON.stringify(H));ok(!/💡/.test(H.sp),'la voix lit 💡');}

console.log(bad.length||errs.length?'ERREURS\n'+[...bad,...errs].join('\n'):`lot 7 : tout est bon (modèles ${nRed}, bulles ${nAide}, rédactions d'exercice ${F.ord} dont ${F.h} avec bulle)`);
await b.close();process.exit(bad.length||errs.length?1:0);})();
