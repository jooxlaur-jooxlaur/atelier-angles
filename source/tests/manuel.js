/* Ce que le manuel de l'élève demande et que l'appli ne faisait pas (audit-angles.md, section 6 ; aucun texte ni figure de l'éditeur, seulement le type de question).
   G1 : « On ne peut pas savoir » est parfois LA bonne réponse. « Prouver que deux droites sont (ou non) parallèles » (parprouv) :
   2 angles au même carrefour (collés ou face à face) ne disent rien de l'autre droite, même si le dessin a l'air parallèle.
   Vérifie : la variante arrive (assez souvent, pas toujours), la géométrie (face à face = même mesure, collés = 180°),
   « On ne peut pas savoir » est la bonne réponse seulement là, chaque mauvais choix dit pourquoi, la correction, l'écran (414 et 320 px).
   G2 : un même couple d'angles peut avoir 2 noms (opposes) : collés = adjacents et supplémentaires, face à face = opposés seulement,
   à 2 carrefours entre les parallèles = supplémentaires seulement ; somme refaite, chaque mauvais choix dit pourquoi, écran.
   G3 : « (OM) est-elle la bissectrice ? » : mesures égales ou mêmes petits traits = oui, mesures presque égales = non (≠),
   ni mesure ni codage = on ne peut pas savoir ; la figure refaite (mesures, petits traits), chaque mauvais choix dit pourquoi, écran.
   G4 : une série de 4 questions sur la même figure. G5 : niveaux sans couleur qui juge (un rond qui se remplit), jamais « 0/9 » en fin d'entraînement. */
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
/* G2 : un même couple d'angles peut avoir 2 noms (opposes) */
const H=await p.evaluate(()=>{const A=window.__angles,out={n:0,v:0,by:{},bad:[]},strip=s=>s.replace(/<\/?[a-z][^>]*>/gi,"");
  for(let i=0;i<3000;i++){const it=A.GENS.opposes();out.n++;if(!it.noms){if(/Adjacents et/.test((it.choices||[]).join("|")))out.bad.push("choix G2 hors variante");continue;}
    out.v++;out.by[it.noms]=(out.by[it.noms]||0)+1;const m=[...strip(it.sol).matchAll(/(\d+)° \+ (\d+)° = (\d+)°/g)][0];
    if(!m||+m[1]+ +m[2]!==+m[3])out.bad.push("somme fausse : "+strip(it.sol));const s=m?+m[3]:0,x=m?+m[1]:0,y=m?+m[2]:0;
    const want=it.noms==="adj"?2:it.noms==="memeIn"?1:3;if(it.ans!==want)out.bad.push("bonne réponse "+it.ans+" pour "+it.noms);
    if(it.noms!=="opp"&&s!==180)out.bad.push(it.noms+" : somme "+s+" et pas 180");
    if(it.noms==="opp"&&(x!==y||s===180))out.bad.push("opposés : "+x+" et "+y);
    it.wrong.forEach((w,j)=>{if(j!==it.ans&&!w)out.bad.push("choix "+j+" sans pourquoi");if(j===it.ans&&w)out.bad.push("pourquoi sur la bonne réponse");});
    if(!/On sait|adjacents|supplémentaires|opposés/.test(strip(it.sol)))out.bad.push("correction vide");
    const fig=it.fig.match(/>(\d+)°</g)||[];if(fig.length!==2)out.bad.push("mesures sur la figure : "+fig.length);}
  return out;});
