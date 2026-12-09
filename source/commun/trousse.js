/* ==== TROUSSE : code commun aux applis (source/commun/trousse.js) ====
   Ne pas modifier dans une appli : modifier source/commun/trousse.js, puis  node source/commun/sync.js --ecrire
   (recopie dans atelier-angles.html et fractions/atelier-fractions.html ; publier.sh refuse si une copie a divergé).
   L'appli donne avant ce bloc : INKC (4 couleurs), INKT (outils : p stylo, l règle, x prolonger, r rapporteur, q équerre, e gomme),
   INKG (facultatif, vrai = règle graduée en cm : angles),
   trHideApp(on) (cacher / remontrer les mesures de la figure pour « Lis toi-même » ; vrai s'il a changé quelque chose ; facultatif),
   figPtsApp(svg) (points d'accroche en plus de ceux de la Trousse), et les aides R2, dist, clamp, toSvgPt.
   Stylo sur la figure : ✏️ sur chaque dessin (inkSetup(m)), traits en coordonnées de la figure (ils suivent le zoom).
   Le stylet écrit, le doigt déplace : dès qu'un stylet touche l'écran (pointerType "pen"), il écrit sans passer par ✏️ ;
   le doigt ne dessine plus, il bouge la figure ; une main posée pendant que le stylet écrit ne compte pas.
   « Le doigt dessine aussi » (barre du stylo) remet le doigt en crayon. Rien n'est gardé d'une visite à l'autre.
   Rapporteur (outil "r", seulement si l'appli le met dans INKT) : voir plus bas, « Rapporteur ».
   📏 Règle graduée (si INKG), 📐 Équerre (outil "q") et « ? » (tutoriel de l'outil) : voir plus bas.
   📷 Photo de l'exercice : voir tout en bas, « Photo » (l'appli décide où la mettre ; angles : le Tableau). */
const INKN=["Rouge","Bleu","Vert","Noir"];
const INK={};const inkOf=id=>INK[id]||(INK[id]={on:false,tool:"p",c:0,S:[],H:[]});
const TRG=typeof INKG!=="undefined"&&!!INKG;
const INKH={lg:"Trace le long du bord de la règle, ou d'un point à un autre. Glisse la règle pour la poser ailleurs : ↻ la tourne, ✕ l'enlève.",p:"Dessine avec le doigt.",l:"Glisse d'un point à un autre : un trait bien droit.",x:"Touche un trait de la figure : il se prolonge jusqu'aux bords, en pointillés.",e:"Frotte sur un trait du stylo pour l'effacer."};
/* stylet : INKP.pen = un stylet a touché l'écran ; both = le doigt dessine aussi ; down = stylet posé ; upAt = levé à ;
   auto = le stylet ouvre ✏️ tout seul (✓ Fini l'arrête : le stylet déplace alors la figure, utile avec un stylet seul,
   comme sur certains tableaux interactifs ; toucher ✏️ le remet) */
const INKP={pen:false,both:false,auto:true,down:0,upAt:0},INKS=[];
const inkPenMode=()=>INKP.pen&&!INKP.both;
const inkPenSeen=()=>{if(INKP.pen)return;INKP.pen=true;document.documentElement.classList.add("pen-seen");INKS.forEach(f=>f());};
document.addEventListener("pointerdown",e=>{if(e.pointerType==="pen")inkPenSeen();},true);
/* stylet levé n'importe où (même hors de la figure) : il n'est plus posé ; sinon le doigt resterait pris pour la main qui s'appuie */
["pointerup","pointercancel"].forEach(t=>document.addEventListener(t,e=>{if(e.pointerType==="pen"&&INKP.down){INKP.down=0;INKP.upAt=Date.now();}},true));
const inkPath=pts=>{if(pts.length<2)return"";let d=`M${R2(pts[0][0])} ${R2(pts[0][1])}`;for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;d+=`Q${R2(pts[i][0])} ${R2(pts[i][1])} ${R2(mx)} ${R2(my)}`;}const L=pts[pts.length-1];return d+`L${R2(L[0])} ${R2(L[1])}`;};
const inkOne=(k,u)=>{const st=`stroke:${INKC[k.c]||INKC[0]}`;
  /* trait de mesure : une cote, avec la longueur en cm (selon l'échelle u = unités pour 1 cm) */
  if(k.t==="m"){const A={x:k.pts[0][0],y:k.pts[0][1]},B={x:k.pts[1][0],y:k.pts[1][1]},L=dist(A,B);if(L<1)return "";const n={x:-(B.y-A.y)/L*10,y:(B.x-A.x)/L*10},a={x:A.x+n.x,y:A.y+n.y},b={x:B.x+n.x,y:B.y+n.y},t={x:(a.x+b.x)/2+n.x*1.3,y:(a.y+b.y)/2+n.y*1.3},e=.6;
    return `<line class="im" x1="${R2(a.x)}" y1="${R2(a.y)}" x2="${R2(b.x)}" y2="${R2(b.y)}" style="${st}"/><line class="im" x1="${R2(A.x+n.x*e)}" y1="${R2(A.y+n.y*e)}" x2="${R2(A.x+n.x*1.4)}" y2="${R2(A.y+n.y*1.4)}" style="${st}"/><line class="im" x1="${R2(B.x+n.x*e)}" y1="${R2(B.y+n.y*e)}" x2="${R2(B.x+n.x*1.4)}" y2="${R2(B.y+n.y*1.4)}" style="${st}"/><text class="tr-len" translate="no" x="${R2(t.x)}" y="${R2(t.y)}" style="fill:${INKC[k.c]||INKC[0]}">${trCmTxt(L/(u||TR_CM0))}</text>`;}if(k.t==="p")return k.pts.length<2||dist({x:k.pts[0][0],y:k.pts[0][1]},{x:k.pts[k.pts.length-1][0],y:k.pts[k.pts.length-1][1]})<.5&&k.pts.length<3?`<circle cx="${R2(k.pts[0][0])}" cy="${R2(k.pts[0][1])}" r="2.6" style="fill:${INKC[k.c]||INKC[0]}"/>`:`<path d="${inkPath(k.pts)}" style="${st}"/>`;
  const [a,b]=k.pts;return `<line class="${k.t==="x"?"ix":""}" x1="${R2(a[0])}" y1="${R2(a[1])}" x2="${R2(b[0])}" y2="${R2(b[1])}" style="${st}"/>`;};
function inkSVG(id){const I=INK[id];if(!I)return"";return `<g class="ink">${I.S.map(k=>inkOne(k,trU(I))).join("")}</g>`+(I.R?protSVG(I.R,I.vb):"")+(I.Q?sqSVG(I.Q,trU(I),I.vb):"")+(I.G&&TRG?grSVG(I.G,trU(I),I.vb):"")+(I.on&&!inkPenMode()&&I.tool!=="r"&&I.tool!=="q"?`<rect class="ink-catch" x="-2000" y="-2000" width="4000" height="4000"/>`:"");}
/* les traits de la figure (pas ceux du stylo) : pour prolonger et pour accrocher la règle */
function figSegs(svg){const out=[];svg.querySelectorAll("line").forEach(l=>{if(l.closest("g.ink,.handle,g.tr-prot,g.tr-sq,g.tr-rule,g.tr-live")||/\btick\b/.test(l.getAttribute("class")||""))return;const g=k=>Number(l.getAttribute(k));out.push([{x:g("x1"),y:g("y1")},{x:g("x2"),y:g("y2")}]);});
  svg.querySelectorAll("polygon,polyline").forEach(pg=>{if(pg.closest("g.ink,g.tr-prot,g.tr-sq,g.tr-rule,g.tr-live"))return;const P=(pg.getAttribute("points")||"").trim().split(/\s+/).map(t=>t.split(",").map(Number)).filter(a=>a.length===2&&a.every(Number.isFinite)).map(([x,y])=>({x,y}));
    for(let i=0;i<P.length-(pg.tagName==="polyline"?1:0);i++)out.push([P[i],P[(i+1)%P.length]]);});return out.filter(([a,b])=>dist(a,b)>2);}
/* les points de la figure (ronds) ; figPts y ajoute les bouts des traits */
function figDots(svg){const P=[];svg.querySelectorAll("circle.dot,circle[class*='dot']").forEach(c=>{if(!c.closest("g.ink,g.tr-prot,g.tr-sq"))P.push({x:Number(c.getAttribute("cx")),y:Number(c.getAttribute("cy"))});});figPtsApp(svg).forEach(p=>P.push(p));return P;}
function figPts(svg){const P=figDots(svg);figSegs(svg).forEach(([a,b])=>P.push(a,b));return P;}
const segDist=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy,t=L?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/L,0,1):0;return dist(p,{x:a.x+t*dx,y:a.y+t*dy});};
/* la droite (a,b) coupée aux bords du cadre */
function clipLine(a,b,vb){const dx=b.x-a.x,dy=b.y-a.y;let t0=-1e9,t1=1e9;
  const cl=(p,q)=>{if(Math.abs(p)<1e-9)return q>=0;const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r;}else{if(r<t0)return false;if(r<t1)t1=r;}return true;};
  if(!(cl(-dx,a.x-vb.x)&&cl(dx,vb.x+vb.width-a.x)&&cl(-dy,a.y-vb.y)&&cl(dy,vb.y+vb.height-a.y)))return null;return [[a.x+t0*dx,a.y+t0*dy],[a.x+t1*dx,a.y+t1*dy]];}
/* ---------- Rapporteur ----------
   Un instrument posé sur la figure (pas un trait) : I.R = {x, y, r, a, s, arm, t, msg}, en coordonnées de la figure.
   a = direction du 0 de la rangée allumée (degrés, sens de l'écran) ; s = +1 ou -1 : côté du demi-disque ;
   arm = mesure choisie pour tracer (ou null) ; t, msg = essais et message de « Lis toi-même » ; on, rays, target : calculés au dessin.
   Aimant : lâché, son centre va sur le point de la figure le plus proche, son 0 sur le côté le plus proche (le bon côté s'allume).
   Une rangée allumée (celle qui part du 0 posé sur le côté), l'autre en gris. Réglages de l'adulte, gardés sur l'appareil
   (clé trousse-rapporteur, aucune donnée d'élève) : « 2 rangées », « De 10 en 10 » (rapporteur simple), « Lis toi-même »,
   « Aimant fort » (par défaut : il se cale sur le côté le plus proche et se tourne du côté où il y a un angle à lire ;
   aimant faible : seulement à 20° près, l'élève le tourne et le retourne lui-même). */
const TRR=Object.assign({rows:1,simple:false,self:false,mag:1},(()=>{try{return JSON.parse(localStorage.getItem("trousse-rapporteur")||"{}")||{};}catch(e){return {};}})());
const trrSave=()=>{try{localStorage.setItem("trousse-rapporteur",JSON.stringify({rows:TRR.rows,simple:TRR.simple,self:TRR.self,mag:TRR.mag}));}catch(e){}};
const TR_D2R=Math.PI/180,trPol=(c,r,d)=>({x:c.x+r*Math.cos(d*TR_D2R),y:c.y+r*Math.sin(d*TR_D2R)}),trN360=d=>((d%360)+360)%360,trAD=(x,y)=>Math.abs(trN360(x-y+180)-180);
const prDir=(R,v)=>R.a-R.s*v;            /* direction (écran) de la graduation v de la rangée allumée */
const prVal=(R,d)=>trN360(R.s*(R.a-d));     /* graduation de la rangée allumée dans la direction d (plus de 180 : de l'autre côté) */
const prAt=(R,p)=>Math.atan2(p.y-R.y,p.x-R.x)/TR_D2R;
/* les côtés qui partent du point c : une direction par demi-droite (un trait qui passe par c en donne deux) */
function prRays(svg,c){const out=[],add=d=>{d=trN360(d);if(!out.some(x=>trAD(x,d)<1))out.push(d);},at=p=>Math.atan2(p.y-c.y,p.x-c.x)/TR_D2R;
  for(const [a,b] of figSegs(svg)){const da=dist(a,c),db=dist(b,c);
    if(da<2.5&&db>6)add(at(b));else if(db<2.5&&da>6)add(at(a));else if(da>6&&db>6&&segDist(c,a,b)<2.5){add(at(a));add(at(b));}}
  return out;}
/* aimant : le centre sur le point le plus proche (s'il a bougé), le 0 sur le côté le plus proche (aimant faible : à 20° près) ;
   un côté près de l'autre bout de la ligne du 0 : on prend ce bout-là, le demi-disque reste du même côté.
   Aimant fort : rien à lire de ce côté-ci, mais un angle de l'autre côté → il se retourne. */
