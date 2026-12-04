// Fiche mémo des fractions : 2 pages A4, à partir de l'onglet « Fiche mémo ».
const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({colorScheme:'light'});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+process.cwd()+'/atelier-fractions-hors-ligne.html#memo');await p.waitForTimeout(500);
  await p.evaluate(()=>document.fonts.ready);
  await p.pdf({path:'fiche-memo-fractions.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
  console.log('erreurs',errs);await b.close();
})();
