const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const url='file://'+process.cwd()+'/test.html';const issues=[];let n=0;
for(const m of ['nature','lire','adjacents','complementaires','supplementaires','somme','opposes','bissectrice','paralleles','triangle']){
  await p.goto(url+'#'+m);await p.waitForTimeout(80);
  const opts=await p.$$eval(`#ps-${m} [data-psel] option`,os=>os.map(o=>o.value));
  for(const o of opts){await p.selectOption(`#ps-${m} [data-psel]`,o);await p.evaluate(id=>document.querySelector(`#ps-${id} [data-ps="start"]`).click(),m);
    for(let k=0;k<25;k++){n++;
      const d=await p.evaluate(id=>{const c=document.querySelector(`#ps-${id} .consigne`).innerText;const vis=document.getElementById('sv-'+id).textContent+' '+document.getElementById('ro-'+id).innerText;return {c,vis,step:document.querySelector(`#ps-${id} .ps-top .small`).innerText};},m);
      const nums=(d.c.match(/\d+(,\d+)?°/g)||[]).map(x=>x.replace('°','')).filter(x=>!['0','90','180','60'].includes(x));
      const missing=nums.filter(x=>!new RegExp('(^|[^\\d])'+x+'([^\\d]|$)').test(d.vis));
      if(missing.length)issues.push(`${m} · ${d.step} · annonce ${missing.join(', ')}° absent de l'écran : « ${d.c.slice(0,90)} »`);
      const nx=await p.$(`#ps-${m} [data-ps="next"]`);if(!nx)break;await nx.click();await p.waitForTimeout(20);}
    await p.evaluate(id=>{const b=document.querySelector(`#ps-${id} [data-ps="stop"],#ps-${id} [data-ps="finish"]`);if(b)b.click();},m);}
}
console.log('étapes',n,'erreurs',errs);console.log(issues.join('\n')||'aucune incohérence');await b.close();})();
