/* 📷 Photo de l'exercice en fond du Tableau (T3 ; code dans source/commun/trousse.js).
   Une fausse photo est fabriquée dans la page (aucune vraie photo dans le dépôt) : une feuille blanche prise de biais,
   une pastille de couleur près de chaque coin (rouge en haut à gauche, vert en haut à droite, bleu en bas à droite, jaune en bas à gauche).
   1. « Plus… » → « 📷 Photo de l'exercice » → recadrage : 4 ronds glissés sur les coins de la feuille → « Redresser ».
   2. La photo est en fond, redressée : chaque pastille est dans son coin, le milieu est blanc.
   3. « Plus pâle », « Enlever la photo », « Annuler » ; « Mettre au propre » garde la photo.
   4. Rechargée : la photo revient (rangement de l'appareil) ; jamais dans le stockage local (seulement sa clé).
   5. Enlevée puis rechargée : la photo est effacée de l'appareil. « Annuler » au recadrage : rien ne change.
   6. Recadrage à 320 et 414 px : tout tient dans l'écran.
   Tout le test se fait « comme Safari » : IndexedDB refuse un Blob (la photo est rangée en octets).
   Lancer depuis source/ : node tests/photo.js */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const S=process.env.SHOTS||'';
(async()=>{const bad=[],errs=[];const ok=(c,m)=>{if(!c)bad.push(m);};
let body=fs.readFileSync('atelier-angles.html','utf8');
body='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>'+body+'</body></html>';
const PG=path.resolve('test-photo.html');fs.writeFileSync(PG,body);
const b=await chromium.launch();
try{
const ctx=await b.newContext({viewport:{width:414,height:896}});
/* comme Safari (iPhone, 9 décembre : « pour cette séance seulement ») : IndexedDB refuse de ranger un Blob ; la photo doit revenir quand même */
await ctx.addInitScript(()=>{const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){if(v instanceof Blob)throw new DOMException('Error preparing Blob/File data to be stored in object store','UnknownError');return put.call(this,v,k);};});
const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto('file://'+PG);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('angles-intro','1');});await p.reload();await p.waitForTimeout(300);
const Q=[{x:200,y:150},{x:1000,y:100},{x:1050,y:800},{x:150,y:760}];
/* la fausse photo : 1200 × 900, feuille blanche de biais sur fond gris, pastilles à 15 % vers le centre */
const mkPhoto=()=>p.evaluate(Q=>new Promise(res=>{const c=document.createElement('canvas');c.width=1200;c.height=900;const g=c.getContext('2d');g.fillStyle='#777';g.fillRect(0,0,1200,900);
  g.fillStyle='#fff';g.beginPath();Q.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath();g.fill();
  const C={x:Q.reduce((s,q)=>s+q.x,0)/4,y:Q.reduce((s,q)=>s+q.y,0)/4};['#f00','#0c0','#00f','#ff0'].forEach((col,i)=>{const q=Q[i];g.fillStyle=col;g.beginPath();g.arc(q.x+(C.x-q.x)*.15,q.y+(C.y-q.y)*.15,55,0,7);g.fill();});
  c.toBlob(b=>{window.__trPick=b;res();},'image/png');}),Q);
const go=async()=>{await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(200);
  const more=p.locator('#tl-tableau .more-btn').first();
  const ph=p.locator('#tl-tableau [data-act="photo"]');if(!(await ph.isVisible())&&await more.count())await more.click();await p.waitForTimeout(80);
  ok(await ph.isVisible(),'le bouton « 📷 Photo de l\'exercice » n\'est pas visible sous « Plus… »');await ph.click();await p.waitForTimeout(400);};
const tap=async(sel,m)=>{const l=p.locator(sel);if(await l.count()&&await l.first().isVisible()&&await l.first().isEnabled())await l.first().click();else ok(0,m);};
const T=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__angles.ALL.tableau.T)));
/* 1. recadrer */
await mkPhoto();await go();
ok(await p.locator('.tr-ph').count()===1,'le recadrage ne s\'ouvre pas');
if(await p.locator('.tr-ph').count()){
  await p.waitForFunction(()=>{const i=document.querySelector('.tr-ph img');return i&&i.complete&&i.naturalWidth>0;});await p.waitForTimeout(150);
  if(S)await p.screenshot({path:S+'/photo-recadrer-414.png'});
  ok(await p.evaluate(()=>{const r=document.querySelector('.tr-ph-row').getBoundingClientRect();return r.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth+1;}),'414 px : les boutons du recadrage sortent de l\'écran');
  for(let i=0;i<4;i++){const h=p.locator('.tr-ph-k').nth(i),hb=await h.boundingBox();const t=await p.evaluate(([q])=>{const r=document.querySelector('.tr-ph img').getBoundingClientRect(),k=r.width/1200;return {x:r.left+q.x*k,y:r.top+q.y*k};},[Q[i]]);
    await p.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await p.mouse.down();await p.mouse.move((hb.x+hb.width/2+t.x)/2,(hb.y+hb.height/2+t.y)/2);await p.mouse.move(t.x,t.y);await p.mouse.up();}
  await p.locator('.tr-ph [data-ph="ok"]').click();await p.waitForTimeout(1500);}
