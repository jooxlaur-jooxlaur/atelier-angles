/* 📐 Rapporteur de la Trousse (T2, source/commun/trousse.js) sur l'Atelier des angles.
   1. Posé près du sommet : son centre va sur O, son 0 sur [OA), il lit 50° (Nature, angle de départ).
   2. Tourné à l'envers : aimant fort (par défaut), il se recale et se retourne seul (50°) ;
      aimant faible : il garde le côté, le demi-disque reste de l'autre côté (rien à lire) ; « Retourner » : 50° de nouveau.
   3. « Lis toi-même » : « ? » à la place de la mesure ; l'autre rangée, presque, juste, 3 essais → la réponse, jamais « faux ».
   4. « Tracer » : toucher la rangée à 120°, Tracer → un trait qui part de O, à 120° de [OA).
   5. ✓ Fini, puis on bouge B : le rapporteur reste et lit la nouvelle mesure.
   6. Posé sur chaque point de chaque figure : pas d'erreur, une mesure lue entre 1° et 180°.
   7. Les fractions n'ont pas de rapporteur ; réglages gardés sur l'appareil ; rien ne déborde à 320 px.
   Lancer depuis source/ : node tests/rapporteur.js */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const bad=[],errs=[];const ok=(c,m)=>{if(!c)bad.push(m);};
const mk=(src,name)=>{let body=fs.readFileSync(src,'utf8');if(!/^\s*<!doctype/i.test(body))body='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>'+body+'</body></html>';const f=path.join(path.dirname(path.resolve(src)),name);fs.writeFileSync(f,body);return f;};
const PA=mk('atelier-angles.html','test-rapporteur.html'),PF=mk('fractions/atelier-fractions.html','test-rapporteur.html');
const b=await chromium.launch();
try{
for(const W of [414,320]){
const p=await (await b.newContext({viewport:{width:W,height:W===320?568:896}})).newPage();
p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto('file://'+PA);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('angles-intro','1');});await p.reload();await p.waitForTimeout(300);
await p.evaluate(()=>location.hash='#nature');await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('#sv-nature').scrollIntoView({block:'start'}));await p.waitForTimeout(150);
await p.evaluate(()=>{const svg=document.querySelector('#sv-nature');
  /* un geste en coordonnées de la figure (souris fabriquée, envoyée au dessin comme le ferait la capture du pointeur) */
  window.__g=(pts)=>{const M=svg.getScreenCTM(),sc=q=>({x:M.a*q.x+M.c*q.y+M.e,y:M.b*q.x+M.d*q.y+M.f});const ev=(t,q)=>{const s=sc(q);svg.dispatchEvent(new PointerEvent(t,{pointerType:'mouse',pointerId:1,isPrimary:true,clientX:s.x,clientY:s.y,bubbles:true,cancelable:true,buttons:t==='pointerup'?0:1}));};
    ev('pointerdown',pts[0]);for(let i=1;i<pts.length;i++)ev('pointermove',pts[i]);ev('pointerup',pts[pts.length-1]);};
  window.__R=()=>{const R=__angles.INK.nature&&__angles.INK.nature.R;return R?{x:R.x,y:R.y,a:R.a,s:R.s,on:R.on,target:R.target,arm:R.arm,msg:R.msg,r:R.r}:null;};
  window.__pol=(R,r,v)=>{const d=(R.a-R.s*v)*Math.PI/180;return {x:R.x+r*Math.cos(d),y:R.y+r*Math.sin(d)};};});
