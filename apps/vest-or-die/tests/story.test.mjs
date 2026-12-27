import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { readFileSync } from 'node:fs';
import { play, CHOICES, ACT1, LINES, words } from './helpers.mjs';

const byId = new Set(LINES.map((l) => l.id));
const heard = (log, id) => log.said.includes(id), saw = (log, re) => log.said.some((x) => re.test(x));
const SWEARING = /fuck|bastard|shit|sod\b/i;
// picks by choice id: { sandwich: 'gave', kevin: 'paid' }. Anything not named takes the last open answer.
const by = (want = {}) => (options, n, q) => { const open = options.filter((o) => !o.locked); return open.find((o) => o.id === want[q.id])?.id ?? open.at(-1).id; };
const steal = (slot, { round, kit }) => { if (slot !== 'sort') return null; const id = { 1: 'peach', 2: 'packet', 3: 'letter' }[round], ok = kit.steal(id); return { right: 29, points: 29, bells: 1, tipped: round > 1 ? 1 : 0, pocketed: ok ? [id] : [] }; };

test('dialogue fits the phone, and is the GDD word for word', () => {
  const gdd = readFileSync(new URL('../GDD.md', import.meta.url), 'utf8').replace(/[“”]/g, '"');
  assert.equal(byId.size, LINES.length);
  for (const l of LINES) {
    assert.ok(['dolores', 'brenda', 'kevin', 'gorge', 'hr9000', 'eddie', 'phone', 'voice'].includes(l.who), l.id);
    assert.ok(['neutral', 'smug', 'angry', 'happy', 'scared', 'sad', 'shock'].includes(l.mood), l.id);
    assert.ok(words(l.text) <= 27, `${l.id} has ${words(l.text)} words`);
    assert.ok(gdd.includes(l.text.replace(/[“”]/g, '"')), l.id);
  }
});

test('every choice has an answer that needs nothing', () => {
  for (const c of CHOICES) assert.ok(c.options.some((o) => !o.item && !o.cost && !o.clout && o.soulMax === undefined && !o.hide && !o.open), c.id);
});

// Two walks through every path of choices: with nothing at all, and with everything on you.
const walk = async (rich, each) => {
  const pending = [[]]; let paths = 0;
  while (pending.length) {
    const path = pending.pop();
    const log = await play({
      tick: false, cash: rich ? 2000 : 0, setup: rich ? undefined : (s) => { s.clout = 0; },
      work: rich ? steal : (slot) => (slot === 'sort' ? { right: 0, points: -9, bells: 0, tipped: 0, pocketed: [] } : slot === 'nerve' ? { amount: 0, caught: true } : 0),
      shop: ({ id, kit }) => { if (rich && id === 'coat') ['rucksack', 'glue', 'stamp', 'flask'].forEach((x) => kit.buy(x)); },
      place: ({ kit }) => (rich ? 'shoe' : kit.bag.room() ? undefined : 'left'), search: () => (rich ? { flask: true } : {}),
      trade: rich ? (b) => b.option('AIRR', 'call', 1) : undefined,
      pick(options, n, q, state, book) {
        if (!rich) book.cash = 0;
        for (const o of options) assert.ok(words(o.label) <= 6 && words(o.hint || '-') <= 13, o.hint);
        if (path.length === n) { const ids = options.filter((o) => !o.locked).map((o) => o.id); assert.ok(ids.length); for (const id of ids.slice(1)) pending.push([...path, id]); path.push(ids[0]); }
        return path[n];
      },
    });
    paths++; each(log);
  }
  return paths;
};
test('every path, with nothing or with everything, reaches the last lift', { timeout: 280000 }, async () => {
  const lines = new Set(), ends = new Set();
  const each = (rich) => (log) => {
    const voiced = log.said.filter((x) => byId.has(x)); voiced.forEach((x) => lines.add(x));
    assert.equal(voiced.at(-1), 'd_ten'); assert.equal(log.said.at(-1), 'Three.');
    const free = voiced.indexOf('h_free');
    if (free > 0) for (const id of voiced.slice(free + 1)) if (id.startsWith('k_')) assert.doesNotMatch(LINES.find((l) => l.id === id).text, SWEARING, id);
    const F = log.state.flags; ends.add(log.end.id);
    assert.equal(log.end.id, `${F.won ? 'won' : 'family'}-${F.kevin === 'nights' ? 'nights' : 'kept'}`);
    for (const k of ['kin', 'recall', 'told', 'coffee', 'cuff', 'kevin', 'watch']) assert.ok(F[k], `chapter two needs ${k}`);
    assert.equal(F.short, !rich); if (!rich) assert.match(log.end.verdict, /owing \$\d+/);
    for (const k of ['cash', 'clout', 'heat', 'soul']) assert.ok(log.end.stats[k] >= 0, k);
  };
  const n = [await walk(false, each(false)), await walk(true, each(true))]; console.log('# paths, nothing and everything', ...n);
  assert.ok(ends.has('family-nights') && ends.has('won-nights') && ends.has('won-kept'));
});

