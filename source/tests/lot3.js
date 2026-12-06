/* Lot 3 de l'audit : l'élève n'est jamais perdu ni nul.
   Aides graduées, autre bonne raison acceptée, chaque mauvaise raison expliquée, « pas encore appris » au test de départ,
   question ratée qui revient, « Un autre exercice », il manque une donnée (le calcul bloqué + bouton), départ choisi par l'élève suivi */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:800}})).newPage();
const errs=[],bad=[];p.on('pageerror',e=>errs.push(e.message));const ok=(c,m)=>{if(!c)bad.push(m);};
const url=h=>'file://'+process.cwd()+'/test.html#'+h;
await p.goto(url('lire'));await p.waitForTimeout(300);
await p.evaluate(()=>localStorage.setItem('angles-intro','1'));

/* 1. Raisons : une autre règle juste est acceptée (et donne bien la même mesure) ; chaque mauvaise raison a son explication */
const R=await p.evaluate(()=>{const A=window.__angles,out={alt:0,rw:0,bad:[]};
  for(const id of A.NOTION_ORDER){const m=A.ALL[id];if(!m.geom)continue;const figs=id==='lire'?['deux','trois','plat','paral','etoile']:[null];
    for(const f of figs){if(f)m.setState({fig:f});const g=m.geom();if(g.msg)continue;const M=A.fxModel(g);
      for(let t=0;t<40;t++){const x=A.fxRandom(M);if(!x)continue;const S=A.fxLesson(m,M,x.giv,x.find);if(!S)continue;const known=new Set([...x.giv,...[...A.fxSolve(M,x.giv).entries()].filter(([,v])=>v.by==='code').map(([k])=>k)]);
        S.forEach(s=>{const q=s.q;if(!q||q.k!=='n'||!q.r)return;const aid=s.state.fx.q;
          (q.ro||[]).forEach(o=>{if(o===q.r)return;if((q.alt||[]).includes(o)){out.alt++;
              const kn=new Set([...known,...s.state.fx.known]);const rel=M.rels.find(r=>A.relR(M,r)===o&&r.terms.some(z=>z[0]===aid)&&r.terms.every(z=>z[0]===aid||kn.has(z[0])));
              if(!rel){out.bad.push(id+' : autre raison '+o+' sans calcul prêt');return;}
              const c=rel.terms.find(z=>z[0]===aid)[1],rest=rel.terms.filter(z=>z[0]!==aid).reduce((a,[k,cc])=>a+cc*M.byId[k].v,0),v=(rel.K-rest)/c;
              if(Math.abs(v-q.v)>0.01)out.bad.push(id+' : '+o+' donne '+v+' au lieu de '+q.v);}
            else if(q.rw&&q.rw[o])out.rw++;else out.bad.push(id+' '+(f||'')+' : raison '+o+' sans explication');});});
        x.giv.forEach(g=>known.add(g));}}}
  return out;});
ok(!R.bad.length,'raisons : '+[...new Set(R.bad)].slice(0,8).join(' | '));ok(R.alt>0&&R.rw>0,'raisons : rien de testé '+JSON.stringify(R));

/* 2. Aides graduées dans une étape : 1re erreur = une piste, 3e = « pas grave » + la réponse */
await p.goto(url('somme'));await p.waitForTimeout(300);
await p.click('#m-somme button:has-text("Démarrer le pas à pas")');await p.waitForTimeout(150);
for(let i=0;i<2;i++){await p.click('[data-ps="next"]:visible');await p.waitForTimeout(80);}
for(const r of await p.$$('#ps-somme [data-tk="r"]')){if(/alignés/.test(await r.innerText())){await r.click();break;}}
await p.waitForTimeout(80);
const msgs=[];for(const v of ['10','20','30']){await p.fill('#ps-somme input[data-trin="0"]',v);await p.click('#ps-somme [data-tk="n"]');await p.waitForTimeout(80);msgs.push(await p.innerText('#ps-somme .try-msg'));}
ok(msgs.every(x=>x.trim().length>15),'aide vide '+JSON.stringify(msgs));
ok(msgs[0]!==msgs[1],'la 2e aide répète la 1re '+JSON.stringify(msgs));
ok(/pas grave/.test(msgs[2])&&await p.$('#ps-somme .answer'),'3e erreur : '+msgs[2]);
ok(!msgs.some(x=>/\bnul\b|Faux !/.test(x)),'mot dur : '+msgs.join(' | '));

