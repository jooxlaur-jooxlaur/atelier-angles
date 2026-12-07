/* Automatismes du prof du 7 décembre : 17/3 = 15/3 + 2/3 = 5 + 2/3 ; 20/5 = 4 ; 5/15 = 1/3 (÷5) ≃ 0,33 ; 13/2 = 12/2 + 1/2 = 6 + 1/2 = 6,5 ; 13 ÷ 2 = 6,5.
   1. Fraction ⇄ décimal : simplifier d'abord une fraction non décimale, puis une valeur approchée (arrondi au centième, ≃) ; l'autre chemin du prof.
   2. « Les calculs du prof » : 5/15 ≃ ? (au dixième…), réponse en coupant acceptée (« Ça marche aussi »).
   3. Les fractions du prof passent dans les dessins (Plus grand que 1, Fraction ⇄ décimal : jusqu'à 10 tablettes), rien ne déborde. */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const bad=[],errs=[];const ok=(c,m)=>{if(!c)bad.push(m);};
for(const w of [320,414]){const p=await b.newPage({viewport:{width:w,height:896}});p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts/,r=>r.abort());
await p.goto('file://'+path.resolve('atelier-fractions.html'));await p.evaluate(()=>{localStorage.clear();localStorage.setItem('fr-intro','1');});await p.reload();await p.waitForTimeout(300);
if(w===320){
/* 1. Les étapes */
const S=await p.evaluate(()=>{const F=window.__fractions,t=(n,d)=>F.f2dSteps(n,d).map(x=>x.h+" : "+x.b.replace(/<\/?[a-z][^>]*>/gi," ").replace(/\s+/g," ")),o={};
  o.a=t(5,15);o.b=t(17,3);o.c=t(13,2);o.d=t(2,3);o.e=t(20,5);o.f=t(1,3);return o;});
const J=a=>a.join(" | ");
ok(S.a.some(x=>/^D'abord, on simplifie/.test(x)&&/÷ ?5/.test(x)),'5/15 : simplifier d\'abord par 5 : '+J(S.a));
ok(/Une valeur approchée/.test(J(S.a))&&/5 15 = 1 3 ≃ 0,33/.test(J(S.a)),'5/15 = 1/3 ≃ 0,33 : '+J(S.a));
ok(/17 3 = 15 3 \+ 2 3 = 5 \+ 2 3/.test(J(S.b))&&/≃ 5,67/.test(J(S.b))&&/5 ou plus/.test(J(S.b)),'17/3 = 15/3 + 2/3 = 5 + 2/3 ≃ 5,67 : '+J(S.b));
ok(/13 2 = 12 2 \+ 1 2 = 6 \+ 1 2 = 6,5/.test(J(S.c))&&/13 ÷ 2 = 6,5/.test(J(S.c)),'13/2 : chemin du prof et 13 ÷ 2 : '+J(S.c));
ok(/≃ 0,67/.test(J(S.d))&&!/simplifie/.test(J(S.d)),'2/3 ≃ 0,67, rien à simplifier : '+J(S.d));
ok(/20 ÷ 5 = 4/.test(J(S.e)),'20/5 = 20 ÷ 5 = 4 : '+J(S.e));
ok(/moins de 5, on garde/.test(J(S.f))&&/≃ 0,33/.test(J(S.f)),'1/3 ≃ 0,33 : '+J(S.f));
/* 2. Les calculs du prof : ≃ */
const C=await p.evaluate(()=>{const F=window.__fractions,r={};
  for(const l of ["5/15 ≃ ?","2/3 ≈ ? au dixième","13 ÷ 2 ≃ ?","valeur approchée de 25/7","1/2 ≃ ?","5/15 = ?","17/3 ≃ ? à l'unité"]){const x=F.parseCalc(l);r[l]=x.err?{err:x.err}:{q:x.it.q.replace(/<\/?[a-z][^>]*>/gi,""),ans:x.it.ans,alts:(x.it.alts||[]).map(a=>a[0])};}return r;});
ok(C["5/15 ≃ ?"].ans===0.33&&/au centième/.test(C["5/15 ≃ ?"].q),'5/15 ≃ ? : '+JSON.stringify(C["5/15 ≃ ?"]));
ok(C["2/3 ≈ ? au dixième"].ans===0.7&&C["2/3 ≈ ? au dixième"].alts[0]===0.6,'2/3 au dixième : 0,7 (0,6 marche aussi) : '+JSON.stringify(C["2/3 ≈ ? au dixième"]));
ok(C["13 ÷ 2 ≃ ?"].err&&/exactement|juste/.test(C["13 ÷ 2 ≃ ?"].err),'13 ÷ 2 tombe pile : '+JSON.stringify(C["13 ÷ 2 ≃ ?"]));
ok(C["valeur approchée de 25/7"].ans===3.57,'25/7 ≃ 3,57 (exemple d\'eduscol) : '+JSON.stringify(C["valeur approchée de 25/7"]));
ok(C["1/2 ≃ ?"].err,'1/2 ≃ ? : pile');ok(/5\/15 ≃ \?/.test(C["5/15 = ?"].err||""),'5/15 = ? propose ≃ : '+JSON.stringify(C["5/15 = ?"]));
ok(C["17/3 ≃ ? à l'unité"].ans===6,'17/3 à l\'unité : 6 : '+JSON.stringify(C["17/3 ≃ ? à l'unité"]));
/* réponse en coupant acceptée, arrondi juste, mauvaise réponse expliquée */
const A=await p.evaluate(()=>{const F=window.__fractions,out=[];
  for(const [l,v] of [["2/3 ≃ ?","0,66"],["2/3 ≃ ?","0,67"],["2/3 ≃ ?","2,3"],["2/3 ≃ ?","0,667"]]){const it=F.parseCalc(l).it;F.buildSession("train","f2d");const P=F.ps();P.items=[{cid:"f2d",it}];P.i=0;F.resetQ();F.prepAnswer(v);F.renderPrep();
    out.push({v,ok:P.fb.ok,msg:P.fb.msg||"",scr:document.querySelector('#prep .res')?document.querySelector('#prep .res').innerText:""});}return out;});
ok(A[0].ok&&/Ça marche aussi/.test(A[0].scr)&&/0,67/.test(A[0].scr),'0,66 accepté (en coupant) : '+JSON.stringify(A[0]));
ok(A[1].ok&&!/Ça marche aussi/.test(A[1].scr),'0,67 juste : '+JSON.stringify(A[1]));
ok(!A[2].ok&&/division 2 ÷ 3/.test(A[2].msg),'2,3 expliqué : '+JSON.stringify(A[2]));ok(!A[3].ok&&/trop précis/.test(A[3].msg),'0,667 expliqué : '+JSON.stringify(A[3]));
/* l'entraînement propose aussi des valeurs approchées, chacune avec sa correction */
const G=await p.evaluate(()=>{const F=window.__fractions;let n=0,bad=[];for(let k=0;k<600;k++){const it=F.genItem("f2d",k%2===0).it;if(!/≃/.test(it.q))continue;n++;
  if(!/≃/.test(it.sol)||!it.hints.length||!(Math.abs(it.ans*100-Math.round(it.ans*100))<1e-6))bad.push(it.q);}return {n,bad};});
ok(G.n>=40&&!G.bad.length,'valeurs approchées à l\'entraînement : '+JSON.stringify(G).slice(0,200));
}
/* 3. Les fractions du prof passent dans les dessins, rien ne déborde */
for(const [id,x] of [["entiers","17/3"],["entiers","13/2"],["entiers","100/10"],["convert","5/15"],["convert","13/2"],["convert","17/3"],["convert","9,5"]]){
  await p.evaluate(id=>location.hash='#'+id,id);await p.waitForTimeout(250);
  const r=await p.evaluate(([id,x])=>window.__fractions.applyFree(id,x),[id,x]);ok(r,`${id} ${x} refusé`);await p.waitForTimeout(150);
  if(id==="entiers"){await p.click(`#un-${id} button:nth-child(2)`);await p.waitForTimeout(2100);}
  else for(let i=0;i<12;i++){const n=p.locator(`#m-${id} [data-act="next"]`);if(!await n.count())break;await n.click();await p.waitForTimeout(40);}
  const g=await p.evaluate(id=>{const s=document.querySelector(`#m-${id} svg`),vb=s.viewBox.baseVal,o=[];s.querySelectorAll('rect').forEach(r=>{const b=r.getBBox();if(b.width>3&&(b.y<-1||b.y+b.height>vb.height+1||b.x<-1||b.x+b.width>vb.width+1))o.push([b.x,b.y,b.width,b.height].map(Math.round).join(","));});
    const hs=[...s.querySelectorAll('rect.unit')].map(r=>r.getBBox().height);return {o,minH:hs.length?Math.min(...hs):99,ov:document.documentElement.scrollWidth>innerWidth};},id);
  ok(!g.o.length,`${w} ${id} ${x} : dessin hors cadre ${g.o.slice(0,3)}`);ok(!g.ov,`${w} ${id} ${x} : la page déborde`);ok(g.minH>=20,`${w} ${id} ${x} : tablettes trop fines (${g.minH})`);}
await p.close();}
ok(!errs.length,'erreurs JS : '+errs.join(' | '));
console.log(bad.length?'ÉCHEC\n- '+bad.join('\n- '):'valeurs approchées et fractions du prof : tout est bon');await b.close();process.exit(bad.length?1:0);})();
