import { ACT1, LINES } from '../js/content/act1.js';
import { Market, TICK } from '../js/sim/market.js';
import { Book } from '../js/sim/book.js';
import { createState, makeRng, START_CASH } from '../js/sim/state.js';
import { runAct } from '../js/sim/story.js';
import { slots } from '../js/minigames/index.js';

export const CHOICES = ACT1.beats.filter((b) => b.options);
export const words = (text) => text.trim().split(/\s+/).length;

// Count reading time and deliberation separately from the timed markets and coffee run.
// tick:false freezes prices for the exhaustive dialogue walk. Trade callbacks then run once per window.
export async function play({ seed = 1, pick, trade, tick = true, minigame = 0, choiceSeconds = 7, tutorialDelay = 0 }) {
  const market = new Market(seed), book = new Book(START_CASH), state = createState();
  const log = { said: [], options: [], picks: [], news: [], steps: [], stats: [], profits: [], seconds: 0, end: null, book, market, state };
  const pass = (s) => { log.seconds += s; if (tick) market.step(s); };
  const host = {
    scene() {}, actor() {},
    async say(l) { log.said.push(l.id); pass(words(l.text) / 2.6 + 0.5); },
    async choose(q) {
      log.steps.push(q.options[0].id);
      log.options.push(q);
      const id = pick(q.options, log.picks.length, q, state, book);
      log.picks.push(id);
      pass(choiceSeconds);
      return id;
    },
    async trade(q) {
      log.steps.push(q.focus);
      if (q.tutorial) pass(tutorialDelay);
      q.start?.();
      const before = book.net(market);
      const w = log.profits.length;
      if (tick) {
        for (let i = 0; i * TICK < q.seconds; i++) {
          trade?.(book, market, q, w, i * TICK);
          market.step(TICK);
        }
      } else trade?.(book, market, q, w, 0);
      log.seconds += q.seconds;
      log.profits.push(book.net(market) / before);
    },
    news(n) { log.news.push(n); }, stats(x) { log.stats.push(x); },
    async minigame(slot) {
      log.steps.push(slot);
      if (minigame !== null) pass(slots[slot].seconds);
      return minigame;
    },
    async ending(e) { log.end = e; return 'replay'; },
  };
  log.result = await runAct(ACT1, { host, state, market, book, rng: makeRng(seed) });
  return log;
}
export { ACT1, LINES };
