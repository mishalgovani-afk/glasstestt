// The market: four prices, one tick every 0.2 s of game time. Trend + noise + a pull back to an anchor; shocks move
// the anchor and the price together, eased in. Pure and seeded: same seed and same shocks = same prices.
import { TICKERS, SYMS } from '../content/tickers.js';
import { makeRng, clamp } from './state.js';

export const TICK = 0.2;            // seconds per tick
export const CANDLE = 1;            // seconds per candle
const KEEP = 240;                   // candles kept per ticker
const LIMIT = Math.log(40);         // a price stays within 1/40 .. 40x of its opening price
const smooth = (p) => p * p * (3 - 2 * p);

export class Market {
  constructor(seed = 1) {
    this.rng = makeRng(seed);
    this.time = 0;
    this.syms = SYMS;
    this._ticks = 0; this._acc = 0; this._spare = null;
    this._timers = []; this._subs = new Set();
    this._s = {};
    for (const sym of SYMS) {
      const t = TICKERS[sym];
      const s = { open: t.price, vol: t.vol, x: 0, anchor: 0, trend: 0, shocks: [], recent: [0], candles: [], price: t.price };
      s.candles.push({ t: 0, o: t.price, h: t.price, l: t.price, c: t.price });
      this._s[sym] = s;
    }
    this.step(45);                  // some history, so the first chart is not empty
  }

  /** Advance by dt seconds (any size; a long pause is capped at 120 s). */
  step(dt) {
    if (!(dt > 0)) return;
    this._acc += Math.min(dt, 120);
    while (this._acc >= TICK - 1e-9) { this._acc -= TICK; this._tick(); }
  }

  price(sym) { return this._get(sym).price; }
  open(sym) { return this._get(sym).open; }
  /** Percent change over the last `seconds` (at most 20). */
  change(sym, seconds = 10) {
    const s = this._get(sym);
    return (Math.exp(s.x - s.recent[Math.max(0, s.recent.length - 1 - Math.round(seconds / TICK))]) - 1) * 100;
  }
  /** Candles, oldest first: { t, o, h, l, c }, one per second. The last one is still moving. */
  history(sym) { return this._get(sym).candles; }

  /** Move a price by `pct` percent (e.g. -35), eased in over `seconds`. */
  shock(sym, pct, seconds = 3) {
    const s = this._get(sym);
    if (!Number.isFinite(pct)) return;
    const n = Math.max(1, Math.round((Number.isFinite(seconds) ? seconds : 3) / TICK));
    s.shocks.push({ size: Math.log(1 + clamp(pct, -95, 1900) / 100), i: 0, n });
  }

  /** Run fn after `seconds` of market time. Returns a cancel function. */
  after(seconds, fn) {
    const timer = { at: this.time + Math.max(0, seconds), fn };
    this._timers.push(timer);
    return () => { const i = this._timers.indexOf(timer); if (i >= 0) this._timers.splice(i, 1); };
  }
  /** A shock on its way: like after(), but it can be saved. */
  later(seconds, ...shock) { this.after(seconds, () => this.shock(...shock)); this._timers.at(-1).shock = shock; }

