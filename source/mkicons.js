const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const s of [180,192,512]){await p.setViewportSize({width:s,height:s});
await p.setContent(`<html><body style="margin:0"><svg width="${s}" height="${s}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="#2445B5"/><g transform="translate(23 22) scale(1.15)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6 40H43" stroke="#fff" stroke-width="4.5"/><path d="M6 40L35 11" stroke="#fff" stroke-width="4.5"/><path d="M21 40A15 15 0 0 0 16.6 29.4" stroke="#FF9B45" stroke-width="4.5"/></g></svg></body></html>`);
await p.screenshot({path:`pwa/icon-${s}.png`,clip:{x:0,y:0,width:s,height:s}});}
await b.close();})();
