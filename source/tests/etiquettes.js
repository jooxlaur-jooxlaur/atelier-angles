/* Étiquettes lisibles (les 2 problèmes de la capture du 7 décembre : lettres et mesures qui se chevauchent sur une petite figure).
   Sur chaque figure, on mesure les vraies boîtes des textes du dessin (lettres, mesures, longueurs) et on signale :
     - un texte sur un autre texte ;
     - un texte sur le rond d'un point (la poignée qu'on touche) ;
     - (compté à part, pas une erreur) un texte posé sur un trait : son contour blanc le garde lisible.
   Figures : chaque notion telle qu'elle s'ouvre, les exemples du Tableau avec « Toutes les mesures », et 200 figures du Tableau
   tirées au hasard (triangles, quadrilatères, petites figures serrées comme sur la capture, plusieurs figures côte à côte).
   Lancer depuis source/ : NODE_PATH=$(npm root -g) node tests/etiquettes.js   (option : un nombre = figures au hasard) */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const NR=+process.argv[2]||200;
(async()=>{const bad=[],errs=[];let nFig=0,nTxt=0,onLine=0;
const F=path.join(__dirname,'..','test-etiquettes.html');
fs.writeFileSync(F,'<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+fs.readFileSync(path.join(__dirname,'..','atelier-angles.html'),'utf8')+'</body></html>');
const b=await chromium.launch();
try{
const p=await (await b.newContext({viewport:{width:414,height:896}})).newPage();
p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
await p.goto('file://'+F);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('angles-intro','1');});await p.reload();await p.waitForTimeout(300);
/* le détecteur, dans la page */
await p.evaluate(()=>{window.__lab=svg=>{const out=[];let nl=0;
  const vis=e=>{for(let x=e;x&&x!==svg;x=x.parentNode){const cs=getComputedStyle(x);if(cs.display==="none"||cs.visibility==="hidden"||+cs.opacity===0)return false;}return true;};
  const skip=e=>e.closest("g.ink,g.tr-gr,g.tr-prot,g.tr-sq,g.tr-rule,g.tr-live,defs,.tr-tuto");
  const T=[...svg.querySelectorAll("text")].filter(t=>!skip(t)&&vis(t)&&t.textContent.trim()).map(t=>{const b=t.getBBox();return {t:t.textContent.trim(),c:t.getAttribute("class")||"",x:b.x+1,y:b.y+1,w:b.width-2,h:b.height-2};}).filter(b=>b.w>0&&b.h>0);
  const ov=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
  for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++)if(ov(T[i],T[j])>3)out.push(`« ${T[i].t} » sur « ${T[j].t} »`);
  /* les ronds des points (poignées, rayon 11) */
  const H=[...svg.querySelectorAll("g.handle")].filter(vis).map(g=>{const m=g.transform.baseVal.consolidate();return m&&{x:m.matrix.e,y:m.matrix.f};}).filter(Boolean);
  const bd=(q,b)=>Math.hypot(Math.max(b.x-q.x,0,q.x-b.x-b.w),Math.max(b.y-q.y,0,q.y-b.y-b.h));
  for(const t of T)for(const h of H)if(bd(h,t)<9)out.push(`« ${t.t} » sur le rond d'un point (${Math.round(h.x)} ; ${Math.round(h.y)})`);
  /* les traits (compté seulement) */
  const L=[...svg.querySelectorAll("line")].filter(l=>!skip(l)&&vis(l)&&!/\b(tk|grid|tb-mark|tb-lead)\b/.test(l.getAttribute("class")||"")).map(l=>["x1","y1","x2","y2"].map(k=>+l.getAttribute(k)));
  const hitSeg=(s,b)=>{for(let k=0;k<=20;k++){const x=s[0]+(s[2]-s[0])*k/20,y=s[1]+(s[3]-s[1])*k/20;if(x>b.x+1&&x<b.x+b.w-1&&y>b.y+1&&y<b.y+b.h-1)return true;}return false;};
  for(const t of T)if(L.some(s=>hitSeg(s,t)))nl++;
  return {out:[...new Set(out)],n:T.length,nl};};});
const check=async(id,what)=>{const r=await p.evaluate(id=>{const s=document.querySelector('#sv-'+id);return s?__lab(s):null;},id);if(!r)return;nFig++;nTxt+=r.n;onLine+=r.nl;if(r.out.length)bad.push(`${what} : ${r.out.slice(0,6).join(", ")}${r.out.length>6?` (+${r.out.length-6})`:""}`);};
/* 1. chaque notion telle qu'elle s'ouvre */
const ids=await p.evaluate(()=>Object.keys(__angles.ALL));
for(const id of ids){await p.evaluate(id=>location.hash='#'+id,id);await p.waitForTimeout(250);await check(id,`${id} (au départ)`);}
/* 1 bis. chaque notion, ses points bougés au hasard (comme un élève qui glisse les ronds) : 20 positions par notion */
for(const id of ids){if(id==="tableau")continue;await p.evaluate(id=>location.hash='#'+id,id);await p.waitForTimeout(200);
  for(let k=0;k<20;k++){const st=await p.evaluate(([id,k])=>{const m=__angles.ALL[id];if(!m.handles)return null;const hs=m.handles();if(!hs||!hs.length)return null;
      let sd=k*7919+id.length*31;const rnd=()=>(sd=(sd*16807+11)%2147483647)/2147483647;const v=document.querySelector('#sv-'+id).viewBox.baseVal;
      for(const h of hs){if(!h.move)continue;try{h.move({x:v.x+20+rnd()*(v.width-40),y:v.y+20+rnd()*(v.height-40)});}catch(e){}}m.render();return JSON.stringify(m.getState?m.getState():{});},[id,k]);
    if(st===null)break;await check(id,`${id} (points bougés n° ${k+1} : ${st.slice(0,120)})`);}
  await p.evaluate(id=>{const m=__angles.ALL[id];if(m.reset)m.reset();},id);}
/* 2. le Tableau : ses exemples, avec « Toutes les mesures » */
await p.evaluate(()=>location.hash='#tableau');await p.waitForTimeout(300);
await p.evaluate(()=>{const d=document.querySelector('details.tb-figs');if(d)d.open=true;});
const ex=await p.evaluate(()=>[...document.querySelectorAll('[data-tb="ex"]')].map(b=>b.dataset.k));
for(const k of ex){await p.click(`[data-tb="ex"][data-k="${k}"]`);await p.waitForTimeout(120);
  const td=await p.evaluate(()=>{const m=__angles.ALL.tableau;m.T.all=true;m.render();return m.tidy;});if(td)bad.push(`Tableau, exemple « ${k} » : ${td} texte(s) laissés au rangement de secours`);await check('tableau',`Tableau, exemple « ${k} », toutes les mesures`);}
/* 3. figures du Tableau tirées au hasard */
const figs=await p.evaluate(NR=>{let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a),out=[];
  const poly=(P,L,nm,cx,cy,sz,k)=>{const n0=P.length,a0=R(0,6.28);for(let i=0;i<k;i++){const t=a0+i*6.28/k+R(-.35,.35),r=sz*R(.6,1);P.push({n:nm[n0+i],t:"f",x:Math.round(Math.max(12,Math.min(388,cx+r*Math.cos(t)))),y:Math.round(Math.max(12,Math.min(288,cy+r*Math.sin(t))))});}
    for(let i=0;i<k;i++)L.push({id:"l"+(L.length+1),k:"seg",p:P[n0+i].n,q:P[n0+(i+1)%k].n});};
  for(let f=0;f<NR;f++){const P=[],L=[],nm="ABCDEFGHIJKLMNOP";const kind=f%4;
    if(kind===0)poly(P,L,nm,R(120,280),R(100,200),R(60,130),3);                        /* un triangle, de taille variée */
    else if(kind===1)poly(P,L,nm,R(120,280),R(100,200),R(40,120),4);                   /* un quadrilatère */
    else if(kind===2){poly(P,L,nm,R(110,170),R(120,200),R(70,110),3);poly(P,L,nm,R(300,350),R(90,200),R(30,55),4);}  /* la capture : un grand triangle et une petite figure à côté */
    else {poly(P,L,nm,R(80,320),R(80,220),R(25,45),3);}                               /* une toute petite figure */
    out.push({P,L,mk:{},rt:[],all:true});}
  return out;},NR);
for(let i=0;i<figs.length;i++){const td=await p.evaluate(T=>{const m=__angles.ALL.tableau;m.setState({T});m.render();return m.tidy;},figs[i]);
  if(td)bad.push(`Tableau, figure au hasard n° ${i+1} : le placement du Tableau (labPlace) a laissé ${td} texte(s) au rangement de secours`);
  await check('tableau',`Tableau, figure au hasard n° ${i+1} (${figs[i].P.map(q=>q.n+"("+q.x+";"+q.y+")").join(" ")})`);}
}finally{await b.close();fs.unlinkSync(F);}
const errOut=errs.length?`\nerreurs JS : ${errs.join(" | ")}`:"";
if(bad.length||errs.length){console.log(`ÉTIQUETTES : ${bad.length} figures sur ${nFig} ont des textes qui se chevauchent (${nTxt} textes ; ${onLine} posés sur un trait)\n- `+bad.slice(0,40).join("\n- ")+(bad.length>40?`\n… et ${bad.length-40} autres`:"")+errOut);process.exit(1);}
console.log(`étiquettes : tout est lisible (${nFig} figures, ${nTxt} textes, aucun chevauchement ; ${onLine} posés sur un trait, lisibles grâce au contour blanc)`);
})();
