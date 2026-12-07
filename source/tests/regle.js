/* 📏 Règle graduée et 📐 Équerre de la Trousse (T4, source/commun/trousse.js), sur le Tableau des angles (exemple « Un triangle » :
   A(70 ; 240), B(330 ; 240), C(170 ; 60) ; 40 unités = 1 cm, donc AB = 6,5 cm).
   1. Règle : pendant le glissé, une règle graduée suit le doigt et la longueur s'écrit (« 5,1 cm ») ; lâché hors d'un point = au millimètre.
      « Mettre à 6 cm » : le trait mesure exactement 6 cm (aussi avec la touche Entrée, « 4,5 ») ; « abc » : un message, rien ne change.
   2. Toucher [AB] : un trait de mesure « 6,5 cm » ; toucher le vide : un message (jamais rien sans explication).
   3. Échelle : « ce trait mesure en vrai 13 cm » → les longueurs suivent ; gardée avec la figure (rechargement) ; « Annuler » du Tableau la remet ; « Échelle de départ ».
   4. Équerre : posée sur [AB] (bord 1 calé), glissée vers C → son coin va au pied de C (aimant) ; elle glisse sans quitter le trait ;
      « Tracer la perpendiculaire » : perpendiculaire à (AB), passe par C. Retourner ; le rond ↻ la fait tourner.
   5. Parallèle par glissement : la règle se pose, l'équerre glisse contre elle jusqu'à C ; « Tracer la parallèle » : parallèle à (AB) par C.
      « Montre-moi » : l'équerre glisse seule jusqu'à C (animation ; mouvement réduit = tout de suite).
   6. 2 doigts : l'équerre et le rapporteur tournent comme les doigts.
   7. « ? » de chaque outil (règle, équerre, rapporteur) : 3 étapes, zone éclairée et bulle dans l'écran ; Échap ferme ; il ne brille qu'à la 1re fois.
   8. Rien ne déborde ; les boutons des outils tiennent sur une ligne. Fractions : ni équerre, ni règle graduée, ni « ? ».
   Lancer depuis source/ : node tests/regle.js */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const bad=[],errs=[];const ok=(c,m)=>{if(!c)bad.push(m);};
