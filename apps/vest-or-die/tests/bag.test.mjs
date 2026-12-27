import test from 'node:test';
import assert from 'node:assert/strict';
import { Bag, searched } from '../js/sim/bag.js';
import { Kit } from '../js/sim/kit.js';
import { ITEMS, SHOPS } from '../js/content/items.js';
import { createState } from '../js/sim/state.js';
import { play } from './helpers.mjs';

const kit = (cash = 70, rng) => new Kit({ state: createState(), book: { cash }, rng });
const fill = (k, ...ids) => { ids.forEach((id) => k.bag.add(id)); return k; };

test('things go where they fit, and full places swap', () => {
  const { bag: B } = fill(kit(), 'sandwich', 'watch', 'cuff');
  assert.equal(B.move(0, 'shoe'), ITEMS.sandwich.small ?? false);
  assert.equal(B.move(1, 'shoe'), true); assert.equal(B.at('shoe'), 'watch'); assert.equal(B.at(1), null);
  assert.equal(B.move(2, 'worn'), false);
  assert.equal(B.move(0, 2), true); assert.deepEqual([B.at(0), B.at(2)], ['cuff', 'sandwich']);
  assert.equal(B.holds('watch'), false, 'the shoe is out of reach'); assert.equal(B.has('watch'), true);
});

test('a full bag refuses, and the rucksack is two more pockets', () => {
  const k = fill(kit(500), 'sandwich', 'peach', 'cuff', 'glue');
  assert.equal(k.bag.add('stamp'), null); assert.equal(k.steal('stamp'), false);
  assert.equal(k.cannotBuy('stamp'), 'Nowhere to put it'); assert.equal(k.buy('rucksack'), true);
  assert.equal(k.bag.data.pockets.length, 6); assert.equal(k.cannotBuy('rucksack'), 'You have one'); assert.equal(k.steal('stamp'), true);
});

test('she looks in one pocket and one more for every 25 Heat, and never the shoe', () => {
  assert.deepEqual([0, 24, 25, 50, 75, 100].map((h) => searched(h)), [1, 1, 2, 3, 4, 4]);
  const { bag: B } = fill(kit(), 'sandwich', 'cuff', 'recall');
  assert.equal(B.search(0).found, null); assert.deepEqual(B.search(25).found, { id: 'cuff', at: 1 });
  B.move(1, 3); assert.deepEqual(B.search(50).found, { id: 'recall', at: 2 });
  const w = fill(kit(), 'watch').bag; assert.deepEqual([w.search(0).found, w.search(0).alarm], [null, true]);
  w.move(0, 'shoe'); assert.equal(w.search(100).alarm, false);
});

test('buying takes the price once, wears what is worn, and never goes below zero', () => {
  for (const id of new Set([...SHOPS.hatch.goods, ...SHOPS.coat.goods])) {
    const poor = kit(ITEMS[id].buy - 1); assert.equal(poor.buy(id), false); assert.equal(poor.cash, ITEMS[id].buy - 1);
    const k = kit(ITEMS[id].buy); assert.equal(k.buy(id), true); assert.equal(k.cash, 0); assert.equal(k.buy(id), false);
    if (ITEMS[id].worn) assert.equal(k.bag.at('worn'), id);
  }
  const k = kit(100); assert.equal(k.limit, 30); k.buy('lanyard'); assert.equal(k.limit, 60); assert.equal(k.clout, k.state.clout + 15);
});

test('the coat pays, the hatch does not, and nobody buys the watch in the coat', () => {
  const k = fill(kit(0), 'peach', 'watch');
  assert.equal(k.offer(0, 'hatch'), 0); const p = k.offer(0, 'coat'); assert.ok(p > 0);
  assert.equal(k.sell(0, 'coat'), p); assert.equal(k.cash, p); assert.equal(k.bag.at(0), null); assert.equal(k.offer(1, 'coat'), 0);
});

test('nothing you can buy sells for more than it cost', () => {
  for (const id of [...SHOPS.hatch.goods, ...SHOPS.coat.goods]) assert.ok((ITEMS[id].sell || 0) <= ITEMS[id].buy, id);
});

test('the chapter ends whatever is in the bag', async () => {
  const ids = Object.keys(ITEMS).filter((x) => x !== 'rucksack');
  for (let i = 0; i < ids.length; i++) {
    const log = await play({ seed: i + 1, tick: false, pick: (o) => (o.find((x) => !x.locked) || o[0]).id, setup: (s, b) => { b.cash = i % 2 ? 70 : 0; s.bag.pockets = [0, 1, 2, 3].map((n) => ids[(i + n) % ids.length]); } });
    assert.ok(log.end, ids[i]);
  }
});
