import test from 'node:test';
import assert from 'node:assert/strict';
import { play, ACT1 } from './helpers.mjs';
import { pack, unpack } from '../js/sim/save.js';
import { Market } from '../js/sim/market.js';
import { Book } from '../js/sim/book.js';
import { createState } from '../js/sim/state.js';

const how = {
  tick: false, pick: (o) => o.find((x) => !x.locked).id, place: () => 'shoe',
  work: (slot, { round, kit }) => (slot === 'sort' ? { right: 25, points: 23, bells: 1, tipped: 0, pocketed: round < 3 && kit.steal({ 1: 'peach', 2: 'packet' }[round]) ? [{ 1: 'peach', 2: 'packet' }[round]] : [] } : slot === 'nerve' ? { amount: 12, caught: false } : 0.8),
  shop: ({ id, kit }) => { kit.buy(id === 'hatch' ? 'lanyard' : 'rucksack'); }, trade: (b) => { b.buy('GORG', 10); b.option('AIRR', 'put', 10); },
};
const facts = ({ state, book }) => JSON.parse(JSON.stringify({ state, cash: Math.round(book.cash * 100), held: book.positions, options: book.options }));

test('closing the page at any scene and carrying on comes out the same as never stopping', async () => {
  const saves = [], whole = await play({ ...how, onSave: (x) => saves.push([x.beat, pack(x), facts(x)]) });
  assert.deepEqual(saves.map((x) => x[0]), ACT1.beats.map((b) => b.id));
  assert.ok(saves.some(([, , f]) => f.options.length), 'at least one save has a bet still open');
  for (const [beat, text, was] of saves) {
    const run = unpack(text, ACT1); assert.ok(run, beat); assert.deepEqual(facts(run), was, beat);
    const rest = await play({ ...how, run });
    assert.equal(rest.saves[0], beat); assert.deepEqual(facts(rest), facts(whole), beat); assert.equal(rest.end.id, whole.end.id);
  }
});

test('a price that was about to move still moves, and an open bet still pays', () => {
  const m = new Market(4), b = new Book(100, m); b.option('AIRR', 'put', 30); m.later(6, 'AIRR', -40, 2); m.step(2);
  const run = unpack(pack({ beat: 'door', seed: 4, state: createState(), market: m, book: b }), ACT1);
  assert.equal(run.market.time, m.time); assert.ok(Math.abs(run.market.price('AIRR') - m.price('AIRR')) < 1e-9); assert.equal(run.market.history('AIRR').length, m.history('AIRR').length);
  run.market.step(20); assert.equal(run.book.options.length, 0); assert.ok(run.book.cash > 150, `${run.book.cash}`);
});

test('an old or broken save is ignored', () => {
  const good = JSON.parse(pack({ beat: 'gorge', seed: 1, state: createState(), market: new Market(1), book: new Book(70) }));
  assert.ok(unpack(JSON.stringify(good), ACT1));
  for (const t of [null, undefined, '', 'null', '{', '[]', '7', '{"v":1}', JSON.stringify(good).slice(0, -40)]) assert.equal(unpack(t, ACT1), null, String(t).slice(0, 20));
  const bad = { version: (d) => { d.v = 0; }, 'no version': (d) => { delete d.v; }, scene: (d) => { d.beat = 'boardroom'; }, cash: (d) => { d.book.cash = null; }, debt: (d) => { d.book.cash = -5; }, state: (d) => { delete d.state; }, soul: (d) => { d.state.soul = 'x'; }, tally: (d) => { delete d.state.tally; },
    bag: (d) => { d.state.bag.pockets = ['gun', null, null, null]; }, pockets: (d) => { d.state.bag.pockets = [null]; }, stock: (d) => { d.book.positions.NOPE = { qty: 1, cost: 1 }; }, market: (d) => { delete d.market.s.AIRR; }, price: (d) => { d.market.s.AIRR.x = null; }, candle: (d) => { d.market.s.AIRR.candles[0] = [1]; }, coming: (d) => { d.market.coming = [[3, 'NOPE', 5, 2]]; } };
  for (const [name, spoil] of Object.entries(bad)) { const d = structuredClone(good); spoil(d); assert.equal(unpack(JSON.stringify(d), ACT1), null, name); }
});