let t=await T();ok(t.ph&&/^ph-\d+$/.test(t.ph.k),'pas de photo dans la figure : '+JSON.stringify(t.ph));
ok(await p.locator('.tr-ph').count()===0,'le recadrage reste ouvert');
/* 2. la photo redressée : pastilles dans leurs coins */
const colors=()=>p.evaluate(()=>new Promise(res=>{const im=document.querySelector('#sv-tableau image.tb-photo');if(!im)return res(null);const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext('2d');g.drawImage(i,0,0);
  const at=(fx,fy)=>{const d=g.getImageData(Math.round(fx*c.width),Math.round(fy*c.height),1,1).data;return d[0]>180&&d[1]<90&&d[2]<90?'rouge':d[1]>150&&d[0]<90&&d[2]<90?'vert':d[2]>150&&d[0]<90&&d[1]<90?'bleu':d[0]>180&&d[1]>180&&d[2]<90?'jaune':d[0]>200&&d[1]>200&&d[2]>200?'blanc':`${d[0]},${d[1]},${d[2]}`;};
  res({w:c.width,h:c.height,tl:at(.08,.08),tr:at(.92,.08),br:at(.92,.92),bl:at(.08,.92),c:at(.5,.5),edge:at(.02,.5)});};i.src=im.getAttribute('href');}));
let C=await colors();ok(C,'pas d\'image en fond du Tableau');
if(C){ok(C.tl==='rouge'&&C.tr==='vert'&&C.br==='bleu'&&C.bl==='jaune'&&C.c==='blanc','photo mal redressée : '+JSON.stringify(C));ok(C.edge==='blanc','le bord de la feuille n\'est pas au bord de la photo : '+JSON.stringify(C));
  ok(C.w>600&&C.w<=1400,'taille de la photo redressée : '+C.w+' × '+C.h);}
ok(!/data:image|blob:/.test(await p.evaluate(()=>JSON.stringify(localStorage))),'la photo elle-même est dans le stockage local');
/* 3. plus pâle, enlever, annuler, mettre au propre */
await tap('#ro-tableau [data-tb="pho"]','le bouton « Plus pâle » n\'est pas là');await p.waitForTimeout(80);ok(await p.evaluate(()=>document.querySelector('#sv-tableau image.tb-photo').getAttribute('opacity'))==='0.45','« Plus pâle » ne pâlit pas');
if(S){await p.evaluate(()=>{__angles.ALL.tableau.act('pt');});const v=await p.locator('#sv-tableau').boundingBox();await p.mouse.click(v.x+v.width*.25,v.y+v.height*.3);await p.mouse.click(v.x+v.width*.7,v.y+v.height*.65);await p.locator('#sv-tableau').scrollIntoViewIfNeeded();await p.screenshot({path:S+'/photo-pale-414.png'});await p.evaluate(()=>{const a=__angles.ALL.tableau;a.act('undo');a.act('undo');});}
await tap('#ro-tableau [data-tb="pho"]','le bouton « Plus pâle » n\'est pas là');await p.waitForTimeout(80);
await p.evaluate(()=>{const a=__angles.ALL.tableau;a.act('pt');});
const sv=await p.locator('#sv-tableau').boundingBox();await p.mouse.click(sv.x+sv.width*.3,sv.y+sv.height*.4);await p.mouse.click(sv.x+sv.width*.7,sv.y+sv.height*.6);await p.waitForTimeout(80);
ok((await T()).P.length===2&&(await T()).ph,'on ne peut pas poser de points sur la photo');
await p.evaluate(()=>{const I=__angles.inkOf('tableau');I.S=[{t:'p',c:0,pts:[[60,60],[120,62],[180,64],[240,66],[300,68]]}];__angles.ALL.tableau.act('clean');});await p.waitForTimeout(80);
ok((await T()).ph,'« Mettre au propre » enlève la photo');
await p.evaluate(()=>__angles.ALL.tableau.act('move'));await p.waitForTimeout(50);
await tap('#ro-tableau [data-tb="phx"]','le bouton « Enlever la photo » n\'est pas là');await p.waitForTimeout(80);ok(!(await T()).ph&&!(await p.locator('#sv-tableau image.tb-photo').count()),'« Enlever la photo » ne l\'enlève pas');
await p.evaluate(()=>__angles.ALL.tableau.act('undo'));await p.waitForTimeout(150);ok((await T()).ph&&await p.locator('#sv-tableau image.tb-photo').count()===1,'« Annuler » ne remet pas la photo');
/* 4. rechargée : elle revient */
await p.waitForTimeout(500);await p.reload();await p.waitForTimeout(400);await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(600);
ok((await T()).ph,'rechargée : la figure a perdu sa photo');C=await colors();ok(C&&C.tl==='rouge','rechargée : la photo ne revient pas '+JSON.stringify(C));
const keys=()=>p.evaluate(()=>new Promise(res=>{const r=indexedDB.open('trousse',1);r.onsuccess=()=>{const t=r.result.transaction('photos','readonly').objectStore('photos').getAllKeys();t.onsuccess=()=>{res(t.result);r.result.close();};};r.onerror=()=>res(null);}));
ok((await keys()).length===1,'photos rangées : '+JSON.stringify(await keys()));
/* 4 bis et 5 (horloge de la page avancée de 2 minutes : une photo de moins d'une minute est toujours gardée, un autre onglet vient peut-être de la prendre).
   Un parcours fait depuis la figure parle de la photo dans le stockage local : enlevée de la figure, la photo reste pour le parcours ;
   plus rien n'en parle : effacée de l'appareil au chargement suivant. */
