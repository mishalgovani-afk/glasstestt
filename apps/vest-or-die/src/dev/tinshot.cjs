// The tin, trading on a limit, and the count, with real presses. tinshot.cjs tin|caught|trade|gold|broke|count|lose ...   Pictures: $OUT/t-*.png
const { chromium } = require('playwright'); (async () => {
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), O = (process.env.OUT || '/tmp') + '/';
async function go(name, from, setup, fn) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', (e) => console.log(name, 'ERR', e.stack.slice(0, 500))); p.on('console', (m) => m.type() === 'error' && console.log(name, 'CON', m.text().slice(0, 300)));
  await p.goto(`http://localhost:8123/apps/vest-or-die/?play&q=low&mute&seed=9&from=${from}`); await p.waitForFunction('window.__vod?.kit', null, { timeout: 60000 }); await p.evaluate(setup);
  const said = [], hit = async (sel, text) => { const r = await p.evaluate(([q, t]) => { const e = [...document.querySelectorAll(q)].filter((x) => !t || x.innerText.includes(t)).at(-1); if (!e) return; const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, [sel, text]); if (r) await p.mouse.click(...r); return !!r; };
  const shot = (n) => p.screenshot({ path: `${O}t-${name}-${n}.png` });
  // Taps through talk until `sel` shows. `want` = answers to pick by their words, `see` = pictures to take on the way.
  const till = async (sel, want = [], see = {}) => { for (let i = 0; i < 400; i++) {
    const s = await p.evaluate((q) => ({ hit: !!document.querySelector(q), bag: !!document.querySelector('.b-give'), say: document.querySelector('.saylayer:not(.out)')?.innerText, tap: !!document.querySelector('.gesture:not(.out)'), pick: !!document.querySelector('.choose:not(.decided)') }), sel);
    if (s.say && s.say !== said.at(-1)) { said.push(s.say); for (const k in see) if (s.say.includes(k)) { await p.waitForTimeout(700); await shot(see[k]); } }
    if (s.hit) return true; if (s.bag) { await p.waitForTimeout(400); await hit('.bagdone'); await p.waitForTimeout(350); continue; } if (s.say) await p.mouse.click(20, 500); else if (s.tap || s.pick) { await p.waitForTimeout(350); const q = s.tap ? '.gesture:not(.out) .act1' : '.choose:not(.decided) .memo:not(.locked)'; let ok = false; for (const w of want) if (ok = await hit(q, w)) break; if (!ok) await hit(q); }
    await p.waitForTimeout(120); } console.log(name, 'never saw', sel); await shot('stuck'); };
  await fn({ p, hit, shot, till, said, name }); console.log(name, JSON.stringify(await p.evaluate(() => ({ cash: __vod.book.cash, heat: __vod.state.heat, soul: __vod.state.soul, tally: __vod.state.tally, loan: __vod.state.loan, bag: __vod.state.bag, flags: __vod.state.flags })))); await p.close();
}
const tin = (caught) => async ({ p, hit, shot, till, said }) => {
  await till('.nerve', ['Put your hand']); await p.waitForTimeout(900); await shot('ready'); const q = await p.locator('.grab').boundingBox(), at = () => p.evaluate(() => { const G = document.querySelector('.nerve')?.nerve; return G && { at: G.at, now: G.now, done: G.done, kept: G.kept }; });
  if (!caught) { await hit('.nb.sip'); await p.waitForTimeout(200); await shot('sip'); }
  for (let g = 0; g < 3; g++) {
    let s; while ((s = await at()) && !s.done && s.at !== 'away') await p.waitForTimeout(60); if (!s || s.done) break;
    await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.waitForTimeout(700); if (!g) await shot('hold');
    while ((s = await at()) && !s.done && (caught && g ? true : s.at === 'away')) await p.waitForTimeout(40);
    if (!(caught && g) && !g) await shot('warn'); await p.mouse.up(); if (!g) { while ((s = await at()) && !s.done && s.at !== 'look') await p.waitForTimeout(40); await p.waitForTimeout(350); await shot('look'); } if (caught && g) { await p.waitForTimeout(300); await shot('nabbed'); break; }
  }
  await p.waitForTimeout(700); await shot('end'); await till('.b-search'); await p.waitForTimeout(500); await shot('after'); console.log(said.slice(-5));
};
const trade = async ({ p, hit, shot, till, name }) => {
  await till('.phone', ['Send', 'Pull']); await p.waitForTimeout(900); await shot('tip1'); await hit('.tip'); await p.waitForTimeout(300); await shot('tip2'); await hit('.tip'); await p.waitForTimeout(200); await hit('.tip'); await p.waitForTimeout(300);
  await shot('open'); await hit('.stk:nth-child(2)'); await p.waitForTimeout(250); await hit('.act.put'); await p.waitForTimeout(400); await shot('one'); await hit('.stk:nth-child(4)'); await p.waitForTimeout(200); await shot('two'); await hit('.act.put'); await p.waitForTimeout(500); await hit('.act.buy'); await p.waitForTimeout(400); await shot('full');
  console.log('used', await p.evaluate(() => [__vod.book.used, __vod.book.limit, __vod.book.cash])); if (name === 'trade') { await p.waitForTimeout(14000); await shot('paid'); } await hit('.leave'); await p.waitForTimeout(700);
};
const count = (want, sell) => async ({ p, hit, shot, till, said }) => {
  const see = { 'THE COUNT': 'board', "TONIGHT'S BILL": 'bill', 'Kevin claps': 'claps', 'GOOD NIGHT': 'card', 'She holds up the watch': 'watch' };
  await till(sell ? '.b-scrap' : '.ending', want, see);
  if (sell) { await p.waitForTimeout(600); await shot('scrap'); for (let i = 0; i < 8; i++) { const c = await p.evaluate(() => { const B = __vod.kit; return B.bag.places.find((x) => B.offer(x, 'scrap') > 0); }); if (c === undefined) break; await hit(`[data-at="${c}"]`); await p.waitForTimeout(200); if (!i) await shot('scrap2'); await hit('.do.go'); await p.waitForTimeout(200); } await shot('scrap3'); await hit('.bagdone'); await p.waitForTimeout(400); await till('.ending', want, see); }
  await p.waitForTimeout(1200); await shot('ending'); console.log(said.join(' / ').replace(/\n/g, ' '));
};
const J = {
  tin: ['tin', () => { __vod.kit.bag.add('flask'); }, tin(false)], caught: ['tin', () => {}, tin(true)],
  trade: ['recall', () => {}, trade], gold: ['recall', () => { __vod.state.bag.worn = 'lanyard'; __vod.book.cash = 200; }, trade], broke: ['recall', () => { __vod.book.cash = 4; }, trade],
  count: ['count', () => { __vod.state.tally = { you: 92, kevin: 90 }; __vod.book.cash = 240; __vod.state.flags.watch = undefined; }, count(['Pay it', 'Leave', 'Keep', 'Turn'])],
  lose: ['count', () => { __vod.state.tally = { you: 61, kevin: 88 }; __vod.book.cash = 40; __vod.state.loan = 20; const B = __vod.kit.bag; B.add('can'); B.add('peach'); B.add('letter'); B.data.worn = 'glasses'; B.data.shoe = 'watch'; }, count(['Let him', 'Pay it', 'Keep', 'Turn'], true)],
};
await Promise.all((process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(J)).map((n) => go(n, J[n][0], J[n][1], J[n][2]).catch((e) => console.log(n, 'FAIL', e.message.slice(0, 300))))); await b.close(); })();
