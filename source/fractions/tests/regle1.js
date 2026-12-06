// Garde-fou de la règle n° 1 (l'élève ne se sent jamais nul ni perdu) sur toute l'appli fractions.
// - chaque mauvaise réponse (Préparer et étapes) dit pourquoi, d'après la réponse donnée ;
// - 3 paliers : piste → « Presque / Coup de pouce » → « Ce n'est pas grave » + la réponse ;
// - chaque mauvais choix a son explication ; la réponse tapée reste dans la case ;
// - aucun mot dur ; jamais de rouge vif ni de réponse barrée.
// Lancer depuis source/fractions : NODE_PATH=$(npm root -g) node tests/regle1.js
const {chromium}=require('playwright');
const path=require('path');
const FILE='file://'+path.resolve(__dirname,'..','atelier-fractions.html');
let fails=0;const bad=m=>{fails++;console.log('ÉCHEC',m);};
const LONG=45,DUR=/Ce n'est pas ça|Ce n'est pas la bonne réponse|Pas encore\.|Pas tout à fait\.|\bnul(le)?\b|Faux !|Faux\.|\bRatée?s?(?![a-zà-ü])|\bPerdu\b|\bc'est pas\b/i;
(async()=>{
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:414,height:896}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
await p.goto(FILE);
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('fr-intro','1');});
await p.reload();await p.waitForTimeout(300);