function prSnap(svg,R,moved){
  if(moved){let best=null,bd=30;for(const p of figPts(svg)){const d=dist(p,R);if(d<bd){bd=d;best=p;}}if(best){R.x=best.x;R.y=best.y;}}
  const rays=prRays(svg,R),strong=TRR.mag!==0;let bd=strong?181:20,na=null,ns=R.s;
  for(const d of rays){const d0=trAD(d,R.a),d1=trAD(d,R.a+180);if(d0<bd){bd=d0;na=d;ns=R.s;}if(d1<bd){bd=d1;na=d;ns=-R.s;}}
  if(na==null)return;R.a=trN360(na);R.s=ns;
  if(strong){const o=rays.filter(d=>trAD(d,R.a)>=.6),inside=d=>{const v=prVal(R,d);return v>.5&&v<180.5;};if(o.length&&!o.some(inside))R.s=-R.s;}}
function prNew(svg){const vb=svg.viewBox.baseVal,w=vb.width||400,h=vb.height||300,R={x:vb.x+w/2,y:vb.y+h*.72,r:Math.round(Math.min(w,h)*.36),a:0,s:1,arm:null,t:0,msg:""};prSnap(svg,R,true);return R;}
const trPP=p=>`${R2(p.x)} ${R2(p.y)}`,trPL=(p,q,c)=>`<line class="${c}" x1="${R2(p.x)}" y1="${R2(p.y)}" x2="${R2(q.x)}" y2="${R2(q.y)}"/>`;
function protSVG(R,vb){const r=R.r,A=trPol(R,r,prDir(R,0)),Bp=trPol(R,r,prDir(R,180));
  let s=`<g class="tr-prot" translate="no"><path class="tr-body" d="M${trPP(A)} A${r} ${r} 0 0 ${R.s>0?0:1} ${trPP(Bp)} Z"/>`;
  for(let v=0;v<=180;v+=TRR.simple?10:1){const L=v%10===0?11:v%5===0?7:4,d=prDir(R,v);s+=trPL(trPol(R,r,d),trPol(R,r-L,d),"tr-tk");}
  for(let v=0;v<=180;v+=10){const d=prDir(R,v),p=trPol(R,r-19,d),q=trPol(R,r-32,d);
    s+=`<text class="tr-n" x="${R2(p.x)}" y="${R2(p.y)}">${v}</text><text class="tr-n${TRR.rows>1?"":" tr-off"}" x="${R2(q.x)}" y="${R2(q.y)}">${180-v}</text>`;}
  const B=prBtns(R,vb),k=B.k;
  s+=`<circle class="tr-c" cx="${R2(R.x)}" cy="${R2(R.y)}" r="2.4"/><circle class="tr-knob" cx="${R2(k.x)}" cy="${R2(k.y)}" r="10"/><text class="tr-kt" x="${R2(k.x)}" y="${R2(k.y)}">↻</text>`+trXSVG(B.x);
  if(R.arm!=null){const d=prDir(R,R.arm),e=trPol(R,r*1.3,d),t=trPol(R,r*1.3+14,d);s+=trPL(R,e,"tr-arm")+`<text class="tr-v" x="${R2(t.x)}" y="${R2(t.y)}">${R.arm}°</text>`;}
  return s+`<g class="tr-deco"></g></g>`;}
/* après le dessin : le côté du 0 s'allume, chaque autre côté marque sa graduation (ou « ? » en « Lis toi-même ») */
function prDeco(svg,I){const R=I.R,g=svg.querySelector("g.tr-prot .tr-deco");if(!R||!g)return;
  const rays=prRays(svg,R),bi=rays.findIndex(d=>trAD(d,R.a)<.6),base=rays[bi];R.on=bi>=0;R.target=null;if(bi<0){g.innerHTML="";return;}
  const vals=rays.filter(d=>d!==base).map(d=>({d,v:prVal(R,d)})).filter(o=>o.v>.5&&o.v<180.5).sort((x,y)=>x.v-y.v);
  let h=trPL(R,trPol(R,R.r,R.a),"tr-hit tr-base");
  vals.forEach((o,i)=>{const q=TRR.self&&i===0,v=Math.round(o.v),t=trPol(R,R.r+22,o.d);
    h+=trPL(trPol(R,R.r+1,o.d),trPol(R,R.r+12,o.d),"tr-hit"+(q?" tr-q":""));if(!TRR.self||q)h+=`<text class="tr-v${q?" tr-qv":""}" x="${R2(t.x)}" y="${R2(t.y)}">${q?"?":v+"°"}</text>`;});
  if(vals.length)R.target=Math.round(vals[0].v);g.innerHTML=h;}
function prHint(I){const R=I.R;if(!R)return "";if(!R.on)return "Glisse le rapporteur sur le sommet de l'angle : il s'accroche. ↻ le fait tourner, ✕ l'enlève.";
  if(TRR.self&&R.target!=null)return "Lis la rangée allumée : elle part du 0 posé sur le côté. Où le trait orange la coupe-t-il ? Fini : ✕ l'enlève.";
  return "La rangée allumée part du 0 posé sur le côté. Pour tracer : touche la rangée à la mesure voulue. Fini : ✕ l'enlève.";}
function prCheck(R,x){const v=R.target;if(!Number.isFinite(x))return "Écris un nombre : la mesure lue, en degrés.";R.t=(R.t||0)+1;
  if(Math.abs(x-v)<=1){R.t=0;return `✓ Oui : ${v}°.`;}
  if(R.t>=3){R.t=0;return `Ce n'est pas grave : c'est ${v}°. Suis la rangée allumée, du 0 jusqu'au trait orange.`;}
  if(v!==90&&Math.abs(x-(180-v))<=1)return "C'est l'autre rangée, celle du 0 de l'autre côté. Lis la rangée allumée : elle part du 0 posé sur le côté.";
  if(Math.abs(x-v)<=6)return "Presque. Compte les petits traits après la dizaine : un petit trait = 1°.";
  return "Pars du 0 posé sur le côté, et suis la rangée allumée jusqu'au trait orange.";}
function prBar(I){const R=I.R;
  let h=`<button class="btn" data-ink="flip"${R?"":" disabled"}>↕ Retourner</button><button class="btn" data-ink="draw"${R&&R.arm!=null?"":" disabled"}>Tracer${R&&R.arm!=null?` ${R.arm}°`:""}</button><button class="btn" data-ink="rx"${R?"":" disabled"}>Enlever</button>`;
  if(TRR.self&&R&&R.on&&R.target!=null)h+=`<span class="tr-ask">Combien ? <input class="tr-in" inputmode="decimal" autocomplete="off" aria-label="Mesure lue, en degrés"> ° <button class="btn" data-ink="chk">Valider</button></span>`;
  if(R&&R.msg)h+=`<p class="tr-msg">${R.msg}</p>`;
  return h+`<div class="tr-set"><button type="button" class="lnk" data-ink="set" aria-expanded="${!!INKP.set}">Réglages du rapporteur</button>${INKP.set?`<span class="tr-opts"><button class="btn" data-ink="rows" aria-pressed="${TRR.rows>1}">2 rangées</button><button class="btn" data-ink="simple" aria-pressed="${TRR.simple}">De 10 en 10</button><button class="btn" data-ink="self" aria-pressed="${TRR.self}">Lis toi-même</button><button class="btn" data-ink="mag" aria-pressed="${TRR.mag!==0}">Aimant fort</button></span>`:""}</div>`;}
/* ---------- 📏 Règle graduée (si l'appli donne INKG : angles) ----------
   Pendant le tracé du trait de la règle, une règle graduée suit le doigt et la longueur s'écrit en direct (« 4,6 cm »),
   au millimètre près (sauf si le bout s'accroche à un point). « Mettre à … cm » : le dernier trait prend la longueur exacte.
   Toucher (sans glisser) un trait de la figure entre 2 points : sa longueur s'écrit dessus (trait de mesure t "m", effaçable).
   Échelle : TR_CM0 unités de la figure = 1 cm ; « Échelle (photo)… » : « ce trait mesure en vrai … cm » → I.cm (l'appli la garde : m.inkCmKeep). */
const TR_CM0=40;
const trU=I=>I&&I.cm>0?I.cm:TR_CM0;
const trCmTxt=v=>`${String(Math.round(v*10)/10).replace(".",",")} cm`;
const trNum=s=>parseFloat(String(s||"").replace(",",".").replace(/[^\d.\-]/g,""));
const trDir=d=>({x:Math.cos(d*TR_D2R),y:Math.sin(d*TR_D2R)}),trGo=(p,d,t)=>({x:p.x+d.x*t,y:p.y+d.y*t}),trDot=(p,d)=>p.x*d.x+p.y*d.y;
const trLineDist=(p,a,b)=>{const L=dist(a,b);return L?Math.abs((b.x-a.x)*(a.y-p.y)-(a.x-p.x)*(b.y-a.y))/L:dist(p,a);};
const trProj=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy,t=L?((p.x-a.x)*dx+(p.y-a.y)*dy)/L:0;return {x:a.x+t*dx,y:a.y+t*dy};};
/* une bande graduée : 0 en o, direction d (degrés), longueur len, du côté side (±1) */
function trBand(o,d,len,u,side,cls,W=16){const D=trDir(d),N={x:-D.y*side,y:D.x*side},P=(t,w)=>({x:o.x+D.x*t+N.x*w,y:o.y+D.y*t+N.y*w});
  let s=`<g class="tr-rule${cls?" "+cls:""}" translate="no"><path class="tr-body" d="M${trPP(P(0,0))} L${trPP(P(len,0))} L${trPP(P(len,W))} L${trPP(P(0,W))} Z"/>`;
  const mm=u/10>=2.6;for(let i=0;i*u/10<=len+.01;i++){if(!mm&&i%5)continue;const t=i*u/10;s+=trPL(P(t,0),P(t,i%10===0?W*.55:i%5===0?W*.4:W*.24),"tr-tk");
    if(i%10===0){const q=P(t,W*.78);s+=`<text class="tr-n" x="${R2(q.x)}" y="${R2(q.y)}">${i/10}</text>`;}}
  return s+`</g>`;}
/* la règle qui suit le doigt, avec la longueur au milieu (de l'autre côté) */
function trLive(a,b,u){const L=dist(a,b);if(L<2)return "";const d=Math.atan2(b.y-a.y,b.x-a.x)/TR_D2R,D=trDir(d),m={x:(a.x+b.x)/2+D.y*14,y:(a.y+b.y)/2-D.x*14};
  return trBand(a,d,Math.ceil(L/u+.6)*u,u,1)+`<text class="tr-len" translate="no" x="${R2(m.x)}" y="${R2(m.y)}">${trCmTxt(L/u)}</text>`;}
/* toucher un trait de la figure : le morceau entre les 2 points qui entourent le toucher */
/* les traits tracés à la règle (ou à l'équerre) : sur une photo seule, ce sont les seuls traits */
function inkSegs(svg){const out=[];svg.querySelectorAll("g.ink line:not(.im):not(.tr-cur)").forEach(l=>{const g=k=>Number(l.getAttribute(k)),a={x:g("x1"),y:g("y1")},b={x:g("x2"),y:g("y2")};if(dist(a,b)>8)out.push([a,b]);});return out;}
const sqSegs=svg=>figSegs(svg).concat(inkSegs(svg).map(sg=>Object.assign(sg,{ink:1})));
function trMeasure(svg,p){let best=null,bd=14;for(const sg of figSegs(svg)){const d=segDist(p,sg[0],sg[1]);if(d<bd){bd=d;best=sg;}}
  /* pas de trait de la figure là : un trait tracé à la règle se mesure d'un bout à l'autre */
  if(!best){let k=null,kd=14;svg.querySelectorAll("g.ink line:not(.im):not(.ix)").forEach(l=>{const g=n=>Number(l.getAttribute(n)),a={x:g("x1"),y:g("y1")},b={x:g("x2"),y:g("y2")},d=segDist(p,a,b);if(d<kd&&dist(a,b)>4){kd=d;k=[a,b];}});if(k)return {a:k[0],b:k[1]};}
  if(!best)return {msg:"Touche bien un trait de la figure (pas à côté) : sa longueur s'écrit dessus."};
  const [a,b]=best,L=dist(a,b),D={x:(b.x-a.x)/L,y:(b.y-a.y)/L},tp=trDot({x:p.x-a.x,y:p.y-a.y},D);let lo=null,hi=null;
  for(const q of figDots(svg)){if(trLineDist(q,a,b)>2.5)continue;const t=trDot({x:q.x-a.x,y:q.y-a.y},D);if(t<=tp&&(lo==null||t>lo))lo=t;if(t>=tp&&(hi==null||t<hi))hi=t;}
  if(lo==null||hi==null||hi-lo<4)return {msg:"Touche un trait entre 2 points : la longueur va d'un point à l'autre. (Une droite n'a pas de longueur.)"};
  return {a:trGo(a,D,lo),b:trGo(a,D,hi)};}
