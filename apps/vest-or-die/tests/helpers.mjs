import assert from 'node:assert/strict';
import { ACT1, LINES } from '../js/content/act1.js';
import { Market, TICK } from '../js/sim/market.js';
import { Book } from '../js/sim/book.js';
import { createState, makeRng, START_CASH } from '../js/sim/state.js';
import { runAct, choices } from '../js/sim/story.js';

export const CHOICES = choices(ACT1);
export const words = (text) => text.trim().split(/\s+/).length;

/** Plays chapter one without a screen. Everything the player does is a function you pass in:
    pick(options, n, q, state, book)  tap(labels, state)  trade(book, market, q, window, t)  work(slot, opts)
    shop({ id, kit })  search({ kit })  place({ id, kit })
    tick:false freezes prices for the exhaustive walk; trade then runs once per window. */
export async function play({ seed = 1, pick, trade, tick = true, choiceSeconds = 7, tutorialDelay = 0, cash = START_CASH, tap = () => 0, work = () => null, shop, search, place, from, setup, run, onSave }) {
  const market = run?.market || new Market(seed), book = run?.book || new Book(cash), state = run?.state || createState(); setup?.(state, book);
  const log = { said: [], scenes: [], options: [], picks: [], taps: [], news: [], cards: [], profits: [], saves: [], seconds: 0, end: null, book, market, state };
  const pass = (s) => { log.seconds += s; if (tick) market.step(s); };
  const host = {
    kit(k) { log.kit = k; }, save(id) { log.saves.push(id); onSave?.({ beat: id, seed, state, market, book }); },
    scene(id) { log.scenes.push(id); }, actor() {},
    wait(s) { pass(s); }, show() {}, sfx() {}, music() {}, give() {},
    note(t) { assert.equal(typeof t, 'string'); log.said.push(t); pass(words(t) / 4 + 0.8); },
    card(c) { log.cards.push(c); log.said.push([c.title, ...c.lines, c.foot || ''].join(' | ')); pass(3); },
    tap(l) { const i = tap(l, state) || 0; log.taps.push(l); log.said.push(`[${l[i]}]`); pass(1.5); return i; },
    async say(l) { log.said.push(l.id); pass(words(l.text) / 2.6 + 0.5); },
    async choose(q) {
      log.options.push(q);
      const id = pick(q.options, log.picks.length, q, state, book);
      log.picks.push(id); pass(choiceSeconds);
      return id;
    },
    async trade(q) {
      if (q.tutorial) pass(tutorialDelay);
      q.start?.();
      const before = book.net(market), w = log.profits.length;
      if (tick) for (let i = 0; i * TICK < q.seconds; i++) { trade?.(book, market, q, w, i * TICK); market.step(TICK); }
      else trade?.(book, market, q, w, 0);
      log.seconds += q.seconds; log.profits.push(book.net(market) / before);
    },
    news(n) { log.news.push(n); }, stats() {},
    shop: (o) => shop?.(o, state), search: (o) => search?.(o, state), place: (o) => place?.({ ...o, kit: log.kit }, state),
    async minigame(slot, o) { const r = work(slot, o, state); pass(slot === 'sort' ? 60 : 20); return r; },
    async ending(e) { log.end = e; return 'replay'; },
  };
  log.result = await runAct(ACT1, { host, state, market, book, rng: makeRng(seed), from: run?.beat || from });
  return log;
}
export { ACT1, LINES };