await p.addInitScript(()=>{const d=Date.now.bind(Date);Date.now=()=>d()+120000;});
{const k=(await T()).ph.k;const nb=p.locator('#ps-tableau [data-ps="new"]');
  if(await nb.count()&&await nb.first().isVisible()){await nb.first().click();await p.waitForTimeout(1200);
    ok((await p.evaluate(()=>localStorage.getItem('angles-creations-v1')||'')).includes(k),'le parcours fait depuis la figure ne garde pas la photo');}
  else ok(0,'pas de bouton « + Créer mon parcours » dans le Tableau');
  await p.reload();await p.waitForTimeout(400);await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(500);
  await tap('#ro-tableau [data-tb="phx"]','pas de bouton Enlever');await p.waitForTimeout(600);await p.reload();await p.waitForTimeout(800);
  ok((await keys()).includes(k),'photo d\'un parcours effacée au chargement : '+JSON.stringify(await keys()));
  await p.evaluate(()=>localStorage.removeItem('angles-creations-v1'));await p.reload();await p.waitForTimeout(800);}
ok((await keys()).length===0,'photo enlevée, toujours sur l\'appareil après rechargement : '+JSON.stringify(await keys()));
/* ronds croisés (chaque rond posé sur le coin d'en face) : la photo sort quand même à l'endroit */
await mkPhoto();await go();
if(await p.locator('.tr-ph').count()){await p.waitForFunction(()=>{const i=document.querySelector('.tr-ph img');return i&&i.complete&&i.naturalWidth>0;});await p.waitForTimeout(150);
  for(let i=0;i<4;i++){const h=p.locator('.tr-ph-k').nth(i),hb=await h.boundingBox();const t=await p.evaluate(([q])=>{const r=document.querySelector('.tr-ph img').getBoundingClientRect(),k=r.width/1200;return {x:r.left+q.x*k,y:r.top+q.y*k};},[Q[(i+2)%4]]);
    await p.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await p.mouse.down();await p.mouse.move(t.x,t.y,{steps:4});await p.mouse.up();}
  await p.locator('.tr-ph [data-ph="ok"]').click();await p.waitForTimeout(1500);}