const mk=(src,name)=>{const f=path.join(path.dirname(path.resolve(src)),name);fs.writeFileSync(f,fs.readFileSync(src,'utf8'));return f;};
const PA=mk('atelier-angles.html','test-regle.html'),PF=mk('fractions/atelier-fractions.html','test-regle.html');
const b=await chromium.launch();const near=(a,c,e=.02)=>Math.abs(a-c)<=e;
try{
for(const W of [414,320]){
const ctx=await b.newContext({viewport:{width:W,height:W===320?568:896}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(`${W} px : ${e.message}`));await p.route(/fonts\.g/,r=>r.abort());
await p.goto('file://'+PA);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('angles-intro','1');});await p.reload();await p.waitForTimeout(300);
const hooks=async()=>{await p.evaluate(()=>{const svg=document.querySelector('#sv-tableau');
  const sc=q=>{const M=svg.getScreenCTM();return {x:M.a*q.x+M.c*q.y+M.e,y:M.b*q.x+M.d*q.y+M.f};};
  window.__ev=(t,q,id=1,pt='mouse')=>{const s=sc(q);svg.dispatchEvent(new PointerEvent(t,{pointerType:pt,pointerId:id,isPrimary:id===1,clientX:s.x,clientY:s.y,bubbles:true,cancelable:true,buttons:t==='pointerup'?0:1}));};
  window.__g=(pts,up=true)=>{__ev('pointerdown',pts[0]);for(let i=1;i<pts.length;i++)__ev('pointermove',pts[i]);if(up)__ev('pointerup',pts[pts.length-1]);};
  window.__I=()=>__angles.INK.tableau;
  window.__Q=()=>{const Q=__I().Q;return Q?{x:Q.x,y:Q.y,a:Q.a,s:Q.s,on:Q.on,rule:!!Q.rule,msg:Q.msg}:null;};});};
const go=async()=>{await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(300);await p.evaluate(()=>{const d=document.querySelector('details.tb-figs');if(d)d.open=true;});
  await p.click('[data-tb="ex"][data-k="tri"]');await p.waitForTimeout(120);await p.evaluate(()=>document.querySelector('#sv-tableau').scrollIntoView({block:'start'}));await hooks();};
await go();
const bar=k=>p.locator(`#m-tableau .ink-bar [data-ink="${k}"]`).first();
const tool=async v=>{await p.locator(`#m-tableau .ink-bar [data-ink="t"][data-v="${v}"]`).click();await p.waitForTimeout(80);};
const tap=async(k,msg)=>{const l=bar(k);if(!(await l.count())||!(await l.isVisible())||!(await l.isEnabled())){bad.push(`${W} px : ${msg||'bouton '+k} absent ou grisé`);return false;}await l.click();await p.waitForTimeout(80);return true;};
const S=()=>p.evaluate(()=>__I().S.map(k=>({t:k.t,pts:k.pts})));
const len=k=>Math.hypot(k.pts[1][0]-k.pts[0][0],k.pts[1][1]-k.pts[0][1]);
const lmsg=()=>p.locator('#m-tableau .ink-bar .tr-msg').textContent().catch(()=>'');
await p.locator('#m-tableau .ink-tog').click();await p.waitForTimeout(80);
/* 1. règle graduée */
await tool('l');
/* la règle posée (T4 ter, testée dans tests/instruments.js) : mise de côté, en bas à droite, pour tracer ici dans le vide */
await p.evaluate(()=>{const G=__I().G;if(G){G.x=230;G.y=262;G.a=0;G.s=1;G.L=G.L0=G.Lb=160;__angles.ALL.tableau.render();}});
ok(await p.locator('#m-tableau .ink-bar .tr-help.new').count()===1,`${W} px : le « ? » de la règle ne brille pas à la 1re fois`);
await p.evaluate(()=>__g([{x:60,y:120},{x:150,y:150},{x:262,y:151}],false));await p.waitForTimeout(60);
const live=await p.evaluate(()=>{const g=document.querySelector('#sv-tableau g.tr-live');return g?{t:(g.querySelector('.tr-len')||{}).textContent,n:g.querySelectorAll('.tr-n').length,tk:g.querySelectorAll('.tr-tk').length}:null;});
const Lx=Math.hypot(202,31);
ok(live&&live.t===`${String(Math.round(Lx/40*10)/10).replace('.',',')} cm`,`${W} px : pendant le glissé, la longueur ne s'écrit pas (${JSON.stringify(live)}, attendu ≈ ${(Lx/40).toFixed(1)} cm)`);
ok(live&&live.n>=5&&live.tk>=50,`${W} px : la règle n'est pas graduée (cm et mm) : ${JSON.stringify(live)}`);
await p.evaluate(()=>__ev('pointerup',{x:262,y:151}));await p.waitForTimeout(80);
ok(await p.locator('#sv-tableau g.tr-live').count()===0,`${W} px : la règle du glissé reste après le lâcher`);
let s=await S();let k=s[s.length-1];
ok(k&&k.t==='l'&&near(len(k)/4,Math.round(len(k)/4),.02),`${W} px : lâché hors d'un point, le trait n'est pas au millimètre (${k&&len(k)})`);
ok(/Dernier trait : \d+,\d cm/.test(await p.locator('#m-tableau .ink-bar .tr-ask').textContent()),`${W} px : « Dernier trait : … cm » absent`);
await p.fill('#m-tableau .ink-bar [data-len="v"]','6');await tap('setlen','OK de « Mettre à »');
s=await S();k=s[s.length-1];ok(near(len(k),240,.02)&&near(k.pts[0][0],60)&&near(k.pts[0][1],120),`${W} px : « Mettre à 6 cm » ne donne pas 6 cm (${len(k)})`);
ok(/6 cm/.test(await lmsg()),`${W} px : pas de « ✓ Le trait mesure 6 cm »`);
await p.fill('#m-tableau .ink-bar [data-len="v"]','4,5');await p.press('#m-tableau .ink-bar [data-len="v"]','Enter');await p.waitForTimeout(80);
s=await S();k=s[s.length-1];ok(near(len(k),180,.02),`${W} px : « 4,5 » + Entrée ne donne pas 4,5 cm (${len(k)})`);
await p.fill('#m-tableau .ink-bar [data-len="v"]','abc');await tap('setlen');
s=await S();ok(near(len(s[s.length-1]),180,.02)&&/Écris une longueur/.test(await lmsg()),`${W} px : « abc » sans message ou trait changé`);
/* 2. mesurer en touchant */
const n0=(await S()).length;
await p.evaluate(()=>__g([{x:200,y:241}]));await p.waitForTimeout(80);
s=await S();k=s[s.length-1];
ok(s.length===n0+1&&k.t==='m'&&near(Math.min(k.pts[0][0],k.pts[1][0]),70)&&near(Math.max(k.pts[0][0],k.pts[1][0]),330),`${W} px : toucher [AB] ne mesure pas de A à B (${JSON.stringify(k)})`);
const lab=()=>p.evaluate(()=>[...document.querySelectorAll('#sv-tableau g.ink .tr-len')].map(t=>t.textContent));
ok((await lab()).includes('6,5 cm'),`${W} px : « 6,5 cm » pas écrit sur [AB] : ${await lab()}`);
await p.evaluate(()=>__g([{x:330,y:40}]));await p.waitForTimeout(80);
ok((await S()).length===n0+1&&/Touche/.test(await lmsg()),`${W} px : toucher le vide ne dit rien`);
/* 3. échelle */
await p.evaluate(()=>__g([{x:40,y:280},{x:120,y:280},{x:240,y:280}]));await p.waitForTimeout(80);/* 200 unités = 5 cm */
await tap('scale','Échelle (photo)');await p.fill('#m-tableau .ink-bar [data-len="s"]','13');await tap('scok','OK de l\'échelle');
ok(near(await p.evaluate(()=>__I().cm),200/13,.01)&&/Échelle réglée/.test(await lmsg()),`${W} px : échelle pas réglée (${await p.evaluate(()=>__I().cm)})`);
ok((await lab()).includes('16,9 cm'),`${W} px : avec l'échelle, [AB] devrait mesurer 16,9 cm : ${await lab()}`);
await p.evaluate(()=>document.querySelector('#tl-tableau [data-act="undo"]').click());await p.waitForTimeout(100);
ok(!(await p.evaluate(()=>__I().cm)),`${W} px : « Annuler » du Tableau ne remet pas l'échelle de départ`);
await p.evaluate(()=>document.querySelector('#tl-tableau [data-act="redo"]').click());await p.waitForTimeout(100);
ok(near(await p.evaluate(()=>__I().cm),200/13,.01),`${W} px : « Rétablir » ne remet pas l'échelle`);
await p.waitForTimeout(900);ok(await p.evaluate(()=>Object.keys(localStorage).some(k=>/"cm":15\.38\b/.test(localStorage.getItem(k)))),`${W} px : l'échelle n'est pas gardée avec la figure`);
await p.waitForTimeout(900);await p.reload();await p.waitForTimeout(400);await go0();
async function go0(){await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('#sv-tableau').scrollIntoView({block:'start'}));await hooks();}
ok(near(await p.evaluate(()=>__I().cm),200/13,.01)&&(await lab()).includes('16,9 cm'),`${W} px : après rechargement, l'échelle est perdue (${await p.evaluate(()=>__I().cm)} ; ${await lab()})`);
if(!(await bar('t').count())){await p.locator('#m-tableau .ink-tog').click();await p.waitForTimeout(80);}await tool('l');
s=await S();if(s[s.length-1].t!=='l'){await p.evaluate(()=>__g([{x:40,y:280},{x:240,y:280}]));await p.waitForTimeout(80);}
await tap('scale');await tap('sc0','Échelle de départ');
ok(!(await p.evaluate(()=>__I().cm))&&(await lab()).includes('6,5 cm'),`${W} px : « Échelle de départ » ne remet pas 40 unités = 1 cm`);
/* 4. équerre */
await tool('q');let Q=await p.evaluate(()=>__Q());
ok(Q&&Q.on&&near(Q.y,240)&&(near(Q.a,0)||near(Q.a,180)),`${W} px : l'équerre n'est pas posée sur [AB] : ${JSON.stringify(Q)}`);
ok(await p.locator('#m-tableau .ink-bar .tr-help').count()===1,`${W} px : pas de « ? » pour l'équerre`);
await p.evaluate(()=>{const Q=__Q(),u=Q.a===0?1:-1;__g([{x:Q.x+30*u,y:Q.y-20},{x:Q.x+30*u+20,y:Q.y-25},{x:166+30*u,y:240-20}]);});await p.waitForTimeout(80);
Q=await p.evaluate(()=>__Q());ok(Q.on&&near(Q.x,170)&&near(Q.y,240),`${W} px : l'aimant ne met pas le coin au pied de C : ${JSON.stringify(Q)}`);
const knob=Q=>{const d=(Q.a+90*Q.s)*Math.PI/180,L=Math.round(Math.min(400,300)*.5)*.62+14;return {x:Q.x+L*Math.cos(d),y:Q.y+L*Math.sin(d)};};
const pts=await p.evaluate(()=>{const Q=__Q(),u=Q.a===0?1:-1;return [{x:Q.x+30*u,y:Q.y-20},{x:Q.x+60*u,y:Q.y-40},{x:Q.x+90*u,y:Q.y-50}];});
await p.evaluate(P=>__g(P,false),pts);await p.waitForTimeout(40);
Q=await p.evaluate(()=>__Q());ok(Q.on&&near(Q.y,240),`${W} px : en glissant, l'équerre quitte le trait : ${JSON.stringify(Q)}`);
await p.evaluate(()=>__ev('pointerup',{x:0,y:0}));await p.evaluate(P=>__ev('pointerup',P[2]),pts);await p.waitForTimeout(60);
/* on la remet au pied de C */
await p.evaluate(()=>{const Q=__Q(),u=Q.a===0?1:-1;__g([{x:Q.x+30*u,y:Q.y-20},{x:170+30*u,y:Q.y-30},{x:168+30*u,y:240-20}]);});await p.waitForTimeout(60);
Q=await p.evaluate(()=>__Q());ok(near(Q.x,170),`${W} px : l'équerre ne revient pas au pied de C`);
let n1=(await S()).length;await tap('qdraw','Tracer la perpendiculaire');s=await S();k=s[s.length-1];
const perp=k&&(k.pts[1][0]-k.pts[0][0])*1/len(k),dC=k&&Math.abs((k.pts[1][0]-k.pts[0][0])*(k.pts[0][1]-60)-(k.pts[0][0]-170)*(k.pts[1][1]-k.pts[0][1]))/len(k);
ok(s.length===n1+1&&k.t==='l'&&Math.abs(perp)<1e-3&&dC<.5,`${W} px : le trait tracé n'est pas la perpendiculaire à (AB) par C (${JSON.stringify(k)})`);
const s0=Q.s;await tap('qflip','Retourner');ok((await p.evaluate(()=>__Q())).s===-s0,`${W} px : « Retourner » ne retourne pas l'équerre`);await tap('qflip');
Q=await p.evaluate(()=>__Q());const K=knob(Q);
await p.evaluate(([K,Q])=>__g([K,{x:K.x+20,y:K.y+5},{x:Q.x+120,y:Q.y-80}]),[K,Q]);await p.waitForTimeout(60);
const Qr=await p.evaluate(()=>__Q());ok(!near(Qr.a,Q.a,5),`${W} px : le rond ↻ ne fait pas tourner l'équerre (${Q.a} → ${Qr.a})`);
/* 5. parallèle : on la repose sur [AB], au pied de C */
await p.evaluate(()=>{const Q=__Q();__g([{x:Q.x+10,y:Q.y+10},{x:150,y:230},{x:176,y:244}]);});await p.waitForTimeout(60);
Q=await p.evaluate(()=>__Q());ok(Q.on&&near(Q.y,240),`${W} px : lâchée près de [AB], l'équerre ne s'y cale pas : ${JSON.stringify(Q)}`);
if(!near(Q.x,170)){await p.evaluate(()=>{const Q=__Q(),u=Q.a===0?1:-1;__g([{x:Q.x+30*u,y:Q.y-20},{x:168+30*u,y:220}]);});await p.waitForTimeout(60);Q=await p.evaluate(()=>__Q());}
if(Q.s!==-1){await tap('qflip');Q=await p.evaluate(()=>__Q());}/* le bord 2 vers le haut */
const up=Q.a===0?-1:1;/* avec a = 0 et s = -1, le bord 2 monte */
await tap('qpar','Parallèle : glisser');Q=await p.evaluate(()=>__Q());ok(Q.rule,`${W} px : pas de règle posée`);
ok(/Tracer la parallèle/.test(await bar('qdraw').textContent()),`${W} px : le bouton ne dit pas « Tracer la parallèle »`);
await p.evaluate(()=>{const Q=__Q(),u=Q.a===0?1:-1;__g([{x:Q.x+30*u,y:Q.y-20},{x:Q.x+30*u+15,y:150},{x:Q.x+30*u+25,y:Q.y-20-176}]);});await p.waitForTimeout(60);
Q=await p.evaluate(()=>__Q());ok(near(Q.x,170)&&near(Q.y,60),`${W} px : contre la règle, l'équerre ne glisse pas jusqu'à C : ${JSON.stringify(Q)}`);
n1=(await S()).length;await tap('qdraw','Tracer la parallèle');s=await S();k=s[s.length-1];
ok(s.length===n1+1&&k&&Math.abs(k.pts[1][1]-k.pts[0][1])<1e-3&&near(k.pts[0][1],60,.5),`${W} px : le trait n'est pas la parallèle à (AB) par C (${JSON.stringify(k)})`);
/* Montre-moi : on redescend sur [AB] */
await p.evaluate(()=>{const Q=__Q(),u=Q.a===0?1:-1;__g([{x:Q.x+30*u,y:Q.y-20},{x:Q.x+30*u,y:150},{x:Q.x+30*u,y:240-23}]);});await p.waitForTimeout(60);
Q=await p.evaluate(()=>__Q());ok(near(Q.y,240),`${W} px : l'équerre ne redescend pas sur (AB) : ${JSON.stringify(Q)}`);
await tap('qshow','Montre-moi');await p.waitForTimeout(500);
const mid=await p.evaluate(()=>__Q());ok(mid.y<239&&mid.y>61,`${W} px : « Montre-moi » ne fait pas glisser l'équerre (y = ${mid.y})`);
await p.waitForTimeout(1300);Q=await p.evaluate(()=>__Q());
ok(near(Q.x,170)&&near(Q.y,60)&&/Voilà/.test(Q.msg),`${W} px : « Montre-moi » ne finit pas sur C : ${JSON.stringify(Q)}`);
await tap('qpar');Q=await p.evaluate(()=>__Q());ok(!Q.rule,`${W} px : « Parallèle : glisser » ne s'arrête pas`);
/* 6. deux doigts */
Q=await p.evaluate(()=>__Q());
const two=async(c,a0,da)=>p.evaluate(([c,a0,da])=>{const P=t=>({x:c.x+60*Math.cos(t*Math.PI/180),y:c.y+60*Math.sin(t*Math.PI/180)});
  __ev('pointerdown',c,11,'touch');__ev('pointerdown',P(a0),12,'touch');for(let i=1;i<=6;i++)__ev('pointermove',P(a0+da*i/6),12,'touch');__ev('pointerup',P(a0+da),12,'touch');__ev('pointerup',c,11,'touch');},[c,a0,da]);
