/* « Exercice sur la figure » : le moteur (relations justes, calculs justes), les étapes (cerveau fatigué), l'écran.
   Aussi : « Cacher les mesures » (un « ? » se montre d'un toucher) et « Cacher le texte » du pas à pas.
   Lancer depuis source/ après node tests/prep1.js (qui crée test.html). */
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const url='file://'+process.cwd()+'/test.html';const issues=[];
await p.goto(url+'#nature');await p.waitForTimeout(150);
/* 1. Moteur : sur beaucoup de figures, chaque relation tombe juste et chaque exercice tiré au hasard donne de bonnes étapes */
const r=await p.evaluate(()=>{const A=window.__angles,out=[],cl=s=>String(s||'').replace(/\^/g,'').replace(/\*\*/g,''),W=s=>cl(s).split(/\s+/).filter(w=>/[A-Za-zÀ-ÿ0-9]/.test(w)).length;let n=0,ex=0;
  const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const CASES={lire:()=>({fig:["deux","trois","plat","paral","etoile"][R(0,4)]}),adjacents:()=>({preset:["ok","sommet","cote","dedans"][R(0,3)]}),
    complementaires:()=>({th:R(5,85)}),supplementaires:()=>({th:R(5,175)}),somme:()=>({preset:["p2","p3","p4","droit","trap"][R(0,4)]}),
    opposes:()=>{const a=R(0,170),k=R(20,160);return{r:[a,a+k,a+180,a+180+k].map(x=>x%360),trap:Math.random()<.2};},
    bissectrice:()=>({dX:R(0,60),dY:R(80,180),mode:Math.random()<.2?"compass":null,step:R(1,4)}),
    paralleles:()=>Math.random()<.5?{phi:R(30,150),psi:Math.random()<.6?0:R(-15,15),rot:[0,25,70,115,155][R(0,4)]}:{mode:"tri",rot:[0,15,180,345][R(0,3)],tA:R(40,72),dd:Math.random()<.6?0:R(-8,8),ext:R(0,1)},
    triangle:()=>({V:[{x:R(40,150),y:R(150,215)},{x:R(250,370),y:R(150,215)},{x:R(120,280),y:R(30,110)}]})};
  for(const id of Object.keys(CASES))for(let t=0;t<25;t++){const m=A.ALL[id];m.setState(CASES[id]());const g=m.geom();if(g.msg)continue;const M=A.fxModel(g);n++;
    for(const rel of M.rels){const v=rel.terms.reduce((s,[i,c])=>s+c*M.byId[i].v,0);if(Math.abs(v-rel.K)>0.01)out.push(`${id} relation ${rel.t} fausse : ${rel.terms.map(([i,c])=>c+'×'+M.byId[i].name+'('+M.byId[i].v+')').join(' ')} ≠ ${rel.K}`);}
    for(const a of M.angles)if(!(a.v>0&&a.v<180))out.push(`${id} angle ${a.name} = ${a.v}`);
    for(let k=0;k<6;k++){const x=A.fxRandom(M);if(!x)break;const st0=A.fxLesson(m,M,x.giv,x.find),st=st0&&st0.filter(s=>!s.rule);if(!st){out.push(`${id} exercice au hasard sans solution`);continue;}ex++;
      st.forEach((s,i)=>{for(const z of [s.text,s.answer]){if(!z)continue;if(/undefined|NaN|null|\[object/.test(z))out.push(`${id} étape ${i+1} texte cassé : ${z}`);
        const S=A.sentLines(z),mx=Math.max(...S.map(W));if(W(z)>32||S.length>4||mx>20)out.push(`${id} étape ${i+1} trop longue (${W(z)} mots, ${S.length} phrases) : ${cl(z)}`);}});
      /* chaque calcul de la réponse tombe juste : « … = 125°. » final = valeur de l'angle */
      st.slice(1,-1).filter(s=>!(s.q&&(s.q.k==='ord'||s.q.k==='c'))&&!s.rule).forEach((s,i)=>{const q=s.state.fx.q,a=M.byId[q];if(!a){out.push(`${id} étape ${i+2} sans angle cherché`);return;}
        const last=(s.answer.match(/= (\d+(?:,\d+)?)°\.$/)||[])[1];if(last==null||Math.abs(parseFloat(last.replace(',','.'))-a.v)>0.01)out.push(`${id} étape ${i+2} : réponse ${last} ≠ ${a.name} = ${a.v} (${s.answer})`);});
      const done=new Set([...x.giv,...st[st.length-1].state.fx.known]);x.find.forEach(f=>{if(!done.has(f))out.push(`${id} : ${M.byId[f].name} jamais trouvé`);});
    }}
  /* impossible : un angle à trouver sans donnée */
  {const m=A.ALL.triangle;m.setState({});const M=A.fxModel(m.geom());const a=M.angles[0];if(A.fxLesson(m,M,[],[a.id]))out.push('triangle : exercice sans donnée accepté');}
  return{out,n,ex};});
issues.push(...r.out);
/* 2. Écran : on fait l'exercice dans chaque notion, étape par étape */
for(const id of ['lire','adjacents','complementaires','supplementaires','somme','opposes','bissectrice','paralleles','triangle']){
  await p.goto(url+'#'+id);await p.waitForTimeout(120);
  await p.evaluate(id=>{const A=window.__angles;A.ALL[id].setState({});A.ALL[id].render();document.querySelector(`#ro-${id} [data-fxtog]`).click();},id);
  /* toucher un angle : donné, puis à trouver, puis rien */
  const cyc=await p.evaluate(id=>{const h=document.querySelector(`#sv-${id} .fx-hit`);if(!h)return'pas de zone à toucher';const k=h.dataset.fx,m=window.__angles.ALL[id],st=[];
    for(let i=0;i<3;i++){document.querySelector(`#sv-${id} .fx-hit[data-fx="${CSS.escape(k)}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}));st.push(m.fx.giv.includes(k)?'g':m.fx.find.includes(k)?'f':'-');}
    return st.join('');},id);
  if(cyc!=='gf-')issues.push(`${id} : toucher un angle donne ${cyc} (attendu gf-)`);
  await p.evaluate(id=>document.querySelector(`#ro-${id} [data-fxrnd]`).click(),id);
  const go=await p.evaluate(id=>{const b=document.querySelector(`#ro-${id} [data-fxgo]`);if(!b||b.disabled)return false;b.click();return true;},id);
  if(!go){issues.push(`${id} : « Au hasard » ne donne pas d'exercice faisable`);continue;}
  for(let k=0;k<12;k++){
    const d=await p.evaluate(id=>{const c=document.querySelector(`#ps-${id} .consigne`).innerText,vis=document.getElementById('sv-'+id).textContent;const q=document.querySelectorAll(`#sv-${id} text[data-pk]`).length;return{c,vis,q,step:document.querySelector(`#ps-${id} .ps-top .small`).innerText};},id);
    const nums=(d.c.match(/\d+(,\d+)?°/g)||[]).map(x=>x.replace('°','')).filter(x=>!['90','180'].includes(x));
    const miss=nums.filter(x=>!new RegExp('(^|[^\\d])'+x+'([^\\d]|$)').test(d.vis));
    if(miss.length)issues.push(`${id} · ${d.step} : ${miss.join(', ')}° pas sur la figure : « ${d.c.slice(0,80)} »`);
    const nx=await p.$(`#ps-${id} [data-ps="next"]`);if(!nx)break;await nx.click();await p.waitForTimeout(15);}
  /* « Quitter » : retour au choix des angles, figure intacte */
  await p.evaluate(id=>{const b=document.querySelector(`#ps-${id} [data-ps="finish"],#ps-${id} [data-ps="stop"]`);if(b)b.click();},id);
  const back=await p.evaluate(id=>{const m=window.__angles.ALL[id];return m.fx&&m.fx.mode==='pick'&&!!document.querySelector(`#ro-${id} [data-fxgo]`);},id);
  if(!back)issues.push(`${id} : après le pas à pas, on ne revient pas au choix des angles`);
  await p.evaluate(id=>document.querySelector(`#ro-${id} [data-fxtog]`).click(),id);
  const off=await p.evaluate(id=>!window.__angles.ALL[id].fx&&!document.querySelector(`#sv-${id} .fx-hit`),id);if(!off)issues.push(`${id} : l'exercice ne se ferme pas`);
}
/* 2 bis. Vrai toucher (souris et doigt) : chaque angle se choisit, même près d'un rond qu'on peut tirer */
for(const dev of ['mouse','touch']){
  const c=await b.newContext(dev==='touch'?{viewport:{width:810,height:1080},hasTouch:true,isMobile:true}:{viewport:{width:1200,height:900}});const q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));
  const CASES=[['triangle',{}],['paralleles',{}],['paralleles',{mode:'tri',rot:15,tA:55,dd:0,ext:1}],['lire',{fig:'trois'}],['lire',{fig:'etoile'}],['somme',{preset:'p4'}],['bissectrice',{}],['complementaires',{}],['opposes',{}],['adjacents',{}],['supplementaires',{}]];
  for(const [id,st] of CASES){await q.goto(url+'#'+id);await q.waitForTimeout(150);
    await q.evaluate(([id,st])=>{const m=window.__angles.ALL[id];m.setState(st);m.render();document.querySelector(`#ro-${id} [data-fxtog]`).click();},[id,st]);
    const keys=await q.evaluate(id=>[...document.querySelectorAll(`#sv-${id} .fx-hit`)].map(h=>h.dataset.fx),id);const bad=[];
    for(const k of keys){const pos=await q.evaluate(([id,k])=>{const h=document.querySelector(`#sv-${id} .fx-hit[data-fx="${CSS.escape(k)}"]`);h.scrollIntoView({block:'center'});
        const M=h.getScreenCTM();if(h.classList.contains('fx-band')){const L=h.getTotalLength(),q=h.getPointAtLength(L/2),pt=new DOMPoint(q.x,q.y).matrixTransform(M);return{x:pt.x,y:pt.y};}
        /* au milieu de l'angle, aux 3/4 du rayon (le rond qu'on tire est au sommet) */
        const d=h.getAttribute('d').match(/M([\d.-]+) ([\d.-]+)/),vx=+d[1],vy=+d[2],L=h.getTotalLength(),mq=h.getPointAtLength(L/2);const pt=new DOMPoint(vx+(mq.x-vx)*.75,vy+(mq.y-vy)*.75).matrixTransform(M);return{x:pt.x,y:pt.y};},[id,k]);
      if(dev==='touch')await q.touchscreen.tap(pos.x,pos.y);else await q.mouse.click(pos.x,pos.y);await q.waitForTimeout(30);
      const got=await q.evaluate(([id,k])=>{const m=window.__angles.ALL[id];const r=m.fx.giv.includes(k)||m.fx.find.includes(k);m.fx.giv=[];m.fx.find=[];m.render();return r;},[id,k]);if(!got)bad.push(k);}
    if(bad.length)issues.push(`${dev} ${id} ${JSON.stringify(st)} : angles impossibles à toucher : ${bad.join(' ')}`);}
  await c.close();}
/* 3. Copier le pas à pas de l'exercice : il se rejoue tel quel (figure + angles) */
await p.goto(url+'#paralleles');await p.waitForTimeout(120);
const cp=await p.evaluate(()=>{const id='paralleles';document.querySelector(`#ro-${id} [data-fxtog]`).click();document.querySelector(`#ro-${id} [data-fxrnd]`).click();document.querySelector(`#ro-${id} [data-fxgo]`).click();
  document.querySelector(`#ps-${id} [data-ps="next"]`).click();document.querySelector(`#ps-${id} [data-ps="copy"]`).click();document.querySelector(`#ps-${id} [data-ps="done"]`).click();
  const m=window.__angles.ALL[id];return{fx:!!(m.fx&&m.fx.mode==='step'),q:document.querySelectorAll(`#sv-${id} text[data-pk]`).length};});
if(!cp.fx||!cp.q)issues.push('copie du pas à pas : la figure de l\'exercice ne revient pas '+JSON.stringify(cp));
await p.evaluate(()=>{const b=document.querySelector('#ps-paralleles [data-ps="stop"]');if(b)b.click();});
/* 4. Cacher les mesures : un « ? » se montre d'un toucher, puis se recache */
for(const id of ['supplementaires','opposes','triangle','bissectrice']){
  await p.goto(url+'#'+id);await p.waitForTimeout(100);
  const v=await p.evaluate(id=>{const g=()=>document.querySelector(`#ro-${id} [data-guess]`);if(g().getAttribute('aria-pressed')!=='true')g().click();
    const t=()=>document.querySelector(`#sv-${id} text[data-pk]`);if(!t())return'aucun « ? » à toucher';const k=t().dataset.pk;
    const c=()=>document.querySelector(`#sv-${id} text[data-pk="${CSS.escape(k)}"]`);c().dispatchEvent(new MouseEvent('click',{bubbles:true}));const a=c().textContent;
    c().dispatchEvent(new MouseEvent('click',{bubbles:true}));const b=c().textContent;g().click();return a!=='?'&&/\d/.test(a)&&b==='?'?'':`toucher : ${a} puis ${b}`;},id);
  if(v)issues.push(`${id} cacher les mesures : ${v}`);
}
/* 5. Cacher le texte du pas à pas : reste caché d'une étape à l'autre */
await p.goto(url+'#opposes');await p.waitForTimeout(100);
const h=await p.evaluate(()=>{const q=s=>document.querySelector('#ps-opposes '+s);document.querySelector('#m-opposes .cta-row [data-ps="start"]').click();q('[data-ps="hidetxt"]').click();const a=q('.consigne').classList.contains('txt-hidden');q('[data-ps="next"]').click();const b=q('.consigne').classList.contains('txt-hidden');q('[data-ps="hidetxt"]').click();const c=!q('.consigne').classList.contains('txt-hidden');q('[data-ps="stop"]').click();return a&&b&&c;});
if(!h)issues.push('« Cacher le texte » du pas à pas ne marche pas');
console.log('figures',r.n,'exercices',r.ex,'erreurs',errs);console.log(issues.join('\n')||'aucune incohérence');await b.close();})();
