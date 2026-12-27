// Seeded randomness and the player's stats.
import { createBag } from './bag.js';

export function makeRng(seed = 1) {
  let a = (typeof seed === 'string' ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) : seed) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const START_CASH = 70;
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function createState() {
  return { clout: 10, soul: 50, heat: 5, rank: 'Unpaid Intern', flags: {}, choices: [], tally: { you: 0, kevin: 0 }, loan: 0, bag: createBag() };
}

// Applies { clout, soul, heat } and returns what really changed after clamping to 0..100.
export function applyStats(state, change = {}) {
  const delta = {};
  for (const k of ['clout', 'soul', 'heat']) {
    if (!change[k]) continue;
    const next = clamp(state[k] + change[k], 0, 100);
    if (next !== state[k]) delta[k] = next - state[k];
    state[k] = next;
  }
  return delta;
}
