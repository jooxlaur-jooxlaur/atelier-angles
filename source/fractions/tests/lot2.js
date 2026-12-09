// Lot 2 de l'audit des fractions : « Je ne l'ai pas encore appris » au test de départ, bilan ⭐ en fin de pas à pas,
// jamais deux fois la même question. Ce que l'élève voit (iPhone XR, 414 × 896).
// Lancer depuis source/fractions : NODE_PATH=$(npm root -g) node tests/lot2.js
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
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(300);

/* Répondre juste à la question affichée, avec les cases comme l'élève */
const right=async()=>{const it=await p.evaluate(()=>{const c=window.__fractions.cur();return {type:c.it.type,ans:c.it.ans};});
  if(it.type==='choice')await p.click(`#prep [data-ch="${it.ans}"]`);
  else{const v=it.type==='num'?[String(it.ans).replace('.',',')]:it.type==='frac'?[it.ans[0],it.ans[1]]:[String(it.ans[0]).replace('.',','),String(it.ans[1]).replace('.',',')];
    await p.fill('#prep-ans',String(v[0]));if(v.length>1)await p.fill('#prep-ans2',String(v[1]));await p.click('#prep [data-px="ok"]');}
  await p.waitForTimeout(80);};
const next=async()=>{await p.click('#prep [data-px="next"]');await p.waitForTimeout(80);};

