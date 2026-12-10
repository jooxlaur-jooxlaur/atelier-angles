/* Aucune brique ne manque dans un pas à pas (point n° 1 de l'utilisateur) : une règle est dite AVANT qu'on la demande,
   un mot est expliqué quand il arrive. Relecture à froid du 10 décembre : chaque brique ajoutée est gardée ici.
   Chaque ligne : pas à pas, ce qui doit être dit (motif), au plus tard à l'étape qui le demande (motif). */
const {chromium}=require('playwright');
const B=[
  ["b-par1",/alternes-internes ont la même mesure/,/Combien mesure \^EFD\^/,"la règle du Z (même mesure) avant « Combien mesure EFD ? »"],
  ["b-par1",/correspondants.*même mesure|même mesure.*correspondants/,/ne sont plus égaux/,"correspondants égaux avec des parallèles, avant « ne sont plus égaux »"],
  ["b-bis1",/double/,/rédiger/,"l'angle entier = le double d'une moitié (Préparer le demande)"],
  ["b-bis1",/dessin seul ne prouve rien/,/rédiger/,"le dessin seul ne prouve rien (« est-ce la bissectrice ? » dans Préparer)"],
  ["b-tri1",/\*\*base\*\*|La base/,/angles posés sur la base|angles à la base/,"la base d'un triangle isocèle est dite"],
  ["b-opp1",/\*\*droite\*\*/,/opposés par le sommet/,"une droite (deux droites qui se croisent) avant « opposés par le sommet »"],
  ["b-par3",/\*\*prolonge\*\*/,/^.*Combien mesure \^RAO\^/,"prolonger avant de chercher ^RAO^"],
];
(async()=>{const b=await chromium.launch(),p=await b.newPage(),bad=[];
await p.goto('file://'+process.cwd()+'/test.html');await p.waitForTimeout(300);
const L=await p.evaluate(()=>{const o={};for(const l of Object.values(window.__angles.BUILTIN))for(const ps of l)o[ps.id]=ps.steps.map(s=>String(s.text||s.t||""));return o;});
for(const [id,need,ask,what] of B){const st=L[id];if(!st){bad.push(id+" : pas à pas introuvable");continue;}
  const iN=st.findIndex(t=>need.test(t)),iA=st.findIndex(t=>ask.test(t));
  if(iA<0)bad.push(`${id} : l'étape qui le demande n'est plus là (${ask})`);else if(iN<0||iN>iA)bad.push(`${id} : il manque une brique : ${what} (${iN<0?"jamais dite":"dite à l'étape "+(iN+1)}, demandée à l'étape ${iA+1})`);}
await b.close();console.log(bad.length?'ERREURS\n'+bad.join('\n'):'briques : tout est bon ('+B.length+' briques vérifiées)');})();