/* 3. Une mauvaise raison : on dit pourquoi, et où regarder */
await p.click('[data-ps="stop"]:visible');await p.goto(url('opposes'));await p.waitForTimeout(300);
const RW=await p.evaluate(()=>{const A=window.__angles,m=A.ALL.opposes,g=m.geom();const M=A.fxModel(g);for(let t=0;t<50;t++){const x=A.fxRandom(M);if(!x)continue;const S=A.fxLesson(m,M,x.giv,x.find);const s=S&&S.find(z=>z.q&&z.q.k==='n'&&z.q.rw&&Object.keys(z.q.rw).length);if(s)return{giv:x.giv,find:x.find,i:S.indexOf(s),wrong:Object.keys(s.q.rw)[0]};}return null;});
if(RW){await p.evaluate(R=>{const m=window.__angles.ALL.opposes;m.fx={mode:'pick',giv:R.giv,find:R.find};m.render();},RW);
  await p.click('#m-opposes [data-fxgo]');await p.waitForTimeout(120);
  for(let i=0;i<RW.i;i++){await p.click('[data-go="'+RW.i+'"]');}await p.waitForTimeout(100);
  const RS=await p.evaluate(()=>window.__angles.RSN);
  const lab=RS[RW.wrong]||'';let hit=false;
  for(const r of await p.$$('#ps-opposes [data-tk="r"]')){const t=await r.innerText();if(lab&&t.includes(typeof lab==='string'?lab.slice(0,12):lab.t||'')){await r.click();hit=true;break;}}
  if(hit){await p.waitForTimeout(80);const m=await p.innerText('#ps-opposes .try-msg');ok(/Regarde plutôt|ne sert pas|il manque encore|ne donne pas/.test(m),'mauvaise raison sans explication : '+m);}
}else bad.push('aucun exercice avec mauvaise raison sur Opposés');

/* 4. Le départ choisi par l'élève est suivi */
await p.goto(url('lire'));await p.waitForTimeout(300);await p.click('#tf-lire [data-fig="etoile"]');await p.waitForTimeout(80);
const T=await p.evaluate(()=>{const A=window.__angles,m=A.ALL.lire;m.fx={mode:'pick',giv:[],find:[]};m.render();const M=m.fxM;
  for(let t=0;t<200;t++){const x=A.fxRandom(M);if(!x)continue;const S=A.fxLesson(m,M,x.giv,x.find);if(!S)continue;const k=S.findIndex(s=>s.q&&s.q.k==='tap');if(k<0)continue;const q=S[k].q;const other=q.ok.find(a=>a!==q.plan[0]);if(other)return{giv:x.giv,find:x.find,k,other,first:q.plan[0]};}return null;});
if(T){await p.evaluate(T=>{const m=window.__angles.ALL.lire;m.fx={mode:'pick',giv:T.giv,find:T.find};m.render();},T);
  await p.click('#m-lire [data-fxgo]');await p.waitForTimeout(120);
  if(T.k)await p.click(`#ps-lire [data-go="${T.k}"]`);await p.waitForTimeout(80);
  await p.evaluate(id=>{const A=window.__angles;A.tryTap(A.ALL.lire,id);},T.other);await p.waitForTimeout(80);
  const msg=await p.innerText('#ps-lire .try-msg').catch(()=>'');
  const nx=await p.evaluate(()=>{const A=window.__angles,P=A.TMPP.lire,s=P.steps.slice(A.LS.i+1).find(z=>z.q&&z.q.k==='n');return s&&s.state.fx.q;});
  ok(/Oui/.test(msg)&&/commence par lui/.test(msg),'départ choisi : message '+msg);
  ok(nx===T.other,'départ choisi : le 1er calcul est '+nx+' au lieu de '+T.other);
  /* et l'exercice reste juste : chaque calcul n'utilise que du connu */
  const chk=await p.evaluate(()=>{const A=window.__angles,P=A.TMPP.lire,m=A.ALL.lire,M=m.fxM||A.fxModel(m.geom());const st=P.steps;const giv=st[0].state.fx.giv,K=A.fxSolve(M,giv),kn=new Set([...giv,...[...K.entries()].filter(([,v])=>v.by==='code').map(([k])=>k)]),b=[];
    st.forEach(s=>{if(s.q&&s.q.k==='n'){const id=s.state.fx.q,d=K.get(id);if(d.by==='rel'&&!d.from.every(f=>kn.has(f)))b.push('calcul de '+id+' avant ses données');kn.add(id);}});return b;});
  ok(!chk.length,'ordre : '+chk.join(' | '));
}else bad.push('pas de figure avec deux bons départs');

