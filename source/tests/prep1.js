const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const body = fs.readFileSync('atelier-angles.html','utf8');
  const head = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}</style>';
  fs.writeFileSync('test.html', head+'</head><body>'+body+'</body></html>');
  const b = await chromium.launch();
  const p = await (await b.newContext({viewport:{width:1200,height:900}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g/.test(m.text()))errs.push(m.text());});
  await p.goto('file://'+process.cwd()+'/test.html#prep');await p.waitForTimeout(300);
  const r = await p.evaluate(()=>{
    const {GENS,COMPS}=window.__angles;const issues=[];const stats={};
    const bad=s=>/undefined|NaN|null|\[object/.test(s);
    const chk=(id,it,ctx)=>{
      const all=[it.q,it.sol,it.fig||'',it.intro||'',...(it.hints||[]),...(it.choices||[]),...(it.items||[]),...(it.wrong||[]),it.check||'',...(it.traps||[]).map(t=>t[1])].join(' | ');
      if(bad(all))issues.push(id+ctx+' bad text: '+all.slice(0,300));
      if(it.type!=='multi'&&(!it.hints||it.hints.length<2||it.hints.length>3))issues.push(id+' hints '+(it.hints||[]).length);
      if(it.calc&&it.hints.length!==3)issues.push(id+' calc without aid');
      if(it.type==='num'){if(!Number.isFinite(it.ans)||it.ans<=0||it.ans>=180||Math.round(it.ans)!==it.ans)issues.push(id+ctx+' ans '+it.ans+' '+it.q);
        (it.traps||[]).forEach(([v])=>{if(Math.abs(v-it.ans)<=(it.tol||0))issues.push(id+' trap=ans '+v);});
        if(it.calc){const a=it.hints[2];if(!/\?$/.test(a))issues.push(id+' aid no ? '+a);}
        stats[id][it.ans]=1;}
      else if(it.type==='choice'){if(!(it.ans>=0&&it.ans<it.choices.length))issues.push(id+' choice ans');if(new Set(it.choices).size!==it.choices.length)issues.push(id+' dup choices '+it.choices.join('/'));
        if(it.wrong&&it.wrong.length!==it.choices.length)issues.push(id+' wrong len');
        (it.wrong||[]).forEach((w,i)=>{if(i!==it.ans&&!w)issues.push(id+ctx+' empty wrong msg '+i+' '+it.q.slice(0,80));});
        stats[id]['a'+it.ans]=(stats[id]['a'+it.ans]||0)+1;}
      else if(it.type==='order'){const n=it.items.length;if(n<2||n>3||it.shuf.slice().sort().join()!==[...Array(n).keys()].join())issues.push(id+' order');stats[id].order=(stats[id].order||0)+1;}
      else if(it.type==='tap'){const d=document.createElement('div');d.innerHTML=it.draw([],false);const z=[...d.querySelectorAll('[data-tap]')].map(x=>+x.dataset.tap);
        if(it.ans.length!==2||!it.ans.every(i=>z.includes(i)))issues.push(id+' tap ans');z.forEach(i=>{if(!it.ans.includes(i)&&!it.why[i])issues.push(id+' tap why '+i);});
        d.querySelectorAll('text').forEach(t=>{const x=+t.getAttribute('x'),y=+t.getAttribute('y');if(!(x>=4&&x<=396&&y>=4&&y<=256))issues.push(id+' tap label out '+t.textContent);});stats[id].tap=(stats[id].tap||0)+1;}
      else if(it.type==='paper'){if(!it.check)issues.push(id+' no check');}
      else if(it.type==='multi'){if(!it.parts||it.parts.length<2)issues.push(id+' parts');it.parts.forEach((pt,k)=>chk(id,pt,' part'+k));stats[id].multi=(stats[id].multi||0)+1;}
      if(it.fig){const d=document.createElement('div');d.innerHTML=it.fig;const sv=d.querySelector('svg');const vb=sv.getAttribute('viewBox').split(' ').map(Number);
        sv.querySelectorAll('text').forEach(t=>{const x=+t.getAttribute('x'),y=+t.getAttribute('y');if(!(x>=4&&x<=vb[2]-4&&y>=4&&y<=vb[3]-4))issues.push(id+' label out '+t.textContent+' '+x+','+y);});}
    };
    for(const c of COMPS){stats[c.id]={};
      for(let n=0;n<400;n++){let it;try{it=GENS[c.id](n%2===1);}catch(e){issues.push(c.id+' THROW '+e.message+' '+e.stack.slice(0,200));break;}chk(c.id,it,'');}}
    return {issues:[...new Set(issues)].slice(0,40),n:issues.length,stats:Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,Object.keys(v).length+' distinct; '+Object.entries(v).filter(([a])=>/^a|order|multi|tap/.test(a)).map(([a,n])=>a+':'+n).join(' ')]))};
  });
  console.log(JSON.stringify(r,null,1));
  console.log('ERRS',errs);
  await b.close();
})();
