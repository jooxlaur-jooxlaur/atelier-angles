// L'élève répond dans l'étape (fractions) : chaque question vérifiée est juste (calculs refaits ici, en fractions exactes),
// les messages respectent la règle « cerveau fatigué », l'écran marche (nombre, fraction, unités + fraction, choix, droite, colorier),
// et « Explique-moi avec ces nombres » ouvre le bon pas à pas, avec les nombres de la question.
// Lancer depuis source/fractions : node tests/repondre.js
const {chromium}=require('playwright');const path=require('path');
const FILE='file://'+path.resolve(__dirname,'..','atelier-fractions.html');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
await p.goto(FILE);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('fr-intro','1');});await p.reload();await p.waitForTimeout(300);
const issues=[];
/* 1. Les questions : justes, cohérentes avec la réponse écrite, messages courts */
const r=await p.evaluate(()=>{const A=window.__fractions,out=[],cl=s=>String(s||'').replace(/\[(\d+)\/(\d+)\]/g,'$1/$2').replace(/\*\*/g,''),W=s=>cl(s).split(/\s+/).filter(w=>/[A-Za-zÀ-ÿ0-9]/.test(w)).length;
  const gcd=(a,b)=>b?gcd(b,a%b):a,fm=x=>String(Math.round(x*1e6)/1e6).replace('.',',');
  const court=(z,w)=>{if(!z)return;if(/undefined|NaN|null|\[object/.test(z))out.push(`${w} : texte cassé ${z}`);const S=A.sentLines(z);if(W(z)>32||S.length>4||Math.max(...S.map(W))>20)out.push(`${w} : trop long : ${cl(z)}`);};
  const chkQ=(q,w)=>{if(!q)return;
    for(const t of q.traps||[]){court(t[t.length-1],w+' piège');
      if(q.k==='n'&&Math.abs(t[0]-q.v)<1e-9)out.push(`${w} : piège = bonne réponse`);
      if(q.k==='f'&&(t[0]*q.d===t[1]*q.n&&(q.eq||t[0]===q.n)))out.push(`${w} : piège = bonne réponse`);}
    for(const h of q.hints||[])court(h,w+' indice');if(q.alt)court(q.alt,w+' alt');
    if(q.k==='c'&&!(q.a>=0&&q.a<q.o.length))out.push(`${w} : choix juste hors liste`);};
  let nb=0;
  for(const ps of Object.values(A.BUILTIN))for(const P of ps)P.steps.forEach((s,i)=>{const q=s.q,w=`${P.id} étape ${i+1}`;
    if(!q){if(s.answer&&/\?\s*$|Combien|Quel|écris/i.test(s.text)&&!/Lis-la|ce qui a changé/i.test(s.text))out.push(`${w} : question sans réponse vérifiée : ${s.text}`);return;}nb++;chkQ(q,w);
    const ans=cl(s.answer);
    if(q.k==='n'&&!new RegExp('(^|[^\\d,])'+fm(q.v).replace(',','\\,')+'([^\\d,]|$)').test(ans))out.push(`${w} : ${fm(q.v)} absent de « ${ans} »`);
    if(q.k==='f'&&!ans.includes(q.n+'/'+q.d))out.push(`${w} : ${q.n}/${q.d} absent de « ${ans} »`);
    if(q.k==='mix'&&!ans.includes(`${q.q} + ${q.r}/${q.d}`))out.push(`${w} : ${q.q} + ${q.r}/${q.d} absent`);
    if(q.k==='c'){const o=cl(q.o[q.a]).replace('Autant','=');if(!ans.includes(o)&&!ans.toLowerCase().startsWith(o.toLowerCase())&&!(o==='='&&/Égales|autant/i.test(ans))&&!(/huitièmes/.test(o)&&ans.includes('6 > 5')))out.push(`${w} : choix « ${o} » pas dans « ${ans} »`);}
    if(q.k==='line'&&Math.abs(q.v-s.state.n/s.state.d)>1e-9)out.push(`${w} : point ${q.v} ≠ ${s.state.n}/${s.state.d}`);
  });
  /* calculs refaits indépendamment pour les questions prêtes qui en ont un */
  const BQ=(id,i)=>{for(const ps of Object.values(A.BUILTIN))for(const P of ps)if(P.id===id)return P.steps[i].q;};
  const exp=[['b-ent1',7,5/2],['b-ent1',8,6/2],['b-ent1',11,6/3],['b-ent1',12,8/8],['b-eg1',2,2*5],['b-eg1',3,1*5],['b-eg1',6,100/4],['b-eg1',9,3*100/4],['b-car1',5,100/2],['b-car1',7,3*100/4],['b-car2',5,1/8],['b-car2',11,1/16],['b-conv1',7,10/2],['b-conv3',6,10/8],['b-dr1',3,5/2],['b-qte1',3,12/3*2]];
  for(const [id,i,v] of exp){const q=BQ(id,i);if(!q||Math.abs(q.v-v)>1e-9)out.push(`${id} étape ${i+1} : ${q&&q.v} ≠ ${v}`);}
  {const q=BQ('b-ent1',13);if(q.q*q.d+q.r!==7||q.d!==4||q.r>=q.d)out.push('7/4 = 1 + 3/4 faux');}
  {const q=BQ('b-add1',4);if(q.n*5!==(3+4)*q.d)out.push('3/5 + 4/5 faux');}
  {const q=BQ('b-eg2',3);if(q.n*10!==5*q.d||gcd(q.n,q.d)!==1)out.push('5/10 simplifié faux');}
  {const q=BQ('b-conv2',5);if(q.n*10!==5*q.d)out.push('0,5 en fraction faux');}
  {const q=BQ('b-cmp1',6);if(!(7/12<9/8)||q.a!==0)out.push('7/12 < 9/8 faux');}
  {const q=BQ('b-cmp1',5);if(1*8!==4*2||q.a!==1)out.push('1/2 = 4/8 faux');}
  /* multiplication : n × a/b = na/b, n × ? = m → m/n (calculs refaits) */
  {const q=BQ('b-fois1',2);if(q.v!==5*3)out.push('5 × 3/5 : 15 cinquièmes faux');}
  {const q=BQ('b-fois1',3);if(q.v*5!==5*3)out.push('15/5 = 3 faux');}
  {const q=BQ('b-fois1',5);if(q.n*3!==4*2*q.d)out.push('4 × 2/3 faux');}
  {const q=BQ('b-fois1',6);if((q.q*q.d+q.r)*3!==4*2*q.d||q.r>=q.d)out.push('8/3 = 2 + 2/3 faux');}
  {const q=BQ('b-fois2',3);if(q.v!==3)out.push('part d\'un enfant faux');}
  {const q=BQ('b-fois2',5);if(4*q.n!==3*q.d)out.push('4 × ? = 3 faux');}
  /* le texte final dit le bon résultat */
  for(let n=1;n<=10;n++)for(let b=2;b<=12;b++)for(let a=1;a<=b;a++){const g=A.GENPS.fois({sc:'x',n,a,b,rv:false}),z=cl(g.steps[g.steps.length-1].text),N=n*a,k=Math.floor(N/b),r=N%b;
    const want=N<b?`= ${N}/${b}`:r?`= ${N}/${b} = ${k} + ${r}/${b}`:`= ${N}/${b} = ${k}`;if(!z.includes(want))out.push(`fois ${n}×${a}/${b} : « ${want} » absent de ${z}`);
    const gg=gcd(N,b);if(r&&gg>1&&!z.includes(`${N}/${b} = ${N/gg}/${b/gg}`))out.push(`fois ${n}×${a}/${b} : simplification absente`);}
  for(let n=2;n<=12;n++)for(let M=1;M<=10;M++){const g=A.GENPS.fois({sc:'q',n,m:M}),z=cl(g.steps[g.steps.length-1].text);if(!z.includes(`${n} × ${M}/${n} = ${n*M}/${n} = ${M}`))out.push(`fois ${n}×?=${M} : vérification absente`);}
  /* pas à pas « avec ton exemple » : sur beaucoup de dessins, chaque question refaite en fractions exactes */
  const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));let ng=0;
  const GEN={parts:()=>{const d=R(2,12);return{d,t:[...Array(d).keys()].filter(()=>Math.random()<.5),shape:['bar','pizza','grid'][R(0,2)]};},
    entiers:()=>{const d=R(2,10);return{d,n:R(1,4*d),packed:true};},
    egales:()=>Math.random()<.5?{sc:'x',a:R(1,6),b:R(2,8),k:R(2,5)}:(()=>{const g=R(2,6),a=R(1,5),bb=R(a+1,8);return{sc:'div',N:a*g,D:bb*g,g};})(),
    carre:()=>({c:R(0,99),b:0,z:Math.random()<.3?R(1,99):0,arr:'cols'}),
    droite:()=>{const d=R(1,10);return{n:R(1,4*d),d};},
    comparer:()=>({a:R(0,12),b:R(1,12),c:R(0,12),e:R(1,12)}),
    quantite:()=>{const b=R(2,10);return{q:b*R(1,12),a:R(1,b),b};},
    ajouter:()=>{const b=R(2,12),k=[1,2,3][R(0,2)],e=Math.random()<.5?b:Math.min(12,b*k);return{a:R(0,b),b,c:R(0,e),e};},
    fois:()=>{if(Math.random()<.5){const b=R(2,12);return{sc:'x',n:R(1,10),a:R(1,b),b,rv:Math.random()<.3};}return{sc:'q',n:R(2,12),m:R(1,10)};}};
  for(const id of Object.keys(GEN))for(let t=0;t<120;t++){const m=A.ALL[id];m.setState(GEN[id]());const s=m.getState(),g=A.GENPS[id](JSON.parse(JSON.stringify(s)));if(!g||typeof g==='string')continue;
    g.steps.forEach((st,i)=>{const q=st.q,w=`${id} ${JSON.stringify(s)} étape ${i+1}`;court(st.text,w);court(st.answer,w);if(!q)return;ng++;chkQ(q,w);
      if(id==='parts'){const n=s.t.length;if(q.k==='paint'&&(q.n!==n||q.d!==s.d))out.push(w+' : colorier faux');if(q.k==='f'&&(q.n!==n||q.d!==s.d))out.push(w+' : lecture fausse');}
      if(id==='entiers'){const {n,d}=s;if(q.k==='c'&&q.a!==(n<d?0:n===d?1:2))out.push(w+' : < 1 faux');if(q.k==='n'&&!/virgule|=\s*\?/.test(st.text)&&q.v!==(n===d?1:Math.floor(n/d)))out.push(w+' : tablettes pleines fausses');if(q.k==='n'&&/=\s*\?$/.test(cl(st.text))&&Math.abs(q.v-n/d)>1e-9)out.push(w+' : décimal faux');}
      if(id==='egales'){if(s.sc==='div'){const ok=[s.D/s.g,s.N/s.g];if(!ok.includes(q.v)||!Number.isInteger(q.v))out.push(w+' : simplification fausse');}else if(![s.b*s.k,s.a*s.k].includes(q.v))out.push(w+' : recoupage faux');}
      if(id==='carre'&&Math.abs(q.v-(s.c*100+s.z)/10000)>1e-12)out.push(w+' : nombre du carré faux');
      if(id==='droite'&&Math.abs(q.v-s.n/s.d)>1e-12)out.push(w+' : point faux');
      if(id==='comparer'){const L=s.a*s.e,Rr=s.c*s.b,sg=L<Rr?0:L===Rr?1:2;if(q.a!==sg)out.push(w+' : signe faux');}
      if(id==='quantite'){const per=s.q/s.b;if(![per,s.a*per].includes(q.v))out.push(w+' : quantité fausse');}
      if(id==='ajouter'){if(q.n*s.b*s.e!==(s.a*s.e+s.c*s.b)*q.d)out.push(w+` : addition fausse ${q.n}/${q.d}`);}
      if(id==='fois'&&s.sc==='x'){const N=s.n*s.a;if(q.k==='c'&&q.a!==(N<s.b?0:N===s.b?1:2))out.push(w+' : devine faux');if(q.k==='n'&&q.lab==='Parts coloriées'&&q.v!==N)out.push(w+' : parts fausses');if(q.k==='n'&&q.lab==='Tablettes pleines'&&q.v!==Math.floor(N/s.b))out.push(w+' : tablettes fausses');
        if(q.k==='f'&&(q.n!==N||q.d!==s.b))out.push(w+` : produit faux ${q.n}/${q.d}`);if(q.k==='n'&&!['Parts coloriées','Tablettes pleines'].includes(q.lab))out.push(w+' : question inconnue');}
      if(id==='fois'&&s.sc==='q'){const {n,m:M}=s;if(q.k==='f'&&(q.n!==M||q.d!==n||M%n===0))out.push(w+' : quotient faux');if(q.k==='n'&&q.v!==M&&q.v*n!==M)out.push(w+' : nombre faux');if(q.k==='n'&&q.v!==M&&!/cherché/.test(st.text))out.push(w+' : question mal placée');}
    });}
  /* Explique-moi : la question et le pas à pas parlent des mêmes nombres */
  let nx=0,nok=0;
  for(const cid of Object.keys(A.GENS))for(let t=0;t<40;t++){let it;try{it=A.GENS[cid](Math.random()<.5);}catch(e){continue;}if(!it||typeof it!=='object'||!it.ex)continue;nx++;
    if(!A.exOK(it.ex))continue;nok++;const {tab,st}=it.ex,w=`explique ${cid} ${JSON.stringify(st)}`;
    if(tab==='parts'&&it.type==='frac'&&(it.ans[0]!==st.t.length||it.ans[1]!==st.d))out.push(w+' : pas la même fraction');
    if(tab==='quantite'&&it.type==='num'&&Math.abs(it.ans-st.a*st.q/st.b)>1e-9&&!/plus grand|%/.test(it.q))out.push(w+` : ${it.ans} ≠ ${st.a}/${st.b} de ${st.q}`);
    if(tab==='ajouter'&&it.type==='frac'&&it.ans[0]*st.b*st.e!==(st.a*st.e+st.c*st.b)*it.ans[1])out.push(w+' : pas la même addition');
    if(tab==='comparer'&&it.type==='choice'){const L=st.a*st.e,Rr=st.c*st.b,sg=L<Rr?'<':L===Rr?'=':'>';if(!String(it.choices[it.ans]).includes(sg))out.push(w+' : pas le même signe');}
    if(tab==='egales'&&st.sc==='x'&&it.type==='num'&&![st.a*st.k,st.b*st.k].includes(it.ans))out.push(w+` : ${it.ans} pas dans ${st.a}/${st.b} ×${st.k}`);
    if(tab==='egales'&&st.sc==='div'&&it.type==='num'&&![st.N/st.g,st.D/st.g].includes(it.ans))out.push(w+` : ${it.ans} pas dans ${st.N}/${st.D} ÷${st.g}`);
    if(tab==='fois'){const v=it.type==='frac'?it.ans[0]/it.ans[1]:it.vis&&it.vis.k==='t'?it.ans/it.vis.d:it.ans,want=st.sc==='x'?st.n*st.a/st.b:st.m/st.n;if(typeof v!=='number'||Math.abs(v-want)>1e-9)out.push(w+` : réponse ${JSON.stringify(it.ans)} ≠ ${want}`);}
    if(tab==='entiers'&&it.type==='num'&&it.cid==='unite'&&Math.abs(it.ans-st.n/st.d)>1e-9)out.push(w+' : pas la même division');
  }
  if(!A.cleanQ({k:'f',n:3,d:4}).q||A.cleanQ({k:'f',n:3,d:0}).q||!A.cleanQ({k:'paint',n:2,d:5}).q||A.cleanQ({k:'paint',n:6,d:5}).q)out.push('cleanQ : mauvais tri');
  return{out,nb,ng,nx,nok};});
