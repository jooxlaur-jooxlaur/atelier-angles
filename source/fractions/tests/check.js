// Vérifie l'Atelier des fractions : calculs, exercices générés, parcours, préparation au contrôle, tous les boutons,
// calculs du prof, saisie libre, exemples gardés, liste par cœur, réglages, sauvegarde,
// séance du jour, erreurs à refaire, correction en image, Place-la, lien des calculs, minuteur,
// dix-millièmes (jusqu'à 10 000), loupe du carré, pas à pas avec ton exemple, bugs de la relecture.
// Lancer depuis source/fractions : node tests/check.js
const {chromium}=require('playwright');
const path=require('path');
const FILE='file://'+path.resolve(__dirname,'..','atelier-fractions.html');
let fails=0;const bad=m=>{fails++;console.log('ÉCHEC',m);};
let p;
async function playPairs(){for(let g=0;g<8;g++){const pr=await p.evaluate(()=>{const s=window.__fractions.pairs(),a=s.cards.findIndex(c=>!s.done.has(c.p));return a<0?null:[a,s.cards.findIndex((c,i)=>i!==a&&c.p===s.cards[a].p)];});if(!pr)break;
  await p.click(`#pairs [data-pc="${pr[0]}"]`);await p.click(`#pairs [data-pc="${pr[1]}"]`);const j=p.locator('#pairs-msg [data-pj="1"]');if(await j.count())await j.click();await p.waitForTimeout(60);}
  if(!/Bravo/.test(await p.locator('#pairs-msg').innerText()))bad('paires : la partie ne se termine pas');}
(async()=>{
const b=await chromium.launch();
p=await b.newPage({viewport:{width:1024,height:768}});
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
    if(!["num","frac","choice","mix","enc"].includes(it.type)){r.push(`${c.id} : type inconnu ${it.type}`);break;}
    if(it.type==="enc"&&!(Array.isArray(it.ans)&&it.ans[0]<it.v&&it.v<it.ans[1]&&Math.abs(it.ans[1]-it.ans[0]-it.step)<1e-9)){r.push(`${c.id} : encadrement faux ${txt.slice(0,200)}`);break;}
    if(it.type==="choice"){if(!(it.ans>=0&&it.ans<it.choices.length)){r.push(`${c.id} : bonne réponse absente des choix (${txt.slice(0,200)})`);break;}
      const s=it.choices.map(String);if(new Set(s).size!==s.length){r.push(`${c.id} : choix en double ${s.join(" | ")}`);break;}}
    seen[c.id]=(seen[c.id]||new Set()).add(JSON.stringify([it.q,it.fig||"",it.ans]));}});
  F.COMPS.forEach(c=>{if(!seen[c.id]||seen[c.id].size<4)r.push(`${c.id} : trop peu de variété (${seen[c.id]?seen[c.id].size:0})`);});
  return r;});
gen.forEach(bad);console.log('Exercices générés :',gen.length?'erreurs':'OK');