test('every line can be heard by somebody', async () => {
  const lines = new Set(), add = (log) => log.said.forEach((x) => lines.add(x));
  const rich = { cash: 2000, work: steal };
  add(await play({ ...rich, pick: by({ sandwich: 'gave', kin: 'yes', gorge: 'peach', cuff: 'returned', told: 'yes', coffee: 'split', kevin: 'nights' }), tap: (l) => (/peach/.test(l[0]) ? 1 : 0), shop: ({ kit }) => { kit.buy('cert'); kit.buy('can'); }, search: () => ({}), trade: (b, m, q, w, t) => { if (t === 1) b.option(q.focus, 'put', 30); } }));
  add(await play({ ...rich, pick: by({ sandwich: 'gave', gorge: 'desk', cuff: 'kept', kin: 'no', tin: 'hand', kevin: 'paid', voicemail: 'hear', told: 'no' }), setup: (s) => { s.clout = 60; }, tap: () => 0, place: () => 'worn', shop: ({ kit }) => { if (kit.bag.has('watch')) kit.buy('glue'); }, work: (s, o, st) => (s === 'nerve' ? { amount: 9, caught: true } : steal(s, o, st)), search: ({ kit }) => { const p = kit.bag.find('cuff'); if (p !== null) { kit.bag.drop(p); return { planted: 'cuff' }; } } }));
  add(await play({ ...rich, pick: by({ sandwich: 'kept', gorge: 'sandwich', kevin: 'lent' }), setup: (s) => { s.soul = 20; } }));
  add(await play({ cash: 100, pick: by({ sandwich: 'kept', kevin: 'bought', coffee: 'took' }), work: () => 0 }));
  add(await play({ cash: 0, pick: by({ sandwich: 'kept', kevin: 'nights' }) }));
  const quiet = new Set(['k_lovely', 'k_shit', 'k_fruit', 'k_hey', 'h_mistake', 'd_notthat']);    // said inside the work and the shop
  assert.deepEqual([...byId].filter((id) => !lines.has(id) && !quiet.has(id)), []);
});

test('the count: draws go to you, Clout is chalked on, and Kevin keeps 88 if you leave him be', async () => {
  const run = (points, o = {}) => play({ pick: by({ coffee: 'took', gorge: 'nothing', cuff: 'left', recall: 'lost', kevin: 'nights', tin: 'leave' }), work: (s, { round }) => (s === 'sort' ? { right: 0, points: points[round - 1], bells: 0, tipped: 0, pocketed: [] } : 0), search: () => ({}), ...o });
  let log = await run([22, 33, 32]); assert.equal(log.state.tally.kevin, 88); assert.equal(log.state.tally.you, 88); assert.ok(log.state.flags.won);  // 87 + 1 for 13 Clout
  log = await run([22, 32, 32]); assert.ok(!log.state.flags.won); assert.ok(heard(log, 'h_first'));
});

test('the bill can always be settled or becomes debt', async () => {
  for (const cash of [0, 60, 119, 121, 140, 400]) for (const watch of [0, 1]) {
    const log = await play({ cash, pick: by({ kevin: 'nights', kin: 'no', voicemail: 'over' }), tap: (l) => (l[0] === 'Sell it' ? watch : 0), place: () => 'shoe', shop: ({ id, kit }) => { if (id === 'scrap') for (const p of kit.bag.places) kit.sell(p, 'scrap'); } });
    const F = log.state.flags, had = log.book.cash; assert.ok(had >= 0);
    assert.equal(F.short, F.debt > 0); if (F.short) assert.ok(had < 1 && heard(log, 'h_already1')); assert.ok(F.debt <= 140);
  }
});

test('the post is the news: AIRR and NAPP go where you were told', async () => {
  for (const [recall, sign] of [['sent', -1], ['lost', 1]]) {
    let ok = 0;
    for (let seed = 1; seed <= 20; seed++) { const at = {}; await play({ seed, pick: by({ recall }), trade(b, m, q, w, t) { (at[w] ||= [m.price(q.focus)])[1] = m.price(q.focus); } }); if (Math.sign(at[0][1] - at[0][0]) === sign && at[1][1] > at[1][0]) ok++; }
    assert.ok(ok >= 19, `${recall} ${ok}`);
  }
});

test('an informed bet at the limit makes $90 a session, $180 in the gold lanyard; a wrong one costs the stake', async () => {
  for (const [gold, right, want] of [[0, 1, 180], [1, 1, 360], [0, 0, -60]]) {
    let sum = 0; const N = 40;
    for (let seed = 1; seed <= N; seed++) {
      let before; const log = await play({ seed, cash: 300, pick: by({ recall: 'sent' }), shop: ({ id, kit }) => { if (gold && id === 'hatch') kit.buy('lanyard'); }, search: () => ({}),
        trade(b, m, q, w, t) { if (!w && !t) before = 0; if (t === 1) { const k = (w === 0) === !!right ? 'put' : 'call'; assert.ok(b.option(q.focus, k, 500 > b.cash ? b.cash : 100).ok); assert.equal(b.used, gold ? 60 : 30); assert.match(b.buy(q.focus, 5).reason, /Intern account/); } } });
      sum += log.book.log.filter((e) => e.type === 'settle').reduce((a, e) => a + e.profit, 0) / N; void before;
    }
    assert.ok(Math.abs(sum - want) < 25, `${gold} ${right}: ${sum}`);
  }
});

test('a broke trader is lent $20, and it goes on the bill', async () => {
  const log = await play({ cash: 0, pick: by({ kin: 'no' }), work: (x) => (x === 'sort' ? { right: 0, points: 0, bells: 0, tipped: 0, pocketed: [] } : 0) });
  assert.ok(log.state.loan >= 20 && log.news.some((n) => /lends you \$20/.test(n.text)) && saw(log, /Loan, from your friends/));
});

test('each scene is a place to carry on from', async () => {
  for (const b of ACT1.beats) { const log = await play({ from: b.id, tick: false, pick: by() }); assert.ok(log.end, b.id); assert.equal(log.saves[0], b.id); }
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
