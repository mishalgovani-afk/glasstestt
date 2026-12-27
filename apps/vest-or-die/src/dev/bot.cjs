// node bot.cjs name picks [trade] [outdir] [replay|title] : plays chapter one with real taps, reports choices, errors and the chapter card.
// picks: one per decision, comma separated: option number, option id or a word on the button ("sign,both,shoe,me,price,printer,brenda"). The last one repeats.
// trade: "early" bets the right way as each desk opens, "late" after the news, "none" (default) just watches. outdir: save screenshots there.
const { chromium } = require('playwright'), { resolve } = require('path');
(async () => {
  const [, , name = 'bot', picks = '1', trade = 'none', out = '', after = ''] = process.argv, want = picks.split(','), t0 = Date.now();
  const log = (...a) => console.log(name, `${((Date.now() - t0) / 1000).toFixed(0)}s`, ...a), PLAY = { width: 195, height: 422 };
  const { ACT1 } = await import('../../js/content/act1.js'), { choices } = await import('../../js/sim/story.js'), decisions = choices(ACT1);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: PLAY });
  p.on('pageerror', (e) => log('ERR', (e.stack || `${e}`).slice(0, 400))); p.on('console', (m) => m.type() === 'error' && log('CON', m.text().slice(0, 250)));
  p.on('response', (r) => r.status() >= 400 && log(r.status(), r.url())); p.on('requestfailed', (r) => log('FAILED', r.url(), r.failure()?.errorText));
  const shot = async (tag, sizes) => {
    if (!out) return;
    for (const s of sizes) { const [width, height] = s.split('x').map(Number); await p.setViewportSize({ width, height }); await p.waitForTimeout(2000); await p.screenshot({ path: resolve(out, `${name}-${tag}-${s}.png`), timeout: 60000 }); }
    if (!tag.startsWith('card')) await p.setViewportSize(PLAY);
  };
  const tap = (sel, i = 0) => p.locator(sel).nth(i).click({ force: true, timeout: 5000 }).catch((e) => log('MISSED TAP', sel, e.message.slice(0, 120)));
  const vod = () => p.evaluate(() => ({ view: __vod.view, ready: __vod.ready, ...__vod.state, cash: __vod.book?.cash, saved: localStorage.getItem('vod.chapter1') }));
  await p.goto('http://localhost:8123/apps/vest-or-die/?play&q=low&mute&seed=9' + (process.env.FROM ? `&from=${process.env.FROM}` : '')); await p.waitForFunction('window.__vod?.stage', null, { timeout: 60000 }); log('started');
  let n = 0, desk = false, traded = false, last = '', seen = '', looks = 0; const LOOK = (process.env.LOOK || '').split('|').filter(Boolean); // pictures when these words are on screen
  while (Date.now() - t0 < 900000) {
    const s = await p.evaluate(() => {
      const q = (x) => document.querySelector(`#ui ${x}`);
      if (q('.ending.slam:not(.out)')) return { at: 'card' };
      if (q('.tip')) return { at: 'tip', text: q('.tip').innerText };
      if (q('.desk:not(.out)')) return { at: 'desk', time: +q('.time b').textContent };
      if (q('.choose:not(.decided)')) return { at: 'choose', text: q('.prompt').innerText, options: [...document.querySelectorAll('#ui .choose .memo')].map((m) => (m.classList.contains('locked') ? 'LOCKED ' : '') + m.querySelector('.t').innerText.replace(/\s+/g, ' ')) };
      if (q('.saylayer:not(.out) .balloon')) return { at: 'say', text: q('.saylayer:not(.out) .balloon').getAttribute('aria-label') };
      if (q('.prop')) return { at: 'say', text: `[${q('.prop').innerText.replace(/\s+/g, ' ')}]` };
      if (q('.gesture:not(.out)')) return { at: 'tap', text: q('.gesture').innerText.replace(/\s+/g, ' ') };
      return { at: document.querySelector('.minigame') ? 'coffee' : 'wait' };
    });
    if (s.at !== 'wait' && s.at + s.text !== last) { last = s.at + s.text; log(s.at, s.text || ''); }
    if (s.at === 'card') break;
    if (out && s.text !== seen && LOOK.some((x) => s.text?.includes(x))) { seen = s.text; await shot(`look${++looks}`, ['390x844']); }
    if (s.at === 'say') await tap('.saylayer:not(.out)');
    else if (s.at === 'tap') await tap('.gesture:not(.out) .act1');
    else if (s.at === 'tip') { await shot(`tutorial-${s.text.match(/(\d)\/3/)?.[1]}`, ['390x844']); await tap('.tip'); }
    else if (s.at === 'desk') {
      if (!desk) { desk = true; traded = false; }
      if (!traded && trade !== 'none' && (trade === 'early' || s.time < 18)) { traded = true; await tap(`.act.${n > 3 ? 'put' : 'call'}`); await shot(`desk${n}`, ['390x844']); }
    } else if (s.at === 'choose') {
      const w = want[Math.min(n, want.length - 1)], o = s.options, open = (i) => o[i] && !o[i].startsWith('LOCKED');
      let i = +w ? w - 1 : decisions[n].options.findIndex((x) => x.id === w); if (i < 0) i = o.findIndex((x) => x.toLowerCase().includes(w.toLowerCase()));
      if (!open(i)) { log(`cannot pick "${w}", taking the first open one`); i = o.findIndex((_, k) => open(k)); }
      log('  ' + o.join(' | ')); log('  picked', o[i]); await p.waitForTimeout(600); await shot(`choice${n + 1}`, ['844x390', '390x844']);
      await p.setViewportSize({ width: 390, height: 844 }); await tap('.memo', i); await p.setViewportSize(PLAY); n++;
      await p.waitForFunction(() => !document.querySelector('.choose:not(.decided)'), null, { timeout: 8000 }).catch(() => log('CHOICE DID NOT TAKE')); last = '';
    }
    if (s.at !== 'desk') desk = false;
    await p.waitForTimeout(200);
  }
  log('CARD', await p.evaluate(() => document.querySelector('.ending')?.innerText.replace(/\s+/g, ' '))); log('STATE', JSON.stringify(await vod()));
  await shot('card', ['390x844', '844x390', '1280x720']);
  if (after) {
    await p.setViewportSize({ width: 390, height: 844 }); await tap(after === 'title' ? '.ending .btn:not(.go)' : '.ending .btn.go');
    await p.waitForFunction((v) => __vod.view === v && __vod.ready && !document.querySelector('.ending'), after === 'title' ? 'title' : 'game', { timeout: 60000 }).catch(() => log('BUTTON DID NOTHING'));
    await p.waitForTimeout(1500); log('AFTER', after, JSON.stringify(await vod())); await shot(`after-${after}`, ['390x844']);
  }
  log('done'); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
