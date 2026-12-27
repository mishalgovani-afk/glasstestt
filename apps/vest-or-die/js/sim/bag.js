// The bag: one thing worn, one in the shoe, four pockets (six with the rucksack). Pure rules, no screen.
// A place is 'worn', 'shoe' or a pocket number. `data` is plain, so it can be saved: { worn, shoe, pockets: [id | null] }.
import { ITEMS } from '../content/items.js';

export const createBag = () => ({ worn: null, shoe: null, pockets: [null, null, null, null] });
/** Pockets she looks in: one, plus one for every 25 Heat. */
export const searched = (heat, pockets = 4) => Math.min(pockets, 1 + Math.floor(heat / 25));

export class Bag {
  constructor(data = createBag()) { this.data = data; }
  get places() { return [...this.data.pockets.keys(), 'worn', 'shoe']; }
  at(place) { return (typeof place === 'number' ? this.data.pockets[place] : this.data[place]) ?? null; }
  _put(place, id) { if (typeof place === 'number') this.data.pockets[place] = id; else this.data[place] = id; }
  find(id) { return this.places.find((p) => this.at(p) === id) ?? null; }
  has(id) { return this.find(id) !== null; }
  worn(id) { return this.data.worn === id; }
  /** In reach: anywhere but the shoe. */
  holds(id) { const p = this.find(id); return p !== null && p !== 'shoe'; }
  room() { return this.data.pockets.filter((x) => !x).length; }
  fits(id, place) {
    const it = ITEMS[id]; if (!it) return false;
    if (place === 'worn') return it.worn || id === 'watch';
    if (place === 'shoe') return it.small;
    return Number.isInteger(place) && place >= 0 && place < this.data.pockets.length;
  }
  /** First free pocket. Returns the place, or null if it's full. The rucksack isn't carried in a pocket: it is two. */
  add(id) {
    if (id === 'rucksack') { if (this.data.pockets.length < 6) this.data.pockets.push(null, null); return 'pack'; }
    const i = this.data.pockets.indexOf(null); if (i < 0) return null;
    this.data.pockets[i] = id; return i;
  }
  /** Moves a thing; full places swap. False if either of them won't go. */
  move(from, to) {
    const a = this.at(from), b = this.at(to);
    if (!a || from === to || !this.fits(a, to) || (b && !this.fits(b, from))) return false;
    this._put(to, a); this._put(from, b); return true;
  }
  /** Puts a new thing in a chosen place. Whatever was there is gone. Returns what was lost, or null. */
  place(id, place) { const old = this.at(place); this._put(place, id); return old; }
  drop(place) { const id = this.at(place); if (id) this._put(place, null); return id; }
  remove(id) { const p = this.find(id); if (p !== null) this.drop(p); return p !== null; }
  price(id, rate = 1) { return Math.floor((ITEMS[id]?.sell || 0) * rate); }
  sell(place, rate = 1) { const id = this.at(place), p = id ? this.price(id, rate) : 0; if (p > 0) this.drop(place); return p; }
  /** What she'd find: the first hot thing in the pockets she looks in, then a gold lanyard on somebody she already doubts.
      The watch isn't found, it goes off, so it's reported apart. */
  search(heat) {
    const n = searched(heat, this.data.pockets.length), hot = (id) => id && id !== 'watch' && ITEMS[id].hot;
    let found = null;
    for (let i = 0; i < n && !found; i++) if (hot(this.at(i))) found = { id: this.at(i), at: i };
    if (!found && heat >= 30 && this.worn('lanyard')) found = { id: 'lanyard', at: 'worn' };
    const w = this.find('watch');
    return { pockets: n, found, alarm: w !== null && w !== 'shoe' };
  }
}
