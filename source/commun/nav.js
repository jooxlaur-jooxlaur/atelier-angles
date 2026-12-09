/* ==== NAV : accueil et barre du haut, code commun aux applis (source/commun/nav.js) ====
   Ne pas modifier dans une appli : modifier source/commun/nav.js puis « node source/commun/sync.js --ecrire ».
   La barre du haut (#tabs) : « ‹ Retour » qui dit où il mène, la maison (accueil), Réglages.
   Retour = la page d'avant (comme le bouton du navigateur) ; arrivé par un lien ou après un
   rechargement sans page d'avant : la page parente, jamais une page hors de l'appli.
   Revenir sur une page la remet où on l'avait laissée (même hauteur).
   L'accueil (#m-accueil) : « Reprendre », 3 portes, « Pour l'adulte » (fermé).
   L'appli appelle NAV.init({...}) avant son premier route(), puis NAV.track(page) au début de route(). */
const NAV={st:[],mem:null,cfg:null,cur:null,
  init(o){NAV.cfg=o;NAV.st=NAV.load();
    const bar=document.getElementById("tabs");bar.className="nv-bar";bar.setAttribute("aria-label","Navigation");
    bar.innerHTML=`<button type="button" class="nv-back" data-nv="back" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg><span class="nv-to"></span></button>`
      +`<a class="nv-brand" href="#${o.home}" data-nv="brand">${o.logo||""}<span>${o.name}</span></a><span class="nv-sp"></span>`
      +`<a class="nv-ico nv-home" href="#${o.home}" data-nv="home" aria-label="Accueil" title="Accueil" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v8.5h11V10"/><path d="M10.2 18.5v-4.6h3.6v4.6"/></svg></a>`
      +`<button type="button" class="btn nv-set" id="set-btn" aria-expanded="false" aria-controls="set-panel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="17" r="2"/></svg><span>Réglages</span></button>`;
    bar.querySelector('[data-nv="back"]').addEventListener("click",NAV.back);
    let sec=document.getElementById("m-"+o.home);
    if(!sec){sec=document.createElement("section");sec.className="mod nv-home-page";sec.id="m-"+o.home;sec.hidden=true;const m=document.querySelector("main");m.insertBefore(sec,m.firstChild);}
    sec.classList.add("nv-home-page");
    sec.innerHTML=`<p class="nv-resume-row" hidden><a class="btn primary nv-resume" href="#" data-nv="resume"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg><span>Reprendre</span><small></small></a></p>`
      +`<h2 class="nv-ask">${o.ask}</h2>`
      +`<ul class="nv-doors">${o.doors.map(d=>`<li><a class="nv-door" href="#${d.to}" data-nv="door"${d.act?` data-act="${d.act}"`:""}>${d.pic}<b>${d.t}</b><svg class="nv-arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></a></li>`).join("")}</ul>`
      +`<details class="nv-adult"><summary>Pour l'adulte</summary><ul>${o.adult.map(a=>`<li><a href="#${a.to}">${a.t}</a></li>`).join("")}</ul><div class="nv-adult-more"></div></details>`;
    if(o.onDoor)sec.addEventListener("click",e=>{const d=e.target.closest("[data-act]");if(d)o.onDoor(d.dataset.act);});
    return sec;},
  load(){try{const v=JSON.parse(sessionStorage.getItem(NAV.cfg.app+"-nav"));if(Array.isArray(v))return v.filter(x=>x&&typeof x.h==="string");}catch(e){}return NAV.mem||[];},
  save(){NAV.mem=NAV.st;try{sessionStorage.setItem(NAV.cfg.app+"-nav",JSON.stringify(NAV.st));}catch(e){}},
  /* route() l'appelle quand la page change : rend la hauteur à remettre (retour) ou null */
  track(h){const st=NAV.st;let back=false;NAV.cur=h;
    if(!(st.length&&st[st.length-1].h===h)){
      if(st.length)st[st.length-1].y=Math.round(window.scrollY);
      if(st.length>=2&&st[st.length-2].h===h){st.pop();back=true;}else st.push({h,y:0});
      if(st.length>40)st.splice(0,st.length-40);NAV.save();}
    if(h!==NAV.cfg.home&&NAV.cfg.keep&&NAV.cfg.keep(h))try{localStorage.setItem(NAV.cfg.app+"-last",h);}catch(e){}
    NAV.paint(h);
    return back?(st[st.length-1].y||0):null;},
  prev(){return NAV.st.length>=2?NAV.st[NAV.st.length-2].h:null;},
  target(h){return h===NAV.cfg.home?null:(NAV.prev()||NAV.cfg.parent(h));},
  paint(h){const bar=document.getElementById("tabs"),q=k=>bar.querySelector(`[data-nv="${k}"]`),t=NAV.target(h),b=q("back");
    b.hidden=!t;q("brand").hidden=!!t;q("home").hidden=h===NAV.cfg.home||t===NAV.cfg.home;
    if(t){b.querySelector(".nv-to").textContent=NAV.cfg.title(t);b.setAttribute("aria-label","Retour : "+NAV.cfg.title(t));}
    if(h===NAV.cfg.home){let last=null;try{last=localStorage.getItem(NAV.cfg.app+"-last");}catch(e){}
      const ok=last&&NAV.cfg.keep&&NAV.cfg.keep(last),row=document.querySelector(".nv-resume-row");
      if(row){row.hidden=!ok;if(ok){const a=row.querySelector("a");a.href="#"+last;a.querySelector("small").textContent=NAV.cfg.title(last);}}}},
  back(){const h=NAV.cur;if(NAV.prev()){history.back();return;}
    const p=NAV.cfg.parent(h);if(!p)return;NAV.st.pop();NAV.save();
    location.replace(location.href.split("#")[0]+"#"+p);}
};
/* ==== FIN NAV ==== */