/* un point DANS l'équerre (depuis T4 bis, un toucher à côté ne la prend plus) */
const inQ=await p.evaluate(()=>{const Q=__I().Q,t=Q.a*Math.PI/180,u1={x:Math.cos(t),y:Math.sin(t)},t2=(Q.a+90*Q.s)*Math.PI/180,u2={x:Math.cos(t2),y:Math.sin(t2)};return {x:Q.x+u1.x*Q.L*.25+u2.x*Q.L*.12,y:Q.y+u1.y*Q.L*.25+u2.y*Q.L*.12};});
await two(inQ,-150,-30);/* vers 18° : loin de tout trait (à +30°, l'aimant la recalerait sur la perpendiculaire tracée par C) */const Q2=await p.evaluate(()=>__Q());
const dA=((Q2.a-Q.a)%360+540)%360-180;
ok(near(dA,-30,1.5),`${W} px : 2 doigts ne tournent pas l'équerre de -30° (${Q.a} → ${Q2.a})`);
await tap('qx','Enlever');ok(!(await p.evaluate(()=>__Q())),`${W} px : « Enlever » ne retire pas l'équerre`);
await tool('r');const R0=await p.evaluate(()=>{const R=__I().R;return R&&{x:R.x,y:R.y,a:R.a,r:R.r};});
await two({x:R0.x,y:R0.y-R0.r*.4},200,40);const R1=await p.evaluate(()=>__I().R.a);
const dR=((R1-R0.a)%360+540)%360-180;ok(Math.abs(dR)>5,`${W} px : 2 doigts ne tournent pas le rapporteur (${R0.a} → ${R1})`);
/* 6 bis. comme sur une photo seule : pas de figure, seulement des traits faits à la règle */
await p.evaluate(()=>{const d=document.querySelector('details.tb-figs');if(d)d.open=true;});await p.evaluate(()=>document.querySelector('[data-tb="new"]').click());await p.waitForTimeout(120);
if(!(await bar('t').count())){await p.locator('#m-tableau .ink-tog').click();await p.waitForTimeout(80);}
await tool('l');await p.evaluate(()=>__g([{x:60,y:250},{x:200,y:250},{x:340,y:250}]));await p.waitForTimeout(80);
await p.evaluate(()=>__g([{x:150,y:251}]));await p.waitForTimeout(80);
s=await S();k=s[s.length-1];ok(k&&k.t==='m'&&near(len(k),280,.05)&&(await lab()).includes('7 cm'),`${W} px : toucher un trait fait à la règle ne le mesure pas (${JSON.stringify(k)} ; ${await lab()})`);
await p.evaluate(()=>__g([{x:40,y:285},{x:62,y:285}]));await p.waitForTimeout(80);
await tap('scale');await p.fill('#m-tableau .ink-bar [data-len="s"]','13');await tap('scok');
ok(!(await p.evaluate(()=>__I().cm))&&/trop court/.test(await lmsg()),`${W} px : échelle sur un trait trop court : pas de message (${await p.evaluate(()=>__I().cm)})`);
await tool('q');await p.evaluate(()=>{const Q=__Q(),u=Q.a===0?1:-1;__g([{x:Q.x+30*u,y:Q.y-20},{x:180+30*u,y:220},{x:200+30*u,y:250-20+3}]);});await p.waitForTimeout(80);
Q=await p.evaluate(()=>__Q());ok(Q&&Q.on&&near(Q.y,250),`${W} px : l'équerre ne se cale pas sur un trait fait à la règle : ${JSON.stringify(Q)}`);
n1=(await S()).length;await tap('qdraw','Tracer la perpendiculaire (photo seule)');s=await S();k=s[s.length-1];
ok(s.length===n1+1&&k&&Math.abs(k.pts[1][0]-k.pts[0][0])<1e-3&&near(k.pts[0][0],Q.x,.05),`${W} px : sur un trait fait à la règle, la perpendiculaire n'est pas tracée (${JSON.stringify(k)})`);
await tap('qpar');await tap('qshow');await p.waitForTimeout(250);await tap('qshow');await p.waitForTimeout(1500);Q=await p.evaluate(()=>__Q());
ok(/a glissé/.test(Q.msg)&&near(Math.abs(250-Q.y),60,.5),`${W} px : « Montre-moi » sans point (touché 2 fois) : ${JSON.stringify(Q)}`);
await tap('qx');
/* 7. tutoriels */
for(const t of ['l','q','r']){await tool(t);
  ok(await p.locator('#m-tableau .ink-bar .tr-help.new').count()===0,`${W} px : le « ? » de ${t} brille encore (déjà vu)`);
  await tap('tuto',`« ? » de ${t}`);await p.waitForTimeout(350);
  for(let i=1;i<=3;i++){const st=await p.evaluate(()=>{const o=document.querySelector('.tr-tuto');if(!o)return null;const h=o.querySelector('.tr-tuto-hole').getBoundingClientRect(),tp=o.querySelector('.tr-tuto-tip').getBoundingClientRect();
      return {n:o.querySelector('.tr-tuto-n').textContent,txt:o.querySelector('.tr-tuto-txt').textContent,h:{t:h.top,b:h.bottom,w:h.width},tp:{t:tp.top,b:tp.bottom,l:tp.left,r:tp.right},btn:o.querySelector('[data-tt="n"]').textContent,iw:innerWidth,ih:innerHeight};});
    ok(st&&st.n===`${i} / 3`,`${W} px : tutoriel ${t}, étape ${i} absente (${JSON.stringify(st)})`);if(!st)break;
    ok(st.txt.split(/\s+/).length<=30,`${W} px : tutoriel ${t}, étape ${i} trop longue (${st.txt})`);
    ok(st.h.w>10&&st.h.t>-8&&st.h.b<st.ih+8,`${W} px : tutoriel ${t}, étape ${i} : la zone éclairée est hors de l'écran ${JSON.stringify(st.h)}`);
    ok(st.tp.t>=0&&st.tp.b<=st.ih&&st.tp.l>=0&&st.tp.r<=st.iw,`${W} px : tutoriel ${t}, étape ${i} : la bulle sort de l'écran ${JSON.stringify(st.tp)}`);
    ok(st.tp.b<=st.h.t+8||st.tp.t>=st.h.b-8,`${W} px : tutoriel ${t}, étape ${i} : la bulle cache la zone éclairée`);
    ok(st.btn===(i===3?"J'ai compris":'Suivant'),`${W} px : tutoriel ${t}, bouton « ${st.btn} »`);
    await p.click('.tr-tuto [data-tt="n"]');await p.waitForTimeout(250);}
  ok(await p.locator('.tr-tuto').count()===0,`${W} px : le tutoriel ${t} ne se ferme pas après « J'ai compris »`);}