function trLenBar(I,m){const k=I.S[I.S.length-1],u=trU(I);let h="";
  if(k&&k.t==="l"){const L=dist({x:k.pts[0][0],y:k.pts[0][1]},{x:k.pts[1][0],y:k.pts[1][1]})/u;
    h+=`<div class="tr-ask"><span>Dernier trait : <b translate="no">${trCmTxt(L)}</b>.</span><span class="tr-nw">Mettre à <input class="tr-in" data-len="v" inputmode="decimal" autocomplete="off" aria-label="Longueur voulue, en cm"> cm <button class="btn" data-ink="setlen">OK</button></span></div>`;
    /* l'échelle : seulement là où l'appli la garde (le Tableau, celui de la photo) */
    if(m&&m.inkCmKeep)h+=`<div class="tr-set"><button type="button" class="lnk" data-ink="scale" aria-expanded="${!!INKP.sc}">Échelle (photo)…</button>${INKP.sc?`<span class="tr-opts"><span class="tr-nw">Ce trait mesure en vrai <input class="tr-in" data-len="s" inputmode="decimal" autocomplete="off" aria-label="Vraie longueur de ce trait, en cm"> cm <button class="btn" data-ink="scok">OK</button></span>${I.cm>0?`<button class="btn" data-ink="sc0">Échelle de départ</button>`:""}</span>`:""}</div>`;}
  return h+(I.lmsg?`<p class="tr-msg">${I.lmsg}</p>`:"");}
/* ---------- 📐 Équerre (outil "q", angles) ----------
   I.Q = {x, y (le coin de l'angle droit), a (direction du bord 1, celui qui se pose sur le trait), s (±1 : côté du bord 2), L,
   on (posée sur un trait), seg (ce trait), rule (la règle de « Parallèle : glisser » : {x, y, d}), msg}.
   Lâchée près d'un trait : le bord 1 se cale dessus (aimant), et le bord 2 s'accroche à un point proche (la perpendiculaire par ce point).
   Posée, elle glisse le long du trait sans s'en décoller (sauf si on l'en éloigne franchement).
   « Parallèle : glisser » (la méthode du prof) : une règle se pose contre le bord 2 et ne bouge plus ; l'équerre glisse contre elle,
   le bord 1 s'accroche à un point ; « Tracer la parallèle » ; « Montre-moi » fait le glissement en animation. Tourner : le rond ↻ ou 2 doigts. */
function sqNew(svg){const vb=svg.viewBox.baseVal,w=vb.width||400,h=vb.height||300;const Q={x:vb.x+w*.3,y:vb.y+h*.72,a:0,s:-1,L:Math.round(Math.min(w,h)*.5),on:false,seg:null,rule:null,msg:""};sqSnap(svg,Q,true);return Q;}
const sqU=Q=>[trDir(Q.a),trDir(Q.a+90*Q.s)];
function sqInside(Q,p){const [u1,u2]=sqU(Q),v={x:p.x-Q.x,y:p.y-Q.y},x=trDot(v,u1),y=trDot(v,u2);return x>=-8&&y>=-8&&x/Q.L+y/(Q.L*.62)<=1.12;}
function sqSnap(svg,Q,moved){
  if(Q.rule){/* contre la règle : le coin reste sur la règle ; le bord 1 passe par le point le plus proche */
    const r=Q.rule,D=trDir(r.d);let t=trDot({x:Q.x-r.x,y:Q.y-r.y},D),bt=null,bd=12;
    for(const p of figPts(svg)){const tp=trDot({x:p.x-r.x,y:p.y-r.y},D);if(Math.abs(tp-t)<bd){bd=Math.abs(tp-t);bt=tp;}}
    if(bt!=null)t=bt;const C=trGo(r,D,t);Q.x=C.x;Q.y=C.y;return;}
  const segs=sqSegs(svg);let pick=null,bs=1e9;
  for(const sg of segs){const dd=segDist(Q,sg[0],sg[1]);if(dd>28)continue;const da=trAD(Math.atan2(sg[1].y-sg[0].y,sg[1].x-sg[0].x)/TR_D2R,Q.a),dm=Math.min(da,180-da);if(!moved&&dm>12)continue;const sc=(moved?dd+dm*.05:dm)+(sg.ink?12:0);if(sc<bs){bs=sc;pick=sg;}}/* la figure d'abord : un trait fait à la règle seulement s'il n'y a rien de la figure aussi près */
  /* au croisement de 2 traits, elle reste sur le sien */
  if(pick&&Q.on&&Q.seg){const cur=segs.find(sg=>trLineDist(sg[0],Q.seg[0],Q.seg[1])<1&&trLineDist(sg[1],Q.seg[0],Q.seg[1])<1&&segDist(Q,sg[0],sg[1])<3);if(cur)pick=cur;}
  Q.on=!!pick;Q.seg=pick;if(!pick)return;
  const [a,b]=pick,d0=Math.atan2(b.y-a.y,b.x-a.x)/TR_D2R;Q.a=trAD(d0,Q.a)<=90?trN360(d0):trN360(d0+180);
  let C=trProj(Q,a,b),bp=null,bpd=14;for(const p of figPts(svg)){const F=trProj(p,a,b),dd=dist(F,C);if(dd<bpd){bpd=dd;bp=F;}}if(bp)C=bp;Q.x=C.x;Q.y=C.y;}
function sqSVG(Q,u,vb){const [u1,u2]=sqU(Q),C={x:Q.x,y:Q.y},L=Q.L,L2=L*.62,A=trGo(C,u1,L),B=trGo(C,u2,L2),X=(x,y)=>({x:C.x+u1.x*x+u2.x*y,y:C.y+u1.y*x+u2.y*y});
  let s=Q.rule?trBand(trGo(Q.rule,trDir(Q.rule.d),-6*u),Q.rule.d,12*u,u,Q.s,"tr-par"):"";
  const k=14*Math.sqrt(1/(L*L)+1/(L2*L2)),x1=L*(1-k-16/L2),y1=L2*(1-k-16/L);
  const hole=x1>24&&y1>24?` M${trPP(X(16,16))} L${trPP(X(x1,16))} L${trPP(X(16,y1))} Z`:"";
  s+=`<g class="tr-sq" translate="no"><path class="tr-body" d="M${trPP(C)} L${trPP(A)} L${trPP(B)} Z${hole}"/>`;
  const mm=u/10>=2.6;for(let i=1;i*u/10<=L-4;i++){if(!mm&&i%5)continue;const t=i*u/10;s+=trPL(X(t,0),X(t,i%10===0?8:i%5===0?6:3.5),"tr-tk");if(i%10===0){const q=X(t,13);s+=`<text class="tr-n" x="${R2(q.x)}" y="${R2(q.y)}">${i/10}</text>`;}}
  s+=`<path class="tr-ra" d="M${trPP(X(11,0))} L${trPP(X(11,11))} L${trPP(X(0,11))}"/>`;
  if(Q.rule)s+=trPL(C,A,"tr-hit");else if(Q.on)s+=trPL(C,A,"tr-hit tr-base")+trPL(C,B,"tr-hit");
  const Bt=sqBtns(Q,vb),K=Bt.k;if(!Q.rule)s+=`<circle class="tr-knob" cx="${R2(K.x)}" cy="${R2(K.y)}" r="10"/><text class="tr-kt" x="${R2(K.x)}" y="${R2(K.y)}">↻</text>`;
  return s+trXSVG(Bt.x)+`</g>`;}
function sqHint(I){const Q=I.Q;if(!Q||!Q.on&&!Q.rule)return "Pose l'équerre sur un trait : son bord se cale dessus. ↻ (ou 2 doigts) la fait tourner, ✕ l'enlève.";
  if(Q.rule)return "La règle ne bouge plus. Glisse l'équerre contre elle, jusqu'au point. Puis « Tracer la parallèle ». Fini : ✕ l'enlève.";
  return "Glisse l'équerre le long du trait, jusqu'au point. Le bord allumé est perpendiculaire au trait. Fini : ✕ l'enlève.";}
function sqBar(I){const Q=I.Q;
  let h=`<button class="btn" data-ink="qflip"${Q&&!Q.rule?"":" disabled"}>↕ Retourner</button><button class="btn" data-ink="qdraw"${Q&&(Q.on||Q.rule)?"":" disabled"}>${Q&&Q.rule?"Tracer la parallèle":"Tracer la perpendiculaire"}</button><button class="btn" data-ink="qpar" aria-pressed="${!!(Q&&Q.rule)}"${Q&&(Q.on||Q.rule)?"":" disabled"}>∥ Parallèle : glisser</button>${Q&&Q.rule?`<button class="btn" data-ink="qshow">▶ Montre-moi</button>`:""}<button class="btn" data-ink="qx"${Q?"":" disabled"}>Enlever</button>`;
  return h+(Q&&Q.msg?`<p class="tr-msg">${Q.msg}</p>`:"");}
/* ---------- Les instruments sont des objets posés sur la figure ----------
   Comme sur une table : on les attrape et on les déplace même ✏️ fermé. Chacun porte ses 2 boutons :
   ↻ (tourner) et ✕ (enlever), placés là où ils restent dans le cadre. Lâché, un instrument revient dans le cadre :
   posé sur un point de la figure (aimant), il rétrécit au lieu de bouger ; sinon il glisse vers l'intérieur.
   Un toucher hors de l'instrument va à la figure (même avec l'outil rapporteur ou équerre choisi). */
/* le cadre (viewBox), et la place du bouton ✏️ dans ce cadre (av) : les boutons ✕ / ↻ n'y vont jamais (ils seraient cachés dessous) */
const trVB=svg=>{const v=svg.viewBox.baseVal,o={x:v.x,y:v.y,w:v.width||400,h:v.height||300,av:null,svg};
  try{const st=svg.closest(".stage"),tg=st&&st.querySelector(".ink-tog"),M=svg.getScreenCTM();if(tg&&M&&tg.offsetParent){const r=tg.getBoundingClientRect(),N=M.inverse(),q=(x,y)=>({x:N.a*x+N.c*y+N.e,y:N.b*x+N.d*y+N.f}),a=q(r.left-4,r.top-4),b=q(r.right+4,r.bottom+4);if(r.width)o.av={x0:Math.min(a.x,b.x),y0:Math.min(a.y,b.y),x1:Math.max(a.x,b.x),y1:Math.max(a.y,b.y)};}}catch(e){}
  return o;};
const trFree=(vb,p,mg)=>trIn(vb,p,mg)&&!(vb.av&&p.x>vb.av.x0-mg&&p.x<vb.av.x1+mg&&p.y>vb.av.y0-mg&&p.y<vb.av.y1+mg);
const trIn=(vb,p,mg)=>p.x>=vb.x+mg&&p.x<=vb.x+vb.w-mg&&p.y>=vb.y+mg&&p.y<=vb.y+vb.h-mg;
const trXSVG=p=>`<g class="tr-x" transform="translate(${R2(p.x)} ${R2(p.y)})"><circle r="10"/><path d="M-3.8 -3.8 L3.8 3.8 M3.8 -3.8 L-3.8 3.8"/></g>`;
function prBtns(R,vb){const at=v=>trPol(R,R.r+14,prDir(R,v)),pick=(vs,no)=>{for(const v of vs){const p=at(v);if((!vb||trFree(vb,p,11))&&!(no&&dist(p,no)<26))return p;}return at(vs[0]);};
  const k=pick([90,70,110,50,130,30,150,-14,194]);return {k,x:pick([160,20,145,35,125,55,105,75,-14,194,-30,210],k)};}
function sqBtns(Q,vb){const [u1,u2]=sqU(Q),L=Q.L,L2=L*.62,X=(x,y)=>({x:Q.x+u1.x*x+u2.x*y,y:Q.y+u1.y*x+u2.y*y}),n=Math.hypot(1/L,1/L2),H=(t,o)=>X(L*(1-t)+o/(L*n),L2*t+o/(L2*n));
  const pick=(ps,no)=>{for(const p of ps)if((!vb||trFree(vb,p,11))&&!(no&&dist(p,no)<26))return p;return ps[0];};
  const k=pick([X(0,L2+14),H(.82,16),H(.66,16)]);return {k,x:pick([H(.34,16),H(.18,16),H(.5,16),X(-14,-14)],k)};}
/* le cadre : rapporteur */
function prFit(svg,R){const vb=trVB(svg);R.r0=R.r0||R.r;const body=r=>{const P=[{x:R.x,y:R.y}];for(let v=0;v<=180;v+=15)P.push(trPol(R,r,prDir(R,v)));return P;},ok=r=>body(r).every(p=>trIn(vb,p,1));
  const pin=figPts(svg).some(p=>dist(p,R)<1);let r=R.r0;
  if(pin){while(r>56&&!ok(r))r-=4;R.r=r;return;}
  while(r>56&&2*r>Math.min(vb.w,vb.h*2)-6)r-=4;R.r=r;const P=body(r),xs=P.map(p=>p.x),ys=P.map(p=>p.y);
  R.x+=Math.max(0,vb.x+2-Math.min(...xs))-Math.max(0,Math.max(...xs)-(vb.x+vb.w-2));R.y+=Math.max(0,vb.y+2-Math.min(...ys))-Math.max(0,Math.max(...ys)-(vb.y+vb.h-2));}
