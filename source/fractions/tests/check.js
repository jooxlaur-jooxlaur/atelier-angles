// Vérifie l'Atelier des fractions : calculs, exercices générés, parcours, préparation au contrôle, tous les boutons.
// Lancer depuis source/fractions : node tests/check.js
const {chromium}=require('playwright');
const path=require('path');
const FILE='file://'+path.resolve(__dirname,'..','atelier-fractions.html');
let fails=0;const bad=m=>{fails++;console.log('ÉCHEC',m);};
(async()=>{
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1024,height:768}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
await p.goto(FILE);
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('fr-intro','1');});
await p.reload();await p.waitForTimeout(300);

/* 1. Calculs : les exemples du cahier */
const calc=await p.evaluate(()=>{const F=window.__fractions;const r=[];
  const T=[[1,2,"0,5"],[1,4,"0,25"],[3,4,"0,75"],[6,2,"3"],[6,3,"2"],[14,14,"1"],[8,8,"1"],[10,8,"1,25"],[5,2,"2,5"],[1,8,"0,125"],[7,100,"0,07"],[1,3,""],[2,3,""],[3,6,"0,5"],[7,20,"0,35"]];
  T.forEach(([n,d,e])=>{const g=F.fdec(n,d)||"";if(g!==e)r.push(`fdec(${n},${d})=${g} attendu ${e}`);});
  [[3,4],[1,2],[10,8],[1,4],[5,2],[7,20],[3,6],[1,3]].forEach(([n,d])=>{const st=F.f2dSteps(n,d);if(!Array.isArray(st)||!st.length)r.push(`f2dSteps(${n},${d}) vide`);const txt=JSON.stringify(st);if(/undefined|NaN/.test(txt))r.push(`f2dSteps(${n},${d}) : ${txt.slice(0,200)}`);});
  ["0,75","0,5","1,25","0,07","2,5","0,125"].forEach(x=>{const st=F.d2fSteps(x);if(!Array.isArray(st)||!st.length)r.push(`d2fSteps(${x}) vide`);if(/undefined|NaN/.test(JSON.stringify(st)))r.push(`d2fSteps(${x}) contient undefined/NaN`);});
  const t=JSON.stringify(F.f2dSteps(10,8));if(!t.includes("1250")||!t.includes("1000"))r.push("10/8 : 1250/1000 absent des étapes");
  const t2=JSON.stringify(F.f2dSteps(3,4));if(!t2.includes("75")||!t2.includes("100"))r.push("3/4 : 75/100 absent des étapes");
  return r;});
calc.forEach(bad);console.log('Calculs :',calc.length?'erreurs':'OK');

