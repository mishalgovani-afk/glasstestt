// Plays the whole chapter at 390x844 with real touches: swipes, holds, drags and taps, the way a thumb would.
//   OUT=<dir> node src/dev/bot.cjs win|lose|broke [from beat]     OUT also gets pictures (NAME-*.png) and a film of the run (NAME.webm)
// win: quick hands, kind, and the desk. lose: slow hands, caught in the tin, takes it all from Kevin. broke: spends the lot, carries nothing, owes.
// SPEED=<think ms> changes how long the thumb waits between swipes. EASY=1 plays with "Take your time" on. NOFILM=1 skips the film.
const { chromium } = require('playwright'), { resolve } = require('path'), fs = require('fs');
const TAB = 'http://localhost:8123/apps/vest-or-die/', OUT = process.env.OUT || '/tmp';
const RUNS = {
  win: { think: 520, miss: 0.02, trade: 'put', stake: 3, tin: [2, false], coffee: 0,
    say: ['Give it to him', 'Yes', 'Send it up', 'My brother', "Say you'll split", 'Ask him for the desk', 'Say nothing', 'Pick it up', 'Put your hand', 'Pay it', 'Keep', 'Hear a bit', 'Turn it over', 'Nod', 'Let him'],
    steal: ['peach', 'letter'], can: true, tip: false,
    bag: { hatch: [['buy', 'thumb'], ['buy', 'can']], coat: [['sell', 'peach'], ['buy', 'rucksack'], ['buy', 'glue']], search: [['move', 'cuff', 'shoe'], ['kevin', 'letter']] }, watch: 0 },
  lose: { think: 1500, miss: 0.12, trade: 'put', stake: 1, tin: [2, true], coffee: 0.45,
    say: ['Keep it', 'No', 'Send it, and keep', 'Nobody', 'Take it', 'The sandwich', 'Call him back', 'Put your hand', 'Let him be short', 'Shake', 'Turn it over', 'Leave it'],
    steal: ['packet'], can: false, tip: true, bag: { hatch: [['buy', 'glasses']], coat: [['buy', 'flask']], search: [['move', 'watch', 'shoe'], ['flask']] }, watch: 2 },
  broke: { think: 2600, miss: 0.1, trade: 'call', stake: 3, tin: null, coffee: 0.9,
    say: ['Keep it', 'No', 'Drop it behind', 'Nobody', 'Take it', 'Say nothing', 'Leave it', 'Let him', 'Shake', 'Turn it over'],
    steal: [], can: false, tip: false, bag: { hatch: [['drop', 'sandwich'], ['buy', 'lanyard'], ['drop', 'lanyard']], coat: [['buy', 'flask'], ['drop', 'flask'], ['buy', 'glue'], ['drop', 'glue'], ['buy', 'rucksack']] }, watch: 'left' },
};
(async () => {
  const [, , name = 'win', from = ''] = process.argv, R = RUNS[name], t0 = Date.now(), think = +process.env.SPEED || R.think;
  const log = (...a) => console.log(name, `${((Date.now() - t0) / 1000).toFixed(1)}s`, ...a);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), size = { width: 390, height: 844 };
  const c = await b.newContext({ viewport: size, hasTouch: true, isMobile: true, ...(process.env.NOFILM ? {} : { recordVideo: { dir: OUT, size } }) }), p = await c.newPage(), film0 = Date.now(), cdp = await c.newCDPSession(p);
  let errors = 0; const bad = (...a) => { errors++; log(...a); };
  p.on('pageerror', (e) => bad('ERR', (e.stack || `${e}`).slice(0, 400))); p.on('console', (m) => m.type() === 'error' && bad('CON', m.text().slice(0, 250)));
  p.on('response', (r) => r.status() >= 400 && bad(r.status(), r.url())); p.on('requestfailed', (r) => r.failure()?.errorText !== 'net::ERR_ABORTED' && bad('FAILED', r.url(), r.failure()?.errorText));
  const wait = (ms) => p.waitForTimeout(ms), shots = {}, shot = async (tag, once = true) => { if (once && shots[tag]) return; shots[tag] = 1; await p.screenshot({ path: resolve(OUT, `${name}-${String(Object.keys(shots).length).padStart(2, '0')}-${tag}.png`), timeout: 60000 }).catch((e) => bad('PICTURE', e.message.slice(0, 80))); };
  // ---- the thumb
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1, radiusX: 9, radiusY: 9 }] });
  const tap = async (x, y) => { await touch('touchStart', x, y); await wait(30); await touch('touchEnd'); };
  const swipe = async (x0, y0, x1, y1, steps = 4) => { await touch('touchStart', x0, y0); for (let i = 1; i <= steps; i++) await touch('touchMove', x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps); await touch('touchEnd'); };
  const at = (sel, text) => p.evaluate(([q, t]) => { const e = [...document.querySelectorAll(q)].filter((x) => !t || x.innerText.includes(t)).at(-1); if (!e) return null; const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y); return { x, y, w: r.width, h: r.height, clear: !!top && (e.contains(top) || top.contains(e)) }; }, [sel, text]);
  const hit = async (sel, text) => { const r = await at(sel, text); if (!r) return false; if (!r.clear) bad('COVERED', sel, text || ''); if (Math.min(r.w, r.h) < 32 && !sel.startsWith('.say')) log('SMALL TARGET', sel, text || '', `${r.w | 0}x${r.h | 0}`); await tap(r.x, r.y); return true; };
  // ---- the bag: 'buy' | 'sell' | 'drop' | 'move' (a drag) | 'kevin' (a drag to his) | 'flask'
  const find = (id) => p.evaluate((x) => __vod.kit.bag.find(x), id);
  async function bag(mode) {
    await wait(700); await shot(`bag-${mode}`);
    for (const [what, id, to] of R.bag[mode] || []) {
      if (what === 'flask') continue;
      if (what === 'buy') { const i = await p.evaluate((x) => [...document.querySelectorAll('.goods .good')].findIndex((e) => __vod.kit.items[x].name === e.getAttribute('aria-label').replace(/, \$.*/, '')), id); if (i < 0) { bad('NOT FOR SALE', id); continue; } await hit(`.goods .good:nth-child(${i + 1})`); await wait(350); await shot(`${mode}-tag-${id}`); if (!(await hit('.do.go'))) log('cannot buy', id, await p.evaluate(() => document.querySelector('.tagp').innerText)); }
      else { const where = await find(id); if (where === null) { log('has no', id); continue; }
        if (what === 'move' || what === 'kevin') { const a = await at(`[data-at="${where}"]`), z = await at(`[data-at="${to || 'kevin'}"]`); await swipe(a.x, a.y, z.x, z.y, 8); if ((await find(id)) === where) bad('DRAG DID NOT TAKE', id, to); }
        else { if (!(await p.locator(`.cell.sel[data-at="${where}"]`).count())) await hit(`[data-at="${where}"]`); await wait(300); await hit('.do', what === 'drop' ? 'Drop' : '$'); if (what === 'drop') { await wait(300); await hit('.do', 'Gone for good'); } if ((await find(id)) === where) bad('DID NOT', what, id); } }
      await wait(350); await shot(`${mode}-${what}-${id}`);
    }
    log('bag', mode, JSON.stringify(await p.evaluate(() => __vod.state.bag))); await hit('.bagdone'); await wait(400);
    if (mode === 'search') { await shot('search-looking'); if (R.bag.search?.some((x) => x[0] === 'flask')) { await wait(700); await hit('.do.slide'); await wait(300); await shot('search-flask'); } for (let i = 0; i < 80 && await p.locator('.bagw:not(.out)').count(); i++) await wait(150); }
  }
  async function scrap() {
    await wait(700); await shot('scrap');
    for (;;) { const i = await p.evaluate(() => { const k = __vod.kit; return k.bag.places.find((x) => k.offer(x, 'scrap') > 0) ?? null; }); if (i === null) break; await hit(`[data-at="${i}"]`); await wait(300); await hit('.do.go'); await wait(400); await shot('scrap-sold'); }
    await hit('.bagdone'); await wait(400);
  }
  async function sort() {
    const look = () => p.evaluate(() => { const e = document.querySelector('.sort'), B = e?.belt; return B && !document.querySelector('.sort.stopped') ? { x: B.front, done: B.done, left: B.left, points: B.points, round: B.round, pile: B.pile.length, tip: B.canTip, teach: B.teach, can: !!document.querySelector('.sb.can') } : null; });
    let n = 0, s, held = false, f0 = await p.evaluate(() => [__vod.frames, performance.now()]);
    while ((s = await look()) && !s.done) {
      const r = `sort${s.round}`; if (!s.x) { await wait(40); continue; }
      if (s.teach || n === 0) { await wait(450); await shot(`${r}-lesson${n}`); } else if (n === 9) await shot(`${r}-mid`); if (s.x.red) await shot(`${r}-red`); if (s.x.cross) await shot(`${r}-cross`); if (s.x.moving) await shot(`${r}-moving`); if (s.x.string) await shot(`${r}-string`);
      if (n === 8 && !held) { held = true; await touch('touchStart', 195, 470); await wait(480); await shot(`${r}-held`); await touch('touchEnd'); }
      if (R.can && s.can && s.left < 40) { await shot('can-before'); await hit('.sb.can'); await wait(350); await shot('can-open'); log('CAN', JSON.stringify(await p.evaluate(() => ({ slow: document.querySelector('.sort').belt.slow, calm: document.querySelector('.sort').classList.contains('calm'), left: __vod.kit.bag.has('can') })))); }
      if (R.tip && s.tip && s.pile > 4) { await shot(`${r}-tip`); await hit('.sb.tip'); await wait(200); continue; }
      let d = s.x.story === 'recall' ? 'nights' : s.x.string && R.steal.includes(s.x.story) ? 'bag' : s.x.goes; if (!s.teach && d !== 'bag' && Math.random() < R.miss) d = d === 'up' ? 'down' : 'up';
      const [dx, dy] = { up: [-1, 0.12], down: [1, 0.1], nights: [0.1, -1], bag: [0.05, 1] }[d]; await swipe(195, 500, 195 + dx * 92, 500 + dy * 92, 3); n++;
      if (n === 12) await shot(`${r}-fly`); await wait(think * (0.7 + Math.random() * 0.6));
    }
    const f1 = await p.evaluate(() => [__vod.frames, performance.now()]); await wait(700); await shot(`sort-slip-${n}`, false); log('sorted', n, 'swipes', ((f1[0] - f0[0]) / (f1[1] - f0[1]) * 1000).toFixed(1), 'fps here', s && JSON.stringify(s.points));
    while (await p.locator('.sort').count()) await wait(150);
  }
  async function nerve() {
    const G = () => p.evaluate(() => { const g = document.querySelector('.nerve')?.nerve; return g && { at: g.at, now: g.now, done: g.done, kept: g.kept }; }), q = await at('.grab'); await wait(700); await shot('tin');
    const [goes, caught] = R.tin; let s;
    for (let g = 0; g < goes; g++) {
      while ((s = await G()) && !s.done && s.at !== 'away') await wait(40); if (!s || s.done) break; await touch('touchStart', q.x, q.y); await wait(700); await shot('tin-hold');
      const stay = caught && g === goes - 1; while ((s = await G()) && !s.done && (stay || s.at === 'away')) await wait(30); if (!stay) await shot('tin-warn'); await touch('touchEnd'); await wait(300); await shot(`tin-${g}`);
    }
    if ((s = await G()) && !s.done) await hit('.nb.enough'); while (await p.locator('.nerve').count()) await wait(150); log('tin', JSON.stringify(await p.evaluate(() => [__vod.state.flags.tin, __vod.state.flags.caught])));
  }
  async function coffee() {
    let x = 195, down = false, n = 0; await wait(300);
    for (;;) { const s = await p.evaluate(() => document.querySelector('.minigame')?.coffee ?? (document.querySelector('.minigame') ? 0 : null)); if (s === null) break; if (!s) { await wait(40); continue; }
      x = s.w / 2 + s.target * (1 - R.coffee) * 145 * s.unit; await touch(down ? 'touchMove' : 'touchStart', x, s.h * 0.82); down = true; if (++n === 60) await shot('coffee'); await wait(25); }
    if (down) await touch('touchEnd').catch(() => {}); log('coffee', await p.evaluate(() => JSON.stringify(__vod.state.tally)));
  }
  async function trade() {
    await wait(600); if (await p.locator('.tip').count()) { for (let i = 0; i < 3; i++) { await shot(`trade-tip${i}`); await hit('.tip'); await wait(400); } }
    await shot('trade-open', false); await hit(`.stk:nth-child(${R.stake + 1})`); await wait(250); await hit(`.act.${desks++ ? (R.trade === 'put' ? 'call' : 'put') : R.trade}`); await wait(700); await shot(`trade${desks}`);
    for (let i = 0; i < 160 && await p.locator('.desk:not(.out)').count(); i++) { if (i === 70) { await shot(`trade${desks}-late`); if (desks > 1 && await p.evaluate(() => !document.querySelector('.desk [inert]'))) await hit('.leave'); } await wait(200); }
    log('traded', JSON.stringify(await p.evaluate(() => ({ cash: __vod.book.cash, loan: __vod.state.loan }))));
  }
  await p.goto(`${TAB}?play&q=low&mute&seed=9${from && `&from=${from}`}`); if (process.env.EASY) { await p.evaluate(() => localStorage.setItem('vod.easy', '1')); await p.reload(); }
  await p.waitForFunction('window.__vod?.stage && window.__vod?.kit', null, { timeout: 60000 }); log('started'); await p.evaluate(process.env.SETUP || '0');
  let desks = 0, beat = '', last = '', still = Date.now();
  while (Date.now() - t0 < 1500000) {
    const s = await p.evaluate(() => {
      const q = (x) => document.querySelector(`#ui ${x}`), run = JSON.parse(localStorage.getItem('vod.run') || '{}'), T = (e) => e.innerText.replace(/\s+/g, ' '), o = { beat: run.beat };
      if (q('.ending.slam:not(.out)')) return { ...o, at: 'card' };
      if (document.querySelector('.minigame')) return { ...o, at: document.querySelector('.minigame').className.match(/mg-(\w+)/)[1] };
      const B = q('.bagw:not(.out)'); if (B) return { ...o, at: 'bag', mode: B.className.match(/b-(\w+)/)[1], shop: q('.flap h2').innerText };
      if (q('.desk:not(.out)')) return { ...o, at: 'desk' };
      if (q('.choose:not(.decided)')) return { ...o, at: 'choose', text: q('.prompt').innerText, options: [...document.querySelectorAll('#ui .choose .memo')].map((m) => (m.classList.contains('locked') ? 'LOCKED ' : '') + T(m.querySelector('.t'))) };
      if (q('.saylayer:not(.out) .balloon')) return { ...o, at: 'say', text: q('.saylayer:not(.out) .balloon').getAttribute('aria-label') };
      if (q('.saylayer:not(.out) .prop')) return { ...o, at: 'say', prop: q('.saylayer:not(.out) .prop b').innerText, text: `[${T(q('.saylayer:not(.out) .prop'))}]` };
      if (q('.gesture:not(.out)')) return { ...o, at: 'tap', text: [...document.querySelectorAll('#ui .gesture:not(.out) .act1')].map(T).join(' | ') };
      return { ...o, at: 'wait' };
    }).catch((e) => ({ at: 'wait', text: e.message }));
    if (s.beat && s.beat !== beat) { beat = s.beat; log(`=== ${beat}`, `film ${((Date.now() - film0) / 1000).toFixed(1)}`, JSON.stringify(await p.evaluate(() => ({ cash: __vod.book.cash, clout: __vod.state.clout, soul: __vod.state.soul, heat: __vod.state.heat, tally: __vod.state.tally })))); }
    if (s.at !== 'wait') { const k = s.at + s.text; if (k !== last) { last = k; still = Date.now(); log(s.at, s.text || s.shop || '', s.options?.join(' | ') || ''); } } if (Date.now() - still > 90000) { bad('STUCK'); await shot('stuck'); break; }
    if (s.at === 'card') break;
    const busy = Date.now();
    if (s.at === 'sort') { await sort(); last = ''; } else if (s.at === 'nerve') await nerve(); else if (s.at === 'coffee') await coffee(); else if (s.at === 'desk') await trade();
    else if (s.at === 'bag') {
      const m = s.mode; if (m === 'scrap') await scrap(); else if (m === 'shop') await bag(s.shop === 'Perks' ? 'hatch' : 'coat');
      else if (m === 'place') { await wait(700); await shot('place'); if (R.watch === 'left') await hit('.do', 'Leave it'); else await hit(`[data-at="${R.watch}"]`); await wait(300); if (await p.locator('.bagw:not(.out) .do.bad').count()) await hit('.do.bad'); await wait(400); }
      else await bag(m);
    } else if (s.at === 'say') { if (s.prop) { await wait(1000); await shot(`card-${s.prop.replace(/\W+/g, '-').toLowerCase()}`); } else await shot(`talk-${beat}`); await hit(s.prop ? '.saylayer:not(.out) .prop' : '.saylayer:not(.out) .balloon'); }
    else if (s.at === 'tap') { await wait(400); await shot(`tap-${beat}`); const w = s.text.includes(' | ') && R.say.find((x) => s.text.includes(x)); await hit('.gesture:not(.out) .act1', w || s.text.split(' | ')[0]); await wait(300); }
    else if (s.at === 'choose') {
      await wait(700); await shot(`choice-${s.text.replace(/\W+/g, '-').toLowerCase().slice(0, 24)}`); const open = s.options.filter((x) => !x.startsWith('LOCKED')); let w = R.say.find((x) => open.some((y) => y.startsWith(x)));
      if (!w) { w = open[0].slice(0, 12); log('no answer in the list'); } log('  picked', w); await hit('.choose:not(.decided) .memo:not(.locked)', w); await wait(500); last = '';
    }
    if (Date.now() - busy > 5000) still = Date.now();
    await wait(90);
  }
  await wait(900); await shot('ending'); log('CARD', await p.evaluate(() => document.querySelector('.ending')?.innerText.replace(/\s+/g, ' '))); log('STATE', JSON.stringify(await p.evaluate(() => ({ ...__vod.state, cash: __vod.book.cash, saved: localStorage.getItem('vod.run') }))));
  log(errors ? `${errors} PROBLEMS` : 'no problems'); const v = p.video(); await c.close(); if (v) fs.renameSync(await v.path(), resolve(OUT, `${name}.webm`)); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
