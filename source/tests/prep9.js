// Cohérence figure <-> texte : mesures écrites = angles dessinés, "?" = réponse, lettres citées présentes
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1000,height:800}})).newPage();
await p.goto('file://'+process.cwd()+'/test.html#prep');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{
  const {GENS,COMPS}=window.__angles,host=document.createElement('div');host.style.cssText='position:absolute;left:0;top:0;width:800px';document.body.appendChild(host);
  const n360=a=>((a%360)+360)%360,cd=a=>Math.min(n360(a),360-n360(a)),dirOf=(o,q)=>n360(Math.atan2(o.y-q.y,q.x-o.x)*180/Math.PI);
  const issues=[];let checked={lab:0,q:0,let:0,nom:0,mes:0,tri:0};
  const strip=h=>{const d=document.createElement('div');d.innerHTML=h;return d;};
  function analyse(id,it,fig,qtext,ans){
    host.innerHTML=fig;const sv=host.querySelector('svg'),inv=sv.getCTM().inverse();
    const tp=(el,x,y)=>{const m=inv.multiply(el.getCTM());return{x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f};};
    const W=[...sv.querySelectorAll('path.w')].map(el=>{const n=el.getAttribute('d').match(/-?[\d.]+/g).map(Number);const o=tp(el,n[0],n[1]),s=tp(el,n[2],n[3]),e=tp(el,n[9],n[10]);const a1=dirOf(o,s),span=n360(dirOf(o,e)-a1);return{o,a1,span,r:Math.hypot(s.x-o.x,s.y-o.y)};});
    const T=[...sv.querySelectorAll('text')].map(t=>({t:t.textContent,x:+t.getAttribute('x'),y:+t.getAttribute('y'),c:t.getAttribute('class')||''}));
    // labels de mesure
    T.filter(t=>/lbl/.test(t.c)&&/^(\d+°|\?)$/.test(t.t)).forEach(L=>{
      let best=null;W.forEach(w=>{const d=Math.hypot(L.x-w.o.x,L.y-w.o.y),bis=w.a1+w.span/2,cx=w.o.x+d*Math.cos(bis*Math.PI/180),cy=w.o.y-d*Math.sin(bis*Math.PI/180),dd=Math.hypot(cx-L.x,cy-L.y);if(!best||dd<best.dd)best={dd,w};});
      if(!best){issues.push(id+' label sans angle '+L.t);return;}
      const want=L.t==='?'?ans:parseInt(L.t);if(want==null)return;
      checked.lab++;if(Math.abs(best.w.span-want)>0.6)issues.push(`${id}: étiquette ${L.t} mais angle dessiné ${best.w.span.toFixed(1)}° (réponse ${ans}) — ${qtext.slice(0,90)}`);
    });
    // lettres citées dans la question
    const names=new Set(T.filter(t=>/pt/.test(t.c)).map(t=>t.t));
    const hats=[...strip(qtext).querySelectorAll('.hat')].map(h=>h.textContent);
    hats.forEach(hh=>{checked.let++;[...hh].forEach(ch=>{if(!names.has(ch))issues.push(`${id}: lettre ${ch} (${hh}) absente de la figure`);});});
    return {W,T,sv};
  }
  for(const c of COMPS){for(let n=0;n<250;n++){const it=GENS[c.id](n%2===1);
    if(it.type==='multi'){if(it.fig)it.parts.forEach(pt=>analyse(c.id,pt,it.fig,it.intro+' '+pt.q,pt.type==='num'?pt.ans:null));continue;}
    if(!it.fig)continue;
    const {W,T,sv}=analyse(c.id,it,it.fig,it.q,it.type==='num'?it.ans:null);
    if(c.id==='nommer'){checked.nom++;const good=strip(it.choices[it.ans]).textContent,[P1,V,P2]=good;const D=[...sv.querySelectorAll('circle.dot')].map(c=>({x:+c.getAttribute('cx'),y:+c.getAttribute('cy')}));const pos=l=>{const t=T.find(t=>t.t===l);let best=null,bd=22;D.forEach(d=>{const dd=Math.hypot(d.x-t.x,d.y-t.y);if(dd<bd){bd=dd;best=d;}});return best||t;};const w=W[0];
      const d1=dirOf(w.o,pos(P1)),d2=dirOf(w.o,pos(P2)),ok=(cd(d1-w.a1)<3&&cd(d2-w.a1-w.span)<3)||(cd(d2-w.a1)<3&&cd(d1-w.a1-w.span)<3);
      if(!ok)issues.push('nommer: angle orange ne correspond pas à '+good);}
    if(c.id==='mesurer'){checked.mes++;const rays=[...sv.querySelectorAll('line.ray')].map(l=>({x1:+l.getAttribute('x1'),y1:+l.getAttribute('y1'),x2:+l.getAttribute('x2'),y2:+l.getAttribute('y2')}));
      const [r1,r2]=rays.slice(-2),a=dirOf({x:r1.x1,y:r1.y1},{x:r1.x2,y:r1.y2}),bb=dirOf({x:r2.x1,y:r2.y1},{x:r2.x2,y:r2.y2});let s=Math.abs(a-bb);if(s>180)s=360-s;const want=it.type==='num'?it.ans:parseInt(strip(it.choices[it.ans]).textContent);if(Math.abs(s-want)>0.6)issues.push('mesurer: rayons '+s.toFixed(1)+' vs '+want);}
    if(c.id==='triangle'){const poly=sv.querySelector('polygon.tri').getAttribute('points').split(' ').map(s=>s.split(',').map(Number));
      const ang=i=>{const P=poly[i],Q=poly[(i+1)%3],R=poly[(i+2)%3];const v1=[Q[0]-P[0],Q[1]-P[1]],v2=[R[0]-P[0],R[1]-P[1]];return Math.acos((v1[0]*v2[0]+v1[1]*v2[1])/Math.hypot(...v1)/Math.hypot(...v2))*180/Math.PI;};
      checked.tri++;const s=ang(0)+ang(1)+ang(2);if(Math.abs(s-180)>.5)issues.push('triangle somme '+s);}
  }}
  return {checked,issues:[...new Set(issues)].slice(0,30),n:issues.length};
});
console.log(JSON.stringify(r,null,1));await b.close();})();
