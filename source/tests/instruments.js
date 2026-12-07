/* Instruments faciles à prendre en main (T4 bis, demande de l'utilisateur du 7 décembre 2026 :
   « j'arrive pas à l'enlever… modifier son emplacement… il sort de l'écran… une option pour mettre la figure au propre »).
   1. Rapporteur (Nature, 414 et 320 px) : ✕ et ↻ dessinés dessus, toujours dans le cadre ; glissé hors du cadre, il revient dedans
      sans rétrécir ; posé sur un point près du bord, il garde le point et rétrécit ; ✏️ fermé, on le glisse quand même
      (et il s'accroche au sommet O lâché à 26 unités) ; ↻ le tourne ; ✕ l'enlève ; un toucher à côté bouge la figure, pas le rapporteur
      (aussi ✏️ ouvert, outil rapporteur) ; pas de clic qui passe à la figure juste après un geste sur l'instrument.
   2. Un seul rapporteur dans Nature : celui de la notion enlève celui de la Trousse, et inversement.
   3. Équerre (Tableau) : ✕ et ↻ dans le cadre, glissée hors du cadre = ramenée dedans, ✏️ fermé on la glisse, ✕ l'enlève.
   4. « Mettre au propre » hors du Tableau : triangle tracé à la règle dans Nature → le Tableau a O, A, B et les points du triangle,
      tous les traits ; l'ancienne figure du Tableau revient avec « ↶ ». Depuis Adjacents (figure qui donne m.geom()).
   5. « Mettre au propre » dans le Tableau ajoute à la figure (exemple « Un triangle » + un trait de A vers [BC]) : A, B, C et
      leurs traits restent ; le bout sur [BC] devient un point de [BC] ; un trait refait par-dessus [AB] n'est pas doublé.
   Lancer depuis source/ : node tests/instruments.js */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const bad=[],errs=[];const ok=(c,m)=>{if(!c)bad.push(m);};
const F=path.join(__dirname,'..','test-instruments.html');
fs.writeFileSync(F,'<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+fs.readFileSync(path.join(__dirname,'..','atelier-angles.html'),'utf8')+'</body></html>');
const b=await chromium.launch();
try{
for(const W of [414,320]){
const p=await (await b.newContext({viewport:{width:W,height:W===320?568:896}})).newPage();
p.on('pageerror',e=>errs.push(`${W} px : ${e.message}`));await p.route(/fonts\.g/,r=>r.abort());
await p.goto('file://'+F);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('angles-intro','1');});await p.reload();await p.waitForTimeout(300);
const hooks=async id=>{await p.evaluate(id=>{const svg=document.querySelector('#sv-'+id);svg.scrollIntoView({block:'center'});
  const sc=q=>{const M=svg.getScreenCTM();return {x:M.a*q.x+M.c*q.y+M.e,y:M.b*q.x+M.d*q.y+M.f};};
  window.__ev=(t,q,pid=1)=>{const s=sc(q);const el=document.elementFromPoint(s.x,s.y)||svg;el.dispatchEvent(new PointerEvent(t,{pointerType:'mouse',pointerId:pid,isPrimary:pid===1,clientX:s.x,clientY:s.y,bubbles:true,cancelable:true,buttons:t==='pointerup'?0:1}));};
  /* la figure au milieu de l'écran (jamais sous la barre d'onglets collée en haut) */
  window.__g=(pts,up=true)=>{const r=svg.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)svg.scrollIntoView({block:'center'});__ev('pointerdown',pts[0]);for(let i=1;i<pts.length;i++)__ev('pointermove',pts[i]);if(up)__ev('pointerup',pts[pts.length-1]);};
  window.__I=()=>__angles.INK[id];
  window.__vb=()=>{const v=svg.viewBox.baseVal;return {x:v.x,y:v.y,w:v.width,h:v.height};};
  window.__in=(q,mg=0)=>{const v=__vb();return q.x>=v.x+mg-.5&&q.x<=v.x+v.w-mg+.5&&q.y>=v.y+mg-.5&&q.y<=v.y+v.h-mg+.5;};
  /* ✕ et ↻ : là où ils sont dessinés */
  window.__btn=k=>{const g=svg.querySelector(k==="x"?"g.tr-x":"circle.tr-knob");if(!g)return null;if(k==="x"){const m=g.transform.baseVal[0].matrix;return {x:m.e,y:m.f};}return {x:+g.getAttribute('cx'),y:+g.getAttribute('cy')};};
  /* un point pris dans le corps du rapporteur (vers sa graduation 90°), quelle que soit son orientation */
  window.__grab=()=>{const R=__I().R,t=(R.a-R.s*90)*Math.PI/180;return {x:R.x+R.r*.45*Math.cos(t),y:R.y+R.r*.45*Math.sin(t)};};
  window.__drag=(to,mid=true)=>{const R=__I().R,g=__grab(),dx=to.x-R.x,dy=to.y-R.y;__g([g,...(mid?[{x:g.x+dx/2,y:g.y+dy/2}]:[]),{x:g.x+dx,y:g.y+dy}]);};
},id);};
const tog=async id=>{await p.locator(`#m-${id} .ink-tog`).click();await p.waitForTimeout(80);};
const tool=async(id,v)=>{await p.locator(`#m-${id} .ink-bar [data-ink="t"][data-v="${v}"]`).click();await p.waitForTimeout(100);};
/* la règle posée par « Règle » mise de côté (le tracé du test commencerait sur son corps, qui se glisse) ; elle revient sur le 1er trait */
const noG=()=>p.evaluate(()=>{__I().G=null;});
const R=()=>p.evaluate(()=>{const R=__I().R;return R?{x:R.x,y:R.y,r:R.r,a:R.a}:null;});
const prOut=()=>p.evaluate(()=>{const R=__I().R;if(!R)return "pas de rapporteur";const out=[];
  const d=v=>{const t=(R.a-R.s*v)*Math.PI/180;return {x:R.x+R.r*Math.cos(t),y:R.y+R.r*Math.sin(t)};};
  for(let v=0;v<=180;v+=15)if(!__in(d(v)))out.push('bord '+v+'°');if(!__in(R))out.push('centre');
  for(const k of ["x","k"]){const q=__btn(k);if(!q)out.push(k==="x"?"✕ absent":"↻ absent");else if(!__in(q,9))out.push((k==="x"?"✕":"↻")+" hors du cadre");}
  const x=__btn("x"),kk=__btn("k");if(x&&kk&&Math.hypot(x.x-kk.x,x.y-kk.y)<24)out.push("✕ et ↻ l'un sur l'autre");return out.join(", ");});
