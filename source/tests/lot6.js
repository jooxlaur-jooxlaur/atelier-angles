/* Lot 6 de l'audit : « Lire un angle » → bouton « Nouvelles mesures ».
   1. tirages : mesures de 5° en 5°, pas d'angle de moins de 20°, pas de « presque droit » sans codage, tout dans le cadre, de la variété ;
   2. l'exercice sur la figure marche sur chaque nouvelle figure : réponses = mesures de la figure, rédactions justes ;
   3. les mesures affichées ne se chevauchent pas ;
   4. Je nomme / Trouve le nom / Quelle relation ? suivent la nouvelle figure ;
   5. la figure voyage avec l'état (pas à pas, sauvegarde) ; un état abîmé redonne la figure du livre. */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
const errs=[],bad=[];p.on('pageerror',e=>errs.push(e.message));const ok=(c,m)=>{if(!c)bad.push(m);};
const url=h=>'file://'+process.cwd()+'/test.html#'+h;
await p.goto(url('lire'));await p.waitForTimeout(300);await p.evaluate(()=>localStorage.setItem('angles-intro','1'));await p.reload();await p.waitForTimeout(300);
const FIGS=['deux','trois','plat','paral','etoile'];

/* 1. tirages */
const T=await p.evaluate(FIGS=>{const A=window.__angles,out={bad:[],n:0,distinct:{}};
  for(const f of FIGS){const seen=new Set();for(let i=0;i<300;i++){const v=A.lireV(f,null);if(!v){out.bad.push(f+' : aucun tirage');break;}out.n++;seen.add(JSON.stringify(v));
      const F=A.LIRE_FIGS[f](v);if(!A.lireGood(F))out.bad.push(f+' : figure mal lisible '+v);if(!A.LIRE_V[f].ok(v))out.bad.push(f+' : tirage hors règles '+v);
      if(f==='trois'&&F.right.length){const [X,Y,Z]=F.right[0],d=(P,Q)=>Math.atan2(-(Q.y-P.y),Q.x-P.x)*180/Math.PI,s=Math.abs(((d(F.pts[Y],F.pts[X])-d(F.pts[Y],F.pts[Z]))%360+360)%360);if(Math.abs(Math.min(s,360-s)-90)>0.01)out.bad.push('trois : angle codé pas droit '+v);}}
    out.distinct[f]=seen.size;if(seen.size<30)out.bad.push(f+' : trop peu de variété ('+seen.size+')');}
  return out;},FIGS);
ok(!T.bad.length,'tirages : '+[...new Set(T.bad)].slice(0,6).join(' | '));

