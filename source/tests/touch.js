// Vrai glisser au doigt (événements tactiles CDP) : la page ne doit pas défiler, l'angle doit changer
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const out={};const errs=[];
for(const [nm,vp] of [['phone',{width:390,height:844}],['tablette',{width:820,height:1180}]]){
  const ctx=await b.newContext({viewport:vp,hasTouch:true,isMobile:nm==='phone'});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  const cdp=await ctx.newCDPSession(p);
  const swipe=async(x,y,dx,dy)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/10,y:y+dy*i/10}]});await p.waitForTimeout(16);}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(150);};
  await p.goto('file://'+process.cwd()+'/test.html');await p.evaluate(()=>localStorage.setItem('angles-intro','1'));
  out[nm]={};
  for(const m of ['nature','adjacents','complementaires','supplementaires','somme','opposes','bissectrice','paralleles','triangle']){
    await p.goto('file://'+process.cwd()+'/test.html#'+m);await p.reload();await p.waitForTimeout(200);
    await p.$eval(`#sv-${m}`,e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(150);
    const k=await p.$eval(`#sv-${m} .handle .knob`,e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};});
    const ro0=await p.$eval(`#ro-${m}`,e=>e.innerText);const y0=await p.evaluate(()=>scrollY);
    await swipe(k.x,k.y,-30,-120);   // doigt sur le rond, glisse vers le haut
    const y1=await p.evaluate(()=>scrollY);const ro1=await p.$eval(`#ro-${m}`,e=>e.innerText);
    // doigt sur la figure, loin des ronds
    const box=await p.$eval(`#sv-${m}`,e=>{const r=e.getBoundingClientRect();return{x:r.x+8,y:r.y+r.height-12};});
    await swipe(box.x,box.y,0,-150);const y2=await p.evaluate(()=>scrollY);
    out[nm][m]={pageBougeAvecLeRond:y1!==y0,angleChange:ro1!==ro0,pageBougeSurFigure:y2!==y1};
  }
  // en dehors de la figure (texte) : la page doit défiler
  await p.goto('file://'+process.cwd()+'/test.html#nature');await p.waitForTimeout(200);await p.evaluate(()=>scrollTo(0,0));
  const t=await p.$eval('#m-nature .mod-head p',e=>{const r=e.getBoundingClientRect();return{x:r.x+20,y:r.y+8};});
  const s0=await p.evaluate(()=>scrollY);await swipe(t.x,t.y+200,0,-200);out[nm].texteDefile=(await p.evaluate(()=>scrollY))!==s0;
  // figure fixe d'un exercice : la page doit défiler
  await p.goto('file://'+process.cwd()+'/test.html#prep');await p.waitForTimeout(200);await p.click('[data-pp="one"][data-c="supplement"]');await p.waitForTimeout(150);
  const f=await p.$('#prep .exfig');if(f){await p.evaluate(()=>scrollTo(0,0));const r=await f.boundingBox();const s1=await p.evaluate(()=>scrollY);await swipe(r.x+r.width/2,r.y+r.height/2,0,-200);out[nm].exerciceDefile=(await p.evaluate(()=>scrollY))!==s1;}
  await ctx.close();
}
out.errs=errs;console.log(JSON.stringify(out,null,1));await b.close();})();
