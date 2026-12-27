// The sorting belt: rules, clock and scoring for one round. No screen; js/minigames/sort.js draws it.
import { deck } from '../content/post.js';

export const ROUNDS = {
  1: { seconds: 45, every: 1.35, kevin: 22, dirs: ['up', 'down'], story: [[12, 'peach']] },
  2: { seconds: 60, every: 1.25, kevin: 32, dirs: ['up', 'down', 'nights'], story: [[18, 'packet'], [30, 'recall']], last: 'card' },
  3: { seconds: 60, every: 1.15, kevin: 34, dirs: ['up', 'down', 'nights'], story: [[20, 'letter']] },
};
export const HOLDS = 8;             // the most the pile takes. After that they're on the floor
const MOST = 34;                    // the best round one Kevin can do, on eight fingers
/** What Kevin adds. He has done this for nineteen nights: a quick first round shows him how quick he'll have to be, and he keeps
    that pace all night. What you buy after that is a real edge over him. `first` = your points in round one. */
export function kevinAdds(round, first = 22) {
  if (round === 1) return first > 22 ? Math.min(MOST, first + 1) : 22;
  return Math.round(ROUNDS[round].kevin * Math.min(1.35, Math.max(1, 1 + 0.75 * (first / 22 - 1))));
}
const RUN = 10;                     // right in a row for a bell

export class Belt {
  /** speed: 1, or less to slow the whole belt, its clock included. */
  constructor({ round = 1, rng = Math.random, speed = 1 } = {}) {
    const R = ROUNDS[round];
    Object.assign(this, { round, R, rng, speed, left: R.seconds, acc: 0, slow: 0, pile: [], n: 0, points: 0, right: 0, wrong: 0, run: 0, bells: 0, fallen: 0, tipped: 0, pocketed: [], done: false, side: false });
    this.deck = deck(round, rng); this.story = R.story.map((x) => [...x]);
    this.teach = [0, 2, 1, 2][round];                // the first ones show a new rule: they wait for the player, and so does the clock
    this._land(); this._land();
  }
  get front() { return this.pile[0] || null; }
  /** Seconds the can has left. */
  open(seconds = 15) { this.slow = seconds; }
  _land() {
    this.n++;
    const s = this.story[0]?.[0] <= this.n ? this.deck.special(this.story.shift()[1]) : this.deck.next();
    if (this.pile.length < HOLDS) { this.pile.push(s); return s; }
    this.fallen++; if (s.story) { this.pile.splice(1, 0, s); this.pile.pop(); }   // a story item never ends up on the floor
    return null;
  }
  /** Returns { landed, fell } for the screen. */
  tick(dt) {
    if (this.done || this.teach) return {};
    const f = this.fallen, k = this.speed * (this.slow > 0 ? 2 / 3 : 1); this.slow = Math.max(0, this.slow - dt); dt *= k;
    this.left -= dt; this.acc += dt; let landed = 0;
    while (this.acc >= this.R.every && this.left > 0) { this.acc -= this.R.every; if (this._land()) landed++; }
    if (this.left <= 8) {                           // a slow player still sees everything the story needs
      while (this.story.length) this.pile.splice(1, 0, this.deck.special(this.story.shift()[1]));
      if (!this.hurried) { this.hurried = true; const S = this.pile.slice(1).filter((x) => x.story); this.pile = [...this.pile.slice(0, 1), ...S, ...this.pile.slice(1).filter((x) => !x.story)]; }
    }
    if (this.left <= 0) {
      this.left = 0; this.done = true;
      if (this.pile.some((x) => x.story === 'recall')) this.side = true;             // never missed, never lost
    }
    return { landed, fell: this.fallen - f };
  }
  _off() { const x = this.pile.shift(); if (this.teach) this.teach--; return x; }
  /** Sends the front item to a mouth. -> { item, ok, bell } or null if there's no such mouth or nothing to send. */
  send(dir) {
    const x = this.front; if (!x || this.done || !this.R.dirs.includes(dir)) return null;
    if (this.teach && dir !== x.goes) return { item: x, ok: false, stay: true };      // a lesson can't go wrong
    this._off();
    if (x.story === 'recall') { this.side = true; return { item: x, ok: true, aside: true }; }
    const ok = dir === x.goes; let bell = false;
    if (ok) { this.right++; this.points++; if (++this.run % RUN === 0) { bell = true; this.bells++; } }
    else { this.wrong++; this.points--; this.run = 0; }
    return { item: x, ok, bell, dir };
  }
  /** Into the bag, if it has string round it. `take(id)` says whether there was room. */
  pocket(take) {
    const x = this.front; if (!x?.string || this.done) return { ok: false, why: x ? 'No string' : '' };
    if (!take(x.story)) return { ok: false, why: 'No pocket free' };
    this._off(); this.pocketed.push(x.story); return { ok: true, item: x };
  }
  get canTip() { return this.round > 1 && this.tipped < 2 && !this.done && this.R.seconds - this.left >= 15 && this.pile.some((x) => !x.story); }
  /** The whole pile, on to his. What the story needs stays. */
  tip() { if (!this.canTip) return 0; const n = this.pile.length; this.pile = this.pile.filter((x) => x.story); this.tipped++; return n - this.pile.length; }
  result() {
    const { points, right, wrong, bells, fallen, tipped, pocketed } = this;
    return { score: Math.min(1, Math.max(0, right / (this.R.seconds / this.R.every))), points, right, wrong, bells, fallen, tipped, pocketed };
  }
}
