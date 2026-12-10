/* Fond sans quadrillage (demande du 10 décembre : « un fond vierge » pour le tableau blanc) : ⋯ → « Fond sans quadrillage », gardé au rechargement, réversible.
   Depuis source/proto, racine du dépôt servie en http : URL=http://localhost:PORT/proto/tableau.html node tests/e10-fond.js */
const { chromium, devices } = require("playwright"); const path=require("path");
(async()=>{const b=await chromium.launch();let f=0;const ok=(c,m)=>{console.log((c?"OK   ":"ÉCHEC ")+m);if(!c)f++};
for(const [tag,dev] of [["414",devices["iPhone XR"]],["320",{...devices["iPhone SE"],viewport:{width:320,height:568}}]]){
const ctx=await b.newContext(dev);const p=await ctx.newPage();await p.goto(process.env.URL||"http://localhost:8765/proto/tableau.html");await p.waitForTimeout(600);
const gv=()=>p.evaluate(()=>[...document.querySelectorAll("#board path")].filter(e=>e.getAttribute("stroke")==="#c9d8ef").some(e=>getComputedStyle(e).display!=="none"&&getComputedStyle(e).visibility!=="hidden"&&e.getAttribute("visibility")!=="hidden"&&e.getBBox().width>0));
ok(await gv(),`${tag} : quadrillage par défaut`);
await p.locator("#menu").tap();await p.waitForTimeout(150);await p.locator("#m-fond").tap();await p.waitForTimeout(250);
ok(!(await gv())&&/sans quadrillage/.test(await p.locator("#hint").textContent()),`${tag} : ⋯ → « Fond sans quadrillage » : plus de quadrillage`);
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/fond-${tag}.png`});
await p.reload();await p.waitForTimeout(700);ok(!(await gv()),`${tag} : après rechargement : toujours sans quadrillage`);
await p.locator("#menu").tap();await p.waitForTimeout(150);ok(/Fond quadrillé/.test(await p.locator("#m-fond").textContent()),`${tag} : le menu propose « Fond quadrillé »`);
await p.locator("#m-fond").tap();await p.waitForTimeout(250);ok(await gv(),`${tag} : « Fond quadrillé » : il revient`);await ctx.close();}
await b.close();console.log(f?`${f} échec(s)`:"Tout est OK");process.exitCode=f?1:0;})();
