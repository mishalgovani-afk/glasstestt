import test from 'node:test';
import assert from 'node:assert/strict';
import { Nerve, take, MOST, GOES } from '../js/sim/nerve.js';
import { makeRng } from '../js/sim/state.js';

const DT = 1 / 60;
// Somebody who starts `start` s after she turns away, and lets go `react` s after her shoulders move, or after `hold` s if that's sooner.
function run(seed, { react = 0.3, start = 0.3, hold = 99, warn } = {}) {
  const G = new Nerve({ rng: makeRng(seed), warn }), gaps = []; let since = start, warned = -1, t = 0, back = 0, w = 0;
  G.grab();
  while (!G.done && t < 120) {
    const e = G.tick(DT); t += DT;
    if (e === 'warn') { warned = 0; w = t; } if (e === 'look') gaps.push([t - back, t - w]); if (e === 'away') { back = t; since = 0; warned = -1; }
    if (e === 'full') G.release();
    if (warned >= 0) warned += DT; since += DT;
    if (G.holding && (warned >= react || G.held >= hold)) G.release(); else if (!G.holding && G.at === 'away' && since >= start) G.grab();
  }
  return { ...G.result(), gaps, G };
}
const mean = (o) => { let s = 0; for (let i = 1; i <= 200; i++) s += run(i, o).amount; return s / 200; };

test('looks come 2 to 4.5 seconds apart, and the shoulders always move first', () => {
  for (let s = 1; s <= 40; s++) for (const [warn, W] of [[undefined, 0.5], [1, 1]]) for (const [gap, w] of run(s, { warn, hold: 0.7 }).gaps) { assert.ok(gap > 1.95 && gap < 4.6, gap); assert.ok(Math.abs(w - W) < 0.04, w); }
});
test('letting go in time keeps it; holding on loses that go and ends it', () => {
  for (let s = 1; s <= 60; s++) {
    const ok = run(s); assert.ok(!ok.caught && ok.amount <= MOST);
    const slow = run(s, { react: 0.75 }); if (slow.amount < MOST) assert.ok(slow.caught); assert.ok(!run(s, { react: 0.75, warn: 1 }).caught);
    assert.equal(slow.caught && slow.G.goes === GOES - 1 ? slow.amount : 0, 0);
  }
});
test('nerve pays: about $30 for a good one, a few dollars for a careful one', () => {
  const good = mean(), timid = mean({ hold: 1 }); console.log('# the tin', good, timid); assert.ok(good > 26 && good < 36, good); assert.ok(timid < 9, timid); assert.ok(take(3) > 3 * take(1));
});
test('nothing moves before the first go, and you can walk away', () => {
  const G = new Nerve({ rng: () => 0 }); for (let i = 0; i < 600; i++) assert.equal(G.tick(DT), null); G.stop(); assert.deepEqual(G.result(), { amount: 0, caught: false }); assert.equal(G.grab(), false);
});
