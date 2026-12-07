/* Règle n° 1 : l'élève ne se sent jamais nul ni perdu. Garde-fou sur TOUTE l'appli :
   1. chaque question générée (Préparer le contrôle) : chaque mauvais choix a son « pourquoi », 2 indices, une correction ;
   2. chaque question à choix des pas à pas (prêts, exercice sur la figure, Nature) : chaque mauvais choix est expliqué ;
   3. aucun mot dur dans les textes montrés à l'élève (« nul » seulement dans « angle nul ») ;
   4. fin de pas à pas : « Du premier coup » / « Avec un coup de pouce », jamais « raté » ; regarder la réponse avant = coup de pouce. */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:800}})).newPage();
const errs=[],bad=[];p.on('pageerror',e=>errs.push(e.message));const ok=(c,m)=>{if(!c)bad.push(m);};
const url=h=>'file://'+process.cwd()+'/test.html#'+h;
await p.goto(url('somme'));await p.waitForTimeout(300);await p.evaluate(()=>localStorage.setItem('angles-intro','1'));
const HARSH='\\b(Faux|faux|FAUX|raté|Raté|échec|Échec|mauvais élève|nulle?)\\b|Erreur ?!|Non ?!';
const R=await p.evaluate(HARSH=>{const A=window.__angles,H=A.HINT,out={gen:0,steps:0,txt:0,bad:[]},rx=new RegExp(HARSH);
  const plain=t=>String(t||'').replace(/<[^>]+>/g,' ');
  const harsh=(t,w)=>{out.txt++;const s=plain(t).replace(/angles? nuls?|Nul ·|nul, aigu/gi,'');if(rx.test(s))out.bad.push(w+' : mot dur « '+s.match(rx)[0]+' » dans '+s.slice(0,80));};
  /* 1. questions générées */
  for(const [k,g] of Object.entries(A.GENS))for(let i=0;i<200;i++){const it=g(i%2===1);if(!it)continue;for(const x of (it.parts||[it])){out.gen++;
    if(x.type==='choice')(x.choices||[]).forEach((c,j)=>{if(j!==x.ans&&!(x.wrong&&x.wrong[j]))out.bad.push(k+' : choix sans pourquoi « '+plain(c).slice(0,40)+' »');});
    /* toucher les angles : chaque angle qu'on peut toucher à tort a son pourquoi, et il y a au moins une bonne réponse */
    if(x.type==='tap'){if(!x.ans||!x.ans.length)out.bad.push(k+' : toucher sans bonne réponse');const tz=[...x.draw([],false).matchAll(/data-tap="(\d+)"/g)].map(m=>+m[1]);
      tz.forEach(j=>{if(!x.ans.includes(j)&&!(x.why&&x.why[j]))out.bad.push(k+' : angle '+j+' sans pourquoi');});if(!x.ans.every(j=>tz.includes(j)))out.bad.push(k+' : une bonne réponse ne se touche pas');
      Object.values(x.why||{}).forEach(t=>harsh(t,k));}
    if(!x.hints||x.hints.length<2)out.bad.push(k+' : moins de 2 indices');if(!x.sol&&!it.sol)out.bad.push(k+' : pas de correction');
    [x.q,...(x.hints||[]),...(x.wrong||[]),x.sol].forEach(t=>harsh(t,k));}}
  /* 2. questions à choix des pas à pas */
  const has=o=>H[o.toLowerCase()]||H[o.toLowerCase().split(' ')[0]];
  const chk=(s,w)=>{harsh(s.text,w);harsh(s.answer,w);const q=s.q;if(!q)return;out.steps++;['ask','why','help','hint'].forEach(k=>harsh(q[k],w));
    if(q.k==='c'&&q.o.length>2)q.o.forEach((o,k)=>{if(k!==q.a&&!has(o))out.bad.push(w+' : choix « '+o+' » sans explication');});
    if(q.rw)Object.values(q.rw).forEach(t=>harsh(t,w));};
  for(const ls of Object.values(A.BUILTIN))ls.forEach(l=>l.steps.forEach((s,i)=>chk(s,l.id+' étape '+(i+1))));
  for(const id of A.NOTION_ORDER){const m=A.ALL[id];if(!m.geom)continue;const g=m.geom();if(g.msg)continue;const M=A.fxModel(g);
    for(let t=0;t<25;t++){const x=A.fxRandom(M);if(!x)continue;(A.fxLesson(m,M,x.giv,x.find)||[]).forEach(s=>chk(s,id+' exercice'));const r=A.fxRedPick(m,M);if(r)(A.fxRedLesson(m,M,r.giv,r.find)||[]).forEach(s=>chk(s,id+' rédiger'));}}
  if(A.ALL.nature.myLesson)(A.ALL.nature.myLesson()||[]).forEach(s=>chk(s,'nature exercice'));
  Object.values(A.RULE_INTRO).forEach(t=>harsh(t,'règle nouvelle'));Object.values(A.RLOOK||{}).forEach(t=>harsh(t,'regarde plutôt'));
  return out;},HARSH);
