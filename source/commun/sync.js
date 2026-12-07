/* La Trousse (stylo sur la figure…) est écrite une fois, dans source/commun/trousse.js et trousse.css,
   et recopiée telle quelle dans chaque appli, entre ses repères « ==== TROUSSE » et « ==== FIN TROUSSE ==== ».
   Chaque appli reste ainsi un seul fichier qui marche hors ligne.
     node source/commun/sync.js            vérifie que chaque appli a la même Trousse (sinon : erreur, rien n'est écrit)
     node source/commun/sync.js --ecrire   recopie la Trousse dans chaque appli
   On modifie toujours commun/trousse.js (ou .css), jamais la copie dans une appli : publier.sh refuse une copie qui a divergé. */
const fs=require('fs'),path=require('path');
const D=__dirname,APPS=['../atelier-angles.html','../fractions/atelier-fractions.html'].map(f=>path.join(D,f));
const PARTS=[['trousse.js','/* ==== TROUSSE : code commun'],['trousse.css','/* ==== TROUSSE (source/commun/trousse.css']];
const FIN='/* ==== FIN TROUSSE ==== */';
const write=process.argv.includes('--ecrire');let bad=[];
for(const f of APPS){let s=fs.readFileSync(f,'utf8');const s0=s;
  for(const [src,start] of PARTS){const want=fs.readFileSync(path.join(D,src),'utf8').trimEnd();
    /* commun/trousse.* commence par son repère et finit par FIN : un texte après FIN serait recopié en plus à chaque --ecrire */
    if(!want.startsWith(start)||!want.endsWith(FIN)||want.indexOf(FIN)!==want.length-FIN.length){bad.push(`commun/${src} : il doit commencer par son repère « ${start} » et finir par « ${FIN} » (rien après, une seule fois)`);continue;}
    const i=s.indexOf(start);if(i<0){bad.push(`${path.basename(f)} : repère de ${src} absent`);continue;}
    if(s.indexOf(start,i+1)>=0){bad.push(`${path.basename(f)} : repère de ${src} en double`);continue;}
    const j=s.indexOf(FIN,i);if(j<0){bad.push(`${path.basename(f)} : fin de ${src} absente`);continue;}
    const have=s.slice(i,j+FIN.length);
    if(have!==want){if(write)s=s.slice(0,i)+want+s.slice(j+FIN.length);else bad.push(`${path.basename(f)} : la copie de ${src} n'est pas celle de commun/${src}`);}}
  if(write&&s!==s0){fs.writeFileSync(f,s);console.log('Trousse recopiée dans',path.basename(f));}}
if(bad.length){bad=[...new Set(bad)];console.error('TROUSSE :\n- '+bad.join('\n- ')+(write?'':'\nModifie source/commun/ puis lance : node source/commun/sync.js --ecrire'));process.exit(1);}
console.log(write?'Trousse à jour dans les 2 applis':'Trousse identique dans les 2 applis');