C=await colors();ok(C&&C.tl==='rouge'&&C.tr==='vert'&&C.br==='bleu'&&C.bl==='jaune','ronds croisés : photo en miroir ou retournée '+JSON.stringify(C));
await tap('#ro-tableau [data-tb="phx"]','pas de bouton Enlever');await p.waitForTimeout(600);
/* annuler au recadrage */
await mkPhoto();await go();if(await p.locator('.tr-ph').count())await p.locator('.tr-ph [data-ph="no"]').click();await p.waitForTimeout(200);
ok(!(await T()).ph&&await p.locator('.tr-ph').count()===0,'« Annuler » au recadrage : la photo est quand même mise');
/* « Toute la photo » */
await mkPhoto();await go();if(await p.locator('.tr-ph').count())await p.locator('.tr-ph [data-ph="all"]').click();await p.waitForTimeout(800);
t=await T();ok(t.ph&&t.ph.w===1200&&t.ph.h===900,'« Toute la photo » : '+JSON.stringify(t.ph));
/* 5 bis. préparer à l'avance : une figure qui n'a que la photo s'enregistre ; elle garde sa photo ; photo absente = message ; figure supprimée = photo effacée */
p.on('dialog',d=>d.type()==='prompt'?d.accept('Ex photo'):d.accept());
const figs=async()=>{const d=p.locator('#ro-tableau details.tb-figs');if(await d.count()&&!(await d.first().evaluate(e=>e.open))){await d.first().locator('summary').click();await p.waitForTimeout(80);}};
await figs();await tap('#ro-tableau [data-tb="new"]','« Nouvelle figure » grisé avec une photo seule');await p.waitForTimeout(100);
await mkPhoto();await go();if(await p.locator('.tr-ph').count())await p.locator('.tr-ph [data-ph="all"]').click();await p.waitForTimeout(800);
t=await T();ok(t.ph&&!t.P.length,'photo seule : '+JSON.stringify(t));
await figs();ok(!(await p.locator('#ro-tableau [data-tb="save"]').isDisabled()),'« Enregistrer cette figure » grisé avec une photo seule');
await tap('#ro-tableau [data-tb="save"]','pas de bouton Enregistrer');await p.waitForTimeout(150);
await tap('#ro-tableau [data-tb="phx"]','pas de bouton Enlever');await p.waitForTimeout(600);await p.reload();await p.waitForTimeout(800);
ok((await keys()).includes(t.ph.k),'la photo de la figure enregistrée a été effacée : '+JSON.stringify(await keys()));
await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(300);
const openFig=async()=>{await figs();await tap('#ro-tableau [data-tb="open"]','pas de figure enregistrée à ouvrir');await p.waitForTimeout(600);};
await openFig();ok(await p.locator('#sv-tableau image.tb-photo').count()===1,'la figure enregistrée ouverte n\'a pas sa photo');
await p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('trousse',1);q.onsuccess=()=>{const t=q.result.transaction('photos','readwrite');t.objectStore('photos').clear();t.oncomplete=()=>{q.result.close();r();};};}));
await p.reload();await p.waitForTimeout(500);await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(300);await openFig();
ok(/pas sur cet appareil/.test(await p.locator('#ro-tableau').innerText()),'photo absente : rien ne le dit');
await figs();await tap('#ro-tableau [data-tb="rm"]','pas de ✕ pour supprimer la figure');await p.waitForTimeout(200);
ok(!(await p.locator('#ro-tableau [data-tb="open"]').count()),'la figure enregistrée n\'est pas supprimée');
/* 6. recadrage à 320 px */
await p.setViewportSize({width:320,height:568});await mkPhoto();await go();
if(await p.locator('.tr-ph').count()){await p.waitForTimeout(300);if(S)await p.screenshot({path:S+'/photo-recadrer-320.png'});
  ok(await p.evaluate(()=>{const r=document.querySelector('.tr-ph-row').getBoundingClientRect(),k=[...document.querySelectorAll('.tr-ph-k')].map(e=>e.getBoundingClientRect());return r.bottom<=innerHeight&&r.right<=innerWidth&&k.every(x=>x.left>=-1&&x.right<=innerWidth+1);}),'320 px : le recadrage sort de l\'écran');
  await p.locator('.tr-ph [data-ph="no"]').click();}
await p.setViewportSize({width:414,height:896});await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(300);
if(S)await p.screenshot({path:S+'/photo-tableau-414.png'});
/* 7. navigateur qui ne peut pas ranger la photo (navigation privée) : elle sert pour la séance, et le message le dit */
{const c2=await b.newContext({viewport:{width:414,height:896}});const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.message));await q.route(/fonts\.g/,r=>r.abort());
  await q.addInitScript(()=>Object.defineProperty(window,'indexedDB',{value:undefined,configurable:true}));
  await q.goto('file://'+PG);await q.evaluate(()=>{localStorage.clear();localStorage.setItem('angles-intro','1');});await q.reload();await q.waitForTimeout(300);
  await q.evaluate(()=>new Promise(res=>{const c=document.createElement('canvas');c.width=600;c.height=400;c.toBlob(b=>{window.__trPick=b;res();});}));
  await q.evaluate(()=>location.hash='#tableau');await q.waitForTimeout(300);const ph=q.locator('#tl-tableau [data-act="photo"]');if(!(await ph.isVisible()))await q.locator('#tl-tableau .more-btn').first().click();await ph.click();
  await q.waitForTimeout(500);if(await q.locator('.tr-ph').count())await q.locator('.tr-ph [data-ph="all"]').click();await q.waitForTimeout(800);
  ok(await q.locator('#sv-tableau image.tb-photo').count()===1,'sans rangement de photos : la photo ne sert même pas pour la séance');
  ok(/cette séance seulement/.test(await q.locator('#ro-tableau').innerText()),'sans rangement de photos : le message ne le dit pas');await c2.close();}
}finally{await b.close();fs.unlinkSync(PG);}
if(errs.length)bad.push('erreurs JS : '+errs.slice(0,3).join(' | '));
if(bad.length){console.log('ÉCHEC\n- '+bad.join('\n- '));process.exit(1);}
console.log('photo : tout est bon');})();
