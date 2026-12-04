// Vérifie l'Atelier des fractions : calculs, exercices générés, parcours, préparation au contrôle, tous les boutons,
// calculs du prof, saisie libre, exemples gardés, liste par cœur, réglages, sauvegarde,
// séance du jour, erreurs à refaire, correction en image, Place-la, lien des calculs, minuteur.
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
    if(it.type==="mix"&&!(Array.isArray(it.ans)&&Number.isInteger(it.ans[0])&&Number.isInteger(it.ans[1])&&it.ans[1]>=0&&it.ans[1]<it.d&&it.d>1)){r.push(`${c.id} : réponse mix invalide ${txt.slice(0,200)}`);break;}
    if(!["num","frac","choice","mix"].includes(it.type)){r.push(`${c.id} : type inconnu ${it.type}`);break;}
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
    else if(it.type==='frac'||it.type==='mix'){await p.fill('#prep-ans',String(it.ans[0]));await p.fill('#prep-ans2',String(it.ans[1]));await p.click('#prep [data-px="ok"]');}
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
  else{await p.fill('#prep-ans','999');if(c.it.type==='frac'||c.it.type==='mix')await p.fill('#prep-ans2','1');await p.click('#prep [data-px="ok"]');
    await p.fill('#prep-ans','998').catch(()=>{});if(c.it.type==='frac'||c.it.type==='mix')await p.fill('#prep-ans2','1').catch(()=>{});await p.click('#prep [data-px="ok"]').catch(()=>{});}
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