/* 2 et 3. exercice sur la figure et mesures lisibles, sur des figures tirées au bouton */
const ov=()=>p.evaluate(()=>{const ts=[...document.querySelectorAll('#m-lire svg text')].filter(t=>t.textContent.trim()&&t.getBBox().width>0);const bx=ts.map(t=>({t:t.textContent,lbl:t.classList.contains('lbl'),r:t.getBoundingClientRect()}));const o=[];for(let i=0;i<bx.length;i++)for(let j=i+1;j<bx.length;j++){if(!bx[i].lbl&&!bx[j].lbl)continue;const a=bx[i].r,c=bx[j].r;if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>3&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>3)o.push(bx[i].t+'/'+bx[j].t);}return o;});
let nEx=0,nQ=0;
for(const f of FIGS){await p.click(`#tf-lire [data-fig="${f}"]`);
  for(let k=0;k<6;k++){const v0=await p.evaluate(()=>JSON.stringify(window.__angles.ALL.lire.v));
    await p.click('#tl-lire [data-act="newm"]');await p.waitForTimeout(40);
    const v1=await p.evaluate(()=>JSON.stringify(window.__angles.ALL.lire.v));ok(v1!=='null'&&v1!==v0,f+' : « Nouvelles mesures » ne change rien');
    const R=await p.evaluate(()=>{const A=window.__angles,m=A.ALL.lire,M=A.fxModel(m.geom()),out={bad:[],ex:0,q:0};
      for(let t=0;t<15;t++){const x=A.fxRandom(M);if(!x)continue;const S=A.fxLesson(m,M,x.giv,x.find);if(!S){out.bad.push('pas d\'étapes');continue;}out.ex++;
        for(const s of S){const q=s.q;if(!q)continue;const nm=String(q.lab||'').replace(/\^/g,''),idA=nm.split('').join('|'),idB=nm.split('').reverse().join('|'),id=M.byId[idA]?idA:M.byId[idB]?idB:(s.state&&s.state.fx&&s.state.fx.hl&&s.state.fx.hl[0]),val=id&&M.byId[id]?M.byId[id].v:null;
          if(q.k==='n'){out.q++;if(val!=null&&Math.abs(q.v-val)>0.01)out.bad.push('réponse '+q.v+' ≠ '+val);if(Math.abs(q.v/5-Math.round(q.v/5))>0.001)out.bad.push('mesure pas ronde '+q.v);}
          if(q.k==='ord'){const last=q.o[q.o.length-1].match(/= (\d+(?:,\d+)?)°\.$/);if(!last||(val!=null&&Math.abs(parseFloat(last[1].replace(',','.'))-val)>0.01))out.bad.push('rédaction finit sur '+(last&&last[1])+' ≠ '+val);}}}
      const r=A.fxRedPick(m,M);if(r&&!A.fxRedLesson(m,M,r.giv,r.find))out.bad.push('Rédiger sans étapes');
      return out;});
    nEx+=R.ex;nQ+=R.q;ok(!R.bad.length,`${f} ${v1} : exercice : ${[...new Set(R.bad)].slice(0,4).join(' | ')}`);ok(R.ex>0,`${f} ${v1} : aucun exercice possible`);
    if(!(await p.$('#ro-lire [data-fxrnd]')))await p.click('#ro-lire [data-fxtog]');
    for(let r=0;r<2;r++){await p.click('#ro-lire [data-fxrnd]');await p.waitForTimeout(30);const o=await ov();ok(!o.length,`${f} ${v1} : mesures qui se chevauchent : ${[...new Set(o)].join(' ')}`);}
    await p.click('#ro-lire [data-fxtog]');await p.waitForTimeout(20);}}

/* 3 bis. en masse : 40 figures tirées × 4 exercices par figure, aucune mesure sur une lettre ou une autre mesure */
const OV=await p.evaluate(FIGS=>{const A=window.__angles,m=A.ALL.lire,out={n:0,bad:[]};
  const ov=()=>{const ts=[...document.querySelectorAll('#m-lire svg text')].filter(t=>t.textContent.trim()&&t.getBBox().width>0);const bx=ts.map(t=>({t:t.textContent,lbl:t.classList.contains('lbl'),r:t.getBoundingClientRect()}));const o=[];for(let i=0;i<bx.length;i++)for(let j=i+1;j<bx.length;j++){if(!bx[i].lbl&&!bx[j].lbl)continue;const a=bx[i].r,c=bx[j].r;if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>3&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>3)o.push(bx[i].t+'/'+bx[j].t);}return o;};
  for(const f of FIGS)for(let i=0;i<40;i++){const v=A.lireV(f,null);m.setState({fig:f,v});
    for(let k=0;k<4;k++){const M=A.fxModel(m.geom()),x=A.fxRandom(M);if(!x)continue;m.fx={mode:'pick',giv:x.giv,find:x.find};m.render();out.n++;const o=ov();if(o.length)out.bad.push(f+' '+JSON.stringify(v)+' : '+o.join(','));}}
  m.fx=null;m.setState({fig:'deux'});m.render();return out;},FIGS);
ok(!OV.bad.length&&OV.n>500,'mesures qui se chevauchent ('+OV.bad.length+'/'+OV.n+') : '+OV.bad.slice(0,5).join(' | '));

/* 4. les 3 modes suivent la nouvelle figure */
await p.click('#tf-lire [data-fig="trois"]');await p.click('#tl-lire [data-act="newm"]');
/* Je nomme : 3 points touchés → la mesure de la figure */
const ex=await p.evaluate(()=>{const A=window.__angles,m=A.ALL.lire;m.act('explore');m.tap('A');m.tap('O');m.tap('C');const t=document.getElementById('ro-lire').innerText;
  const F=m.F,d=(P,Q)=>Math.atan2(-(Q.y-P.y),Q.x-P.x)*180/Math.PI,s=Math.abs(((d(F.pts.O,F.pts.A)-d(F.pts.O,F.pts.C))%360+360)%360),want=Math.round(Math.min(s,360-s));return{t,want};});
