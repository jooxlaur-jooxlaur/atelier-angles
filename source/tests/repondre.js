/* L'élève répond dans l'étape (angles) : chaque question vérifiée est juste (valeurs, raisons, calculs),
   les messages respectent la règle « cerveau fatigué », et l'écran marche (choix, raison, nombre, toucher un angle, réglage, parcours de l'adulte).
   Lancer depuis source/ après node tests/prep1.js (qui crée test.html). */
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const url='file://'+process.cwd()+'/test.html';const issues=[];
await p.goto(url+'#nature');await p.waitForTimeout(150);
/* 1. Questions des parcours prêts et des exercices sur la figure : justes et cohérentes */
const r=await p.evaluate(()=>{const A=window.__angles,out=[],cl=s=>String(s||'').replace(/\^/g,'').replace(/\*\*/g,''),W=s=>cl(s).split(/\s+/).filter(w=>/[A-Za-zÀ-ÿ0-9]/.test(w)).length;
  const fm=x=>String(Math.round(x*100)/100).replace('.',',');
  const court=(z,where)=>{if(!z)return;if(/undefined|NaN|null|\[object|°°/.test(z))out.push(`${where} texte cassé : ${z}`);const S=A.sentLines(z),mx=Math.max(...S.map(W));if(W(z)>32||S.length>4||mx>20)out.push(`${where} trop long : ${cl(z)}`);};
  let nb=0;
  for(const [mod,ps] of Object.entries(A.BUILTIN))for(const P of ps)P.steps.forEach((s,i)=>{const q=s.q,w=`${P.id} étape ${i+1}`;
    if(!q){if(s.answer&&/Combien|Calcule|aigu|obtus|\?$/.test(s.text)&&!/Trouve les 7/.test(s.text))out.push(`${w} : question sans réponse vérifiée : ${s.text}`);return;}nb++;
    if(!s.answer)out.push(`${w} : pas de réponse écrite`);
    if(q.k==='n'){if(!new RegExp('(^|[^\\d,])'+fm(q.v)+'°').test(s.answer)&&!q.est)out.push(`${w} : ${q.v}° absent de la réponse « ${s.answer} »`);
      if(q.tot!=null&&Math.abs(q.tot-q.kn.reduce((a,b)=>a+b,0)-q.v)>0.001)out.push(`${w} : ${q.tot} − ${q.kn} ≠ ${q.v}`);
      if(q.r&&!A.RSN[q.r])out.push(`${w} : raison inconnue ${q.r}`);
      for(const [k,t] of Object.entries(q.traps||{})){if(Math.abs(+k-q.v)<0.001)out.push(`${w} : piège = bonne réponse`);court(t,w+' piège');}
      court(q.why,w+' raison');court(q.help,w+' aide');}
    if(q.k==='ns')q.f.forEach(([l,v])=>{if(!new RegExp(l+' = '+fm(v)+'°').test(s.answer)&&!new RegExp('= '+fm(v)+'°').test(s.answer))out.push(`${w} : ${l} = ${v} absent de la réponse`);});
    if(q.k==='c'){const o=q.o[q.a],ans=s.answer.trim();if(!(ans.toLowerCase().startsWith(o.toLowerCase())||(o==='Non'&&/\bpas\b/.test(ans))))out.push(`${w} : choix « ${o} » mais réponse « ${ans} »`);}
  });
  for(const [k,[t,n]] of Object.entries(A.RSN)){court(t,'raison '+k);court(n,'raison '+k);}
  /* exercices sur la figure : la question de chaque étape = l'angle cherché, la bonne raison, le bon calcul */
  const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));let nf=0,nord=0;
  const CASES={lire:()=>({fig:["deux","trois","plat","paral","etoile"][R(0,4)]}),adjacents:()=>({preset:["ok","sommet","cote","dedans"][R(0,3)]}),
    complementaires:()=>({th:R(5,85)}),supplementaires:()=>({th:R(5,175)}),somme:()=>({preset:["p2","p3","p4","droit","trap"][R(0,4)]}),
    opposes:()=>{const a=R(0,170),k=R(20,160);return{r:[a,a+k,a+180,a+180+k].map(x=>x%360)};},
    bissectrice:()=>({dX:R(0,60),dY:R(80,180),step:R(1,4)}),
    paralleles:()=>Math.random()<.5?{phi:R(30,150),psi:Math.random()<.6?0:R(-15,15),rot:[0,25,70,115,155][R(0,4)]}:{mode:"tri",rot:[0,15,180,345][R(0,3)],tA:R(40,72),dd:Math.random()<.6?0:R(-8,8),ext:R(0,1)},
    triangle:()=>({V:[{x:R(40,150),y:R(150,215)},{x:R(250,370),y:R(150,215)},{x:R(120,280),y:R(30,110)}]})};
  const RT={plat:['plat'],tri:['tri'],opp:['opp'],bis:['bis'],bis2:['bis'],par:['z','f'],sum:['sum','droit']};
  for(const id of Object.keys(CASES))for(let t=0;t<25;t++){const m=A.ALL[id];m.setState(CASES[id]());const g=m.geom();if(g.msg)continue;const M=A.fxModel(g);
    for(let k=0;k<5;k++){const x=A.fxRandom(M);if(!x)break;const st0=A.fxLesson(m,M,x.giv,x.find),st=st0&&st0.filter(s=>!s.rule);if(!st)continue;const K=A.fxSolve(M,x.giv);
      const q0=st[0].q;if(!q0||q0.k!=='tap'||!q0.ok.includes(q0.plan[0])||!st[0].state.fx.tap)out.push(`${id} : 1re étape sans « touche l'angle »`);
      else for(const o of q0.ok){const d=K.get(o);if(!(d.by==='code'||d.from.every(f=>x.giv.includes(f)||K.get(f).by==='code')))out.push(`${id} : ${M.byId[o].name} accepté pour commencer mais pas calculable tout de suite`);}
      /* deviner : la nature annoncée est celle de la vraie mesure ; ranger : les lignes = la raison puis le calcul de l'angle cherché */
      for(const s of st){const q=s.q;if(!q)continue;
        if(q.k==='c'){const v=M.byId[x.find[0]].v,want=v<90?0:v===90?1:2;if(q.a!==want)out.push(`${id} : devine ${q.o[q.a]} pour ${v}°`);if(Math.abs(v-90)<15&&v!==90)out.push(`${id} : devine trop serré (${v}°)`);}
        if(q.k==='ord'){const t=s.state.fx.hl[0],a=M.byId[t];if(!x.find.includes(t))out.push(`${id} : rédaction d'un angle pas cherché`);
          const last=q.o[q.o.length-1].match(/= (\d+(?:,\d+)?)°\.$/);if(!last||Math.abs(parseFloat(last[1].replace(',','.'))-a.v)>0.01)out.push(`${id} : rédaction finit sur ${last&&last[1]} ≠ ${a.v}`);
          if(q.o.length<3||q.o.length>6)out.push(`${id} : rédaction de ${q.o.length} lignes`);for(const l of q.o)court(l,id+' rédaction');nord++;}}
      st.slice(1,-1).filter(s=>!(s.q&&(s.q.k==='ord'||s.q.k==='c'))&&!s.rule).forEach((s,i)=>{nf++;const q=s.q,a=M.byId[s.state.fx.q],w=`${id} étape ${i+2}`,d=K.get(a.id);
        if(!q||q.k!=='n'){out.push(`${w} : pas de question`);return;}
        if(Math.abs(q.v-a.v)>0.001)out.push(`${w} : question ${q.v} ≠ ${a.name} = ${a.v}`);
        if(d.by==='code'){if(q.r!=='droit'||q.v!==90)out.push(`${w} : angle codé mal demandé`);}
        else{if(!RT[d.rel.t].includes(q.r))out.push(`${w} : raison ${q.r} pour une relation ${d.rel.t}`);
          if(d.rel.t==='par'&&q.r!==(d.rel.kind==='ai'?'z':'f'))out.push(`${w} : Z/F inversé`);}
        if(q.tot!=null&&Math.abs(q.tot-q.kn.reduce((a,b)=>a+b,0)-q.v)>0.001)out.push(`${w} : ${q.tot} − ${q.kn} ≠ ${q.v}`);
        for(const k of Object.keys(q.traps||{}))if(Math.abs(+k-q.v)<0.001)out.push(`${w} : piège = bonne réponse`);
        if(s.text!==q.ask.replace(/Combien mesure/,q.why+' Combien mesure'))out.push(`${w} : texte ≠ question + raison`);
        for(const z of [q.ask,q.why,q.help,...Object.values(q.traps||{})])court(z,w);
        /* les indices ne donnent pas la réponse */
        if(q.help&&new RegExp('(^|[^\\d,])'+fm(q.v)+'°').test(q.help)&&!(q.kn||[]).some(v=>Math.abs(v-q.v)<.001))out.push(`${w} : l'aide donne la réponse : ${q.help}`);
        /* chaque piège reconnu donne un message, une erreur au hasard aussi */
        for(const bad of [q.v+1,q.v+10])court(A.tqWhy(q,bad,1),w+' indice'),court(A.tqWhy(q,bad,2),w+' aide');
        if(q.tot!=null){const tw=A.tqWhy(q,q.tot+q.kn.reduce((a,b)=>a+b,0),1);if(!/ajouté/.test(tw)||/°°/.test(tw))out.push(`${w} : « tu as ajouté » non reconnu : ${tw}`);}
      });
    }}
  /* Nature : l'exercice fabriqué avec l'angle de l'élève, pour chaque mesure de 0° à 180° */
  {const m=A.ALL.nature,cat=t=>t===0?'nul':t<90?'aigu':t===90?'droit':t<180?'obtus':'plat';
    for(let th=0;th<=180;th++){m.setState({th});const st=m.myLesson(),w='nature '+th+'°';
      st.forEach((s,i)=>{court(s.text,w+' étape '+(i+1));court(s.answer,w+' réponse '+(i+1));if(s.state.th!==th)out.push(w+' : la figure change');
        const q=s.q;if(!q)return;
        if(q.k==='c'){const o=q.o[q.a].toLowerCase();if(q.o.length===4&&o!==cat(th))out.push(`${w} : nature « ${o} » ≠ ${cat(th)}`);
          if(q.o.length===3&&q.a!==(th<90?0:th===90?1:2))out.push(w+' : comparaison au coin de feuille fausse');}
        if(q.k==='n'){if(q.v!==th)out.push(`${w} : mesure ${q.v}`);for(const k of Object.keys(q.traps||{}))if(+k!==180-th||+k===th)out.push(w+' : piège rapporteur faux');}
        if(q.est)for(const x of [th-25,th+25,th>90?60:120])if(x>=0&&x<=180)court(A.tqWhy(q,x,1),w+' estimer');
      });
      if(!/Bravo/.test(st[st.length-1].text)||!new RegExp('mesure '+th+'°').test(st[st.length-1].text))out.push(w+' : bilan faux');}}
  /* sauvegarde : une question bien formée passe, une mal formée est enlevée */
  if(!A.cleanQ({k:'n',v:42}).q||A.cleanQ({k:'n',v:'42'}).q||A.cleanQ({k:'c',o:['a'],a:3}).q||!A.cleanQ({k:'c',o:['Oui','Non'],a:1}).q)out.push('cleanQ : mauvais tri');
  if(nord<20)out.push(`seulement ${nord} rédactions à ranger`);return{out,nb,nf,nord};});