issues.push(...r.out);console.log('questions prêtes',r.nb,'· questions « avec ton exemple »',r.ng,'· explique-moi',r.nok,'/',r.nx);
if(r.nok<20)issues.push('Explique-moi : trop peu de questions l\'ont ('+r.nok+')');

/* 2. Écran */
const start=async(id,pid,i,st)=>{await p.goto(FILE+'#'+id);await p.waitForTimeout(150);
  await p.evaluate(([id,pid,i,st])=>{const A=window.__fractions;if(st){A.ALL[id].setState(st);A.ALL[id].render();}const s=document.querySelector(`#cta-${id} [data-psel]`);if(s){s.value=pid;s.dispatchEvent(new Event('change',{bubbles:true}));}
    document.querySelector(`#cta-${id} [data-ps="start"]`).click();if(i)document.querySelector(`#ps-${id} .dots [data-go="${i}"]`).click();},[id,pid,i,st]);};
const msg=id=>p.evaluate(id=>{const e=document.querySelector(`#ps-${id} .try-msg`);return e?e.innerText.replace(/\s+/g,' '):'';},id);
// fraction lue : 1/2 accepté (égal), piège des parts blanches
await start('parts','b-parts1',4);
await p.fill('#ps-parts input[data-trin="0"]','2');await p.fill('#ps-parts input[data-trin="1"]','2');await p.click('#ps-parts [data-tk="n"]');if(!/toutes les parts/.test(await msg('parts')))issues.push('piège 2/2 : '+await msg('parts'));
await p.fill('#ps-parts input[data-trin="0"]','1');await p.fill('#ps-parts input[data-trin="1"]','2');await p.click('#ps-parts [data-tk="n"]');if(!/Juste/.test(await msg('parts')))issues.push('1/2 = 2/4 refusé : '+await msg('parts'));
// unités + fraction
await start('entiers','b-ent1',13);
await p.fill('#ps-entiers input[data-trin="0"]','0');await p.fill('#ps-entiers input[data-trin="1"]','7');await p.click('#ps-entiers [data-tk="n"]');if(!/sors encore/.test(await msg('entiers')))issues.push('0 + 7/4 : '+await msg('entiers'));
await p.fill('#ps-entiers input[data-trin="0"]','1');await p.fill('#ps-entiers input[data-trin="1"]','3');await p.click('#ps-entiers [data-tk="n"]');if(!/Juste/.test(await msg('entiers')))issues.push('1 + 3/4 : '+await msg('entiers'));
// nombre décimal avec virgule, piège
await start('carre','b-car2',5);
await p.fill('#ps-carre input[data-trin="0"]','125');await p.keyboard.press('Enter');if(!/virgule/.test(await msg('carre')))issues.push('125 : '+await msg('carre'));
await p.fill('#ps-carre input[data-trin="0"]','0,125');await p.keyboard.press('Enter');if(!/Juste/.test(await msg('carre')))issues.push('0,125 : '+await msg('carre'));
// choix
await start('comparer','b-cmp1',6);
await p.click('#ps-comparer [data-tk="c"][data-v="2"]');await p.click('#ps-comparer [data-tk="c"][data-v="1"]');if(!/C'est/.test(await msg('comparer'))||!(await p.$('#ps-comparer .answer')))issues.push('2 erreurs de choix : réponse non montrée');
// droite : toucher puis vérifier
await start('droite','b-dr1',9);
const lineOk=await p.evaluate(()=>{const m=window.__fractions.ALL.droite,s=m.st;s.g=0.75;m.render();document.querySelector('#ps-droite [data-tk="look"]').click();return document.querySelector('#ps-droite .try-msg').innerText;});
if(!/Exactement/.test(lineOk))issues.push('droite 0,75 : '+lineOk);
// colorier soi-même (avec ton exemple)
await p.goto(FILE+'#parts');await p.waitForTimeout(150);
await p.evaluate(()=>{const A=window.__fractions,m=A.ALL.parts;m.setState({d:5,t:[0,1,2],shape:'bar'});m.render();const s=document.querySelector('#cta-parts [data-psel]');s.value='me';s.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#cta-parts [data-ps="start"]').click();document.querySelector('#ps-parts .dots [data-go="2"]').click();});
const pt=await p.evaluate(()=>{const A=window.__fractions,m=A.ALL.parts,out=[];const tap=i=>{const h=document.querySelector(`#sv-parts [data-hit="p"][data-i="${i}"]`);h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:0,clientY:0}));};
  if(m.st.t.length)out.push('le dessin à colorier n\'est pas vide');tap(0);tap(3);document.querySelector('#ps-parts [data-tk="look"]').click();out.push(document.querySelector('#ps-parts .try-msg').innerText);
  tap(4);document.querySelector('#ps-parts [data-tk="look"]').click();out.push(document.querySelector('#ps-parts .try-msg').innerText);return out;});
