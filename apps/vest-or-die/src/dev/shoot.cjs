// node shoot.cjs [-s] WxH out.png "query" [out2.png "query2" ...]  : one browser, pages in turn, fails fast. -s stubs audio+ui
const { chromium } = require('playwright');
const AUDIO = `export const audio={unlock:async()=>{},music(){},intensity(){},sfx(){},say(){const t=performance.now();return{duration:2,done:new Promise(r=>setTimeout(r,2000)),level:()=>performance.now()-t<2000?Math.abs(Math.sin(performance.now()/90)):0}},stopVoice(){},mute(){},muted:true};`;
const UI = `export const createUI=()=>({title:()=>({close(){}}),cine:()=>({caption(){},progress(){},close(){}}),loading(){},bindMarket(){},tick(){},say:async(o)=>{o.onVoice?.({level:()=>.5});await new Promise(r=>setTimeout(r,900))},choose:async(o)=>o.options[0].id,trade:()=>new Promise(r=>setTimeout(r,2500)),news(){},stats(){},ending:()=>new Promise(()=>{})});`;
(async () => {
  const a = process.argv.slice(2); const stub = a[0] === '-s' && a.shift(); const [width, height] = a.shift().split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  while (a.length) {
    const out = a.shift(), query = a.shift(), t0 = Date.now(); let dead = false;
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 1 }); const seen = new Set();
    const log = (s, fatal) => { if (fatal) dead = true; if (!seen.has(s)) { seen.add(s); console.log('  ' + s.slice(0, 420)); } };
    if (stub) { await p.route('**/js/core/audio.js', (r) => r.fulfill({ contentType: 'text/javascript', body: AUDIO })); await p.route('**/js/ui/index.js', (r) => r.fulfill({ contentType: 'text/javascript', body: UI })); }
    p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|parallel_shader|Failed to load/.test(m.text())) log(`[${m.type()}] ${m.text()}`); });
    p.on('pageerror', (e) => log('[pageerror] ' + (e.stack || e), true)); p.on('response', (r) => r.status() >= 400 && log(`[${r.status()}] ${r.url()}`, /\.js$/.test(r.url())));
    await p.goto(`http://localhost:8123/apps/vest-or-die/?${query}`); await p.addStyleTag({ content: 'body{margin:0;background:#000}#gl{position:fixed;inset:0;width:100%;height:100%}' });
    let ok = false; while (!ok && !dead && Date.now() - t0 < 25000) { ok = await p.evaluate(() => !!window.__vod?.ready).catch(() => false); if (!ok) await p.waitForTimeout(150); }
    const w = /wait=(\d+)/.exec(query); if (ok && w) await p.waitForTimeout(+w[1]);
    if (!dead) await p.screenshot({ path: out });
    console.log(out, ok ? 'ready' : 'NOT READY', JSON.stringify(await p.evaluate(() => ({ v: window.__vod?.view, ...window.__vod?.gfx, f: window.__vod?.frames }))), `${Date.now() - t0}ms`); await p.close();
  }
  await b.close();
})();
