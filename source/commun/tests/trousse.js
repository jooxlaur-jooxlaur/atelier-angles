/* La Trousse (code commun, source/commun/trousse.js) : même copie dans les 2 applis, et « le stylet écrit, le doigt déplace ».
   1. node commun/sync.js : chaque appli a exactement la Trousse de commun/ (sinon une appli a été corrigée seule).
   2. Avant tout stylet : le doigt bouge la figure (rien ne change pour qui n'a pas de stylet).
   3. Un stylet touche la figure, ✏️ fermé : il écrit tout de suite (✏️ s'ouvre seul), même posé sur un point qu'on déplace, et la figure ne bouge pas.
   4. Ensuite, ✏️ ouvert : le doigt bouge la figure et ne trace rien ; pas de calque qui bloque la figure.
   5. Main posée pendant que le stylet écrit : ignorée (ni trait, ni figure qui bouge) ; le trait du stylet est gardé.
   6. « Le doigt dessine aussi » : le doigt trace ; on peut revenir.
   7. ✓ Fini : le stylet déplace la figure (un stylet seul, comme sur certains tableaux interactifs, peut tout faire) ;
      toucher ✏️ : le stylet écrit de nouveau, et se rouvre seul après. La souris dessine toujours quand ✏️ est ouvert.
   Les événements stylet / doigt sont fabriqués (PointerEvent avec pointerType), Playwright n'a pas de vrai stylet.
   Lancer depuis source/ : node commun/tests/trousse.js angles|fractions */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
