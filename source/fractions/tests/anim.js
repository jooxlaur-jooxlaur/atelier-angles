// Avant → après (Fractions et entiers, Une quantité, Multiplier) : l'élève ou l'adulte contrôle le mouvement.
// - un exemple cliqué montre le départ, et rien ne bouge tout seul ;
// - « ② … » fait glisser lentement vers l'arrivée (1,5 s au moins), « ① … » ramène au départ, autant de fois qu'on veut ;
// - demi-tour en route : ça repart d'où ça en est, sans sauter.
// Lancer depuis source/fractions : NODE_PATH=$(npm root -g) node tests/anim.js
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
const M={entiers:['packed','pack'],quantite:['grouped','grp'],fois:['grouped','grp']};
for(const [id,[flag,key]] of Object.entries(M)){const f0=fails;
  await p.evaluate(i=>location.hash='#'+i,id);await p.waitForTimeout(400);
  const st=()=>p.evaluate(([i,f])=>{const m=window.__fractions.ALL[i];return {moving:m.at!=null,at:m.at,end:!!m.st[f]};},[id,flag]);
  const btn=v=>p.locator(`#m-${id} [data-act="${key}"][data-v="${v}"]`).first();
  const pressed=async v=>(await btn(v).getAttribute('aria-pressed'))==='true';
  const until=async(want,max=8000)=>{let s=await st();for(let t=0;t<max&&(s.moving||s.end!==want);t+=150){await p.waitForTimeout(150);s=await st();}return s;};
  if(!(await btn(0).count())||!(await btn(1).count())){bad(`${id} : pas de boutons ① / ②`);continue;}
  // 0. ① / ② collés sous le dessin (téléphone : la carte des résultats ne doit pas s'intercaler)
  for(const w of [414,320]){await p.setViewportSize({width:w,height:w===414?896:568});await p.waitForTimeout(150);
    const gap=await p.evaluate(([i,k])=>{const a=document.querySelector(`#m-${i} .stage`).getBoundingClientRect(),c=document.querySelector(`#m-${i} [data-act="${k}"][data-v="1"]`).getBoundingClientRect();return Math.round(c.top-a.bottom);},[id,key]);
    if(gap<0||gap>40)bad(`${id} à ${w} px : les boutons ① / ② sont à ${gap} px du dessin (impossible de regarder le dessin en appuyant)`);}
  await p.setViewportSize({width:414,height:896});await p.waitForTimeout(150);
  // 1. un exemple : le départ, et rien ne bouge tout seul
  await p.locator(`#m-${id} [data-act="ex"]`).nth(1).click();
  for(const t of [500,1500,3000]){await p.waitForTimeout(t===500?500:t===1500?1000:1500);const s=await st();if(s.moving||s.end)bad(`${id} : ${t/1000} s après l'exemple, le dessin bouge tout seul`);}
  if(!(await pressed(0)))bad(`${id} : après un exemple, « ① » n'est pas le bouton allumé`);
  // 2. ② : ça glisse lentement vers l'arrivée
  await btn(1).click();await p.waitForTimeout(300);let s=await st();if(!s.moving)bad(`${id} : « ② » ne fait pas bouger le dessin`);
  await p.waitForTimeout(1100);s=await st();if(!s.moving)bad(`${id} : « ② » : le mouvement dure moins de 1,5 s (trop rapide)`);
  s=await until(true);if(s.moving||!s.end)bad(`${id} : « ② » : l'arrivée n'est pas montrée`);
  if(!(await pressed(1)))bad(`${id} : à l'arrivée, « ② » n'est pas allumé`);
  // 3. ① : retour au départ, puis encore ② (aller-retour)
  await btn(0).click();await p.waitForTimeout(300);s=await st();if(!s.moving)bad(`${id} : « ① » ne fait pas revenir en glissant`);
  s=await until(false);if(s.moving||s.end)bad(`${id} : « ① » : le départ n'est pas remontré`);
  await btn(1).click();s=await until(true);if(!s.end)bad(`${id} : 2e aller : l'arrivée n'est pas montrée`);
  // 4. demi-tour en route : pas de saut
  await btn(0).click();await p.waitForTimeout(700);const mid=(await st()).at;await btn(1).click();await p.waitForTimeout(60);const af=(await st()).at;
  if(mid==null||af==null||Math.abs(af-mid)>0.2)bad(`${id} : demi-tour en route : le dessin saute (${mid} → ${af})`);
  s=await until(true);if(!s.end)bad(`${id} : après le demi-tour, l'arrivée n'est pas montrée`);
  console.log(`${id} : ${fails===f0?'ok':'problèmes'}`);
}
errs.forEach(e=>bad('erreur JS : '+e));
await b.close();
console.log(fails?`${fails} ÉCHEC(S)`:'AVANT → APRÈS : TOUT EST OK');process.exit(fails?1:0);
})();
