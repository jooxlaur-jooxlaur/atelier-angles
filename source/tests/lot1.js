/* Lot 1 de l'audit : calcul tapé, toucher un point, rond du rapporteur, question « adjacents » qui suit la figure, mesures qui ne se chevauchent pas */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:800}})).newPage();
const errs=[],bad=[];p.on('pageerror',e=>errs.push(e.message));const ok=(c,m)=>{if(!c)bad.push(m);};
const url=h=>'file://'+process.cwd()+'/test.html#'+h;
await p.goto(url('somme'));await p.waitForTimeout(300);
/* 1. le calcul tapé */
const C=await p.evaluate(()=>{const {calcParse:c,calcSays:s}=window.__angles;return{a:c('180-52-54-28'),b:c('120 − 49'),c:c('(180-40):2'),d:c('12-'),e:c('47,5°'),f:s({tot:180,kn:[90,34]},c('90-34'),false),g:s({tot:180,kn:[90,34]},c('180-90'),false)};});
ok(C.a.v===46&&C.b.v===71&&C.c.v===70&&C.d===null&&C.e.v===47.5,'calcParse '+JSON.stringify(C));
ok(/pas 90°/.test(C.f)&&/Il manque 34°/.test(C.g),'calcSays '+C.f+' | '+C.g);
await p.click('#m-somme button:has-text("Démarrer le pas à pas")');await p.waitForTimeout(200);
for(let i=0;i<2;i++){await p.click('[data-ps="next"]:visible');await p.waitForTimeout(100);}
/* étape 3 : on choisit la raison, puis on tape le calcul */
for(const r of await p.$$('#ps-somme [data-tk="r"]')){if(/alignés/.test(await r.innerText())){await r.click();break;}}
await p.waitForTimeout(100);
await p.fill('#ps-somme input[data-trin="0"]','180-90');await p.click('#ps-somme [data-tk="n"]');await p.waitForTimeout(100);
let m=await p.innerText('#ps-somme .try-msg');ok(/Ton calcul\s:\s180\s−\s90\s=\s90/.test(m)&&!/angle connu/.test(m)&&/Il manque 34°/.test(m),'calcul faux : '+m);
/* la touche « − » écrit le signe dans la case */
await p.fill('#ps-somme input[data-trin="0"]','180');await p.focus('#ps-somme input[data-trin="0"]');await p.click('#ps-somme [data-opk="−"]');
ok((await p.inputValue('#ps-somme input[data-trin="0"]'))==='180−','touche moins');
await p.fill('#ps-somme input[data-trin="0"]','180-90-34');await p.click('#ps-somme [data-tk="n"]');await p.waitForTimeout(100);
m=await p.innerText('#ps-somme .try-msg');ok(/Juste/.test(m)&&/=\s56/.test(m),'calcul juste : '+m);
/* 2. Préparer le contrôle : « 120-49 » n'est plus lu comme 120 */
const P=await p.evaluate(()=>{const c=window.__angles.calcParse;return [c('120-49').v,c('120').v];});ok(P[0]===71&&P[1]===120,'prep parse');
/* 3. toucher un point n'est pas toucher un angle */
await p.goto(url('lire'));await p.waitForTimeout(300);await p.click('#tf-lire [data-fig="plat"]');
await p.click('#m-lire [data-fxtog]');await p.click('#m-lire [data-fxrnd]');await p.waitForTimeout(100);
const before=await p.evaluate(()=>document.querySelector('#m-lire .fx-sum').innerText);
const O=await p.evaluate(()=>{const s=document.querySelector('#m-lire svg');const pt=s.createSVGPoint();const M=window.__angles.ALL.lire.fxM.g.pts.O;pt.x=M.x;pt.y=M.y;const q=pt.matrixTransform(s.getScreenCTM());return{x:q.x,y:q.y};});
await p.mouse.click(O.x+3,O.y-3);await p.waitForTimeout(100);
ok(before===await p.evaluate(()=>document.querySelector('#m-lire .fx-sum').innerText),'toucher O a changé l\'exercice');
/* 4. rapporteur : le rond ne se pose pas sur les chiffres */
await p.goto(url('nature'));await p.waitForTimeout(300);
const H=await p.evaluate(()=>{const m=window.__angles.ALL.nature;m.setState({th:50,prot:true});const h=m.handles()[0];return Math.hypot(h.x-m.O.x,h.y-m.O.y);});ok(H<100,'rond sur le rapporteur '+H);
/* 5. adjacents : la réponse suit la figure */
await p.goto(url('adjacents'));await p.waitForTimeout(300);
await p.click('#m-adjacents button:has-text("Démarrer le pas à pas")');await p.waitForTimeout(150);
for(let i=0;i<3;i++){await p.click('[data-ps="next"]:visible');await p.waitForTimeout(80);}
const qs=await p.evaluate(()=>window.__angles.BUILTIN.adjacents[0].steps.filter(s=>s.q&&s.q.k==='c').map(s=>s.q.a));ok(qs.includes(0)&&qs.includes(1),'oui et non mélangés '+qs);
await p.evaluate(()=>{const m=window.__angles.ALL.adjacents;m.O2={...m.O};m.render();});
await p.click('#ps-adjacents [data-tk="c"]:has-text("Oui")');await p.waitForTimeout(100);
m=await p.innerText('#ps-adjacents .try-msg');ok(/Tu as changé la figure/.test(m),'adjacents réparés : '+m);
/* 6. mesures : aucune ne se pose sur une autre (exercices au hasard, toutes les étapes) */
const ov=id=>p.evaluate(id=>{const ts=[...document.querySelectorAll(`#m-${id} svg text`)].filter(t=>t.textContent.trim()&&t.getBBox().width>0);const bx=ts.map(t=>({t:t.textContent,lbl:t.classList.contains('lbl'),r:t.getBoundingClientRect()}));const o=[];for(let i=0;i<bx.length;i++)for(let j=i+1;j<bx.length;j++){if(!bx[i].lbl&&!bx[j].lbl)continue;const a=bx[i].r,c=bx[j].r;if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>3&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>3)o.push(bx[i].t+'/'+bx[j].t);}return o;},id);
for(const [id,f] of [['lire','etoile'],['lire','trois'],['lire','paral'],['paralleles'],['opposes'],['somme']]){
  await p.goto(url(id));await p.waitForTimeout(200);if(f)await p.click(`#tf-lire [data-fig="${f}"]`);
  for(let k=0;k<3;k++){if(!(await p.$(`#m-${id} [data-fxrnd]`)))await p.click(`#m-${id} [data-fxtog]`);await p.click(`#m-${id} [data-fxrnd]`);await p.waitForTimeout(30);
    const o=await ov(id);const go=await p.$(`#m-${id} [data-fxgo]:not([disabled])`);
    if(go){await go.click();await p.waitForTimeout(50);for(let s=0;s<10;s++){o.push(...await ov(id));const nx=await p.$('[data-ps="next"]:visible');if(!nx)break;await nx.click();await p.waitForTimeout(30);}
      const q=await p.$('[data-ps="quit"]:visible, [data-ps="finish"]:visible');if(q)await q.click();await p.waitForTimeout(50);if(f){const bt=await p.$(`#tf-lire [data-fig="${f}"]`);if(bt)await bt.click();}}
    ok(!o.length,`chevauchement ${id} ${f||''} : ${[...new Set(o)].join(' ')}`);}}
console.log(bad.length||errs.length?'ERREURS\n'+[...bad,...errs].join('\n'):'lot 1 : tout est bon');
await b.close();process.exit(bad.length||errs.length?1:0);})();
