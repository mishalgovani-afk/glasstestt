// A saved run: everything a scene starts from, as plain JSON. pack() makes it, unpack() checks it and gives it back, or null.
// Raise V when a change to the chapter would make an old run wrong; old ones are then ignored.
import { ITEMS } from '../content/items.js';
import { Market } from './market.js';
import { Book } from './book.js';

const V = 1, num = Number.isFinite, obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

export const pack = ({ beat, seed, state, market, book }) => JSON.stringify({ v: V, beat, seed, state, market, book });

const okBag = (b) => obj(b) && [b.worn, b.shoe].every((x) => x === null || ITEMS[x]) && Array.isArray(b.pockets) && [4, 6].includes(b.pockets.length) && b.pockets.every((x) => x === null || ITEMS[x]);
const okState = (s) => obj(s) && [s.clout, s.soul, s.heat, s.loan, s.tally?.you, s.tally?.kevin].every(num) && typeof s.rank === 'string' && obj(s.flags) && Array.isArray(s.choices) && okBag(s.bag);

/** -> { beat, seed, state, market, book } ready to play, or null for anything old, broken or not from this act. */
export function unpack(text, act) {
  try {
    const d = JSON.parse(text);
    if (d?.v !== V || !act.beats.some((b) => b.id === d.beat) || !num(d.seed) || !okState(d.state)) return null;
    const market = Market.from(d.market, d.seed), book = Book.from(d.book, market);
    return market && book && { beat: d.beat, seed: d.seed, state: d.state, market, book };
  } catch { return null; }
}
