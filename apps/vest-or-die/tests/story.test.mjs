import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { play, CHOICES, ACT1, LINES, words } from './helpers.mjs';
import { makeRng } from '../js/sim/state.js';

const byId = new Set(LINES.map((l) => l.id));
const script = (...ids) => (_, n) => ids[n] ?? 'none';
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const heard = (log, id) => log.said.includes(id);
const saw = (log, re) => log.said.some((x) => re.test(x));
const SWEARING = /fuck|bastard|shit|sod\b/i;

test('dialogue fits the phone, and nobody narrates', () => {
  assert.equal(byId.size, LINES.length);
  for (const l of LINES) {
    assert.ok(l.id && l.text.trim());
    assert.ok(['dolores', 'brenda', 'kevin', 'gorge', 'hr9000', 'ann', 'folder', 'eddie', 'phone', 'voice'].includes(l.who), l.id);
    assert.ok(['neutral', 'smug', 'angry', 'happy', 'scared', 'sad', 'shock'].includes(l.mood), l.id);
    assert.ok(words(l.text) <= 27, `${l.id} has ${words(l.text)} words`);
  }
});

test('every path, broke or rich, plays all nine scenes to the same last line', async () => {
  assert.deepEqual(CHOICES.map((c) => [c.id, ...c.options.map((o) => o.id)]), [
    ['contract', 'sign', 'read', 'haggle'], ['ask', 'both', 'mine', 'his'], ['page', 'shoe', 'papers', 'shred'], ['shut', 'me', 'kevin', 'brenda'],
    ['watch', 'faces', 'price'], ['bought', 'eddie', 'printer', 'none'], ['blame', 'brenda', 'kevin', 'me', 'silent']]);
  const lines = new Set(), endings = new Set(); let paths = 0;
  for (const cash of [0, 500]) {
    const pending = [[]];
    while (pending.length) {
      const path = pending.pop();
      const log = await play({ tick: false, minigame: cash ? 1 : 0, trade: (book) => { if (cash) book.option('AIRR', 'call', 1); book.cash = cash; }, pick(options, n, q, state, book) {
        const F = state.flags, broke = book.cash < 125, locks = { brenda: q.id === 'shut' ? F.page === 'shred' : F.bought !== 'printer' && F.shut !== 'brenda' && F.page === 'shred', eddie: broke, printer: broke };
        for (const o of options) { assert.equal(o.locked, locks[o.id] ?? false, `${path} -> ${o.id}`); assert.ok(words(o.label) <= 6 && words(o.hint) <= 13, o.hint); }
        if (path.length === n) { const ids = options.filter((o) => !o.locked).map((o) => o.id); for (const id of ids.slice(1)) pending.push([...path, id]); path.push(ids[0]); }
        return path[n];
      } });
      paths++;
      const main = log.scenes.filter((x) => x !== 'basement-eight').join(' ');
      assert.match(main, /^elevator-down basement door-nine printer hr elevator-gorge (elevator-down |basement )?door-nine boardroom (boardroom )?elevator-last$/);
      const voiced = log.said.filter((x) => byId.has(x)); voiced.forEach((x) => lines.add(x));
      assert.equal(voiced.at(-1), 'd_notgot');
      const told = voiced.indexOf('a_three'); assert.ok(told > 0);
      for (const id of voiced.slice(told + 1)) if (id.startsWith('k_')) assert.doesNotMatch(LINES.find((l) => l.id === id).text, SWEARING);
      assert.equal(log.end.choices.length, 7); assert.ok(log.end.title && log.end.verdict && log.end.cliffhanger);
      const F = log.state.flags; endings.add(log.end.id); assert.equal(log.end.id, F.blame);
      for (const k of ['contract', 'ask', 'page', 'shut', 'watch', 'bought', 'blame']) assert.ok(F[k], `chapter two needs ${k}`);
      for (const k of ['cash', 'clout', 'heat', 'soul']) assert.ok(log.end.stats[k] >= 0, k);
    }
  }
  console.log('# paths', paths);
  assert.deepEqual([...endings].sort(), ['brenda', 'kevin', 'me']);
  assert.deepEqual([...byId].filter((id) => !lines.has(id)), [], 'lines nobody can hear');
});

test('a locked or unknown pick takes the first open option', async () => {
  const log = await play({ pick: () => 'nonsense' });
  assert.deepEqual(log.state.flags.contract, 'sign'); assert.equal(log.state.flags.bought, 'none'); assert.equal(log.end.id, 'brenda');
});

