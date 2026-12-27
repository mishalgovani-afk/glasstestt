// Nerve: hold to take, let go before they turn round. The clock, the money and being caught. js/minigames/nerve.js draws it.
export const MOST = 38;             // what's in the tin
export const GOES = 3;
const GAP = [2, 4.5], LOOK = [0.9, 1.5], GRACE = 0.1;   // seconds: between looks, how long one lasts, a thumb's worth of mercy as they turn
/** Dollars after holding for t seconds. Slow, then not. */
export const take = (t) => 2 * t + 0.75 * t * t;

export class Nerve {
  /** warn: how long the shoulders move before the head does. */
  constructor({ rng = Math.random, warn = 0.5 } = {}) {
    Object.assign(this, { rng, warn, at: 'away', left: 0, held: 0, holding: false, goes: GOES, kept: 0, caught: false, done: false, started: false });
    this._wait();
  }
  _between([a, b]) { return a + this.rng() * (b - a); }
  _wait() { this.at = 'away'; this.left = Math.max(0.3, this._between(GAP) - this.warn); }
  /** What this go is worth so far, in whole dollars. */
  get now() { return this.holding ? Math.min(MOST - this.kept, Math.floor(take(this.held))) : 0; }
  /** Nothing moves until the first go: there's time to read the screen. False if they're looking. */
  grab() { if (this.done || this.holding || this.at === 'look') return false; this.started = this.holding = true; this.held = 0; return true; }
  /** Returns what you got away with. */
  release() {
    if (!this.holding) return 0;
    const n = this.now; this.holding = false; this.held = 0; this.kept += n; this.goes--;
    if (!this.goes || this.kept >= MOST) this.done = true;
    return n;
  }
  stop() { this.release(); this.done = true; }
  /** Returns 'warn', 'look', 'away', 'caught' or 'full' when something changes. */
  tick(dt) {
    if (this.done || !this.started) return null;
    if (this.holding) this.held += dt;
    this.left -= dt;
    if (this.holding && this.at === 'look' && this.left < this.lasts - GRACE) { this.holding = false; this.goes--; this.caught = this.done = true; return 'caught'; }
    if (this.left <= 0) {
      if (this.at === 'away') { this.at = 'warn'; this.left = this.warn; } else if (this.at === 'warn') { this.at = 'look'; this.left = this.lasts = this._between(LOOK); } else this._wait();
      return this.at;
    }
    return this.holding && this.now >= MOST - this.kept ? 'full' : null;
  }
  result() { return { amount: this.kept, caught: this.caught }; }
}
