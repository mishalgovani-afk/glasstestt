import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { play, CHOICES, ACT1, LINES, words } from './helpers.mjs';
import { makeRng } from '../js/sim/state.js';

const byId = new Set(LINES.map((l) => l.id));
const script = (...ids) => (_, n) => ids[n] ?? 'timeout';
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const options = [
  ['sign', 'read', 'haggle'],
  ['improve', 'steal', 'credit'],
  ['leak', 'pocket', 'shred'],
  ['deck', 'air', 'coop'],
  ['brenda', 'kevin', 'me', 'audit'],
];

test('dialogue fits the phone and has unique voice ids, known speakers and moods', () => {
  assert.equal(byId.size, LINES.length);
  for (const l of LINES) {
    assert.ok(l.id && l.text.trim());
    assert.ok(['narrator', 'dolores', 'brenda', 'kevin', 'gorge', 'hr9000'].includes(l.who), l.id);
    assert.ok(['neutral', 'smug', 'angry', 'happy', 'scared', 'sad', 'shock'].includes(l.mood), l.id);
    assert.ok(words(l.text) <= 18, `${l.id} has ${words(l.text)} words`);
  }
});

test('every open path and timeout finishes, every line plays, and the act takes about five minutes', async () => {
  assert.deepEqual(CHOICES.map(b => b.options.map(o => o.id)), options);
  const crew = { deck: /9,000 clock in/, coop: /9,000 now own/, air: /9,000 badges are still red/ };
  const skipped = await play({ pick: script(), minigame: null });
  const lines = new Set(skipped.said), endings = new Set(), times = [];
  const profiles = [
    { minigame: 0 },
    { minigame: 1 },
    { minigame: 0.5, trade(book, market, q) {
      assert.ok(book.option(q.focus, 'put', book.cash / 10).ok);
      book.cash *= 4;
    } },
    { minigame: 0, trade(book, market, q) {
      if (book.cash) assert.ok(book.buy(q.focus, book.cash / 10).ok);
      book.cash = 0;
    } },
  ];
  for (const profile of profiles) {
    // Each new prefix plays out with the first available answers and queues all its siblings.
    const pending = [[]];
    while (pending.length) {
      const path = pending.pop();
      const log = await play({
        ...profile, tick: false,
        pick(choices, n, q, state, book) {
          assert.equal(q.seconds, 0, q.prompt);
          assert.ok(typeof q.prompt === 'string' && q.prompt);
          if (n === 4) assert.equal(book.cash, book.net(), 'positions liquidated before the audit decision');
          const locks = {
            coop: state.clout < 30,
            brenda: !['leak', 'pocket'].includes(path[2]) || state.heat >= 50,
            audit: book.cash < 125,
          };
          for (const o of choices) {
            assert.ok(o.label && words(o.label) <= 6, o.label);
            assert.ok(o.hint && words(o.hint) <= 8, o.id + ' ' + o.hint);
            assert.equal(o.locked, locks[o.id] ?? false, path.join(' ') + ' -> ' + o.id);
          }
          if (path.length === n) {
            const ids = choices.filter(o => !o.locked).map(o => o.id);
            for (const id of [...ids.slice(1), 'timeout']) pending.push([...path, id]);
            path.push(ids[0]);
          }
          return path[n];
        },
      });
      assert.deepEqual(log.steps, ['sign', 'improve', 'leak', 'AIRR', 'beforePitch', 'deck', 'GORG', 'brenda']);
      assert.ok(ACT1.endings[log.end.id]);
      assert.ok(log.stats.some(s => s.floor === '33'));
      assert.equal(log.stats.at(-1).floor, 'PH');
      assert.equal(log.end.choices.length, CHOICES.length);
      const pitch = path[3] === 'timeout' ? 'air' : path[3];
      assert.match(log.end.verdict, crew[pitch], path.join(' '));
      assert.ok(log.end.title && log.end.verdict && log.end.cliffhanger && log.end.stats.rank);
      for (const k of ['cash', 'clout', 'heat', 'soul']) {
        const v = log.end.stats[k];
        assert.ok(Number.isFinite(v) && v >= 0, k);
      }
      endings.add(log.end.id);
      log.said.forEach(id => lines.add(id));
      times.push(log.seconds);
    }
  }
  console.log('# paths', times.length);
  times.sort((a, b) => a - b);
  const median = times[times.length >> 1];
  console.log('# act seconds (min, median, max)', [times[0], median, times.at(-1)].map(Math.round));
  assert.deepEqual([...endings].sort(), ['ghost', 'saint', 'scapegoat', 'shark']);
  assert.deepEqual([...byId].filter(id => !lines.has(id)), [], 'lines nobody can hear');
  assert.ok(times[0] >= 270 && times.at(-1) <= 345);
  assert.ok(Math.abs(median - 300) <= 12);
});

