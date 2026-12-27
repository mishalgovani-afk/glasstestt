// Saving and easy mode through the title, with real taps, closing the page between visits. saveshot.cjs early|late|end ...   Pictures: $OUT/v-*.png
const { chromium } = require('playwright'); (async () => {
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), O = (process.env.OUT || '/tmp') + '/', URL0 = 'http://localhost:8123/apps/vest-or-die/?q=low&mute&seed=9';
async function visit(cx, name, extra = '') {
  const p = await cx.newPage(); p.on('pageerror', (e) => console.log(name, 'ERR', e.stack.slice(0, 500))); p.on('console', (m) => m.type() === 'error' && console.log(name, 'CON', m.text().slice(0, 300)));
  await p.goto(URL0 + extra); await p.waitForFunction(extra ? 'window.__vod?.kit' : 'window.__vod?.ready && document.querySelector(".clockin")', null, { timeout: 60000 });
  const hit = async (sel, text) => { const r = await p.evaluate(([q, t]) => { const e = [...document.querySelectorAll(q)].filter((x) => !t || x.innerText.includes(t)).at(-1); if (!e) return; const c = e.getBoundingClientRect(); return [c.x + c.width / 2, c.y + c.height / 2]; }, [sel, text]); if (r) await p.mouse.click(...r); return !!r; };
  const shot = (n) => p.screenshot({ path: `${O}v-${name}-${n}.png` }), title = () => p.evaluate(() => document.querySelector('.cta').innerText.replace(/\n+/g, ' | ')), run = () => p.evaluate(() => { const r = JSON.parse(localStorage.getItem('vod.run')); return r && { beat: r.beat, cash: r.book.cash, state: r.state }; });
  const now = () => p.evaluate(() => ({ cash: __vod.book.cash, state: JSON.parse(JSON.stringify(__vod.state)) }));
  const till = async (test, want = []) => { for (let i = 0; i < 700; i++) {
    const s = await p.evaluate((q) => ({ hit: !!eval(q), bag: !!document.querySelector('.b-give,.b-shop'), place: !!document.querySelector('.b-place'), say: !!document.querySelector('.saylayer:not(.out)'), tap: !!document.querySelector('.gesture:not(.out)'), pick: !!document.querySelector('.choose:not(.decided)') }), test);
    if (s.hit) return true; if (s.bag) { await p.waitForTimeout(400); await hit('.bagdone'); await p.waitForTimeout(350); } else if (s.say) await p.mouse.click(20, 500); else if (s.tap || s.pick) { await p.waitForTimeout(350); const q = s.tap ? '.gesture:not(.out) .act1' : '.choose:not(.decided) .memo:not(.locked)'; let ok = false; for (const w of want) if (ok = await hit(q, w)) break; if (!ok) await hit(q); }
    await p.waitForTimeout(120); } console.log(name, 'never saw', test); await shot('stuck'); };
  return { p, hit, shot, title, run, now, till };
}
const same = (a, c) => JSON.stringify([a.cash, a.state]) === JSON.stringify([c.cash, c.state]);
const J = {
  async early(cx) {
    let v = await visit(cx, 'early'); await v.p.waitForTimeout(1500); console.log('fresh:', await v.title()); await v.shot('fresh');
    await v.p.evaluate(() => localStorage.setItem('vod.run', '{"v":0,"beat":"boardroom"')); await v.p.close();
    v = await visit(cx, 'early'); console.log('broken save:', await v.title()); await v.hit('.ease'); await v.p.waitForTimeout(500); await v.shot('easy'); await v.hit('.punch');
    await v.till('document.querySelector(".sort")'); const T = Date.now(); let t0, left0;
    for (;;) { const s = await v.p.evaluate(() => { const B = document.querySelector('.sort')?.belt; return B && { speed: B.speed, left: B.left, done: B.done, goes: B.front?.goes, string: B.front?.string, t: performance.now() }; }); if (!s || s.done) break;
      if (!t0 && s.left < 44) { t0 = s.t; left0 = s.left; } if (t0 && s.t - t0 > 10000) { console.log('belt speed', s.speed, 'clock ran', ((left0 - s.left) / ((s.t - t0) / 1000)).toFixed(2), 'of real time'); t0 = Infinity; }
      const d = { up: [-1, 0], down: [1, 0], nights: [0, -1] }[s.goes]; if (d) { const [x, y] = s.string ? [0, 1] : d; await v.p.mouse.move(195, 490); await v.p.mouse.down(); for (let i = 1; i <= 4; i++) await v.p.mouse.move(195 + x * i * 22, 490 + y * i * 22); await v.p.mouse.up(); } await v.p.waitForTimeout(700); }
    console.log('round took', ((Date.now() - T) / 1000).toFixed(0), 's'); await v.till('JSON.parse(localStorage["vod.run"]).beat === "kevin" && document.querySelector(".choose")'); await v.shot('before'); const saved = await v.run(); await v.p.close();
    v = await visit(cx, 'early'); await v.p.waitForTimeout(1500); console.log('saved:', await v.title(), '| easy still', await v.p.getAttribute('.ease', 'aria-pressed')); await v.shot('carry'); await v.hit('.clockin'); await v.p.waitForFunction('window.__vod.kit', null, { timeout: 60000 }); await v.p.waitForTimeout(2500); await v.shot('after');
    const n = await v.now(); console.log(saved.beat, saved.cash, JSON.stringify(saved.state), 'came back the same:', same(saved, n)); await v.till('document.querySelector(".choose")'); await v.shot('again'); await v.p.close();
  },
  async late(cx) {
    let v = await visit(cx, 'late', '&play&from=tin'); await v.p.evaluate(() => { localStorage.setItem('vod.easy', '1'); const r = JSON.parse(localStorage.getItem('vod.run')); r.state.bag = { worn: 'lanyard', shoe: 'watch', pockets: ['flask', 'cuff', null, 'peach', null, null] }; r.state.heat = 55; r.state.tally = { you: 61, kevin: 70 }; r.book.cash = 143.5; localStorage.setItem('vod.run', JSON.stringify(r)); }); const saved = await v.run(); await v.p.close();
    v = await visit(cx, 'late'); await v.hit('.clockin'); await v.p.waitForFunction('window.__vod.kit', null, { timeout: 60000 }); console.log('late came back the same:', same(saved, await v.now()));
    await v.till('document.querySelector(".nerve")', ['Put your hand']); console.log('nerve warning', await v.p.evaluate(() => document.querySelector('.nerve').nerve.warn), 's'); await v.shot('nerve'); await v.p.waitForTimeout(500); await v.hit('.nb.enough');
    await v.till('document.querySelector(".b-search")'); await v.p.waitForTimeout(500); await v.shot('bag'); await v.p.evaluate(() => { window.looks = []; new MutationObserver(() => { const n = document.querySelectorAll('.cell.looking,.cell.fine').length; if (n && n !== looks.at(-1)?.[0]) looks.push([n, performance.now()]); }).observe(document.body, { subtree: true, attributes: true, childList: true }); });
    const t = Date.now(); await v.hit('.bagdone'); await v.p.waitForFunction('!document.querySelector(".b-search:not(.out)")', null, { timeout: 20000 }); console.log('search', ((Date.now() - t) / 1000).toFixed(1), 's, gaps', await v.p.evaluate(() => looks.slice(1).map((x, i) => Math.round(x[1] - looks[i][1])))); await v.p.close();
  },
  async end(cx) {
    let v = await visit(cx, 'end', '&play&from=last'); console.log('during the last scene:', (await v.run())?.beat); await v.till('document.querySelector(".ending")'); console.log('at the ending:', await v.run(), 'chapter saved:', await v.p.evaluate(() => !!localStorage.getItem('vod.chapter1')));
    await v.p.waitForTimeout(1500); await v.hit('.ending .btn', 'Title'); await v.p.waitForSelector('.clockin', { timeout: 30000 }); await v.p.waitForTimeout(1200); console.log('title after:', await v.title()); await v.p.close();
  },
};
await Promise.all((process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(J)).map(async (n) => J[n](await b.newContext({ viewport: { width: 390, height: 844 } })).catch((e) => console.log(n, 'FAIL', e.message.slice(0, 300))))); await b.close(); })();
