// Lot 1 de l'audit des fractions : une erreur dit pourquoi, 3 paliers, la réponse reste dans la case, pas de rouge.
// Ce que l'élève voit (iPhone XR, 414 × 896) : Préparer (entraînement, test de départ), questions dans les étapes,
// choix expliqués, tableau à remplir (Des tablettes au tableau).
// Lancer depuis source/fractions : NODE_PATH=$(npm root -g) node tests/lot1.js
const {chromium}=require('playwright');
const path=require('path');
const FILE='file://'+path.resolve(__dirname,'..','atelier-fractions.html');
let fails=0;const bad=m=>{fails++;console.log('ÉCHEC',m);};
const txt=async(p,sel)=>(await p.locator(sel).first().innerText()).replace(/\s+/g,' ').trim();
(async()=>{
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:414,height:896}});
p.setDefaultTimeout(4000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
await p.goto(FILE);
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('fr-intro','1');});
await p.reload();await p.waitForTimeout(300);

/* 1. Entraînement : « Quelle fraction est coloriée ? » (5/6), l'élève tape 6/6 trois fois */
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(300);
await p.click('[data-pp="train"]');await p.waitForTimeout(300);
await p.evaluate(()=>{const F=window.__fractions,PS=F.ps();PS.items[PS.i]={cid:'egales',it:F.finalize({type:'frac',cid:'egales',q:'Écris la fraction : 5 parts sur 6.',ans:[5,6],traps:[],hints:['Compte toutes les parts : c\'est le bas.','Compte les parts coloriées : c\'est le haut.'],sol:'5 parts sur 6 : [5/6].'})};F.resetQ();F.renderPrep();});
const tape=async(n,d)=>{await p.fill('#prep-ans',n);await p.fill('#prep-ans2',d);await p.click('[data-px="ok"]');await p.waitForTimeout(200);};
await tape('6','6');let m=await txt(p,'#prep .res');
if(!/Le bas \(6\) est juste/.test(m))bad('entraînement, 1re erreur : le message ne parle pas de la réponse : '+m);
if(!/Piste : Compte les parts coloriées/.test(m))bad('entraînement, 1re erreur : la piste ne parle pas du haut (le bas est juste) : '+m);
if(/Ce n'est pas ça/.test(m))bad('entraînement : encore « Ce n\'est pas ça »');
if(await p.inputValue('#prep-ans')!=='6'||await p.inputValue('#prep-ans2')!=='6')bad('entraînement : la réponse tapée a disparu des cases');
const col=await p.evaluate(()=>{const e=document.querySelector('#prep .res');const c=getComputedStyle(e);return c.color+' '+c.backgroundColor;});
if(/196, 43, 43/.test(col))bad('entraînement : message en rouge ('+col+')');
await tape('6','6');m=await txt(p,'#prep .res');
if(!/^Presque\. /.test(m)||!/Coup de pouce/.test(m))bad('entraînement, 2e erreur : pas « Presque… Coup de pouce » : '+m);
await tape('6','6');m=await txt(p,'#prep .res');
if(!/^Ce n'est pas grave, ça arrive\./.test(m))bad('entraînement, 3e erreur : pas « Ce n\'est pas grave » : '+m);
const after=(await p.locator('#prep .card.ex').innerText()).replace(/\s+/g,' ');
if(!/La bonne réponse/.test(after)||!/Correction/.test(after))bad('entraînement, 3e erreur : la bonne réponse et la correction ne sont pas montrées');

/* 2. Entraînement : un choix (comparer) : chaque mauvais choix dit ce que veut dire son signe */
await p.evaluate(()=>{const F=window.__fractions,PS=F.ps();PS.items[PS.i]={cid:'comparer',it:F.finalize(F.MK.comparer(3,4,5,8))};F.resetQ();F.renderPrep();});
await p.click('[data-ch="0"]');await p.waitForTimeout(200);m=await txt(p,'#prep .res');
if(!/« < » voudrait dire/.test(m))bad('choix : le mauvais signe n\'est pas expliqué : '+m);
if(!(await p.locator('[data-ch="0"]').isDisabled()))bad('choix : le choix déjà essayé reste touchable');
if(!/wrong/.test(await p.getAttribute('[data-ch="0"]','class')))bad('choix : le choix essayé n\'est pas marqué');
await p.click('[data-ch="1"]');await p.waitForTimeout(200);m=await txt(p,'#prep .res');
if(!/^Ce n'est pas grave/.test(m))bad('choix : après 2 erreurs sur 3 choix, pas « Ce n\'est pas grave » : '+m);
await p.click('[data-px="quit"]');await p.waitForTimeout(200);