test('locked and unknown choices follow the same fallback as silence', async () => {
  const silent = await play({ pick: script() });
  assert.equal(silent.end.id, 'scapegoat');
  for (const last of ['brenda', 'audit', 'unknown']) {
    const log = await play({ pick: script('unknown', 'unknown', 'unknown', 'coop', last) });
    assert.deepEqual(log.said, silent.said);
    assert.deepEqual(log.end, silent.end);
  }
});

test('taking responsibility depends on the contract and Kevin’s testimony', async () => {
  const ending = async (...picks) => (await play({ pick: script(...picks) })).end.id;
  assert.equal(await ending('sign', 'credit', 'shred', 'deck', 'me'), 'scapegoat');
  assert.equal(await ending('read', 'credit', 'shred', 'deck', 'me'), 'saint');
  assert.equal(await ending('sign', 'improve', 'leak', 'deck', 'me'), 'saint');
  assert.equal(await ending('sign', 'credit', 'shred', 'air', 'kevin'), 'shark');
  assert.equal(await ending('sign', 'steal', 'shred', 'air', 'kevin'), 'scapegoat');
});

test('the advance pays for recovering destroyed proof without a trade', async () => {
  const log = await play({ pick: script('haggle', 'credit', 'shred', 'deck', 'audit') });
  assert.equal(log.end.stats.cash, 15);
  assert.notEqual(log.end.id, 'scapegoat');
});

test('coffee awards up to 20 Clout before the pitch and can be skipped', async () => {
  const run = minigame => play({ pick: script(), minigame });
  const base = await run(null);
  for (const score of [NaN, -1, 0, 0.5, 1, 2]) {
    const log = await run(score);
    assert.equal(log.state.clout - base.state.clout, Math.min(1, Math.max(0, score || 0)) * 20);
  }
});

test('a wiped-out trader can still act on the pitch', async () => {
  const log = await play({ pick: script(), trade(book, market, q, w) {
    if (w === 0) book.cash = 0;
    else assert.ok(book.cash > 0);
  } });
  assert.equal(log.news.filter(n => /lends you/.test(n.text)).length, 1);
});

test('the memo moves AIRR and the pitch moves GORG in the promised direction', async () => {
  // Sample actual prices relative to the opening bell, averaged across independent seeded markets.
  async function prices(memo, pitch) {
    const windows = [[], []];
    for (let seed = 1; seed <= 32; seed++) {
      const opening = [];
      const log = await play({
        seed, pick: script('sign', 'steal', memo, pitch), minigame: 1,
        trade(book, market, q, w, t) {
          assert.ok(q.title && q.goal);
          assert.equal(q.tutorial, w === 0);
          const price = market.price(q.focus);
          if (!t) opening[w] = price;
          if (Number.isInteger(t)) windows[w][t] = (windows[w][t] || 0) + price / opening[w] / 32;
        },
      });
      assert.ok(!log.options[3].options.find(o => o.id === pitch).locked);
    }
    return windows;
  }
  const [leak, deck] = await prices('leak', 'deck');
  const [pocket, air] = await prices('pocket', 'air');
  const [shred, coop] = await prices('shred', 'coop');
  assert.ok(leak[8] < 0.9);
  assert.ok(Math.abs(pocket[9] - 1) < 0.06 && pocket[16] < 0.85);
  assert.ok(shred.at(-1) > 1.1);
  assert.ok(deck.at(-1) < 0.9);
  assert.ok(Math.max(...air) > 1.1 && air.at(-1) < 0.9);
  assert.ok(Math.min(...coop) < 0.9 && coop.at(-1) > Math.min(...coop) * 1.2);
});

