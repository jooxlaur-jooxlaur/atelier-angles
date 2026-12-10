/* Aucune brique ne manque dans un pas à pas (point n° 1 de l'utilisateur, les 2 applis) : une règle est dite AVANT qu'on la demande.
   Relecture à froid du 10 décembre : chaque brique ajoutée est gardée ici. Ligne : pas à pas, ce qui doit être dit, l'étape qui le demande. */
const {chromium}=require('playwright'),path=require('path');
const B=[
  ["b-cmp1",/moins d'une tablette/,/compare à 1/,"comment « comparer à 1 » (haut plus petit que le bas = moins d'une tablette)"],
  ["b-conv3",/3 zéros/,/^.*Quel nombre \?/,"1000 a 3 zéros : 3 chiffres après la virgule"],
  ["b-conv1",/2 zéros/,/Résultat/,"100 a 2 zéros : 2 chiffres après la virgule"],
  ["b-ent1",/dixième, c'est une part quand on coupe en \*\*10\*\*/,/0,5/,"un dixième avant d'écrire 0,5"],
  ["b-eg2",/irréductible/,/irréductible/,"irréductible expliqué"],
];
(async()=>{const b=await chromium.launch(),p=await b.newPage(),bad=[];
await p.goto('file://'+path.resolve(__dirname,'..','atelier-fractions.html'));await p.waitForTimeout(300);
const L=await p.evaluate(()=>{const o={};for(const l of Object.values(window.__fractions.BUILTIN))for(const ps of l)o[ps.id]=ps.steps.map(s=>String(s.text||s.t||""));return o;});
for(const [id,need,ask,what] of B){const st=L[id];if(!st){bad.push(id+" : pas à pas introuvable");continue;}
  const iN=st.findIndex(t=>need.test(t)),iA=st.findIndex(t=>ask.test(t));
  if(iA<0)bad.push(`${id} : l'étape qui le demande n'est plus là (${ask})`);else if(iN<0||iN>iA)bad.push(`${id} : il manque une brique : ${what} (${iN<0?"jamais dite":"dite à l'étape "+(iN+1)}, demandée à l'étape ${iA+1})`);}
await b.close();console.log(bad.length?'ERREURS\n'+bad.join('\n'):'briques (fractions) : tout est bon ('+B.length+' briques vérifiées)');})();