test('what you signed comes back in the boardroom', async () => {
  const run = (...p) => play({ pick: script(...p), trade: (b) => { b.cash = 300; } });
  let log = await run('read', 'mine', 'shred', 'me', 'faces', 'none', 'me');
  assert.ok(heard(log, 'b_safety') && !heard(log, 'b_lunch') && !heard(log, 'k_us'));
  log = await run('haggle', 'both', 'shoe', 'me', 'faces', 'none', 'me');
  assert.ok(heard(log, 'g_forty') && heard(log, 'g_stay40') && heard(log, 'b_lunch') && heard(log, 'k_us') && heard(log, 'v_lanyard') && log.scenes.includes('basement-eight'));
  log = await run('sign', 'both', 'shoe', 'me', 'price', 'none', 'kevin');
  assert.ok(heard(log, 'k_next') && saw(log, /cross yourself out/) && heard(log, 'd_hates'));
  log = await run('sign', 'mine', 'shoe', 'me', 'price', 'none', 'kevin'); assert.ok(saw(log, /look at his hand/));
  log = await run('sign', 'his', 'shoe', 'me', 'price', 'none', 'kevin'); assert.ok(saw(log, /how he knew/));
  log = await run('sign', 'his', 'shoe', 'kevin', 'price', 'none', 'kevin'); assert.ok(saw(log, /keep your mouth shut/) && !saw(log, /how he knew/));
  log = await run('sign', 'his', 'shoe', 'me', 'price', 'none', 'brenda'); assert.ok(heard(log, 'g_firstday') && saw(log, /wipes his fingers/)); assert.equal(log.state.flags.page, 'handed over');
  log = await run('sign', 'his', 'shoe', 'brenda', 'price', 'printer', 'brenda'); assert.ok(heard(log, 'h_sent') && !heard(log, 'g_firstday') && heard(log, 'a_joe')); assert.equal(log.state.flags.page, 'shoe');
  log = await run('sign', 'his', 'papers', 'kevin', 'faces', 'eddie', 'silent'); assert.ok(heard(log, 'e_eaten') && saw(log, /already\. The newspaper/)); assert.equal(log.end.title, 'You said nothing');
});

test('$70 to start. Selling out twice buys one thing without a trade, never two', async () => {
  const opts = (log, id) => log.options.find((q) => q.id === id).options;
  let log = await play({ pick: script('haggle', 'his', 'shred', 'me', 'faces', 'eddie', 'silent') });
  assert.equal(log.state.flags.bought, 'eddie'); assert.equal(log.end.stats.cash, 9.5);
  log = await play({ pick: script('read', 'his', 'shoe', 'me', 'faces', 'none', 'silent') });
  assert.equal(log.end.stats.cash, 59.5); assert.ok(opts(log, 'bought')[0].locked && opts(log, 'bought')[1].locked);
});

test('coffee awards up to 20 Clout and can be skipped', async () => {
  const run = (minigame) => play({ pick: script('sign', 'mine', 'shoe', 'me', 'faces', 'none', 'kevin'), minigame }), base = await run(null);
  for (const score of [NaN, -1, 0, 0.5, 1, 2]) assert.equal((await run(score)).state.clout - base.state.clout, Math.min(1, Math.max(0, score || 0)) * 20);
});

test('a wiped-out trader is lent something to lose', async () => {
  const log = await play({ pick: script('sign', 'mine', 'shoe', 'me', 'price', 'none', 'me'), trade(book, m, q, w) { if (w === 0) book.cash = 0; else assert.ok(book.cash > 0); } });
  assert.equal(log.news.filter((n) => /lends you/.test(n.text)).length, 1);
});

const both = script('sign', 'mine', 'shoe', 'me', 'price', 'none', 'me');
test('air goes up on the departures; air and Gorge fall when the door opens', async () => {
  const at = {};
  for (let seed = 1; seed <= 32; seed++) await play({ seed, pick: both, trade(b, m, q, w, t) { if (Number.isInteger(t)) for (const sym of ['AIRR', 'GORG']) { const k = `${w}${sym}`; (at[k] ||= [])[t] = (at[k][t] || 0) + m.price(sym) / 32; } } });
  const move = (k) => at[k].at(-1) / at[k][0];
  assert.ok(move('0AIRR') > 1.2); assert.ok(Math.abs(at['0AIRR'][7] / at['0AIRR'][0] - 1) < 0.05); assert.ok(move('1AIRR') < 0.75); assert.ok(move('1GORG') < 0.8);
  let log = await play({ pick: both }); assert.ok(heard(log, 'h_well') && !log.state.flags.knew);
  log = await play({ pick: both, trade(b, m, q, w, t) { if (!w && t === 2) b.buy('AIRR', 5); } }); assert.ok(heard(log, 'h_knew') && log.state.flags.knew);
});

test('$125 is there for whoever reads the news right, and not for whoever guesses', async () => {
  const rate = async (trade) => { let n = 0; for (let seed = 1; seed <= 80; seed++) { const log = await play({ seed, pick: both, trade }); if (!log.options.find((q) => q.id === 'bought').options[0].locked) n++; } return n / 80; };
  const right = await rate((b, m, q, w, t) => { if (t === 2) b.option(q.focus, w ? 'put' : 'call', b.cash / 2); });
  const once = await rate((b, m, q, w, t) => { if (w && t === 2) b.option(q.focus, 'put', b.cash / 2); });
  const wrong = await rate((b, m, q, w, t) => { if (t === 2) b.option(q.focus, w ? 'call' : 'put', b.cash / 2); });
  const idle = await rate(() => {});
  console.log('# can afford $125: right', right, 'second only', once, 'wrong', wrong, 'idle', idle);
  assert.ok(right > 0.95 && once > 0.6 && wrong < 0.05 && idle === 0);
});

test('random trading through the whole act is close to break-even', async () => {
  const out = [];
  for (let seed = 1; seed <= 300; seed++) {
    const rng = makeRng(seed + 999); const log = await play({
      seed, pick: both,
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
