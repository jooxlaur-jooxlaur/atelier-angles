/* Corrections du prof du 7 décembre (11, 12, 13 p. 203 et 67 p. 209) :
   1. « Marque tous les angles correspondants » (ex. 11) : question à toucher (type tap), les 2 réponses refaites en géométrie,
      le nom de l'angle orange juste, une explication pour chaque mauvais angle, le parcours à l'écran (toucher, Valider, il en manque un).
   2. Exercice 67 (partrif) : ^TRI^ = 180 − ^ARI^, parallèles seulement si ^TRI^ = ^TAN^, rédaction avec « ≠ ».
   3. Rédactions comme le prof : 12 (« Donc b = a = w° »), 13 b (« …, mais a ≠ b. ») dans parprouv, partri, parvoisin,
      rediger « parnon », et la dernière étape de « Dans un triangle » (chemin du F). Jamais « Or ». */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:414,height:896}})).newPage();
const errs=[],bad=[];p.on('pageerror',e=>errs.push(e.message));const ok=(c,m)=>{if(!c)bad.push(m);};
await p.goto('file://'+process.cwd()+'/test.html#prep');await p.evaluate(()=>localStorage.setItem('angles-intro','1'));await p.reload();await p.waitForTimeout(300);

/* 1. Géométrie de la question à toucher, refaite sans le code de l'appli */
const G=await p.evaluate(()=>{const A=window.__angles,out={n:0,bad:[]},n360=a=>((a%360)+360)%360,same=(a,b)=>Math.abs(((a-b)%360+540)%360-180)<.01;
  const strip=s=>s.replace(/<\/?[a-z][^>]*>/gi,"");
  for(let k=0;k<4000&&out.n<300;k++){const it=A.GENS.paires();if(it.type!=="tap")continue;out.n++;const {V,SEC,T}=it.geo;
    const bnd=x=>[n360(x.start),n360(x.start+x.span)];
    /* correspondants avec l'angle orange (en E) : un sommet qui partage une droite avec E (la sécante),
       le côté posé sur la sécante va dans le même sens, l'autre côté est du même côté de la sécante */
    const corr=i=>{const x=SEC[i],t=SEC[T];if(x.vi===0)return false;const v=V[x.vi],E=V[0];
      const sec=Math.abs(n360(v.h-E.h))<.01||Math.abs(n360(v.h-E.h)-180)<.01?E.h:Math.abs(n360(v.s-E.s))<.01||Math.abs(n360(v.s-E.s)-180)<.01?E.s:null;if(sec==null)return false;
      const onSec=d=>Math.abs(Math.sin((d-sec)*Math.PI/180))<1e-6;
      const split=bb=>{const s=bb.find(onSec),o=bb.find(d=>!onSec(d));return{s,o};};
      const a=split(bnd(t)),c=split(bnd(x));if(a.s==null||c.s==null)return false;
      const side=d=>Math.sign(Math.sin((d-sec)*Math.PI/180));return same(a.s,c.s)&&side(a.o)===side(c.o);};
    const exp=SEC.map((x,i)=>i).filter(i=>i!==T&&corr(i));
    if(exp.join()!==it.ans.slice().sort((a,b)=>a-b).join())out.bad.push(`réponses ${it.ans} ≠ géométrie ${exp}`);
    if(new Set(it.ans.map(i=>SEC[i].vi)).size!==2)out.bad.push("les 2 réponses ne sont pas sur 2 carrefours");
    /* le nom de l'angle orange : ses 2 côtés vont vers les 2 points nommés */
    const nm=strip(it.tN),E=V[0],dir=P=>Math.atan2(-(P.y-E.p.y),P.x-E.p.x)*180/Math.PI;
    const dOf=c=>{const v=V.find(v=>v.n===c);return v?dir(v.p):n360(E.s+180);};
    if(nm[1]!==E.n)out.bad.push("sommet de "+nm+" pas "+E.n);
    const want=[dOf(nm[0]),dOf(nm[2])].map(n360).sort((a,b)=>a-b).join(),got=bnd(SEC[T]).sort((a,b)=>a-b).join();
    if([dOf(nm[0]),dOf(nm[2])].some(d=>!bnd(SEC[T]).some(q=>same(q,d))))out.bad.push(`nom ${nm} ≠ angle orange (${want} / ${got})`);
    /* une explication pour chaque mauvais angle, qui dit la bonne chose */
    SEC.forEach((x,i)=>{if(i===T||it.ans.includes(i))return;const w=it.why[i]||"";if(!w){out.bad.push("pas d'explication "+i);return;}
      if(/faux|nul|raté|Faux/.test(w))out.bad.push("mot dur : "+w);
      if(x.vi===0){const opp=bnd(x).every(d=>bnd(SEC[T]).some(q=>same(q,d+180)));if(opp!==/opposés par le sommet/.test(w))out.bad.push("opposé mal dit : "+w);}
      else if(x.vi===3){if(!/pas de sécante commune/.test(w))out.bad.push("4e carrefour mal dit : "+w);}
      else if(!w.includes("carrefour "+V[x.vi].n))out.bad.push("carrefour pas nommé : "+w);});
    if(!/2/.test(it.sol)||!it.hints.length||!it.qp)out.bad.push("correction, aides ou feuille manquantes");}
  return out;});
