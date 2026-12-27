// The player's money: cash, shares, and 15-second options. Attach a market once: new Book(100, market) or book.attach(market).
// Orders never throw. They return { ok: true, ... } or { ok: false, reason } with a reason short enough to show.
export const OPTION_SECONDS = 15;
export const MAX_MULTIPLE = 4;      // the most an option can pay, as a multiple of the stake
const EDGE = 0.88;                  // average payback of a blind option: about 5% goes to the house
const no = (reason) => ({ ok: false, reason });

export class Book {
  constructor(cash = 100, market = null) {
    this.cash = cash;
    this.positions = {};            // sym -> { qty, cost }  (cost = dollars paid for what is still held)
    this.options = [];              // { id, sym, kind, stake, strike, leverage, bought, expires }
    this.log = [];                  // everything that happened: { type: 'buy'|'sell'|'option'|'settle', t, sym, ... }
    this.limit = null; this.used = 0;   // an intern account: at most `limit` dollars may be put in play until open() is called again
    this._id = 0; this._subs = new Set();
    if (market) this.attach(market);
  }

  /** A new trading session, with a limit in dollars or none. */
  open(limit = null) { this.limit = limit; this.used = 0; }
  /** What can still be put in play. */
  get left() { return this.limit === null ? this.cash : Math.max(0, Math.min(this.cash, this.limit - this.used)); }

  /** What a saved run keeps. The log isn't needed: every trading window only reads its own. */
  toJSON() { const { cash, positions, options, limit, used } = this; return { cash, positions, options, limit, used }; }
  /** A book from toJSON(), following `market`, or null if it's no good. */
  static from(d, market) {
    const ok = (...a) => a.every((v) => Number.isFinite(v) && v >= 0), known = (sym) => market?.syms.includes(sym);
    if (!d || !ok(d.cash, d.used) || !(d.limit === null || ok(d.limit)) || !d.positions || typeof d.positions !== 'object' || !Array.isArray(d.options)) return null;
    if (!Object.entries(d.positions).every(([sym, p]) => known(sym) && ok(p?.qty, p?.cost))) return null;
    if (!d.options.every((o) => known(o?.sym) && ['call', 'put'].includes(o.kind) && ok(o.id, o.stake, o.strike, o.leverage, o.bought, o.expires) && o.strike > 0)) return null;
    const b = new Book(d.cash, market); Object.assign(b, { positions: d.positions, options: d.options, limit: d.limit, used: d.used, _id: Math.max(0, ...d.options.map((o) => o.id)) }); return b;
  }

  /** Follow this market. Options settle themselves as it ticks. */
  attach(market) {
    if (this.market === market) return this;
    this._off?.();
    this.market = market;
    this._off = market.onTick(() => this._settle());
    return this;
  }
  /** fn(entry) for every log entry; use it for win and lose effects. Returns an unsubscribe function. */
  on(fn) { this._subs.add(fn); return () => this._subs.delete(fn); }

  buy(sym, dollars) {
    const bad = this._check(sym, dollars); if (bad) return bad;
    const spend = Math.min(dollars, this.left), price = this.market.price(sym), qty = spend / price;
    this.cash -= spend; this.used += spend;
    const p = (this.positions[sym] ||= { qty: 0, cost: 0 });
    p.qty += qty; p.cost += spend;
    return this._note({ type: 'buy', sym, qty, price, dollars: spend });
  }

  /** Sell a fraction (0..1) of what you hold. */
  sell(sym, fraction = 1) {
    if (!this.market) return no('Market is closed');
    const p = this.positions[sym];
    if (!p) return no('You own none of that');
    if (!(fraction > 0)) return no('Nothing to sell');
    const f = Math.min(1, fraction), qty = p.qty * f, price = this.market.price(sym);
    const dollars = qty * price, cost = p.cost * f;
    this.cash += dollars;
    if (f > 0.9999) delete this.positions[sym]; else { p.qty -= qty; p.cost -= cost; }
    return this._note({ type: 'sell', sym, qty, price, dollars, profit: dollars - cost });
  }

  /** What an option bought now would pay per $1 for each 1% move the right way (before the cap). */
  leverage(sym) { return EDGE / (0.4 * this.market.sigma(sym, OPTION_SECONDS)); }

  option(sym, kind, dollars) {
    if (kind !== 'call' && kind !== 'put') return no('Pick CALL or PUT');
    const bad = this._check(sym, dollars); if (bad) return bad;
    const stake = Math.min(dollars, this.left), t = this.market.time;
    this.cash -= stake; this.used += stake;
    const o = { id: ++this._id, sym, kind, stake, strike: this.market.price(sym), leverage: this.leverage(sym), bought: t, expires: t + OPTION_SECONDS };
    this.options.push(o);
    return this._note({ type: 'option', sym, kind, dollars: stake, price: o.strike, option: o });
  }

  /** Dollars an option pays if it expired at `price`. Never negative, so the stake is the most you can lose. */
  payoff(o, price = this.market.price(o.sym)) {
    const move = (price / o.strike - 1) * (o.kind === 'call' ? 1 : -1);
    return o.stake * Math.min(MAX_MULTIPLE, Math.max(0, move * o.leverage));
  }
  /** What an open option is worth now: its payoff so far, or the time left in it, whichever is more. */
  value(o, market = this.market) {
    return Math.max(this.payoff(o, market.price(o.sym)), o.stake * Math.max(0, (o.expires - market.time) / OPTION_SECONDS));
  }
  /** Cash plus everything you hold at today's price. */
  net(market = this.market) {
    let total = this.cash;
    if (!market) return total;
    for (const sym in this.positions) total += this.positions[sym].qty * market.price(sym);
    for (const o of this.options) total += this.value(o, market);
    return total;
  }
  /** Turn everything into cash at current value (used at the end of the act). */
  closeAll() {
    this.cash = this.net();
    this.positions = {}; this.options = [];
    return this.cash;
  }

  _check(sym, dollars) {
    if (!this.market) return no('Market is closed');
    if (!this.market.syms.includes(sym)) return no('No such stock');
    if (!Number.isFinite(dollars) || dollars <= 0) return no('Enter an amount');
    if (this.cash < 0.01) return no('No cash left');
    if (this.limit !== null && this.limit - this.used < 0.01) return no(`Intern account. $${this.limit} a session.`);
    if (dollars > this.cash + 0.01) return no('Not enough cash');
    return null;
  }
  _settle() {
    const now = this.market.time;
    if (!this.options.some((o) => o.expires <= now + 1e-9)) return;
    const due = this.options.filter((o) => o.expires <= now + 1e-9);
    this.options = this.options.filter((o) => !due.includes(o));
    for (const o of due) {
      const paid = this.payoff(o);
      this.cash += paid;
      this._note({ type: 'settle', sym: o.sym, kind: o.kind, dollars: paid, profit: paid - o.stake, option: o });
    }
  }
  _note(entry) {
    entry.t = this.market.time;
    this.log.push(entry);
    for (const fn of [...this._subs]) fn(entry);
    return { ok: true, ...entry };
  }
}