test('only trading AIRR on a private memo taints the evidence, even after a long tutorial', async () => {
  for (const [memo, sym, t, dirty] of [
    ['pocket', 'AIRR', 9.8, true], ['pocket', 'AIRR', 10, false],
    ['pocket', 'GORG', 1, false], ['leak', 'AIRR', 1, false], ['shred', 'AIRR', 1, false],
  ]) {
    for (const kind of ['buy', 'put', 'call']) {
      const log = await play({
        tutorialDelay: 30, pick: script('sign', 'improve', memo, 'deck', 'me'),
        trade(book, market, q, w, time) {
          if (w === 0 && time === t) {
            const order = kind === 'buy' ? book.buy(sym, 10) : book.option(sym, kind, 10);
            assert.ok(order.ok);
          }
        },
      });
      assert.ok(log.book.log.length);
      assert.equal(log.end.stats.heat >= 50, dirty, [memo, sym, kind, t].join(' '));
      if (dirty) assert.equal(log.end.id, 'ghost');
      assert.equal(log.options[4].options.find(o => o.id === 'brenda').locked, dirty || memo === 'shred');
    }
  }
});

test('a private put pays for an audit, shredding makes the same bet lose', async () => {
  async function bet(memo) {
    const profits = [];
    for (let seed = 1; seed <= 32; seed++) {
      const log = await play({
        seed, pick: script('sign', 'credit', memo, 'deck', 'audit'),
        trade(book, market, q, w, t) {
          if (w === 0 && t === 2) assert.ok(book.option('AIRR', 'put', book.cash).ok);
        },
      });
      profits.push(log.profits[0]);
      if (memo === 'pocket') {
        assert.equal(log.options[4].options.find(o => o.id === 'audit').locked, false);
        assert.ok(Math.abs(log.end.stats.cash - (log.book.log.find(e => e.type === 'settle').dollars - 125)) < 1e-6);
      }
    }
    return mean(profits);
  }
  assert.ok(await bet('pocket') > 3);
  assert.ok(await bet('shred') < 0.5);
});

test('random trading through the whole act is close to break-even', async () => {
  const out = [];
  for (let seed = 1; seed <= 300; seed++) {
    const rng = makeRng(seed + 999); const log = await play({
      seed, pick: () => 'timeout',
      trade: (b, m, q, w, t) => {
        if (t % 5) return;
        const sym = m.syms[Math.floor(rng() * m.syms.length)], r = rng();
        if (r < 0.35) b.buy(sym, b.cash * 0.25); else if (r < 0.6) b.sell(sym, 1); else b.option(sym, r < 0.8 ? 'call' : 'put', b.cash * 0.1);
      },
    });
    out.push(...log.profits);
  }
  console.log('# blind window multiple', mean(out).toFixed(3));
  assert.ok(mean(out) > 0.85 && mean(out) < 1.2, `${mean(out)}`);
});

test('the film runs 180 seconds and every line fits its shot with a unique voice id', async () => {
  // Node has no import map, so point 'three' at the vendored copy.
  const three = new URL('../vendor/three/', import.meta.url).href;
  register('data:text/javascript,' + encodeURIComponent(`export const resolve = (s, c, next) => next(
    s === 'three' ? '${three}three.module.js' : s.startsWith('three/addons/') ? '${three}addons/' + s.slice(13) : s, c);`));
  const { SHOTS } = await import('../js/cine/shots/index.js');
  const { SCRIPT } = await import('../js/cine/script.js');
  const order = ['s01-coin', 's02-city', 's03-air', 's04-factory', 's05-boardroom', 's06-line', 's07-descent', 's08-you'];
  assert.deepEqual(SHOTS.map(s => s.id), order);
  assert.deepEqual(Object.keys(SCRIPT), order);
  assert.equal(SHOTS.reduce((a, s) => a + s.dur, 0), 180);
  const ids = new Set(byId);
  for (const shot of SHOTS) {
    let t = 0;
    for (const l of SCRIPT[shot.id]) {
      assert.ok(l.at >= t && l.at < shot.dur, l.id);
      assert.ok(l.id && !ids.has(l.id), 'duplicate voice id ' + l.id);
      ids.add(l.id);
      t = l.at;
    }
  }
});
