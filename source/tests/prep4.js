const { chromium, devices } = require('playwright');

async function answer(p,cur,wrong){
  if(cur.type==='num'){await p.fill('#prep-ans',String(wrong?cur.ans+3:cur.ans));await p.click('[data-px="ok"]');}
  else if(cur.type==='choice'){await p.click(`[data-ch="${wrong?(cur.ans+1)%cur.n:cur.ans}"]`);}
  else if(cur.type==='order'){const o=[...Array(cur.ni).keys()];if(wrong)o.reverse();for(const i of o)await p.click(`[data-or="${i}"]`);}
  else if(cur.type==='tap'){const t=wrong?[Number(Object.keys(cur.why)[0])]:cur.ans;for(const i of t)await p.click(`[data-tap="${i}"]`);await p.click('[data-px="tapok"]');}
  else {await p.click('[data-px="pdone"]');await p.waitForTimeout(30);await p.click(wrong?'[data-px="pko"]':'[data-px="pok"]');}
}
const CUR=()=>{const c=window.__angles.cur();return c?{cid:c.cid,type:c.it.type,ans:c.it.ans,n:(c.it.choices||[]).length,ni:(c.it.items||[]).length,why:c.it.why||{},part:c.part||''}:null;};
(async () => {
  const b = await chromium.launch();
  const out={};
  for (const [name,opt] of [['pc',{viewport:{width:1280,height:800}}],['tab',{viewport:{width:820,height:1180},hasTouch:true}],['phone',{viewport:{width:390,height:844},hasTouch:true,isMobile:true}]]) {
    const ctx=await b.newContext(opt);const p=await ctx.newPage();const errs=[];
    p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g/.test(m.text()))errs.push(m.text());});
    await p.goto('file://'+process.cwd()+'/test.html#sommaire');await p.waitForTimeout(250);
    await p.evaluate(()=>{localStorage.setItem('angles-intro','1');});
    await p.screenshot({path:`P-${name}-0-sommaire.png`});
    await p.evaluate(()=>{location.hash='#prep';});await p.waitForTimeout(250);
    await p.screenshot({path:`P-${name}-1-accueil.png`,fullPage:true});
    const ov=async(tag)=>{const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>(await p.evaluate(()=>innerWidth)))errs.push('OVERFLOW '+tag+' '+w);};
    await ov('home');
    // DIAG: answer all correctly except 2 wrong
    await p.click('[data-pp="diag"]');await p.waitForTimeout(150);
    let k=0,shot=false;
    while(true){
      const cur=await p.evaluate(CUR);
      if(!cur)break;
      const wrong=(k===1||k===4);
      await answer(p,cur,wrong);
      await p.waitForTimeout(60);
      if(k===1){await p.screenshot({path:`P-${name}-2-diag-faux.png`,fullPage:true});}
      await ov('diag'+k);
      await p.click('[data-px="next"]');await p.waitForTimeout(60);k++;
      if(k>30){errs.push('diag loop');break;}
    }
    out[name]={diagN:k};
    await p.screenshot({path:`P-${name}-3-diag-fin.png`,fullPage:true});
    await p.click('[data-px="home"]');await p.waitForTimeout(100);
    await p.screenshot({path:`P-${name}-4-accueil-apres.png`,fullPage:true});
    // TRAIN: first question wrong twice with hint, then rest right
    await p.click('[data-pp="train"]');await p.waitForTimeout(100);
    k=0;
    while(true){
      const cur=await p.evaluate(CUR);
      if(!cur)break;
      if(k===0&&cur.type!=='paper'){await p.click('[data-px="hint"]');await p.waitForTimeout(50);}
      if(k===0&&cur.type!=='paper'){await answer(p,cur,true);await p.waitForTimeout(50);await p.screenshot({path:`P-${name}-5-train-indice.png`,fullPage:true});}
      await answer(p,cur,false);
      await p.waitForTimeout(50);await ov('train'+k);
      if(k===0)await p.screenshot({path:`P-${name}-6-train-corrige.png`,fullPage:true});
      await p.click('[data-px="next"]');await p.waitForTimeout(50);k++;if(k>12){errs.push('train loop');break;}
    }
    out[name].trainN=k;
    await p.screenshot({path:`P-${name}-7-train-fin.png`,fullPage:true});
    await p.click('[data-px="home"]');
    // EXAM
    await p.click('[data-pp="exam"]');await p.waitForTimeout(100);
    k=0;
    while(true){
      const cur=await p.evaluate(CUR);
      if(!cur)break;
      if(k===0)await p.screenshot({path:`P-${name}-8-exam-q1.png`,fullPage:true});
      const wrong=k%4===2;
      await answer(p,cur,wrong);
      await p.waitForTimeout(40);k++;if(k>16){errs.push('exam loop');break;}
    }
    out[name].examN=k;
    await p.screenshot({path:`P-${name}-9-exam-fin.png`,fullPage:true});
    await ov('examfin');
    await p.click('[data-px="home"]');await p.waitForTimeout(80);
    await p.click('[data-pp="bilan"]');await p.waitForTimeout(80);
    out[name].bilan=await p.$eval('#prep-bilan',t=>t.value);
    await p.screenshot({path:`P-${name}-10-accueil-bilan.png`,fullPage:true});
    // profile add + rename
    await p.click('[data-pp="add"]');await p.fill('[data-pp="name"]','Léo');await p.click('[data-pp="addok"]');await p.waitForTimeout(50);
    out[name].profiles=await p.$$eval('[data-pp="sel"] option',o=>o.map(x=>x.textContent));
    // lesson + back button
    await p.click('[data-pp="train"]');await p.waitForTimeout(60);
    await p.click('[data-px="lesson"]');await p.waitForTimeout(400);
    out[name].afterLesson={hash:await p.evaluate(()=>location.hash),back:await p.isVisible('#prep-back'),lesson:await p.evaluate(()=>location.hash==='#lexique'/* le lexique n'a pas de pas à pas : il s'ouvre */||!!document.querySelector('.mod:not([hidden]) .in-lesson, .mod.in-lesson:not([hidden])'))};
    await p.screenshot({path:`P-${name}-11-lecon.png`});
    await p.click('#prep-back');await p.waitForTimeout(200);
    out[name].backOk=await p.evaluate(()=>location.hash==='#prep'&&!!window.__angles.cur());
    out[name].errs=errs;
    const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('angles-prep-v1')));
    out[name].stored=Object.values(st.profiles).map(x=>x.name+': sessions '+x.sessions.length+', comps '+Object.keys(x.res).length);
    await ctx.close();
  }
  console.log(JSON.stringify(out,null,1));await b.close();})();