const th=()=>p.evaluate(()=>__angles.ALL.nature.th);

/* ---------- 1. Rapporteur dans Nature ---------- */
await p.evaluate(()=>location.hash='#nature');await p.waitForTimeout(300);await hooks('nature');
await tog('nature');await tool('nature','r');
let r0=await R();ok(r0,`${W} px : le rapporteur n'est pas posé`);
ok(!(await prOut()),`${W} px : rapporteur posé : ${await prOut()}`);
const hint=()=>p.locator('#m-nature .ink-bar').textContent();
ok(/✕ l'enlève/.test(await hint()),`${W} px : la consigne ne dit pas comment l'enlever`);
// glissé loin en haut à gauche : il revient dans le cadre, sans rétrécir
await p.evaluate(()=>__drag({x:-60,y:-80}));await p.waitForTimeout(80);
let r1=await R();ok(!(await prOut()),`${W} px : glissé hors du cadre : ${await prOut()}`);ok(r1&&r1.r===r0.r,`${W} px : glissé libre, il ne doit pas rétrécir (${r0.r} → ${r1&&r1.r})`);
// ✏️ fermé : on le glisse quand même, il s'accroche à O lâché à 26 unités ; la figure ne bouge pas
await p.locator('#m-nature .ink-bar [data-ink="off"]').click();await p.waitForTimeout(80);
ok(!(await p.evaluate(()=>__I().on)),`${W} px : ✓ Fini n'a pas fermé ✏️`);
let t0=await th();
await p.evaluate(()=>__drag({x:218,y:258}));await p.waitForTimeout(80);
let r2=await R();ok(r2&&r2.x===200&&r2.y===240,`${W} px : ✏️ fermé, glissé près de O, il devrait s'accrocher à O (${JSON.stringify(r2)})`);
ok(await th()===t0,`${W} px : glisser le rapporteur a fait bouger la figure`);
ok(!(await prOut()),`${W} px : accroché à O : ${await prOut()}`);
await tog('nature');ok(/✕ l'enlève/.test(await hint()),`${W} px : accroché, la consigne ne dit plus comment l'enlever`);await p.locator('#m-nature .ink-bar [data-ink="off"]').click();await p.waitForTimeout(80);
// ↻ ✏️ fermé : il tourne pendant le geste
const a0=r2.a;
const turned=await p.evaluate(()=>{const R=__I().R,k=__btn("k");const t=(R.a-R.s*140)*Math.PI/180;__g([k,{x:R.x+(R.r+14)*Math.cos(t),y:R.y+(R.r+14)*Math.sin(t)}],false);const a=__I().R.a;__ev('pointerup',k);return a;});
ok(Math.abs(((turned-a0)%360+540)%360-180)>20,`${W} px : ✏️ fermé, ↻ ne tourne pas le rapporteur (${a0} → ${turned})`);
await p.waitForTimeout(80);ok(!(await prOut()),`${W} px : après ↻ : ${await prOut()}`);
// un toucher à côté : la figure bouge, pas le rapporteur
let rb=await R();t0=await th();
const hB=await p.evaluate(()=>{const h=[...document.querySelectorAll('#sv-nature g.handle')].pop();const m=h.transform.baseVal[0].matrix;return {x:m.e,y:m.f};});
const insideB=await p.evaluate(h=>{const R=__I().R;return Math.hypot(h.x-R.x,h.y-R.y)<R.r+12;},hB);
if(!insideB){await p.evaluate(h=>__g([h,{x:h.x-30,y:h.y-40},{x:h.x-60,y:h.y-70}]),hB);await p.waitForTimeout(80);
  ok(await th()!==t0,`${W} px : ✏️ fermé, le rond B à côté du rapporteur ne bouge plus`);ok(JSON.stringify(await R())===JSON.stringify(rb),`${W} px : toucher la figure à côté a déplacé le rapporteur`);}
else bad.push(`${W} px : test mal posé, B est sous le rapporteur`);
// pas de clic qui passe à la figure juste après un geste sur l'instrument
const clicks=await p.evaluate(async()=>{const svg=document.querySelector('#sv-nature');let n=0;const f=()=>n++;svg.parentNode.addEventListener('click',f);
  const q=__grab();__g([q,{x:q.x+3,y:q.y}]);const s=svg.getScreenCTM();const c=()=>svg.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:s.a*q.x+s.e,clientY:s.d*q.y+s.f}));
  c();const n1=n;await new Promise(r=>setTimeout(r,650));c();svg.parentNode.removeEventListener('click',f);return [n1,n];});
ok(clicks[0]===0&&clicks[1]===1,`${W} px : clic juste après un geste sur le rapporteur : ${clicks[0]} passé (0 attendu), puis plus tard ${clicks[1]-clicks[0]} (1 attendu)`);
// posé sur A (près du bord droit) : garde A, rétrécit pour tenir
await p.evaluate(()=>__drag({x:380,y:240},false));await p.waitForTimeout(80);
let r3=await R();ok(r3&&r3.x===380&&r3.y===240,`${W} px : posé sur A, il devrait garder A (${JSON.stringify(r3)})`);
ok(r3&&r3.r<r0.r&&r3.r>=56,`${W} px : posé sur A près du bord, il devrait rétrécir (r ${r3&&r3.r})`);
{const o=(await prOut()).split(', ').filter(x=>x&&!(r3&&r3.r===56&&/^bord/.test(x)));ok(!o.length,`${W} px : posé sur A (accroché près du bord : le corps peut dépasser à la plus petite taille, jamais ✕ ni ↻) : ${o}`);}
// revenu au milieu : il reprend sa taille
await p.evaluate(()=>__drag({x:200,y:240},false));await p.waitForTimeout(80);
ok((await R()).r===r0.r,`${W} px : revenu sur O, il devrait reprendre sa taille (${(await R()).r})`);
// ✕ ✏️ fermé : enlevé
await p.evaluate(()=>{const x=__btn("x");__g([x]);});await p.waitForTimeout(80);
ok(!(await R()),`${W} px : ✏️ fermé, ✕ n'enlève pas le rapporteur`);
ok(!(await p.locator('#sv-nature g.tr-prot').count()),`${W} px : le rapporteur est encore dessiné après ✕`);

/* ✏️ ouvert, outil rapporteur : toucher la figure à côté la bouge */
await tog('nature');await tool('nature','r');await p.evaluate(()=>__drag({x:110,y:100},false));await p.waitForTimeout(80);
rb=await R();t0=await th();
const hB2=await p.evaluate(()=>{const h=[...document.querySelectorAll('#sv-nature g.handle')].pop();const m=h.transform.baseVal[0].matrix;return {x:m.e,y:m.f};});
if(await p.evaluate(h=>{const R=__I().R;return Math.hypot(h.x-R.x,h.y-R.y)>R.r+12;},hB2)){
  await p.evaluate(h=>__g([h,{x:h.x+20,y:h.y+30},{x:h.x+50,y:h.y+60}]),hB2);await p.waitForTimeout(80);
  ok(await th()!==t0,`${W} px : ✏️ ouvert (outil rapporteur), le rond B ne bouge pas`);ok(JSON.stringify(await R())===JSON.stringify(rb),`${W} px : ✏️ ouvert, toucher à côté a fait sauter le rapporteur`);}
else bad.push(`${W} px : test mal posé (B sous le rapporteur)`);

/* ---------- 2. Un seul rapporteur dans Nature ---------- */
await p.locator('#m-nature [data-act="prot"]').click();await p.waitForTimeout(80);
ok(!(await R()),`${W} px : le rapporteur de la notion devrait enlever celui de la Trousse`);
ok(await p.evaluate(()=>__angles.ALL.nature.prot),`${W} px : le rapporteur de la notion ne s'est pas allumé`);
if(!(await p.evaluate(()=>__I().on)))await tog('nature');
await tool('nature','r');
ok(await R(),`${W} px : la Trousse n'a pas reposé son rapporteur`);ok(!(await p.evaluate(()=>__angles.ALL.nature.prot)),`${W} px : deux rapporteurs à la fois dans Nature`);
await p.evaluate(()=>{const x=__btn("x");__g([x]);});await p.waitForTimeout(80);
ok(await p.evaluate(()=>__I().tool)!=="r",`${W} px : rapporteur enlevé mais l'outil reste « Rapporteur »`);

/* ---------- 3. Équerre dans le Tableau ---------- */
await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(300);await p.evaluate(()=>{const d=document.querySelector('details.tb-figs');if(d)d.open=true;});
await p.click('[data-tb="ex"][data-k="tri"]');await p.waitForTimeout(120);await hooks('tableau');
await tog('tableau');await tool('tableau','q');
const sqOut=()=>p.evaluate(()=>{const Q=__I().Q;if(!Q)return "pas d'équerre";const out=[];const t=Q.a*Math.PI/180,u1={x:Math.cos(t),y:Math.sin(t)},t2=(Q.a+90*Q.s)*Math.PI/180,u2={x:Math.cos(t2),y:Math.sin(t2)};
  for(const [n,q] of [["coin",{x:Q.x,y:Q.y}],["bout 1",{x:Q.x+u1.x*Q.L,y:Q.y+u1.y*Q.L}],["bout 2",{x:Q.x+u2.x*Q.L*.62,y:Q.y+u2.y*Q.L*.62}]])if(!__in(q))out.push(n);
  const x=__btn("x"),k=__btn("k");if(!x)out.push("✕ absent");else if(!__in(x,9))out.push("✕ hors du cadre");if(!Q.rule){if(!k)out.push("↻ absent");else if(!__in(k,9))out.push("↻ hors du cadre");}return out.join(", ");});
ok(!(await sqOut()),`${W} px : équerre posée : ${await sqOut()}`);
const inQ=()=>p.evaluate(()=>{const Q=__I().Q,t=Q.a*Math.PI/180,u1={x:Math.cos(t),y:Math.sin(t)},t2=(Q.a+90*Q.s)*Math.PI/180,u2={x:Math.cos(t2),y:Math.sin(t2)};return {x:Q.x+u1.x*Q.L*.25+u2.x*Q.L*.12,y:Q.y+u1.y*Q.L*.25+u2.y*Q.L*.12};});
let g=await inQ();await p.evaluate(g=>__g([g,{x:g.x+200,y:g.y+150},{x:520,y:420}]),g);await p.waitForTimeout(80);
ok(!(await sqOut()),`${W} px : équerre glissée hors du cadre : ${await sqOut()}`);
await p.locator('#m-tableau .ink-bar [data-ink="off"]').click();await p.waitForTimeout(80);
const q0=await p.evaluate(()=>({x:__I().Q.x,y:__I().Q.y}));g=await inQ();
const P0=await p.evaluate(()=>JSON.stringify(__angles.ALL.tableau.T.P));
await p.evaluate(g=>__g([g,{x:g.x-40,y:g.y-30},{x:g.x-80,y:g.y-60}]),g);await p.waitForTimeout(80);
const q1=await p.evaluate(()=>({x:__I().Q.x,y:__I().Q.y}));
ok(Math.hypot(q1.x-q0.x,q1.y-q0.y)>20,`${W} px : ✏️ fermé, l'équerre ne se déplace pas`);
ok(await p.evaluate(()=>JSON.stringify(__angles.ALL.tableau.T.P))===P0,`${W} px : glisser l'équerre a bougé un point du Tableau`);
await p.evaluate(()=>{const x=__btn("x");__g([x]);});await p.waitForTimeout(80);
ok(!(await p.evaluate(()=>__I().Q)),`${W} px : ✏️ fermé, ✕ n'enlève pas l'équerre`);

/* ---------- 6. 📏 Règle posée (T4 ter), Tableau « Un triangle » : A(70 ; 240), B(330 ; 240), C(170 ; 60), 40 unités = 1 cm ---------- */
const G=()=>p.evaluate(()=>{const G=__I().G;return G?{x:G.x,y:G.y,a:G.a,s:G.s,L:G.L,pin:!!G.pin}:null;});
const grOut=()=>p.evaluate(()=>{const G=__I().G;if(!G)return "pas de règle";const t=G.a*Math.PI/180,D={x:Math.cos(t),y:Math.sin(t)},t2=(G.a+90*G.s)*Math.PI/180,N={x:Math.cos(t2),y:Math.sin(t2)},W=34,at=(a,w)=>({x:G.x+D.x*a+N.x*w,y:G.y+D.y*a+N.y*w}),out=[];
  if(!(G.pin&&G.L<=80))[[0,0],[G.L,0],[0,W],[G.L,W]].forEach(([a,w],i)=>{if(!__in(at(a,w)))out.push('coin '+i);});
  const x=__btn("x"),k=__btn("k");if(!x)out.push("✕ absent");else if(!__in(x,9))out.push("✕ hors du cadre");if(!k)out.push("↻ absent");else if(!__in(k,9))out.push("↻ hors du cadre");
  if(x&&k&&Math.hypot(x.x-k.x,x.y-k.y)<24)out.push("✕ et ↻ l'un sur l'autre");return out.join(", ");});
/* un point dans le corps de la règle (milieu, au milieu de la largeur) ; un point sur le bord, à t unités du 0 */
const grIn=f=>p.evaluate(f=>{const G=__I().G,t=G.a*Math.PI/180,t2=(G.a+90*G.s)*Math.PI/180;return {x:G.x+Math.cos(t)*G.L*f+Math.cos(t2)*20,y:G.y+Math.sin(t)*G.L*f+Math.sin(t2)*20};},f||.5);
const grEdge=(tt,w=-4)=>p.evaluate(([tt,w])=>{const G=__I().G,t=G.a*Math.PI/180,t2=(G.a+90*G.s)*Math.PI/180;return {x:G.x+Math.cos(t)*tt+Math.cos(t2)*w,y:G.y+Math.sin(t)*tt+Math.sin(t2)*w};},[tt,w]);
await p.locator('#m-tableau .ink-tog').click();await p.waitForTimeout(80);
await tool('tableau','l');
ok(await G(),`${W} px : choisir « Règle » ne pose pas la règle sur la feuille`);
ok(await p.locator('#sv-tableau g.tr-gr').count()===1,`${W} px : la règle n'est pas dessinée`);
ok(!(await grOut()),`${W} px : règle posée : ${await grOut()}`);
ok(await p.evaluate(()=>{const b=document.querySelector('#m-tableau .ink-bar');return b.firstElementChild&&b.firstElementChild.classList.contains('hint')&&/✕ l'enlève/.test(b.firstElementChild.textContent);}),`${W} px : la consigne de la règle n'est pas en haut de la barre (sous la figure) ou ne dit pas « ✕ l'enlève »`);
// la glisser près de [AB], le 0 près de A : le bord se cale sur [AB], le 0 sur A ; B a sa mesure « 6,5 cm »
let g0=await G(),gi=await grIn(.5);
await p.evaluate(([gi,g0])=>{const dx=78-g0.x,dy=233-g0.y;__g([gi,{x:gi.x+dx/2,y:gi.y+dy/2},{x:gi.x+dx,y:gi.y+dy}]);},[gi,g0]);await p.waitForTimeout(80);
let g1=await G();ok(g1&&Math.abs(g1.x-70)<.01&&Math.abs(g1.y-240)<.01&&Math.abs(((g1.a%360)+360)%360)<.01,`${W} px : posée près de [AB], le 0 devrait aller sur A et le bord sur [AB] (${JSON.stringify(g1)})`);
const deco=await p.evaluate(()=>[...document.querySelectorAll('#sv-tableau g.tr-gr .tr-deco text')].map(t=>t.textContent));
ok(deco.includes('6,5 cm'),`${W} px : B devrait avoir sa mesure « 6,5 cm » écrite sur le bord (${deco})`);
/* la règle ne gêne pas la figure : son corps ne cache aucune lettre (il va du côté libre), une longueur écrite n'est ni sur une lettre
   ni sur le rond d'un point, ✕ et ↻ jamais sur un point ou une lettre (un doigt qui prend le point n'enlève pas la règle) */
const grClear=()=>p.evaluate(()=>{const svg=document.querySelector('#sv-tableau'),G=__I().G,t=G.a*Math.PI/180,t2=(G.a+90*G.s)*Math.PI/180,out=[];
  const box=e=>{const b=e.getBBox();return {x:b.x,y:b.y,w:b.width,h:b.height};},ov=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
  const bd=(q,b)=>Math.hypot(Math.max(b.x-q.x,0,q.x-b.x-b.w),Math.max(b.y-q.y,0,q.y-b.y-b.h));
  const lets=[...svg.querySelectorAll('text')].filter(e=>!e.closest('g.tr-gr,g.ink,g.tr-live')&&/^[A-Z]$/.test(e.textContent.trim()));
  const pts=Object.entries(__angles.ALL.tableau.geom().pts).map(([n,q])=>({n,x:q.x,y:q.y}));
  for(const e of lets){const b=box(e),c={x:b.x+b.w/2,y:b.y+b.h/2},dx=c.x-G.x,dy=c.y-G.y,tt=dx*Math.cos(t)+dy*Math.sin(t),w=dx*Math.cos(t2)+dy*Math.sin(t2);
    if(tt>-2&&tt<G.L+2&&w>3&&w<34)out.push('le corps cache '+e.textContent);}
  for(const d of svg.querySelectorAll('g.tr-gr .tr-deco text')){const b=box(d);for(const e of lets)if(ov(b,box(e)))out.push(`« ${d.textContent} » sur la lettre ${e.textContent}`);
    for(const q of pts)if(bd(q,b)<12)out.push(`« ${d.textContent} » sur le rond de ${q.n}`);}
  for(const k of ["x","k"]){const b=__btn(k);if(b)for(const q of pts)if(Math.hypot(b.x-q.x,b.y-q.y)<23)out.push(`${k==="x"?"✕":"↻"} sur le point ${q.n}`);}
  return out.join(', ');});
let clr=await grClear();ok(!clr,`${W} px : règle posée sur [AB] : ${clr}`);
// tracer le long du bord : un trait sur [AB], au millimètre
let n0=await p.evaluate(()=>__I().S.length);
let e1=await grEdge(42),e2=await grEdge(163);await p.evaluate(([a,b])=>__g([a,{x:(a.x+b.x)/2,y:(a.y+b.y)/2+3},b]),[e1,e2]);await p.waitForTimeout(80);
let S=await p.evaluate(()=>__I().S.slice(-1)[0]);
ok(await p.evaluate(()=>__I().S.length)===n0+1&&S.t==="l",`${W} px : glisser le long du bord ne trace pas`);
if(S&&S.t==="l"){const L=Math.hypot(S.pts[1][0]-S.pts[0][0],S.pts[1][1]-S.pts[0][1]);ok(Math.abs(S.pts[0][1]-240)<.01&&Math.abs(S.pts[1][1]-240)<.01,`${W} px : le trait le long du bord devrait être sur [AB] (${JSON.stringify(S.pts)})`);
  ok(Math.abs(L/4-Math.round(L/4))<.01&&L>100&&L<140,`${W} px : le trait le long du bord devrait tomber au millimètre (${L})`);}
ok(JSON.stringify(await G())===JSON.stringify(g1),`${W} px : tracer le long du bord a bougé la règle`);
// ↻ : tourner autour du 0 (sur A), à peu près vers C, lâché : le bord passe exactement par C (la règle « sur 2 points »)
const aC=Math.atan2(60-240,170-70)*180/Math.PI;
/* tourner ne dépend que de l'angle autour du 0 : le doigt reste à 150 du 0 (dans la figure, quel que soit le côté du ↻) */
await p.evaluate(aC=>{const G=__I().G,k=__btn("k"),r=Math.min(150,Math.hypot(k.x-G.x,k.y-G.y)),ph=Math.atan2(k.y-G.y,k.x-G.x)-G.a*Math.PI/180,t=(aC+5)*Math.PI/180+ph;__g([k,{x:G.x+r*Math.cos(t-.3),y:G.y+r*Math.sin(t-.3)},{x:G.x+r*Math.cos(t),y:G.y+r*Math.sin(t)}]);},aC);await p.waitForTimeout(80);
let g2=await G();ok(g2&&Math.abs(((g2.a-aC)%360+540)%360-180)<.05&&g2.x===70,`${W} px : ↻ vers C : le bord devrait passer exactement par C (a = ${g2&&g2.a}, attendu ${aC})`);
ok(!(await grOut()),`${W} px : après ↻ : ${await grOut()}`);
// d'un point à un autre (de B vers le haut) : un trait, et la règle reste posée dessus, 0 sur B
await p.evaluate(()=>__g([{x:330,y:240},{x:320,y:180},{x:300,y:130}]));await p.waitForTimeout(80);
S=await p.evaluate(()=>__I().S.slice(-1)[0]);ok(S&&S.t==="l"&&S.pts[0][0]===330&&S.pts[0][1]===240,`${W} px : un trait partant de B attendu (${JSON.stringify(S&&S.pts)})`);
let g3=await G();ok(g3&&g3.x===330&&g3.y===240&&g3.pin,`${W} px : après un trait de B, la règle devrait rester posée dessus, 0 sur B (${JSON.stringify(g3)})`);
ok(!(await grOut()),`${W} px : règle posée sur le trait : ${await grOut()}`);
clr=await grClear();ok(!clr,`${W} px : règle posée sur le trait parti de B : ${clr}`);
// repartir du bout de ce trait (qui est sur le bord de la règle) : un nouveau trait libre, pas le long du bord ; il se ferme sur A
const end=S.pts[1];await p.evaluate(e=>__g([{x:e[0]+2,y:e[1]+1},{x:(e[0]+70)/2,y:(e[1]+240)/2},{x:73,y:238}]),end);await p.waitForTimeout(80);
S=await p.evaluate(()=>__I().S.slice(-1)[0]);ok(S&&S.pts[0][0]===end[0]&&S.pts[0][1]===end[1]&&S.pts[1][0]===70&&S.pts[1][1]===240,`${W} px : parti du bout d'un trait vers A : le trait devrait aller du bout jusqu'à A (${JSON.stringify(S&&S.pts)})`);
// de C à B : la règle se pose sur [CB], 0 sur C ; ni ✕ ni ↻ sur un point (C est juste à côté de son bout), « 6 cm » hors du rond de B
await p.evaluate(()=>__g([{x:170,y:60},{x:250,y:150},{x:328,y:238}]));await p.waitForTimeout(80);
let g4=await G();ok(g4&&g4.x===170&&g4.y===60&&g4.pin,`${W} px : après un trait de C à B, la règle devrait être posée dessus, 0 sur C (${JSON.stringify(g4)})`);
clr=await grClear();ok(!clr,`${W} px : règle posée sur [CB] : ${clr}`);
// un point de la figure vient sous le ✕ (B glissé là) : redessiné, le ✕ s'écarte (ce qui est dessiné = ce que le toucher calcule)
const xb=await p.evaluate(()=>__btn("x"));
const mv=await p.evaluate(x=>{const M=__angles.ALL.tableau,B=M.T.P.find(q=>q.n==="B");if(!B||B.x==null)return "B n'est pas un point libre";window.__B0={x:B.x,y:B.y};B.x=Math.round(x.x);B.y=Math.round(x.y);M.render();
  const q=M.geom().pts.B,o=[__btn("x"),__btn("k")].filter(b=>b&&Math.hypot(b.x-q.x,b.y-q.y)<23).length;const B0=window.__B0;B.x=B0.x;B.y=B0.y;M.render();return o?"✕ ou ↻ resté sur B":"";},xb);
ok(!mv,`${W} px : B glissé sous le ✕ de la règle : ${mv}`);
// un trait dont le doigt se lève un peu plus loin que son dernier glissé : il va jusqu'au doigt (jamais accroché à son propre bout)
await p.evaluate(()=>{__ev('pointerdown',{x:170,y:60});__ev('pointermove',{x:200,y:110});__ev('pointermove',{x:230,y:160});__ev('pointerup',{x:234,y:166});});await p.waitForTimeout(80);
S=await p.evaluate(()=>__I().S.slice(-1)[0]);ok(S&&S.pts[0][0]===170&&S.pts[0][1]===60&&Math.hypot(S.pts[1][0]-234,S.pts[1][1]-166)<3,`${W} px : trait de C levé en (234 ; 166) : il devrait finir au doigt (${JSON.stringify(S&&S.pts)})`);
// ✏️ fermé : on glisse la règle (dans le vide), elle reste dans le cadre ; ✕ l'enlève
await p.locator('#m-tableau .ink-bar [data-ink="clear"]').click();await p.waitForTimeout(60);
await p.locator('#m-tableau .ink-bar [data-ink="off"]').click();await p.waitForTimeout(80);
const P1=await p.evaluate(()=>JSON.stringify(__angles.ALL.tableau.T.P));
gi=await grIn(.5);await p.evaluate(gi=>__g([gi,{x:gi.x+200,y:gi.y+200},{x:gi.x+500,y:gi.y+400}]),gi);await p.waitForTimeout(80);
ok(!(await grOut()),`${W} px : ✏️ fermé, glissée hors du cadre : ${await grOut()}`);
ok(await p.evaluate(()=>JSON.stringify(__angles.ALL.tableau.T.P))===P1,`${W} px : glisser la règle a bougé la figure`);
await p.evaluate(()=>__g([__btn("x")]));await p.waitForTimeout(80);
ok(!(await G())&&!(await p.locator('#sv-tableau g.tr-gr').count()),`${W} px : ✏️ fermé, ✕ n'enlève pas la règle`);
ok(await p.evaluate(()=>__I().tool)!=="l",`${W} px : règle enlevée mais l'outil reste « Règle »`);

/* ---------- 5. Tableau : « Mettre au propre » ajoute à la figure ---------- */
const TT=()=>p.evaluate(()=>{const T=__angles.ALL.tableau.T;return {P:T.P.map(q=>q.n),on:T.P.filter(q=>q.t==="o"||q.l).map(q=>q.n),L:T.L.map(l=>[l.p,l.q].sort().join(""))};});
const before=await TT();
await tog('tableau');await tool('tableau','l');await noG();
// de A(70 ; 240) vers le milieu de [BC] : B(330 ; 240), C(170 ; 60) → (250 ; 150) ; puis un trait par-dessus [AB]
await p.evaluate(()=>{__g([{x:72,y:238},{x:160,y:195},{x:249,y:151}]);__g([{x:74,y:241},{x:200,y:241},{x:327,y:239}]);});await p.waitForTimeout(80);
await p.locator('#m-tableau .ink-bar [data-ink="clean"]').click();await p.waitForTimeout(150);
const after=await TT();
ok(["A","B","C"].every(n=>after.P.includes(n)),`${W} px : « Mettre au propre » a perdu des points du Tableau (${after.P})`);
ok(before.L.every(l=>after.L.includes(l)),`${W} px : « Mettre au propre » a perdu des traits (${before.L} → ${after.L})`);
ok(after.P.length===before.P.length+1,`${W} px : un seul point en plus attendu (sur [BC]) : ${before.P} → ${after.P}`);
ok(after.L.length===before.L.length+1,`${W} px : un seul trait en plus attendu (le trait sur [AB] ne se double pas) : ${after.L}`);
const nw=after.P.find(n=>!before.P.includes(n));
ok(nw&&await p.evaluate(n=>{const G=__angles.ALL.tableau.geom();const q=G.pts[n],B=G.pts.B,C=G.pts.C;if(!q)return false;const cr=(C.x-B.x)*(q.y-B.y)-(C.y-B.y)*(q.x-B.x);return Math.abs(cr)/Math.hypot(C.x-B.x,C.y-B.y)<1.5;},nw),`${W} px : le bout posé sur [BC] devrait être un point de [BC]`);
ok(after.L.includes(["A",nw].sort().join("")),`${W} px : le nouveau trait devrait aller de A au point de [BC] (${after.L})`);
ok(/en plus/.test(await p.evaluate(()=>__angles.ALL.tableau.msg||"")),`${W} px : le message ne dit pas ce qui a été ajouté`);

/* ---------- 4. « Mettre au propre » depuis Nature (et Adjacents) ---------- */
await p.evaluate(()=>location.hash='#nature');await p.waitForTimeout(300);await hooks('nature');
if(!(await p.evaluate(()=>__I().on)))await tog('nature');await tool('nature','l');await noG();
ok(!(await p.locator('#m-nature .ink-bar [data-ink="propre"]').count()),`${W} px : « Mettre au propre » sans aucun trait`);
await p.evaluate(()=>{__g([{x:250,y:100},{x:330,y:70}]);__g([{x:330,y:70},{x:350,y:160}]);__g([{x:350,y:160},{x:250,y:100}]);});await p.waitForTimeout(80);
const pr=p.locator('#m-nature .ink-bar [data-ink="propre"]');ok(await pr.count()&&await pr.isVisible(),`${W} px : pas de « Mettre au propre » dans Nature`);
if(await pr.count()){await pr.click();await p.waitForTimeout(400);
  ok(await p.evaluate(()=>location.hash)==="#tableau",`${W} px : « Mettre au propre » n'ouvre pas le Tableau`);
  const T=await TT();ok(["O","A","B"].every(n=>T.P.includes(n)),`${W} px : les lettres O, A, B de la figure sont perdues (${T.P})`);
  ok(T.P.length>=6&&T.L.length>=5,`${W} px : figure de Nature + triangle attendus (${T.P} ; ${T.L})`);
  ok(T.L.includes("AO")&&T.L.includes("BO"),`${W} px : les côtés [OA] et [OB] manquent (${T.L})`);
  const msg=await p.evaluate(()=>__angles.ALL.tableau.msg||"");ok(/↶/.test(msg),`${W} px : le message ne dit pas comment retrouver l'ancienne figure du Tableau : ${msg}`);
  ok(await p.evaluate(()=>!__angles.INK.nature.on),`${W} px : ✏️ de Nature reste ouvert`);
  await p.locator('#m-tableau [data-act="undo"]').click();await p.waitForTimeout(120);
  const U=await TT();ok(JSON.stringify(U.P)===JSON.stringify(after.P)&&U.L.length===after.L.length,`${W} px : « ↶ » ne ramène pas l'ancienne figure du Tableau (${U.P})`);}
// Adjacents : la figure donne m.geom()
await p.evaluate(()=>location.hash='#adjacents');await p.waitForTimeout(300);await hooks('adjacents');
await tog('adjacents');await tool('adjacents','l');await noG();await p.evaluate(()=>__g([{x:60,y:60},{x:120,y:40}]));await p.waitForTimeout(80);
const pa=p.locator('#m-adjacents .ink-bar [data-ink="propre"]');
if(await pa.count()){const G=await p.evaluate(()=>Object.keys(__angles.ALL.adjacents.geom().pts||{}));await pa.click();await p.waitForTimeout(400);
  const T=await TT();ok(G.length&&G.every(n=>T.P.includes(n)),`${W} px : Adjacents → Tableau : points ${G} attendus, ${T.P}`);}
else bad.push(`${W} px : pas de « Mettre au propre » dans Adjacents`);
// droites qui passent par 3 points (angle plat, opposés) et angle droit codé : tout arrive dans le Tableau, au bon endroit
if(W===414)for(const id of ["supplementaires","opposes","complementaires","paralleles"]){
  await p.evaluate(id=>location.hash='#'+id,id);await p.waitForTimeout(300);await hooks(id);
  await tog(id);await tool(id,'l');await noG();await p.evaluate(()=>__g([{x:30,y:30},{x:80,y:20}]));await p.waitForTimeout(80);
  const G=await p.evaluate(id=>{const G=__angles.ALL[id].geom();return G&&!G.msg?{pts:Object.keys(G.pts).filter(n=>/^[A-Z][0-9]?'?$/.test(n)),lines:(G.lines||[]).map(l=>l.p),right:G.right||[]}:null;},id);
  const pb=p.locator(`#m-${id} .ink-bar [data-ink="propre"]`);
  if(!G||!(await pb.count())){bad.push(`${W} px : ${id} : pas de figure ou pas de « Mettre au propre »`);continue;}
  await pb.click();await p.waitForTimeout(400);
  const r=await p.evaluate(G=>{const TG=__angles.ALL.tableau.geom(),T=__angles.ALL.tableau.T,P=TG.pts,out=[];
    G.pts.forEach(n=>{if(!P[n])out.push('point '+n+' perdu');});
    G.lines.forEach(ns=>{const q=ns.filter(n=>P[n]);if(q.length<3)return;const A=P[q[0]],B=P[q[q.length-1]],d=Math.hypot(B.x-A.x,B.y-A.y);
      q.slice(1,-1).forEach(n=>{const c=P[n],e=Math.abs((B.x-A.x)*(c.y-A.y)-(B.y-A.y)*(c.x-A.x))/d;if(e>1)out.push(n+' pas sur ('+q.join('')+')');});
      const on=q.slice(1,-1).every(n=>{const p=T.P.find(p=>p.n===n);return p&&p.t!=="f";});if(!on)out.push('les points du milieu de ('+q.join('')+') ne sont pas posés dessus');
      const segs=T.L.filter(L=>q.includes(L.p)&&q.includes(L.q));if(segs.length!==1)out.push('('+q.join('')+') : '+segs.length+' traits au lieu de 1');});
    G.right.forEach(r=>{if(!T.rt.some(x=>x.join()===r.join()))out.push('angle droit '+r.join('')+' perdu');});
    return out;},G);
  ok(!r.length,`${W} px : ${id} → Tableau : ${r.join(', ')}`);}
}
{const FF=path.join(__dirname,'..','fractions','test-instruments.html');fs.writeFileSync(FF,'<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+fs.readFileSync(path.join(__dirname,'..','fractions','atelier-fractions.html'),'utf8')+'</body></html>');
  const q=await (await b.newContext({viewport:{width:414,height:896}})).newPage();q.on('pageerror',e=>errs.push('fractions : '+e.message));await q.route(/fonts\.g/,r=>r.abort());
  try{await q.goto('file://'+FF);await q.evaluate(()=>{localStorage.clear();localStorage.setItem('fr-intro','1');});await q.reload();await q.waitForTimeout(300);
    await q.evaluate(()=>location.hash='#parts');await q.waitForTimeout(250);await q.click('#m-parts .stage .ink-tog');await q.waitForTimeout(80);
    const bar=q.locator('#m-parts .ink-bar');await bar.locator('[data-ink="t"][data-v="l"]').click();await q.waitForTimeout(80);
    ok(!(await q.locator('g.tr-gr').count()),'fractions : la règle simple ne doit pas devenir une règle posée');
    ok(await bar.evaluate(b=>b.firstElementChild&&b.firstElementChild.classList.contains('hint')),'fractions : la consigne devrait être en haut de la barre');}
  finally{fs.unlinkSync(FF);}}
}finally{await b.close();fs.unlinkSync(F);}
if(errs.length)bad.push(...errs.map(e=>'erreur JS : '+e));
if(bad.length){console.log('ÉCHECS :\n- '+bad.join('\n- '));process.exit(1);}
console.log('instruments : tout est bon (rapporteur, équerre et règle posée : ✕, ↻, ✏️ fermé, dans le cadre, un seul rapporteur ; Mettre au propre partout, ajouté à la figure, ↶)');})();