issues.push(...r.out);console.log('questions des parcours prêts',r.nb,'· étapes d\'exercices vérifiées',r.nf);

/* 2. Écran : choix, raison puis nombre, aide ciblée */
const step=async(mod,pid,i)=>{await p.goto(url+'#'+mod);await p.waitForTimeout(120);await p.evaluate(([mod,pid,i])=>{localStorage.setItem('angles-try','1');},[mod,pid,i]);
  await p.reload();await p.waitForTimeout(150);
  await p.evaluate(([mod,pid,i])=>{const s=document.querySelector(`#ps-${mod} [data-psel]`);s.value=pid;s.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector(`#ps-${mod} [data-ps="start"]`).click();document.querySelector(`#ps-${mod} .dots [data-go="${i}"]`).click();},[mod,pid,i]);};
const txt=async mod=>p.evaluate(mod=>{const e=document.querySelector(`#ps-${mod} .try-msg`);return e?e.innerText.replace(/\s+/g,' '):'';},mod);
const has=async(mod,sel)=>p.evaluate(([mod,sel])=>!!document.querySelector(`#ps-${mod} ${sel}`),[mod,sel]);
// nature : choix faux puis juste
await step('nature','b-nat1',5);
await p.click('#ps-nature [data-tk="c"][data-v="2"]');let t=await txt('nature');if(!/Pas « Obtus »/.test(t))issues.push('choix faux : message '+t);
await p.click('#ps-nature [data-tk="c"][data-v="0"]');t=await txt('nature');if(!/Oui/.test(t)||!(await has('nature','.answer')))issues.push('choix juste : '+t);
// complémentaires, étape 6 : raison, puis nombre (piège « ajouté »), puis juste
await step('complementaires','b-com1',5);
if(!(await has('complementaires','[data-tk="r"]')))issues.push('raison non demandée');
const wrongR=await p.evaluate(()=>[...document.querySelectorAll('#ps-complementaires [data-tk="r"]')].find(b=>b.dataset.v!=='droit'&&b.dataset.v!=='sum').dataset.v);
await p.click(`#ps-complementaires [data-tk="r"][data-v="${wrongR}"]`);t=await txt('complementaires');if(!/ne donne pas la réponse|Regarde plutôt|Ça marche aussi|Il faut aussi/.test(t))issues.push('mauvaise raison : '+t);
await p.click('#ps-complementaires [data-tk="r"][data-v="droit"]');if(!(await has('complementaires','.try-why')))issues.push('raison juste sans explication');
await p.fill('#ps-complementaires input[data-trin="0"]','160');await p.keyboard.press('Enter');t=await txt('complementaires');if(!/ajouté/.test(t))issues.push('piège 90+70 : '+t);
await p.fill('#ps-complementaires input[data-trin="0"]','abc');await p.click('#ps-complementaires [data-tk="n"]');t=await txt('complementaires');if(!/nombre/.test(t))issues.push('texte : '+t);
await p.fill('#ps-complementaires input[data-trin="0"]','20');await p.click('#ps-complementaires [data-tk="n"]');t=await txt('complementaires');if(!/Juste/.test(t)||!(await has('complementaires','.answer')))issues.push('20 : '+t);
// opposés : plusieurs cases
await step('opposes','b-opp1',9);
await p.fill('#ps-opposes input[data-trin="0"]','70');await p.fill('#ps-opposes input[data-trin="1"]','70');await p.fill('#ps-opposes input[data-trin="2"]','110');await p.click('#ps-opposes [data-tk="n"]');
if(!(await has('opposes','input[data-trin="1"].bad')))issues.push('case fausse non signalée');
await p.fill('#ps-opposes input[data-trin="1"]','110,0');await p.click('#ps-opposes [data-tk="n"]');t=await txt('opposes');if(!/Juste/.test(t))issues.push('plusieurs cases : '+t);
// estimer
await step('nature','b-nat2',1);await p.fill('#ps-nature input[data-trin="0"]','60');await p.click('#ps-nature [data-tk="n"]');t=await txt('nature');if(!/plus de 90/.test(t))issues.push('estimer 60 : '+t);
await p.fill('#ps-nature input[data-trin="0"]','130');await p.click('#ps-nature [data-tk="n"]');t=await txt('nature');if(!/Bonne estimation/.test(t))issues.push('estimer 130 : '+t);
// 3 erreurs : la réponse s'affiche
await step('bissectrice','b-bis1',2);for(const v of ['10','11','12']){await p.fill('#ps-bissectrice input[data-trin="0"]',v);await p.click('#ps-bissectrice [data-tk="n"]');}
if(!(await has('bissectrice','.answer')))issues.push('3 erreurs : pas de réponse');

