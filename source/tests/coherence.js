const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const url='file://'+process.cwd()+'/test.html';const issues=[];let n=0;
for(const m of ['nature','lire','adjacents','complementaires','supplementaires','somme','opposes','bissectrice','paralleles','triangle']){
  await p.goto(url+'#'+m);await p.waitForTimeout(80);
  const opts=await p.$$eval(`#m-${m} .cta-row [data-psel] option`,os=>os.map(o=>o.value));
  for(const o of opts){await p.evaluate(([m,o])=>{const s=document.querySelector(`#m-${m} .cta-row [data-psel]`);s.value=o;s.dispatchEvent(new Event('change',{bubbles:true}));},[m,o]);await p.evaluate(id=>document.querySelector(`#m-${id} .cta-row [data-ps="start"]`).click(),m);
    for(let k=0;k<25;k++){n++;
      const d=await p.evaluate(id=>{const c=document.querySelector(`#ps-${id} .consigne`).innerText;const vis=document.getElementById('sv-'+id).textContent+' '+document.getElementById('ro-'+id).innerText;return {c,vis,step:document.querySelector(`#ps-${id} .ps-top .small`).innerText};},m);
      const nums=(d.c.match(/\d+(,\d+)?°/g)||[]).map(x=>x.replace('°','')).filter(x=>!['0','90','180','60'].includes(x));
      const missing=nums.filter(x=>!new RegExp('(^|[^\\d])'+x+'([^\\d]|$)').test(d.vis));
      if(missing.length)issues.push(`${m} · ${d.step} · annonce ${missing.join(', ')}° absent de l'écran : « ${d.c.slice(0,90)} »`);
      const nx=await p.$(`#ps-${m} [data-ps="next"]`);if(!nx)break;await nx.click();await p.waitForTimeout(20);}
    await p.evaluate(id=>{const b=document.querySelector(`#ps-${id} [data-ps="stop"],#ps-${id} [data-ps="finish"]`);if(b)b.click();},m);}
}
/* Cerveau fatigué : chaque étape est courte (32 mots, 4 phrases, 20 mots par phrase au plus) et s'affiche une phrase par ligne */
await p.goto(url+'#nature');await p.waitForTimeout(80);
issues.push(...await p.evaluate(()=>{const A=window.__angles,r=[],cl=s=>String(s||'').replace(/\^/g,'').replace(/\*\*/g,''),W=s=>cl(s).split(/\s+/).filter(w=>/[A-Za-zÀ-ÿ0-9]/.test(w)).length;
  for(const L of Object.values(A.BUILTIN))for(const l of L)l.steps.forEach((s,i)=>{for(const x of [s.text,s.answer]){if(!x)continue;const S=A.sentLines(x),mx=Math.max(...S.map(W));
    if(W(x)>32||S.length>4||mx>20)r.push(`${l.id} étape ${i+1} trop longue (${W(x)} mots, ${S.length} phrases) : ${cl(x).slice(0,70)}…`);}});
  if(A.sentLines("a et c sont face à face. b et d aussi.").length!==2)r.push('sentLines : « b et d » pas coupé');
  return r;}));
await p.evaluate(()=>document.querySelector('#m-nature .cta-row [data-ps="start"]').click());
const lns=await p.evaluate(()=>document.querySelectorAll('#ps-nature .consigne .ln').length);if(lns<2)issues.push(`consigne : une phrase par ligne attendue (${lns})`);
console.log('étapes',n,'erreurs',errs);console.log(issues.join('\n')||'aucune incohérence');await b.close();})();