/* 5. « Un autre exercice » à la fin d'un exercice sur la figure */
await p.click('[data-ps="stop"]:visible').catch(()=>{});await p.goto(url('opposes'));await p.waitForTimeout(300);
if(!(await p.$('#m-opposes [data-fxrnd]')))await p.click('#m-opposes [data-fxtog]');await p.click('#m-opposes [data-fxrnd]');await p.click('#m-opposes [data-fxgo]');await p.waitForTimeout(120);
const n=await p.$$eval('#ps-opposes .dots button',x=>x.length);await p.click(`#ps-opposes [data-go="${n-1}"]`);await p.waitForTimeout(80);
ok(await p.$('#ps-opposes [data-ps="fxmore"]'),'pas de bouton « Un autre exercice » à la dernière étape');
await p.click('#ps-opposes [data-ps="fxmore"]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>window.__angles.LS.mod==='opposes'&&window.__angles.LS.i===0),'« Un autre exercice » ne relance pas');
const n2=await p.$$eval('#ps-opposes .dots button',x=>x.length);await p.click(`#ps-opposes [data-go="${n2-1}"]`);await p.waitForTimeout(60);
await p.click('#ps-opposes [data-ps="finish"]');await p.waitForTimeout(100);
ok(/exercice terminé/.test(await p.innerText('#ps-opposes'))&&await p.$('#ps-opposes .fin [data-ps="fxmore"]'),'carte de fin sans « Un autre exercice »');

/* 6. Il manque une donnée : le calcul bloqué, et un bouton qui répare */
await p.goto(url('somme'));await p.waitForTimeout(300);
const G=await p.evaluate(()=>{const A=window.__angles,m=A.ALL.somme;m.setState({d:[0,40,120,180],ask:'part'});/* sans petit carré : sinon tout se déduit */m.fx={mode:'pick',giv:[],find:[]};m.render();const M=m.fxM;
  for(const f of M.angles){if(f.code)continue;for(const g of M.angles){if(g===f||g.code||!g.atom)continue;const K=A.fxSolve(M,[g.id]);if(!K.has(f.id)&&A.fxMissing(M,[g.id],[f.id]).length&&A.fxStuck(M,[g.id],[f.id]))return{giv:[g.id],find:[f.id]};}}return null;});
if(G){await p.evaluate(G=>{const m=window.__angles.ALL.somme;m.fx={mode:'pick',giv:G.giv,find:G.find};m.render();},G);
  const t=await p.innerText('#m-somme .note');ok(/Il manque une mesure/.test(t),'message manque : '+t);
  ok(await p.$('#m-somme [data-fxgo][disabled]'),'pas à pas possible alors qu\'il manque une mesure');
  await p.click('#m-somme [data-fxadd]');await p.waitForTimeout(80);
  ok(await p.$('#m-somme [data-fxgo]:not([disabled])'),'le bouton « Donner » ne débloque pas');
}else bad.push('aucun exercice bloqué trouvé sur Somme');
/* les angles plus grands sont repliés au départ */
await p.goto(url('somme'));await p.waitForTimeout(300);if(!(await p.$('#m-somme [data-fxrnd]')))await p.click('#m-somme [data-fxtog]');await p.evaluate(()=>{const m=window.__angles.ALL.somme;m.fx.giv=[];m.fx.find=[];m.fxBig=false;m.render();});
ok(await p.$('#m-somme [data-fxbig]')&&!(await p.$('#m-somme [data-fxc]')),'angles plus grands pas repliés');
await p.click('#m-somme [data-fxbig]');ok(await p.$('#m-somme [data-fxc]'),'angles plus grands : ne s\'ouvrent pas');

/* 7. Test de départ : « Je ne l'ai pas encore appris » n'est pas un échec */
await p.goto(url('prep'));await p.waitForTimeout(300);
await p.click('[data-pp="diag"]');await p.waitForTimeout(150);
await p.click('[data-px="skip"]');await p.waitForTimeout(80);
let tx=await p.innerText('#prep');ok(/On l'apprendra dans/.test(tx)&&!/Correction :/.test(tx)&&!/La bonne réponse/.test(tx),'skip : '+tx.slice(0,300));
/* on finit le test en sautant tout : écran de fin bienveillant */
for(let k=0;k<40;k++){const nx=await p.$('[data-px="next"]');if(!nx)break;await nx.click();await p.waitForTimeout(40);const sk=await p.$('[data-px="skip"]');if(sk){await sk.click();await p.waitForTimeout(40);}else{const pd=await p.$('[data-px="pdone"]');if(pd){await pd.click();await p.waitForTimeout(30);await p.click('[data-px="pok"]');await p.waitForTimeout(30);}}}
tx=await p.innerText('#prep');ok(/Pas encore appris/.test(tx)&&/C'est normal/.test(tx),'fin du test : '+tx.slice(0,400));
/* « pas encore appris » n'est pas une erreur : pas de rouge « À revoir », séance sans échec, et l'entraînement propose la leçon d'abord */
const SK=await p.evaluate(()=>{const A=window.__angles,P=A.PSget(),pr=JSON.parse(localStorage.getItem('angles-prep-v1')||'{}');
  const prof=Object.values(pr.profiles||{})[0]||{},sess=(prof.sessions||[]).slice(-1)[0]||{};return{todo:(prof.todo||[]).length,res:Object.values(prof.res||{}).filter(r=>r.length).length,sess};});
ok(SK.todo>0&&SK.res===0&&SK.sess.n===0&&SK.sess.sk>0,'pas encore appris compté comme erreur : '+JSON.stringify(SK));

/* 8. Entraînement : une question ratée revient (une pareille) à la fin */
await p.click('[data-px="home"]');await p.waitForTimeout(100);await p.click('[data-pp="train"]');await p.waitForTimeout(100);
ok(/Voir la leçon d'abord/.test(await p.innerText('#prep')),'entraînement : pas de « Voir la leçon d\'abord » pour une notion pas encore apprise');
const before=await p.evaluate(()=>window.__angles.PSget().items.length);
let back=false;
for(let k=0;k<30;k++){const c=await p.evaluate(()=>{const c=window.__angles.cur();return c?{type:c.it.type,ans:c.it.ans,n:(c.it.choices||[]).length,part:c.part||''}:null;});if(!c)break;
  for(let tr=0;tr<2&&!(await p.$('[data-px="next"]'));tr++){
  if(c.type==='num'){await p.fill('#prep-ans',String(c.ans+7));await p.click('[data-px="ok"]');}
  else if(c.type==='choice'){const ch=await p.$(`[data-ch="${(c.ans+1)%c.n}"]:not([disabled])`)||await p.$('[data-ch]:not([disabled])');if(ch)await ch.click();}
  else if(c.type==='order'){for(const i of [1,0,2])await p.click(`[data-or="${i}"]`).catch(()=>{});}
  else {await p.click('[data-px="pdone"]');await p.waitForTimeout(30);await p.click('[data-px="pko"]');}
  await p.waitForTimeout(40);}
  await p.waitForTimeout(40);const t=await p.innerText('#prep');if(/reviendra à la fin/.test(t))back=true;
  const nx=await p.$('[data-px="next"]');if(!nx)break;await nx.click();await p.waitForTimeout(40);}
const after=await p.evaluate(()=>window.__angles.PSget().items.length);
ok(back&&after>before&&after-before<=3,`entraînement : questions ratées qui reviennent ${before} → ${after}, message ${back}`);

console.log(bad.length||errs.length?'ERREURS\n'+[...bad,...errs].join('\n'):`lot 3 : tout est bon (autres raisons justes ${R.alt}, mauvaises raisons expliquées ${R.rw})`);
await b.close();process.exit(bad.length||errs.length?1:0);})();