/* 1. Préparer : 200 questions par compétence, des erreurs plausibles, 3 essais */
const r1=await p.evaluate(LONG=>{const F=window.__fractions,out=[],DUR=/Ce n'est pas ça|Ce n'est pas la bonne réponse|Pas encore\.|Pas tout à fait\.|\bnul(le)?\b|Faux !|Faux\.|\bRatée?s?(?![a-zà-ü])|\bPerdu\b|\bc'est pas\b/i;let n=0;
  const strip=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim();};
  location.hash='#prep';F.buildSession('train');const PS=F.ps();
  const wrongs=it=>{const A=it.ans;
    if(it.type==='num')return [A+1,A*10,A>=1?A-1:A+2,A+0.5].filter(x=>x>=0&&Math.abs(x-A)>1e-9).map(x=>String(Math.round(x*10000)/10000).replace('.',','));
    if(it.type==='frac')return [[A[0]+1,A[1]],[A[0]-1,A[1]],[A[1],A[0]],[A[0],A[1]+1],[A[0]*3+1,A[1]*3]].filter(([x,y])=>y>0&&x*A[1]!==y*A[0]).map(v=>v.map(String));
    if(it.type==='mix')return [[A[0]+1,A[1]],[A[0],(A[1]+1)%it.d],[A[0]+2,(A[1]+1)%it.d]].filter(([x,y])=>!(x===A[0]&&y===A[1])).map(v=>v.map(String));
    if(it.type==='enc')return [[A[0]-it.step,A[1]],[A[0],A[1]+it.step]].map(v=>v.map(x=>String(Math.round(x*10000)/10000).replace('.',',')));
    return [];};
  const words=[];const mots=m=>strip(m).split(' ').filter(Boolean).length;
  const chk=(c,it)=>{n++;
    if(it.type==='choice'){it.choices.forEach((ch,k)=>{if(k!==it.ans&&!(it.wrong&&it.wrong[k]))out.push(`${c.id} : le choix « ${strip(String(ch))} » n'a pas d'explication (${strip(it.q).slice(0,60)})`);});
      // le choix le plus tentant faux : 3 essais au plus, le dernier « Ce n'est pas grave »
      PS.type='train';PS.items=[{cid:c.id,it}];PS.i=0;F.resetQ();const ks=it.choices.map((_,k)=>k).filter(k=>k!==it.ans);const msgs=[];
      for(const k of ks){if(PS.answered)break;F.prepAnswer(k);msgs.push(PS.fb.msg);}
      if(!PS.answered)out.push(`${c.id} : choix, la question n'est pas finie après ${ks.length} erreurs`);
      if(!/^Ce n'est pas grave/.test(msgs[msgs.length-1]))out.push(`${c.id} : choix, dernier message sans « Ce n'est pas grave » : ${strip(msgs[msgs.length-1])}`);
      msgs.forEach(m=>{words.push(mots(m));if(mots(m)>LONG)out.push(`${c.id} : choix, message trop long (${mots(m)} mots) : ${strip(m).slice(0,160)}`);if(DUR.test(strip(m)))out.push(`${c.id} : mot dur « ${strip(m).slice(0,90)} »`);});
      return;}
    for(const w of wrongs(it).slice(0,4)){PS.type='train';PS.items=[{cid:c.id,it}];PS.i=0;F.resetQ();const msgs=[];
      for(let t=0;t<3;t++){F.prepAnswer(w);msgs.push(PS.fb?PS.fb.msg:'');if(t===0&&!PS.answered){const kept=Array.isArray(w)?w:[w,''];if(PS.draft[0]!==kept[0]||(Array.isArray(w)&&PS.draft[1]!==kept[1]))out.push(`${c.id} : la réponse tapée n'est pas gardée dans la case (${JSON.stringify(w)} → ${JSON.stringify(PS.draft)})`);}if(PS.answered)break;}
      const m1=strip(msgs[0]);
      if(!m1||/^Essaie encore/.test(m1))out.push(`${c.id} : 1re erreur sans explication (${JSON.stringify(w)})`);
      msgs.forEach(m=>{words.push(mots(m));if(mots(m)>LONG)out.push(`${c.id} : message trop long (${mots(m)} mots) : ${strip(m).slice(0,120)}`);if(DUR.test(strip(m)))out.push(`${c.id} : mot dur « ${strip(m).slice(0,90)} » (${strip(it.q).slice(0,50)} ← ${JSON.stringify(w)})`);});
      if(msgs.length>1&&strip(msgs[0])===strip(msgs[1]))out.push(`${c.id} : le 2e essai redit mot pour mot le 1er : ${strip(msgs[0]).slice(0,80)}`);
      if(msgs.length!==3||!PS.answered)out.push(`${c.id} : il faut 3 essais avant la correction (${msgs.length}, ${JSON.stringify(w)})`);
      else{if(!/Piste|Coup de pouce|Presque|parts|haut|bas|virgule|unité|trop|près|égal|sauts|compte|Partage|bas|recoupe/i.test(m1))out.push(`${c.id} : 1re erreur sans piste : ${m1.slice(0,100)}`);
        if(!/^Ce n'est pas grave/.test(strip(msgs[2])))out.push(`${c.id} : 3e erreur sans « Ce n'est pas grave » : ${strip(msgs[2]).slice(0,80)}`);}}
  };
  for(const c of F.COMPS)for(let i=0;i<200;i++)chk(c,F.finalize(F.GENS[c.id](i%2===0)));
  // les questions écrites par l'adulte (Préparer, « Question du prof ») : chaque exemple, 40 tirages
  let nc=0;for(const src of F.CALC_EX)for(let t=0;t<40;t++){const r=F.calcItem(src,t*7919+1);if(!r){out.push(`« ${src} » : pas de question`);break;}nc++;chk({id:'prof « '+src+' »'},F.finalize(r.it));}
  // le test de départ : un seul essai, jamais « Ce n'est pas ça »
  const it=F.finalize(F.GENS.f2d(false));PS.type='diag';PS.items=[{cid:'f2d',it}];PS.i=0;F.resetQ();F.prepAnswer(String(it.ans+1));
  if(!PS.answered||!/Ce n'est pas grave : ce test/.test(PS.fb.msg))out.push('test de départ : message après une erreur : '+strip(PS.fb.msg));
    words.sort((a,b)=>a-b);F.buildSession('train');return {out,n,nc,med:words[words.length>>1],max:words[words.length-1]};},LONG);
r1.out.forEach(bad);console.log(`Préparer (${r1.n} questions dont ${r1.nc} écrites par l'adulte ; message : ${r1.med} mots en moyenne, ${r1.max} au plus) :`,r1.out.length?r1.out.length+' problèmes':'OK');

/* 2. Étapes : chaque question vérifiée des pas à pas prêts et « avec ton exemple » */
const r2=await p.evaluate(()=>{const F=window.__fractions,out=[],DUR=/Ce n'est pas ça|Pas encore\.|Pas tout à fait\.|\bnul(le)?\b|Faux !|Faux\.|\bRatée?s?(?![a-zà-ü])|\bPerdu\b|\bc'est pas\b/i;let n=0;
  const strip=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim();};
  const qs=[];for(const k in F.BUILTIN)F.BUILTIN[k].forEach(L=>L.steps.forEach((s,i)=>{if(s.q)qs.push([`${L.id} étape ${i+1}`,s]);}));
  // pas à pas « avec ton exemple » : 60 dessins au hasard par notion (mêmes tirages que repondre.js)
  const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const GEN={parts:()=>{const d=R(2,12);return{d,t:[...Array(d).keys()].filter(()=>Math.random()<.5),shape:['bar','pizza','grid'][R(0,2)]};},
    entiers:()=>{const d=R(2,10);return{d,n:R(1,4*d),packed:true};},
    egales:()=>Math.random()<.5?{sc:'x',a:R(1,6),b:R(2,8),k:R(2,5)}:(()=>{const g=R(2,6),a=R(1,5),bb=R(a+1,8);return{sc:'div',N:a*g,D:bb*g,g};})(),
    carre:()=>({c:R(0,99),b:0,z:Math.random()<.3?R(1,99):0,arr:'cols'}),
    droite:()=>{const d=R(1,10);return{n:R(1,4*d),d};},
    comparer:()=>({a:R(0,12),b:R(1,12),c:R(0,12),e:R(1,12)}),
    quantite:()=>{const b=R(2,10);return{q:b*R(1,12),a:R(1,b),b};},
    ajouter:()=>{const b=R(2,12),k=[1,2,3][R(0,2)],e=Math.random()<.5?b:Math.min(12,b*k);return{a:R(0,b),b,c:R(0,e),e};},
    fois:()=>{if(Math.random()<.5){const b=R(2,12);return{sc:'x',n:R(1,10),a:R(1,b),b,rv:Math.random()<.3};}return{sc:'q',n:R(2,12),m:R(1,10)};}};
  for(const id in GEN)for(let t=0;t<60;t++){const m=F.ALL[id];let g,s0;try{m.setState(GEN[id]());s0=m.getState();g=F.GENPS[id](JSON.parse(JSON.stringify(s0)));}catch(e){out.push(`GENPS.${id} plante : ${e.message}`);continue;}
    if(g&&g.steps)g.steps.forEach((s,i)=>{if(s.q)qs.push([`GENPS.${id} ${JSON.stringify(s0)} étape ${i+1}`,s]);});}
  for(const [w,s] of qs){const q=s.q;n++;
    if(q.k==='c'){q.o.forEach((o,k)=>{if(k!==q.a&&!(q.why&&q.why[k]))out.push(`${w} : le choix « ${o} » n'a pas d'explication`);});continue;}
    let m=null;
    if(q.k==='n'){const x=q.v+1;const t=(q.traps||[]).find(([v])=>Math.abs(v-x)<1e-9);m=t?t[1]:F.whyNum(q.v,x).msg;}
    if(q.k==='f'){const t=(q.traps||[]).find(([a,c])=>a===q.n+1&&c===q.d);m=t?t[2]:F.whyFrac(q.n,q.d,q.n+1,q.d).msg;if(q.n>0)m+=' '+F.whyFrac(q.n,q.d,q.n-1,q.d).msg;}
    if(q.k==='mix'){m=F.whyMix(q.q,q.r,q.d,q.q+1,q.r).msg;if(q.r>0)m+=' '+F.whyMix(q.q,q.r,q.d,q.q,q.r-1).msg;}
    if(m!=null&&(!m||DUR.test(strip(m))))out.push(`${w} : message d'erreur vide ou dur : ${m}`);
    if(m!=null){const p1=F.palier(1,m,false,q.hints,0),p2=F.palier(2,m,true,q.hints,0),p3=F.palier(3,m,false,q.hints,0);if(!/^Ce n'est pas grave/.test(p3))out.push(`${w} : 3e palier sans « Ce n'est pas grave »`);
      if(strip(p1)===strip(p2))out.push(`${w} : le 2e essai redit mot pour mot le 1er`);}}
  // textes des pas à pas prêts : aucun mot dur
  for(const k in F.BUILTIN)F.BUILTIN[k].forEach(L=>L.steps.forEach((s,i)=>{const t=strip(s.text+' '+(s.answer||''));if(DUR.test(t))out.push(`${L.id} étape ${i+1} : mot dur « ${t.match(DUR)[0]} »`);}));
  return {out,n};});
r2.out.forEach(bad);console.log(`Étapes (${r2.n} questions vérifiées) :`,r2.out.length?r2.out.length+' problèmes':'OK');

/* 3. Styles : jamais de rouge vif ni de réponse barrée pour une réponse pas encore juste */
const r3=await p.evaluate(()=>{const out=[],red='rgb(196, 43, 43)';const host=document.createElement('div');document.body.appendChild(host);
  host.innerHTML='<div class="try"><button class="btn bad">x</button><input class="ansin bad"><p class="try-msg">m</p></div><p class="res bad">m</p><button class="btn choice wrong">c</button><p class="cta-msg">c</p><p class="free-msg bad">f</p>';
  for(const el of host.querySelectorAll('*')){const cs=getComputedStyle(el);const nm=el.className;
    if(cs.color===red)out.push(`${nm} : texte en rouge`);if(cs.borderTopColor===red||cs.borderLeftColor===red)out.push(`${nm} : bord rouge`);if(/line-through/.test(cs.textDecorationLine))out.push(`${nm} : barré`);
    if(/rgba?\(196, 43, 43/.test(cs.backgroundColor))out.push(`${nm} : fond rouge`);}
  host.remove();return out;});
r3.forEach(bad);console.log('Styles (pas de rouge, pas barré) :',r3.length?'erreurs':'OK');

errs.forEach(e=>bad('erreur JS : '+e));
await b.close();
console.log(fails?`${fails} ÉCHEC(S)`:'RÈGLE N° 1 : TOUT EST OK');process.exit(fails?1:0);
})();