ok(new RegExp('\\b'+ex.want+'\\s*°').test(ex.t),'Je nomme : mesure absente ('+ex.want+') '+ex.t.slice(0,80));
/* Trouve le nom : la cible change, la bonne réponse est reconnue */
await p.click('#tl-lire [data-act="quiz"]');await p.click('#tl-lire [data-act="newm"]');await p.waitForTimeout(40);
const qz=await p.evaluate(()=>{const m=window.__angles.ALL.lire,t=m.target;if(!t)return 'pas de cible';t.forEach(n=>m.tap(n));return document.getElementById('ro-lire').innerText;});
ok(/Bravo/.test(qz),'Trouve le nom après « Nouvelles mesures » : '+String(qz).slice(0,80));
/* Quelle relation ? : une paire existe sur 3 droites et l'angle plat partagé */
for(const f of ['trois','plat']){await p.click(`#tf-lire [data-fig="${f}"]`);await p.click('#tl-lire [data-act="pair"]');
  for(let k=0;k<5;k++){await p.click('#tl-lire [data-act="newm"]');await p.waitForTimeout(30);ok(await p.evaluate(()=>!!window.__angles.ALL.lire.pair),f+' : pas de paire après « Nouvelles mesures »');
    await p.click('#ro-lire [data-pcheck]');await p.waitForTimeout(20);ok(await p.evaluate(()=>document.querySelectorAll('#ro-lire .checks li').length===4),f+' : « Vérifier » ne corrige pas');}}
await p.click('#tl-lire [data-act="explore"]');

/* 5. la figure voyage avec l'état ; un état abîmé redonne la figure du livre */
const st=await p.evaluate(()=>{const A=window.__angles,m=A.ALL.lire;m.act('newm');const s=m.getState(),pts=JSON.stringify(m.F.pts);
  m.setState({fig:'deux'});m.setState(JSON.parse(JSON.stringify(s)));const same=JSON.stringify(m.F.pts)===pts&&JSON.stringify(m.v)===JSON.stringify(s.v);
  m.setState({fig:'trois',v:[1,2,3]});const badV=m.v===null&&JSON.stringify(m.F.pts)===JSON.stringify(A.LIRE_FIGS.trois().pts);
  m.setState({fig:'trois',v:'abc'});const badV2=m.v===null;
  m.setState({fig:'paral'});const def=!('v' in m.getState());
  return{v:!!s.v,same,badV,badV2,def};});
ok(st.v&&st.same&&st.badV&&st.badV2&&st.def,'état de la figure : '+JSON.stringify(st));
/* pas à pas de l'adulte : la figure tirée est gardée dans l'étape */
await p.click('#tf-lire [data-fig="etoile"]');await p.click('#tl-lire [data-act="newm"]');
const v=await p.evaluate(()=>JSON.stringify(window.__angles.ALL.lire.v));
await p.click('#ps-lire [data-ps="new"]');await p.waitForTimeout(80);await p.evaluate(()=>{document.querySelector('#ps-lire [data-ps="done"]').click();const q=document.querySelector('#ps-lire [data-ps="stop"]');if(q)q.click();});await p.waitForTimeout(80);
await p.evaluate(()=>{const A=window.__angles;A.ALL.lire.setState({fig:'deux'});});
const back=await p.evaluate(()=>{const s=document.querySelector('#m-lire .cta-row [data-psel]');const o=[...s.options].find(o=>/Mon parcours/.test(o.text));s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#m-lire .cta-row [data-ps="start"]').click();const m=window.__angles.ALL.lire;return{fig:m.fig,v:JSON.stringify(m.v)};});
ok(back.fig==='etoile'&&back.v===v,'pas à pas de l\'adulte : la figure tirée n\'est pas gardée '+JSON.stringify(back)+' / '+v);
await p.evaluate(()=>document.querySelector('#ps-lire [data-ps="stop"]').click());
/* les pas à pas prêts gardent la figure du livre */
ok(await p.evaluate(()=>window.__angles.BUILTIN.lire.every(l=>l.steps.every(s=>!s.state||!s.state.v))),'un pas à pas prêt a des mesures tirées au hasard');

console.log(bad.length||errs.length?'ERREURS\n'+[...bad,...errs].join('\n'):`lot 6 : tout est bon (tirages ${T.n}, variété ${JSON.stringify(T.distinct)}, exercices ${nEx}, questions ${nQ}, figures sans chevauchement ${OV.n})`);
await b.close();process.exit(bad.length||errs.length?1:0);})();