if(!/Il en faut 3/.test(pt[0]+pt[1]))issues.push('colorier 2 parts : '+pt.join(' | '));if(!/Oui\s:\s3 parts sur 5/.test(pt.join(' ')))issues.push('colorier 3 parts : '+pt.join(' | '));
// réglage éteint
await p.evaluate(()=>document.getElementById('tryon').click());if(await p.$('#ps-parts .try'))issues.push('réglage éteint : la case reste');await p.evaluate(()=>document.getElementById('tryon').click());

/* 3. Explique-moi depuis une question d'entraînement */
await p.goto(FILE+'#prep');await p.waitForTimeout(200);
const ex=await p.evaluate(async()=>{const A=window.__fractions;
  for(let t=0;t<60;t++){let it=A.GENS.quantite(false);if(it&&it.ex&&A.exOK(it.ex)&&it.type==='num')return it.ex;}return null;});
if(!ex)issues.push('pas de question « fraction d\'une quantité » à expliquer');
else{await p.evaluate(ex=>window.__fractions.explain(ex),ex);await p.waitForTimeout(400);
  const got=await p.evaluate(()=>{const A=window.__fractions;return{hash:location.hash,mod:A.LS.mod,pid:A.LS.pid,st:A.ALL.quantite.st};});
  if(got.hash!=='#quantite'||got.mod!=='quantite'||got.pid!=='me'||got.st.q!==ex.st.q||got.st.b!==ex.st.b)issues.push('Explique-moi : '+JSON.stringify(got));}