/* le cadre : équerre (posée sur un trait : elle rétrécit, puis glisse le long du trait ; contre la règle : le long de la règle) */
function sqFit(svg,Q){const vb=trVB(svg);Q.L0=Q.L0||Q.L;const pts=()=>{const [u1,u2]=sqU(Q);return [{x:Q.x,y:Q.y},trGo(Q,u1,Q.L),trGo(Q,u2,Q.L*.62)];},ok=()=>pts().every(p=>trIn(vb,p,1));
  Q.L=Q.L0;while(Q.L>80&&(Q.on||Q.rule||Q.L>Math.min(vb.w,vb.h)-8)&&!ok())Q.L-=4;if(ok())return;
  const D=Q.rule?trDir(Q.rule.d):Q.on?trDir(Q.a):null;
  if(D){const x0=Q.x,y0=Q.y;for(let t=4;t<=Math.max(vb.w,vb.h);t+=4){for(const sg of [1,-1]){Q.x=x0+D.x*t*sg;Q.y=y0+D.y*t*sg;if(ok())return;}}Q.x=x0;Q.y=y0;return;}
  const P=pts(),xs=P.map(p=>p.x),ys=P.map(p=>p.y);
  Q.x+=Math.max(0,vb.x+2-Math.min(...xs))-Math.max(0,Math.max(...xs)-(vb.x+vb.w-2));Q.y+=Math.max(0,vb.y+2-Math.min(...ys))-Math.max(0,Math.max(...ys)-(vb.y+vb.h-2));}
/* ---------- 📏 La règle graduée posée (outil "l", angles : TRG ; T4 ter) ----------
   I.G = {x, y (le 0, sur le bord), a (direction du bord), s (±1 : côté du corps), L (longueur), L0, Lb, pin (le 0 sur un point)}.
   Choisir « Règle » la pose sur la feuille : on la voit, comme les autres instruments. On la glisse (✏️ ouvert ou fermé),
   ↻ la tourne autour du 0, ✕ l'enlève. Lâchée près d'un trait, son bord s'y cale et le 0 va sur le point le plus proche ;
   le 0 sur un point, le bord passe par un 2e point tout proche (« poser la règle sur 2 points »).
   ✏️ ouvert : glisser le long du bord = un trait sur le bord ; glisser d'un point à un autre (ou dans le vide) = un trait,
   et la règle reste posée dessus. Le 0 sur un point : chaque point posé sur le bord a sa mesure écrite (« 6,5 cm »). */
const GR_W=34;
const grU=G=>[trDir(G.a),trDir(G.a+90*G.s)];
const grLoc=(G,p)=>{const [D,N]=grU(G),v={x:p.x-G.x,y:p.y-G.y};return {t:trDot(v,D),w:trDot(v,N)};};
const grAt=(G,t,w)=>{const [D,N]=grU(G);return {x:G.x+D.x*t+N.x*w,y:G.y+D.y*t+N.y*w};};
/* ce que la règle ne doit pas cacher : les points et les lettres de la figure */
const grObs=svg=>figPts(svg).concat([...svg.querySelectorAll("text")].filter(t=>!t.closest("g.ink,g.tr-prot,g.tr-sq,g.tr-rule")).map(t=>{try{const b=t.getBBox();return {x:b.x+b.width/2,y:b.y+b.height/2};}catch(e){return null;}}).filter(Boolean));
/* le corps du côté du bord où il cache le moins de points et de lettres */
function grSide(svg,G){const o=grObs(svg),n=s=>{G.s=s;return o.filter(p=>{const l=grLoc(G,p);return l.w>3&&l.w<GR_W+6&&l.t>-2&&l.t<G.L+2;}).length;},s0=G.s,a=n(s0),b=n(-s0);G.s=b<a?-s0:s0;}
function grNew(svg,I){const vb=trVB(svg),u=trU(I);let L=Math.floor(Math.min(vb.w*.8,vb.h*1.2)/u)*u;if(L<2*u)L=Math.round(Math.min(vb.w,vb.h)*.8);
  /* posée à plat, en haut ou en bas, là où elle cache le moins de points et de lettres */
  const obs=grObs(svg);
  const x=vb.x+(vb.w-L)/2,C=[vb.y+vb.h-GR_W-14,vb.y+14,vb.y+vb.h*.5-GR_W/2].map(y=>({y,n:obs.filter(p=>p.x>x-12&&p.x<x+L+12&&p.y>y-14&&p.y<y+GR_W+8).length}));
  const best=C.reduce((m,c)=>c.n<m.n?c:m);
  return {x,y:best.y,a:0,s:1,L,L0:L,Lb:L,pin:false};}
function grBtns(G,vb){const L=G.L,W=GR_W,X=(t,w)=>grAt(G,t,w),ob=vb&&vb.svg&&vb.svg.isConnected?grObs(vb.svg):[],clr=p=>!ob.some(o=>dist(o,p)<24),
    ok=(p,no)=>(!vb||trFree(vb,p,11))&&!(no&&dist(p,no)<26),pick=(ps,no)=>ps.find(p=>ok(p,no)&&clr(p))||ps.find(p=>ok(p,no))||ps[0];
  const k=pick([X(L-16,W+14),X(16,W+14),X(L/2,W+14),X(L-16,-16),X(L/2,-16)]);return {k,x:pick([X(L+15,W/2),X(-15,W/2),X(L-48,W+14),X(48,W+14),X(L-48,-16),X(L+15,-8)],k)};}
function grBtnsPlace(svg,I){const G=I.G,g=svg.querySelector("g.tr-gr");if(!G||!g)return;const B=grBtns(G,I.vb),k=g.querySelector("circle.tr-knob"),kt=g.querySelector("text.tr-kt"),x=g.querySelector("g.tr-x");
  if(k){k.setAttribute("cx",R2(B.k.x));k.setAttribute("cy",R2(B.k.y));}if(kt){kt.setAttribute("x",R2(B.k.x));kt.setAttribute("y",R2(B.k.y));}if(x)x.setAttribute("transform",`translate(${R2(B.x.x)} ${R2(B.x.y)})`);}
function grSVG(G,u,vb){const B=grBtns(G,vb);
  return `<g class="tr-rule tr-gr">`+trBand(G,G.a,G.L,u,G.s,"tr-gb",GR_W)+`<g class="tr-deco"></g><circle class="tr-knob" cx="${R2(B.k.x)}" cy="${R2(B.k.y)}" r="10"/><text class="tr-kt" x="${R2(B.k.x)}" y="${R2(B.k.y)}">↻</text>`+trXSVG(B.x)+`</g>`;}
const grPts=svg=>figPts(svg).concat(...inkSegs(svg));
/* le 0 posé sur un point : la mesure de chaque point posé sur le bord */
function grDeco(svg,I){const G=I.G,g=svg.querySelector("g.tr-gr .tr-deco");if(!G||!g)return;const u=trU(I),pts=grPts(svg);
  if(!pts.some(p=>dist(p,G)<1.5)){g.innerHTML="";return;}const seen=[],ob=grObs(svg);let h="";
  for(const p of pts){const l=grLoc(G,p);if(Math.abs(l.w)>2.5||l.t<u*.05||l.t>G.L+1||seen.some(t=>Math.abs(t-l.t)<10))continue;seen.push(l.t);
    /* la mesure à côté du bord, hors du rond de son point ; une lettre est déjà là : plus loin, ou de l'autre côté de la règle */
    const tx=trCmTxt(l.t/u),bw=tx.length*3.3+2,hit=q=>ob.some(o=>Math.abs(o.x-q.x)<bw+8&&Math.abs(o.y-q.y)<15&&dist(o,p)>2),
      far=q=>Math.hypot(Math.max(Math.abs(q.x-p.x)-bw,0),Math.max(Math.abs(q.y-p.y)-6.5,0))>=13;/* la boîte du texte à 13 du point (son rond) */
    const q=[-16,-20,-24,-28,-32,GR_W+10,GR_W+14,GR_W+18].map(w=>grAt(G,l.t,w)).find(q=>far(q)&&!hit(q))||grAt(G,l.t,-28);
    h+=trPL(grAt(G,l.t,0),grAt(G,l.t,-5),"tr-hit")+`<text class="tr-len tr-gv" x="${R2(q.x)}" y="${R2(q.y)}">${tx}</text>`;}
  g.innerHTML=h;}
/* un point du bord : accroché à un point de la figure tout proche, sinon au millimètre (depuis t0, le début du trait) */
function grT(svg,I,t,t0){const G=I.G,u=trU(I);let bt=null,bd=8;for(const p of grPts(svg)){const l=grLoc(G,p);if(Math.abs(l.w)<3&&Math.abs(l.t-t)<bd){bd=Math.abs(l.t-t);bt=l.t;}}
  if(bt!=null)return clamp(bt,0,G.L);const b=t0==null?0:t0;return clamp(b+Math.round((t-b)/u*10)/10*u,0,G.L);}
/* l'aimant de la règle */
function grSnap(svg,I,moved){const G=I.G;if(!G)return;const pts=grPts(svg);
  if(moved){let pick=null,bs=1e9;
    for(const sg of sqSegs(svg)){const d0=Math.atan2(sg[1].y-sg[0].y,sg[1].x-sg[0].x)/TR_D2R,da=trAD(d0,G.a),dm=Math.min(da,180-da);if(dm>12)continue;
      const M={x:(sg[0].x+sg[1].x)/2,y:(sg[0].y+sg[1].y)/2},E=grAt(G,clamp(grLoc(G,M).t,0,G.L),0),dd=segDist(E,sg[0],sg[1]);if(dd>16)continue;
      const sc=dd+dm*.5+(sg.ink?12:0);if(sc<bs){bs=sc;pick=sg;}}
    if(pick){const [a,b]=pick,d0=Math.atan2(b.y-a.y,b.x-a.x)/TR_D2R;G.a=trAD(d0,G.a)<=90?trN360(d0):trN360(d0+180);const C=trProj(G,a,b);G.x=C.x;G.y=C.y;grSide(svg,G);}
    let bp=null,bd=pick?30:24;for(const p of pts){if(pick&&trLineDist(p,pick[0],pick[1])>2)continue;const d=dist(p,G);if(d<bd){bd=d;bp=p;}}
    G.pin=!!bp;if(bp){G.x=bp.x;G.y=bp.y;}if(pick||!bp)return;}
  else G.pin=pts.some(p=>dist(p,G)<1.5);
  if(!G.pin)return;
  /* à 6° près (ou à 14 du bord) ; le plus proche en angle */
  let q=null,ba=1e9;for(const p of pts){if(dist(p,G)<4)continue;const l=grLoc(G,p);if(l.t<12||l.t>G.L+8)continue;const da=Math.abs(Math.atan2(l.w,l.t))/TR_D2R;if((da<6||Math.abs(l.w)<14)&&da<ba){ba=da;q=p;}}
  if(q)G.a=trN360(Math.atan2(q.y-G.y,q.x-G.x)/TR_D2R);}
/* le cadre : la règle (le 0 sur un point : elle raccourcit, ou passe de l'autre côté du bord ; libre : elle glisse dedans) */
function grFit(svg,G){const vb=trVB(svg),mn=Math.min(G.L0,80),c=()=>[grAt(G,0,0),grAt(G,G.L,0),grAt(G,0,GR_W),grAt(G,G.L,GR_W)],ok=()=>c().every(p=>trIn(vb,p,1));
  G.L=G.L0;if(ok())return;
  if(G.pin){const s0=G.s;for(const s of [s0,-s0]){G.s=s;for(let L=G.L0;L>=mn;L-=4){G.L=L;if(ok())return;}}G.s=s0;G.L=mn;return;}
  for(;;){const P=c(),xs=P.map(p=>p.x),ys=P.map(p=>p.y);G.x+=Math.max(0,vb.x+2-Math.min(...xs))-Math.max(0,Math.max(...xs)-(vb.x+vb.w-2));G.y+=Math.max(0,vb.y+2-Math.min(...ys))-Math.max(0,Math.max(...ys)-(vb.y+vb.h-2));
    if(ok()||G.L<=mn)return;G.L=Math.max(mn,G.L-8);}}
/* après un trait d'un point à un autre : la règle reste posée dessus, son corps du côté où il cache le moins de points */
function grPose(svg,I,a,b){const u=trU(I),L=dist(a,b);if(!I.G)I.G=grNew(svg,I);const G=I.G;G.Lb=G.Lb||G.L0;
  G.x=a.x;G.y=a.y;G.a=trN360(Math.atan2(b.y-a.y,b.x-a.x)/TR_D2R);G.L0=Math.max(G.Lb,Math.ceil(L/u+.6)*u);G.L=G.L0;G.pin=true;grSide(svg,G);grFit(svg,G);}