ok(!R.bad.length,'règle n° 1 : '+[...new Set(R.bad)].slice(0,10).join(' | '));
ok(R.gen>3000&&R.steps>300,'trop peu testé '+JSON.stringify({gen:R.gen,steps:R.steps}));

/* 4. fin de pas à pas : ce que l'élève a réussi (une erreur, ou regarder la réponse avant = un coup de pouce) */
for(const [mod,plan] of [['complementaires',[[0,0],[0,1]]],['supplementaires',[[1,0],[0,0]]]]){
  await p.goto(url(mod));await p.waitForTimeout(250);
  await p.click(`#m-${mod} button:has-text("Démarrer le pas à pas")`);await p.waitForTimeout(150);
  const Q=await p.evaluate(mod=>window.__angles.BUILTIN[mod][0].steps.map((s,i)=>s.q&&s.q.k==='n'?{i,v:s.q.v,r:s.q.r||null}:null).filter(Boolean),mod);
  if(Q.length<2){bad.push(mod+' : moins de 2 questions à nombre');continue;}
  for(let j=0;j<2;j++){const q=Q[j],[wrong,peek]=plan[j];await p.click(`#ps-${mod} [data-go="${q.i}"]`);await p.waitForTimeout(60);
    if(peek)await p.click(`#ps-${mod} [data-ps="ans"]`);
    if(q.r){await p.click(`#ps-${mod} [data-tk="r"][data-v="${q.r}"]`);await p.waitForTimeout(40);}
    if(wrong){await p.fill(`#ps-${mod} input[data-trin="0"]`,String(q.v+11));await p.click(`#ps-${mod} [data-tk="n"]`);await p.waitForTimeout(40);}
    await p.fill(`#ps-${mod} input[data-trin="0"]`,String(q.v));await p.click(`#ps-${mod} [data-tk="n"]`);await p.waitForTimeout(60);}
  const n=await p.$$eval(`#ps-${mod} .dots button`,x=>x.length);await p.click(`#ps-${mod} [data-go="${n-1}"]`);await p.waitForTimeout(50);
  await p.click(`#ps-${mod} [data-ps="finish"]`);await p.waitForTimeout(100);
  const t=await p.innerText(`#ps-${mod} .fin`);
  ok(/Du premier coup\s*:\s*1\b/.test(t)&&/coup de pouce\s*:\s*1\b/.test(t)&&!/raté|faux/i.test(t),mod+' fin du pas à pas : '+t);}

console.log(bad.length||errs.length?'ERREURS\n'+[...bad,...errs].join('\n'):`règle n° 1 : tout est bon (questions générées ${R.gen}, questions d'étapes ${R.steps}, textes relus ${R.txt})`);
await b.close();process.exit(bad.length||errs.length?1:0);})();