/* 4. Le tableau à remplir : chaque chiffre vérifié (tous les exemples exacts, bas 2 à 16), message pour « les parts » */
await p.goto(FILE+'#tableau');await p.waitForTimeout(200);
const tb=await p.evaluate(()=>{const A=window.__fractions,m=A.ALL.tableau,out=[];let n=0;
  for(let d=2;d<=16;d++)for(let k=1;k<=3*d;k++){const st=A.tabSteps(k,d),D=A.tabDigits(k,d);
    st.forEach((x,i)=>{if(!i||!x.q)return;m.set({n:k,d,i,c:[]});const inp=document.querySelector('#ro-tableau [data-tin]');
      const want=x.v.nc===0?D.q:x.v.nc>0?D.dig[x.v.nc-1]:x.sh==='Lire'?k/d:null;if(want==null){if(inp)out.push(`${k}/${d} étape ${i+1} : case sans réponse`);return;}
      if(!inp){out.push(`${k}/${d} étape ${i+1} : pas de case`);return;}n++;
      /* la valeur attendue = calcul refait : le chiffre de la division posée */
      if(x.v.nc>0){const exp=Math.floor(((k%d)*10**x.v.nc)/d)%10;if(exp!==want)out.push(`${k}/${d} : chiffre ${want} ≠ ${exp}`);}
      if(x.v.nc===0&&want!==Math.floor(k/d))out.push(`${k}/${d} : unités fausses`);
      if(n%7===0){inp.value=String(want).replace('.',',');document.querySelector('#ro-tableau [data-act="tchk"]').click();const msg=document.querySelector('#ro-tableau .try-msg');if(!msg||!/Juste/.test(msg.innerText))out.push(`${k}/${d} étape ${i+1} : bonne réponse refusée`);}});}
  m.set({n:13,d:4,i:1,c:[]});const inp=document.querySelector('#ro-tableau [data-tin]');inp.value='13';document.querySelector('#ro-tableau [data-act="tchk"]').click();
  if(!/compté les parts/.test(document.querySelector('#ro-tableau .try-msg').innerText))out.push('13 tablettes : message');
  if([...document.querySelectorAll('#sv-tableau text')].every(t=>t.textContent!=='?'))out.push('le chiffre est déjà dans le tableau avant la réponse');
  return {out,n};});
