import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { register } from 'node:module';
import { play, CHOICES, ACT1, LINES, words } from './helpers.mjs';
import { makeRng } from '../js/sim/state.js';

const byId = new Set(LINES.map((l) => l.id));
const open = (options) => [...options.filter((o) => !o.locked).map((o) => o.id), 'timeout'];
const script = (...ids) => (options, n) => ids[n] ?? 'timeout';
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

test('lines: unique ids, known speakers and moods, at most 18 words', () => {
  assert.equal(byId.size, LINES.length);
  for (const l of LINES) {
    assert.ok(['narrator', 'dolores', 'brenda', 'kevin', 'gorge', 'hr9000'].includes(l.who), l.id);
    assert.ok(['neutral', 'smug', 'angry', 'happy', 'scared', 'sad', 'shock'].includes(l.mood), l.id);
    assert.ok(words(l.text) <= 18, `${l.id} has ${words(l.text)} words`);
  }
});

// Every order of choices, each with and without an illegal-looking AIRR bet and a quick profit.
test('every path reaches an ending; all endings and all lines are used', async () => {
  const seen = { endings: {}, lines: new Set(), recaps: new Set(), times: [] };
  let runs = 0;
  // One playthrough per path: `path` picks the nth open option at each choice, like an odometer.
  const walk = async (path, style) => {
    const width = [];
    const log = await play({
      tick: false, choiceSeconds: 5,
      pick: (options, n, q) => {
        assert.ok(options.length <= 4 && options.length >= 3 && q.seconds >= 10 && q.seconds <= 15);
        for (const o of options) {
          assert.ok(o.label && words(o.label) <= 6, `label: ${o.label}`);
          assert.ok(typeof o.hint === 'string' && o.hint && words(o.hint) <= 8, `hint: ${o.id} ${o.hint}`);
        }
        const ids = open(options);
        width[n] = ids.length;
        return ids[path[n] ?? 0];
      },
      trade: (book, market, q, w) => {
        if (style === 'idle') return;
        if (w === 1) book.option('AIRR', 'put', book.cash / 10);
        else book.buy('GORG', book.cash / 10);
        book.cash *= style === 'rich' ? 4 : 0.02;
      },
    });
    runs++;
    assert.ok(ACT1.endings[log.end.id]);
    assert.equal(log.end.choices.length, CHOICES.length);
    assert.ok(log.end.title && log.end.verdict && log.end.cliffhanger && log.end.stats.rank);
    for (const v of Object.values(log.stats.at(-1)).filter((x) => typeof x === 'number')) assert.ok(Number.isFinite(v) && v >= 0);
    seen.endings[log.end.id] = (seen.endings[log.end.id] || 0) + 1;
    log.said.forEach((id) => { assert.ok(byId.has(id), id); seen.lines.add(id); });
    log.goals.forEach((g) => assert.ok(g));
    seen.times.push(log.seconds);
    return width;
  };
  for (const style of ['idle', 'rich', 'poor']) {
    let path = [];
    while (path) {
      const width = await walk(path, style);
      let i = width.length - 1;
      while (i >= 0 && (path[i] ?? 0) + 1 >= width[i]) i--;
      path = i < 0 ? null : [...width.slice(0, i).map((_, k) => path[k] ?? 0), (path[i] ?? 0) + 1];
    }
  }
  assert.deepEqual(Object.keys(seen.endings).sort(), ['ghost', 'saint', 'scapegoat', 'shark']);
  for (const [id, n] of Object.entries(seen.endings)) assert.ok(n / runs > 0.08, `${id} is too rare: ${n}/${runs}`);
  assert.deepEqual([...byId].filter((id) => !seen.lines.has(id)), [], 'lines nobody can ever hear');
  const t = seen.times.sort((a, b) => a - b);
  console.log(`# ${runs} playthroughs, ${JSON.stringify(seen.endings)}, seconds min ${t[0].toFixed(0)} median ${t[t.length >> 1].toFixed(0)} max ${t.at(-1).toFixed(0)}`);
  assert.ok(t[0] >= 270 && t.at(-1) <= 345);
  assert.ok(Math.abs(t[t.length >> 1] - 300) <= 12);
});