ok(G.n>=300,'pas assez de questions à toucher : '+G.n);ok(!G.bad.length,'géométrie du toucher : '+[...new Set(G.bad)].slice(0,6).join(' | '));
console.log('1. questions à toucher :',G.n);

/* 2. À l'écran : toucher, Valider, un mauvais angle expliqué, il en manque un, juste */
await p.evaluate(()=>{const A=window.__angles;let it;do it=A.GENS.paires();while(it.type!=="tap");window.__it=it;A.prepShow('paires',it);});
await p.waitForTimeout(150);
const I=await p.evaluate(()=>{const it=window.__it,w=Object.keys(it.why).map(Number).find(i=>it.geo.SEC[i].vi===3);return{ans:it.ans,w,why:it.why[w]};});
ok(await p.locator('#prep [data-tap]').count()===15,'15 angles à toucher (16 moins l\'orange)');
ok(await p.locator('#prep [data-px="tapok"][disabled]').count()===1,'Valider grisé tant que rien n\'est touché');
await p.click(`#prep [data-tap="${I.w}"]`);await p.click(`#prep [data-tap="${I.ans[0]}"]`);
ok(/Valider \(2 angles\)/.test(await p.locator('#prep [data-px="tapok"]').innerText()),'Valider compte les angles');
await p.click(`#prep [data-tap="${I.w}"]`);await p.click(`#prep [data-tap="${I.w}"]`);
await p.click('#prep [data-px="tapok"]');await p.waitForTimeout(100);
let txt=await p.locator('#prep .card.ex').innerText();
ok(txt.includes(I.why.replace(/<\/?[a-z][^>]*>/gi,"").slice(0,30)),'le mauvais angle est expliqué : '+txt.slice(0,300));
ok(await p.evaluate(a=>JSON.stringify(window.__angles.PSget().sel)===JSON.stringify([a]),I.ans[0]),'après l\'erreur, seul le bon angle reste marqué');
/* clavier : Entrée sur la 2e réponse */
await p.focus(`#prep [data-tap="${I.ans[1]}"]`);await p.keyboard.press('Enter');await p.waitForTimeout(60);
ok(await p.evaluate(()=>window.__angles.PSget().sel.length)===2,'Entrée marque un angle');
await p.click('#prep [data-px="tapok"]');await p.waitForTimeout(100);
txt=await p.locator('#prep .card.ex').innerText();
ok(/En vert : les bons angles/.test(txt),'réponse juste : '+txt.slice(0,200));ok(await p.locator('#prep .k-ok').count()>=2,'les 2 bons angles en vert');
/* il en manque un */
await p.evaluate(()=>{const A=window.__angles;let it;do it=A.GENS.paires();while(it.type!=="tap");window.__it=it;A.prepShow('paires',it);});await p.waitForTimeout(100);
await p.click(`#prep [data-tap="${await p.evaluate(()=>window.__it.ans[0])}"]`);await p.click('#prep [data-px="tapok"]');await p.waitForTimeout(100);
ok(/il en manque un/.test(await p.locator('#prep .card.ex').innerText()),'un seul bon angle : « il en manque un »');
ok(!/Faux|nul\b/.test(await p.locator('#prep').innerText()),'pas de mot dur');