issues.push(...tb.out);console.log('cases du tableau vérifiées',tb.n);
/* 5. À toi d'être le prof : l'appli refait le calcul */
await p.goto(FILE+'#prep');await p.waitForTimeout(200);
for(const [q,a,ok] of [['3/4 = ?/100','75',1],['3/4 = ?/100','34',0],['4 × 2/3','8/3',1],['4 × 2/3','2 + 2/3',1],['4 × 2/3','8/12',0],['5 × ? = 3','3/5',1],['5 × ? = 3','5/3',0],['3/4 de 20','15',1],['7/4 = ? + ?/4','1 + 3/4',1],['1/2 + 1/4','2/6',0],['comparer 3/4 et 5/8','>',1],['3 × 2/4','6/4',1]]){
  await p.fill('#me-q',q);await p.fill('#me-a',a);await p.click('[data-pp="me"]');const t=await p.locator('.me-prof').innerText();
  if(ok&&!/Bravo/.test(t)||!ok&&!/la réponse est/.test(t))issues.push(`prof ${q} · ${a} : ${t.replace(/\s+/g,' ').slice(-120)}`);}
if(errs.length)issues.push(...errs.map(e=>'erreur JS : '+e));
console.log(issues.length?issues.join('\n'):'aucune incohérence');await b.close();process.exit(issues.length?1:0);})();
