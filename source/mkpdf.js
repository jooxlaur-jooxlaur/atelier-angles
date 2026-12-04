const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({colorScheme:'light'});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+process.cwd()+'/atelier-angles-hors-ligne.html#memo');await p.waitForTimeout(500);
  await p.evaluate(()=>document.fonts.ready);
  await p.pdf({path:'fiche-memo-angles.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
  console.log('errs',errs);await b.close();
})();