/* ce que le doigt touche : un bouton (✕, ↻) ou le corps d'un instrument */
function trHit(I,vb,p){const R=I.R,Q=I.Q;
  if(Q){const b=sqBtns(Q,vb);if(dist(p,b.x)<16)return {t:"q",part:"x"};if(!Q.rule&&dist(p,b.k)<18)return {t:"q",part:"k"};}
  if(R){const b=prBtns(R,vb);if(dist(p,b.x)<16)return {t:"r",part:"x"};if(dist(p,b.k)<18)return {t:"r",part:"k"};}
  const G=TRG&&I.G;if(G){const b=grBtns(G,vb);if(dist(p,b.x)<16)return {t:"g",part:"x"};if(dist(p,b.k)<18)return {t:"g",part:"k"};}
  if(Q&&sqInside(Q,p))return {t:"q",part:"b"};
  if(R&&dist(p,R)<=R.r+6&&prVal(R,prAt(R,p))<=180)return {t:"r",part:"b"};
  /* la règle : une bande le long du bord (pour tracer), puis le corps */
  if(G){const l=grLoc(G,p);if(l.t>=-6&&l.t<=G.L+6){if(l.w>=-14&&l.w<=8)return {t:"g",part:"e",w:l.w,tt:l.t};if(l.w>8&&l.w<=GR_W+6)return {t:"g",part:"b"};}}
  return null;}
/* ---------- ? Tutoriel de l'outil ----------
   Un « ? » dans la barre de l'outil allumé : un calque éclaire une zone, une bulle explique, 3 étapes au plus.
   Il ne s'ouvre jamais tout seul : à la 1re utilisation, le « ? » brille une fois (clé trousse-aide, aucune donnée d'élève). */
const TRA=(()=>{try{return JSON.parse(localStorage.getItem("trousse-aide")||"{}")||{};}catch(e){return {};}})();
function trTutoSteps(t){return ({
  l:TRG&&[["g.tr-gr","La règle est posée. Glisse-la : sur un trait, elle se cale. ↻ la tourne, ✕ l'enlève."],["svg","Glisse le long du bord, ou d'un point à un autre : un trait droit, mesuré en direct."],[".ink-bar .tr-ask|.ink-bar [data-v='l']","Après un trait : « Mettre à … cm » donne la longueur exacte. Touche un trait : sa longueur s'écrit."]],
  q:[["g.tr-sq","Glisse l'équerre près d'un trait : son bord se cale dessus. ↻ la fait tourner, ✕ l'enlève."],[".ink-bar [data-ink='qdraw']","Glisse-la jusqu'au point, puis « Tracer » : c'est la perpendiculaire."],[".ink-bar [data-ink='qpar']","« Parallèle : glisser » : une règle se pose. L'équerre glisse contre elle, comme en classe."]],
  r:[["g.tr-prot","Glisse le rapporteur sur le sommet de l'angle : il s'accroche tout seul. ↻ le tourne, ✕ l'enlève."],["g.tr-prot","Lis la rangée allumée : elle part du 0 posé sur le côté. Touche-la pour tracer un angle."],[".ink-bar [data-ink='set']","Réglages : de 10 en 10, 2 rangées, « Lis toi-même »… selon l'élève."]]
  })[t]||null;}
function trTuto(stage,steps){const old=document.querySelector(".tr-tuto");if(old)old.remove();if(!steps)return;
  const ov=document.createElement("div");ov.className="tr-tuto";
  ov.innerHTML=`<div class="tr-tuto-hole"></div><div class="tr-tuto-tip" role="dialog" aria-modal="true" aria-label="Comment marche cet outil"><p class="tr-tuto-txt" aria-live="polite"></p><div class="tr-tuto-bar"><span class="tr-tuto-n" translate="no"></span><span class="tr-tuto-b"><button type="button" class="btn" data-tt="x">Fermer</button><button type="button" class="btn primary" data-tt="n">Suivant</button></span></div></div>`;
  document.body.appendChild(ov);let i=0;const hole=ov.querySelector(".tr-tuto-hole"),tip=ov.querySelector(".tr-tuto-tip"),prev=document.activeElement;
  const el=()=>{for(const s of steps[i][0].split("|")){const e=s==="svg"?stage.querySelector("svg"):stage.querySelector(s);if(e)return e;}return stage.querySelector(".ink-bar")||stage;};
  /* la zone éclairée : coupée au bord du dessin (un instrument peut en dépasser) */
  const box=e=>{let r=e.getBoundingClientRect();const sv=e.ownerSVGElement;if(sv){const q=sv.getBoundingClientRect(),l=Math.max(r.left,q.left),t=Math.max(r.top,q.top);r={left:l,top:t,right:Math.min(r.right,q.right),bottom:Math.min(r.bottom,q.bottom)};r.width=Math.max(0,r.right-l);r.height=Math.max(0,r.bottom-t);}return r;};
  /* caché (hors de l'écran ou sous une barre collée en haut) : on le ramène au milieu */
  const hidden=e=>{const r=box(e);if(r.top<0||r.bottom>innerHeight||!r.width)return true;const x=r.left+r.width/2,y=Math.min(r.bottom-2,r.top+8),h=document.elementFromPoint(x,y);return !!h&&!stage.contains(h)&&!ov.contains(h);};
  const place=()=>{const r=box(el()),p=6,tw=Math.min(340,innerWidth-16);
    Object.assign(hole.style,{left:r.left-p+"px",top:r.top-p+"px",width:r.width+2*p+"px",height:r.height+2*p+"px"});
    tip.style.width=tw+"px";tip.style.left=Math.max(8,Math.min(innerWidth-tw-8,r.left+r.width/2-tw/2))+"px";
    const th=tip.offsetHeight||120,below=r.bottom+p+10;tip.style.top=(below+th<=innerHeight-8?below:Math.max(8,r.top-p-10-th))+"px";};
  const go=()=>{if(i>=steps.length){close();return;}const e=el();ov.style.visibility="hidden";if(hidden(e))e.scrollIntoView({block:"center"});ov.style.visibility="";
    ov.querySelector(".tr-tuto-txt").textContent=steps[i][1];ov.querySelector(".tr-tuto-n").textContent=`${i+1} / ${steps.length}`;
    const n=ov.querySelector('[data-tt="n"]');n.textContent=i===steps.length-1?"J'ai compris":"Suivant";place();n.focus({preventScroll:true});};
  const close=()=>{ov.remove();removeEventListener("resize",place);removeEventListener("scroll",place,true);removeEventListener("hashchange",close);try{if(prev&&prev.focus)prev.focus({preventScroll:true});}catch(e){}};
  ov.addEventListener("click",e=>{const b=e.target.closest("[data-tt]");if(!b)return;if(b.dataset.tt==="x")close();else{i++;go();}});
  ov.addEventListener("keydown",e=>{if(e.key==="Escape")close();});addEventListener("resize",place);addEventListener("scroll",place,true);addEventListener("hashchange",close);go();}
function inkBarHTML(I,m){const ins=I.tool==="r"||I.tool==="q",tt=trTutoSteps(I.tool),base=I.tool==="l"&&TRG?INKH.lg:INKH[I.tool];let nw=false;
  if(tt&&!TRA[I.tool]){nw=true;TRA[I.tool]=1;try{localStorage.setItem("trousse-aide",JSON.stringify(TRA));}catch(e){}}
  return `<p class="hint">${I.tool==="r"?prHint(I):I.tool==="q"?sqHint(I):INKP.pen?`${I.tool==="p"?"Écris avec le stylet.":base} ${INKP.both?"Le doigt dessine aussi.":"Le doigt bouge la figure."} <button type="button" class="lnk" data-ink="both">${INKP.both?"Le doigt bouge la figure":"Le doigt dessine aussi"}</button>`:base}</p>${Object.entries(INKT).map(([k,t])=>`<button class="btn" data-ink="t" data-v="${k}" aria-pressed="${I.tool===k}">${t}</button>`).join("")}${tt?`<button type="button" class="btn tr-help${nw?" new":""}" data-ink="tuto" aria-label="Comment marche cet outil ?" title="Comment marche cet outil ?">?</button>`:""}
  ${ins?"":`<span class="sws">${INKC.map((c,i)=>`<button class="sw" data-ink="c" data-v="${i}" style="background:${c}" aria-label="${INKN[i]}" aria-pressed="${I.c===i}"></button>`).join("")}</span>`}
  <button class="btn" data-ink="undo"${I.H.length?"":" disabled"}>↶ Annuler</button>${ins?"":`<button class="btn" data-ink="clear"${I.S.length?"":" disabled"}>Tout effacer</button>`}${m&&m.clean?`<button class="btn" data-ink="clean"${I.S.length?"":" disabled"}>Mettre au propre</button>`:typeof inkPropre==="function"&&I.S.some(k=>k.t==="l"||k.t==="p"&&k.pts.length>2)?`<button class="btn" data-ink="propre">Mettre au propre</button>`:""}<button class="btn primary" data-ink="off">✓ Fini</button>
  ${I.tool==="r"?prBar(I):I.tool==="q"?sqBar(I):I.tool==="l"&&TRG?trLenBar(I,m):""}`;}