/* 2. Exercices générés : 300 par compétence et par niveau */
const gen=await p.evaluate(()=>{const F=window.__fractions,r=[],seen={};
  F.COMPS.forEach(c=>{for(const hard of [false,true])for(let i=0;i<300;i++){let it;try{it=F.GENS[c.id](hard);}catch(e){r.push(`${c.id} plante : ${e.message}`);break;}
    if(it.type==="choice"&&it.ansT!=null)it.ans=it.choices.indexOf(it.ansT);
    const txt=JSON.stringify(it);if(/undefined|NaN|Infinity|\[object/.test(txt)){r.push(`${c.id} : ${txt.slice(0,300)}`);break;}
    if(!it.q||!it.sol||!Array.isArray(it.hints)||it.hints.length<1){r.push(`${c.id} : question, correction ou indices manquants`);break;}
    if(it.type==="num"&&!(typeof it.ans==="number"&&isFinite(it.ans))){r.push(`${c.id} : réponse num invalide ${it.ans}`);break;}
    if(it.type==="frac"&&!(Array.isArray(it.ans)&&it.ans[1]>0&&Number.isInteger(it.ans[0])&&Number.isInteger(it.ans[1]))){r.push(`${c.id} : réponse frac invalide`);break;}
    if(it.type==="choice"){if(!(it.ans>=0&&it.ans<it.choices.length)){r.push(`${c.id} : bonne réponse absente des choix (${txt.slice(0,200)})`);break;}
      const s=it.choices.map(String);if(new Set(s).size!==s.length){r.push(`${c.id} : choix en double ${s.join(" | ")}`);break;}}
    seen[c.id]=(seen[c.id]||new Set()).add(JSON.stringify([it.q,it.fig||"",it.ans]));}});
  F.COMPS.forEach(c=>{if(!seen[c.id]||seen[c.id].size<4)r.push(`${c.id} : trop peu de variété (${seen[c.id]?seen[c.id].size:0})`);});
  return r;});
gen.forEach(bad);console.log('Exercices générés :',gen.length?'erreurs':'OK');

/* 3. Tous les boutons de chaque notion */
const FIGS=["parts","entiers","egales","carre","convert","droite","comparer","quantite","ajouter"];
for(const id of FIGS){
  await p.evaluate(i=>location.hash='#'+i,id);await p.waitForTimeout(150);
  const n=await p.locator(`#tl-${id} button`).count();
  for(let k=0;k<n;k++){const bt=p.locator(`#tl-${id} button`).nth(k);if(await bt.isVisible()&&await bt.isEnabled()){await bt.click();await p.waitForTimeout(60);}}
  await p.waitForTimeout(1500);
  // toucher le dessin à plusieurs endroits
  await p.evaluate(i=>document.getElementById('sv-'+i).scrollIntoView({block:'center'}),id);await p.waitForTimeout(50);const box=await p.locator(`#sv-${id}`).boundingBox();
  for(const [fx,fy] of [[.3,.3],[.5,.5],[.7,.4],[.4,.7]]){await p.mouse.click(box.x+box.width*fx,box.y+box.height*fy);await p.waitForTimeout(80);}
  // mode devinette
  await p.evaluate(()=>{const g=document.querySelector('#guess');g.checked=true;g.dispatchEvent(new Event('change'));});
  await p.waitForTimeout(100);
  const rv=p.locator(`#ro-${id} button`).filter({hasText:/Voir|Montrer|Vérifier/});if(await rv.count())await rv.first().click();
  await p.evaluate(()=>{const g=document.querySelector('#guess');g.checked=false;g.dispatchEvent(new Event('change'));});
  const txt=await p.locator(`#m-${id}`).innerText();if(/undefined|NaN|\[object/.test(txt))bad(`${id} : texte contient undefined/NaN`);
}
console.log('Boutons des notions : fait');

/* 4. Parcours pas à pas : toutes les étapes, avec la réponse */
const lessons=await p.evaluate(()=>{const o=[];document.querySelectorAll('[data-psel] option').forEach(x=>o.push([x.closest('.ps').id.slice(3),x.value]));return o;});
for(const [id,pid] of lessons){
  await p.evaluate(i=>location.hash='#'+i,id);await p.waitForTimeout(100);
  await p.selectOption(`#ps-${id} [data-psel]`,pid);await p.click(`#ps-${id} [data-ps="start"]`);
  for(let g=0;g<30;g++){await p.waitForTimeout(250);
    const t=await p.locator(`#ps-${id}`).innerText(),ro=await p.locator(`#ro-${id}`).innerText();
    if(/undefined|NaN|\[object/.test(t+ro))bad(`parcours ${pid} étape ${g+1} : undefined/NaN`);
    const a=p.locator(`#ps-${id} [data-ps="ans"]`);if(await a.count())await a.click();
    const nx=p.locator(`#ps-${id} [data-ps="next"]`);if(await nx.count()){await nx.click();continue;}
    await p.click(`#ps-${id} [data-ps="finish"]`);break;}
}
console.log('Parcours :',lessons.length,'parcours joués');

/* 5. Préparer le contrôle : test, entraînement, contrôle blanc, tout juste */
async function answerAll(kind){
  for(let g=0;g<40;g++){
    const cur=await p.evaluate(()=>{const c=window.__fractions.cur();return c?{cid:c.cid,it:c.it}:null;});
    if(!cur)break;const it=cur.it;
    const qtxt=await p.locator('#prep').innerText();if(/undefined|NaN|\[object/.test(qtxt))bad(`${kind} ${cur.cid} : undefined/NaN`);
    if(it.type==='num'){await p.fill('#prep-ans',String(it.ans).replace('.',','));await p.click('#prep [data-px="ok"]');}
    else if(it.type==='frac'){await p.fill('#prep-ans',String(it.ans[0]));await p.fill('#prep-ans2',String(it.ans[1]));await p.click('#prep [data-px="ok"]');}
    else await p.click(`#prep [data-ch="${it.ans}"]`);
    await p.waitForTimeout(40);
    const fb=await p.evaluate(()=>document.querySelector('#prep .res.bad')?document.querySelector('#prep .res.bad').innerText:'');
    if(fb)bad(`${kind} ${cur.cid} : bonne réponse refusée (${fb})`);
    const nx=p.locator('#prep [data-px="next"]');if(await nx.count())await nx.click();
  }
}
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(200);
await p.click('#prep [data-pp="diag"]');await answerAll('test');
let sum=await p.locator('#prep').innerText();if(!/sur/.test(sum))bad('test : pas de bilan');
await p.click('#prep [data-px="home"]').catch(()=>{});await p.waitForTimeout(100);
await p.click('#prep [data-pp="train"]');await answerAll('entraînement');
await p.click('#prep [data-px="home"]').catch(()=>{});await p.waitForTimeout(100);
await p.click('#prep [data-pp="exam"]');await answerAll('contrôle blanc');
sum=await p.locator('#prep').innerText();
if(!/20\s*sur\s*20|20\s*\/\s*20/.test(sum))bad('contrôle blanc tout juste : la note n\'est pas 20 sur 20 → '+sum.slice(0,200));
console.log('Préparer le contrôle : fait');
// un indice, une erreur, la correction
await p.click('#prep [data-px="home"]').catch(()=>{});await p.waitForTimeout(100);
await p.click('#prep [data-pp="train"]');
for(let g=0;g<3;g++){const h=p.locator('#prep [data-px="hint"]');if(await h.count())await h.click();
  const c=await p.evaluate(()=>window.__fractions.cur());if(!c)break;
  if(c.it.type==='choice')await p.click(`#prep [data-ch="${(c.it.ans+1)%c.it.choices.length}"]`);
  else{await p.fill('#prep-ans','999');if(c.it.type==='frac')await p.fill('#prep-ans2','7');await p.click('#prep [data-px="ok"]');
    await p.fill('#prep-ans','998').catch(()=>{});if(c.it.type==='frac')await p.fill('#prep-ans2','5').catch(()=>{});await p.click('#prep [data-px="ok"]').catch(()=>{});}
  const s=p.locator('#prep [data-px="sol"]');if(await s.count())await s.click();
  const nx=p.locator('#prep [data-px="next"]');if(await nx.count())await nx.click();}
await p.click('#prep [data-px="quit"]').catch(()=>{});
/* fiche papier */
const sheet=await p.evaluate(()=>{let html='';const orig=URL.createObjectURL;URL.createObjectURL=bl=>{bl.text().then(t=>window.__sheet=t);return orig(bl);};document.querySelector('#prep [data-pp="sheet"]').click();return true;});
await p.waitForTimeout(300);
const sh=await p.evaluate(()=>window.__sheet||'');
if(!sh.includes('Corrigé')&&!sh.includes('corrigé'))bad('fiche papier : pas de corrigé');
if(/undefined|NaN|\[object/.test(sh))bad('fiche papier : undefined/NaN');

/* 6. Par cœur, mémo, lexique */
await p.evaluate(()=>location.hash='#flash');await p.waitForTimeout(150);
await p.click('#kt-hide');await p.click('#kt [data-kt="0"]');
for(let g=0;g<12;g++){const c=p.locator('#pairs [data-pc]:not([disabled])');if(!(await c.count()))break;await c.nth(0).click();await c.nth(1).click().catch(()=>{});await p.waitForTimeout(900);}
await p.click('#flash-box [data-fl="go"]');
for(let g=0;g<10;g++){const c=p.locator('#flash-box [data-fc]');if(!(await c.count()))break;await c.nth(0).click();await p.waitForTimeout(950);const nx=p.locator('#flash-box [data-fl="next"]');if(await nx.count())await nx.click();}
for(const id of ['memo','lexique','sommaire']){await p.evaluate(i=>location.hash='#'+i,id);await p.waitForTimeout(150);const t=await p.locator('#m-'+id).innerText();if(/undefined|NaN|\[object/.test(t))bad(id+' : undefined/NaN');}

/* 7. Sauvegarde et import */
const exp=await p.evaluate(()=>{let t='';const o=URL.createObjectURL;URL.createObjectURL=bl=>{bl.text().then(x=>window.__exp=x);return o(bl);};document.querySelector('[data-dact="json"]').click();return 1;});
await p.waitForTimeout(200);const ex=await p.evaluate(()=>window.__exp||'');
try{const j=JSON.parse(ex);if(j.app!=='atelier-fractions')bad('export : mauvais format');}catch(e){bad('export : JSON invalide');}

errs.forEach(e=>bad('erreur JS : '+e));
console.log(fails?`${fails} problème(s)`:'TOUT EST OK');
await b.close();process.exit(fails?1:0);
})();
