// What the player can do with the bag, and what it costs them. The screen calls these; nothing here draws.
import { Bag, searched } from './bag.js';
import { ITEMS, SHOPS } from '../content/items.js';
import { applyStats } from './state.js';

export const BILL = 120;
export class Kit {
  /** onChange(delta): something moved, or a number did. */
  constructor({ state, book, rng = Math.random, onChange = () => {} }) {
    Object.assign(this, { state, book, rng, onChange }); this.bag = new Bag(state.bag); this.items = ITEMS;
  }
  get due() { return BILL + this.state.loan; }
  get cash() { return Math.round(this.book.cash); }
  get limit() { return this.bag.worn('lanyard') ? 60 : 30; }
  get clout() { return Math.min(100, this.state.clout + (this.bag.worn('lanyard') ? 15 : 0)); }
  get searched() { return searched(this.state.heat, this.bag.data.pockets.length); }
  change({ cash = 0, ...stats } = {}) {
    const delta = applyStats(this.state, stats);
    if (cash) { const was = this.book.cash; this.book.cash = Math.max(0, was + cash); delta.cash = this.book.cash - was; }
    this.onChange(delta); return delta;
  }
  move(from, to) { const c = this.clout, ok = this.bag.move(from, to); if (ok) this.onChange(this.clout !== c ? { clout: this.clout - c } : {}); return ok; }
  drop(place) { const c = this.clout, id = this.bag.drop(place); if (id) this.onChange(this.clout !== c ? { clout: this.clout - c } : {}); return id; }
  /** Pinch something out of the post. False if there's nowhere to put it. */
  steal(id) { if (this.bag.add(id) === null) return false; this.change({ heat: 5 }); return true; }
  spend(id) { const ok = this.bag.holds(id) && this.bag.remove(id); if (ok) this.onChange({}); return ok; }
  /** Eat it, open it. Returns the words for what happened, or null. */
  use(place) {
    const id = this.bag.at(place), F = this.state.flags;
    if (place === 'shoe' || !ITEMS[id]?.use) return null;
    this.bag.drop(place);
    if (id === 'sandwich') { F.sandwich = 'ate'; F.fed = true; this.onChange({}); return 'You eat it standing up. It was a good sandwich.'; }
    if (id === 'peach') { F.peach = 'ate'; this.change({ soul: 5 }); return 'It runs down your wrist. You had forgotten there was weather.'; }
    const r = this.rng(), n = r < 0.3 ? 0 : r < 0.8 ? 35 : 90; F.packet = n;
    this.change({ soul: -5, cash: n }); return n ? `$${n}, in small notes, and a name on the front.` : 'A button, and a note: Owed.';
  }
  /** Why not, or null if you can. */
  cannotBuy(id) {
    if (this.bag.has(id) || (id === 'rucksack' && this.bag.data.pockets.length > 4)) return 'You have one';
    if (this.cash < ITEMS[id].buy) return `$${ITEMS[id].buy}. You have $${this.cash}`;
    if (id !== 'rucksack' && !this.bag.room() && !(ITEMS[id].worn && !this.bag.data.worn)) return 'Nowhere to put it';
    return null;
  }
  buy(id) {
    if (this.cannotBuy(id)) return false;
    const c = this.clout, B = this.bag;
    if (ITEMS[id].worn) { if (B.data.worn) B.add(B.data.worn); B.data.worn = id; } else B.add(id);
    (this.state.flags.bought ||= []).push(id);
    const d = this.clout - c; this.book.cash = Math.max(0, this.book.cash - ITEMS[id].buy);
    this.onChange({ cash: -ITEMS[id].buy, ...(d && { clout: d }) }); return true;
  }
  offer(place, shop) { const id = this.bag.at(place); return id ? this.bag.price(id, SHOPS[shop]?.buys || 0) : 0; }
  sell(place, shop) {
    const c = this.clout, id = this.bag.at(place), n = this.bag.sell(place, SHOPS[shop]?.buys || 0); if (!n) return 0;
    (this.state.flags.sold ||= []).push(id); this.book.cash += n; const d = this.clout - c;
    this.onChange({ cash: n, ...(d && { clout: d }) }); return n;
  }
}