/* 3. Exercice sur la figure : toucher l'angle par lequel commencer, puis raison et nombre */
await p.goto(url+'#supplementaires');await p.waitForTimeout(150);
const ok=await p.evaluate(()=>{const A=window.__angles,m=A.ALL.supplementaires;m.setState({th:130});m.render();document.querySelector('#ro-supplementaires [data-fxtog]').click();
  const M=m.fxM,small=M.angles.filter(a=>a.atom);const giv=small.find(a=>Math.abs(a.v-130)<.01),fnd=small.find(a=>Math.abs(a.v-50)<.01);if(!giv||!fnd)return 'angles introuvables';
  m.fx.giv=[giv.id];m.fx.find=[fnd.id];m.render();document.querySelector('#ro-supplementaires [data-fxgo]').click();
  const tap=id=>document.querySelector(`#sv-supplementaires .fx-hit[data-fx="${CSS.escape(id)}"]`);if(!tap(giv.id)||!tap(fnd.id))return 'pas de zone à toucher';
  tap(giv.id).dispatchEvent(new MouseEvent('click',{bubbles:true}));const m1=document.querySelector('#ps-supplementaires .try-msg').innerText;
  tap(fnd.id).dispatchEvent(new MouseEvent('click',{bubbles:true}));const m2=document.querySelector('#ps-supplementaires .try-msg').innerText;
  document.querySelector('#ps-supplementaires [data-ps="next"]').click();
  /* devine d'abord : 50°, c'est aigu */
  const g=document.querySelector('#ps-supplementaires .consigne').innerText;document.querySelector('#ps-supplementaires [data-tk="c"][data-v="0"]').click();const m3=document.querySelector('#ps-supplementaires .try-msg').innerText;
  document.querySelector('#ps-supplementaires [data-ps="next"]').click();
  const c=document.querySelector('#ps-supplementaires .consigne').innerText,r=!!document.querySelector('#ps-supplementaires [data-tk="r"][data-v="plat"]');
  /* la rédaction dans l'ordre : avant-dernière étape */
  const P=A.LS,dots=document.querySelectorAll('#ps-supplementaires .dots [data-go]');dots[dots.length-2].click();
  const q=document.querySelector('#ps-supplementaires .consigne').innerText,pick=k=>document.querySelector(`#ps-supplementaires [data-tk="o"][data-v="${k}"]`).click();
  const L=document.querySelectorAll('#ps-supplementaires [data-tk="o"]').length;if(L<3)return 'rédaction : '+L+' lignes';
  pick(1);pick(0);for(let k=2;k<L;k++)pick(k);document.querySelector('#ps-supplementaires [data-tk="ov"]').click();const o1=document.querySelector('#ps-supplementaires .try-msg').innerText;
  /* enlever une ligne rangée n'enlève qu'elle */
  const before=document.querySelectorAll('#ps-supplementaires [data-tk="ou"]').length;document.querySelector('#ps-supplementaires [data-tk="ou"][data-v="1"]').click();
  const after=document.querySelectorAll('#ps-supplementaires [data-tk="ou"]').length;if(after!==before-1)return 'enlever une ligne : '+before+' → '+after;
  while(document.querySelector('#ps-supplementaires [data-tk="ou"]'))document.querySelector('#ps-supplementaires [data-tk="ou"]').click();for(let k=0;k<L;k++)pick(k);document.querySelector('#ps-supplementaires [data-tk="ov"]').click();
  const o2=document.querySelector('#ps-supplementaires .try-msg').innerText,shown=document.querySelectorAll('#ps-supplementaires .ord-ok li').length;
  return {m1,m2,g,m3,c,r,q,o1,o2,shown,L};});
