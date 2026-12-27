// plays a round with real touch-like swipes. sortshot.cjs beat outprefix [skill 0..1] [setup js] [delay ms]
const { chromium } = require('playwright'); (async () => { const [, , from, out, skill = 0.95, setup = '', think = 500] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 390, height: 844 } });
p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 500))); p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text().slice(0, 300)));
await p.goto(`http://localhost:8123/apps/vest-or-die/?play&q=low&mute&seed=9&from=${from}`); await p.waitForFunction('window.__vod?.stage', null, { timeout: 60000 });
if (setup) await p.evaluate(setup);
const t0 = Date.now(); let shots = 0, n = 0; const snap = async (t) => { await p.screenshot({ path: `${out}-${t}.png` }); };
for (;;) {
  const s = await p.evaluate(() => { const b = document.querySelector('.sort')?.belt; if (!b) return document.querySelector('.saylayer:not(.out)') ? { talk: 1 } : {}; const x = b.front; return { x, done: b.done, left: b.left, n: b.n, points: b.points, pile: b.pile.length, tip: b.canTip }; });
  if (s.talk) { if (n) break; await p.mouse.click(200, 700); await p.waitForTimeout(200); continue; }
  if (s.done) { await p.waitForTimeout(500); await snap('end'); if (n) { await p.waitForTimeout(2500); break; } }
  if (!s.x) { await p.waitForTimeout(50); continue; }
  const want = ['first', 'second'][n] || (n === 8 ? 'mid' : s.x.cross && !shots++ ? 'cross' : s.x.string ? 'string' : s.x.moving ? 'moving' : null); if (want) { await p.waitForTimeout(250); await snap(want); }
  if (s.tip && n > 20 && process.env.TIP) { await p.click('.sb.tip'); await p.waitForTimeout(150); await snap('tip'); }
  let d = s.x.string ? 'bag' : s.x.goes; if (Math.random() > skill && !s.x.string && n > 2) d = d === 'up' ? 'down' : 'up';
  const [dx, dy] = { up: [-1, 0], down: [1, 0], nights: [0, -1], bag: [0, 1] }[d]; await p.mouse.move(195, 490); await p.mouse.down(); for (let i = 1; i <= 4; i++) await p.mouse.move(195 + dx * i * 22, 490 + dy * i * 22 + i); await p.mouse.up(); n++;
  if (n === 9 && process.env.FLY) await snap('fly'); await p.waitForTimeout(+think);
}
console.log(from, 'swipes', n, ((Date.now() - t0) / 1000).toFixed(0) + 's', JSON.stringify(await p.evaluate(() => ({ tally: __vod.state.tally, bag: __vod.state.bag, cash: __vod.book.cash, heat: __vod.state.heat, fps: __vod.gfx }))));
await p.waitForTimeout(300); await snap('after'); await b.close(); })();
