/* ==== TROUSSE : code commun aux applis (source/commun/trousse.js) ====
   Ne pas modifier dans une appli : modifier source/commun/trousse.js, puis  node source/commun/sync.js --ecrire
   (recopie dans atelier-angles.html et fractions/atelier-fractions.html ; publier.sh refuse si une copie a divergé).
   L'appli donne avant ce bloc : INKC (4 couleurs), INKT (outils : p stylo, l règle, x prolonger, r rapporteur, e gomme),
   trHideApp(on) (cacher / remontrer les mesures de la figure pour « Lis toi-même » ; vrai s'il a changé quelque chose ; facultatif),
   figPtsApp(svg) (points d'accroche en plus de ceux de la Trousse), et les aides R2, dist, clamp, toSvgPt.
   Stylo sur la figure : ✏️ sur chaque dessin (inkSetup(m)), traits en coordonnées de la figure (ils suivent le zoom).
   Le stylet écrit, le doigt déplace : dès qu'un stylet touche l'écran (pointerType "pen"), il écrit sans passer par ✏️ ;
   le doigt ne dessine plus, il bouge la figure ; une main posée pendant que le stylet écrit ne compte pas.
   « Le doigt dessine aussi » (barre du stylo) remet le doigt en crayon. Rien n'est gardé d'une visite à l'autre.
   📐 Rapporteur (outil "r", seulement si l'appli le met dans INKT) : voir plus bas, « Rapporteur ».
   📷 Photo de l'exercice : voir tout en bas, « Photo » (l'appli décide où la mettre ; angles : le Tableau). */
const INKN=["Rouge","Bleu","Vert","Noir"];
const INK={};const inkOf=id=>INK[id]||(INK[id]={on:false,tool:"p",c:0,S:[],H:[]});
const INKH={p:"Dessine avec le doigt.",l:"Glisse d'un point à un autre : un trait bien droit.",x:"Touche un trait de la figure : il se prolonge jusqu'aux bords, en pointillés.",e:"Frotte sur un trait du stylo pour l'effacer."};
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
const inkOne=k=>{const st=`stroke:${INKC[k.c]||INKC[0]}`;if(k.t==="p")return k.pts.length<2||dist({x:k.pts[0][0],y:k.pts[0][1]},{x:k.pts[k.pts.length-1][0],y:k.pts[k.pts.length-1][1]})<.5&&k.pts.length<3?`<circle cx="${R2(k.pts[0][0])}" cy="${R2(k.pts[0][1])}" r="2.6" style="fill:${INKC[k.c]||INKC[0]}"/>`:`<path d="${inkPath(k.pts)}" style="${st}"/>`;
  const [a,b]=k.pts;return `<line class="${k.t==="x"?"ix":""}" x1="${R2(a[0])}" y1="${R2(a[1])}" x2="${R2(b[0])}" y2="${R2(b[1])}" style="${st}"/>`;};
function inkSVG(id){const I=INK[id];if(!I)return"";return `<g class="ink">${I.S.map(inkOne).join("")}</g>`+(I.R?protSVG(I.R):"")+(I.on&&!inkPenMode()?`<rect class="ink-catch" x="-2000" y="-2000" width="4000" height="4000"/>`:"");}
/* les traits de la figure (pas ceux du stylo) : pour prolonger et pour accrocher la règle */
function figSegs(svg){const out=[];svg.querySelectorAll("line").forEach(l=>{if(l.closest("g.ink,.handle,g.tr-prot")||/\btick\b/.test(l.getAttribute("class")||""))return;const g=k=>Number(l.getAttribute(k));out.push([{x:g("x1"),y:g("y1")},{x:g("x2"),y:g("y2")}]);});
  svg.querySelectorAll("polygon,polyline").forEach(pg=>{if(pg.closest("g.ink,g.tr-prot"))return;const P=(pg.getAttribute("points")||"").trim().split(/\s+/).map(t=>t.split(",").map(Number)).filter(a=>a.length===2&&a.every(Number.isFinite)).map(([x,y])=>({x,y}));
    for(let i=0;i<P.length-(pg.tagName==="polyline"?1:0);i++)out.push([P[i],P[(i+1)%P.length]]);});return out.filter(([a,b])=>dist(a,b)>2);}