await tap('tuto');await p.waitForTimeout(200);await p.keyboard.press('Escape');await p.waitForTimeout(100);
ok(await p.locator('.tr-tuto').count()===0,`${W} px : Échap ne ferme pas le tutoriel`);
ok(JSON.stringify(Object.keys(await p.evaluate(()=>JSON.parse(localStorage.getItem('trousse-aide')||'{}'))).sort())==='["l","q","r"]',`${W} px : « trousse-aide » ne retient pas les outils vus`);
/* l'échelle n'est proposée que dans le Tableau (celui de la photo) */
await p.evaluate(()=>location.hash='#nature');await p.waitForTimeout(300);
if(!(await p.locator('#m-nature .ink-bar').isVisible())){await p.locator('#m-nature .ink-tog').click();await p.waitForTimeout(80);}
await p.locator('#m-nature .ink-bar [data-ink="t"][data-v="l"]').click();await p.waitForTimeout(80);
await p.evaluate(()=>{__angles.INK.nature.G=null;});
await p.evaluate(()=>{const svg=document.querySelector('#sv-nature'),M=svg.getScreenCTM(),sc=q=>({x:M.a*q.x+M.c*q.y+M.e,y:M.b*q.x+M.d*q.y+M.f});const ev=(t,q)=>{const s=sc(q);svg.dispatchEvent(new PointerEvent(t,{pointerType:'mouse',pointerId:1,isPrimary:true,clientX:s.x,clientY:s.y,bubbles:true,cancelable:true,buttons:t==='pointerup'?0:1}));};ev('pointerdown',{x:30,y:30});ev('pointermove',{x:90,y:40});ev('pointerup',{x:150,y:50});});await p.waitForTimeout(80);
ok(await p.locator('#m-nature .ink-bar .tr-ask').count()===1&&await p.locator('#m-nature .ink-bar [data-ink="scale"]').count()===0,`${W} px : hors du Tableau, « Mettre à » absent ou « Échelle (photo) » proposé`);
await p.locator('#m-nature .ink-bar [data-ink="off"]').click();await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(300);
/* 8. écran */
const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(ov<=0,`${W} px : la page déborde de ${ov} px`);
const hs=await p.evaluate(()=>[...document.querySelectorAll('#m-tableau .ink-bar [data-ink="t"]')].map(b=>[b.textContent.trim(),b.getBoundingClientRect().height]));
ok(hs.every(([,h])=>h<50),`${W} px : un bouton d'outil sur 2 lignes : ${JSON.stringify(hs)}`);
ok(hs.some(([t])=>/Équerre/.test(t))&&hs.some(([t])=>/^Rapporteur$/.test(t)),`${W} px : outils : ${hs.map(h=>h[0])}`);
if(W===414)await p.screenshot({path:'/tmp/regle-414.png'});
await ctx.close();}
/* fractions */
const pf=await (await b.newContext({viewport:{width:414,height:896}})).newPage();pf.on('pageerror',e=>errs.push('fractions : '+e.message));await pf.route(/fonts\.g/,r=>r.abort());
await pf.goto('file://'+PF);await pf.evaluate(()=>location.hash='#parts');await pf.waitForTimeout(400);
await pf.locator('#m-parts .ink-tog').click();await pf.waitForTimeout(80);
ok(await pf.locator('#m-parts .ink-bar [data-v="q"]').count()===0,'les fractions proposent une équerre');
await pf.locator('#m-parts .ink-bar [data-v="l"]').click();await pf.waitForTimeout(80);
ok(await pf.locator('#m-parts .ink-bar .tr-help').count()===0,'les fractions ont un « ? » pour la règle simple');
await pf.evaluate(()=>{const svg=document.querySelector('#m-parts svg');const M=svg.getScreenCTM(),sc=q=>({x:M.a*q.x+M.c*q.y+M.e,y:M.b*q.x+M.d*q.y+M.f});const ev=(t,q)=>{const s=sc(q);svg.dispatchEvent(new PointerEvent(t,{pointerType:'mouse',pointerId:1,isPrimary:true,clientX:s.x,clientY:s.y,bubbles:true,cancelable:true,buttons:1}));};ev('pointerdown',{x:20,y:20});ev('pointermove',{x:120,y:40});});
ok(await pf.locator('g.tr-live,.tr-len').count()===0,'les fractions montrent une règle graduée');
}catch(e){bad.push('exception : '+e.stack);}
await b.close();for(const f of [PA,PF])try{fs.unlinkSync(f);}catch(e){}
const all=[...bad,...errs.map(e=>'erreur JS : '+e)];
if(all.length){console.log('ÉCHEC ('+all.length+')\n- '+all.join('\n- '));process.exit(1);}
console.log('OK : règle graduée, mesure, échelle, équerre, perpendiculaire, parallèle par glissement, Montre-moi, 2 doigts, tutoriels (414 et 320 px), fractions sans équerre');})();