/* 3. Test de départ : un essai, « Ce n'est pas grave : ce test sert… » */
await p.click('[data-pp="diag"]');await p.waitForTimeout(300);
const it=await p.evaluate(()=>window.__fractions.cur().it);
if(it.type==='choice'){await p.click(`[data-ch="${it.ans===0?1:0}"]`);}
else if(it.type==='num'){await p.fill('#prep-ans',String(it.ans+1).replace('.',','));await p.click('[data-px="ok"]');}
else{await p.fill('#prep-ans',String(it.ans[0]+1));await p.fill('#prep-ans2',String(it.ans[1]));await p.click('[data-px="ok"]');}
await p.waitForTimeout(200);m=await txt(p,'#prep .res');
if(!/Ce n'est pas grave : ce test sert à voir ce qu'on va travailler/.test(m))bad('test de départ : '+m);
if(/Ce n'est pas ça|Ce n'est pas la bonne réponse/.test(m))bad('test de départ : encore un message sans explication');
await p.click('[data-px="quit"]');await p.waitForTimeout(200);

/* 4. Étape « C'est quoi une fraction ? », étape 5 : [2/4] colorié ; l'élève tape 3/4 trois fois */
await p.evaluate(()=>location.hash='#parts');await p.waitForTimeout(300);
await p.click('#cta-parts [data-ps="start"]');await p.waitForTimeout(300);
for(let i=0;i<4;i++){await p.click('#ps-parts [data-ps="next"]');await p.waitForTimeout(150);}
const ins=p.locator('#ps-parts [data-trin]');
const essai=async(a,c)=>{await ins.nth(0).fill(a);await ins.nth(1).fill(c);await p.click('#ps-parts [data-ps="tr"]');await p.waitForTimeout(150);return txt(p,'#ps-parts .try-msg');};
m=await essai('3','4');
if(!/Le bas \(4\) est juste\. En haut, 3, c'est trop/.test(m))bad('étape, 1re erreur : '+m);
if(!/Piste/.test(m))bad('étape, 1re erreur sans piste : '+m);
const st=await p.evaluate(()=>{const e=document.querySelector('#ps-parts .ansin.bad'),c=getComputedStyle(e),mm=getComputedStyle(document.querySelector('#ps-parts .try-msg'));return {b:c.borderTopColor,s:c.borderTopStyle,t:mm.color};});
if(/196, 43, 43/.test(st.b+st.t)||st.s!=='dashed')bad('étape : case ou message en rouge, ou pas en pointillés '+JSON.stringify(st));
m=await essai('3','4');
if(!/^Presque\./.test(m)||!/Coup de pouce/.test(m))bad('étape, 2e erreur : '+m);
m=await essai('3','4');
if(!/^Ce n'est pas grave, ça arrive\./.test(m)||!/La réponse est en dessous/.test(m))bad('étape, 3e erreur : '+m);
m=await essai('2','4');if(!/✓/.test(m))bad('étape : la réponse recopiée n\'est pas acceptée : '+m);

/* 5. Choix dans une étape : « Qui a le plus ? » (b-cmp1, étape 6 : [1/2] = [4/8]) */
await p.evaluate(()=>location.hash='#comparer');await p.waitForTimeout(300);
await p.click('#cta-comparer [data-ps="start"]');await p.waitForTimeout(300);
for(let i=0;i<5;i++){await p.click('#ps-comparer [data-ps="next"]');await p.waitForTimeout(150);}
await p.click('#ps-comparer .try-opts button >> nth=0');await p.waitForTimeout(150);m=await txt(p,'#ps-comparer .try-msg');
if(!/« < » voudrait dire/.test(m)||!/Recoupe chaque demi/.test(m))bad('choix dans une étape : '+m);
const deco=await p.evaluate(()=>getComputedStyle(document.querySelector('#ps-comparer .try .btn.bad')).textDecorationLine);
if(/line-through/.test(deco))bad('choix dans une étape : réponse barrée');
await p.click('#ps-comparer .try-opts button >> nth=2');await p.waitForTimeout(150);m=await txt(p,'#ps-comparer .try-msg');
if(!/^Ce n'est pas grave\./.test(m)||!/lis pourquoi en dessous/.test(m))bad('choix dans une étape, 2e erreur : '+m);

/* 6. Des tablettes au tableau : le chiffre des unités, 3 erreurs */
await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(300);
await p.evaluate(()=>{const m=window.__fractions.ALL.tableau;m.set({n:13,d:4,i:0,c:[]});});
await p.click('#m-tableau [data-act="auto"]').catch(()=>{});
const go=async()=>{const nx=p.locator('#m-tableau [data-act="next"]');if(await nx.count())await nx.first().click();await p.waitForTimeout(200);};
await go();
const box=p.locator('#m-tableau [data-tin]');
if(await box.count()){const tab=async v=>{await box.fill(v);await p.click('#m-tableau [data-act="tchk"]');await p.waitForTimeout(150);return txt(p,'#m-tableau .try-msg');};
  m=await tab('13');if(!/13, c'est trop grand\. Tu as compté les parts/.test(m))bad('tableau, 1re erreur : '+m);
  m=await tab('2');if(!/Presque\./.test(m)||!/Coup de pouce/.test(m))bad('tableau, 2e erreur : '+m);
  m=await tab('2');if(!/^Ce n'est pas grave, ça arrive\. La réponse : 3/.test(m))bad('tableau, 3e erreur : '+m);}
else bad('tableau : pas de case à remplir à l\'étape Unités (dessin pas colorié ?)');

/* 7. Contrôle blanc : chaque correction dit pourquoi la réponse donnée n'allait pas (vérification après le lot 1) */
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(300);
await p.click('[data-pp="exam"]');await p.waitForTimeout(300);
let nCh=0;
for(let k=0;k<40;k++){const c=await p.evaluate(()=>{const x=window.__fractions.cur();return x&&x.it;});if(!c)break;
  if(c.type==='choice'){nCh++;await p.click(`[data-ch="${(c.ans+1)%c.choices.length}"]`);}
  else{await p.fill('#prep-ans','7');const a2=p.locator('#prep-ans2');if(await a2.count())await a2.fill('3');await p.click('[data-px="ok"]');}
  await p.waitForTimeout(80);}
const nSol=await p.locator('#prep .sol').count(),nWhy=await p.locator('#prep .sol .note').count();
if(!nSol)bad('contrôle blanc : pas de corrections');
if(nWhy<nSol)bad(`contrôle blanc : ${nSol-nWhy} correction(s) sur ${nSol} sans le pourquoi de la réponse donnée`);
if(nCh&&!/Tu as choisi « /.test(await p.locator('#prep').innerText()))bad('contrôle blanc : un choix raté ne dit pas ce que l\'élève a choisi');

/* 8. Un élève en grande difficulté : tout faux, 3 fois, sur tout l'entraînement → jamais un « 0/9 » à la fin (vérification approfondie) */
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(300);
if(await p.locator('[data-px="home"]').count()){await p.click('[data-px="home"]');await p.waitForTimeout(300);}
await p.click('[data-pp="train"]');await p.waitForTimeout(300);
for(let k=0;k<200;k++){const it=await p.evaluate(()=>{const c=window.__fractions.cur();return c&&c.it;});if(!it)break;
  if(await p.evaluate(()=>window.__fractions.ps().answered)){await p.click('[data-px="next"]');await p.waitForTimeout(60);continue;}
  if(it.type==='choice'){const tr=await p.evaluate(()=>window.__fractions.ps().tried||[]);await p.click(`[data-ch="${it.choices.map((_,i)=>i).find(i=>i!==it.ans&&!tr.includes(i))}"]`);}
  else if(it.type==='num'){await p.fill('#prep-ans',String(Math.round((it.ans+1.5)*100)/100).replace('.',','));await p.click('[data-px="ok"]');}
  else{await p.fill('#prep-ans',String((it.ans[0]||0)+2));await p.fill('#prep-ans2',String((it.ans[1]||0)+1));await p.click('[data-px="ok"]');}
  await p.waitForTimeout(60);}
const fin=(await p.locator('#prep').innerText()).replace(/\s+/g,' ');
if(/\b0\/\d/.test(fin))bad('fin d\'entraînement tout faux : encore un « 0/… » : '+fin.slice(0,200));
if(!/travaillées? avec de l'aide/.test(fin)||!/Ce n'est pas grave/.test(fin))bad('fin d\'entraînement tout faux : pas de « travaillées avec de l\'aide » : '+fin.slice(0,200));

errs.forEach(e=>bad('erreur JS : '+e));
await b.close();
console.log(fails?`${fails} ÉCHEC(S)`:'LOT 1 : TOUT EST OK');process.exit(fails?1:0);
})();
