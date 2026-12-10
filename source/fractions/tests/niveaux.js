/* Niveaux sans couleur qui juge (les 2 applis, 10 décembre) : « Où en est … ? » = un rond qui se remplit, une seule couleur,
   des mots de chemin (On commence, On avance, Acquis) ; jamais « N/M réussis », jamais « À revoir ». Les angles : tests/manuel.js (G5). */
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await (await b.newContext({viewport:{width:414,height:896}})).newPage(),bad=[];
await p.goto('file://'+path.resolve(__dirname,'..','atelier-fractions.html')+'#prep');await p.waitForTimeout(300);
const key=await p.evaluate(()=>Object.keys(localStorage).find(k=>/prep/.test(k)));
if(!key)bad.push("profil de Préparer introuvable");else{
await p.evaluate(k=>{const o=JSON.parse(localStorage.getItem(k));const pr=Object.values(o.profiles)[0];const ids=pr.inc||[];pr.res={};[[1,1,1,1,1],[1,0,1,0,1],[0,0,0,1],[0,0]].forEach((r,i)=>{if(ids[i])pr.res[ids[i]]=r;});localStorage.setItem(k,JSON.stringify(o));},key);
await p.reload();await p.waitForTimeout(400);
const R=await p.evaluate(()=>{const c=[...document.querySelectorAll('.card')].find(e=>/Où en est/.test(e.textContent));const t=c?c.innerText:"";
  const css=[...document.styleSheets].flatMap(s=>{try{return[...s.cssRules]}catch(e){return[]}}).filter(r=>/\.lvl/.test(r.selectorText||"")).map(r=>r.cssText).join(" ");
  const kinds=c?[...c.querySelectorAll('i.lvl')].map(i=>i.className):[];return{t,css,kinds};});
if(!/On commence/.test(R.t)||!/On avance/.test(R.t)||!/Acquis/.test(R.t))bad.push("mots des niveaux : "+R.t.slice(0,200));
if(/À revoir|\d+\/\d+ réussis/.test(R.t))bad.push("un mot ou un score qui juge : "+R.t.slice(0,200));
if(/--bad|--ok|--num/.test(R.css))bad.push("un niveau dit par une couleur qui juge : "+R.css.slice(0,200));
if(!R.kinds.some(k=>/rouge/.test(k)))bad.push("le test n'a pas fabriqué de niveau « On commence »");}
await b.close();console.log(bad.length?'ERREURS\n'+bad.join('\n'):'niveaux (fractions) : tout est bon');})();
