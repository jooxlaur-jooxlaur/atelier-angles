/* Le Tableau (expliquer n'importe quel exercice sur tablette) et le stylo posé sur toutes les figures.
   1. Outils : triangle en 3 traits, point sur un côté, prolonger (segment → prolongé → droite → demi-droite), régler une mesure, colorier.
   2. Exemple « deux droites + sécante » : déclarer parallèles, régler 56°, colorier → « Exercice sur la figure » prérempli, pas à pas jusqu'à la rédaction.
   3. Main levée → « Mettre au propre » : triangle d'un seul trait (somme 180°), 3 traits séparés, un trait qui part d'un autre (point sur le trait),
      deux traits qui se croisent (point au croisement) ; le stylo se range tout seul ; « Garder mon tracé » laisse le dessin devant, avec les mesures.
   4. Renommer un point (les angles marqués suivent), enregistrer / nouvelle / ouvrir, annuler / rétablir.
   5. Le stylo sur une autre figure (Parallèles) : stylo, règle, prolonger un trait, gomme, annuler ; il ne bouge pas la figure.
   6. 320 et 414 px : rien ne déborde, la figure reste visible, les boutons se touchent au doigt ; ✏️ ne cache rien (il va dans un coin libre). */
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const body=fs.readFileSync('atelier-angles.html','utf8');
fs.writeFileSync('test.html','<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>'+body+'</body></html>');
const b=await chromium.launch();const bad=[],errs=[];const ok=(c,m)=>{if(!c)bad.push(m);};
for(const w of [320,414]){
const p=await (await b.newContext({viewport:{width:w,height:896},hasTouch:true})).newPage();p.on('pageerror',e=>errs.push(w+' '+e.message));p.on('dialog',d=>d.type()==='prompt'?d.accept('Ex 67 test'):d.accept());
await p.goto('file://'+process.cwd()+'/test.html');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('angles-intro','1');});await p.reload();
await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(400);
const scr=([x,y])=>p.evaluate(([x,y])=>{const s=document.querySelector('#sv-tableau'),pt=s.createSVGPoint();pt.x=x;pt.y=y;const r=pt.matrixTransform(s.getScreenCTM());return{x:r.x,y:r.y};},[x,y]);
const tap=async(x,y)=>{const q=await scr([x,y]);await p.mouse.click(q.x,q.y);await p.waitForTimeout(50);};
/* la figure reste collée en haut sur téléphone : on amène le bouton au milieu de l'écran, comme le ferait le doigt */
const press=async sel=>{await p.locator(sel).first().evaluate(e=>e.scrollIntoView({block:'center'}));try{await p.click(sel,{timeout:4000});}catch(e){await p.screenshot({path:'/tmp/claude-0/s/537691904339/scratchpad/fail.png'});const r=await p.locator(sel).first().evaluate(e=>{const r=e.getBoundingClientRect();const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [r.y,innerHeight,t&&t.outerHTML.slice(0,200)];});throw new Error('press '+sel+' '+JSON.stringify(r));}};
const tool=async a=>{const v=await p.locator(`#tl-tableau [data-act="${a}"]`).isVisible();if(!v)await press('#tl-tableau .more-btn');await press(`#tl-tableau [data-act="${a}"]`);await p.waitForTimeout(70);};
const T=()=>p.evaluate(()=>JSON.parse(JSON.stringify(window.__angles.ALL.tableau.T)));
const G=()=>p.evaluate(()=>window.__angles.ALL.tableau.geom());
const msg=()=>p.locator('#ro-tableau').innerText();
const lbl=()=>p.evaluate(()=>[...document.querySelectorAll('#sv-tableau text.lbl')].map(t=>t.textContent));
const stroke=async pts=>{let q=await scr(pts[0]);await p.mouse.move(q.x,q.y);await p.mouse.down();for(const a of pts.slice(1)){q=await scr(a);await p.mouse.move(q.x,q.y);}await p.mouse.up();await p.waitForTimeout(40);};
const jit=(a,b,n,j)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n;o.push([a[0]+(b[0]-a[0])*t+Math.sin(i*1.7)*j,a[1]+(b[1]-a[1])*t+Math.cos(i*2.3)*j]);}return o;};
const inside=async V=>{const cx=V.reduce((s,v)=>s+v.x,0)/V.length,cy=V.reduce((s,v)=>s+v.y,0)/V.length;for(const v of V){const d=Math.hypot(cx-v.x,cy-v.y)||1;await tap(v.x+(cx-v.x)/d*22,v.y+(cy-v.y)/d*22);}};
const figs=async()=>{if(!await p.evaluate(()=>{const d=document.querySelector('#ro-tableau .tb-figs');return !d||d.open;}))await p.click('#ro-tableau .tb-figs summary');await p.waitForTimeout(40);};
const fresh=async()=>{await figs();const n=p.locator('[data-tb="new"]');if(await n.count()&&await n.isEnabled())await n.click();await p.waitForTimeout(60);};
const pen=()=>p.click('#m-tableau .stage .ink-tog');
if(w===414){
/* ---------- 1. outils ---------- */
await tool('seg');for(const [a,c] of [[[60,250],[340,250]],[[60,250],[160,40]],[[160,40],[340,250]]]){await tap(...a);await tap(...c);}
let t=await T();ok(t.P.length===3&&t.L.length===3&&t.L.every(l=>l.k==="seg"),'triangle en 3 traits : '+JSON.stringify(t));
await tool('pt');await tap(200,251);t=await T();ok(t.P.some(x=>x.t==="o"),'point posé sur un côté = point du trait : '+JSON.stringify(t.P));
await tool('ext');await tap(110,145);t=await T();const lx=t.L.find(l=>l.k!=="seg");ok(lx&&lx.k==="ext",'prolonger 1 fois : segment prolongé '+JSON.stringify(t.L));
await tap(110,145);await tap(110,145);t=await T();ok(t.L.some(l=>l.k==="ray"),'prolonger 3 fois : demi-droite '+JSON.stringify(t.L));await tap(110,145);t=await T();ok(t.L.every(l=>l.k==="seg"),'prolonger 4 fois : retour au segment');
let g=await G();const A=g.pts.A;await tool('set');await tap(A.x+30,A.y-10);ok(await p.locator('#tb-v').count(),'« Régler une mesure » ouvre la case');
await p.fill('#tb-v','55');await p.click('[data-tb="setok"]');await p.waitForTimeout(80);
const BAC=await p.evaluate(()=>{const m=window.__angles.ALL.tableau,M=window.__angles.fxModel(m.geom());const a=M.angles.find(a=>a.V==="A"&&a.atom);return a&&a.v;});ok(BAC===55,'angle en A réglé à 55° : '+BAC);
await tool('ang');await tap(A.x+30,A.y-10);t=await T();ok(Object.values(t.mk).includes("a")&&(await lbl()).includes("55°"),'angle colorié orange avec sa mesure '+JSON.stringify(t.mk)+' '+await lbl());
await tap(A.x+30,A.y-10);await tap(A.x+30,A.y-10);ok((await lbl()).includes("?"),'3e toucher : rose « ? » (à trouver)');
/* ---------- 2. exemple sécante + parallèles + exercice ---------- */
await fresh();await figs();await p.click('[data-tb="ex"][data-k="sec"]');await p.waitForTimeout(100);
await tool('par');await tap(300,82);await tap(300,210);ok(/maintenant parallèles/.test(await msg()),'parallèles déclarées : '+(await msg()).slice(0,200));
g=await G();ok(g.par.length===1,'le moteur voit les parallèles : '+JSON.stringify(g.par));
await tool('set');await tap(g.pts.E.x+25,g.pts.E.y-12);await p.fill('#tb-v','56');await p.click('[data-tb="setok"]');g=await G();
await tool('ang');await tap(g.pts.E.x+25,g.pts.E.y-12);for(let i=0;i<3;i++)await tap(g.pts.F.x+25,g.pts.F.y-12);
t=await T();ok(Object.values(t.mk).sort().join()==="a,c",'un donné, un à trouver : '+JSON.stringify(t.mk));
await p.click('#ro-tableau [data-fxtog]');await p.waitForTimeout(100);const fx=await msg();ok(/56/.test(fx)&&/DFM/.test(fx),'exercice prérempli : '+fx.slice(0,300));
await p.click('#ro-tableau [data-fxgo]');await p.waitForTimeout(200);
const steps=await p.evaluate(()=>((window.__angles.TMPP.tableau||{steps:[]}).steps||[]).map(s=>s.text||""));
ok(steps.length>=3&&steps.some(s=>/correspondants/.test(s))&&steps.some(s=>/Donc/.test(s)),'pas à pas avec correspondants et rédaction : '+steps.join(' | ').slice(0,400));
await press('#ps-tableau [data-ps="stop"]');await p.waitForTimeout(80);ok(!await p.locator('#ps-tableau [data-ps="stop"]').isVisible(),'« Quitter » ferme le pas à pas');
if(await p.locator('#ro-tableau [data-fxtog]').count())await p.click('#ro-tableau [data-fxtog]').catch(()=>{});
/* ---------- 3. main levée → au propre ---------- */
const sketches={
  tri:[[...jit([70,240],[330,250],14,3),...jit([330,250],[180,60],14,3).slice(1),...jit([180,60],[78,234],14,3).slice(1)]],
  tri3:[jit([70,240],[330,250],12,3),jit([336,246],[180,64],12,3),jit([176,58],[76,236],12,3)],
  T:[jit([40,200],[360,200],16,2),jit([200,203],[260,50],12,2)],
  X:[jit([40,80],[360,220],16,2),jit([80,270],[300,30],16,2)]};
const want={tri:[3,3,{f:3}],tri3:[3,3,{f:3}],T:[4,2,{f:3,o:1}],X:[5,2,{f:4,x:1}]};
for(const [k,S] of Object.entries(sketches)){await fresh();await pen();for(const s of S)await stroke(s);
  ok(await p.evaluate(()=>window.__angles.INK.tableau.S.length)===S.length,k+' : traits du stylo enregistrés');
  await p.click('#m-tableau .ink-bar [data-ink="clean"]');t=await T();const c={};t.P.forEach(x=>c[x.t]=(c[x.t]||0)+1);
  ok(t.P.length===want[k][0]&&t.L.length===want[k][1]&&JSON.stringify(c)===JSON.stringify(want[k][2]),`${k} au propre : ${JSON.stringify(c)} ${t.L.length} traits`);
  ok(!await p.evaluate(()=>window.__angles.INK.tableau.on),k+' : le stylo se range après « Mettre au propre »');
  ok(/Au propre/.test(await msg()),k+' : message « Au propre »');
  if(k==="tri"){await tool('ang');g=await G();await inside(Object.values(g.pts));const L=(await lbl()).map(x=>parseInt(x));ok(L.length===3&&L.reduce((s,x)=>s+x,0)===180,'triangle au propre : 3 mesures, somme 180° : '+L);
    await tool('keep');ok(await p.evaluate(()=>document.querySelector('#sv-tableau').classList.contains('tb-keep')&&document.querySelectorAll('#sv-tableau .tb-sk').length===1),'« Garder mon tracé » : dessin à main levée devant');
    ok((await lbl()).length===3,'« Garder mon tracé » garde les mesures');
    await p.locator('#m-tableau .stage').screenshot({path:'/tmp/tableau-main-levee.png'}).catch(()=>{});
    await tool('keep');ok(!await p.evaluate(()=>document.querySelector('#sv-tableau').classList.contains('tb-keep')),'« Garder mon tracé » s\'enlève');
    ok(await p.evaluate(()=>{const m=window.__angles.ALL.tableau,st=JSON.parse(JSON.stringify(m.getState()));m.setState(st);return (m.T.sk||[]).length===1;}),'le tracé à main levée voyage avec la figure (enregistrer / ouvrir)');}}
await fresh();await tool('clean');ok(/Dessine d'abord/.test(await msg()),'« Mettre au propre » sans dessin : explique quoi faire');
/* ---------- 4. renommer, enregistrer / ouvrir, annuler / rétablir ---------- */
await fresh();await tool('seg');await tap(60,250);await tap(340,250);await tap(60,250);await tap(160,40);
g=await G();await tool('ang');await tap(g.pts.A.x+30,g.pts.A.y-8);t=await T();const k0=Object.keys(t.mk)[0];
await tool('nm');await tap(g.pts.A.x,g.pts.A.y);await p.fill('#tb-n','K');await p.click('[data-tb="nmok"]');t=await T();
ok(t.P.some(x=>x.n==="K")&&!t.P.some(x=>x.n==="A")&&Object.keys(t.mk).length===1&&Object.keys(t.mk)[0].split('|')[1]==="K",'renommer A en K : angle marqué suit '+k0+' → '+JSON.stringify(t.mk));
const before=JSON.stringify((await T()).P);await figs();await p.click('[data-tb="save"]');await p.waitForTimeout(80);
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('angles-tableau-v1')||'{}').figs?.[0]?.nm)==="Ex 67 test",'figure enregistrée sur l\'appareil');
await fresh();ok((await T()).P.length===0,'nouvelle figure vide');
await figs();await p.click('[data-tb="open"]');ok(JSON.stringify((await T()).P)===before,'figure rouverte à l\'identique');
const n0=(await T()).L.length;await tool('seg');await tap(160,40);await tap(340,250);ok((await T()).L.length===n0+1,'un trait de plus');
await press('#tl-tableau [data-act="undo"]');ok((await T()).L.length===n0,'annuler');await press('#tl-tableau [data-act="redo"]');ok((await T()).L.length===n0+1,'rétablir');
/* la figure survit au rechargement de la page */
await p.reload();await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(300);ok((await T()).L.length===n0+1,'figure retrouvée après rechargement');
/* ---------- 5. le stylo sur une autre figure ---------- */
await p.evaluate(()=>location.hash='#paralleles');await p.waitForTimeout(300);const st='#m-paralleles .stage';
const fig0=await p.evaluate(()=>JSON.stringify(window.__angles.ALL.paralleles.getState()));
await p.click(st+' .ink-tog');const box=await p.locator('#sv-paralleles').boundingBox();const X=f=>box.x+box.width*f,Y=f=>box.y+box.height*f;
await p.mouse.move(X(.2),Y(.2));await p.mouse.down();for(let i=1;i<=20;i++)await p.mouse.move(X(.2+i*.01),Y(.2+Math.sin(i/3)*.05));await p.mouse.up();
await p.click(st+' [data-ink="t"][data-v="l"]');await p.mouse.move(X(.1),Y(.8));await p.mouse.down();await p.mouse.move(X(.5),Y(.6),{steps:5});await p.mouse.up();
await p.click(st+' [data-ink="t"][data-v="x"]');
const mid=await p.evaluate(()=>{const s=document.querySelector('#sv-paralleles');const l=[...s.querySelectorAll('line')].find(x=>!x.closest('g.ink')&&!/tick/.test(x.getAttribute('class')||''));const pt=s.createSVGPoint();pt.x=(+l.getAttribute('x1')+ +l.getAttribute('x2'))/2;pt.y=(+l.getAttribute('y1')+ +l.getAttribute('y2'))/2;const q=pt.matrixTransform(s.getScreenCTM());return{x:q.x,y:q.y};});
await p.mouse.click(mid.x,mid.y);await p.waitForTimeout(60);
let S=await p.evaluate(()=>window.__angles.INK.paralleles.S.map(k=>k.t).join(''));ok(S==="plx",'stylo, règle, prolonger : '+S);
const ext=await p.evaluate(()=>{const k=window.__angles.INK.paralleles.S[2],vb=document.querySelector('#sv-paralleles').viewBox.baseVal,e=([x,y])=>x<=vb.x+1||x>=vb.x+vb.width-1||y<=vb.y+1||y>=vb.y+vb.height-1;return e(k.pts[0])&&e(k.pts[1]);});ok(ext,'prolonger va jusqu\'aux bords de la figure');
ok(await p.evaluate(()=>JSON.stringify(window.__angles.ALL.paralleles.getState()))===fig0,'le stylo ne bouge pas la figure');
await p.click(st+' [data-ink="t"][data-v="e"]');await p.mouse.move(X(.2),Y(.2));await p.mouse.down();for(let i=1;i<=20;i++)await p.mouse.move(X(.2+i*.01),Y(.2+Math.sin(i/3)*.05));await p.mouse.up();
S=await p.evaluate(()=>window.__angles.INK.paralleles.S.map(k=>k.t).join(''));ok(S==="lx",'gomme : le trait à main levée part '+S);
await p.click(st+' [data-ink="undo"]');S=await p.evaluate(()=>window.__angles.INK.paralleles.S.map(k=>k.t).join(''));ok(S==="plx",'annuler la gomme '+S);
await p.click(st+' [data-ink="off"]');ok(await p.locator(st+' .ink-tog .dotb').count()===1,'stylo rangé : pastille « il y a des traits »');
}
/* ---------- 6. mise en page ---------- */
await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(300);await fresh();await figs();await p.click('[data-tb="ex"][data-k="tri67"]');await p.waitForTimeout(100);
const L=await p.evaluate(()=>{const s=document.querySelector('#sv-tableau').getBoundingClientRect(),bt=[...document.querySelectorAll('#tl-tableau button')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect());
  return{ov:document.documentElement.scrollWidth>innerWidth,h:s.height,wd:s.width,minB:Math.min(...bt.map(r=>r.height)),tog:document.querySelector('#m-tableau .ink-tog').getBoundingClientRect().height};});