function inkSetup(m){const svg=m.svg,stage=svg&&svg.closest(".stage");if(!stage||stage.querySelector(".ink-tog"))return;const I=inkOf(m.id);
  const tog=document.createElement("button");tog.className="ink-tog";tog.type="button";tog.setAttribute("aria-label","Dessiner sur la figure");tog.title="Dessiner sur la figure";
  const bar=document.createElement("div");bar.className="ink-bar";bar.hidden=true;stage.appendChild(tog);stage.appendChild(bar);
  const sync=()=>{tog.setAttribute("aria-pressed",String(I.on));tog.innerHTML=`<svg class="ink-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-4.6L15.8 4.8a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z"/><path d="M13.8 6.8l3.4 3.4"/><path d="M4 20l4.6-1.2"/></svg>${!I.on&&I.S.length?'<span class="dotb" aria-hidden="true"></span>':""}`;bar.hidden=!I.on;if(I.on)bar.innerHTML=inkBarHTML(I,m);stage.classList.toggle("inking",I.on);};
  const save=()=>{I.H.push(JSON.stringify(I.S));if(I.H.length>60)I.H.shift();};
  const redraw=()=>{m.render();sync();if(m.inkKeep)m.inkKeep(I.S);};
  I.vb=trVB(svg);m.inkSync=sync;m.inkRedraw=redraw;INKS.push(()=>{if(I.on)redraw();else sync();});
  /* ✏️ ne cache rien : après chaque dessin, il va dans le premier coin libre (haut droite, bas droite, haut gauche, bas gauche) */
  m.inkPlace=()=>{I.vb=trVB(svg);if(I.R)prDeco(svg,I);if(I.G&&TRG){grDeco(svg,I);grBtnsPlace(svg,I);}if(I.on)return;stage.classList.remove("ink-out");const sr=svg.getBoundingClientRect(),pr=stage.getBoundingClientRect();if(!sr.width||!sr.height)return;const S=44,G=8;
    /* obstacles : tout ce qui est dessiné (sauf les grands fonds), un trait compte par son vrai tracé (pas son cadre) */
    const big=sr.width*sr.height*.45,L=[],obs=[...stage.children].filter(e=>e!==svg&&e!==tog&&!e.classList.contains("ink-bar")).map(e=>e.getBoundingClientRect());
    svg.querySelectorAll("text,circle,ellipse,rect,path,polygon,polyline,line").forEach(e=>{if(e.closest("g.ink,defs,clipPath,mask,pattern,marker")||e.classList.contains("ink-catch"))return;const r=e.getBoundingClientRect();if(!r.width&&!r.height)return;
      if(e.tagName==="line"){const M=e.getScreenCTM();if(!M)return;const q=(x,y)=>({x:M.a*x+M.c*y+M.e,y:M.b*x+M.d*y+M.f}),g=k=>Number(e.getAttribute(k))||0;L.push([q(g("x1"),g("y1")),q(g("x2"),g("y2"))]);return;}
      if(r.width*r.height<big)obs.push(r);});
    const hitL=(x,y)=>L.some(([a,b])=>{for(let i=0;i<=24;i++){const t=i/24,px=a.x+(b.x-a.x)*t,py=a.y+(b.y-a.y)*t;if(px>x-3&&px<x+S+3&&py>y-3&&py<y+S+3)return true;}return false;});
    const xs=[sr.right-S-G,sr.left+G,sr.left+sr.width*.75-S/2,sr.left+sr.width*.5-S/2,sr.left+sr.width*.25-S/2],ys=[sr.top+G,sr.bottom-S-G];
    const C=[[xs[0],ys[0]],[xs[0],ys[1]],[xs[1],ys[0]],[xs[1],ys[1]],...xs.slice(2).flatMap(x=>ys.map(y=>[x,y])),[xs[0],sr.top+sr.height/2-S/2],[xs[1],sr.top+sr.height/2-S/2]];
    const free=([x,y])=>!hitL(x,y)&&!obs.some(r=>r.right>x-2&&r.left<x+S+2&&r.bottom>y-2&&r.top<y+S+2);
    /* il garde sa place tant qu'elle reste libre (pas de saut pendant une animation) */
    const ci=m.inkCi!=null&&m.inkCi>=0&&free(C[m.inkCi])?m.inkCi:C.findIndex(free);m.inkCi=ci;const c=C[ci];
    if(c){tog.style.left=R2(c[0]-pr.left)+"px";tog.style.top=R2(c[1]-pr.top)+"px";}
    /* aucune place libre sur le dessin : ✏️ passe juste dessous, à droite (une bande de 52 px) */
    else{stage.classList.add("ink-out");tog.style.left=R2(sr.right-pr.left-S-G)+"px";tog.style.top=R2(sr.bottom-pr.top+4)+"px";}
    tog.style.right="auto";};
  if(window.ResizeObserver)new ResizeObserver(()=>m.inkPlace()).observe(svg);
  tog.addEventListener("click",()=>{I.on=!I.on;INKP.auto=I.on;redraw();});
  bar.addEventListener("click",e=>{const b=e.target.closest("[data-ink]");if(!b||b.disabled)return;const k=b.dataset.ink;
    if(k==="t"){I.tool=b.dataset.v;I.lmsg="";if(I.tool==="l"&&TRG&&!I.G){I.G=grNew(svg,I);grFit(svg,I.G);}if(I.tool==="q"&&!I.Q){I.Q=sqNew(svg);sqFit(svg,I.Q);}if(I.tool==="r"&&!I.R){I.R=prNew(svg);prFit(svg,I.R);if(m.inkInstr)m.inkInstr("r");if(TRR.self&&typeof trHideApp==="function")INKP.hid=trHideApp(true)||INKP.hid;}}
    else if(k==="flip"&&I.R){I.R.s=-I.R.s;I.R.arm=null;I.R.msg="";prFit(svg,I.R);}
    else if(k==="draw"&&I.R&&I.R.arm!=null){const R=I.R;save();I.S.push({t:"l",c:I.c,pts:[[R2(R.x),R2(R.y)],[R2(trPol(R,R.r*1.3,prDir(R,R.arm)).x),R2(trPol(R,R.r*1.3,prDir(R,R.arm)).y)]]});R.arm=null;}
    else if(k==="tuto"){trTuto(stage,trTutoSteps(I.tool));return;}
    /* règle graduée : longueur exacte, échelle */
    else if(k==="setlen"||k==="scok"){const last=I.S[I.S.length-1],inp=bar.querySelector(`[data-len="${k==="setlen"?"v":"s"}"]`),v=trNum(inp&&inp.value);
      if(!last||last.t!=="l")I.lmsg="";else if(!(v>0&&v<=100))I.lmsg="Écris une longueur en cm, par exemple 6 ou 4,5.";
      else{const a={x:last.pts[0][0],y:last.pts[0][1]},b0={x:last.pts[1][0],y:last.pts[1][1]},L=dist(a,b0);
        if(k==="setlen"){const u=trU(I),B=trGo(a,{x:(b0.x-a.x)/L,y:(b0.y-a.y)/L},v*u);save();last.pts=[last.pts[0],[R2(B.x),R2(B.y)]];I.lmsg=`✓ Le trait mesure ${trCmTxt(v)}.`;}
        else if(L/v<4)I.lmsg="Ce trait est trop court pour mesurer en vrai "+trCmTxt(v)+". Trace un trait plus long, sur une longueur connue de la photo.";
        else{I.cm=L/v;if(m.inkCmKeep)m.inkCmKeep(I.cm);INKP.sc=false;I.lmsg=`✓ Échelle réglée : ce trait mesure ${trCmTxt(v)}. Les autres longueurs suivent.`;}}}
    else if(k==="scale"){INKP.sc=!INKP.sc;sync();return;}
    else if(k==="sc0"){I.cm=0;if(m.inkCmKeep)m.inkCmKeep(0);INKP.sc=false;I.lmsg="Échelle de départ remise.";}
    /* équerre */
    else if(k==="qflip"&&I.Q&&!I.Q.rule){I.Q.s=-I.Q.s;I.Q.msg="";sqFit(svg,I.Q);}
    else if(k==="qdraw"&&I.Q&&(I.Q.on||I.Q.rule)){const Q=I.Q,o=trDir(Q.rule?Q.a:Q.a+90*Q.s),vb=svg.viewBox.baseVal,L=clipLine(Q,{x:Q.x+o.x,y:Q.y+o.y},{x:vb.x,y:vb.y,width:vb.width,height:vb.height});
      if(L){save();I.S.push({t:"l",c:I.c,pts:L.map(([x,y])=>[R2(x),R2(y)])});Q.msg=Q.rule?"✓ Tracée : elle est parallèle au trait de départ.":"✓ Tracée : elle est perpendiculaire au trait.";}}
    else if(k==="qpar"&&I.Q){const Q=I.Q;Q.msg="";if(Q.rule){Q.rule=null;sqSnap(svg,Q,true);}else if(Q.on)Q.rule={x:Q.x,y:Q.y,d:trN360(Q.a+90*Q.s)};}
    else if(k==="qshow"&&I.Q&&I.Q.rule){if(!I.Q.anim)sqShow();return;}
    else if(k==="qx"||k==="rx"){trRemove(k==="qx"?"q":"r");}
    else if(k==="set"){INKP.set=!INKP.set;sync();return;}
    else if(k==="rows"||k==="simple"||k==="self"||k==="mag"){if(k==="rows")TRR.rows=TRR.rows>1?1:2;else if(k==="mag")TRR.mag=TRR.mag!==0?0:1;else TRR[k]=!TRR[k];
      /* « Lis toi-même » : la figure ne doit pas écrire la réponse à côté */
      if(k==="self"&&typeof trHideApp==="function"){if(TRR.self)INKP.hid=trHideApp(true)||INKP.hid;else if(INKP.hid){trHideApp(false);INKP.hid=false;}}trrSave();if(I.R){I.R.msg="";I.R.t=0;}INKS.forEach(f=>f());return;}
    else if(k==="chk"&&I.R){const inp=bar.querySelector(".tr-in");I.R.msg=prCheck(I.R,parseFloat(String(inp&&inp.value||"").replace(",",".").replace(/[^\d.\-]/g,"")));}else if(k==="c"){I.c=Number(b.dataset.v);if(I.tool==="e")I.tool="p";}
    else if(k==="undo"&&I.H.length)I.S=JSON.parse(I.H.pop());else if(k==="clear"){save();I.S=[];}else if(k==="off"){I.on=false;INKP.auto=false;}
    else if(k==="both"){INKP.both=!INKP.both;INKS.forEach(f=>f());return;}
    /* Tableau : « Mettre au propre » est aussi dans la barre du stylo (sur téléphone, la figure collée en haut cache les outils) */
    else if(k==="clean"&&m.act){m.act("clean");return;}
    /* les autres figures : au propre dans le Tableau (la figure + le tracé, les angles se règlent ensuite) */
    else if(k==="propre"&&typeof inkPropre==="function"){I.on=false;sync();inkPropre(m,svg);return;}
    redraw();});
  bar.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList.contains("tr-in")){e.preventDefault();const l=e.target.dataset.len,v=bar.querySelector(`[data-ink="${l==="v"?"setlen":l==="s"?"scok":"chk"}"]`);if(v)v.click();}});
  /* « Montre-moi » : l'équerre glisse contre la règle jusqu'au point le plus proche (pas sur le trait de départ), puis l'élève trace */
  const sqShow=()=>{const Q=I.Q,r=Q.rule,D=trDir(r.d),t0=trDot({x:Q.x-r.x,y:Q.y-r.y},D),u=trU(I),vb=svg.viewBox.baseVal;let tg=null,bd=1e9;
    for(const p of figPts(svg)){const t=trDot({x:p.x-r.x,y:p.y-r.y},D);if(Math.abs(t)<6||Math.abs(t-t0)<6)continue;if(Math.abs(t-t0)<bd){bd=Math.abs(t-t0);tg=t;}}
    const pt=tg!=null;if(tg==null){const ins=t=>{const c=trGo(r,D,t);return c.x>vb.x&&c.x<vb.x+vb.width&&c.y>vb.y&&c.y<vb.y+vb.height;};tg=ins(t0+1.5*u)?t0+1.5*u:t0-1.5*u;}
    const T0=performance.now(),dur=matchMedia("(prefers-reduced-motion: reduce)").matches?0:1400,tok={};Q.anim=tok;Q.msg="";
    const step=now=>{if(I.Q!==Q||Q.anim!==tok)return;if(!Q.rule||cur&&cur.t==="q"){Q.anim=null;return;}const k=dur?Math.min(1,(now-T0)/dur):1,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,c=trGo(r,D,t0+(tg-t0)*e);Q.x=c.x;Q.y=c.y;
      if(k<1){m.render();requestAnimationFrame(step);}else{Q.anim=null;Q.msg=pt?"Voilà : le grand bord de l'équerre passe par le point. « Tracer la parallèle » trace le long de ce bord.":"Voilà : l'équerre a glissé contre la règle. « Tracer la parallèle » trace le long du grand bord.";redraw();}};
    requestAnimationFrame(step);};
  let cur=null,el=null,instAt=0;
  /* enlever un instrument (✕ sur l'instrument ou « Enlever ») ; le rapporteur remontre les mesures qu'il avait cachées */
  const trRemove=t=>{if(t==="g"){I.G=null;if(I.tool==="l")I.tool="p";return;}if(t==="q")I.Q=null;else{I.R=null;if(INKP.hid&&typeof trHideApp==="function"){trHideApp(false);INKP.hid=false;}}if(I.tool===t)I.tool="p";};
  const isInst=c=>c&&(c.t==="r"||c.t==="q"||c.t==="g"),inst=t=>t==="r"?I.R:t==="q"?I.Q:I.G;
  m.inkRemove=t=>{trRemove(t);redraw();};
  const P=e=>toSvgPt(svg,e),A=p=>[R2(p.x),R2(p.y)];
  const snap=p=>{let best=null,bd=11;for(const q of figPts(svg)){const d=dist(p,q);if(d<bd){bd=d;best=q;}}return best||p;};
  /* la règle s'accroche aussi aux bouts des traits déjà tracés (fermer un triangle, repartir du bout d'un trait) */
  const snapI=p=>{const q=snap(p);if(q!==p||!TRG)return q;let best=null,bd=11;svg.querySelectorAll("g.ink line:not(.im):not(.ix):not(.tr-cur)").forEach(l=>{const g=k=>Number(l.getAttribute(k));for(const e of [{x:g("x1"),y:g("y1")},{x:g("x2"),y:g("y2")}]){const d=dist(p,e);if(d<bd){bd=d;best=e;}}});return best||p;};
  const erase=p=>{const keep=I.S.filter(k=>{const pts=k.pts.map(([x,y])=>({x,y}));if(pts.length===1)return dist(p,pts[0])>12;for(let i=0;i<pts.length-1;i++)if(segDist(p,pts[i],pts[i+1])<12)return false;return true;});if(keep.length!==I.S.length){if(!cur.saved){save();cur.saved=true;}I.S=keep;m.render();}};
  /* le doigt passe à la figure : un stylet a été vu, et il n'est pas posé (sinon c'est la main qui s'appuie) */
  const pass=e=>inkPenMode()&&e.pointerType==="touch"&&!INKP.down;
  /* ✏️ ouvert avec un outil qui écrit (pas un instrument) : ce doigt (ou ce stylet) dessine */
  const writes=e=>I.on&&!pass(e)&&I.tool!=="r"&&I.tool!=="q";
  /* le bout du trait de la règle : accroché à un point, sinon au millimètre (règle graduée) */
  const snapL=p=>{const q=snapI(p);if(!TRG||q!==p||!cur)return q;const a={x:cur.pts[0][0],y:cur.pts[0][1]},L=dist(a,p),u=trU(I);if(L<1)return p;const Lr=Math.round(L/u*10)/10*u;return {x:a.x+(p.x-a.x)/L*Lr,y:a.y+(p.y-a.y)/L*Lr};};
  const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};
  svg.addEventListener("pointerdown",e=>{
    if(e.pointerType==="pen"){inkPenSeen();INKP.down++;if(!I.on&&INKP.auto){I.on=true;redraw();}}
    /* 2e doigt pendant qu'on tient le rapporteur ou l'équerre : les 2 doigts le font tourner */
    if(isInst(cur)&&!cur.two&&e.pointerId!==cur.pid){stop(e);const X=inst(cur.t);if(X&&!(cur.t==="q"&&X.rule)&&cur.mode!=="x"){try{svg.setPointerCapture(e.pointerId);}catch(_){}const p2=P(e);
      cur.two={pid:e.pointerId,p:p2,a0:Math.atan2(p2.y-cur.last.y,p2.x-cur.last.x)/TR_D2R,b:X.a};cur.moved=true;}return;}
    const p=P(e),vb=I.vb=trVB(svg);let h=cur?null:trHit(I,vb,p);
    /* la règle posée : son bord trace (✏️ ouvert, outil règle, pas sur un point) ; son corps se glisse, sauf si on part d'un point
       (on trace d'un point à un autre) ou si on écrit avec un autre outil ; ✏️ fermé, un rond de la figure dessous gagne */
    const under=!!(e.target&&e.target.closest&&e.target.closest(".handle")),lw=writes(e)&&I.tool==="l",onPt=lw&&snapI(p)!==p;
    if(h&&h.t==="g"&&h.part==="e"&&!(lw&&!onPt))h=h.w>=0&&!lw&&!writes(e)?{t:"g",part:"b"}:null;
    if(h&&h.t==="g"&&h.part==="b"&&(lw?onPt:writes(e)||under))h=null;
    if(h&&h.part==="e"){stop(e);if(cur)return;try{svg.setPointerCapture(e.pointerId);}catch(_){}const G=I.G,t0=grT(svg,I,clamp(h.tt,0,G.L),null),a=grAt(G,t0,0);
      cur={t:"l",c:I.c,pid:e.pointerId,p0:p,pts:[A(a)],along:t0};const g=svg.querySelector("g.ink");
      if(g){g.insertAdjacentHTML("beforeend",inkOne({t:"l",c:I.c,pts:[cur.pts[0],cur.pts[0]]}));el=g.lastElementChild;el.classList.add("tr-cur");}svg.insertAdjacentHTML("beforeend",'<g class="tr-live"></g>');cur.lv=svg.lastElementChild;return;}
    /* un instrument touché : ✕ et ↻ toujours ; son corps, sauf si on dessine dessus (✏️ ouvert, outil qui écrit) ou si un rond de la figure est dessous */
    if(h&&(h.part!=="b"||h.t==="g"||!writes(e)&&!under)){stop(e);try{svg.setPointerCapture(e.pointerId);}catch(_){}
      if(h.t==="g"){const G=I.G;cur={t:"g",pid:e.pointerId,p0:p,last:p,mode:h.part==="k"?"rot":h.part==="x"?"x":"move",off:{x:G.x-p.x,y:G.y-p.y},moved:false};if(h.part==="k")cur.kl=grLoc(G,grBtns(G,vb).k);}
      else if(h.t==="q"){const Q=I.Q;
        /* la figure a pu bouger : posée, elle reste sur son trait s'il est toujours là */
        if(Q.on&&!Q.rule){const sg=sqSegs(svg).find(sg=>segDist(Q,sg[0],sg[1])<2.5&&Math.min(trAD(Math.atan2(sg[1].y-sg[0].y,sg[1].x-sg[0].x)/TR_D2R,Q.a),180-trAD(Math.atan2(sg[1].y-sg[0].y,sg[1].x-sg[0].x)/TR_D2R,Q.a))<1.5);Q.seg=sg||null;Q.on=!!sg;}
        cur={t:"q",pid:e.pointerId,p0:p,last:p,mode:h.part==="k"?"rot":h.part==="x"?"x":"move",off:{x:Q.x-p.x,y:Q.y-p.y},moved:false};}
      else{const R=I.R;cur={t:"r",pid:e.pointerId,p0:p,last:p,mode:h.part==="k"?"rot":h.part==="x"?"x":"move",off:{x:R.x-p.x,y:R.y-p.y},inside:h.part==="b",moved:false};}
      return;}
    if(!writes(e))return;stop(e);if(cur)return;try{svg.setPointerCapture(e.pointerId);}catch(_){}
    cur={t:I.tool,c:I.c,pid:e.pointerId,p0:p,pts:[A(I.tool==="l"?snapI(p):p)]};
    if(I.tool==="e"){erase(p);return;}
    const g=svg.querySelector("g.ink");if(g&&I.tool==="p"){g.insertAdjacentHTML("beforeend",`<path d="M${cur.pts[0][0]} ${cur.pts[0][1]}" style="stroke:${INKC[I.c]}"/>`);el=g.lastElementChild;}
    if(g&&I.tool==="l"){g.insertAdjacentHTML("beforeend",inkOne({t:"l",c:I.c,pts:[cur.pts[0],cur.pts[0]]}));el=g.lastElementChild;el.classList.add("tr-cur");if(TRG){svg.insertAdjacentHTML("beforeend",'<g class="tr-live"></g>');cur.lv=svg.lastElementChild;const gg=svg.querySelector("g.tr-gr");if(gg)gg.style.display="none";}}},true);
  svg.addEventListener("pointermove",e=>{if(!isInst(cur)){if(!writes(e))return;stop(e);if(!cur)return;}else stop(e);
    if(cur.two&&e.pointerId===cur.two.pid)cur.two.p=P(e);else if(e.pointerId!==cur.pid)return;else cur.last=P(e);
    if(cur.two){const X=inst(cur.t);if(!X)return;X.a=trN360(cur.two.b+Math.atan2(cur.two.p.y-cur.last.y,cur.two.p.x-cur.last.x)/TR_D2R-cur.two.a0);
      if(cur.t==="q"){X.on=false;X.seg=null;X.msg="";}else if(cur.t==="r"){X.arm=null;X.msg="";}else X.pin=false;m.render();return;}
    const p=P(e);
    if(isInst(cur)&&cur.mode==="x"){if(dist(p,cur.p0)>10)cur.moved=true;return;}
    const vb=I.vb||trVB(svg),inV=q=>({x:clamp(q.x,vb.x,vb.x+vb.w),y:clamp(q.y,vb.y,vb.y+vb.h)});
    if(cur.t==="q"){const Q=I.Q;if(!Q)return;if(!cur.moved&&dist(p,cur.p0)<5)return;cur.moved=true;Q.msg="";
      if(cur.mode==="rot"){Q.a=trN360(prAt(Q,p)-90*Q.s);Q.on=false;Q.seg=null;}
      else{let T={x:p.x+cur.off.x,y:p.y+cur.off.y};
        if(Q.rule){const D=trDir(Q.rule.d);T=trGo(Q.rule,D,trDot({x:T.x-Q.rule.x,y:T.y-Q.rule.y},D));}
        else if(Q.on&&Q.seg){if(trLineDist(T,Q.seg[0],Q.seg[1])>40){Q.on=false;Q.seg=null;}else T=trProj(T,Q.seg[0],Q.seg[1]);}
        T=inV(T);Q.x=T.x;Q.y=T.y;}
      m.render();return;}
    if(cur.t==="g"){const G=I.G;if(!G)return;if(!cur.moved&&dist(p,cur.p0)<5)return;cur.moved=true;
      if(cur.mode==="rot"){const kl=cur.kl||{t:G.L-16,w:GR_W+14};G.a=trN360(Math.atan2(p.y-G.y,p.x-G.x)/TR_D2R-G.s*Math.atan2(kl.w,kl.t)/TR_D2R);G.pin=false;}
      else{const T=inV({x:p.x+cur.off.x,y:p.y+cur.off.y});G.x=T.x;G.y=T.y;G.pin=false;}m.render();return;}
    if(cur.t==="e"){erase(p);return;}
    if(cur.t==="r"){const R=I.R;if(!R)return;if(!cur.moved&&dist(p,cur.p0)<5)return;cur.moved=true;R.arm=null;R.msg="";
      if(cur.mode==="rot")R.a=trN360(prAt(R,p)+90*R.s);else{const T=inV({x:p.x+cur.off.x,y:p.y+cur.off.y});R.x=T.x;R.y=T.y;}m.render();return;}
    if(cur.t==="p"){const L=cur.pts[cur.pts.length-1];if(Math.hypot(p.x-L[0],p.y-L[1])>1.2){cur.pts.push(A(p));if(el)el.setAttribute("d",inkPath(cur.pts));}}
    else if(cur.t==="l"&&el&&cur.along!=null){const G=I.G;if(!G)return;const t=grT(svg,I,clamp(grLoc(G,p).t,0,G.L),cur.along),q=grAt(G,t,0),mq=grAt(G,(t+cur.along)/2,-12);
      el.setAttribute("x2",R2(q.x));el.setAttribute("y2",R2(q.y));if(cur.lv)cur.lv.innerHTML=Math.abs(t-cur.along)<2?"":`<text class="tr-len" translate="no" x="${R2(mq.x)}" y="${R2(mq.y)}">${trCmTxt(Math.abs(t-cur.along)/trU(I))}</text>`;}
    else if(cur.t==="l"&&el){const q=snapL(p);el.setAttribute("x2",R2(q.x));el.setAttribute("y2",R2(q.y));if(cur.lv)cur.lv.innerHTML=trLive({x:cur.pts[0][0],y:cur.pts[0][1]},q,trU(I));}},true);
  const penUp=e=>{if(e.pointerType==="pen"){INKP.down=Math.max(0,INKP.down-1);INKP.upAt=Date.now();}};
  const up=e=>{penUp(e);if(!isInst(cur)){if(!writes(e))return;stop(e);if(!cur)return;}else stop(e);
    /* fin des 2 doigts : l'aimant recale l'instrument (sans le déplacer) */
    if(cur.two&&(e.pointerId===cur.pid||e.pointerId===cur.two.pid)){const c=cur;cur=null;instAt=Date.now();const X=inst(c.t);if(X){if(c.t==="r"){prSnap(svg,X,false);X.t=0;prFit(svg,X);}else if(c.t==="g"){grSnap(svg,I,false);grFit(svg,X);}else{sqSnap(svg,X,false);sqFit(svg,X);}}redraw();return;}
    if(e.pointerId!==cur.pid)return;const p=P(e),c=cur;cur=null;el=null;if(c.lv)c.lv.remove();
    if(isInst(c)){instAt=Date.now();if(c.mode==="x"){if(!c.moved)trRemove(c.t);redraw();return;}}
    if(c.t==="q"){const Q=I.Q;if(!Q)return;if(c.moved){sqSnap(svg,Q,c.mode==="move");sqFit(svg,Q);}redraw();return;}
    if(c.t==="g"){const G=I.G;if(!G)return;if(c.moved){grSnap(svg,I,c.mode==="move");grFit(svg,G);}
      /* toucher la règle sans la bouger (outil règle) : la longueur du trait de la figure dessous */
      else if(c.mode==="move"&&I.on&&I.tool==="l"){const r=trMeasure(svg,c.p0);if(r.a){save();I.S.push({t:"m",c:I.c,pts:[A(r.a),A(r.b)]});I.lmsg="";}}
      redraw();return;}
    if(c.t==="e"){sync();if(m.inkKeep)m.inkKeep(I.S);return;}
    if(c.t==="r"){const R=I.R;if(!R)return;
      /* toucher la rangée (outil rapporteur choisi, ✏️ ouvert) : la mesure à tracer */
      if(!c.moved&&c.inside&&c.mode==="move"){if(I.on&&I.tool==="r"){const v=prVal(R,prAt(R,p));if(v<=180.5)R.arm=Math.min(180,TRR.simple?Math.round(v/10)*10:Math.round(v));}}
      else if(c.moved){prSnap(svg,R,c.mode==="move");prFit(svg,R);}R.msg="";R.t=0;redraw();return;}
    if(c.t==="p"){save();I.S.push(c);redraw();return;}
    if(c.t==="l"){let q;if(c.along!=null&&I.G){const G=I.G;q=grAt(G,grT(svg,I,clamp(grLoc(G,p).t,0,G.L),c.along),0);}else{cur=c;q=snapL(p);cur=null;}const a={x:c.pts[0][0],y:c.pts[0][1]};
      if(dist(a,q)>4){save();I.S.push({t:"l",c:c.c,pts:[c.pts[0],A(q)]});I.lmsg="";if(TRG&&c.along==null)grPose(svg,I,a,q);}
      /* règle graduée, un toucher sans glisser : la longueur du trait touché */
      else if(TRG){const r=trMeasure(svg,c.p0);if(r.a){save();I.S.push({t:"m",c:c.c,pts:[A(r.a),A(r.b)]});I.lmsg="";}else I.lmsg=r.msg;}
      redraw();return;}
    if(c.t==="x"){let best=null,bd=16;for(const [a,b] of figSegs(svg)){const d=segDist(p,a,b);if(d<bd){bd=d;best=[a,b];}}
      if(!best){bar.querySelector(".hint").textContent="Touche bien sur un trait de la figure (pas à côté).";return;}
      const vb=svg.viewBox.baseVal,L=clipLine(best[0],best[1],{x:vb.x,y:vb.y,width:vb.width,height:vb.height});if(L){save();I.S.push({t:"x",c:c.c,pts:L.map(([x,y])=>[R2(x),R2(y)])});}redraw();}};
  svg.addEventListener("pointerup",up,true);svg.addEventListener("pointercancel",e=>{penUp(e);if(!cur)return;if(cur.two&&e.pointerId===cur.two.pid){cur.two=null;return;}if(e.pointerId!==cur.pid)return;const c=cur;cur=null;el=null;if(c.lv)c.lv.remove();if(isInst(c)){if(c.t==="r"&&I.R)prFit(svg,I.R);if(c.t==="q"&&I.Q)sqFit(svg,I.Q);if(c.t==="g"&&I.G)grFit(svg,I.G);m.render();return;}if(c.t==="p"&&c.pts.length>1){save();I.S.push(c);}if(I.on)redraw();},true);
  /* toucher de la figure bloqué pendant qu'on dessine ; en mode stylet, le doigt passe (pas la pointe du stylet, ni la main posée) */
  /* le clic qui suit un geste sur un instrument ne va pas à la figure (sinon le Tableau poserait un point là où on lâche) */
  svg.addEventListener("click",e=>{if(Date.now()-instAt<500||I.on&&I.tool!=="r"&&I.tool!=="q"&&(!inkPenMode()||e.pointerType==="pen"||Date.now()-INKP.upAt<500))e.stopImmediatePropagation();},true);
  svg.addEventListener("touchstart",e=>{const t=e.touches[e.touches.length-1];let hit=isInst(cur);
    if(!hit&&t&&(I.R||I.Q||I.G)){const h=trHit(I,trVB(svg),toSvgPt(svg,t));hit=!!h&&(h.t==="g"?h.part!=="e"||h.w>=0||I.on&&I.tool==="l":h.part!=="b"||!(I.on&&I.tool!=="r"&&I.tool!=="q"&&!inkPenMode()));}
    if(hit||I.on&&I.tool!=="r"&&I.tool!=="q"&&(!inkPenMode()||INKP.down||[...e.touches].some(t=>t.touchType==="stylus"))){e.stopImmediatePropagation();e.preventDefault();}},{capture:true,passive:false});
  sync();}