ok(!H.bad.length,`${W} G2 : ${[...new Set(H.bad)].slice(0,4).join(" | ")}`);
ok(H.v>0.15*H.n&&H.v<0.35*H.n&&H.by.adj&&H.by.opp&&H.by.memeIn,`${W} G2 : la variante arrive ${H.v} fois sur ${H.n} (${JSON.stringify(H.by)})`);
const got2=await p.evaluate(()=>{const A=window.__angles;let it,k=0;do it=A.GENS.opposes();while(it.noms!=="adj"&&++k<800);if(it.noms!=="adj")return false;A.prepShow('opposes',it);return true;});await p.waitForTimeout(150);
if(!got2)ok(false,`${W} G2 : aucun couple collé en 800 tirages`);else{
await p.click('[data-ch="0"]');await p.waitForTimeout(150);const u1=await p.innerText('#prep');
ok(/aussi supplémentaires/.test(u1),`${W} G2 : « Adjacents seulement » : le pourquoi (${u1.slice(0,160).replace(/\n/g," ")})`);
await p.click('[data-ch="2"]');await p.waitForTimeout(150);const jt2=/Juste/.test(await p.innerText('#prep'));
ok(jt2&&!!(await p.$('[data-px="next"]')),`${W} G2 : « Adjacents et supplémentaires » : juste, « Suivant »`);
const ov2=await p.evaluate(()=>[...document.querySelectorAll('#prep *')].filter(e=>!e.closest('svg')&&e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+1).length);
ok(ov2===0,`${W} G2 : rien ne déborde (${ov2})`);
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/manuel-g2-${W}.png`,fullPage:true});}
/* G3 : « (OM) est-elle la bissectrice ? » oui / non / on ne peut pas savoir */
const K=await p.evaluate(()=>{const A=window.__angles,out={n:0,v:0,by:{},bad:[]},strip=s=>s.replace(/<\/?[a-z][^>]*>/gi,"");
  for(let i=0;i<3000;i++){const it=A.GENS.bissectrice();out.n++;if(!it.bon)continue;out.v++;out.by[it.bon]=(out.by[it.bon]||0)+1;
    const m=(it.fig.match(/>(\d+)°</g)||[]).map(t=>+t.replace(/\D/g,"")),ticks=(it.fig.match(/class="tick/g)||[]).length,want={egal:0,code:0,diff:1,rien:2}[it.bon];
    if(it.ans!==want)out.bad.push(it.bon+" : bonne réponse "+it.ans);
    if(it.bon==="egal"&&!(m.length===2&&m[0]===m[1]&&!ticks))out.bad.push("egal : "+m+" traits "+ticks);
    if(it.bon==="diff"&&!(m.length===2&&m[0]!==m[1]&&Math.abs(m[0]-m[1])<=5&&!ticks))out.bad.push("diff : "+m+" traits "+ticks);
    if(it.bon==="code"&&!(m.length===0&&ticks===4))out.bad.push("code : "+m+" traits "+ticks);
    if(it.bon==="rien"&&!(m.length===0&&ticks===0))out.bad.push("rien : "+m+" traits "+ticks);
    if(m.length===2&&m[0]+m[1]>178)out.bad.push("angle trop grand "+m);
    it.wrong.forEach((w,j)=>{if(j!==it.ans&&!w)out.bad.push("choix "+j+" sans pourquoi");if(j===it.ans&&w)out.bad.push("pourquoi sur la bonne réponse");});
    const so=strip(it.sol);if(it.bon==="diff"&&!/≠/.test(so))out.bad.push("diff sans ≠");if(it.bon==="rien"&&!/on ne peut pas savoir/.test(so))out.bad.push("rien : correction");if(/n'est pas|ne peut pas/.test(so)!==(it.ans>0))out.bad.push("correction qui ne va pas avec la réponse : "+so);}
  return out;});
ok(!K.bad.length,`${W} G3 : ${[...new Set(K.bad)].slice(0,4).join(" | ")}`);
ok(K.v>0.2*K.n&&K.v<0.4*K.n&&K.by.egal&&K.by.code&&K.by.diff&&K.by.rien,`${W} G3 : la variante arrive ${K.v} fois sur ${K.n} (${JSON.stringify(K.by)})`);
const got3=await p.evaluate(()=>{const A=window.__angles;let it,k=0;do it=A.GENS.bissectrice();while(it.bon!=="diff"&&++k<800);if(it.bon!=="diff")return false;A.prepShow('bissectrice',it);return true;});await p.waitForTimeout(150);
if(!got3)ok(false,`${W} G3 : aucune mesure presque égale en 800 tirages`);else{
await p.click('[data-ch="0"]');await p.waitForTimeout(150);const v1=await p.innerText('#prep');
ok(/regarde les mesures/.test(v1)&&/pas égales/.test(v1),`${W} G3 : « Oui » sur 32° et 35° : le pourquoi (${v1.slice(0,160).replace(/\n/g," ")})`);
await p.click('[data-ch="1"]');await p.waitForTimeout(150);const jt3=/Juste/.test(await p.innerText('#prep'));await p.click('[data-px="sol"]');await p.waitForTimeout(150);
ok(jt3&&/≠/.test(await p.innerText('#prep')),`${W} G3 : « Non » : juste, la correction avec ≠`);
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/manuel-g3-${W}.png`,fullPage:true});}
/* G5 : niveaux sans couleur qui juge, jamais un grand « 0/9 » */
const R5=await p.evaluate(()=>{const A=window.__angles,P=A.PSget(),out=[];
  for(const okN of [0,3,9]){P.res=Array.from({length:9},(_,i)=>({cid:"paires",ok:i<okN}));P.type="train";const h=A.prepSummaryHTML().replace(/<\/?[a-z][^>]*>/gi," ").replace(/\s+/g," ");out.push([okN,h]);}
  const css=[...document.styleSheets].flatMap(s=>{try{return[...s.cssRules]}catch(e){return[]}}).filter(r=>/\.lvl/.test(r.selectorText||"")).map(r=>r.cssText).join(" ");
  return{out,css};});