if(typeof ok==='string')issues.push('figure : '+ok);
else{if(!/donné/.test(ok.m1))issues.push('toucher l\'angle donné : '+ok.m1);if(!/Oui/.test(ok.m2))issues.push('toucher le bon angle : '+ok.m2);
  if(/alignés/.test(ok.c))issues.push('la raison est déjà écrite avant de la choisir : '+ok.c);if(!ok.r)issues.push('choix « Points alignés » absent');
  if(!/devine/i.test(ok.g)||!/Oui/.test(ok.m3))issues.push('devine : '+ok.g+' / '+ok.m3);
  if(!/dans l'ordre/.test(ok.q))issues.push('rédaction : consigne '+ok.q);if(!/ligne 1/.test(ok.o1))issues.push('rédaction mal rangée : '+ok.o1);if(!/Juste/.test(ok.o2)||ok.shown!==ok.L)issues.push('rédaction rangée : '+ok.o2);}

/* 3 bis. « Exercice sur cette figure » pendant un pas à pas, puis reprendre à la même étape ; Nature fabrique son exercice */
await step('adjacents','b-adj1',2);
await p.click('#ps-adjacents [data-ps="myfig"]');
const rs=await p.evaluate(()=>{const m=window.__angles.ALL.adjacents;return{pick:!!(m.fx&&m.fx.mode==='pick'),btn:document.querySelector('#ps-adjacents [data-ps="resume"]')?.innerText||''};});
if(!rs.pick)issues.push('pendant un pas à pas : l\'exercice sur la figure ne s\'ouvre pas');if(!/étape 3/.test(rs.btn))issues.push('bouton reprendre : '+rs.btn);
await p.click('#ps-adjacents [data-ps="resume"]');
const back=await p.evaluate(()=>{const A=window.__angles;return A.LS.mod==='adjacents'&&A.LS.pid==='b-adj1'&&A.LS.i===2&&!A.ALL.adjacents.fx;});if(!back)issues.push('reprendre : pas revenu à l\'étape 3');
await p.goto(url+'#nature');await p.waitForTimeout(150);
const nat=await p.evaluate(()=>{const m=window.__angles.ALL.nature;m.setState({th:118});m.render();const b=document.querySelector('#ro-nature [data-fxtog]');if(!b)return 'pas de bouton';b.click();const A=window.__angles;return A.LS.mod==='nature'&&/Exercice/.test(document.querySelector('#ps-nature .ps-top').innerText)?'ok':'pas lancé';});
if(nat!=='ok')issues.push('Nature : '+nat);
await p.click('#ps-nature [data-tk="c"][data-v="2"]');if(!/Oui/.test(await txt('nature')))issues.push('Nature : comparer au coin de feuille');
await p.evaluate(()=>document.querySelector('#ps-nature [data-ps="stop"]').click());
if(await p.evaluate(()=>window.__angles.ALL.nature.th)!==118)issues.push('Nature : l\'angle de l\'élève est perdu');

/* 4. Réglage « L'élève répond dans l'appli » éteint : plus de case, le texte complet revient */
await step('complementaires','b-com1',5);
await p.evaluate(()=>{document.getElementById('tryon').click();});
if(await has('complementaires','.try'))issues.push('réglage éteint : la case reste');
await p.evaluate(()=>{document.getElementById('tryon').click();});

/* 5. Parcours de l'adulte : réponse attendue, gardée après rechargement */
await p.goto(url+'#adjacents');await p.waitForTimeout(150);
await p.evaluate(()=>{document.querySelector('#ps-adjacents [data-ps="new"]').click();});
await p.fill('#ps-adjacents textarea[data-f="text"]','Combien mesure le petit angle ?');await p.fill('#ps-adjacents input[data-f="qv"]','42');
await p.evaluate(()=>document.querySelector('#ps-adjacents [data-ps="done"]').click());await p.waitForTimeout(1000);
await p.reload();await p.waitForTimeout(200);
const mine=await p.evaluate(()=>{const s=document.querySelector('#ps-adjacents [data-psel]');const o=[...s.options].find(o=>/Mon parcours/.test(o.text));if(!o)return 'options : '+[...s.options].map(o=>o.text).join(' / ')+' · '+localStorage.getItem('angles-creations-v1');s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#ps-adjacents [data-ps="start"]').click();return !!document.querySelector('#ps-adjacents input[data-trin]');});
if(typeof mine==='string')issues.push(mine);else if(!mine)issues.push('parcours de l\'adulte : la réponse attendue est perdue');
else{await p.fill('#ps-adjacents input[data-trin="0"]','42');await p.click('#ps-adjacents [data-tk="n"]');t=await txt('adjacents');if(!/Juste/.test(t))issues.push('parcours adulte 42 : '+t);}

if(errs.length)issues.push(...errs.map(e=>'erreur JS : '+e));
console.log(issues.length?issues.join('\n'):'aucune incohérence');await b.close();process.exit(issues.length?1:0);})();
