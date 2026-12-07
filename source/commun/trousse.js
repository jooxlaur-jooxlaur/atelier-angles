/* ==== TROUSSE : code commun aux applis (source/commun/trousse.js) ====
   Ne pas modifier dans une appli : modifier source/commun/trousse.js, puis  node source/commun/sync.js --ecrire
   (recopie dans atelier-angles.html et fractions/atelier-fractions.html ; publier.sh refuse si une copie a divergé).
   L'appli donne avant ce bloc : INKC (4 couleurs), INKT (outils : p stylo, l règle, x prolonger, e gomme),
   figPtsApp(svg) (points d'accroche en plus de ceux de la Trousse), et les aides R2, dist, clamp, toSvgPt.
   Stylo sur la figure : ✏️ sur chaque dessin (inkSetup(m)), traits en coordonnées de la figure (ils suivent le zoom).
   Le stylet écrit, le doigt déplace : dès qu'un stylet touche l'écran (pointerType "pen"), il écrit sans passer par ✏️ ;
   le doigt ne dessine plus, il bouge la figure ; une main posée pendant que le stylet écrit ne compte pas.
   « Le doigt dessine aussi » (barre du stylo) remet le doigt en crayon. Rien n'est gardé d'une visite à l'autre. */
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
const inkPath=pts=>{if(pts.length<2)return"";let d=`M${R2(pts[0][0])} ${R2(pts[0][1])}`;for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;d+=`Q${R2(pts[i][0])} ${R2(pts[i][1])} ${R2(mx)} ${R2(my)}`;}const L=pts[pts.length-1];return d+`L${R2(L[0])} ${R2(L[1])}`;};
const inkOne=k=>{const st=`stroke:${INKC[k.c]||INKC[0]}`;if(k.t==="p")return k.pts.length<2||dist({x:k.pts[0][0],y:k.pts[0][1]},{x:k.pts[k.pts.length-1][0],y:k.pts[k.pts.length-1][1]})<.5&&k.pts.length<3?`<circle cx="${R2(k.pts[0][0])}" cy="${R2(k.pts[0][1])}" r="2.6" style="fill:${INKC[k.c]||INKC[0]}"/>`:`<path d="${inkPath(k.pts)}" style="${st}"/>`;
  const [a,b]=k.pts;return `<line class="${k.t==="x"?"ix":""}" x1="${R2(a[0])}" y1="${R2(a[1])}" x2="${R2(b[0])}" y2="${R2(b[1])}" style="${st}"/>`;};
function inkSVG(id){const I=INK[id];if(!I)return"";return `<g class="ink">${I.S.map(inkOne).join("")}</g>`+(I.on&&!inkPenMode()?`<rect class="ink-catch" x="-2000" y="-2000" width="4000" height="4000"/>`:"");}
/* les traits de la figure (pas ceux du stylo) : pour prolonger et pour accrocher la règle */
function figSegs(svg){const out=[];svg.querySelectorAll("line").forEach(l=>{if(l.closest("g.ink,.handle")||/\btick\b/.test(l.getAttribute("class")||""))return;const g=k=>Number(l.getAttribute(k));out.push([{x:g("x1"),y:g("y1")},{x:g("x2"),y:g("y2")}]);});
  svg.querySelectorAll("polygon,polyline").forEach(pg=>{if(pg.closest("g.ink"))return;const P=(pg.getAttribute("points")||"").trim().split(/\s+/).map(t=>t.split(",").map(Number)).filter(a=>a.length===2&&a.every(Number.isFinite)).map(([x,y])=>({x,y}));
    for(let i=0;i<P.length-(pg.tagName==="polyline"?1:0);i++)out.push([P[i],P[(i+1)%P.length]]);});return out.filter(([a,b])=>dist(a,b)>2);}
