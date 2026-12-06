const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});
const url='file://'+process.cwd()+'/test.html';const issues=[];let n=0,checked=0;
for(const m of ['nature','lire','adjacents','complementaires','supplementaires','somme','opposes','bissectrice','paralleles','triangle']){
  await p.goto(url+'#'+m);await p.waitForTimeout(80);
  const opts=await p.$$eval(`#m-${m} .cta-row [data-psel] option`,os=>os.map(o=>o.value));
  for(const o of opts){await p.evaluate(([m,o])=>{const s=document.querySelector(`#m-${m} .cta-row [data-psel]`);s.value=o;s.dispatchEvent(new Event('change',{bubbles:true}));},[m,o]);await p.evaluate(id=>document.querySelector(`#m-${id} .cta-row [data-ps="start"]`).click(),m);
    for(let k=0;k<25;k++){n++;
      const d=await p.evaluate(id=>{const hats=[...document.querySelectorAll(`#ps-${id} .consigne .hat`)].map(e=>e.textContent);const pts=[...document.getElementById('sv-'+id).querySelectorAll('text')].map(t=>t.textContent);const ro=document.getElementById('ro-'+id).innerText.replace(/\s+/g,'');return {hats,pts,ro,step:document.querySelector(`#ps-${id} .ps-top .small`).innerText,c:document.querySelector(`#ps-${id} .consigne`).innerText};},m);
      for(const h of d.hats){checked++;
        // chaque lettre du nom doit être un point de la figure (sauf triangle : A, B, C seuls)
        const letters=h.replace(/'/g,'').length===1?[h]:h.match(/[A-Za-z]'?/g);
        const miss=letters.filter(L=>!d.pts.includes(L));
        if(miss.length)issues.push(`${m} · ${d.step} · ^${h}^ : point(s) ${miss.join(',')} absent(s) de la figure`);
      }
      const nx=await p.$(`#ps-${m} [data-ps="next"]`);if(!nx)break;await nx.click();await p.waitForTimeout(20);}
    await p.evaluate(id=>{const b=document.querySelector(`#ps-${id} [data-ps="stop"],#ps-${id} [data-ps="finish"]`);if(b)b.click();},m);}
}
console.log('étapes',n,'noms vérifiés',checked);console.log(issues.join('\n')||'aucune incohérence de nom');await b.close();})();