/* 3. Exercice 67, rédactions 12 et 13 */
const R=await p.evaluate(()=>{const A=window.__angles,out={f:0,par:0,non:0,c:0,ne:0,rn:0,bad:[]},strip=s=>s.replace(/<\/?[a-z][^>]*>/gi,"");
  for(let k=0;k<3000;k++){const it=A.GENS.probleme();if(!/se coupent en .*sur \[/.test(it.intro||""))continue;out.f++;
    const m=strip(it.intro).match(/(\w{3}) = (\d+)° et (\w{3}) = (\d+)°/),tA=+m[2],ari=+m[4],tri=180-ari,[a,c]=it.parts;
    if(a.ans!==tri)out.bad.push(`67 a) ${a.ans} ≠ 180 − ${ari}`);if((a.traps||[]).some(t=>t.v===tri||t[0]===tri))out.bad.push("piège = réponse");
    const par=tri===tA;par?out.par++:out.non++;if(c.ans!==(par?0:1))out.bad.push(`67 b) ${tri} / ${tA} : réponse ${c.ans}`);
    const s=strip(c.sol);if(par===/≠/.test(s))out.bad.push("67 b) ≠ mal placé : "+s);
    if(!par&&!/correspondants, mais \w+ ≠ \w+\. Donc .* ne sont pas parallèles\. 💡 ≠ : pas égaux/.test(s))out.bad.push("67 b) rédaction : "+s);
    if(!/Donc \w+ = 180° − \d+° = \d+°/.test(strip(a.sol)))out.bad.push("67 a) rédaction : "+strip(a.sol));}
  for(let k=0;k<600;k++){const it=A.GENS.parcalc(k%2===0),s=strip(it.sol);if(!/alternes-internes|correspondants/.test(s))continue;out.c++;
    const m=s.match(/^On sait que (\w+) = (\d+)° et \(d\) \/\/ \(d'\)\. \w+ et \w+ sont [a-z-]+\. Donc (\w+) = (\w+) = (\d+)°\./);
    if(!m||m[4]!==m[1]||+m[5]!==it.ans||+m[2]!==it.ans)out.bad.push("12 : "+s);}
  const nonPar=[];for(let k=0;k<600;k++){const it=A.GENS.parprouv();nonPar.push([it.ans===1,strip(it.sol)]);}
  for(let k=0;k<3000;k++){const it=A.GENS.probleme();const c=(it.parts||[])[1];if(c&&c.type==="choice"&&/parallèles \?/.test(c.q))nonPar.push([c.ans===1,strip(c.sol)]);}
  nonPar.forEach(([non,s])=>{out.ne++;if(non!==/, mais \w+ ≠ \w+\./.test(s))out.bad.push("13 b) : "+s);if(non&&!/💡 ≠ : pas égaux/.test(s))out.bad.push("13 b) bulle : "+s);});
  for(let k=0;k<800;k++){const it=A.GENS.rediger(),j=strip(JSON.stringify(it));if(!/correspondants, mais/.test(j))continue;out.rn++;
    const m=j.match(/(\w+) = (\d+)° et (\w+) = (\d+)°\./);if(!m||m[2]===m[4])out.bad.push("parnon : mesures égales "+(m&&m[0]));
    if(!/ne sont pas parallèles/.test(j)||!/≠ : pas égaux/.test(j))out.bad.push("parnon : "+j.slice(0,200));if(!/<svg/.test(JSON.stringify(it)))out.bad.push("parnon sans figure");}
  /* jamais « Or » : pas à pas prêts et corrections */
  for(const id in A.BUILTIN)A.BUILTIN[id].forEach(L=>L.steps.forEach((st,i)=>{if(/(^|[.!?»] )Or\b/.test(st.text||""))out.bad.push(`« Or » dans ${L.id} étape ${i+1}`);}));
  return out;});
ok(R.f>=40&&R.par>=10&&R.non>=10,'pas assez d\'exercices 67 : '+JSON.stringify(R));ok(R.c>=100,'pas assez de 12 : '+R.c);ok(R.rn>=20,'pas assez de parnon : '+R.rn);
ok(!R.bad.length,'rédactions : '+[...new Set(R.bad)].slice(0,6).join(' | '));
console.log('3. exercice 67 :',R.f,'(',R.par,'parallèles /',R.non,'non) · 12 :',R.c,'· conclusions parallèles :',R.ne,'· rédiger parnon :',R.rn);

/* 4. « Dans un triangle » : la dernière étape rédige le chemin du F, comme le 67 */
await p.evaluate(()=>location.hash='#paralleles');await p.waitForTimeout(300);
await p.selectOption('#m-paralleles .cta-row [data-psel]','b-par3');await p.click('#m-paralleles .cta-row [data-ps="start"]');await p.waitForTimeout(150);
for(let i=0;i<11;i++){await p.locator('#m-paralleles [data-ps="next"]').first().click();await p.waitForTimeout(40);}
const red=await p.locator('#m-paralleles').innerText();
ok(/180° − 123° = 57°/.test(red)&&/correspondants, mais TRI ≠ TAN/.test(red.replace(/\^/g,"")),'b-par3 : rédaction du F avec ≠ : '+red.slice(0,400));
ok(!/(^|[.!?] )Or\b/m.test(red),'b-par3 : « Or »');

ok(!errs.length,'erreurs JS : '+errs.join(' | '));
console.log(bad.length?'ÉCHEC\n- '+bad.join('\n- '):'lot9 OK');await b.close();process.exit(bad.length?1:0);})();