function figPts(svg){const P=[];svg.querySelectorAll("circle.dot,circle[class*='dot']").forEach(c=>{if(!c.closest("g.ink"))P.push({x:Number(c.getAttribute("cx")),y:Number(c.getAttribute("cy"))});});figPtsApp(svg).forEach(p=>P.push(p));figSegs(svg).forEach(([a,b])=>P.push(a,b));return P;}
const segDist=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy,t=L?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/L,0,1):0;return dist(p,{x:a.x+t*dx,y:a.y+t*dy});};
/* la droite (a,b) coupée aux bords du cadre */
function clipLine(a,b,vb){const dx=b.x-a.x,dy=b.y-a.y;let t0=-1e9,t1=1e9;
  const cl=(p,q)=>{if(Math.abs(p)<1e-9)return q>=0;const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r;}else{if(r<t0)return false;if(r<t1)t1=r;}return true;};
  if(!(cl(-dx,a.x-vb.x)&&cl(dx,vb.x+vb.width-a.x)&&cl(-dy,a.y-vb.y)&&cl(dy,vb.y+vb.height-a.y)))return null;return [[a.x+t0*dx,a.y+t0*dy],[a.x+t1*dx,a.y+t1*dy]];}
function inkBarHTML(I,m){return `${Object.entries(INKT).map(([k,t])=>`<button class="btn" data-ink="t" data-v="${k}" aria-pressed="${I.tool===k}">${t}</button>`).join("")}
  <span class="sws">${INKC.map((c,i)=>`<button class="sw" data-ink="c" data-v="${i}" style="background:${c}" aria-label="${INKN[i]}" aria-pressed="${I.c===i}"></button>`).join("")}</span>
  <button class="btn" data-ink="undo"${I.H.length?"":" disabled"}>↶ Annuler</button><button class="btn" data-ink="clear"${I.S.length?"":" disabled"}>Tout effacer</button>${m&&m.clean?`<button class="btn" data-ink="clean"${I.S.length?"":" disabled"}>Mettre au propre</button>`:""}<button class="btn primary" data-ink="off">✓ Fini</button>
  <p class="hint">${INKP.pen?`${I.tool==="p"?"Écris avec le stylet.":INKH[I.tool]} ${INKP.both?"Le doigt dessine aussi.":"Le doigt bouge la figure."} <button type="button" class="lnk" data-ink="both">${INKP.both?"Le doigt bouge la figure":"Le doigt dessine aussi"}</button>`:INKH[I.tool]}</p>`;}
