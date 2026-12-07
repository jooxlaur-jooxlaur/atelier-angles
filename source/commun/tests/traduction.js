/* Élève allophone : la page traduite par le navigateur (Google Traduction dans Chrome, Safari, Edge) doit marcher comme en français.
   Faux traducteur (faux-traducteur.js) : comme Chrome, il remplace chaque texte par <font>…</font> et retraduit ce qui change.
   1. Chaque notion : outils, toucher la figure, pas à pas (Suivant, réponse tapée, Précédent, Quitter), ✏️ : rien ne casse, l'étape avance.
   2. Les notations restent telles quelles (translate="no") : noms d'angles ^ABC^, fractions empilées, lettres et mesures des figures.
   3. Préparer le contrôle : une question se pose et se corrige.
   Lancer depuis source/ : node commun/tests/traduction.js angles|fractions */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const app=process.argv[2]||'angles';const SRC=app==='angles'?'atelier-angles.html':'fractions/atelier-fractions.html';const KEY=app==='angles'?'angles-intro':'fr-intro';
(async()=>{let body=fs.readFileSync(SRC,'utf8');
if(!/^\s*<!doctype/i.test(body))body='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>'+body+'</body></html>';
const page=path.join(path.dirname(path.resolve(SRC)),'test-traduction.html');fs.writeFileSync(page,body);
const FT=fs.readFileSync(path.join(__dirname,'faux-traducteur.js'),'utf8');
const b=await chromium.launch();const bad=[],errs=[],info={};const ok=(c,m)=>{if(!c)bad.push(m);};
const p=await (await b.newContext({viewport:{width:414,height:896},hasTouch:true})).newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|net::/.test(m.text()))errs.push('console: '+m.text());});await p.route(/fonts\.g/,r=>r.abort());
await p.goto('file://'+page);await p.evaluate(k=>{localStorage.clear();localStorage.setItem(k,'1');},KEY);await p.reload();await p.waitForTimeout(300);
await p.evaluate(FT);await p.evaluate(()=>window.__fauxTraducteur('es'));await p.waitForTimeout(100);
const ids=await p.evaluate(()=>[...document.querySelectorAll('section.mod')].filter(s=>s.querySelector('.stage svg')).map(s=>s.id.slice(2)));
const press=async loc=>{try{await loc.evaluate(e=>e.scrollIntoView({block:'center'}));await loc.click({timeout:2500});return true;}catch(e){return false;}};
/* notation = noms d'angles, fractions empilées, et tout texte de figure fait de lettres de points, nombres et signes (pas « prise », « part 4 ») */
const protect=async()=>p.evaluate(()=>{const bad=[],sym=t=>/^[\s\dA-ZΔ∆'’(),.°=+×÷−\-?≃≈<>%\/:;\[\]·…]*$/.test(t);
  document.querySelectorAll('.hat,.fr,svg text').forEach(e=>{const raw=e.textContent.replace(/[‹›]/g,'');if(e.tagName.toLowerCase()==='text'&&!sym(raw))return;if(/‹/.test(e.textContent))bad.push((e.getAttribute('class')||e.tagName)+' « '+raw.slice(0,12)+' »');});return bad;});
let steps=0,lessons=0;const prot=new Set();
for(const id of ids){await p.evaluate(id=>location.hash='#'+id,id);await p.waitForTimeout(200);
  const tools=p.locator(`#tl-${id} button[data-act]:not([disabled])`);const n=Math.min(await tools.count(),3);for(let i=0;i<n;i++){await press(tools.nth(i));await p.waitForTimeout(40);}
  const box=await p.locator(`#m-${id} .stage svg`).first().boundingBox();if(box){await p.mouse.click(box.x+box.width*.55,box.y+box.height*.55);await p.waitForTimeout(40);}
  /* ✏️ : un trait puis Fini */
  const tog=p.locator(`#m-${id} .stage .ink-tog`);if(await tog.count()&&await press(tog)){const bx=await p.locator(`#m-${id} .stage svg`).first().boundingBox();await p.mouse.move(bx.x+bx.width*.3,bx.y+bx.height*.3);await p.mouse.down();await p.mouse.move(bx.x+bx.width*.6,bx.y+bx.height*.4,{steps:6});await p.mouse.up();
    ok(await p.evaluate(id=>document.querySelectorAll(`#m-${id} g.ink > *`).length>0,id),id+' : le stylo ne dessine plus sur la page traduite');await press(p.locator(`#m-${id} .stage [data-ink="off"]`));}
  const st=p.locator(`#m-${id} [data-ps="start"]`).first();
  if(await st.count()&&await press(st)){lessons++;await p.waitForTimeout(150);const card=p.locator(`#ps-${id}`);
    let prev=await card.innerText().catch(()=>'');
    for(let k=0;k<6;k++){const inp=card.locator('input.ansin, .try input').first();if(await inp.count()&&await inp.isVisible().catch(()=>false)){await inp.fill('1');await inp.press('Enter');await p.waitForTimeout(60);}
      const nx=card.locator('[data-ps="next"]').first();if(!await nx.count()||!await nx.isEnabled().catch(()=>false))break;if(!await press(nx))break;await p.waitForTimeout(90);
      const now=await card.innerText().catch(()=>'');if(now!==prev)steps++;else bad.push(id+' : « Suivant » ne change rien sur la page traduite');prev=now;}
    const pv=card.locator('[data-ps="prev"]').first();if(await pv.count())await press(pv);
    const q=card.locator('[data-ps="stop"]').first();if(await q.count())await press(q);await p.waitForTimeout(80);}
  (await protect()).forEach(c=>prot.add(id+':'+c));}
ok(lessons>=6,'pas à pas lancés : '+lessons);ok(steps>=lessons*2,'étapes qui avancent : '+steps);
ok(!prot.size,'notations traduites (à protéger par translate="no") : '+[...prot].slice(0,12).join(', '));
/* Préparer le contrôle : une question */
await p.evaluate(()=>location.hash='#prep');await p.waitForTimeout(250);
const go=p.locator('#prep button:not([disabled])').filter({hasText:/entra|test|commencer|départ/i}).first();
if(await go.count()&&await press(go)){await p.waitForTimeout(200);const inp=p.locator('#prep input:visible').first();if(await inp.count()){await inp.fill('3');await inp.press('Enter');await p.waitForTimeout(150);}
  else{const c=p.locator('#prep .opt:visible, #prep [data-opt]:visible, #prep .choice:visible').first();if(await c.count())await press(c);}
  info.prep=(await p.locator('#prep').innerText()).slice(0,160).replace(/\s+/g,' ');}
/* 3 bis. « Cacher » : chaque « ? » se montre d'un toucher, page traduite aussi */
{const id=app==='angles'?'complementaires':'parts',hid=app==='angles'?'[data-guess]':'[data-act="__hide"]';await p.evaluate(id=>location.hash='#'+id,id);await p.waitForTimeout(200);
  await press(p.locator(`#m-${id} ${hid}`).first());await p.waitForTimeout(120);const k=p.locator(`#m-${id} [data-pk]`).first();
  if(await k.count()){await k.evaluate(x=>x.scrollIntoView({block:'center'}));await k.click({force:true});await p.waitForTimeout(120);}
  ok(await p.evaluate(id=>document.querySelectorAll(`#m-${id} [data-pk].peeked`).length===1,id),id+' : un « ? » touché ne se montre pas sur la page traduite');
  await press(p.locator(`#m-${id} ${hid}`).first());}
/* 4. La voix : sur la page traduite, elle lit le texte traduit dans la langue de la page ; sinon le français, comme avant */
const spy=()=>{window.__said=[];try{speechSynthesis.speak=u=>window.__said.push({t:u.text,l:u.lang});speechSynthesis.cancel=()=>{};}catch(e){}};
const listen=async()=>{for(const id of ids){await p.evaluate(id=>location.hash='#'+id,id);await p.waitForTimeout(150);const st=p.locator(`#m-${id} [data-ps="start"]`).first();if(!await st.count()||!await press(st))continue;await p.waitForTimeout(120);
    const say=p.locator(`#ps-${id} button`).filter({hasText:/Écouter|Lire à voix haute/}).first();if(!await say.count()){const q=p.locator(`#ps-${id} [data-ps="stop"]`).first();if(await q.count())await press(q);continue;}
    await press(say);await p.waitForTimeout(100);const r=await p.evaluate(()=>window.__said.slice(-1)[0]);const q=p.locator(`#ps-${id} [data-ps="stop"]`).first();if(await q.count())await press(q);return {id,r};}return null;};
await p.evaluate(spy);const V1=await listen();
ok(V1&&V1.r&&V1.r.l==='es'&&/‹/.test(V1.r.t),'page traduite : la voix doit lire le texte traduit, en espagnol : '+JSON.stringify(V1).slice(0,200));
await p.reload();await p.waitForTimeout(300);await p.evaluate(spy);const V2=await listen();
ok(V2&&V2.r&&/^fr/.test(V2.r.l)&&!/‹/.test(V2.r.t),'page en français : la voix lit le français : '+JSON.stringify(V2).slice(0,200));
info.voix=[V1&&V1.r&&V1.r.t.slice(0,60),V2&&V2.r&&V2.r.t.slice(0,60)];
ok(!errs.length,'erreurs JS : '+[...new Set(errs)].slice(0,6).join(' | '));
console.log(JSON.stringify({app,ids:ids.length,lessons,steps,info}));
console.log(bad.length?'ÉCHEC\n- '+bad.join('\n- '):`page traduite (${app}) : tout est bon`);await b.close();fs.unlinkSync(page);process.exit(bad.length?1:0);})();