test('silence all the way through still gets you somewhere', async () => {
  const log = await play({ pick: () => 'timeout' });
  assert.equal(log.end.id, 'ghost');
  assert.ok(log.seconds <= 345, `${log.seconds}`);
});

test('a locked or unknown pick counts as silence', async () => {
  const log = await play({ pick: script('refuse', 'nonsense', 'sign', 'dolores') });
  assert.ok(log.said.includes('b15') && log.said.includes('m13'));
});

test('choices open and close later options', async () => {
  const at = (log, n, id) => log.options[n].options.find((o) => o.id === id);
  const friend = await play({ pick: script('ask', 'read', 'steal', 'leak') });
  const loner = await play({ pick: script('refuse', 'sign', 'timeout', 'shred', 'lie') });
  assert.equal(at(friend, 3, 'dolores').locked, false); assert.equal(at(loner, 3, 'dolores').locked, true);
  assert.equal(at(friend, 5, 'air').locked, false); assert.equal(at(loner, 5, 'air').locked, true);
  assert.equal(at(loner, 5, 'deck').locked, true); assert.equal(at(loner, 6, 'brenda').locked, true);
  assert.match(at(friend, 6, 'me').label, /309/);
});

const once = (when, fn) => { const done = new Set(); return (book, market, q, w, t) => { if (w === when.w && t >= when.t && !done.has(w)) { done.add(w); fn(book, market); } }; };
async function average(picks, trade, w) {
  const out = [];
  for (let seed = 1; seed <= 60; seed++) out.push((await play({ seed, pick: script(...picks), trade: trade() })).profits[w]);
  return out;
}

test('tips earned in the story pay; chasing the news does not', async () => {
  const tip1 = await average(['tip'], () => { const a = once({ w: 0, t: 3 }, (b) => b.buy('NAPP', b.cash)), z = once({ w: 0, t: 14.6 }, (b) => b.sell('NAPP', 1)); return (...x) => { a(...x); z(...x); }; }, 0);
  assert.ok(mean(tip1) > 1.4, `Nappr tip ${mean(tip1)}`);
  const chase = await average(['refuse'], () => once({ w: 0, t: 16 }, (b) => b.buy('NAPP', b.cash)), 0);
  assert.ok(mean(chase) < 0.85, `chasing Nappr ${mean(chase)}`);
  const put = await average(['tip', 'sign', 'steal', 'pocket'], () => once({ w: 1, t: 4 }, (b) => b.option('AIRR', 'put', b.cash)), 1);
  assert.ok(mean(put) > 5 && Math.min(...put) > 2, `memo put ${mean(put)}`);
  const wrong = await average(['tip', 'sign', 'steal', 'shred'], () => once({ w: 1, t: 4 }, (b) => b.option('AIRR', 'put', b.cash)), 1);
  assert.ok(mean(wrong) < 0.3, `put after shredding ${mean(wrong)}`);
  const second = await average(['ask'], () => once({ w: 2, t: 18 }, (b) => b.buy('GORG', b.cash)), 2);
  const first = await average(['refuse'], () => once({ w: 2, t: 9 }, (b) => b.buy('GORG', b.cash)), 2);
  assert.ok(mean(second) > 1.6, `second dip ${mean(second)}`);
  assert.ok(mean(first) < 1.15, `first dip ${mean(first)}`);
  console.log('# multiples:', Object.entries({ tip1, chase, put, wrong, second, first }).map(([k, v]) => `${k} ${mean(v).toFixed(2)}`).join(', '));
});