function inkSetup(m){const svg=m.svg,stage=svg&&svg.closest(".stage");if(!stage||stage.querySelector(".ink-tog"))return;const I=inkOf(m.id);
  const tog=document.createElement("button");tog.className="ink-tog";tog.type="button";tog.setAttribute("aria-label","Dessiner sur la figure");tog.title="Dessiner sur la figure";
  const bar=document.createElement("div");bar.className="ink-bar";bar.hidden=true;stage.appendChild(tog);stage.appendChild(bar);
  const sync=()=>{tog.setAttribute("aria-pressed",String(I.on));tog.innerHTML=`✏️${!I.on&&I.S.length?'<span class="dotb" aria-hidden="true"></span>':""}`;bar.hidden=!I.on;if(I.on)bar.innerHTML=inkBarHTML(I,m);stage.classList.toggle("inking",I.on);};
  const save=()=>{I.H.push(JSON.stringify(I.S));if(I.H.length>60)I.H.shift();};
  const redraw=()=>{m.render();sync();if(m.inkKeep)m.inkKeep(I.S);};
  m.inkSync=sync;m.inkRedraw=redraw;INKS.push(()=>{if(I.on)redraw();else sync();});
  /* ✏️ ne cache rien : après chaque dessin, il va dans le premier coin libre (haut droite, bas droite, haut gauche, bas gauche) */
  m.inkPlace=()=>{if(I.on)return;stage.classList.remove("ink-out");const sr=svg.getBoundingClientRect(),pr=stage.getBoundingClientRect();if(!sr.width||!sr.height)return;const S=44,G=8;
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
    if(k==="t")I.tool=b.dataset.v;else if(k==="c"){I.c=Number(b.dataset.v);if(I.tool==="e")I.tool="p";}
    else if(k==="undo"&&I.H.length)I.S=JSON.parse(I.H.pop());else if(k==="clear"){save();I.S=[];}else if(k==="off"){I.on=false;INKP.auto=false;}
    else if(k==="both"){INKP.both=!INKP.both;INKS.forEach(f=>f());return;}
    /* Tableau : « Mettre au propre » est aussi dans la barre du stylo (sur téléphone, la figure collée en haut cache les outils) */
    else if(k==="clean"&&m.act){m.act("clean");return;}
    redraw();});
  let cur=null,el=null;
  const P=e=>toSvgPt(svg,e),A=p=>[R2(p.x),R2(p.y)];
  const snap=p=>{let best=null,bd=11;for(const q of figPts(svg)){const d=dist(p,q);if(d<bd){bd=d;best=q;}}return best||p;};
  const erase=p=>{const keep=I.S.filter(k=>{const pts=k.pts.map(([x,y])=>({x,y}));if(pts.length===1)return dist(p,pts[0])>12;for(let i=0;i<pts.length-1;i++)if(segDist(p,pts[i],pts[i+1])<12)return false;return true;});if(keep.length!==I.S.length){if(!cur.saved){save();cur.saved=true;}I.S=keep;m.render();}};
  /* le doigt passe à la figure : un stylet a été vu, et il n'est pas posé (sinon c'est la main qui s'appuie) */
  const pass=e=>inkPenMode()&&e.pointerType==="touch"&&!INKP.down;
  const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};
  svg.addEventListener("pointerdown",e=>{
    if(e.pointerType==="pen"){inkPenSeen();INKP.down++;if(!I.on&&INKP.auto){I.on=true;redraw();}}
    if(!I.on||pass(e))return;stop(e);if(cur)return;try{svg.setPointerCapture(e.pointerId);}catch(_){}
    const p=P(e);cur={t:I.tool,c:I.c,pid:e.pointerId,pts:[A(I.tool==="l"?snap(p):p)]};
    if(I.tool==="e"){erase(p);return;}
    const g=svg.querySelector("g.ink");if(g&&I.tool==="p"){g.insertAdjacentHTML("beforeend",`<path d="M${cur.pts[0][0]} ${cur.pts[0][1]}" style="stroke:${INKC[I.c]}"/>`);el=g.lastElementChild;}
    if(g&&I.tool==="l"){g.insertAdjacentHTML("beforeend",inkOne({t:"l",c:I.c,pts:[cur.pts[0],cur.pts[0]]}));el=g.lastElementChild;}},true);
  svg.addEventListener("pointermove",e=>{if(!I.on||pass(e))return;stop(e);if(!cur||e.pointerId!==cur.pid)return;const p=P(e);
    if(cur.t==="e"){erase(p);return;}
    if(cur.t==="p"){const L=cur.pts[cur.pts.length-1];if(Math.hypot(p.x-L[0],p.y-L[1])>1.2){cur.pts.push(A(p));if(el)el.setAttribute("d",inkPath(cur.pts));}}
    else if(cur.t==="l"&&el){const q=snap(p);el.setAttribute("x2",R2(q.x));el.setAttribute("y2",R2(q.y));}},true);
  const penUp=e=>{if(e.pointerType==="pen"){INKP.down=Math.max(0,INKP.down-1);INKP.upAt=Date.now();}};
  const up=e=>{penUp(e);if(!I.on||pass(e))return;stop(e);if(!cur||e.pointerId!==cur.pid)return;const p=P(e),c=cur;cur=null;el=null;
    if(c.t==="e"){sync();if(m.inkKeep)m.inkKeep(I.S);return;}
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
/* ==== FIN TROUSSE ==== */
