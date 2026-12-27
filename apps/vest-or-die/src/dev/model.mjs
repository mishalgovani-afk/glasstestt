// How the sorting race comes out for different thumbs, coffee and kit.  node src/dev/model.mjs [players]
import { Belt, kevinAdds } from '../../js/sim/belt.js';
import { makeRng } from '../../js/sim/state.js';
const N = +process.argv[2] || 600, rng = makeRng(4);
const KIND = { Quick: [1.05, 0.03], Practised: [1.4, 0.05], Average: [1.95, 0.07], Slow: [3.2, 0.14] };     // seconds an item, share wrong
function night([pace, miss], kit) {
  let you = 0, kev = 0, first = 0;
  for (const round of [1, 2, 3]) {
    const b = new Belt({ round, rng }), extra = [0, 0, 0.12, 0.22][round]; let busy = 0.5;
    while (!b.done) {
      b.tick(0.05); if ((busy -= 0.05) > 0 || !b.front) continue;
      const hard = b.front.red || b.front.cross || b.front.moving, read = kit === 'glasses' && round > 1;
      b.send(!b.teach && rng() < miss * (hard ? 2 : 1) * (read ? 0.35 : 1) ? (b.front.goes === 'up' ? 'down' : 'up') : b.front.goes);
      busy = (pace + extra) * (0.7 + 0.6 * rng()) - (kit === 'thumb' && round > 1 ? 0.2 : 0) - (read && hard ? 0.35 : 0);
    }
    if (round === 1) first = b.points; you += b.points; kev += kevinAdds(round, first);
  }
  return [you, kev];
}
for (const [name, k] of Object.entries(KIND)) for (const kit of ['', 'glasses', 'thumb']) {
  const r = Array.from({ length: N }, () => night(k, kit)), mid = (i) => r.map((x) => x[i]).sort((a, b) => a - b)[N >> 1], win = (you, him = 0) => `${Math.round(100 * r.filter(([a, b]) => a + 1 + you >= b + him).length / N)}%`;
  console.log(name.padEnd(10), kit.padEnd(8), 'you', String(mid(0)).padStart(4), ' Kevin', String(mid(1)).padStart(4), ' alone', win(0).padStart(5), ' +5 recall', win(5).padStart(5), ' split coffee (0.8)', win(13, 8).padStart(5), ' all coffee', win(21).padStart(5), ' coffee and one tip', win(21, -5).padStart(5));
}