/* 8. Tout est paramétrable : calculs du prof, saisie libre, exemples gardés, liste par cœur, réglages */
// 8a. Ce que l'appli comprend
const parsed=await p.evaluate(()=>{const F=window.__fractions,r=[],txt=h=>{const t=document.createElement('div');t.innerHTML=h;return t.textContent.trim();};
  const E=[["1/2 = ?/10","num",5],["3/4 = ?","num",0.75],["0,75 = ?/?","frac",0.75],["5/2 = ? + ?/2","mix",[2,1]],["10/8 = ?/1000","num",1250],["6/8 = ?/4","num",3],
    ["3/4 de 20","num",15],["1/2 + 1/4 = ?/4","num",3],["1/4 + 2/4 = ?","frac",0.75],["comparer 3/4 et 5/8","choice",">"],["3/4 ? 5/8","choice",">"],["1/2 = 6/10","choice","Faux"],
    ["8/8 = 1","choice","Vrai"],["1/2 = 0,5","choice","Vrai"],["0,5 = 1/?","num",2],["7/4 = 1 + ?/4","num",3],["3 = ?/4","num",12],["6/2 = ?","num",3],["14/14 = ?","num",1],
    ["2 + 1/2 = ?/2","num",5],["simplifier 6/8","frac",0.75],["Combien de quarts dans 2 ? | 8","num",8],["Le plus grand ? | 3/4 ; 2/3 ; 1/2","choice","34"]];
  E.forEach(([l,ty,want])=>{const x=F.parseCalc(l);if(!x||x.err){r.push(`calcul « ${l} » refusé : ${x&&x.err}`);return;}
    const it=x.it;if(it.type==="choice"&&it.ansT!=null)it.ans=it.choices.indexOf(it.ansT);
    if(it.type!==ty){r.push(`calcul « ${l} » : type ${it.type} au lieu de ${ty}`);return;}
    if(/undefined|NaN|\[object/.test(JSON.stringify(it)))r.push(`calcul « ${l} » : undefined/NaN`);
    if(!it.q||!it.sol||!Array.isArray(it.hints))r.push(`calcul « ${l} » : question, correction ou indices manquants`);
    const got=ty==="num"?it.ans:ty==="frac"?it.ans[0]/it.ans[1]:ty==="mix"?it.ans:txt(it.choices[it.ans]);
    if(JSON.stringify(got)!==JSON.stringify(want))r.push(`calcul « ${l} » : réponse ${JSON.stringify(got)} au lieu de ${JSON.stringify(want)}`);});
  ["1/3 = ?","blabla","1/0 = ?","2/3 = ?/10",""].forEach(l=>{const x=F.parseCalc(l);if(l&&!(x&&x.err))r.push(`calcul « ${l} » accepté alors qu'il est impossible`);});
  return r;});
parsed.forEach(bad);console.log('Calculs du prof (lecture) :',parsed.length?'erreurs':'OK');

// 8b. Calculs du prof dans l'appli : aperçu, séance, contrôle blanc, fiche papier
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(150);
await p.click('#prep [data-px="home"]').catch(()=>{});
await p.evaluate(()=>{document.querySelectorAll('#prep details').forEach(d=>d.open=true);});
const CALCS=["1/2 = ?/10","3/4 = ?","0,75 = ?/?","5/2 = ? + ?/2","3/4 de 20","1/3 = ?","comparer 3/4 et 5/8","Combien de quarts dans 2 ? | 8","blabla"];
await p.fill('#calc-ta',CALCS.join('\n'));await p.waitForTimeout(500);
const cc=await p.locator('#calc-count').innerText();if(!/7 prêts/.test(cc)||!/2 à corriger/.test(cc))bad('aperçu des calculs : compteur → '+cc);
if(await p.locator('#calc-prev li.bad').count()!==2)bad('aperçu des calculs : les 2 lignes impossibles ne sont pas signalées');
if(await p.locator('#calc-step').isHidden())bad('la carte « Les calculs du prof » ne s\'affiche pas');
await p.click('#prep [data-pp="calc"]');
let first=await p.locator('#prep').innerText();if(!/sur 7/.test(first))bad('séance de calculs : pas 7 questions → '+first.slice(0,120));
await answerAll('calculs du prof');
sum=await p.locator('#prep').innerText();if(!/7\s*(sur|\/)\s*7/.test(sum))bad('séance de calculs tout juste : pas 7 sur 7 → '+sum.slice(0,200));
await p.click('#prep [data-px="home"]').catch(()=>{});await p.waitForTimeout(100);
// réglages : contrôle de 8 questions, entraînement de 4, sans indice, niveau difficile
await p.evaluate(()=>{document.querySelectorAll('#prep details').forEach(d=>d.open=true);});
await p.click('#prep [data-setv="exam"][data-v="-1"]');await p.click('#prep [data-setv="exam"][data-v="-1"]');
await p.click('#prep [data-setv="train"][data-v="-1"]');await p.click('#prep [data-setv="train"][data-v="-1"]');
await p.click('#prep [data-setlvl="difficile"]');
await p.uncheck('#prep [data-set="hints"]');
let st=await p.evaluate(()=>window.__fractions.set());
if(st.exam!==8||st.train!==4||st.level!=='difficile'||st.hints!==false)bad('réglages non pris en compte : '+JSON.stringify(st));
await p.click('#prep [data-pp="train"]');
first=await p.locator('#prep').innerText();if(!/sur 4/.test(first))bad('entraînement : pas 4 questions → '+first.slice(0,120));
if(await p.locator('#prep [data-px="hint"]').count())bad('bouton indice présent alors qu\'il est désactivé');
await answerAll('entraînement réglé');
await p.click('#prep [data-px="home"]').catch(()=>{});await p.waitForTimeout(100);
await p.evaluate(()=>{document.querySelectorAll('#prep details').forEach(d=>d.open=true);});
await p.check('#prep [data-set="calcExam"]');await p.check('#prep [data-set="calcSheet"]');
await p.click('#prep [data-pp="exam"]');
first=await p.locator('#prep').innerText();if(!/sur 8/.test(first))bad('contrôle blanc réglé : pas 8 questions → '+first.slice(0,120));
const seen=new Set();
for(let g=0;g<20;g++){const c=await p.evaluate(()=>window.__fractions.cur());if(!c)break;seen.add(c.cid);
  const it=c.it;if(it.type==='num')await p.fill('#prep-ans',String(it.ans).replace('.',','));else if(it.type==='frac'||it.type==='mix'){await p.fill('#prep-ans',''+it.ans[0]);await p.fill('#prep-ans2',''+it.ans[1]);}
  if(it.type==='choice')await p.click(`#prep [data-ch="${it.ans}"]`);else await p.click('#prep [data-px="ok"]');
  const nx=p.locator('#prep [data-px="next"]');if(await nx.count())await nx.click();}
if(![...seen].some(c=>/libre|f2d|dixcent|decomp|eq/.test(c))||!(await p.locator('#prep').innerText()).match(/20\s*sur\s*20|20\s*\/\s*20/))bad('contrôle blanc avec les calculs du prof : pas 20/20 ou calculs absents');
await p.click('#prep [data-px="home"]').catch(()=>{});await p.waitForTimeout(100);
await p.evaluate(()=>{window.__sheet='';const o=URL.createObjectURL;URL.createObjectURL=bl=>{bl.text().then(t=>window.__sheet=t);return o(bl);};document.querySelector('#prep [data-pp="sheet"]').click();});
await p.waitForTimeout(300);
const sh2=await p.evaluate(()=>window.__sheet||'');
if(!sh2.includes('Combien de quarts dans 2'))bad('fiche papier : les calculs du prof sont absents');
if(/undefined|NaN|\[object/.test(sh2))bad('fiche papier avec calculs : undefined/NaN');
console.log('Calculs du prof et réglages : fait');

// 8c. Saisie libre dans chaque notion
const FREE=[["parts","3/8","3/8","3/20"],["entiers","10/8","10/8","50/8"],["egales","1/2 = 5/10","1/2 = 5/10","1/2 = 6/10"],["carre","0,35","0,35","0,355"],
  ["convert","1,25","1,25","1/0"],["droite","2,5","5/2","1/30"],["comparer","3/4 et 5/8","3/4 et 5/8","3/4"],["quantite","3/5 de 15","3/5 de 15","3/4 de 10"],["ajouter","1/2 + 1/4","1/2 + 1/4","1/2 + 1/3"]];
for(const [id,ok,expr,ko] of FREE){
  await p.evaluate(i=>location.hash='#'+i,id);await p.waitForTimeout(120);
  await p.fill(`#fi-${id}`,ko);await p.click(`#fx-${id} button[type=submit]`);await p.waitForTimeout(80);
  if(!(await p.locator(`#fx-${id} .free-msg.bad`).count()))bad(`${id} : « ${ko} » accepté alors qu'il est impossible`);
  await p.fill(`#fi-${id}`,ok);await p.click(`#fx-${id} button[type=submit]`);await p.waitForTimeout(1600);
  if(await p.locator(`#fx-${id} .free-msg.bad`).count())bad(`${id} : « ${ok} » refusé → `+await p.locator(`#fx-${id} .free-msg`).innerText());
  const got=await p.evaluate(i=>{const m=window.__fractions.ALL[i];return m.def.expr(m.st);},id);
  if(got!==expr)bad(`${id} : « ${ok} » donne ${got} au lieu de ${expr}`);
  const t=await p.locator(`#m-${id}`).innerText();if(/undefined|NaN|\[object/.test(t))bad(`${id} après saisie : undefined/NaN`);
}
// garder un exemple, il reste après rechargement, on peut le rejouer et le retirer
await p.evaluate(()=>location.hash='#parts');await p.waitForTimeout(120);
await p.fill('#fi-parts','5/12');await p.click('#fx-parts [data-keep]');await p.waitForTimeout(400);
await p.reload();await p.waitForTimeout(400);await p.evaluate(()=>location.hash='#parts');await p.waitForTimeout(150);
if(await p.locator('#fx-parts [data-exi]').count()!==1)bad('exemple gardé : absent après rechargement');
else{await p.fill('#fi-parts','1/2');await p.click('#fx-parts button[type=submit]');await p.waitForTimeout(300);await p.click('#fx-parts [data-exi="0"]');await p.waitForTimeout(300);
  const g=await p.evaluate(()=>{const m=window.__fractions.ALL.parts;return m.def.expr(m.st);});if(g!=='5/12')bad('exemple gardé : rejoué en '+g);
  await p.click('#fx-parts [data-exdel="0"]');await p.waitForTimeout(100);if(await p.locator('#fx-parts [data-exi]').count())bad('exemple gardé : × ne le retire pas');}
console.log('Saisie libre et exemples : fait');

// 8d. Liste « par cœur » modifiable
await p.evaluate(()=>location.hash='#flash');await p.waitForTimeout(150);
await p.click('#kt-edit');await p.fill('#kt-in','1/2 1/3');await p.click('#kt-ed [data-kta="ok"]');await p.waitForTimeout(100);
if(!(await p.locator('#kt-msg.bad').count()))bad('liste par cœur : 1/3 accepté');
await p.fill('#kt-in','1/2 1/4 3/4 7/20 3/8 6/4 9/3');await p.click('#kt-ed [data-kta="ok"]');await p.waitForTimeout(150);
if(await p.locator('#kt > div').count()!==7)bad('liste par cœur : le tableau n\'a pas 7 cases');
if(await p.locator('#pairs [data-pc]').count()!==12)bad('liste par cœur : le jeu des paires n\'a pas 12 cartes');
await p.reload();await p.waitForTimeout(400);await p.evaluate(()=>location.hash='#flash');await p.waitForTimeout(150);
if((await p.evaluate(()=>window.__fractions.kt().length))!==7)bad('liste par cœur : pas gardée après rechargement');
for(let g=0;g<12;g++){const c=p.locator('#pairs [data-pc]:not([disabled])');if(!(await c.count()))break;await c.nth(0).click();await c.nth(1).click().catch(()=>{});await p.waitForTimeout(900);}
await p.click('#flash-box [data-fl="go"]');
for(let g=0;g<10;g++){const c=p.locator('#flash-box [data-fc]');if(!(await c.count()))break;
  const n=await c.count();if(n<2)bad('flash : moins de 2 choix');await c.nth(0).click();await p.waitForTimeout(950);const nx=p.locator('#flash-box [data-fl="next"]');if(await nx.count())await nx.click();}
const pc=await p.evaluate(()=>{const F=window.__fractions,r=[];for(const h of [false,true])for(let i=0;i<200;i++){const it=F.finalize?F.finalize(F.GENS.parcoeur(h)):F.GENS.parcoeur(h);
  if(typeof it==="string"){r.push('par cœur : '+it);break;}if(it.type==="choice"&&it.ansT!=null)it.ans=it.choices.indexOf(it.ansT);
  const t=JSON.stringify(it);if(/undefined|NaN|\[object/.test(t)){r.push('par cœur (liste perso) : '+t.slice(0,200));break;}
  if(it.type==="choice"&&!(it.ans>=0&&new Set(it.choices.map(String)).size===it.choices.length)){r.push('par cœur (liste perso) : choix faux '+t.slice(0,200));break;}}return r;});
pc.forEach(bad);
for(const id of ['flash','memo']){await p.evaluate(i=>location.hash='#'+i,id);await p.waitForTimeout(150);const t=await p.locator('#m-'+id).innerText();if(/undefined|NaN|\[object/.test(t))bad(id+' (liste perso) : undefined/NaN');}
if(!(await p.locator('#m-memo').innerText()).includes('0,35'))bad('fiche mémo : la liste perso (7/20 = 0,35) n\'y est pas');
console.log('Liste par cœur : fait');

// 8e. Sauvegarde : les réglages partent dans le fichier et reviennent à l'import
const exp2=await p.evaluate(()=>{window.__exp='';const o=URL.createObjectURL;URL.createObjectURL=bl=>{bl.text().then(x=>window.__exp=x);return o(bl);};document.querySelector('[data-dact="json"]').click();return 1;});
await p.waitForTimeout(200);const ex2=await p.evaluate(()=>window.__exp||'');
let J=null;try{J=JSON.parse(ex2);}catch(e){bad('export 2 : JSON invalide');}
if(J&&!(J.reglages&&/quarts/.test(J.reglages.calc)&&Array.isArray(J.reglages.kt)&&J.reglages.exam===8))bad('export : réglages absents → '+JSON.stringify(J&&J.reglages).slice(0,200));
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('fr-intro','1');});await p.reload();await p.waitForTimeout(400);
if((await p.evaluate(()=>window.__fractions.set().exam))!==12)bad('réglages pas remis à zéro');
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(100);
await p.click('[data-dact="import"]');await p.fill('#imp-ta',ex2);await p.click('[data-dact="doimport"]');await p.waitForTimeout(400);
st=await p.evaluate(()=>({s:window.__fractions.set(),k:window.__fractions.kt().length}));
if(st.s.exam!==8||!/quarts/.test(st.s.calc)||st.k!==7)bad('import : réglages non retrouvés → '+JSON.stringify(st).slice(0,200));
console.log('Sauvegarde des réglages : fait');

/* 9. Pour mieux comprendre et pour gagner du temps */
// 9a. « Acquis » seulement après 3 réponses
const lv=await p.evaluate(()=>{const L=window.__fractions.lvl;return [L([1,1]),L([1,1,1]),L([1,0,1,1,1])];});
if(lv[0]==='vert'||lv[1]!=='vert'||lv[2]!=='vert')bad('niveaux : '+lv.join(' '));
// 9b. Correction en image : barres pour une réponse fausse, rien pour une bonne réponse ou un QCM
const vz=await p.evaluate(()=>{const F=window.__fractions,r=[];
  const eq=F.parseCalc('1/2 = ?/10').it;if(!/Ta réponse : 6\/10/.test(F.visHTML(eq,6)))r.push('1/2 = ?/10 avec 6 : pas de barres « 6/10 »');
  if(F.visHTML(eq,5))r.push('barres affichées pour une bonne réponse');
  const mx=F.parseCalc('5/2 = ? + ?/2').it;if(!/trop grande/.test(F.visHTML(mx,[3,1])))r.push('5/2 avec 3 + 1/2 : pas « trop grande »');
  const dc=F.parseCalc('3/4 = ?').it;if(!/trop petite/.test(F.visHTML(dc,0.34)))r.push('3/4 avec 0,34 : pas « trop petite »');
  const ch=F.parseCalc('comparer 3/4 et 5/8').it;if(F.visHTML(ch,0))r.push('barres pour un QCM');
  F.COMPS.forEach(c=>{for(let i=0;i<40;i++){const it=F.finalize(F.GENS[c.id](i%2===1));if(it.type==="num"&&it.cid!=="quantite"&&!it.vis&&c.id!=="quantite")r.push(c.id+' : réponse sans « vis »');
    const g=it.type==="num"?it.ans+1:it.type==="frac"?[it.ans[0]+1,it.ans[1]]:it.type==="mix"?[it.ans[0]+1,it.ans[1]]:null;if(g==null)continue;
    const h=F.visHTML(it,g);if(/NaN|undefined|Infinity/.test(h))r.push(c.id+' : barres NaN');}});
  return [...new Set(r)];});
vz.forEach(bad);
// 9c. Séance du jour : échauffement, notion du jour ; les erreurs reviennent en fin de série, puis la fois d'après
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('fr-intro','1');});await p.reload();await p.waitForTimeout(400);
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(150);
await p.click('#prep [data-pp="day"]');await p.waitForTimeout(100);
const ph=[];let nWrong=0,visSeen=false;
for(let g=0;g<30;g++){const c=await p.evaluate(()=>{const x=window.__fractions.cur();return x?{cid:x.cid,ph:x.ph,redo:x.redo,it:x.it}:null;});if(!c)break;const it=c.it;ph.push(c.ph+(c.redo?'*':''));
  const wrong=(g===2||g===4)&&it.type!=='choice';if(wrong)nWrong++;
  for(let t=0;t<(wrong?2:1);t++){
    if(it.type==='num')await p.fill('#prep-ans',String(wrong?it.ans+1:it.ans).replace('.',','));
    else if(it.type==='frac'||it.type==='mix'){await p.fill('#prep-ans',String(wrong?it.ans[0]+1:it.ans[0]));await p.fill('#prep-ans2',String(it.ans[1]));}
    if(it.type==='choice')await p.click(`#prep [data-ch="${it.ans}"]`);else await p.click('#prep [data-px="ok"]');await p.waitForTimeout(40);if(!wrong)break;}
  if(wrong&&await p.locator('#prep .vis').count())visSeen=true;
  const txt=await p.locator('#prep').innerText();if(/undefined|NaN|\[object/.test(txt))bad('séance du jour : undefined/NaN');
  const nx=p.locator('#prep [data-px="next"]');if(await nx.count())await nx.click();}
if(ph[0]!=='Échauffement'||!ph.includes('Notion du jour'))bad('séance du jour : phases → '+ph.join(','));
if(ph.filter(x=>x.endsWith('*')).length!==nWrong)bad(`séance du jour : ${nWrong} erreurs mais ${ph.filter(x=>x.endsWith('*')).length} questions refaites`);
if(nWrong&&!visSeen)bad('correction en image absente après une erreur');
let pr=await p.evaluate(()=>window.__fractions.prof());
if((pr.err||[]).length!==nWrong)bad(`erreurs gardées : ${(pr.err||[]).length} au lieu de ${nWrong}`);
await p.click('#prep [data-px="home"]').catch(()=>{});
await p.reload();await p.waitForTimeout(400);await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(150);
const dc=await p.locator('.day-card').innerText();if(nWrong&&!/Tes erreurs d'avant/.test(dc))bad('séance du jour : les erreurs d\'avant ne sont pas proposées → '+dc);
await p.click('#prep [data-pp="bilan"]');await p.waitForTimeout(100);
const bil=await p.evaluate(()=>{const t=document.querySelector('#prep-bilan');return t?t.value:'';});
if(nWrong&&!/À reprendre/.test(bil))bad('bilan : erreurs absentes');if(/undefined|NaN|\[object/.test(bil))bad('bilan : undefined/NaN');
await p.click('#prep [data-pp="err"]');await p.waitForTimeout(100);
first=await p.locator('#prep').innerText();if(!new RegExp('sur '+nWrong).test(first))bad('refaire mes erreurs : pas '+nWrong+' questions → '+first.slice(0,100));
await answerAll('erreurs à refaire');
pr=await p.evaluate(()=>window.__fractions.prof());if((pr.err||[]).length)bad('erreurs réussies mais encore gardées : '+pr.err.length);
console.log('Séance du jour et erreurs à refaire : fait');
// 9d. Place-la sur la droite : 8 nombres placés pile → 24 étoiles
await p.evaluate(()=>location.hash='#flash');await p.waitForTimeout(150);
await p.click('[data-pl="go"]');
for(let g=0;g<8;g++){const q=await p.evaluate(()=>{const P=window.__fractions.place();return P.list[P.i];});const sv=p.locator('.place-svg');await sv.scrollIntoViewIfNeeded();const bx=await sv.boundingBox();
  const x=30+q.n/q.d/q.hi*340;await p.mouse.click(bx.x+x/400*bx.width,bx.y+bx.height*.55);await p.waitForTimeout(40);
  const t=await p.locator('#place-box').innerText();if(/undefined|NaN/.test(t))bad('place-la : undefined/NaN');
  await p.click('[data-pl="next"]');}
const pt=await p.locator('#place-box').innerText();if(!/24 étoiles sur 24/.test(pt))bad('place-la : pas 24 étoiles → '+pt.slice(0,80));
console.log('Place-la sur la droite : fait');
// 9e. Les calculs voyagent dans un lien, vers une autre tablette
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(150);await p.click('#prep [data-px="home"]').catch(()=>{});await p.waitForTimeout(100);
await p.fill('#calc-ta','1/2 = ?/10\n5/2 = ? + ?/2\nComment se lit 3/4 ? | trois quarts ; trois quatre');await p.waitForTimeout(400);
await p.evaluate(()=>Object.defineProperty(navigator,'share',{value:undefined,configurable:true}));
await p.click('#prep [data-pp="share"]');await p.waitForTimeout(150);
const url=await p.inputValue('#share-msg .share-url').catch(()=>'');if(!/#calculs=/.test(url))bad('lien des calculs absent');
const ctx2=await b.newContext({viewport:{width:1024,height:768}}),q2=await ctx2.newPage();q2.on('pageerror',e=>errs.push('2e tablette : '+e.message));
await q2.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());await q2.goto(FILE);await q2.evaluate(()=>localStorage.setItem('fr-intro','1'));await q2.goto(url);await q2.waitForTimeout(400);
if(!(await q2.locator('.in-calc').count()))bad('lien ouvert : pas de proposition d\'ajout');
else{await q2.click('[data-pp="inadd"]');await q2.waitForTimeout(150);const c2=await q2.evaluate(()=>window.__fractions.set().calc);if(c2.split('\n').length!==3||!/trois quarts/.test(c2))bad('lien ouvert : calculs pas ajoutés → '+c2);}
await ctx2.close();
console.log('Lien des calculs : fait');
// 9f. Minuteur visuel
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(250);await p.click('#set-btn');await p.waitForTimeout(150);await p.click('[data-tm="10"]');await p.waitForTimeout(200);
if(!(await p.locator('#timer').isVisible())||!/10 min/.test(await p.locator('.tm-txt').innerText()))bad('minuteur : pas affiché');
await p.click('#timer-btn');if(!/pause/i.test(await p.locator('.tm-txt').innerText()))bad('minuteur : pas de pause');
await p.click('#timer-x');if(!(await p.locator('#timer').isHidden()))bad('minuteur : × ne l\'arrête pas');
console.log('Minuteur : fait');

errs.forEach(e=>bad('erreur JS : '+e));
console.log(fails?`${fails} problème(s)`:'TOUT EST OK');
await b.close();process.exit(fails?1:0);
})();
