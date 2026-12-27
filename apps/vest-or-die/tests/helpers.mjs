import { ACT1, LINES } from '../js/content/act1.js';
import { Market } from '../js/sim/market.js';
import { Book } from '../js/sim/book.js';
import { createState, makeRng, START_CASH } from '../js/sim/state.js';
import { runAct } from '../js/sim/story.js';

export const CHOICES = ACT1.beats.filter((b) => b.options);
export const words = (text) => text.split(/\s+/).length;

// With time stopped the prices never change, so every playthrough can share one market.
let frozen;
function still() { frozen ||= new Market(1); frozen._subs.clear(); frozen._timers = []; for (const k of frozen.syms) frozen._s[k].shocks = []; return frozen; }

// Plays the act with no screen. pick(options, n) -> id; trade(book, market, info, n, dt) runs before every simulated step.
// Counts seconds the way DESIGN.md does: reading at 2.6 words/s + 0.5 s a line, 5 s to choose, all of the timer on a timeout.
export async function play({ seed = 1, pick, trade, tick = true, minigame = null, choiceSeconds = 5 }) {
  const market = tick ? new Market(seed) : still(), book = new Book(START_CASH), state = createState();
  const log = { said: [], options: [], picks: [], news: [], goals: [], stats: [], actors: [], profits: [], seconds: 0, end: null, book, market, state };
  const pass = (s) => { log.seconds += s; if (tick) market.step(s); };
  let c = 0, w = 0;
  const host = {
    scene() {}, actor(id) { log.actors.push(id); },
    async say(l) { log.said.push(l.id); pass(words(l.text) / 2.6 + 0.5); },
    async choose(q) {
      log.options.push(q);
      const id = pick(q.options, c++, q, state);
      log.picks.push(id);
      pass(id === 'timeout' ? q.seconds : choiceSeconds);
      return id;
    },
    async trade(q) {
      log.goals.push(q.goal);
      const before = book.net(market);
      if (!tick) { trade?.(book, market, q, w, 0); log.seconds += q.seconds; } else {
        for (let t = 0; t < q.seconds - 1e-9; t += 0.2) { trade?.(book, market, q, w, t); market.step(0.2); }
        log.seconds += q.seconds;
      }
      log.profits.push(book.net(market) / before);
      w++;
    },
    news(n) { log.news.push(n); }, stats(x) { log.stats.push(x); },
    async minigame() { return minigame; },
    async ending(e) { log.end = e; return 'replay'; },
  };
  log.result = await runAct(ACT1, { host, state, market, book, rng: makeRng(seed) });
  return log;
}
export { ACT1, LINES };
