/* Faux traducteur : fait comme Google Traduction dans Chrome (texte remplacé par <font>…</font>, classe translated-ltr,
   lang de la page changé, et il retraduit tout ce qui change ensuite). Le « texte traduit » est le texte entre ‹ › :
   on voit tout de suite ce qui a été traduit, et ce qui a été protégé (translate="no"). */
window.__fauxTraducteur=function(lang){
  const skip=n=>{for(let e=n.parentElement;e;e=e.parentElement){if(e.closest&&e.closest('[translate="no"],.notranslate,script,style,textarea,title'))return true;if(e.tagName==="FONT"&&e.dataset.ft)return true;}return false;};
  const tr=root=>{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];let n;while(n=w.nextNode())if(n.nodeValue.trim()&&!skip(n))L.push(n);
    L.forEach(t=>{const f=document.createElement("font");f.dataset.ft="1";f.style.verticalAlign="inherit";const g=document.createElement("font");g.style.verticalAlign="inherit";g.textContent="‹"+t.nodeValue+"›";f.appendChild(g);t.parentNode.replaceChild(f,t);});};
  document.documentElement.classList.add("translated-ltr");document.documentElement.lang=lang||"es";
  tr(document.body);let busy=false;
  new MutationObserver(ms=>{if(busy)return;busy=true;try{ms.forEach(m=>{m.addedNodes.forEach(n=>{if(n.nodeType===3){if(n.parentNode&&n.nodeValue.trim()&&!skip(n))tr(n.parentNode);}else if(n.nodeType===1)tr(n);});if(m.type==="characterData"&&m.target.parentNode&&!skip(m.target))tr(m.target.parentNode);});}finally{busy=false;}})
    .observe(document.body,{childList:true,subtree:true,characterData:true});
};
