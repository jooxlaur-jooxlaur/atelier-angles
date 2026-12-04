// Icônes de l'app : une tablette de chocolat coupée en 4, 3 parts coloriées (3/4).
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const s of [180,192,512]){await p.setViewportSize({width:s,height:s});
await p.setContent(`<html><body style="margin:0"><svg width="${s}" height="${s}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="#2445B5"/>
<g transform="translate(20 33)"><rect x="0" y="0" width="60" height="34" rx="4" fill="#fff"/><rect x="0" y="0" width="45" height="34" rx="4" fill="#FF9B45"/><rect x="41" y="0" width="4" height="34" fill="#FF9B45"/>
<g stroke="#1B2440" stroke-width="2.6"><line x1="15" y1="0" x2="15" y2="34"/><line x1="30" y1="0" x2="30" y2="34"/><line x1="45" y1="0" x2="45" y2="34"/></g>
<rect x="0" y="0" width="60" height="34" rx="4" fill="none" stroke="#1B2440" stroke-width="3.2"/></g></svg></body></html>`);
await p.screenshot({path:`pwa/icon-${s}.png`,clip:{x:0,y:0,width:s,height:s}});}
await b.close();})();