for(const [k,h] of R5.out){ok(!/\b\d+\s*\/\s*\d+\b/.test(h),`${W} G5 : un score « N/M » à la fin d'un entraînement (${k} justes) : ${h.slice(0,160)}`);
  ok(k?new RegExp(k+" (sur 9, toutes )?du premier coup").test(h):/9 questions travaillées avec de l'aide/.test(h)&&/Ce n'est pas grave/.test(h),`${W} G5 : fin d'entraînement (${k} justes) : ${h.slice(0,200)}`);}
ok(!/--bad|--ok|--a\)/.test(R5.css),`${W} G5 : un niveau dit par une couleur qui juge : ${R5.css.slice(0,200)}`);
/* G4 : une série de 4 questions sur la même figure (paires) */
const S4=await p.evaluate(()=>{const A=window.__angles,out={n:0,v:0,bad:[]},IX={ai:0,co:1,opp:2,adj:3};
  for(let i=0;i<2000;i++){const it=A.GENS.paires();out.n++;if(!it.serie)continue;out.v++;
    if(it.parts.length!==4||new Set(it.parts.map(p=>p.rel)).size!==4)out.bad.push("pas 4 sortes de couples");
    const keys=new Set();it.parts.forEach(p=>{const [a,b]=p.kq,r=A.relKQ(a,b);if(r!==p.rel)out.bad.push("relation "+r+" ≠ "+p.rel);if(p.ans!==IX[p.rel])out.bad.push("bonne réponse");
      const k=[a+"",b+""].sort().join("|");if(keys.has(k))out.bad.push("même couple 2 fois");keys.add(k);
      if((p.fig.match(/class="w k-/g)||[]).length!==2)out.bad.push("pas 2 angles coloriés");
      p.wrong.forEach((w,j)=>{if(j!==p.ans&&!w)out.bad.push("choix sans pourquoi");});});
    /* même figure : les droites et les lettres sont les mêmes d'une question à l'autre */
    const bare=f=>f.replace(/<path[^>]*class="(w|arc) [^"]*"[^>]*>/g,"");if(new Set(it.parts.map(p=>bare(p.fig))).size!==1)out.bad.push("la figure change d'une question à l'autre");
    const items=A.mkItems("paires");if(items.length>1&&!items.every(x=>/Étape \d sur 4/.test(x.part)))out.bad.push("étapes");}
  /* une question ratée revient seule, jamais une série de 4 */
  let multiAgain=0;for(let i=0;i<300;i++)if(A.mkItems("paires",false,true).length>1)multiAgain++;if(multiAgain)out.bad.push("série reposée après une erreur : "+multiAgain);
  return out;});
ok(!S4.bad.length,`${W} G4 : ${[...new Set(S4.bad)].slice(0,4).join(" | ")}`);
ok(S4.v>0.1*S4.n&&S4.v<0.3*S4.n,`${W} G4 : la série arrive ${S4.v} fois sur ${S4.n}`);
const got4=await p.evaluate(()=>{const A=window.__angles;let L,k=0;do L=A.mkItems("paires");while(L.length<2&&++k<400);if(L.length<2)return false;A.prepItems('paires',L);return true;});
if(!got4)ok(false,`${W} G4 : aucune série en 400 tirages`);else{
await p.waitForTimeout(150);
const w0=await p.evaluate(()=>{const it=window.__angles.cur().it;return it.ans===0?1:0;});
await p.click(`[data-ch="${w0}"]`);await p.waitForTimeout(150);
const t4=await p.innerText('#prep');ok(/Regarde bien : ils sont/.test(t4)&&/Étape 1 sur 4/.test(t4)&&/Même figure/.test(t4),`${W} G4 : 1re question de la série, mauvais choix expliqué (${t4.slice(0,200).replace(/\n/g," ")})`);
const ov4=await p.evaluate(()=>[...document.querySelectorAll('#prep *')].filter(e=>!e.closest('svg')&&e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+1).length);
ok(ov4===0,`${W} G4 : rien ne déborde (${ov4})`);
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/manuel-g4-${W}.png`,fullPage:true});}
await p.context().close();}
await b.close();
console.log(bad.length||errs.length?'ERREURS\n'+[...bad,...errs].join('\n'):'manuel : tout est bon');})();