test('random trading through the whole act is close to break-even', async () => {
  const out = [];
  for (let seed = 1; seed <= 300; seed++) {
    const rng = makeRng(seed + 999); const log = await play({
      seed, pick: () => 'timeout',
      trade: (b, m, q, w, t) => {
        if (Math.round(t * 5) % 25) return;
        const sym = m.syms[Math.floor(rng() * 4)], r = rng();
        if (r < 0.35) b.buy(sym, b.cash * 0.25); else if (r < 0.6) b.sell(sym, 1); else b.option(sym, r < 0.8 ? 'call' : 'put', b.cash * 0.1);
      },
    });
    out.push(...log.profits);
  }
  console.log('# blind window multiple', mean(out).toFixed(3));
  assert.ok(mean(out) > 0.85 && mean(out) < 1.2, `${mean(out)}`);
});

test('insider trading raises Heat, and Heat has consequences', async () => {
  const bet = () => once({ w: 1, t: 3 }, (b) => b.option('AIRR', 'put', b.cash / 2));
  const path = ['refuse', 'sign', 'steal', 'pocket', 'lie', 'laugh', 'kevin'];
  const clean = await play({ pick: script(...path) }), dirty = await play({ pick: script(...path), trade: bet() });
  assert.ok(clean.said.includes('h11') && dirty.said.includes('h01') && dirty.said.includes('h10'));
  assert.equal(clean.end.id, 'shark'); assert.equal(dirty.end.id, 'scapegoat');
  const late = await play({ pick: script(...path), trade: once({ w: 1, t: 16 }, (b) => b.option('AIRR', 'put', 10)) });
  assert.ok(!late.said.includes('h01'), 'betting after the news is legal');
});

test('a minigame score pays Clout, and none is fine', async () => {
  const a = await play({ pick: () => 'timeout' }), b = await play({ pick: () => 'timeout', minigame: 1 }), c = await play({ pick: () => 'timeout', minigame: NaN });
  assert.equal(b.state.clout - a.state.clout, 20); assert.equal(c.state.clout, a.state.clout);
});

test('losing everything never leaves a dead trading window', async () => {
  const log = await play({ pick: () => 'timeout', trade: (b) => { b.cash = 0; b.positions = {}; b.options = []; } });
  assert.equal(log.news.filter((n) => /lends you/.test(n.text)).length, 2);
});

test('cinematic: the script has the eight shots of the design, in order', async () => {
  const { SCRIPT } = await import('../js/cine/script.js');
  const design = { 's01-coin': 20, 's02-city': 22, 's03-air': 24, 's04-factory': 24, 's05-boardroom': 28, 's06-line': 20, 's07-descent': 24, 's08-you': 18 };
  assert.deepEqual(Object.keys(SCRIPT), Object.keys(design));
  assert.equal(Object.values(design).reduce((a, b) => a + b), 180);
  const ids = new Set(byId);
  for (const [shot, lines] of Object.entries(SCRIPT)) {
    let t = 0;
    for (const l of lines) { assert.ok(l.at >= t && l.at < design[shot], l.id); t = l.at; assert.ok(!ids.has(l.id), `voice id used twice: ${l.id}`); ids.add(l.id); }
  }
});

const shotsFile = new URL('../js/cine/shots/index.js', import.meta.url);
test('cinematic: the shots add up to 180 seconds', { skip: !existsSync(shotsFile) && 'shots not built yet' }, async () => {
  // Node has no import map, so point 'three' at the vendored copy.
  const three = new URL('../vendor/three/', import.meta.url).href;
  register('data:text/javascript,' + encodeURIComponent(`export const resolve = (s, c, next) => next(
    s === 'three' ? '${three}three.module.js' : s.startsWith('three/addons/') ? '${three}addons/' + s.slice(13) : s, c);`));
  const mod = await import(shotsFile);
  const { SCRIPT } = await import('../js/cine/script.js');
  const shots = Array.isArray(mod.SHOTS) ? mod.SHOTS : Object.values(mod.SHOTS);
  assert.deepEqual(shots.map((s) => s.id), Object.keys(SCRIPT));
  assert.equal(shots.reduce((a, s) => a + s.dur, 0), 180);
});
