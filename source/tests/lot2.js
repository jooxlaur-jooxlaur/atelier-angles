/* Lot 2 de l'audit : une règle pas encore vue (ordre du sommaire) s'explique avant de servir ; les raisons proposées sont déjà vues */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:800}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/test.html#lire');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const A=window.__angles,bad=[],st={intro:0,steps:0};
  const {RULE_INTRO,ruleSeen,rOptsIn,NOTION_ORDER,sentLines}=A;
  /* les textes « Règle nouvelle » : règle « cerveau fatigué » */
  for(const [k,t] of Object.entries(RULE_INTRO)){const L=sentLines(t),w=t.replace(/\*\*/g,'').split(/\s+/).filter(x=>/[\wÀ-ÿ0-9]/.test(x));
    if(L.length>4)bad.push(k+' : plus de 4 phrases');if(w.length>32)bad.push(k+' : '+w.length+' mots');L.forEach(l=>{if(l.split(/\s+/).length>21)bad.push(k+' : phrase longue '+l);});}
  /* l'exercice sur la figure : la règle nouvelle est expliquée juste avant son 1er calcul, les choix de raison sont connus */
  for(const id of NOTION_ORDER){const m=A.ALL[id];if(!m.geom)continue;const figs=id==='lire'?['deux','trois','plat','paral','etoile']:[null];
    for(const f of figs){if(f)m.setState({fig:f});const g=m.geom();if(g.msg)continue;const M=A.fxModel(g);
      for(let t=0;t<60;t++){const x=A.fxRandom(M);if(!x)continue;const S=A.fxLesson(m,M,x.giv,x.find);if(!S)continue;const intro=new Set();
        S.forEach((s,i)=>{st.steps++;if(s.rule){intro.add(s.rule);st.intro++;if(ruleSeen(id,s.rule))bad.push(id+' : règle déjà vue expliquée '+s.rule);const nx=S[i+1]&&S[i+1].q;if(!nx||(nx.k==='tap'?!(S.find(z=>z.q&&z.q.k==='n'&&z.q.r===s.rule)):nx.r!==s.rule))bad.push(id+' : la règle '+s.rule+' n\'est pas suivie de son calcul');}
          const q=s.q;if(q&&q.k==='n'&&q.r){if(!ruleSeen(id,q.r)&&!intro.has(q.r))bad.push(id+' '+(f||'')+' : règle '+q.r+' sans explication');
            (q.ro||[]).forEach(o=>{if(!ruleSeen(id,o)&&!intro.has(o)&&o!==q.r)bad.push(id+' : raison proposée pas encore vue '+o);});
            if(!q.ro||q.ro.length<2||!q.ro.includes(q.r))bad.push(id+' : choix de raison '+JSON.stringify(q.ro));}});}}}
  /* les pas à pas prêts : pas de raison d'un atelier plus loin dans les choix */
  for(const [mod,ls] of Object.entries(A.BUILTIN))ls.forEach(l=>l.steps.forEach((s,i)=>{if(s.q&&s.q.r){const o=rOptsIn(mod,s.q.r,i);o.forEach(k=>{if(!ruleSeen(mod,k)&&k!==s.q.r)bad.push(l.id+' étape '+(i+1)+' : raison pas encore vue '+k);});}}));
  /* Lire : plus d'étape sur les couples d'angles (Partie 2) ; Somme : pas de « bissectrice » avant son atelier */
  const lire=A.BUILTIN.lire[0].steps;if(lire.some(s=>s.state.mode==='pair'))bad.push('b-lire1 : étape « Quelle relation ? » encore là');
  if(A.BUILTIN.somme[0].steps.some(s=>/bissectrice/i.test(s.text)))bad.push('b-som1 : parle de bissectrice');
  return{bad:[...new Set(bad)],st};});
console.log(JSON.stringify(r.st));
console.log(r.bad.length||errs.length?'ERREURS\n'+[...r.bad,...errs].join('\n'):'lot 2 : tout est bon');
await b.close();process.exit(r.bad.length||errs.length?1:0);})();
