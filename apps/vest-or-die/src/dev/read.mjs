// Read one playthrough as a script.  node src/dev/read.mjs sandwich=gave kin=yes kevin=paid tap=1   (choice=option; anything not named takes the last open one)
import { ACT1 } from '../../js/content/act1.js';
import { Market } from '../../js/sim/market.js';
import { Book } from '../../js/sim/book.js';
import { createState, START_CASH } from '../../js/sim/state.js';
import { runAct } from '../../js/sim/story.js';
const want = Object.fromEntries(process.argv.slice(2).map((x) => x.split('='))), market = new Market(1), book = new Book(START_CASH), state = createState(); let clock = 0;
const out = (s) => console.log(s), at = () => `${Math.floor(clock / 60)}:${String(Math.floor(clock % 60)).padStart(2, '0')}`;
const pass = (s) => { clock += s; market.step(s); };
const host = {
  scene: (id) => out(`\n== ${at()}  ${id}`), actor() {}, news: (x) => out(`   [headline ${x.sym}] ${x.text}`),
  stats: ({ delta }) => { const d = Object.entries(delta || {}).filter(([, v]) => v).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${Math.round(v)}`); if (d.length) out(`   (${d.join(', ')})`); },
  note(t) { out(`   ${t}`); pass(t.split(/\s+/).length / 4 + 0.8); }, card(c) { if (c.kind === 'board') return out(`   [${c.title}: YOU ${c.you}${c.bonus ? ` +${c.bonus}` : ''} / KEVIN ${c.kevin}]`); out(`   [${[c.title, ...c.lines, c.sign ? '(signature)' : '', c.foot].filter(Boolean).join(' / ')}]`); pass(3); },
  tap(l) { out(`   ( ${l.join(' | ')} )`); pass(1.5); return 0; }, wait: pass, show: (o) => out(`   {${JSON.stringify(o)}}`), sfx: (n) => out(`   ~${n}~`), music() {},
  async say(l) { out(`${l.who}: ${l.text}`); pass(l.text.split(/\s+/).length / 2.6 + 0.5); },
  async choose({ id: q, prompt, seconds, options }) {
    out(`\n   ? ${prompt}  (${seconds ? seconds+'s' : 'untimed'})`); const open = options.filter((o) => !o.locked), id = (open.find((o) => o.id === want[q]) || open.at(-1)).id;
    for (const o of options) out(`   ${o.id === id ? '>' : ' '} ${o.locked ? 'LOCKED ' : ''}${o.label} | ${o.hint}  [${o.id}]`);
    pass(7); return id;
  },
  async trade(t) { t.start(); out(`\n   $ TRADE ${t.seconds}s, ${t.focus}: ${t.title}. ${t.goal}`); for (let i = 0; i < t.seconds * 5; i++) market.step(0.2); clock += t.seconds; },
  async minigame(id, o) { out(`\n   * ${id.toUpperCase()} ${o.round || ''}`); clock += 45; return null; }, shop: ({ id }) => out(`\n   * SHOP ${id}`), give: ({ id }) => out(`   + ${id}`), place: ({ id }) => out(`   + ${id}, where?`), search: () => out('\n   * SEARCH'),
  async ending(e) { out(`\n## ${e.title.toUpperCase()} at ${at()}: ${e.verdict}\n${e.cliffhanger}\nRecord: ${e.choices.join('; ')}\n${JSON.stringify(e.stats)}`); return 'title'; },
};
await runAct(ACT1, { host, state, market, book });
