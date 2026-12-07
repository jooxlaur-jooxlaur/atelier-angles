/* Le stylo sur les dessins (comme dans l'appli des angles) : ✏️ en haut à droite de chaque dessin.
   1. Sur chaque notion : on dessine, le dessin de la notion ne bouge pas (le doigt ne coupe pas, ne colorie pas), le trait reste
      quand la notion se redessine (un bouton touché), « ✓ Fini » range le stylo, une pastille dit qu'il y a des traits.
   2. Règle accrochée aux coins des tablettes, gomme, annuler, tout effacer.
   3. Pas de « Prolonger » ici (pas de droites à prolonger) ; ✏️ ne cache aucun nombre ni mot du dessin.
   4. 320 et 414 px : rien ne déborde, les boutons du stylo se touchent au doigt. */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const bad=[],errs=[];const ok=(c,m)=>{if(!c)bad.push(m);};
for(const w of [320,414]){const p=await (await b.newContext({viewport:{width:w,height:896},hasTouch:true})).newPage();p.on('pageerror',e=>errs.push(w+' '+e.message));await p.route(/fonts/,r=>r.abort());
await p.goto('file://'+path.resolve('atelier-fractions.html'));await p.evaluate(()=>{localStorage.clear();localStorage.setItem('fr-intro','1');});await p.reload();await p.waitForTimeout(300);
const ids=await p.evaluate(()=>Object.keys(window.__fractions.ALL).filter(id=>document.getElementById('sv-'+id)));
ok(ids.length>=8,'notions avec un dessin : '+ids);
for(const id of (w===414?ids:ids.slice(0,3))){
  await p.evaluate(id=>location.hash='#'+id,id);await p.waitForTimeout(250);const st=`#m-${id} .stage`;
  const tog=p.locator(st+' .ink-tog');ok(await tog.count()===1,id+' : pas de ✏️');if(!await tog.count())continue;
  const s0=await p.evaluate(id=>JSON.stringify(window.__fractions.ALL[id].getState()),id);
  await tog.evaluate(e=>e.scrollIntoView({block:'center'}));await tog.click();
  const box=await p.locator('#sv-'+id).boundingBox();const X=f=>box.x+box.width*f,Y=f=>box.y+box.height*f;
  await p.mouse.move(X(.3),Y(.5));await p.mouse.down();for(let i=1;i<=15;i++)await p.mouse.move(X(.3+i*.02),Y(.5+Math.sin(i/2)*.08));await p.mouse.up();
  await p.mouse.click(X(.5),Y(.5));
  const r=await p.evaluate(id=>({S:window.__fractions.INK[id].S.length,paths:document.querySelectorAll(`#sv-${id} g.ink > *`).length,st:JSON.stringify(window.__fractions.ALL[id].getState())}),id);
  ok(r.S===2&&r.paths===2,`${id} : 2 traits attendus (${r.S} gardés, ${r.paths} dessinés)`);ok(r.st===s0,id+' : le stylo a changé le dessin de la notion');
  ok(!await p.locator(st+' [data-ink="t"][data-v="x"]').count(),id+' : « Prolonger » n\'a rien à faire ici');
  await p.click(st+' [data-ink="off"]');
  ok(await p.locator(st+' .ink-tog .dotb').count()===1,id+' : pastille « il y a des traits » absente');
  /* la notion se redessine (un bouton) : les traits restent */
  const btn=p.locator(`#tl-${id} button:not([disabled])`).first();if(await btn.count()){await btn.evaluate(e=>e.scrollIntoView({block:'center'}));await btn.click();await p.waitForTimeout(120);}
  ok(await p.evaluate(id=>document.querySelectorAll(`#sv-${id} g.ink > *`).length,id)===2,id+' : les traits disparaissent quand le dessin change');
  const cover=await p.evaluate(id=>{const c=document.querySelector(`#m-${id} .stage .ink-tog`).getBoundingClientRect();return [...document.querySelectorAll(`#sv-${id} text`)].filter(x=>{const r=x.getBoundingClientRect();return r.width&&x.textContent.trim()&&r.right>c.left+2&&r.left<c.right-2&&r.bottom>c.top+2&&r.top<c.bottom-2;}).map(x=>x.textContent);},id);
  ok(!cover.length,`${w} ${id} : ✏️ cache un texte du dessin : ${cover}`);
}
/* règle, gomme, annuler, tout effacer (Couper et prendre) */
if(w===414){const id='parts',st='#m-parts .stage';await p.evaluate(()=>location.hash='#parts');await p.waitForTimeout(250);
  await p.click(st+' .ink-tog');await p.click(st+' [data-ink="clear"]');
  const corner=await p.evaluate(()=>{const s=document.querySelector('#sv-parts');const r=[...s.querySelectorAll('rect')].find(r=>!r.closest('g.ink')&&!r.classList.contains('ink-catch')&&+r.getAttribute('width')>20&&+r.getAttribute('width')<390&&+r.getAttribute('height')>20);
    const x=+r.getAttribute('x'),y=+r.getAttribute('y'),pt=s.createSVGPoint();pt.x=x+3;pt.y=y+4;const q=pt.matrixTransform(s.getScreenCTM());return{x,y,sx:q.x,sy:q.y};});
  await p.click(st+' [data-ink="t"][data-v="l"]');await p.mouse.move(corner.sx,corner.sy);await p.mouse.down();await p.mouse.move(corner.sx+120,corner.sy+60,{steps:5});await p.mouse.up();
  const L=await p.evaluate(()=>window.__fractions.INK.parts.S.slice(-1)[0]);const corners=await p.evaluate(()=>[...document.querySelectorAll('#sv-parts rect')].filter(r=>!r.closest('g.ink')&&!r.classList.contains('ink-catch')).flatMap(r=>{const x=+r.getAttribute('x')||0,y=+r.getAttribute('y')||0,w=+r.getAttribute('width'),h=+r.getAttribute('height');return [[x,y],[x+w,y],[x,y+h],[x+w,y+h]];}).concat([...document.querySelectorAll('#sv-parts line')].filter(l=>!l.closest('g.ink')).flatMap(l=>[[+l.getAttribute('x1'),+l.getAttribute('y1')],[+l.getAttribute('x2'),+l.getAttribute('y2')]])));
  ok(L&&L.t==="l"&&corners.some(c=>c[0]===L.pts[0][0]&&c[1]===L.pts[0][1])&&Math.hypot(L.pts[0][0]-corner.x-3,L.pts[0][1]-corner.y-4)<11,'règle accrochée à un coin ou un bout de trait du dessin : '+JSON.stringify(L)+' '+JSON.stringify(corner));
  const box=await p.locator('#sv-parts').boundingBox();
  await p.click(st+' [data-ink="t"][data-v="p"]');await p.mouse.move(box.x+box.width*.2,box.y+box.height*.8);await p.mouse.down();await p.mouse.move(box.x+box.width*.7,box.y+box.height*.8,{steps:8});await p.mouse.up();
  ok(await p.evaluate(()=>window.__fractions.INK.parts.S.length)===2,'règle + stylo');
  await p.click(st+' [data-ink="t"][data-v="e"]');await p.mouse.move(box.x+box.width*.45,box.y+box.height*.75);await p.mouse.down();await p.mouse.move(box.x+box.width*.45,box.y+box.height*.85,{steps:6});await p.mouse.up();
  ok(await p.evaluate(()=>window.__fractions.INK.parts.S.map(k=>k.t).join(''))==="l",'gomme : le trait du stylo part');
  await p.click(st+' [data-ink="undo"]');ok(await p.evaluate(()=>window.__fractions.INK.parts.S.length)===2,'annuler la gomme');
  await p.click(st+' [data-ink="clear"]');ok(await p.evaluate(()=>window.__fractions.INK.parts.S.length)===0,'tout effacer');
  await p.click(st+' [data-ink="off"]');}
/* mise en page avec la barre du stylo ouverte */
await p.evaluate(()=>location.hash='#parts');await p.waitForTimeout(200);await p.click('#m-parts .stage .ink-tog');
const M=await p.evaluate(()=>({ov:document.documentElement.scrollWidth>innerWidth,b:Math.min(...[...document.querySelectorAll('#m-parts .ink-bar .btn')].map(x=>x.getBoundingClientRect().height)),t:document.querySelector('#m-parts .ink-tog').getBoundingClientRect().height}));
ok(!M.ov,w+' : la page déborde');ok(M.b>=40&&M.t>=40,w+' : boutons du stylo trop petits '+JSON.stringify(M));
await p.locator('#m-parts .stage').screenshot({path:`/tmp/fr-ink-${w}.png`}).catch(()=>{});
await p.close();}
ok(!errs.length,'erreurs JS : '+errs.join(' | '));
console.log(bad.length?'ÉCHEC\n- '+bad.join('\n- '):'stylo sur les dessins : tout est bon');await b.close();process.exit(bad.length?1:0);})();