function figPts(svg){const P=[];svg.querySelectorAll("circle.dot,circle[class*='dot']").forEach(c=>{if(!c.closest("g.ink,g.tr-prot"))P.push({x:Number(c.getAttribute("cx")),y:Number(c.getAttribute("cy"))});});figPtsApp(svg).forEach(p=>P.push(p));figSegs(svg).forEach(([a,b])=>P.push(a,b));return P;}
const segDist=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy,t=L?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/L,0,1):0;return dist(p,{x:a.x+t*dx,y:a.y+t*dy});};
/* la droite (a,b) coupée aux bords du cadre */
function clipLine(a,b,vb){const dx=b.x-a.x,dy=b.y-a.y;let t0=-1e9,t1=1e9;
  const cl=(p,q)=>{if(Math.abs(p)<1e-9)return q>=0;const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r;}else{if(r<t0)return false;if(r<t1)t1=r;}return true;};
  if(!(cl(-dx,a.x-vb.x)&&cl(dx,vb.x+vb.width-a.x)&&cl(-dy,a.y-vb.y)&&cl(dy,vb.y+vb.height-a.y)))return null;return [[a.x+t0*dx,a.y+t0*dy],[a.x+t1*dx,a.y+t1*dy]];}
/* ---------- 📐 Rapporteur ----------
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
  if(moved){let best=null,bd=22;for(const p of figPts(svg)){const d=dist(p,R);if(d<bd){bd=d;best=p;}}if(best){R.x=best.x;R.y=best.y;}}
  const rays=prRays(svg,R),strong=TRR.mag!==0;let bd=strong?181:20,na=null,ns=R.s;
  for(const d of rays){const d0=trAD(d,R.a),d1=trAD(d,R.a+180);if(d0<bd){bd=d0;na=d;ns=R.s;}if(d1<bd){bd=d1;na=d;ns=-R.s;}}
  if(na==null)return;R.a=trN360(na);R.s=ns;
  if(strong){const o=rays.filter(d=>trAD(d,R.a)>=.6),inside=d=>{const v=prVal(R,d);return v>.5&&v<180.5;};if(o.length&&!o.some(inside))R.s=-R.s;}}
function prNew(svg){const vb=svg.viewBox.baseVal,w=vb.width||400,h=vb.height||300,R={x:vb.x+w/2,y:vb.y+h*.72,r:Math.round(Math.min(w,h)*.36),a:0,s:1,arm:null,t:0,msg:""};prSnap(svg,R,true);return R;}
const trPP=p=>`${R2(p.x)} ${R2(p.y)}`,trPL=(p,q,c)=>`<line class="${c}" x1="${R2(p.x)}" y1="${R2(p.y)}" x2="${R2(q.x)}" y2="${R2(q.y)}"/>`;
function protSVG(R){const r=R.r,A=trPol(R,r,prDir(R,0)),Bp=trPol(R,r,prDir(R,180));
  let s=`<g class="tr-prot" translate="no"><path class="tr-body" d="M${trPP(A)} A${r} ${r} 0 0 ${R.s>0?0:1} ${trPP(Bp)} Z"/>`;
  for(let v=0;v<=180;v+=TRR.simple?10:1){const L=v%10===0?11:v%5===0?7:4,d=prDir(R,v);s+=trPL(trPol(R,r,d),trPol(R,r-L,d),"tr-tk");}
  for(let v=0;v<=180;v+=10){const d=prDir(R,v),p=trPol(R,r-19,d),q=trPol(R,r-32,d);
    s+=`<text class="tr-n" x="${R2(p.x)}" y="${R2(p.y)}">${v}</text><text class="tr-n${TRR.rows>1?"":" tr-off"}" x="${R2(q.x)}" y="${R2(q.y)}">${180-v}</text>`;}
  const k=trPol(R,r+14,prDir(R,90));
  s+=`<circle class="tr-c" cx="${R2(R.x)}" cy="${R2(R.y)}" r="2.4"/><circle class="tr-knob" cx="${R2(k.x)}" cy="${R2(k.y)}" r="10"/><text class="tr-kt" x="${R2(k.x)}" y="${R2(k.y)}">↻</text>`;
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
function prHint(I){const R=I.R;if(!R)return "";if(!R.on)return "Glisse le rapporteur sur le sommet de l'angle : il s'accroche. Le rond ↻ le fait tourner.";
  if(TRR.self&&R.target!=null)return "Lis la rangée allumée : elle part du 0 posé sur le côté. Où le trait orange la coupe-t-il ?";
  return "La rangée allumée part du 0 posé sur le côté. Pour tracer : touche la rangée à la mesure voulue.";}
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
function inkBarHTML(I,m){return `${Object.entries(INKT).map(([k,t])=>`<button class="btn" data-ink="t" data-v="${k}" aria-pressed="${I.tool===k}">${t}</button>`).join("")}
  ${I.tool==="r"?"":`<span class="sws">${INKC.map((c,i)=>`<button class="sw" data-ink="c" data-v="${i}" style="background:${c}" aria-label="${INKN[i]}" aria-pressed="${I.c===i}"></button>`).join("")}</span>`}
  <button class="btn" data-ink="undo"${I.H.length?"":" disabled"}>↶ Annuler</button>${I.tool==="r"?"":`<button class="btn" data-ink="clear"${I.S.length?"":" disabled"}>Tout effacer</button>`}${m&&m.clean?`<button class="btn" data-ink="clean"${I.S.length?"":" disabled"}>Mettre au propre</button>`:""}<button class="btn primary" data-ink="off">✓ Fini</button>
  ${I.tool==="r"?prBar(I):""}<p class="hint">${I.tool==="r"?prHint(I):INKP.pen?`${I.tool==="p"?"Écris avec le stylet.":INKH[I.tool]} ${INKP.both?"Le doigt dessine aussi.":"Le doigt bouge la figure."} <button type="button" class="lnk" data-ink="both">${INKP.both?"Le doigt bouge la figure":"Le doigt dessine aussi"}</button>`:INKH[I.tool]}</p>`;}
function inkSetup(m){const svg=m.svg,stage=svg&&svg.closest(".stage");if(!stage||stage.querySelector(".ink-tog"))return;const I=inkOf(m.id);
  const tog=document.createElement("button");tog.className="ink-tog";tog.type="button";tog.setAttribute("aria-label","Dessiner sur la figure");tog.title="Dessiner sur la figure";
  const bar=document.createElement("div");bar.className="ink-bar";bar.hidden=true;stage.appendChild(tog);stage.appendChild(bar);
  const sync=()=>{tog.setAttribute("aria-pressed",String(I.on));tog.innerHTML=`✏️${!I.on&&I.S.length?'<span class="dotb" aria-hidden="true"></span>':""}`;bar.hidden=!I.on;if(I.on)bar.innerHTML=inkBarHTML(I,m);stage.classList.toggle("inking",I.on);};
  const save=()=>{I.H.push(JSON.stringify(I.S));if(I.H.length>60)I.H.shift();};
  const redraw=()=>{m.render();sync();if(m.inkKeep)m.inkKeep(I.S);};
  m.inkSync=sync;m.inkRedraw=redraw;INKS.push(()=>{if(I.on)redraw();else sync();});
  /* ✏️ ne cache rien : après chaque dessin, il va dans le premier coin libre (haut droite, bas droite, haut gauche, bas gauche) */
  m.inkPlace=()=>{if(I.R)prDeco(svg,I);if(I.on)return;stage.classList.remove("ink-out");const sr=svg.getBoundingClientRect(),pr=stage.getBoundingClientRect();if(!sr.width||!sr.height)return;const S=44,G=8;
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
    if(k==="t"){I.tool=b.dataset.v;if(I.tool==="r"&&!I.R){I.R=prNew(svg);if(TRR.self&&typeof trHideApp==="function")INKP.hid=trHideApp(true)||INKP.hid;}}
    else if(k==="flip"&&I.R){I.R.s=-I.R.s;I.R.arm=null;I.R.msg="";}
    else if(k==="draw"&&I.R&&I.R.arm!=null){const R=I.R;save();I.S.push({t:"l",c:I.c,pts:[[R2(R.x),R2(R.y)],[R2(trPol(R,R.r*1.3,prDir(R,R.arm)).x),R2(trPol(R,R.r*1.3,prDir(R,R.arm)).y)]]});R.arm=null;}
    else if(k==="rx"){I.R=null;I.tool="p";if(INKP.hid&&typeof trHideApp==="function"){trHideApp(false);INKP.hid=false;}}
    else if(k==="set"){INKP.set=!INKP.set;sync();return;}
    else if(k==="rows"||k==="simple"||k==="self"||k==="mag"){if(k==="rows")TRR.rows=TRR.rows>1?1:2;else if(k==="mag")TRR.mag=TRR.mag!==0?0:1;else TRR[k]=!TRR[k];
      /* « Lis toi-même » : la figure ne doit pas écrire la réponse à côté */
      if(k==="self"&&typeof trHideApp==="function"){if(TRR.self)INKP.hid=trHideApp(true)||INKP.hid;else if(INKP.hid){trHideApp(false);INKP.hid=false;}}trrSave();if(I.R){I.R.msg="";I.R.t=0;}INKS.forEach(f=>f());return;}
    else if(k==="chk"&&I.R){const inp=bar.querySelector(".tr-in");I.R.msg=prCheck(I.R,parseFloat(String(inp&&inp.value||"").replace(",",".").replace(/[^\d.\-]/g,"")));}else if(k==="c"){I.c=Number(b.dataset.v);if(I.tool==="e")I.tool="p";}
    else if(k==="undo"&&I.H.length)I.S=JSON.parse(I.H.pop());else if(k==="clear"){save();I.S=[];}else if(k==="off"){I.on=false;INKP.auto=false;}
    else if(k==="both"){INKP.both=!INKP.both;INKS.forEach(f=>f());return;}
    /* Tableau : « Mettre au propre » est aussi dans la barre du stylo (sur téléphone, la figure collée en haut cache les outils) */
    else if(k==="clean"&&m.act){m.act("clean");return;}
    redraw();});
  bar.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList.contains("tr-in")){e.preventDefault();const v=bar.querySelector('[data-ink="chk"]');if(v)v.click();}});
  let cur=null,el=null;
  const P=e=>toSvgPt(svg,e),A=p=>[R2(p.x),R2(p.y)];
  const snap=p=>{let best=null,bd=11;for(const q of figPts(svg)){const d=dist(p,q);if(d<bd){bd=d;best=q;}}return best||p;};
  const erase=p=>{const keep=I.S.filter(k=>{const pts=k.pts.map(([x,y])=>({x,y}));if(pts.length===1)return dist(p,pts[0])>12;for(let i=0;i<pts.length-1;i++)if(segDist(p,pts[i],pts[i+1])<12)return false;return true;});if(keep.length!==I.S.length){if(!cur.saved){save();cur.saved=true;}I.S=keep;m.render();}};
  /* le doigt passe à la figure : un stylet a été vu, et il n'est pas posé (sinon c'est la main qui s'appuie) */
  const pass=e=>I.tool!=="r"&&inkPenMode()&&e.pointerType==="touch"&&!INKP.down;
  const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};
  svg.addEventListener("pointerdown",e=>{
    if(e.pointerType==="pen"){inkPenSeen();INKP.down++;if(!I.on&&INKP.auto){I.on=true;redraw();}}
    if(!I.on||pass(e))return;stop(e);if(cur)return;try{svg.setPointerCapture(e.pointerId);}catch(_){}
    const p=P(e);
    /* rapporteur : le rond le tourne ; dedans, glisser le déplace (toucher la rangée = choisir une mesure à tracer) ; dehors, il vient là */
    if(I.tool==="r"){if(!I.R)I.R=prNew(svg);const R=I.R,k=trPol(R,R.r+14,prDir(R,90)),inside=dist(p,R)<=R.r+6&&prVal(R,prAt(R,p))<=180;
      cur={t:"r",pid:e.pointerId,p0:p,mode:dist(p,k)<18?"rot":"move",off:{x:R.x-p.x,y:R.y-p.y},inside,moved:false};
      if(cur.mode==="move"&&!inside){R.x=p.x;R.y=p.y;cur.off={x:0,y:0};cur.moved=true;R.arm=null;m.render();}
      return;}
    cur={t:I.tool,c:I.c,pid:e.pointerId,pts:[A(I.tool==="l"?snap(p):p)]};
    if(I.tool==="e"){erase(p);return;}
    const g=svg.querySelector("g.ink");if(g&&I.tool==="p"){g.insertAdjacentHTML("beforeend",`<path d="M${cur.pts[0][0]} ${cur.pts[0][1]}" style="stroke:${INKC[I.c]}"/>`);el=g.lastElementChild;}
    if(g&&I.tool==="l"){g.insertAdjacentHTML("beforeend",inkOne({t:"l",c:I.c,pts:[cur.pts[0],cur.pts[0]]}));el=g.lastElementChild;}},true);
  svg.addEventListener("pointermove",e=>{if(!I.on||pass(e))return;stop(e);if(!cur||e.pointerId!==cur.pid)return;const p=P(e);
    if(cur.t==="e"){erase(p);return;}
    if(cur.t==="r"){const R=I.R;if(!R)return;if(!cur.moved&&dist(p,cur.p0)<5)return;cur.moved=true;R.arm=null;R.msg="";
      if(cur.mode==="rot")R.a=trN360(prAt(R,p)+90*R.s);else{R.x=p.x+cur.off.x;R.y=p.y+cur.off.y;}m.render();return;}
    if(cur.t==="p"){const L=cur.pts[cur.pts.length-1];if(Math.hypot(p.x-L[0],p.y-L[1])>1.2){cur.pts.push(A(p));if(el)el.setAttribute("d",inkPath(cur.pts));}}
    else if(cur.t==="l"&&el){const q=snap(p);el.setAttribute("x2",R2(q.x));el.setAttribute("y2",R2(q.y));}},true);
  const penUp=e=>{if(e.pointerType==="pen"){INKP.down=Math.max(0,INKP.down-1);INKP.upAt=Date.now();}};
  const up=e=>{penUp(e);if(!I.on||pass(e))return;stop(e);if(!cur||e.pointerId!==cur.pid)return;const p=P(e),c=cur;cur=null;el=null;
    if(c.t==="e"){sync();if(m.inkKeep)m.inkKeep(I.S);return;}
    if(c.t==="r"){const R=I.R;if(!R)return;
      if(!c.moved&&c.inside&&c.mode==="move"){const v=prVal(R,prAt(R,p));if(v<=180.5)R.arm=Math.min(180,TRR.simple?Math.round(v/10)*10:Math.round(v));}
      else if(c.moved)prSnap(svg,R,c.mode==="move");R.msg="";R.t=0;redraw();return;}
    if(c.t==="p"){save();I.S.push(c);redraw();return;}
    if(c.t==="l"){const q=snap(p),a={x:c.pts[0][0],y:c.pts[0][1]};if(dist(a,q)>4){save();I.S.push({t:"l",c:c.c,pts:[c.pts[0],A(q)]});}redraw();return;}
    if(c.t==="x"){let best=null,bd=16;for(const [a,b] of figSegs(svg)){const d=segDist(p,a,b);if(d<bd){bd=d;best=[a,b];}}
      if(!best){bar.querySelector(".hint").textContent="Touche bien sur un trait de la figure (pas à côté).";return;}
      const vb=svg.viewBox.baseVal,L=clipLine(best[0],best[1],{x:vb.x,y:vb.y,width:vb.width,height:vb.height});if(L){save();I.S.push({t:"x",c:c.c,pts:L.map(([x,y])=>[R2(x),R2(y)])});}redraw();}};
  svg.addEventListener("pointerup",up,true);svg.addEventListener("pointercancel",e=>{penUp(e);if(!cur||e.pointerId!==cur.pid)return;const c=cur;cur=null;el=null;if(c.t==="p"&&c.pts.length>1){save();I.S.push(c);}if(I.on)redraw();},true);
  /* toucher de la figure bloqué pendant qu'on dessine ; en mode stylet, le doigt passe (pas la pointe du stylet, ni la main posée) */
  svg.addEventListener("click",e=>{if(I.on&&(!inkPenMode()||e.pointerType==="pen"||Date.now()-INKP.upAt<500))e.stopImmediatePropagation();},true);
  svg.addEventListener("touchstart",e=>{if(I.on&&(!inkPenMode()||INKP.down||[...e.touches].some(t=>t.touchType==="stylus"))){e.stopImmediatePropagation();e.preventDefault();}},{capture:true,passive:false});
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
const trPhotoBlob=cv=>new Promise(res=>cv.toBlob(b=>res(b),"image/jpeg",.82));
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
const trPhotoPut=(k,b)=>trIDB("readwrite",st=>st.put(b,k)),trPhotoGet=k=>trIDB("readonly",st=>st.get(k)),trPhotoDel=k=>trIDB("readwrite",st=>st.delete(k)),trPhotoKeys=()=>trIDB("readonly",st=>st.getAllKeys());
/* ==== FIN TROUSSE ==== */