/* ---------- 📷 Photo de l'exercice ----------
   La page du livre photographiée avec l'appareil, en fond d'une figure. Elle ne quitte jamais l'appareil :
   gardée dans le navigateur (IndexedDB « trousse », magasin « photos », clé ph-…), jamais envoyée, jamais dans le dépôt.
   trPhotoPick() : prendre ou choisir une photo ; trPhotoCanvas(blob) : réduite à 1600 px ; trCorners(canvas) : on fait glisser
   4 ronds sur les coins de l'exercice (« Toute la photo » : sans recadrer) ; trWarp(canvas, coins) : redressée en rectangle ;
   trPhotoBlob(canvas) : JPEG ; trPhotoPut / Get / Del / Keys : le rangement. Pour les tests : window.__trPick = un Blob. */
function trPhotoPick(){if(window.__trPick){const b=window.__trPick;window.__trPick=null;return Promise.resolve(b);}
  return new Promise(res=>{const i=document.createElement("input");i.type="file";i.accept="image/*";i.style.cssText="position:fixed;left:-9999px;top:0;opacity:0";document.body.appendChild(i);
    let done=false;const end=v=>{if(done)return;done=true;i.remove();res(v);};
    i.addEventListener("change",()=>end(i.files&&i.files[0]||null));i.addEventListener("cancel",()=>end(null));i.click();});}
