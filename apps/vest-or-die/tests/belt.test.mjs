import test from 'node:test';
import assert from 'node:assert/strict';
import { Belt, HOLDS, kevinAdds } from '../js/sim/belt.js';
import { POST, deck } from '../js/content/post.js';
import { makeRng } from '../js/sim/state.js';

const run = (round, pace, seed = 1, take = () => true) => { const b = new Belt({ round, rng: makeRng(seed) }), saw = []; let busy = pace;
  while (!b.done) { b.tick(0.05); assert.ok(b.pile.length <= HOLDS + 3); if ((busy -= 0.05) <= 0 && b.front) { saw.push(b.front.story); b.front.string ? b.pocket(take) : b.send(b.front.goes); busy = pace; } } return { b, saw }; };

test('every label can be read and has one right answer', () => {
  for (const p of [...POST[1], ...POST[2], ...POST[3], ...Object.values(POST.special)]) {
    assert.ok(p.front.split(/\s+/).length <= 5 && p.front.length <= 24, p.front); assert.ok(p.back.length <= 52, p.back);
    const n = /\bNights\b/.test(p.front) || p.red || p.moving, down = /\bB[1-7]\b/.test(p.front), up = /Floor \d/.test(p.front);
    assert.equal(p.goes, n ? 'nights' : down ? 'down' : up ? 'up' : 'nights', p.front); assert.ok(n || down !== up, p.front);
  }
  assert.ok(POST[1].length + POST[2].length + POST[3].length >= 70);
});
test('a round never repeats itself while there is new post', () => { const d = deck(1, makeRng(3)), n = new Set(); for (let i = 0; i < 36; i++) { const c = d.next(); n.add(c.front + c.back); } assert.ok(n.size >= 36); });
test('nobody misses what the story needs, however slow they are', () => {
  for (const [round, ids] of [[1, ['peach']], [2, ['packet']], [3, ['letter']]]) for (const pace of [0.9, 2, 3.4]) for (let s = 1; s < 9; s++) {
    const { b, saw } = run(round, pace, s); for (const id of ids) assert.ok(saw.includes(id), `${id} at ${pace}`); if (round === 2) assert.ok(b.side, 'the recall is on the side'); }
});
test('scoring: right, wrong, ten in a row, and lessons that wait', () => {
  const b = new Belt({ round: 1, rng: makeRng(1) }); b.tick(5); assert.equal(b.left, 45, 'the clock waits for the first two');
  assert.ok(b.send('down').stay); assert.equal(b.send('nights'), null); assert.ok(b.send('up').ok && b.send('down').ok);
  for (let i = 0; i < 60 && b.right < 12; i++) { b.tick(1); if (b.front && !b.front.string) b.send(b.front.goes); else b.pocket(() => true); }
  assert.equal(b.bells, 1); const p = b.points; b.tick(3); b.send(b.front.goes === 'up' ? 'down' : 'up'); assert.equal(b.points, p - 1); assert.equal(b.run, 0);
  assert.equal(b.pocket(() => true).ok, false);
});
test('the pile goes on Kevin at most twice, after fifteen seconds, and never the story', () => {
  const b = new Belt({ round: 2, rng: makeRng(2) }); assert.ok(!b.canTip); b.send('nights'); b.tick(16); assert.ok(b.canTip && b.tip() > 0); b.tick(3); b.tip(); b.tick(3); assert.ok(!b.canTip); assert.equal(b.tipped, 2);
});
test('Kevin: 88 for anybody ordinary, and he keeps up with the quick', () => {
  const all = (f) => [1, 2, 3].reduce((n, r) => n + kevinAdds(r, f), 0); assert.equal(all(0), 88); assert.equal(all(22), 88); assert.ok(all(34) > 110 && all(60) < 130);
});
