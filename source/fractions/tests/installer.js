// Installer les 2 applis sur la même tablette, et les garder hors ligne (demande de l'utilisateur, 7 décembre 2026).
// Le site est servi comme sur GitHub Pages (…/atelier-angles/ et …/atelier-angles/fractions/), Chrome dit ce qu'il comprend :
// - Angles : identifiant inchangé (/atelier-angles/ : l'appli déjà installée reste la même), territoire (scope) qui
//   N'englobe PAS fractions/ (sinon : « déjà installée » sur la page des fractions) ;
// - Fractions : identifiant inchangé (liens déjà partagés), territoire fractions/ ;
// - les deux installables, depuis les liens partagés ; les deux se rouvrent réseau coupé.
// Lancer depuis source/fractions : NODE_PATH=$(npm root -g) node tests/installer.js
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs'),os=require('os'),{spawn}=require('child_process');
let fails=0;const bad=m=>{fails++;console.log('ÉCHEC',m);};
(async()=>{
const root=fs.mkdtempSync(path.join(os.tmpdir(),'site-'));fs.symlinkSync(path.resolve(__dirname,'..','..','..'),path.join(root,'atelier-angles'));
const PORT=8700+Math.floor(Math.random()*200),srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:root,stdio:'ignore'});
await new Promise(r=>setTimeout(r,1200));
const O=`http://localhost:${PORT}`,A=O+'/atelier-angles/',F=A+'fractions/';
const b=await chromium.launch();const ctx=await b.newContext();
try{
  const look=async u=>{const p=await ctx.newPage();await p.goto(u);await p.waitForLoadState('load');await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));
    const c=await ctx.newCDPSession(p);const r=await c.send('Page.getAppManifest'),ie=await c.send('Page.getInstallabilityErrors');const M=r.manifest||{};
    return {id:M.id,scope:M.scope,start:M.startUrl,errs:ie.installabilityErrors.map(e=>e.errorId)};};
  const a=await look(A),ai=await look(A+'index.html'),f=await look(F);
  if(a.id!==A)bad(`Angles : l'identifiant a changé (${a.id}) : l'appli déjà installée deviendrait une autre appli`);
  if(f.id!==O+'/')bad(`Fractions : l'identifiant a changé (${f.id}) : liens déjà partagés, l'appli installée deviendrait une autre appli`);
  if(a.id===f.id)bad('les 2 applis ont le même identifiant');
  if(!a.scope||F.startsWith(a.scope))bad(`Angles : son territoire (${a.scope}) englobe la page des fractions → « déjà installée »`);
  if(f.scope!==F)bad(`Fractions : territoire ${f.scope} au lieu de ${F}`);
  if(!a.start.startsWith(a.scope))bad('Angles : la page de départ est hors de son territoire');
  for(const [n,x] of [['Angles (lien partagé)',a],['Angles (index.html)',ai],['Fractions',f]])if(x.errs.length)bad(`${n} : pas installable (${x.errs.join(', ')})`);
  /* le nouveau Tableau (proto) : gardé par le service worker des angles, même ouvert sans passer par l'appli */
  const pr=await ctx.newPage();await pr.goto(A+'proto/tableau.html');await pr.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));
  /* une page d'essai du site (maquette) n'est jamais gardée par le service worker des angles : sinon elle reste à sa 1re version (9 décembre) */
  {const p=await ctx.newPage();const res=await p.goto(A+'maquette/barre.html');await p.waitForTimeout(300);
    const kept=await p.evaluate(async()=>{for(const k of await caches.keys()){const c=await caches.open(k);for(const r of await c.keys())if(r.url.includes('/maquette/'))return r.url;}return '';});
    const ctl=await p.evaluate(()=>!!navigator.serviceWorker.controller);
    if(!ctl)bad('la page de la maquette devrait être sous le service worker (sinon ce test ne prouve rien)');
    if(res.fromServiceWorker())bad('la page de la maquette passe par le service worker (elle pourrait rester à une vieille version)');
    if(kept)bad(`le service worker a gardé une page de la maquette : ${kept}`);
    if(!kept&&!res.fromServiceWorker()&&ctl)console.log('maquette : jamais gardée par le service worker');}
  await ctx.setOffline(true);
  {const p=await ctx.newPage();let got='';try{await p.goto(A+'proto/tableau.html?hors-ligne',{timeout:8000});await p.waitForTimeout(400);got=await p.evaluate(()=>document.title+(window.__api?' (marche)':' (sans le code)'));}catch(e){got='(rien)';}
    if(got!=='Tableau — prototype (marche)')bad(`hors ligne, le Tableau : « ${got} »`);else console.log('Tableau (proto) : hors ligne, marche');}
  for(const [u,t] of [[A,'Atelier des angles'],[A+'index.html','Atelier des angles'],[F,'Atelier des fractions']]){const p=await ctx.newPage();let got='';try{await p.goto(u,{timeout:8000});got=await p.title();}catch(e){got='(rien)';}
    if(got!==t)bad(`hors ligne, ${u.replace(O,'')} : « ${got} » au lieu de « ${t} »`);}
  console.log(`Angles : id ${a.id.replace(O,'')}, territoire ${a.scope.replace(O,'')} · Fractions : id ${f.id.replace(O,'')}, territoire ${f.scope.replace(O,'')}`);
}finally{await b.close();srv.kill();fs.rmSync(root,{recursive:true,force:true});}
console.log(fails?`${fails} ÉCHEC(S)`:'INSTALLER LES 2 APPLIS, HORS LIGNE : TOUT EST OK');process.exit(fails?1:0);
})();