ok(!L.ov,w+' : la page déborde');ok(L.h>=180&&L.wd>=w-60,w+' : figure trop petite '+JSON.stringify(L));ok(L.minB>=40&&L.tog>=40,w+' : boutons trop petits pour le doigt '+JSON.stringify(L));
await pen();const L2=await p.evaluate(()=>({ov:document.documentElement.scrollWidth>innerWidth,b:Math.min(...[...document.querySelectorAll('#m-tableau .ink-bar .btn')].map(b=>b.getBoundingClientRect().height))}));
ok(!L2.ov&&L2.b>=40,w+' : barre du stylo '+JSON.stringify(L2));await pen();
/* ✏️ ne cache ni texte ni point, sur chaque figure */
for(const id of await p.evaluate(()=>[...document.querySelectorAll('.stage .ink-tog')].map(t=>t.closest('section').id.slice(2)))){await p.evaluate(id=>location.hash='#'+id,id);await p.waitForTimeout(150);
  const cv=await p.evaluate(id=>{const c=document.querySelector(`#m-${id} .stage .ink-tog`).getBoundingClientRect();return [...document.querySelectorAll(`#sv-${id} text,#sv-${id} circle`)].filter(x=>!x.closest('g.ink')).filter(x=>{const r=x.getBoundingClientRect();return (r.width||r.height)&&r.right>c.left+2&&r.left<c.right-2&&r.bottom>c.top+2&&r.top<c.bottom-2;}).map(x=>x.textContent||x.tagName);},id);
  ok(!cv.length,`${w} ${id} : ✏️ cache ${cv}`);}
await p.close();}
ok(!errs.length,'erreurs JS : '+errs.join(' | '));
console.log(bad.length?'ÉCHEC\n- '+bad.join('\n- '):'tableau et stylo : tout est bon');await b.close();process.exit(bad.length?1:0);})();
