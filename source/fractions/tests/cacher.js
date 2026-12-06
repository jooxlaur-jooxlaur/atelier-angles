// « Cacher les résultats » cache vraiment (vérification après l'avant → après, dans la peau de l'adulte) :
// - dans chaque onglet, « À retenir » se replie (il donnait la réponse de l'exemple : « 1/4 + 2/4 = 3/4 » sous « 1/4 + 2/4 = ? »),
//   et revient avec « Voir la réponse » ;
// - Fractions et entiers, ② Rangés : pas de « = 1 », « = 3/4 » sur le dessin ; Une quantité, ② Partagé : pas de « 5 par part ».
// Lancer depuis source/fractions : NODE_PATH=$(npm root -g) node tests/cacher.js
const {chromium}=require('playwright');
const path=require('path');
const FILE='file://'+path.resolve(__dirname,'..','atelier-fractions.html');
let fails=0;const bad=m=>{fails++;console.log('ÉCHEC',m);};
(async()=>{
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:414,height:896}});p.setDefaultTimeout(5000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
await p.goto(FILE);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('fr-intro','1');});await p.reload();await p.waitForTimeout(300);
const ids=await p.evaluate(()=>Object.keys(window.__fractions.ALL));let n=0;
for(const id of ids){await p.evaluate(i=>location.hash='#'+i,id);await p.waitForTimeout(250);
  const h=p.locator(`#tl-${id} [data-act="__hide"]`);if(!(await h.count()))continue;n++;
  const rules=()=>p.evaluate(i=>getComputedStyle(document.querySelector(`#m-${i} .retenir .rules`)).display!=='none',id);
  if(!(await rules()))bad(`${id} : « À retenir » replié alors que rien n'est caché`);
  await h.click();await p.waitForTimeout(150);
  if(await rules())bad(`${id} : résultats cachés, mais « À retenir » reste ouvert (il donne la réponse de l'exemple)`);
  const un=p.locator(`#un-${id} [data-v="1"]`);if(await un.count()){await un.click();await p.waitForTimeout(400);await p.waitForFunction(i=>window.__fractions.ALL[i].at==null,id,{timeout:8000});
    const t=await p.evaluate(i=>document.querySelector('#sv-'+i).textContent.replace(/\s+/g,' '),id);
    if(id==='entiers'&&/=/.test(t))bad(`entiers : résultats cachés, le dessin montre encore « = … » : ${t.slice(0,80)}`);
    if(id==='quantite'&&/\d+ par part/.test(t))bad(`quantite : résultats cachés, le titre du dessin donne « … par part » : ${t.slice(0,80)}`);}
  const rv=p.locator(`#ro-${id} [data-rev]`);if(await rv.count()){await rv.first().click();await p.waitForTimeout(150);if(!(await rules()))bad(`${id} : « Voir la réponse » ne rouvre pas « À retenir »`);}
  await p.evaluate(i=>{const m=window.__fractions.ALL[i];m.cache=false;m.revealed=false;m.render();},id);}
if(n<8)bad(`seulement ${n} onglets avec « Cacher les résultats »`);
errs.forEach(e=>bad('erreur JS : '+e));
await b.close();
console.log(fails?`${fails} ÉCHEC(S)`:`CACHER LES RÉSULTATS (${n} onglets) : TOUT EST OK`);process.exit(fails?1:0);
})();
