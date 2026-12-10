/* Lot 4 de l'audit (revu au lot 8) : la rédaction comme dans les corrections du prof (On sait que / le lien / Donc).
   Les lignes du prof (sans « face à face »), ranger ligne par ligne avec une explication, bouton « Rédiger », Préparer le contrôle avec figure. */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:800}})).newPage();
const errs=[],bad=[];p.on('pageerror',e=>errs.push(e.message));const ok=(c,m)=>{if(!c)bad.push(m);};
const url=h=>'file://'+process.cwd()+'/test.html#'+h;
await p.goto(url('lire'));await p.waitForTimeout(300);await p.evaluate(()=>localStorage.setItem('angles-intro','1'));

/* 1. Les rédactions, comme le prof : On sait que, puis le lien nommé (ou l'égalité des angles collés, ou rien pour la bissectrice),
   puis Donc ; le lien dit vrai (supplémentaires = 180° ensemble…), la dernière ligne donne la bonne mesure */
const OR=/^(\^\w+\^ et \^\w+\^ sont (supplémentaires|complémentaires|opposés par le sommet|alternes-internes|correspondants)\.|\^\w+\^ = \^\w+\^( \+ \^\w+\^)+\.|\^\w+\^ \+ \^\w+\^ \+ \^\w+\^ = 180°\.)$/;
const R=await p.evaluate(OR=>{OR=new RegExp(OR);const A=window.__angles,out={n:0,red:0,mods:{},bad:[]};
  for(const id of A.NOTION_ORDER){const m=A.ALL[id];if(!m.geom)continue;const figs=id==='lire'?['deux','trois','plat','paral','etoile']:[null];
    for(const f of figs){if(f)m.setState({fig:f});const g=m.geom();if(g.msg)continue;const M=A.fxModel(g);
      const V={};M.angles.forEach(a=>{V[a.name]=a.v;});
      const chk=(q,t,w)=>{out.n++;const sl=q.sl||[],lk=sl[1]===1;if(sl.length!==q.o.length||sl[0]!==0||sl.slice(lk?2:1).some(x=>x!==2)||sl.filter(x=>x===2).length<1)out.bad.push(w+' : cases '+q.sl);
        if(q.o.some(l=>/^Or\b|règle du cours/.test(l)))out.bad.push(w+' : « Or » ou règle recopiée : '+q.o.join(' / '));
        if(lk){const L=q.o[1];if(!OR.test(L))out.bad.push(w+' : lien pas comme le prof : '+L);
          const nm=[...L.matchAll(/\^(\w+)\^/g)].map(x=>V[x[1]]);out.lien=(out.lien||0)+1;
          if(/supplémentaires/.test(L)&&Math.abs(nm[0]+nm[1]-180)>.01)out.bad.push(w+' : pas supplémentaires : '+L);
          if(/complémentaires/.test(L)&&Math.abs(nm[0]+nm[1]-90)>.01)out.bad.push(w+' : pas complémentaires : '+L);
          if(/opposés|alternes|correspondants/.test(L)&&Math.abs(nm[0]-nm[1])>.01)out.bad.push(w+' : pas la même mesure : '+L);
          if(/^\^\w+\^ = /.test(L)&&Math.abs(nm[0]-nm.slice(1).reduce((a,b)=>a+b,0))>.01)out.bad.push(w+' : somme fausse : '+L);}
        if(!/💡/.test(q.ask||''))out.bad.push(w+' : pas de bulle 💡 qui dit ce que ça veut dire');if(q.o.some(l=>/face à face|\(face/.test(l)))out.bad.push(w+' : face à face');
        const last=q.o[q.o.length-1].match(/= (\d+(?:,\d+)?)°\.$/);if(!last||Math.abs(parseFloat(last[1].replace(',','.'))-t)>0.01)out.bad.push(w+' : finit sur '+(last&&last[1])+' ≠ '+t);
        if(q.o.filter((l,k)=>sl[k]===2).some(l=>!/=/.test(l)))out.bad.push(w+' : ligne « Donc » sans égalité');if(new Set(q.o).size!==q.o.length)out.bad.push(w+' : lignes en double');
        /* « On sait que » donne la mesure connue, comme le prof (« On sait que â = 64° et (d) // (d'). ») : jamais seulement dans « Donc » */
        if(!/= \d+(,\d+)?°/.test(q.o[0]))out.bad.push(w+' : « On sait que » sans la mesure connue : '+q.o[0]);};
      for(let t=0;t<30;t++){const x=A.fxRandom(M);if(!x)continue;const S=A.fxLesson(m,M,x.giv,x.find);if(!S)continue;S.forEach(s=>{if(s.q&&s.q.k==='ord')chk(s.q,M.byId[s.state.fx.hl[0]].v,id+' exercice');});}
      /* « Rédiger » : un seul calcul, la règle nouvelle expliquée avant */
      for(let t=0;t<15;t++){const r=A.fxRedPick(m,M);if(!r){out.bad.push(id+' '+(f||'')+' : rien à rédiger');break;}const S=A.fxRedLesson(m,M,r.giv,r.find);if(!S){out.bad.push(id+' : rédiger sans étapes');continue;}
        out.red++;out.mods[id]=1;const k=S.findIndex(s=>s.q&&s.q.k==='ord');if(k<0){out.bad.push(id+' : rédiger sans rédaction');continue;}
        chk(S[k].q,M.byId[r.find[0]].v,id+' rédiger');const ru=A.fxText(M,r.find[0],A.fxSolve(M,r.giv),true).r;
        if(!A.ruleSeen(id,ru)&&!(k>0&&S[k-1].rule===ru))out.bad.push(id+' : règle '+ru+' pas encore vue, pas expliquée');
        if(A.ruleSeen(id,ru)&&S.some(s=>s.rule))out.bad.push(id+' : règle déjà vue expliquée');
        const d=A.fxSolve(M,r.giv).get(r.find[0]);if(!d||d.by!=='rel'||d.from.some(f=>!r.giv.includes(f)&&!M.byId[f].code))out.bad.push(id+' : rédiger en plus d\'un calcul');}}}
  return out;},OR.source);
ok(!R.bad.length,'rédactions : '+[...new Set(R.bad)].slice(0,8).join(' | '));ok(R.lien>150,"liens vérifiés : "+R.lien);ok(R.n>100&&Object.keys(R.mods).length>=8,'rédactions testées : '+JSON.stringify({n:R.n,mods:R.mods}));

/* 2. Ranger ligne par ligne : une ligne mal placée est expliquée ; 2 erreurs = la bonne ligne rangée pour l'élève */
await p.goto(url('supplementaires'));await p.waitForTimeout(300);
if(!(await p.$('#m-supplementaires [data-fxred]')))await p.click('#m-supplementaires [data-fxtog]');
await p.click('#m-supplementaires [data-fxred]');await p.waitForTimeout(150);
let n=await p.$$eval('#ps-supplementaires .dots button',x=>x.length);
const k=await p.evaluate(()=>{const A=window.__angles;return A.TMPP.supplementaires.steps.findIndex(s=>s.q&&s.q.k==='ord');});
ok(k>=0,'« Rédiger » ne lance pas une rédaction');
if(k>0)await p.click(`#ps-supplementaires [data-go="${k}"]`);await p.waitForTimeout(60);
ok(/On sait que, le lien, Donc/.test(await p.innerText('#ps-supplementaires')),'consigne de la rédaction');
ok((await p.$$('#ps-supplementaires .redac.order .rk')).length===3,'pas les 3 cases');
const tapL=async v=>{await p.click(`#ps-supplementaires [data-tk="o"][data-v="${v}"]`);await p.waitForTimeout(40);return (await p.innerText('#ps-supplementaires .try-msg')).replace(/\u00a0/g,' ');};
let m=await tapL(2);ok(/après « Donc »/.test(m)&&/On sait que/.test(m),'ligne Donc en premier : '+m);
m=await tapL(1);ok(/pas grave/.test(m)&&/Je la range pour toi/.test(m),'2e erreur : '+m);
const L=await p.evaluate(()=>{const A=window.__angles;return A.TMPP.supplementaires.steps.find(s=>s.q&&s.q.k==='ord').q.o.length;});
for(let v=1;v<L;v++){if(await p.$(`#ps-supplementaires [data-tk="o"][data-v="${v}"]`))m=await tapL(v);}
ok(/complète/.test(m)&&await p.$('#ps-supplementaires .redac.order.done'),'rédaction finie : '+m);
/* « Un autre exercice » redonne une rédaction */
n=await p.$$eval('#ps-supplementaires .dots button',x=>x.length);await p.click(`#ps-supplementaires [data-go="${n-1}"]`);await p.waitForTimeout(60);
await p.click('#ps-supplementaires [data-ps="fxmore"]');await p.waitForTimeout(120);
ok(await p.evaluate(()=>{const P=window.__angles.TMPP.supplementaires;return P.red&&P.steps.some(s=>s.q&&s.q.k==='ord');}),'« Un autre exercice » après « Rédiger » ne redonne pas une rédaction');

/* 3. Préparer le contrôle : « Rédiger » a toujours une figure, et ses mesures sont celles du texte */
const P=await p.evaluate(()=>{const G=window.__angles.GENS.rediger,b=[],seen=new Set();for(let i=0;i<300;i++){const it=G();const k=(it.sol.match(/sont (supplémentaires|complémentaires|opposés|alternes)|bissectrice|triangle/)||[])[0];seen.add(k);if(/<b>Or<\/b>/.test(it.sol)||!/💡/.test(it.sol))b.push('corrigé pas comme le prof : '+it.sol.slice(0,80));
    if(it.type==='order'&&(!it.aide||it.labs.length!==it.items.length))b.push('ordre sans bulle 💡 ou cases ≠ phrases : '+it.items.join(' | '));
    if(!it.fig||!/<svg/.test(it.fig)){b.push('sans figure : '+k);continue;}
    const d=document.createElement('div');d.innerHTML=it.fig;const labs=[...d.querySelectorAll('text.lbl')].map(t=>t.textContent).filter(t=>/°/.test(t));
    const txt=it.sol.replace(/<[^>]+>/g,'').split(/Donc/)[0];const nums=(txt.match(/\d+°/g)||[]);
    if(labs.some(l=>!nums.includes(l)&&!/bissectrice/.test(txt)))b.push('mesure de la figure absente du texte : '+labs+' / '+txt);}
  return{b:[...new Set(b)].slice(0,6),seen:seen.size};});
ok(!P.b.length&&P.seen>=6,'Préparer, rédiger : '+JSON.stringify(P));

console.log(bad.length||errs.length?'ERREURS\n'+[...bad,...errs].join('\n'):`lot 4 : tout est bon (rédactions ${R.n} dont ${R.lien} liens vérifiés, « Rédiger » ${R.red} sur ${Object.keys(R.mods).length} notions)`);
await b.close();process.exit(bad.length||errs.length?1:0);})();