const bar=k=>p.locator(`#m-nature .ink-bar [data-ink="${k}"]`).first();
const tap=async k=>{try{await bar(k).click({timeout:2500});await p.waitForTimeout(80);return true;}catch(e){bad.push(`${W} px : bouton « ${k} » introuvable`);return false;}};
const R=()=>p.evaluate(()=>__R());
const m=await p.evaluate(()=>{const n=__angles.ALL.nature;return {O:n.O||{x:200,y:240},th:n.th};});
/* 1. aimant */
await p.locator('#m-nature .ink-tog').click();await p.waitForTimeout(80);
ok(await bar('t').count()>0&&await p.locator('#m-nature .ink-bar [data-v="r"]').count()===1,'pas de 📐 Rapporteur dans la barre');
await p.locator('#m-nature .ink-bar [data-v="r"]').click();await p.waitForTimeout(80);
let r=await R();ok(r,'le rapporteur n\'apparaît pas');
if(r){const from={x:r.x,y:r.y-r.r*.4},to={x:m.O.x+9,y:m.O.y-7-r.r*.4};await p.evaluate(([f,t])=>__g([f,{x:(f.x+t.x)/2,y:(f.y+t.y)/2},t]),[from,{x:to.x,y:to.y}]);await p.waitForTimeout(120);
  r=await R();ok(Math.abs(r.x-m.O.x)<.01&&Math.abs(r.y-m.O.y)<.01,`${W} px : le centre ne s'accroche pas au sommet (${r.x},${r.y})`);
  ok(r.on&&r.target===Math.round(m.th),`${W} px : il ne lit pas ${m.th}° (${JSON.stringify(r)})`);
  ok(await p.evaluate(th=>[...document.querySelectorAll('#sv-nature .tr-deco text')].some(t=>t.textContent===th+'°'),Math.round(m.th)),'la mesure lue n\'est pas écrite au bord');
  ok(/rangée allumée/.test(await p.locator('#m-nature .ink-bar .hint').textContent()),'l\'aide ne parle pas de la rangée allumée');
/* 2. tourné à l'envers, puis Retourner */
  const k=await p.evaluate(()=>{const R=__R();return __pol(R,R.r+14,90);});const k2=await p.evaluate(()=>{const R=__R();return __pol(R,R.r+14,-90);});
  const turn=async()=>{const k=await p.evaluate(()=>{const R=__R();return __pol(R,R.r+14,90);}),k2=await p.evaluate(()=>{const R=__R();return __pol(R,R.r+14,-90);}),mid=await p.evaluate(()=>{const R=__R();return __pol(R,R.r+14,0);});
    await p.evaluate(([a,b,c])=>__g([a,b,c]),[k,mid,k2]);await p.waitForTimeout(120);return R();};
  r=await turn();ok(r.on&&r.target===Math.round(m.th),`aimant fort, tourné à l'envers : il ne se recale pas sur ${m.th}° (${JSON.stringify(r)})`);
  await tap('set');await tap('mag');ok(/"mag":0/.test(await p.evaluate(()=>localStorage.getItem('trousse-rapporteur')||'')),'réglage « Aimant fort » pas gardé');
  r=await turn();ok(r.on&&r.target==null,`aimant faible, à l'envers : il devrait rester accroché à [OA) sans rien lire (${JSON.stringify(r)})`);
  await tap('flip');r=await R();ok(r.on&&r.target===Math.round(m.th),`« Retourner » : il ne relit pas ${m.th}° (${JSON.stringify(r)})`);
  await tap('mag');
/* 3. Lis toi-même */
  await tap('self');
  ok(await p.evaluate(()=>[...document.querySelectorAll('#sv-nature .tr-deco text')].some(t=>t.textContent==='?')),'« Lis toi-même » : pas de « ? »');
  ok(!(await p.evaluate(th=>[...document.querySelectorAll('#sv-nature text,#ro-nature')].some(t=>t.textContent.includes(th+'°')),Math.round(m.th))),'« Lis toi-même » : la mesure reste écrite (rapporteur, figure ou résultat)');
  const ans=async v=>{try{await p.locator('#m-nature .tr-in').fill(String(v),{timeout:2500});}catch(e){return 'PAS DE CASE';}await tap('chk');return (await R()).msg||'';};
  let t=await ans(180-Math.round(m.th));ok(/autre rangée/.test(t),'l\'autre rangée pas reconnue : '+t);
  t=await ans(Math.round(m.th)-3);ok(/Presque/.test(t),'« presque » pas reconnu : '+t);
  t=await ans(17);ok(/Ce n'est pas grave/.test(t)&&t.includes(Math.round(m.th)+'°'),'3e essai : pas de réponse donnée : '+t);
  t=await ans(Math.round(m.th));ok(/✓/.test(t),'la bonne réponse n\'est pas reconnue : '+t);
  if(await p.locator('#m-nature .tr-in').count())await p.locator('#m-nature .tr-in').fill(String(Math.round(m.th)));if(await p.locator('#m-nature .tr-in').count())await p.locator('#m-nature .tr-in').press('Enter');await p.waitForTimeout(80);ok(/✓/.test((await R()).msg||''),'Entrée ne valide pas');
  ok(/"self":true/.test(await p.evaluate(()=>localStorage.getItem('trousse-rapporteur')||'')),'réglage « Lis toi-même » pas gardé sur l\'appareil');
  await tap('self');ok(await p.evaluate(()=>!document.getElementById('guess').checked),'« Lis toi-même » arrêté : les mesures de la figure restent cachées');
/* 4. Tracer à 120° */
  const q=await p.evaluate(()=>{const R=__R();return __pol(R,R.r-6,120);});await p.evaluate(q=>__g([q]),q);await p.waitForTimeout(80);
  r=await R();ok(r.arm===120,'toucher la rangée à 120° ne choisit pas 120 ('+r.arm+')');
  const n0=await p.evaluate(()=>__angles.INK.nature.S.length);await tap('draw');
  const S=await p.evaluate(()=>__angles.INK.nature.S.slice(-1)[0]);ok(await p.evaluate(()=>__angles.INK.nature.S.length)===n0+1,'Tracer n\'ajoute pas de trait');
  if(S){const [a,c]=S.pts,ang=Math.atan2(c[1]-a[1],c[0]-a[0])*180/Math.PI,v=((r.s*(r.a-ang))%360+360)%360;ok(Math.hypot(a[0]-m.O.x,a[1]-m.O.y)<.6&&Math.abs(v-120)<.6,`le trait tracé ne fait pas 120° depuis O (${v.toFixed(1)}°)`);}
/* 5. ✓ Fini, on bouge B : la mesure suit */
  await tap('off');const B=await p.evaluate(()=>{const n=__angles.ALL.nature,O=n.O||{x:200,y:240},L=n.len||180,t=n.th*Math.PI/180;return {x:O.x+L*Math.cos(t),y:O.y-L*Math.sin(t)};});
  await p.evaluate(([B,O])=>{const d=Math.atan2(B.y-O.y,B.x-O.x)-25*Math.PI/180,L=Math.hypot(B.x-O.x,B.y-O.y);__g([B,{x:O.x+L*Math.cos(d),y:O.y+L*Math.sin(d)}]);},[B,m.O]);await p.waitForTimeout(120);
  const th2=await p.evaluate(()=>__angles.ALL.nature.th);r=await R();ok(th2!==m.th,'B n\'a pas bougé (test)');ok(r&&r.on&&r.target===Math.round(th2),`B bougé : le rapporteur ne lit pas ${th2}° (${JSON.stringify(r)})`);
/* 7. rien ne déborde */
  await p.locator('#m-nature .ink-tog').click();await p.waitForTimeout(80);if(!(await p.locator('#m-nature .tr-opts').count()))await tap('set');
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${W} px : la page déborde avec la barre du rapporteur`);
  /* « Lis toi-même » cache les mesures le temps de lire, sans changer le réglage gardé ; « Enlever » les remontre */
  const gs=()=>p.evaluate(()=>({on:document.getElementById('guess').checked,ls:localStorage.getItem('angles-guess')}));
  const g0=await gs();await tap('self');let g1=await gs();ok(g1.on&&g1.ls===g0.ls,'« Lis toi-même » : mesures pas cachées, ou « Cacher les mesures » gardé sur l\'appareil ('+JSON.stringify([g0,g1])+')');
  await tap('rx');ok(!(await R()),'« Enlever le rapporteur » ne l\'enlève pas');
  g1=await gs();ok(!g1.on&&g1.ls===g0.ls,'« Enlever » après « Lis toi-même » : les mesures de la figure restent cachées ('+JSON.stringify(g1)+')');
  await p.locator('#m-nature .ink-bar [data-ink="t"][data-v="r"]').click();await p.waitForTimeout(80);if(!(await p.locator('#m-nature .tr-opts').count()))await tap('set');
  await tap('self');await tap('rx');
}
/* 6. chaque point de chaque figure */
if(W===414){const res=await p.evaluate(async()=>{const out={n:0,on:0,bad:[]};for(const id of Object.keys(__angles.ALL)){const m=__angles.ALL[id];if(!m.svg||!m.svg.querySelector)continue;
    location.hash='#'+id;await new Promise(r=>setTimeout(r,60));const I=__angles.inkOf(id);
    const pts=[...m.svg.querySelectorAll("circle.dot,circle[class*='dot']")].filter(c=>!c.closest('g.ink,g.tr-prot')).map(c=>({x:+c.getAttribute('cx'),y:+c.getAttribute('cy')}));
    const svg=m.svg,M=()=>svg.getScreenCTM(),ev=(t,q)=>{const c=M(),x=c.a*q.x+c.c*q.y+c.e,y=c.b*q.x+c.d*q.y+c.f;svg.dispatchEvent(new PointerEvent(t,{pointerType:'mouse',pointerId:1,isPrimary:true,clientX:x,clientY:y,bubbles:true,cancelable:true,buttons:t==='pointerup'?0:1}));};
    I.on=true;I.tool='r';
    for(const q of pts.slice(0,8)){const vb=svg.viewBox.baseVal;I.R={x:vb.x+vb.width/2,y:vb.y+vb.height*.72,r:100,a:7,s:1,arm:null,t:0,msg:""};m.render();
      /* on le prend dans le demi-disque et on le lâche à 5 unités du point : l'aimant fait le reste */
      const p0={x:I.R.x,y:I.R.y-40},d={x:q.x+4-I.R.x,y:q.y+3-I.R.y};ev('pointerdown',p0);ev('pointermove',{x:p0.x+d.x/2,y:p0.y+d.y/2});ev('pointermove',{x:p0.x+d.x,y:p0.y+d.y});ev('pointerup',{x:p0.x+d.x,y:p0.y+d.y});
      out.n++;const R=I.R;if(!R)continue;if(Math.hypot(R.x-q.x,R.y-q.y)>.01&&!m.svg.querySelectorAll("circle.dot,circle[class*='dot']").length)continue;
      if(!R.on)(out.off=out.off||[]).push(id+'@'+Math.round(q.x)+','+Math.round(q.y)+' R='+Math.round(R.x)+','+Math.round(R.y)+' a='+Math.round(R.a));
      if(R.on){out.on++;if(R.target!=null&&!(R.target>=1&&R.target<=180))out.bad.push(id+' '+R.target);}}
    I.R=null;I.on=false;I.tool='p';m.render();if(m.inkSync)m.inkSync();}return out;});
  ok(res.n>=10&&res.on===res.n,'rapporteur lâché près d\'un point (aimant fort) : il ne s\'accroche pas toujours '+JSON.stringify(res));ok(!res.bad.length,'mesures impossibles : '+res.bad.join(', '));}
await p.close();}
/* les fractions : pas de rapporteur */
const pf=await (await b.newContext({viewport:{width:414,height:896}})).newPage();pf.on('pageerror',e=>errs.push('fractions : '+e.message));await pf.route(/fonts\.g/,r=>r.abort());
await pf.goto('file://'+PF);await pf.evaluate(()=>{localStorage.clear();localStorage.setItem('fr-intro','1');});await pf.reload();await pf.waitForTimeout(300);
await pf.evaluate(()=>location.hash='#parts');await pf.waitForTimeout(200);await pf.locator('#m-parts .ink-tog').click();await pf.waitForTimeout(80);
ok(await pf.locator('#m-parts .ink-bar [data-v="r"]').count()===0,'les fractions proposent un rapporteur');
}finally{await b.close();fs.unlinkSync(PA);fs.unlinkSync(PF);}
if(errs.length)bad.push('erreurs JS : '+errs.slice(0,3).join(' | '));
if(bad.length){console.log('ÉCHEC\n- '+bad.join('\n- '));process.exit(1);}
console.log('rapporteur : tout est bon');})();