  /** What a saved run keeps. Timers that aren't shocks belong to a scene, and go with it. */
  toJSON() {
    const n = (v) => +v.toPrecision(7), s = {};
    for (const [sym, { x, anchor, trend, shocks, recent, candles }] of Object.entries(this._s)) s[sym] = { x, anchor, trend, shocks, recent: recent.map(n), candles: candles.map((c) => [c.t, n(c.o), n(c.h), n(c.l), n(c.c)]) };
    return { ticks: this._ticks, s, coming: this._timers.filter((t) => t.shock).map((t) => [t.at, ...t.shock]) };
  }
  /** A market from toJSON(), or null if it's no good. Prices carry on; what they do next is new. */
  static from(d, seed = 1) {
    const nums = (a, n) => Array.isArray(a) && (n === undefined ? a.length > 0 : a.length === n) && a.every(Number.isFinite);
    if (!Number.isInteger(d?.ticks) || d.ticks < 0 || !Array.isArray(d.coming)) return null;
    const m = new Market(seed + d.ticks); m._ticks = d.ticks; m.time = d.ticks * TICK; m._acc = 0;
    for (const sym of SYMS) {
      const k = d.s?.[sym];
      if (!k || !nums([k.x, k.anchor, k.trend]) || !nums(k.recent) || !Array.isArray(k.shocks) || !k.shocks.every((q) => nums([q?.size, q?.i, q?.n])) || !Array.isArray(k.candles) || !k.candles.length || !k.candles.every((c) => nums(c, 5))) return null;
      Object.assign(m._s[sym], { x: k.x, anchor: k.anchor, trend: k.trend, shocks: k.shocks, recent: k.recent, price: m._s[sym].open * Math.exp(k.x), candles: k.candles.map(([t, o, h, l, c]) => ({ t, o, h, l, c })) });
    }
    for (const [at, sym, ...how] of d.coming) { if (!SYMS.includes(sym) || !nums([at, ...how])) return null; m.later(at - m.time, sym, ...how); }
    return m;
  }

  /** fn(market) after every tick. Returns an unsubscribe function. */
  onTick(fn) { this._subs.add(fn); return () => this._subs.delete(fn); }

  /** Expected size (one standard deviation, log units) of a move over `seconds`, higher right after big moves. */
  sigma(sym, seconds = 15) {
    const s = this._get(sym);
    const calm = s.vol * Math.sqrt(seconds / TICK);
    const r = s.recent, back = Math.min(r.length - 1, 15);
    const burst = Math.abs(s.x - r[r.length - 1 - back]) - 2.5 * s.vol * Math.sqrt(back || 1);
    return calm + Math.max(0, burst) * 0.9;
  }

  _get(sym) {
    const s = this._s[sym];
    if (!s) throw new Error(`Unknown ticker: ${sym}`);
    return s;
  }
  _gauss() {
    if (this._spare !== null) { const v = this._spare; this._spare = null; return v; }
    const r = Math.sqrt(-2 * Math.log(1 - this.rng())), a = 2 * Math.PI * this.rng();
    this._spare = r * Math.sin(a);
    return r * Math.cos(a);
  }
  _tick() {
    this._ticks++;
    this.time = this._ticks * TICK;
    const mood = this._gauss();     // shared by the whole market; DOOM reads it upside down
    for (const sym of SYMS) {
      const s = this._s[sym];
      const sign = sym === 'DOOM' ? -1 : 1;
      let push = 0;
      if (s.shocks.length) {
        for (const k of s.shocks) { push += k.size * (smooth((k.i + 1) / k.n) - smooth(k.i / k.n)); k.i++; }
        s.shocks = s.shocks.filter((k) => k.i < k.n);
      }
      s.trend = s.trend * 0.96 + this._gauss() * s.vol * 0.05;
      s.anchor = clamp((s.anchor + push) * 0.9997, -LIMIT, LIMIT);
      const noise = s.vol * (0.9 * this._gauss() + 0.4 * sign * mood);
      s.x = clamp(s.x + push + s.trend + noise + (s.anchor - s.x) * 0.012, -LIMIT, LIMIT);
      s.price = s.open * Math.exp(s.x);
      s.recent.push(s.x);
      if (s.recent.length > 101) s.recent.shift();
      const start = Math.floor((this.time - 1e-6) / CANDLE) * CANDLE;
      let c = s.candles[s.candles.length - 1];
      if (c.t !== start) {
        c = { t: start, o: c.c, h: c.c, l: c.c, c: c.c };
        s.candles.push(c);
        if (s.candles.length > KEEP) s.candles.shift();
      }
      c.c = s.price; c.h = Math.max(c.h, s.price); c.l = Math.min(c.l, s.price);
    }
    if (this._timers.length) {
      const due = this._timers.filter((t) => t.at <= this.time + 1e-9).sort((a, b) => a.at - b.at);
      if (due.length) {
        this._timers = this._timers.filter((t) => !due.includes(t));
        for (const t of due) t.fn(this);
      }
    }
    for (const fn of [...this._subs]) fn(this);
  }
}