/* 1. Test de départ : l'élève passe 2 questions (« pas encore appris »), réussit les autres */
await p.click('[data-pp="diag"]');await p.waitForTimeout(250);
const N=await p.evaluate(()=>window.__fractions.ps().items.length);
const skipped=[];
for(let i=0;i<N;i++){
  if(i<2){
    if(!(await p.locator('#prep [data-px="skip"]').isVisible())){bad('test de départ : pas de bouton « Je ne l\'ai pas encore appris »');break;}
    const cid=await p.evaluate(()=>window.__fractions.cur().cid);skipped.push(cid);
    await p.click('#prep [data-px="skip"]');await p.waitForTimeout(80);
    const card=(await p.locator('#prep .card.ex').innerText()).replace(/\s+/g,' ');
    if(!/D'accord, c'est noté\. On l'apprendra dans (l'atelier )?« [^»]+ »/.test(card))bad('« pas encore appris » : pas de message « On l\'apprendra dans… » : '+card.slice(0,200));
    if(/La bonne réponse|Ce n'est pas grave|Correction :/.test(card))bad('« pas encore appris » traité comme une erreur : '+card.slice(0,200));
    if(!(await p.locator('#prep [data-px="sol"]').count()))bad('« pas encore appris » : pas de bouton « Voir la correction » (pour qui veut regarder)');
    const st=await p.evaluate(c=>{const P=window.__fractions.prof();return {res:P.res[c]||null,err:(P.err||[]).length,todo:P.todo||[]};},cid);
    if(st.res)bad('« pas encore appris » enregistré comme un résultat ('+cid+')');
    if(st.err)bad('« pas encore appris » ajouté à « Mes erreurs »');
    if(!st.todo.includes(cid))bad('« pas encore appris » pas gardé (p.todo)');
  }else{
    if(i===2&&await p.locator('#prep [data-px="skip"]').count()===0)bad('le bouton « pas encore appris » disparaît après la 1re fois');
    await right();
    if(await p.locator('#prep [data-px="skip"]').count())bad('le bouton « pas encore appris » reste après une réponse');
  }
  await next();
}
let sum=(await p.locator('#prep .card.ex').innerText()).replace(/\s+/g,' ');
const tried=N-2;
if(!new RegExp(`${tried}/${tried} du premier coup \\(sur les ${tried} questions tentées\\)`).test(sum))bad(`bilan du test : pas « ⭐ ${tried}/${tried} … sur les ${tried} questions tentées » : `+sum.slice(0,240));
if(!/Pas encore appris : 2 questions\. C'est normal : on les apprendra dans/.test(sum))bad('bilan du test : pas « Pas encore appris : 2 questions… » : '+sum.slice(0,300));
if(/avec de l'aide/.test(sum))bad('bilan du test : « avec de l\'aide » alors que tout ce qui a été tenté est réussi');
const pea=await p.locator('#prep .cmap li',{hasText:'pas encore appris'}).count();
if(pea<1)bad('bilan du test : aucune notion marquée « pas encore appris »');
if(/\b0\/\d/.test(sum))bad('bilan du test : un « 0/… » s\'affiche');
const ses=await p.evaluate(()=>window.__fractions.prof().sessions.slice(-1)[0]);
if(ses.n!==tried||ses.sk!==2)bad(`historique : n=${ses.n} sk=${ses.sk} (attendu n=${tried}, sk=2)`);
await p.click('#prep [data-px="home"]');await p.waitForTimeout(200);
const home=(await p.locator('#prep').innerText()).replace(/\s+/g,' ');
if(!/Pas encore appris \(dit au test\)/.test(home))bad('accueil de Préparer : la notion passée n\'est pas marquée « Pas encore appris »');
if(await p.locator('[data-pp="bilan"]').count()){await p.click('[data-pp="bilan"]');await p.waitForTimeout(150);
  const bt=await p.evaluate(()=>{const t=document.querySelector('#prep-bilan');return t?t.value:'';});
  if(!/Pas encore appris \(dit au test de départ\) : /.test(bt))bad('bilan pour l\'adulte : la ligne « Pas encore appris » manque');
  if(!/· 2 pas encore appris/.test(bt))bad('bilan pour l\'adulte : la séance ne dit pas « 2 pas encore appris »');
  await p.click('[data-pp="bilan"]');await p.waitForTimeout(100);}
else bad('pas de bouton bilan pour l\'adulte');

/* 2. Entraînement sur une notion « pas encore apprise » : on propose la leçon d'abord */
const c0=skipped[0];
await p.click(`#prep [data-pp="one"][data-c="${c0}"]`);await p.waitForTimeout(250);
let q=(await p.locator('#prep .card.ex').innerText()).replace(/\s+/g,' ');
const hasLesson=await p.evaluate(c=>{const x=window.__fractions.COMPS.find(k=>k.id===c);return !!(x.lesson||x.tab==='flash');},c0);
if(hasLesson){if(!/Au test, tu as dit : « pas encore appris »\. Pas de souci\./.test(q))bad('entraînement : pas de note « Au test, tu as dit : pas encore appris »');
  if(!(await p.locator('#prep .note [data-px="lesson"]').count()))bad('entraînement : pas de bouton « Voir la leçon d\'abord »');}
await right();
if(await p.evaluate(c=>(window.__fractions.prof().todo||[]).includes(c),c0))bad('après une vraie réponse, la notion reste « pas encore apprise »');
if(/Au test, tu as dit/.test((await p.locator('#prep .card.ex').innerText())))bad('la note « Au test, tu as dit » reste après la réponse');
await p.click('#prep [data-px="quit"]');await p.waitForTimeout(150);

/* 3. Un élève qui ne connaît rien encore : il passe tout → ni « 0/… », ni ⭐/💪 vides */
await p.evaluate(()=>{const F=window.__fractions;F.prof().res={};F.prof().todo=[];});
await p.click('[data-pp="diag"]');await p.waitForTimeout(250);
const N2=await p.evaluate(()=>window.__fractions.ps().items.length);
for(let i=0;i<N2;i++){await p.click('#prep [data-px="skip"]');await p.waitForTimeout(40);await next();}
sum=(await p.locator('#prep .card.ex').innerText()).replace(/\s+/g,' ');
if(/du premier coup|avec de l'aide|\b0\/\d/.test(sum))bad('test tout passé : ⭐, 💪 ou « 0/… » affichés : '+sum.slice(0,200));
if(!new RegExp(`Pas encore appris : ${N2} questions`).test(sum))bad('test tout passé : pas « Pas encore appris : N questions »');
await p.click('#prep [data-px="home"]');await p.waitForTimeout(150);

/* 4. Fin de pas à pas : « ⭐ Du premier coup : N · Avec un coup de pouce : M » */
await p.evaluate(()=>location.hash='#egales');await p.waitForTimeout(400);
if(await p.locator('#cta-egales [data-psel]').count())await p.selectOption('#cta-egales [data-psel]','b-eg1');
await p.click('#cta-egales [data-ps="start"]');await p.waitForTimeout(250);
const steps=await p.evaluate(()=>window.__fractions.BUILTIN.egales.find(l=>l.id==='b-eg1').steps.map(s=>s.q?{v:s.q.v,ans:!!s.answer}:null));
const fillTry=async v=>{await p.fill('#ps-egales [data-trin="0"]',String(v).replace('.',','));await p.click('#ps-egales [data-tk="n"]');await p.waitForTimeout(60);};
const plan=[];let mode=0;
for(let i=0;i<steps.length;i++){const s=steps[i];
  if(s){if(mode===0){await fillTry(s.v);plan.push(1);}
    else if(mode===1){await fillTry(s.v+1);await fillTry(s.v);plan.push(0);}
    else if(mode===2&&s.ans){await p.click('#ps-egales [data-ps="ans"]');await p.waitForTimeout(60);await fillTry(s.v);plan.push(0);}
    /* la réponse regardée sur le dessin (« Voir la réponse » sous le dessin) avant de répondre = un coup de pouce aussi */
    else if(mode===3){const r=p.locator('#m-egales [data-rev]');if(!(await r.count()))bad('étape cachée : pas de « Voir la réponse » sur le dessin');else{await r.first().click();await p.waitForTimeout(60);}await fillTry(s.v);plan.push(0);}
    else{await fillTry(s.v);plan.push(1);}
    mode++;
    if(i<steps.length-1){await p.click('#ps-egales [data-ps="prev"]');await p.waitForTimeout(40);await p.click('#ps-egales [data-ps="next"]');await p.waitForTimeout(40);}}
  if(i<steps.length-1){await p.click('#ps-egales [data-ps="next"]');await p.waitForTimeout(50);}}
await p.click('#ps-egales [data-ps="finish"]');await p.waitForTimeout(200);
const fin=await txt(p,'#ps-egales .fin');
const s1=plan.filter(x=>x===1).length,s0=plan.length-s1;
if(!fin.includes(`Du premier coup : ${s1} · Avec un coup de pouce : ${s0}`))bad(`fin de pas à pas : pas « ⭐ Du premier coup : ${s1} · Avec un coup de pouce : ${s0} » : `+fin);
if(!/Un coup de pouce, c'est comme ça qu'on apprend/.test(fin))bad('fin de pas à pas : pas d\'encouragement après un coup de pouce');
if(/raté|faux|erreur/i.test(fin))bad('fin de pas à pas : un mot qui juge : '+fin);
/* tout du premier coup */
await p.click('#ps-egales [data-ps="again"]');await p.waitForTimeout(200);
for(let i=0;i<steps.length;i++){if(steps[i])await fillTry(steps[i].v);if(i<steps.length-1){await p.click('#ps-egales [data-ps="next"]');await p.waitForTimeout(40);}}
await p.click('#ps-egales [data-ps="finish"]');await p.waitForTimeout(200);
const fin2=await txt(p,'#ps-egales .fin');
if(!fin2.includes(`Du premier coup : ${plan.length}`)||/coup de pouce :/.test(fin2)||!/Tout du premier coup : bravo/.test(fin2))bad('fin de pas à pas parfaite : pas « Tout du premier coup : bravo » : '+fin2);

/* 5. Jamais deux fois la même question (100 entraînements de 10 par notion, séance du jour, contrôle blanc) */
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(200);
const rep=await p.evaluate(()=>{const F=window.__fractions,K=x=>[x.cid,x.it.q,x.it.fig||"",F.ansText(x.it)].join("|"),out=[];const S=F.set(),t0=S.train;S.train=10;
  const P=F.prof();P.err=[];
  for(const c of F.COMPS){if(!F.GENS[c.id])continue;let cons=0,dup=0,redo=0;
    for(let k=0;k<100;k++){F.buildSession('train',c.id);const L=F.ps().items.map(K);
      for(let i=1;i<L.length;i++)if(L[i]===L[i-1])cons++;if(new Set(L).size<L.length)dup++;
      const it=F.ps().items[3],x=F.redoItem(it);if(x&&K(x)===K(it))redo++;}
    if(cons||dup||redo)out.push(`${c.id} : ${cons} fois deux de suite, ${dup} séances avec un doublon, ${redo} « on la refait » identiques`);}
  for(const t of ['day','exam']){let d=0;for(let k=0;k<60;k++){F.buildSession(t);const L=F.ps().items.map(K);if(new Set(L).size<L.length)d++;}if(d)out.push(`${t} : ${d} séances avec un doublon`);}
  /* « Mes erreurs à refaire » : deux erreurs gardées (graines différentes) qui redonnent la même question */
  const by={};let pair=null;for(let k=0;k<400&&!pair;k++){const x=F.genItem('f2d',false),kk=K(x);if(by[kk]&&by[kk].seed!==x.seed)pair=[by[kk],x];else by[kk]=x;}
  if(pair){P.err=pair.map((x,i)=>({k:'f2d:'+x.seed,cid:'f2d',seed:x.seed,h:false,src:'',qt:'q',ra:'r',ga:'',n:1,d:i}));
    F.buildSession('err');const L=F.ps().items.map(K);if(new Set(L).size<L.length)out.push('« Mes erreurs à refaire » : la même question deux fois');
    F.buildSession('day');const D=F.ps().items.map(K);if(new Set(D).size<D.length)out.push('séance du jour : la même erreur gardée deux fois');P.err=[];}
  else out.push('test : pas trouvé deux graines pour la même question (à revoir)');
  S.train=t0;F.buildSession('train');return out;});
rep.forEach(r=>bad('même question deux fois : '+r));
/* Dans l'appli : une question ratée 3 fois revient « pareille », jamais identique */
await p.evaluate(()=>{const F=window.__fractions;F.set().train=4;F.buildSession('train','f2d');F.renderPrep();});
let same=0;
for(let k=0;k<12;k++){
  await p.evaluate(()=>{const F=window.__fractions;F.set().train=4;F.buildSession('train','f2d');F.renderPrep();});
  const k0=await p.evaluate(()=>{const F=window.__fractions,x=F.cur();return [x.cid,x.it.q,x.it.fig||"",F.ansText(x.it)].join("|");});
  for(let t=0;t<3;t++){await p.fill('#prep-ans','999');await p.click('#prep [data-px="ok"]');await p.waitForTimeout(30);}
  const k1=await p.evaluate(()=>{const F=window.__fractions,P=F.ps(),x=P.items[P.items.length-1];return x.redo?[x.cid,x.it.q,x.it.fig||"",F.ansText(x.it)].join("|"):"";});
  if(!k1){bad('une question ratée n\'est pas reposée à la fin');break;}
  if(k1===k0)same++;
}
if(same)bad(`la question reposée à la fin est identique à la ratée (${same} fois sur 12)`);

if(errs.length)bad('erreurs JS : '+errs.join(' | '));
await b.close();
console.log(fails?`${fails} échec(s)`:'lot2 : tout est bon');process.exit(fails?1:0);
})();