/* 3. Tous les boutons de chaque notion */
const FIGS=["parts","entiers","egales","tableau","carre","convert","droite","comparer","quantite","ajouter"];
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
const lessons=await p.evaluate(()=>{const B=window.__fractions.BUILTIN,o=[];Object.keys(B).forEach(id=>B[id].forEach(x=>o.push([id,x.id])));return o;});
if(lessons.length<11)bad(`parcours : ${lessons.length} seulement`);
for(const [id,pid] of lessons){
  await p.evaluate(i=>location.hash='#'+i,id);await p.waitForTimeout(100);
  if(await p.locator(`#ps-${id}`).isVisible()&&!(await p.locator(`#ps-${id} .fin`).count()))bad(`${id} : la carte « pas à pas » est visible au repos`);
  if(await p.locator(`#cta-${id} [data-psel]`).count())await p.selectOption(`#cta-${id} [data-psel]`,pid);
  await p.click(`#cta-${id} [data-ps="start"]`);
  if(await p.locator(`#cta-${id}`).isVisible())bad(`${id} : le bouton « Pas à pas » reste visible pendant le parcours`);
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
    else if(it.type==='frac'||it.type==='mix'||it.type==='enc'){await p.fill('#prep-ans',String(it.ans[0]).replace('.',','));await p.fill('#prep-ans2',String(it.ans[1]).replace('.',','));await p.click('#prep [data-px="ok"]');}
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
  // règle n° 1 (lot 1) : 3 paliers avant la correction ; un choix déjà essayé ne se retouche pas
  if(c.it.type==='choice'){for(let k=0;k<c.it.choices.length;k++){if(k===c.it.ans)continue;if(await p.evaluate(()=>window.__fractions.ps().answered))break;await p.click(`#prep [data-ch="${k}"]`);}}
  else for(let t=0;t<3;t++){if(await p.evaluate(()=>window.__fractions.ps().answered))break;await p.fill('#prep-ans',String(999-t));if(['frac','mix','enc'].includes(c.it.type))await p.fill('#prep-ans2','1');await p.click('#prep [data-px="ok"]');}
  if(!(await p.evaluate(()=>window.__fractions.ps().answered)))bad('entraînement : la correction ne vient pas après les erreurs');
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
await playPairs();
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
await p.evaluate(()=>{document.querySelector('.calc-card').open=true;});await p.waitForTimeout(80);await p.fill('#calc-ta',CALCS.join('\n'));await p.waitForTimeout(500);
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
  const it=c.it;if(it.type==='num')await p.fill('#prep-ans',String(it.ans).replace('.',','));else if(it.type==='frac'||it.type==='mix'||it.type==='enc'){await p.fill('#prep-ans',String(it.ans[0]).replace('.',','));await p.fill('#prep-ans2',String(it.ans[1]).replace('.',','));}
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
const FREE=[["tableau","13/4","13/4","60/4"],["parts","3/8","3/8","3/20"],["entiers","10/8","10/8","90/8"],["egales","1/2 = 5/10","1/2 = 5/10","1/2 = 6/10"],["carre","0,35","0,35","1/3"],["carre","1/8","0,125","1,5"],["carre","0,0625","0,0625","1/32"],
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
await playPairs();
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
await p.evaluate(()=>{location.hash='#accueil';document.querySelector('#m-accueil details.nv-adult').open=true;});await p.waitForTimeout(200);await p.click('[data-dact="import"]');await p.fill('#imp-ta',ex2);await p.click('[data-dact="doimport"]');await p.waitForTimeout(400);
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
  for(let t=0;t<(wrong?3:1);t++){ // lot 1 : 3 paliers avant la correction
    if(it.type==='num')await p.fill('#prep-ans',String(wrong?it.ans+1:it.ans).replace('.',','));
    else if(it.type==='frac'||it.type==='mix'||it.type==='enc'){await p.fill('#prep-ans',String(wrong?it.ans[0]+1:it.ans[0]).replace('.',','));await p.fill('#prep-ans2',String(it.ans[1]).replace('.',','));}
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
const pt=await p.locator('#place-box').innerText();if(!/8 nombres sur 8 tout près du bon endroit : bravo/.test(pt))bad('place-la : pas « 8 nombres sur 8 tout près » → '+pt.slice(0,80));
console.log('Place-la sur la droite : fait');
// 9e. Les calculs voyagent dans un lien, vers une autre tablette
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(150);await p.click('#prep [data-px="home"]').catch(()=>{});await p.waitForTimeout(100);
await p.evaluate(()=>{document.querySelector('.calc-card').open=true;});await p.waitForTimeout(80);await p.fill('#calc-ta','1/2 = ?/10\n5/2 = ? + ?/2\nComment se lit 3/4 ? | trois quarts ; trois quatre');await p.waitForTimeout(400);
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

/* 10. Des tablettes au tableau : du coloriage au tableau c | d | u , 1/10 | 1/100 */
{
const tb=await p.evaluate(()=>{const F=window.__fractions,r=[];
  // toutes les fractions possibles : le tableau donne la bonne écriture décimale
  for(let d=2;d<=16;d++)for(let n=1;n<=4*d;n++){const D=F.tabDigits(n,d),dec=F.fdec(n,d),st=F.tabSteps(n,d);
    if(dec){const got=D.r?`${D.q},${D.dig.join("")}`:String(D.q);if(got!==dec)r.push(`${n}/${d} : tableau ${got} au lieu de ${dec}`);}
    else if(D.exact)r.push(`${n}/${d} : dit exact alors qu'il ne l'est pas`);
    if(!dec&&!st.some(x=>x.sh==="Jamais exact"))r.push(`${n}/${d} : pas d'étape « jamais exact »`);
    if(dec&&D.r&&!st.some(x=>x.sh==="Lire"))r.push(`${n}/${d} : pas d'étape « lire le tableau »`);
    if(dec&&!["Comme le prof","Au tableau"].includes(st[st.length-1].sh))r.push(`${n}/${d} : la dernière étape n'est pas « comme le prof »`);
    if(dec&&D.r&&D.q&&!st.some(x=>x.sh==="Pleines + morceau"))r.push(`${n}/${d} : pas d'étape « tablettes pleines + morceau »`);}
  // les exemples du cahier : nombre d'étapes et contenu de « comme le prof »
  const L={"3/5":5,"4/8":5,"13/4":8,"14/7":3,"9/6":6,"7/3":5,"1/8":8,"1/16":9,"2/16":8};
  for(const [k,n] of Object.entries(L)){const [a,b]=k.split("/").map(Number);const st=F.tabSteps(a,b);if(st.length!==n)r.push(`${k} : ${st.length} étapes au lieu de ${n}`);}
  const last=(a,b)=>{const st=F.tabSteps(a,b),i=st.findIndex(x=>["Pleines + morceau","Comme le prof"].includes(x.sh));return st.slice(i<0?st.length-1:i).map(x=>x.b).join(" ");};
  if(!/325/.test(last(13,4))||!/65/.test(last(13,4)))r.push("13/4 : 325/100 ou 65/20 absent de « comme le prof »");
  if(!/Tables utiles/.test(last(3,5)))r.push("3/5 : tables utiles absentes");
  if(!/÷ 7 = <b>2/.test(last(14,7)))r.push("14/7 : 14 ÷ 7 = 2 absent");
  if(!/2,333/.test(last(7,3)))r.push("7/3 : 2,333… absent");
  if(!/625/.test(last(1,16))||!/×5 puis ×5 puis ×5 puis ×5/.test(last(1,16)))r.push("1/16 : 625/10 000 ou ×5 ×5 ×5 ×5 absent de « comme le prof »");
  if(F.tabSteps(1,16).map(x=>x.sh).join()!=="Colorier,Unités,Dixièmes,Centièmes,Millièmes,Dix-millièmes,Lire,Comme le prof,Au tableau")r.push("1/16 : étapes inattendues");
  if(!/\+/.test(last(9,6)))r.push("9/6 : 1 + 1/2 absent");
  return r;});
tb.forEach(bad);
await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(200);
await p.click('#tl-tableau [data-act="ex"][data-v="13/4"]');await p.waitForTimeout(100);
const hits=p.locator('#sv-tableau [data-hit^="p"]');
if(await hits.count()!==16)bad('13/4 : il faut 4 tablettes de 4 parts');
for(let k=0;k<13;k++)await hits.nth(k).click();
if(!/Bravo/.test(await p.locator('#ro-tableau li.cur').innerText()))bad('13/4 : 13 parts coloriées sans « Bravo »');
await hits.nth(14).click();
if(!/trop/.test(await p.locator('#ro-tableau li.cur').innerText()))bad('13/4 : 14 parts sans « trop »');
await hits.nth(14).click();
const digits=async()=>p.evaluate(()=>[...document.querySelectorAll('#sv-tableau text.lbl')].filter(t=>/24px/.test(t.getAttribute('style')||'')).map(t=>t.textContent).join(''));
const want=["","3","32","325","325","325","325","325"];
const tans=[null,"3","2","5","3,25"];
for(let i=0;i<8;i++){if(tans[i]){if(!(await p.$('#ro-tableau [data-tin]')))bad(`13/4 étape ${i+1} : pas de case à remplir`);else{if(i<4&&(await digits())!==want[i-1]+"?")bad(`13/4 étape ${i+1} : le chiffre se voit avant la réponse`);
    await p.fill('#ro-tableau [data-tin]',tans[i]);await p.click('#ro-tableau [data-act="tchk"]');await p.waitForTimeout(60);}}
  const g=await digits();if(g!==want[i])bad(`13/4 étape ${i+1} : tableau « ${g} » au lieu de « ${want[i]} »`);if(i<7)await p.click('#ro-tableau [data-act="next"]');await p.waitForTimeout(80);}
if(!/Une autre/.test(await p.locator('#ro-tableau .steps-nav').innerText()))bad('13/4 : pas de « Une autre » à la fin');
await p.click('#ro-tableau .trail [data-v="2"]');await p.waitForTimeout(80);
if(await p.evaluate(()=>window.__fractions.ALL.tableau.st.i)!==2)bad('frise : retour à l\'étape 3 impossible');
await p.click('#ro-tableau [data-act="prev"]');await p.click('#ro-tableau [data-act="prev"]');await p.waitForTimeout(80);
await p.click('#ro-tableau [data-act="auto"]').catch(()=>{});
// « Une autre » : l'exemple suivant du cahier
await p.evaluate(()=>window.__fractions.ALL.tableau.set({n:13,d:4,i:7,c:[]}));await p.click('#ro-tableau [data-act="again"]');await p.waitForTimeout(80);
const nx=await p.evaluate(()=>{const s=window.__fractions.ALL.tableau.st;return s.n+'/'+s.d+'/'+s.i;});if(nx!=='14/7/0')bad('« Une autre » après 13/4 : '+nx+' au lieu de 14/7');
// mode devinette : le nouveau chiffre est caché
await p.evaluate(()=>{const g=document.querySelector('#guess');g.checked=true;g.dispatchEvent(new Event('change'));window.__fractions.ALL.tableau.set({n:3,d:5,i:2,c:[]});});
const hq=await p.evaluate(()=>({q:[...document.querySelectorAll('#sv-tableau text')].some(t=>t.textContent==='?'),c:!!document.querySelector('#ro-tableau .consigne')}));
if(!hq.q||!hq.c)bad('3/5 en devinette : le chiffre des dixièmes n\'est pas caché');
await p.click('#ro-tableau [data-rev]');
if(await p.evaluate(()=>[...document.querySelectorAll('#sv-tableau text')].some(t=>t.textContent==='?')))bad('3/5 : « Voir la réponse » ne montre pas le chiffre');
await p.evaluate(()=>{const g=document.querySelector('#guess');g.checked=false;g.dispatchEvent(new Event('change'));});
// le piège 13/4 = 3,1 a son message
const tr=await p.evaluate(()=>{const it=window.__fractions.MK.f2d(13,4);const t=(it.traps||[]).find(([v])=>Math.abs(v-3.1)<1e-9);return t?t[1]:'';});
if(!/tablettes au tableau/.test(tr))bad('13/4 = 3,1 : pas de message « Des tablettes au tableau »');
const t=await p.locator('#m-tableau').innerText();if(/undefined|NaN|\[object/.test(t))bad('tablettes au tableau : undefined/NaN');
console.log('Des tablettes au tableau :',tb.length?'erreurs':'OK');
// feuille à imprimer : liste paramétrable, impression, enregistrement, réglages gardés
await p.evaluate(()=>{window.print=()=>{window.__printed=(window.__printed||0)+1;};scrollTo(0,0);});
await p.click('#tprint summary');await p.waitForTimeout(80);
for(const ko of ['3/0','0,5','3/5, 50/4','1/2, 1/3, 1/4, 1/5, 1/6, 1/7, 1/8, 1/9, 1/10, 1/11, 1/12']){await p.fill('#tp-list',ko);await p.click('#tp-print');
  if(!(await p.locator('#tp-msg.bad').count()))bad(`feuille : « ${ko} » accepté`);}
await p.fill('#tp-list','3/5, 13/4, 7/3, 1/8, 14/7');await p.click('#tp-print');await p.waitForTimeout(80);
const pr=await p.evaluate(()=>({n:document.querySelectorAll('#tab-print .ex').length,c:document.querySelectorAll('#tab-print .corr .ex').length,cls:document.body.classList.contains('print-tab'),pr:window.__printed||0,t:document.querySelector('#tab-print').innerText,mil:[...document.querySelectorAll('#tab-print .corr .tt')][3].innerText.replace(/\s+/g,''),rap:document.querySelector('#tab-print .rap').innerText}));
if(!/Encore un bout/.test(pr.rap)||!/jamais juste/i.test(pr.rap))bad('feuille : la méthode ne parle ni des millièmes (1/8) ni de « jamais juste » (7/3)');
if(pr.n!==10||pr.c!==5)bad(`feuille : ${pr.n} blocs (${pr.c} au corrigé) au lieu de 10 (5)`);
if(!pr.cls||!pr.pr)bad('feuille : l\'impression ne part pas');
if(/undefined|NaN|\[object/.test(pr.t))bad('feuille : undefined/NaN');
if(!/325/.test(pr.t)||!/2,333/.test(pr.t)||!/0,125/.test(pr.t))bad('feuille : corrigé incomplet (325/100, 2,333…, 0,125)');
if(!/125/.test(pr.mil))bad('feuille : 1/8 sans colonne des millièmes → '+pr.mil);
if(await p.locator('#tab-print').isVisible())bad('feuille : visible à l\'écran');
await p.evaluate(()=>dispatchEvent(new Event('afterprint')));
if(await p.evaluate(()=>document.body.classList.contains('print-tab')))bad('feuille : la page reste en mode impression');
await p.uncheck('#tprint [data-tp="tabCorr"]');await p.uncheck('#tprint [data-tp="tabAid"]');await p.click('#tp-print');await p.waitForTimeout(60);
const pr2=await p.evaluate(()=>({n:document.querySelectorAll('#tab-print .ex').length,r:document.querySelectorAll('#tab-print svg text').length}));
if(pr2.n!==5)bad(`feuille sans corrigé : ${pr2.n} blocs au lieu de 5`);if(pr2.r!==0)bad('feuille sans aide : la règle est encore là');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#tp-save')]);
const fp=await dl.path();const ft=require('fs').readFileSync(fp,'utf8');
if(!/Des tablettes au tableau/.test(ft)||!/window\.print/.test(ft)||/Corrigé/.test(ft))bad('feuille enregistrée : contenu inattendu');
await p.reload();await p.waitForTimeout(400);await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(150);
const kept=await p.evaluate(()=>({v:document.querySelector('#tp-list').value,c:document.querySelector('#tprint [data-tp="tabCorr"]').checked,e:JSON.parse(localStorage.getItem('fractions-reglages-v1')||'{}')}));
if(kept.e.tabSheet!=='3/5, 13/4, 7/3, 1/8, 14/7')bad('feuille : liste absente des réglages sauvegardés');
if(kept.v!=='3/5, 13/4, 7/3, 1/8, 14/7'||kept.c)bad('feuille : réglages pas gardés après rechargement');
// une vieille sauvegarde (sans les réglages de la feuille) ne remet pas la feuille à zéro
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(100);
await p.evaluate(()=>{location.hash='#accueil';document.querySelector('#m-accueil details.nv-adult').open=true;});await p.waitForTimeout(200);await p.click('[data-dact="import"]');await p.fill('#imp-ta',JSON.stringify({app:'atelier-fractions',version:2,reglages:{exam:12}}));await p.click('[data-dact="doimport"]');await p.waitForTimeout(300);
const old=await p.evaluate(()=>window.__fractions.set());
if(old.tabSheet!=='3/5, 13/4, 7/3, 1/8, 14/7'||old.tabCorr)bad('import d\'une vieille sauvegarde : la feuille est remise à zéro');
await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(150);
if(await p.inputValue('#tp-list')!=='3/5, 13/4, 7/3, 1/8, 14/7')bad('import : la liste de la feuille a changé à l\'écran');
await p.evaluate(()=>{document.querySelector('#tprint [data-tp="tabCorr"]').click();document.querySelector('#tprint [data-tp="tabAid"]').click();document.querySelector('#tp-def').click();});
console.log('Feuille à imprimer : fait');

/* 12. Pages plus claires : une seule entrée « pas à pas », adulte fermé, voix qu'on arrête, sauvegarde au sommaire */
await p.evaluate(()=>location.hash='#carre');await p.waitForTimeout(200);
if(await p.locator('#m-carre .ask').evaluate(d=>d.open))bad('« Pour l\'adulte » ouvert par défaut');
if(await p.locator('#data-card').isVisible())bad('carte de sauvegarde visible sur une notion');
if(!(await p.locator('#cta-carre [data-ps="start"]').isVisible()))bad('pas de bouton « Pas à pas » en haut de la notion');
await p.evaluate(()=>{window.__on=false;window.__cancel=0;const S=window.speechSynthesis;S.speak=()=>{window.__on=true;};S.cancel=()=>{window.__on=false;window.__cancel++;};
  Object.defineProperty(S,'speaking',{configurable:true,get:()=>window.__on});Object.defineProperty(S,'pending',{configurable:true,get:()=>false});});
const say=p.locator('#ro-carre [data-say]');
if(await say.count()){await say.click();await p.waitForTimeout(100);
  if((await say.innerText()).trim()!=='■ Stop')bad('Écouter : le bouton ne devient pas « ■ Stop »');
  await say.click();await p.waitForTimeout(100);
  if((await say.innerText()).trim()!=='Écouter'||await p.evaluate(()=>window.__on))bad('« ■ Stop » n\'arrête pas la voix');}
else bad('carré : pas de bouton Écouter');
await p.evaluate(()=>location.hash='#accueil');await p.waitForTimeout(150);
await p.evaluate(()=>{document.querySelector('#m-accueil details.nv-adult').open=true;});
if(!(await p.locator('#data-card').isVisible()))bad('carte de sauvegarde absente de « Pour l\'adulte » (accueil)');
await p.evaluate(()=>{document.querySelector('#m-accueil details.nv-adult').open=false;});
console.log('Pages plus claires : fait');

/* 13. Carré de 100 : le nombre s'écrit à côté, le découpage reste, on peut cacher */
await p.evaluate(()=>location.hash='#carre');await p.waitForTimeout(200);
await p.click('#tl-carre [data-act="fr"][data-v="1/4"]');await p.waitForTimeout(900);
await p.evaluate(()=>{const m=window.__fractions.ALL.carre;m.def.tap(m,null,{x:16+22.8*9+11,y:16+22.8*4+11},'down');m.def.dragEnd(m);});
let cs=await p.evaluate(()=>({st:window.__fractions.ALL.carre.st,sv:document.querySelector('#sv-carre').textContent,cut:document.querySelectorAll('#sv-carre .strip').length,ro:document.querySelector('#ro-carre').innerText}));
if(cs.st.c!==50||cs.st.arr!=='blocks')bad('carré : toucher le 2e quart ne colorie pas 2 quarts → '+JSON.stringify(cs.st));
if(!cs.cut)bad('carré : le découpage en quarts a disparu');
if(!/0,5/.test(cs.sv)||!/5 colonnes/.test(cs.sv))bad('carré : la légende ne suit pas (0,5 · 5 colonnes)');
await p.click('#tl-carre [data-act="arr"]');await p.waitForTimeout(300);await p.waitForFunction(()=>window.__fractions.ALL.carre.at==null,null,{timeout:5000});await p.waitForTimeout(100);
cs=await p.evaluate(()=>({st:window.__fractions.ALL.carre.st,cut:document.querySelectorAll('#sv-carre .strip').length}));
if(cs.st.arr!=='cols'||!cs.cut)bad('carré : après le rangement, le découpage a disparu');
await p.click('#tl-carre [data-act="__hide"]');await p.waitForTimeout(150);
cs=await p.evaluate(()=>({sv:document.querySelector('#sv-carre').textContent,ro:document.querySelector('#ro-carre').innerText}));
if(/0,5/.test(cs.sv)||!/\?/.test(cs.sv)||!/Voir la réponse/.test(cs.ro))bad('carré : « Cacher les résultats » ne cache pas');
await p.click('#ro-carre [data-rev]');await p.waitForTimeout(150);
if(!/0,5/.test(await p.locator('#sv-carre').textContent()))bad('carré : « Voir la réponse » ne montre pas 0,5');
await p.click('#tl-carre [data-act="__hide"]');await p.waitForTimeout(100);
console.log('Carré de 100 : fait');

/* 14. Fraction ⇄ décimal : changer de sens garde le nombre, l'étape 2 explique */
await p.evaluate(()=>location.hash='#convert');await p.waitForTimeout(200);
await p.evaluate(()=>window.__fractions.ALL.convert.set({dir:'f2d',n:3,d:4,i:0}));await p.waitForTimeout(100);
await p.click('#tl-convert [data-act="dir"][data-v="d2f"]');await p.waitForTimeout(150);
let cv=await p.evaluate(()=>window.__fractions.ALL.convert.st);
if(cv.x!=='0,75')bad('3/4 puis « Décimal → fraction » : '+cv.x+' au lieu de 0,75');
await p.evaluate(()=>window.__fractions.ALL.convert.set({x:'0,125',i:0}));await p.waitForTimeout(100);
await p.click('#tl-convert [data-act="dir"][data-v="f2d"]');await p.waitForTimeout(150);
cv=await p.evaluate(()=>window.__fractions.ALL.convert.st);
if(cv.n+'/'+cv.d!=='1/8')bad('0,125 puis « Fraction → décimal » : '+cv.n+'/'+cv.d+' au lieu de 1/8');
for(const [n,d,re] of [[1,2,/2 × 5 = 10/],[3,4,/on saute 10.*4 × 25 = 100/],[1,3,/on saute 10 .*on saute 100 .*on saute 1000 /]]){
  await p.evaluate(([n,d])=>window.__fractions.ALL.convert.set({dir:'f2d',n,d,i:1}),[n,d]);await p.waitForTimeout(100);
  const t=await p.locator('#ro-convert').innerText();
  if(!/Pourquoi/.test(t)||!re.test(t.replace(/\s+/g,' ')))bad(`conversion ${n}/${d}, étape 2 : explication manquante → ${t.slice(0,160)}`);
  if(/✗|undefined|NaN/.test(t))bad(`conversion ${n}/${d} : ✗ / undefined / NaN`);}
console.log('Fraction ⇄ décimal : fait');

/* 15. Par cœur : une erreur au flash s'explique, se refait, reste gardée ; paires jugées ; mémo → notions et entraînement */
await p.evaluate(()=>location.hash='#flash');await p.waitForTimeout(150);
const flAns=async ok=>{const i=await p.evaluate(o=>window.__fractions.flash().q.ch.findIndex(c=>c.ok===o),ok);await p.click(`#flash-box [data-fc="${i}"]`);await p.waitForTimeout(ok?950:120);};
await p.evaluate(()=>{window.__fractions.prof().fl=[];});
await p.click('#flash-box [data-fl="go"]');await p.waitForTimeout(80);
const q0=await p.evaluate(()=>{const q=window.__fractions.flash().q;return q.n+'/'+q.d;});
await flAns(false);
let fw=await p.evaluate(()=>{const w=document.querySelector('#flash-box .fl-why');return w?{t:w.innerText,sv:!!w.querySelector('svg'),nx:!!w.querySelector('[data-fl="next"]')}:null;});
if(!fw)bad('flash : pas d\'explication après une erreur');
else{if(!fw.nx)bad('flash : pas de « Suivant » dans l\'explication');if(!/Ta réponse|Piège/.test(fw.t))bad('flash : l\'explication ne dit pas ce que vaut le choix → '+fw.t.slice(0,120));if(/undefined|NaN/.test(fw.t))bad('flash : undefined/NaN dans l\'explication');}
if(!(await p.evaluate(()=>window.__fractions.prof().fl)).includes(q0))bad('flash : l\'erreur n\'est pas gardée pour l\'élève ('+q0+')');
await p.click('#flash-box [data-fl="next"]');await p.waitForTimeout(60);
for(let g=0;g<9;g++){if(!(await p.locator('#flash-box [data-fc]').count()))break;await flAns(true);}
if(!(await p.locator('#flash-box [data-fl="redo"]').count()))bad('flash : pas de « Refaire mes erreurs » en fin de série');
else{await p.click('#flash-box [data-fl="redo"]');await p.waitForTimeout(80);
  if(await p.evaluate(()=>{const q=window.__fractions.flash().q;return q.n+'/'+q.d;})!==q0)bad('flash : « Refaire mes erreurs » ne repose pas la question ratée');
  await flAns(true);
  if(!/corrigées/.test(await p.locator('#flash-box').innerText()))bad('flash : pas de « erreurs corrigées » à la fin');
  if((await p.evaluate(()=>window.__fractions.prof().fl)).length)bad('flash : l\'erreur corrigée reste dans la liste de l\'élève');}
await p.click('#flash-box [data-fl="go"]');await p.waitForTimeout(80);const q1=await p.evaluate(()=>{const q=window.__fractions.flash().q;return q.n+'/'+q.d;});await flAns(false);
await p.click('#flash-box [data-fl="stop"]');await p.reload();await p.waitForTimeout(400);await p.evaluate(()=>location.hash='#flash');await p.waitForTimeout(150);
if(!/erreurs d'avant/.test(await p.locator('#flash-box').innerText()))bad('flash : l\'élève n\'est pas prévenu de ses erreurs d\'avant');
await p.click('#flash-box [data-fl="go"]');await p.waitForTimeout(80);
let fq=await p.evaluate(()=>{const q=window.__fractions.flash().q;return {k:q.n+'/'+q.d,old:q.old};});
if(fq.k!==q1||!fq.old)bad(`flash : l'erreur d'avant (${q1}) ne revient pas en premier → ${fq.k}`);
if(!(await p.locator('#flash-box .old-tag').count()))bad('flash : pas d\'étiquette « erreur d\'avant »');
await p.click('#flash-box [data-fl="stop"]');
// paires : cartes cachées → dire Oui / Non avant de vérifier
await p.click('#pairs-new');await p.waitForTimeout(80);
let ps=await p.evaluate(()=>window.__fractions.pairs().cards.map(c=>c.p));let pj=ps.findIndex((x,k)=>k>0&&x!==ps[0]);
await p.click('#pairs [data-pc="0"]');await p.click(`#pairs [data-pc="${pj}"]`);await p.waitForTimeout(60);
if(!(await p.locator('#pairs-msg [data-pj]').count()))bad('paires : pas de question « Elles valent la même chose ? »');
await p.click('#pairs [data-pc="2"]').catch(()=>{});
if((await p.evaluate(()=>window.__fractions.pairs().up.length))!==2)bad('paires : on peut retourner une 3e carte sans répondre');
await p.click('#pairs-msg [data-pj="1"]');await p.waitForTimeout(60);
let pm=await p.locator('#pairs-msg').innerText();
if(!/^Non/.test(pm.trim())||!/pas|deux/.test(pm)||!/1 erreur/.test(pm))bad('paires : « Oui » à tort n\'est pas expliqué → '+pm.replace(/\s+/g,' '));
await p.click('[data-pv="vis"]');await p.waitForTimeout(80);
if(await p.locator('#pairs .pcard:not(.up)').count())bad('paires visibles : des cartes restent cachées');
await playPairs();await p.click('[data-pv="hid"]');
// mémo : les titres mènent aux notions, « S'entraîner » lance une série
await p.evaluate(()=>location.hash='#memo');await p.waitForTimeout(150);
if(!/1,25/.test(await p.locator('#memo .ktgrid').innerText()))bad('mémo : 10/8 = 1,25 absent du par cœur');
if(await p.locator('#memo .mgo').count()<14)bad('mémo : des titres ne mènent à rien');
await p.click('#memo [data-to="egales"]');await p.waitForTimeout(150);if(await p.evaluate(()=>location.hash)!=='#egales')bad('mémo : « Fractions égales » n\'ouvre pas la notion');
await p.evaluate(()=>location.hash='#memo');await p.waitForTimeout(150);
await p.click('#memo [data-train="simplifier"]');await p.waitForTimeout(250);
let trn=await p.evaluate(()=>({h:location.hash,c:[...new Set(window.__fractions.ps().items.map(x=>x.cid))].join()}));
if(trn.h!=='#prep'||trn.c!=='simplifier')bad('mémo : « S\'entraîner » (simplifier) → '+JSON.stringify(trn));
await p.evaluate(()=>location.hash='#convert');await p.waitForTimeout(150);
p.once('dialog',d=>d.accept());await p.click('#cta-convert [data-train]');await p.waitForTimeout(250);
trn=await p.evaluate(()=>[...new Set(window.__fractions.ps().items.map(x=>x.cid))].sort().join());
if(trn!=='d2f,f2d')bad('notion convert : « S\'entraîner » ne mélange pas les deux sens → '+trn);
await p.emulateMedia({media:'print'});await p.evaluate(()=>location.hash='#memo');await p.waitForTimeout(150);
if(await p.locator('#memo .mtrain').first().isVisible())bad('mémo imprimé : « S\'entraîner » apparaît');
await p.emulateMedia({media:'screen'});
console.log('Par cœur et mémo : fait');

/* 16. Notions : égales > 1, ce qui a changé, distribution tour par tour, addition recoupée */
await p.evaluate(()=>location.hash='#egales');await p.waitForTimeout(150);
await p.fill('#fx-egales input','3/2 = 12/8');await p.press('#fx-egales input','Enter');await p.waitForTimeout(300);
let eg=await p.evaluate(()=>({s:window.__fractions.ALL.egales.st,u:document.querySelectorAll('#sv-egales rect.unit').length}));
if(eg.s.a!==3||eg.s.b!==2||eg.s.k!==4)bad('égales : « 3/2 = 12/8 » refusé → '+JSON.stringify(eg));
if(eg.u!==4)bad(`égales : 3/2 devrait se dessiner sur 2 tablettes par ligne (${eg.u} au lieu de 4)`);
await p.fill('#fx-egales input','5/16 = 10/32');await p.press('#fx-egales input','Enter');await p.waitForTimeout(200);
if(await p.evaluate(()=>window.__fractions.ALL.egales.st.b)!==16)bad('égales : bas 16 refusé');
await p.evaluate(()=>location.hash='#parts');await p.waitForTimeout(150);
await p.evaluate(()=>window.__fractions.ALL.parts.set({d:4,t:[0,1,2,3],bad:false}));
for(let i=0;i<4;i++){await p.click('#tl-parts [data-act="d"][data-v="1"]');await p.waitForTimeout(40);}
let ch=await p.evaluate(()=>(document.querySelector('#ro-parts .chg')||{}).innerText||'');
if(!/Avant : 4\/4/.test(ch)||!/Maintenant : 4\/8/.test(ch)||!/2 fois plus petite/.test(ch))bad('couper et prendre : « Qu\'est-ce qui a changé ? » absent ou faux → '+ch.replace(/\s+/g,' ').slice(0,160));
await p.click('#tl-parts [data-act="n"][data-v="-1"]');await p.waitForTimeout(60);
if(await p.locator('#ro-parts .chg').count())bad('couper et prendre : la comparaison reste après un autre changement');
await p.evaluate(()=>location.hash='#quantite');await p.waitForTimeout(150);
await p.evaluate(()=>window.__fractions.ALL.quantite.set({q:20,a:0,b:4,grouped:true}));await p.waitForTimeout(60);
let qt=await p.locator('#ro-quantite').innerText();
if(/de 20 = 0|on prend 0/.test(qt.replace(/\s+/g,' '))||!/20 ÷ 4/.test(qt))bad('quantité : l\'étape « partager » affiche 0/4 de 20 = 0 → '+qt.replace(/\s+/g,' ').slice(0,120));
await p.evaluate(()=>window.__fractions.ALL.quantite.set({a:3,grouped:false}));await p.waitForTimeout(60);
await p.click('#un-quantite [data-act="grp"][data-v="1"]');await p.waitForTimeout(900);
if(!/Tour \d/.test(await p.locator('#sv-quantite').textContent()))bad('quantité : pas de distribution tour par tour');
await p.waitForTimeout(3500);
if(!/5 par part/.test(await p.locator('#sv-quantite').textContent()))bad('quantité : la distribution ne se termine pas');
await p.evaluate(()=>location.hash='#ajouter');await p.waitForTimeout(150);
await p.click('#tl-ajouter [data-act="ex"][data-v="1/2|3/8"]');await p.waitForTimeout(200);
if(!/recoupée en huitièmes : 1\/2 = 4\/8/.test(await p.locator('#sv-ajouter').textContent()))bad('additionner : le recoupage n\'est pas écrit sous la tablette');
console.log('Notions (lot E) : fait');

/* 17. Jusqu'à 10 000 : dix-millièmes, loupe du carré, droite au millième */
const big=await p.evaluate(()=>{const F=window.__fractions,r=[];
  [[1,16,"0,0625"],[3,16,"0,1875"],[1,125,"0,008"],[1,2500,"0,0004"],[1,32,""],[7,8,"0,875"]].forEach(([n,d,e])=>{const g=F.fdec(n,d)||"";if(g!==e)r.push(`fdec(${n},${d})=${g} attendu ${e}`);});
  const s16=JSON.stringify(F.f2dSteps(1,16));if(!/625/.test(s16)||!/10.?000/.test(s16))r.push("1/16 : 625/10000 absent des étapes");
  const s32=JSON.stringify(F.f2dSteps(1,32));if(!/100.?000/.test(s32)||!/plus loin/.test(s32))r.push("1/32 : le cas « trop loin » n'est pas expliqué");
  const d16=JSON.stringify(F.d2fSteps("0,0625").map(x=>x.v));if(!d16.includes('"a":625,"b":10000')||!d16.includes('"a":1,"b":16'))r.push("0,0625 → 625/10000 → 1/16 absent");
  [[1,16],[3,16],[1,32],[2,64],[1,6],[5,80],[1,2500]].forEach(([n,d])=>{if(/undefined|NaN/.test(JSON.stringify(F.f2dSteps(n,d))))r.push(`f2dSteps(${n},${d}) : undefined/NaN`);});
  ["0,0625","0,1875","12,5","1234,5678"].forEach(x=>{if(/undefined|NaN/.test(JSON.stringify(F.d2fSteps(x))))r.push(`d2fSteps(${x}) : undefined/NaN`);});
  const pc=F.parseCalc("1/16 = ?/10000");if(!pc||pc.err)r.push("calcul du prof 1/16 = ?/10000 refusé");
  return r;});
big.forEach(bad);
await p.evaluate(()=>location.hash='#carre');await p.waitForTimeout(200);
await p.evaluate(()=>window.__fractions.ALL.carre.set({c:12,b:8,z:50}));await p.waitForTimeout(120);
let lp=await p.evaluate(()=>({vb:document.querySelector('#sv-carre').getAttribute('viewBox'),t:document.querySelector('#sv-carre').textContent,ro:document.querySelector('#ro-carre').innerText,m:!!document.querySelector('#tl-carre [data-act="m01"]')}));
if(lp.vb!=='0 0 400 448')bad('carré loupe : le dessin ne s\'agrandit pas → '+lp.vb);
if(!/0,125/.test(lp.t)||!/millième/.test(lp.ro))bad('carré loupe : 1/8 = 0,125 et les millièmes absents');
if(!lp.m)bad('carré loupe : pas de réglage des dix-millièmes');
await p.click('#tl-carre [data-act="m01"][data-v="1"]');await p.waitForTimeout(100);
if(!/0,1251/.test(await p.locator('#sv-carre').textContent()))bad('carré loupe : +1 dix-millième ne donne pas 0,1251');
await p.click('#tl-carre [data-act="clear"]');await p.waitForTimeout(100);
await p.evaluate(()=>window.__fractions.ALL.carre.set({lp:false}));await p.waitForTimeout(100);
if(await p.locator('#sv-carre').getAttribute('viewBox')!=='0 0 400 260')bad('carré : sans loupe, le dessin ne reprend pas sa taille');
await p.evaluate(()=>location.hash='#droite');await p.waitForTimeout(150);
await p.evaluate(()=>window.__fractions.ALL.droite.set({n:1,d:16,lo:.062,hi:.063,jumps:false}));await p.waitForTimeout(150);
let dr=await p.evaluate(()=>({tk:document.querySelectorAll('#sv-droite .tk10000').length,t:document.querySelector('#m-droite').innerText}));
if(dr.tk<5)bad('droite : au zoom maximum, pas de traits des dix-millièmes');
if(/undefined|NaN/.test(dr.t))bad('droite zoomée : undefined/NaN');
console.log('Jusqu\'à 10 000 : fait');

/* 18. « Pas à pas avec ton exemple » : fabriqué à partir du dessin, dans chaque notion à dessin */
const gp=await p.evaluate(()=>{const F=window.__fractions,A=F.ALL,r=[];
  const C={parts:[{d:8,t:[0,1,2]},{d:5,t:[0,1,2,3,4],shape:"pizza"}],entiers:[{d:4,n:11},{d:3,n:6},{d:5,n:3}],egales:[{sc:"x",a:2,b:3,k:4},{sc:"div",N:12,D:16,g:4},{sc:"piege",a:1,b:4,k:25}],
    carre:[{c:75,b:4,z:0},{c:7,b:0,z:0},{c:12,b:8,z:50},{c:6,b:16,z:25}],droite:[{n:7,d:4},{n:1,d:3},{n:6,d:2},{n:1,d:16}],comparer:[{a:2,b:3,c:3,e:4},{a:1,b:4,c:1,e:8},{a:1,b:2,c:4,e:8},{a:2,b:5,c:3,e:7}],
    quantite:[{q:24,a:5,b:6}],ajouter:[{a:1,b:3,c:1,e:6},{a:3,b:5,c:4,e:5}]};
  for(const [id,L] of Object.entries(C))for(const st of L){const m=A[id];m.set(st);const g=F.GENPS[id](JSON.parse(JSON.stringify(m.st)));
    if(!g||typeof g==="string"){r.push(`${id} ${JSON.stringify(st)} : pas de pas à pas → ${g}`);continue;}
    const t=JSON.stringify(g);if(/undefined|NaN|null\b(?!,)/.test(t.replace(/"ans":null/g,'')))r.push(`${id} ${JSON.stringify(st)} : undefined/NaN/null`);
    if(g.steps.length<3)r.push(`${id} ${JSON.stringify(st)} : seulement ${g.steps.length} étapes`);
    if(!g.steps.some(x=>x.answer))r.push(`${id} ${JSON.stringify(st)} : aucune question à chercher`);}
  const ad=JSON.stringify(F.GENPS.ajouter({a:1,b:3,c:1,e:6,trap:false}));if(!/simplifier/.test(ad)||!/\[1\/2\]/.test(ad))r.push("ajouter 1/3 + 1/6 : la simplification 3/6 = 1/2 manque");
  if(typeof F.GENPS.parts({d:4,t:[],shape:"bar"})!=="string")r.push("couper et prendre sans part coloriée : pas de message");
  if(typeof F.GENPS.carre({c:0,z:0,b:0})!=="string")r.push("carré vide : pas de message");
  return r;});
gp.forEach(bad);
await p.evaluate(()=>location.hash='#parts');await p.waitForTimeout(150);
await p.evaluate(()=>window.__fractions.ALL.parts.set({d:4,t:[],bad:false}));await p.waitForTimeout(60);
await p.selectOption('#cta-parts [data-psel]','me');await p.click('#cta-parts [data-ps="start"]');await p.waitForTimeout(100);
if(!/Coupe d'abord/.test(await p.locator('#cta-parts').innerText()))bad('pas à pas avec ton exemple : pas de message quand rien n\'est colorié');
await p.evaluate(()=>window.__fractions.ALL.parts.set({d:5,t:[0,1]}));await p.waitForTimeout(60);
const st0=await p.evaluate(()=>JSON.stringify(window.__fractions.ALL.parts.getState()));
await p.selectOption('#cta-parts [data-psel]','me');await p.click('#cta-parts [data-ps="start"]');await p.waitForTimeout(150);
if(await p.locator('#cta-parts .cta-msg').count())bad('pas à pas avec ton exemple : le vieux message reste');
let me=await p.evaluate(()=>({n:document.querySelectorAll('#ps-parts .dots button').length,t:document.querySelector('#ps-parts').innerText}));
if(me.n!==5||!/2\/5|25/.test(me.t.replace(/\s+/g,'')))bad('pas à pas avec 2/5 : '+me.n+' étapes → '+me.t.slice(0,80));
await p.click('#ps-parts [data-ps="next"]');await p.waitForTimeout(80);await p.click('#ps-parts [data-ps="stop"]');await p.waitForTimeout(100);
if(await p.evaluate(()=>JSON.stringify(window.__fractions.ALL.parts.getState()))!==st0)bad('pas à pas avec ton exemple : « Quitter » ne remet pas le dessin de l\'élève');
await p.click('#cta-parts [data-ps="start"]');await p.waitForTimeout(150);await p.click('#ps-parts [data-ps="copy"]');await p.waitForTimeout(150);
if(await p.inputValue('#ps-parts [data-f="name"]')!=='Pas à pas 2/5')bad('« Copier pour le modifier » : mauvais nom');
await p.click('#ps-parts [data-ps="done"]');await p.waitForTimeout(60);await p.click('#ps-parts [data-ps="stop"]');await p.waitForTimeout(100);
if(!(await p.$$eval('#cta-parts [data-psel] option',o=>o.map(x=>x.textContent).join('|'))).includes('Pas à pas 2/5 · 5 étapes'))bad('« Copier pour le modifier » : le pas à pas copié n\'est pas dans la liste');
for(const id of ['entiers','egales','carre','droite','comparer','quantite','ajouter'])
  if(!(await p.locator(`#cta-${id} [data-psel] option[value="me"]`).count()))bad(id+' : pas de choix « Avec ton exemple »');
for(const id of ['convert','tableau'])if(await p.locator(`#cta-${id} [data-psel] option[value="me"]`).count())bad(id+' : « Avec ton exemple » en double');
console.log('Pas à pas avec ton exemple : fait');

/* 19. Relecture : les bugs corrigés (5 chiffres, nombres trop longs, quantité, 1 = ?/?, 2 + 1/2, carré, bas = 1) */
const rl=await p.evaluate(()=>{const F=window.__fractions,A=F.ALL,r=[],P=(id,x)=>A[id].def.parse(x,A[id].st);
  // bug 3 : 1/10000 accepté (getF lit 5 chiffres)
  const c1=P('convert','1/10000');if(typeof c1==='string'||!c1.patch||c1.patch.d!==10000)r.push('convert : 1/10000 refusé → '+JSON.stringify(c1));
  const k1=P('carre','1/10000');if(typeof k1==='string'||!k1.act)r.push('carré : 1/10000 refusé → '+JSON.stringify(k1));
  // bug 4 : nombres trop longs → message clair (decLong)
  for(const id of ['convert','carre','droite']){
    if(!/dix-millièmes/.test(String(P(id,'0,12345'))))r.push(id+' : 0,12345 sans message « dix-millièmes » → '+P(id,'0,12345'));
    if(!/trop grand/.test(String(P(id,'12345'))))r.push(id+' : 12345 sans message « trop grand » → '+P(id,'12345'));}
  // bug 5 : quantité, « 1/100 » n'est plus lu comme « 1/10 de 0 »
  const q0=P('quantite','1/100');if(!/Écris par exemple/.test(String(q0)))r.push('quantité : 1/100 lu comme « 1/10 de 0 » → '+JSON.stringify(q0));
  for(const x of ['3/4 de 20','3/4 × 20','3/4 20']){const q=P('quantite',x);if(typeof q==='string')r.push(`quantité : « ${x} » refusé → ${q}`);}
  // bug 6 : calculs du prof, « 1 = ?/? »
  const pc=F.parseCalc('1 = ?/?'),pt=typeof pc==='string'?pc:(pc&&pc.err)||'';if(!/plein de réponses/.test(pt)||!/1 = \?\/4/.test(pt))r.push('calcul du prof 1 = ?/? : message flou → '+JSON.stringify(pc));
  // bug 7 : fractions égales, « 2 + 1/2 » refusé
  if(typeof P('egales','2 + 1/2')!=='string')r.push('fractions égales : « 2 + 1/2 » pris pour 1/2');
  if(typeof P('egales','1/2 = 5/10')==='string')r.push('fractions égales : « 1/2 = 5/10 » refusé');
  // bug 8 : carré, un bas plus grand que 100 n'est pas gardé comme découpage
  F.applyFree('carre','1/125');if(A.carre.st.b!==0)r.push('carré : 1/125 garde b = '+A.carre.st.b);
  F.applyFree('carre','1/4');if(A.carre.st.b!==4)r.push('carré : 1/4 ne garde pas le découpage en 4');
  // bug 9 : bas = 1, « l'unité n'est pas coupée » (et plus de « 1 parts »)
  const s31=JSON.stringify(F.f2dSteps(3,1));if(!/pas coupée/.test(s31)||/ 1 parts/.test(s31))r.push('fraction ⇄ décimal 3/1 : '+s31.slice(0,200));
  // bug 2 : pluriels (1 dix-millième, 1 part…)
  const s1=JSON.stringify(F.d2fSteps('0,0001'));if(/1 dix-millièmes/.test(s1))r.push('0,0001 : « 1 dix-millièmes »');
  return r;});
rl.forEach(bad);
console.log('Relecture : fait');

/* 20. Cahier de 6e : nouveaux formats des calculs du prof, questions générées, comparer à 1, grille, droite sans unité, petits problèmes */
const ch6=await p.evaluate(()=>{const F=window.__fractions,A=F.ALL,r=[],t=h=>{const d=document.createElement('div');d.innerHTML=String(h);return d.textContent.replace(/\s+/g,' ').trim();};
  const ok=(line,f)=>{const c=F.parseCalc(line);if(!c||c.err){r.push(`calcul « ${line} » refusé → ${c&&c.err}`);return;}const it=c.it,a=it.type==='choice'?t(it.choices[it.ans]):it.ans;if(!f(a,it,c))r.push(`calcul « ${line} » → ${JSON.stringify(a)} [${c.cid}/${it.type}]`);};
  ok('18/3 ? 1',a=>a==='>');ok('8,74 ? 847/100',a=>a==='>');ok('3/4 ? 5/8',a=>a==='>');ok('1/3 ? 0,3',a=>a==='>');ok('3,2 ? 3,15',a=>a==='>');
  ok('? < 59/4 < ?',(a,it)=>it.type==='enc'&&a[0]===14&&a[1]===15);ok('? < 45,873 < ? au centieme',a=>Math.abs(a[0]-45.87)<1e-9&&Math.abs(a[1]-45.88)<1e-9);
  ok('3/7 - 1/7 = ?',a=>a[0]*7===a[1]*2);ok('3 + 5/10 + 2/100 = ?/100',a=>a===352);ok('1 - 1/3 - 1/6 = ?',a=>a[0]*2===a[1]);ok('(16/28 - 7/28) - 5/28 = ?',a=>a[0]*7===a[1]);
  ok('5 × ?/5 = 3',a=>a===3);ok('5 × ? = 3',a=>a[0]*5===a[1]*3);ok('6 × 5/6 = ?',a=>a===5);ok('? × 9/85 = 9',a=>a===85);
  ok('75 % de 40',a=>a===30);ok('36 % de 25',a=>a===9);ok('7 dans 47,125',a=>a==='unités');ok('chiffre des dixiemes de 47,125',a=>a==1);ok('sans zéros 017,200',a=>a==='17,2');ok('sans unité 3/4',(a,it)=>it.type==='frac'||it.type==='choice');
  for(const x of ['1/4 - 1/2 = ?','? < 12/4 < ?','5 dans 5 555'])if(!F.parseCalc(x).err)r.push(`calcul « ${x} » aurait dû donner un message`);
  if(F.CALC_EX)F.CALC_EX.forEach(x=>{const c=F.parseCalc(x);if(!c||c.err)r.push('exemple refusé : '+x);});
  // questions générées : formats nouveaux bien présents
  const seen={enc:0,pct:0,reste:0,plus:0,cmp1:0,lab:0,grid:0,quot:0,chif:0};
  for(let i=0;i<1500;i++){const h=i%2===1,d=F.finalize(F.GENS.decomp(h)),q=F.finalize(F.GENS.quantite(h)),a=F.finalize(F.GENS.ajouter(h)),c=F.finalize(F.GENS.comparer(h)),x=F.finalize(F.GENS.dixcent(h)),qu=F.finalize(F.GENS.quotient(h));
    if(d.type==='enc')seen.enc++;if(/%/.test(q.q))seen.pct++;if(/plus grand/.test(q.q))seen.plus++;if(/reste|libre|vélo/.test(a.q))seen.reste++;if(/à 1/.test(c.hints.map(t).join(' ')))seen.cmp1++;if(/chiffre/.test(x.q))seen.chif++;if(qu.cid==='quotient')seen.quot++;}
  for(const [k,v] of Object.entries(seen))if(k!=='lab'&&k!=='grid'&&!v)r.push('question jamais générée : '+k);
  // petits problèmes : piège « ce qui est mangé », la plus grande fraction ne suffit pas
  const re=F.finalize(F.MK.reste(1,4,1,8,0));if(re.ans[0]*8!==re.ans[1]*5||!re.traps.some(x=>x[0]*8===x[1]*3&&/mangé/.test(x[2])))r.push('il reste : '+JSON.stringify([re.ans,re.traps]));
  const pg=F.MK.plusGrand(3,4,8,1,2,20);if(pg.ans!==1||!/plus grande fraction/.test(pg.wrong[0]))r.push('le plus grand : '+JSON.stringify([pg.ans,pg.wrong]));
  // comparer : jusqu'à 2 tablettes, « Compare à 1 »
  F.applyFree('comparer','7/12 et 9/8');if(A.comparer.st.e!==8)r.push('comparer : 9/8 refusé (2 tablettes)');
  const cro=document.getElementById('ro-comparer');if(cro&&!/Compare à 1/.test(cro.innerText))r.push('comparer 7/12 et 9/8 : « Compare à 1 » absent');
  const csv=document.getElementById('sv-comparer');if(csv&&!/>1</.test(csv.innerHTML))r.push('comparer : repère « 1 » absent avec 2 tablettes');
  // droite sans unité : seules les graduations entières sont écrites
  const dr=F.MK.droite(5,4,'frac',{lab:1});if(typeof dr==='string'||!/seuls/.test(dr.q))r.push('droite sans unité : '+(dr.q||dr));
  return r;});
ch6.forEach(bad);
console.log('Cahier de 6e : fait');

/* 21. Cerveau fatigué : chaque étape de pas à pas est courte (une idée), affichée une phrase par ligne */
const court=await p.evaluate(()=>{const F=window.__fractions,r=[];
  const clean=s=>String(s||'').replace(/\[(\d+|\?)\/(\d+|\?)\]/g,'$1/$2').replace(/\*\*/g,'');
  const words=s=>clean(s).split(/\s+/).filter(w=>/[A-Za-zÀ-ÿ0-9]/.test(w)).length;
  /* prêts à l'emploi : 32 mots, 4 phrases, 20 mots par phrase au plus ; « avec ton exemple » : un peu de marge pour les nombres */
  const chk=(where,s,W,N,M)=>{if(!s)return;const L=F.sentLines(s),w=words(s),mx=Math.max(...L.map(words));
    if(w>W||L.length>N||mx>M)r.push(`${where} trop long (${w} mots, ${L.length} phrases, ${mx} mots dans une phrase) : ${clean(s).slice(0,70)}…`);
    if(/undefined|NaN|\d\.\d/.test(clean(s)))r.push(`${where} : ${clean(s).slice(0,80)}`);};
  for(const L of Object.values(F.BUILTIN))for(const l of L)l.steps.forEach((s,i)=>{chk(`${l.id} étape ${i+1}`,s.text,32,4,20);chk(`${l.id} étape ${i+1} (réponse)`,s.answer,32,4,20);});
  const gcd=(x,y)=>y?gcd(y,x%y):x,run=(id,s)=>{const g=F.GENPS[id](Object.assign({},F.ALL[id].st,s));if(g&&g.steps)g.steps.forEach((x,i)=>{chk(`avec ton exemple ${id} ${JSON.stringify(s)} étape ${i+1}`,x.text,36,5,24);chk(`avec ton exemple ${id} ${JSON.stringify(s)} étape ${i+1} (réponse)`,x.answer,36,5,24);});};
  for(let d=2;d<=16;d++)for(let n=1;n<=3*d;n++)run('entiers',{d,n});
  for(let b=2;b<=12;b++)for(let a=1;a<b;a++)for(const k of [2,5,25])run('egales',{sc:'x',a,b,k});
  for(let D=2;D<=24;D++)for(let N=1;N<D;N++)if(gcd(N,D)>1)run('egales',{sc:'div',N,D,g:gcd(N,D)});
  for(const c of [0,5,12,25,50,75,99])for(const z of [0,25,50])run('carre',{c,b:0,arr:'cols',z,lp:!!z});
  for(let d=1;d<=10;d++)for(let n=1;n<=3*d;n++)run('droite',{n,d,lo:0,hi:3});
  for(let b=2;b<=12;b++)for(let e=2;e<=12;e++)for(const a of [1,3,7])for(const c of [1,4,9])if(a<=3*b&&c<=3*e)run('comparer',{a,b,c,e});
  for(let b=2;b<=12;b++)for(let e=2;e<=12;e++)if(b%e===0||e%b===0)run('ajouter',{a:1,b,c:1,e});
  for(let n=1;n<=10;n++)for(let b=2;b<=12;b++)for(let a=1;a<=b;a++)run('fois',{sc:'x',n,a,b,rv:n%2===0});
  for(let n=2;n<=12;n++)for(let m=1;m<=10;m++)run('fois',{sc:'q',n,m});
  /* 10/8 : le morceau 2/8 est simplifié avant (jamais « chaque part en 12,5 ») ; même bas : pas de « Bas différents » */
  const e108=JSON.stringify(F.GENPS.entiers(Object.assign({},F.ALL.entiers.st,{d:8,n:10})));if(!/= \[1\/4\]/.test(e108)||!/4 × 25 = 100/.test(e108))r.push('10/8 avec ton exemple : 2/8 = 1/4 puis ×25 absent');
  if(/Bas différents/.test(JSON.stringify(F.GENPS.comparer(Object.assign({},F.ALL.comparer.st,{a:3,b:7,c:5,e:7})))))r.push('comparer 3/7 et 5/7 : « Bas différents »');
  /* l'affichage coupe en phrases sans casser « 1. On partage », le gras ni « 4 × ? = 10 » */
  const S=x=>F.sentLines(x).length;
  if(S("Et [6/2] ? 6 demis remplissent 3 tablettes. Donc [6/2] = 3.")!==3)r.push('sentLines : 3 phrases attendues');
  if(S("1. On **partage** en 4 parts égales (le bas). 20 ÷ 4 = 5.")!==2)r.push('sentLines : « 1. » coupé');
  if(S("4 × ? = 10 ne tombe pas juste. **Pourquoi ?** Après la virgule.")!==3)r.push('sentLines : « ? » au milieu d\'un calcul');
  if(S("**Une. Deux** trois.")!==1)r.push('sentLines : le gras est coupé');
  return r;});
court.forEach(bad);
const cl=await p.evaluate(async()=>{location.hash='#entiers';await new Promise(r=>setTimeout(r,300));const b=document.querySelector('#cta-entiers [data-ps="start"]');if(!b)return 'pas de bouton';
  const s=document.querySelector('#cta-entiers [data-psel]');if(s){s.value='b-ent1';s.dispatchEvent(new Event('change',{bubbles:true}));}
  document.querySelector('#cta-entiers [data-ps="start"]').click();await new Promise(r=>setTimeout(r,200));
  const c=document.querySelector('#ps-entiers .consigne');return c?c.querySelectorAll('.ln').length:'pas de consigne';});
if(!(cl>=2))bad(`consigne de pas à pas : une phrase par ligne attendue (${cl})`);
await p.evaluate(()=>{const b=document.querySelector('#ps-entiers [data-ps="stop"]');if(b)b.click();});
console.log('Étapes courtes : fait');

}

errs.forEach(e=>bad('erreur JS : '+e));
console.log(fails?`${fails} problème(s)`:'TOUT EST OK');
await b.close();process.exit(fails?1:0);
})();
