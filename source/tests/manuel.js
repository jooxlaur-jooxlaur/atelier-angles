/* Ce que le manuel de l'élève demande et que l'appli ne faisait pas (audit-angles.md, section 6 ; aucun texte ni figure de l'éditeur, seulement le type de question).
   G1 : « On ne peut pas savoir » est parfois LA bonne réponse. « Prouver que deux droites sont (ou non) parallèles » (parprouv) :
   2 angles au même carrefour (collés ou face à face) ne disent rien de l'autre droite, même si le dessin a l'air parallèle.
   Vérifie : la variante arrive (assez souvent, pas toujours), la géométrie (face à face = même mesure, collés = 180°),
   « On ne peut pas savoir » est la bonne réponse seulement là, chaque mauvais choix dit pourquoi, la correction, l'écran (414 et 320 px). */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),bad=[],errs=[],ok=(c,m)=>{if(!c)bad.push(m);};
for(const W of [414,320]){const p=await (await b.newContext({viewport:{width:W,height:W===320?568:896}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/test.html#prep');await p.evaluate(()=>localStorage.setItem('angles-intro','1'));await p.reload();await p.waitForTimeout(300);
const G=await p.evaluate(()=>{const A=window.__angles,out={n:0,nsp:0,bad:[]},strip=s=>s.replace(/<\/?[a-z][^>]*>/gi,"");
  for(let i=0;i<3000;i++){const it=A.GENS.parprouv();out.n++;
    if(!it.nsp){if(it.ans===2)out.bad.push("« On ne peut pas savoir » juste sans la variante");continue;}
    out.nsp++;const m=[...strip(it.q).matchAll(/= (\d+)°/g)].map(x=>+x[1]);
    if(it.ans!==2||!/On ne peut pas savoir/.test(it.choices[2]))out.bad.push("variante : la bonne réponse n'est pas « On ne peut pas savoir »");
    if(!(m.length===2&&(m[0]===m[1]||m[0]+m[1]===180)))out.bad.push("géométrie : "+m.join(" et ")+" ne sont ni égaux ni à 180° (pas au même carrefour)");
    if(!it.wrong[0]||!it.wrong[1]||!/dessin/.test(it.wrong[0]))out.bad.push("un mauvais choix sans son pourquoi");
    if(!/on ne peut pas savoir/.test(strip(it.sol))||!/On sait que/.test(strip(it.sol))||/face à face/.test(strip(it.sol)))out.bad.push("correction : "+strip(it.sol));}
  return out;});
ok(!G.bad.length,`${W} : ${[...new Set(G.bad)].slice(0,4).join(" | ")}`);
ok(G.nsp>0.2*G.n&&G.nsp<0.4*G.n,`${W} : la variante arrive ${G.nsp} fois sur ${G.n} (entre 20 et 40 %)`);
/* à l'écran : « Oui » (le dessin a l'air parallèle) → le pourquoi ; puis « On ne peut pas savoir » → juste, la correction */
const got=await p.evaluate(()=>{const A=window.__angles;let it,k=0;do it=A.GENS.parprouv();while(!it.nsp&&++k<500);if(!it.nsp)return false;A.prepShow('parprouv',it);return true;});await p.waitForTimeout(150);
if(!got){ok(false,`${W} : aucune question « On ne peut pas savoir » en 500 tirages`);await p.context().close();continue;}
await p.click('[data-ch="0"]');await p.waitForTimeout(150);const t1=await p.innerText('#prep');
ok(/on ne se fie jamais au dessin/i.test(t1)&&/ne disent rien de/.test(t1),`${W} : « Oui » : le pourquoi s'affiche (${t1.slice(0,160).replace(/\n/g," ")})`);
await p.click('[data-ch="2"]');await p.waitForTimeout(150);const jt=/Juste/.test(await p.innerText('#prep'));await p.click('[data-px="sol"]');await p.waitForTimeout(150);const t2=await p.innerText('#prep');
ok(jt&&/on ne peut pas savoir si/i.test(t2)&&!!(await p.$('[data-px="next"]')),`${W} : « On ne peut pas savoir » : juste, la correction, « Suivant »`);
const ov=await p.evaluate(()=>[...document.querySelectorAll('#prep *')].filter(e=>!e.closest('svg')&&e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+1).length);
ok(ov===0,`${W} : rien ne déborde (${ov})`);
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/manuel-${W}.png`,fullPage:true});
await p.context().close();}
await b.close();
console.log(bad.length||errs.length?'ERREURS\n'+[...bad,...errs].join('\n'):'manuel : tout est bon');})();
