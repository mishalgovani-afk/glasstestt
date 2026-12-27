// Read one playthrough as a script.  node src/dev/read.mjs read improve pocket deck me   (option ids in order; anything else = silence)
import { ACT1 } from '../../js/content/act1.js';
import { Market } from '../../js/sim/market.js';
import { Book } from '../../js/sim/book.js';
import { createState } from '../../js/sim/state.js';
import { runAct } from '../../js/sim/story.js';
const picks = process.argv.slice(2), market = new Market(1), book = new Book(100), state = createState(); let n = 0, clock = 0;
const out = (s) => console.log(s), at = () => `${Math.floor(clock / 60)}:${String(Math.floor(clock % 60)).padStart(2, '0')}`;
const pass = (s) => { clock += s; market.step(s); };
const host = {
  scene: (id) => out(`\n== ${at()}  ${id}`), actor() {}, news: (x) => out(`   [headline ${x.sym}] ${x.text}`),
  stats: ({ delta }) => { const d = Object.entries(delta || {}).filter(([, v]) => v).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${Math.round(v)}`); if (d.length) out(`   (${d.join(', ')})`); },
  async say(l) { out(`${l.who}: ${l.text}`); pass(l.text.split(/\s+/).length / 2.6 + 0.5); },
  async choose({ prompt, seconds, options }) {
    out(`\n   ? ${prompt}  (${seconds ? seconds+'s' : 'untimed'})`); const id = picks[n++];
    for (const o of options) out(`   ${o.id === id ? '>' : ' '} ${o.locked ? 'LOCKED ' : ''}${o.label} | ${o.hint}  [${o.id}]`);
    pass(7); return id;
  },
  async trade(t) { t.start(); out(`\n   $ TRADE ${t.seconds}s, ${t.focus}: ${t.title}. ${t.goal}`); for (let i = 0; i < t.seconds * 5; i++) market.step(0.2); clock += t.seconds; },
  async minigame(id) { out(`\n   * MINIGAME ${id}`); clock += 20; return 0.5; },
  async ending(e) { out(`\n## ${e.title.toUpperCase()} at ${at()}: ${e.verdict}\n${e.cliffhanger}\nRecord: ${e.choices.join('; ')}\n${JSON.stringify(e.stats)}`); return 'title'; },
};
await runAct(ACT1, { host, state, market, book });