const app=process.argv[2]||'angles';const SRC=app==='angles'?'atelier-angles.html':'fractions/atelier-fractions.html';const KEY=app==='angles'?'angles-intro':'fr-intro';
const MOD=app==='angles'?'nature':'parts';
(async()=>{const bad=[],errs=[];const ok=(c,m)=>{if(!c)bad.push(m);};
try{execFileSync('node',[path.join(__dirname,'..','sync.js')],{stdio:'pipe'});}catch(e){bad.push('copie de la Trousse : '+String(e.stderr||e.message).trim());}
let body=fs.readFileSync(SRC,'utf8');
if(!/^\s*<!doctype/i.test(body))body='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>'+body+'</body></html>';
const page=path.join(path.dirname(path.resolve(SRC)),'test-trousse.html');fs.writeFileSync(page,body);
const b=await chromium.launch();
try{
const p=await (await b.newContext({viewport:{width:414,height:896},hasTouch:true})).newPage();
p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto('file://'+page);await p.evaluate(k=>{localStorage.clear();localStorage.setItem(k,'1');},KEY);await p.reload();await p.waitForTimeout(300);
await p.evaluate(id=>location.hash='#'+id,MOD);await p.waitForTimeout(300);
await p.evaluate(id=>document.querySelector(`#sv-${id}`).scrollIntoView({block:'center'}),MOD);await p.waitForTimeout(150);
/* outils dans la page : fabriquer un geste, lire la figure sans les traits du stylo, compter les traits */
await p.evaluate(MOD=>{const svg=document.querySelector(`#sv-${MOD}`);
  window.__ev=(type,kind,x,y,id)=>{const t=document.elementFromPoint(x,y)||svg;t.dispatchEvent(new PointerEvent(type,{pointerType:kind,pointerId:id,isPrimary:true,clientX:x,clientY:y,bubbles:true,cancelable:true,composed:true,buttons:type==='pointerup'?0:1}));};
  window.__fig=()=>{const c=svg.cloneNode(true);c.querySelectorAll('g.ink,.ink-catch').forEach(e=>e.remove());return c.innerHTML;};
  window.__I=()=>{const A=window.__angles||window.__fractions;const I=A.INK[MOD]||{S:[],on:false};return {n:I.S.length,on:I.on};};
  window.__catch=()=>svg.querySelectorAll('.ink-catch').length;
  window.__hint=()=>{const h=svg.closest('.stage').querySelector('.ink-bar .hint');return h?h.textContent:'';};},MOD);
/* où toucher pour bouger la figure : angles = la poignée B ; fractions = une part de la tablette */
const target=async()=>p.evaluate(MOD=>{const e=MOD==='nature'?[...document.querySelectorAll(`#sv-${MOD} .handle`)].pop():document.querySelector(`#sv-${MOD} [data-hit="p"]`);const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};},MOD);
const box=await p.locator(`#sv-${MOD}`).boundingBox();const empty={x:box.x+box.width*.12,y:box.y+box.height*.15};
const gesture=async(kind,from,id,steps=4,dx=26,dy=18)=>{await p.evaluate(([k,f,i,s,dx,dy])=>{__ev('pointerdown',k,f.x,f.y,i);for(let j=1;j<=s;j++)__ev('pointermove',k,f.x+dx*j/s,f.y+dy*j/s,i);__ev('pointerup',k,f.x+dx,f.y+dy,i);},[kind,from,id,steps,dx,dy]);await p.waitForTimeout(80);};
const fig=()=>p.evaluate(()=>__fig()),I=()=>p.evaluate(()=>__I());
/* toucher un bouton de la barre du stylo ; s'il n'est pas là, le dire (pas de plantage) */
const tapBar=async k=>{try{await p.locator(`#m-${MOD} .ink-bar [data-ink="${k}"]`).click({timeout:2500});await p.waitForTimeout(80);return true;}catch(e){bad.push(`barre du stylo : bouton « ${k} » introuvable (✏️ fermé ?)`);return false;}};

/* 2. avant le stylet : le doigt bouge la figure */
let f0=await fig();await gesture('touch',await target(),11);let f1=await fig();
ok(f1!==f0,'avant tout stylet, le doigt ne bouge plus la figure');ok((await I()).n===0,'avant tout stylet, le doigt (✏️ fermé) a tracé');
/* 3. le stylet, ✏️ fermé, posé sur le point à déplacer : il écrit, la figure ne bouge pas */
f0=await fig();await gesture('pen',await target(),21);let s=await I();
ok(s.on,'le stylet n\'ouvre pas ✏️ tout seul');ok(s.n===1,'le stylet n\'a pas tracé ('+s.n+' traits)');ok(await fig()===f0,'le stylet a bougé la figure');
ok(await p.evaluate(()=>document.documentElement.classList.contains('pen-seen')),'stylet pas reconnu (html.pen-seen)');
ok(await p.evaluate(()=>__catch())===0,'en mode stylet, un calque couvre encore la figure (le doigt ne peut plus la toucher)');
ok(/Le doigt bouge la figure/.test(await p.evaluate(()=>__hint())),'la barre ne dit pas que le doigt bouge la figure : « '+await p.evaluate(()=>__hint())+' »');
/* 4. ✏️ ouvert : le doigt bouge la figure, sans tracer */
f0=await fig();await gesture('touch',await target(),12);s=await I();
ok(await fig()!==f0,'✏️ ouvert en mode stylet : le doigt ne bouge pas la figure');ok(s.n===1,'✏️ ouvert en mode stylet : le doigt a tracé');
/* 5. main posée pendant que le stylet écrit */
f0=await fig();const t=await target();
await p.evaluate(([e,t])=>{__ev('pointerdown','pen',e.x,e.y,22);__ev('pointermove','pen',e.x+10,e.y+6,22);
  __ev('pointerdown','touch',t.x,t.y,13);__ev('pointermove','touch',t.x+30,t.y+30,13);__ev('pointerup','touch',t.x+30,t.y+30,13);
  __ev('pointermove','pen',e.x+30,e.y+12,22);__ev('pointerup','pen',e.x+30,e.y+12,22);},[empty,t]);await p.waitForTimeout(80);
s=await I();ok(s.n===2,'main posée pendant le stylet : '+s.n+' traits au lieu de 2');ok(await fig()===f0,'main posée pendant le stylet : la figure a bougé');
/* 6. « Le doigt dessine aussi », puis retour */
const both=p.locator(`#m-${MOD} .ink-bar [data-ink="both"]`);ok(await both.count()===1,'pas de bouton « Le doigt dessine aussi »');
if(await both.count()&&await tapBar('both')){f0=await fig();await gesture('touch',empty,14);s=await I();
  ok(s.n===3,'« Le doigt dessine aussi » : le doigt ne trace pas');ok(await fig()===f0,'« Le doigt dessine aussi » : la figure a bougé');
  ok(/Le doigt dessine aussi/.test(await p.evaluate(()=>__hint())),'la barre ne dit pas « Le doigt dessine aussi »');
  ok(await p.evaluate(()=>__catch())===1,'« Le doigt dessine aussi » : pas de calque (le doigt toucherait la figure)');
  await tapBar('both');f0=await fig();await gesture('touch',await target(),15);
  ok(await fig()!==f0&&(await I()).n===3,'retour « Le doigt bouge la figure » : ne marche pas');}
/* 7. ✓ Fini : le stylet déplace ; ✏️ touché : il écrit de nouveau ; la souris dessine ✏️ ouvert */
await tapBar('off');ok(!(await I()).on,'✓ Fini ne ferme pas ✏️');
f0=await fig();await gesture('pen',await target(),23);s=await I();ok(!s.on&&s.n===3,'après ✓ Fini, le stylet écrit encore ('+JSON.stringify(s)+')');ok(await fig()!==f0,'après ✓ Fini, le stylet ne bouge pas la figure');
await p.locator(`#m-${MOD} .ink-tog`).click();await p.waitForTimeout(80);await tapBar('off');await p.locator(`#m-${MOD} .ink-tog`).click();await p.waitForTimeout(80);
await gesture('pen',empty,24);s=await I();ok(s.on&&s.n===4,'après ✏️ touché, le stylet n\'écrit pas ('+JSON.stringify(s)+')');

/* 7 bis. stylet posé sur la figure, levé en dehors (✏️ fermé) : il n'est pas « encore posé » ; ✏️ rouvert, le doigt bouge toujours la figure */
await tapBar('off');await p.evaluate(e=>{__ev('pointerdown','pen',e.x,e.y,25);__ev('pointermove','pen',e.x,e.y-40,25);__ev('pointerup','pen',3,3,25);},empty);await p.waitForTimeout(80);
await p.locator(`#m-${MOD} .ink-tog`).click();await p.waitForTimeout(80);
f0=await fig();const n7=(await I()).n;await gesture('touch',await target(),16);s=await I();
ok(await fig()!==f0&&s.n===n7,'stylet levé hors de la figure : ensuite le doigt ne bouge plus la figure ('+JSON.stringify(s)+')');
await gesture('mouse',empty,1);ok((await I()).n===5,'la souris ne dessine plus avec ✏️ ouvert');
/* annuler marche encore */
await tapBar('undo');ok((await I()).n===4,'Annuler ne retire pas le dernier trait');
}finally{await b.close();fs.unlinkSync(page);}
if(errs.length)bad.push('erreurs JS : '+errs.slice(0,3).join(' | '));
if(bad.length){console.log('ÉCHEC\n- '+bad.join('\n- '));process.exit(1);}
console.log(`trousse (${app}) : tout est bon`);})();