function trPhotoCanvas(blob,max=1600){return new Promise((res,rej)=>{const u=URL.createObjectURL(blob),im=new Image();
  im.onload=()=>{const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c);};
  im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("photo illisible"));};im.src=u;});}
/* les 4 coins remis dans l'ordre (haut gauche, haut droite, bas droite, bas gauche), même si les ronds ont été croisés : jamais de photo en miroir */
function trOrder(q){const c={x:q.reduce((s,p)=>s+p.x,0)/4,y:q.reduce((s,p)=>s+p.y,0)/4};
  const o=q.slice().sort((a,b)=>Math.atan2(a.y-c.y,a.x-c.x)-Math.atan2(b.y-c.y,b.x-c.x));let i0=0;o.forEach((p,i)=>{if(p.x+p.y<o[i0].x+o[i0].y)i0=i;});
  return o.slice(i0).concat(o.slice(0,i0));}
/* la transformation qui envoie 4 points sur 4 autres (une photo prise de biais → un rectangle) */
function trHomog(src,dst){const A=[],b=[];
  for(let i=0;i<4;i++){const {x,y}=src[i],u=dst[i].x,v=dst[i].y;A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v);}
  for(let c=0;c<8;c++){let p=c;for(let r=c+1;r<8;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];[b[c],b[p]]=[b[p],b[c]];
    const d=A[c][c];if(Math.abs(d)<1e-9)return null;for(let r=0;r<8;r++){if(r===c)continue;const f=A[r][c]/d;if(!f)continue;for(let k=c;k<8;k++)A[r][k]-=f*A[c][k];b[r]-=f*b[c];}}
  return b.map((v,i)=>v/A[i][i]).concat(1);}
function trWarp(cv,q,max=1400){const L=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);let w=(L(q[0],q[1])+L(q[3],q[2]))/2,h=(L(q[0],q[3])+L(q[1],q[2]))/2;
  if(w<20||h<20)return null;const k=Math.min(1,max/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);
  const H=trHomog([{x:0,y:0},{x:w,y:0},{x:w,y:h},{x:0,y:h}],q);if(!H||H.some(v=>!Number.isFinite(v)))return null;
  const SW=cv.width,SH=cv.height,S=cv.getContext("2d").getImageData(0,0,SW,SH).data,o=document.createElement("canvas");o.width=w;o.height=h;
  const oc=o.getContext("2d"),oi=oc.createImageData(w,h),D=oi.data;
  for(let y=0;y<h;y++){const Y=y+.5;for(let x=0;x<w;x++){const X=x+.5,z=H[6]*X+H[7]*Y+1,u=(H[0]*X+H[1]*Y+H[2])/z-.5,v=(H[3]*X+H[4]*Y+H[5])/z-.5;
    let x0=Math.floor(u),y0=Math.floor(v);const fx=u-x0,fy=v-y0,x1=Math.min(SW-1,Math.max(0,x0+1)),y1=Math.min(SH-1,Math.max(0,y0+1));x0=Math.min(SW-1,Math.max(0,x0));y0=Math.min(SH-1,Math.max(0,y0));
    const a=(y0*SW+x0)*4,b2=(y0*SW+x1)*4,c=(y1*SW+x0)*4,d=(y1*SW+x1)*4,j=(y*w+x)*4;
    for(let n=0;n<3;n++)D[j+n]=(S[a+n]*(1-fx)+S[b2+n]*fx)*(1-fy)+(S[c+n]*(1-fx)+S[d+n]*fx)*fy;D[j+3]=255;}}
  oc.putImageData(oi,0,0);return o;}
const trPhotoBlob=cv=>new Promise(res=>cv.toBlob(b=>{if(b)return res(b);/* toBlob rend null à court de mémoire : par le texte de l'image */
  const u=cv.toDataURL("image/jpeg",.82),s=atob(u.split(",")[1]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);res(new Blob([a],{type:"image/jpeg"}));},"image/jpeg",.82));
/* recadrer : la photo en grand, 4 ronds à faire glisser sur les coins de l'exercice */
function trCorners(cv){return new Promise(res=>{const d=document.createElement("div");d.className="tr-ph";d.setAttribute("role","dialog");d.setAttribute("aria-label","Recadrer la photo");
  d.innerHTML=`<p class="tr-ph-h">Fais glisser les 4 ronds sur les 4 coins de l'exercice. Puis « Redresser ».</p><div class="tr-ph-box"><img alt="Photo de l'exercice"><svg class="tr-ph-q" aria-hidden="true"></svg></div>
    <div class="tr-ph-row"><button type="button" class="btn" data-ph="no">Annuler</button><button type="button" class="btn" data-ph="all">Toute la photo</button><button type="button" class="btn primary" data-ph="ok">Redresser</button></div>`;
  document.body.appendChild(d);document.documentElement.classList.add("tr-ph-on");
  const img=d.querySelector("img"),box=d.querySelector(".tr-ph-box"),ql=d.querySelector(".tr-ph-q");
  const q=[[.1,.1],[.9,.1],[.9,.9],[.1,.9]].map(([x,y])=>({x:x*cv.width,y:y*cv.height}));
  const N=["en haut à gauche","en haut à droite","en bas à droite","en bas à gauche"];
  const hs=q.map((p,i)=>{const h=document.createElement("button");h.type="button";h.className="tr-ph-k";h.setAttribute("aria-label","Coin "+N[i]);box.appendChild(h);return h;});
  const place=()=>{const r=img.getBoundingClientRect(),br=box.getBoundingClientRect();if(!r.width)return;const k=r.width/cv.width,X=p=>r.left-br.left+p.x*k,Y=p=>r.top-br.top+p.y*k;
    hs.forEach((h,i)=>{h.style.left=X(q[i])+"px";h.style.top=Y(q[i])+"px";});
    ql.setAttribute("viewBox",`0 0 ${br.width} ${br.height}`);ql.innerHTML=`<polygon points="${q.map(p=>`${X(p)},${Y(p)}`).join(" ")}"/>`;};
  img.onload=place;img.src=cv.toDataURL("image/jpeg",.85);const ro=window.ResizeObserver?new ResizeObserver(place):null;if(ro)ro.observe(box);
  hs.forEach((h,i)=>h.addEventListener("pointerdown",e=>{e.preventDefault();try{h.setPointerCapture(e.pointerId);}catch(_){}
    const mv=e2=>{const r=img.getBoundingClientRect(),k=cv.width/r.width;q[i]={x:Math.min(cv.width,Math.max(0,(e2.clientX-r.left)*k)),y:Math.min(cv.height,Math.max(0,(e2.clientY-r.top)*k))};place();};
    const up=()=>{h.removeEventListener("pointermove",mv);h.removeEventListener("pointerup",up);h.removeEventListener("pointercancel",up);};
    h.addEventListener("pointermove",mv);h.addEventListener("pointerup",up);h.addEventListener("pointercancel",up);}));
  const close=v=>{if(ro)ro.disconnect();d.remove();document.documentElement.classList.remove("tr-ph-on");res(v);};
  d.addEventListener("click",e=>{const b=e.target.closest("[data-ph]");if(!b)return;const k=b.dataset.ph;close(k==="no"?null:k==="all"?"all":trOrder(q.map(p=>({...p}))));});
  d.addEventListener("keydown",e=>{if(e.key==="Escape")close(null);});
  setTimeout(()=>{const b=d.querySelector('[data-ph="ok"]');if(b)b.focus();},60);});}
/* le rangement des photos, sur l'appareil seulement */
const trDB=()=>new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error("pas de rangement"));const r=indexedDB.open("trousse",1);
  r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("photos"))r.result.createObjectStore("photos");};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
const trIDB=(mode,f)=>trDB().then(db=>new Promise((res,rej)=>{const t=db.transaction("photos",mode),r=f(t.objectStore("photos"));
  t.oncomplete=()=>{db.close();res(r&&r.result);};t.onerror=t.onabort=()=>{db.close();rej(t.error);};}));
/* ranger les octets et leur type ({t,d}), pas le Blob (9 décembre : Safari refuse souvent un Blob dans IndexedDB, il accepte des octets) ;
   un 2e essai avec une connexion neuve (Safari la perd parfois après une mise en veille). Lire rend toujours un Blob (aussi un ancien Blob). */
const trBytes=b=>b.arrayBuffer?b.arrayBuffer():new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsArrayBuffer(b);});
const trAgain=f=>f().catch(()=>new Promise(r=>setTimeout(r,120)).then(f));
const trPhotoPut=async(k,b)=>{const v={t:b.type||"image/jpeg",d:await trBytes(b)};return trAgain(()=>trIDB("readwrite",st=>st.put(v,k)));},
  trPhotoGet=k=>trAgain(()=>trIDB("readonly",st=>st.get(k))).then(v=>!v?null:v instanceof Blob?v:v.d?new Blob([v.d],{type:v.t||"image/jpeg"}):null),trPhotoDel=k=>trIDB("readwrite",st=>st.delete(k)),trPhotoKeys=()=>trIDB("readonly",st=>st.getAllKeys());
/* ==== FIN TROUSSE ==== */
