// Runs an act: walks its steps, asks the host to show them, and applies what the player did.
import { applyStats } from './state.js';
import { LINES } from '../content/act1.js';

const CAST = new Set(['dolores', 'brenda', 'kevin', 'gorge', 'hr9000', 'ann', 'folder']);
const NO_STAGE = { scene() {}, actor() {}, note() {}, card() {}, tap: () => 0, show() {}, wait() {}, sfx() {}, music() {}, news() {}, stats() {} };

/** runAct(act, { host, state, market, book, rng, from }) -> { ending, rank, again: 'replay' | 'title' }
    `from` (optional) starts at a beat id, for development.
    A beat is { id, scene, floor, cue, play: steps }. A step is one of:
      'line_id'                         somebody says it, on stage          { off: 'line_id' }   heard, not seen
      { note }                          silent words on screen              { card }             a phone, a page, handwriting
      { tap: [labels], flag, values }   the only thing to do next           { choose: { id, prompt, options } }
      { on: who | null, mood }  { scene }  { floor }  { show }  { wait }  { sfx }  { music }     staging
      { flags, stats, cash }            what changes                        { cashOut: true }    sell everything
      { trade }  { market: events }     a trading window, or the same news with the phone put away
      { minigame, flag }  { end }       and an array, or a function of `s` that returns any of these */
export async function runAct(act, { host: h, state, market, book, rng = Math.random, from = null }) {
  const host = new Proxy(h, { get: (o, k) => (typeof o[k] === 'function' ? o[k].bind(o) : NO_STAGE[k]) });
  const lines = new Map((act.lines || LINES).map((l) => [l.id, l]));
  book.attach(market);
  const s = { state, flags: state.flags, market, book, rng, result: null, net: () => book.net(market) };
  const val = (v) => (typeof v === 'function' ? v(s) : v);
  let onStage, ending = null;                         // 'who:mood' currently shown

  const showStats = (delta = {}) => host.stats({ cash: book.cash, net: s.net(), clout: state.clout, soul: state.soul, heat: state.heat, rank: state.rank, floor: s.floor, delta });
  const actor = async (who, mood = 'neutral') => {
    const key = who && `${who}:${mood}`;
    if (key === onStage) return;
    onStage = key;
    await host.actor(who, { mood });
  };
  const scene = async (id, cue) => { await host.scene(id, cue); onStage = undefined; };
  const floor = (id) => { s.floor = id; showStats(); };
  async function say(id, seen) {
    const line = lines.get(id);
    if (!line) throw new Error(`No line called ${id}`);
    if (seen && CAST.has(line.who)) await actor(line.who, line.mood);
    await host.say({ ...line });
  }
  function change(o) {
    Object.assign(state.flags, val(o.flags));
    const delta = applyStats(state, val(o.stats) || {}), cash = val(o.cash) || 0;
    if (cash) { const before = book.cash; book.cash = Math.max(0, before + cash); delta.cash = book.cash - before; }
    if (o.recap) state.choices.push(val(o.recap));
    if (Object.keys(delta).length) showStats(delta);
  }
  // Puts news on the market's clock. Returns when the first public event lands, and a way to silence headlines not yet read out.
  function release(events) {
    const cancel = []; let publicAt = Infinity;
    for (const e of val(events) || []) {
      if (e.public) publicAt = Math.min(publicAt, market.time + e.at);
      market.after(e.at, () => market.shock(...e.shock));
      cancel.push(market.after(e.at, () => host.news(e.news)));
    }
    return { publicAt, quiet: () => cancel.forEach((off) => off()) };
  }
  async function trade(t) {
    if (s.net() < 10) {                               // broke: a loan, so that no trading window is ever dead
      book.cash += 50;
      const delta = applyStats(state, { soul: -5 });
      host.news({ sym: 'GORG', tone: 'weird', text: 'OmniGorge lends you $50 against your soul' });
      showStats({ ...delta, cash: 50 });
    }
    const start = s.net(), from0 = book.log.length;
    let news = null;                                  // tutorials wait for a tap: start the news clock with the order buttons
    const open = () => { news ||= release(t.events); };
    await host.trade({ seconds: t.seconds, title: val(t.title), goal: val(t.goal), focus: t.focus, tutorial: !!t.tutorial, start: open });
    open(); news.quiet();                             // left early: prices still move, headlines don't talk over the next scene
    s.result = { profit: s.net() - start, entries: book.log.slice(from0), publicAt: news.publicAt };
    showStats({ cash: s.result.profit });
    await run(t.after?.(s));
  }
  async function choose(c) {
    const options = c.options.map((o) => {
      const locked = o.open ? !val(o.open) : false;
      return { id: o.id, label: val(o.label), hint: locked ? val(o.lockedHint) : val(o.hint) || '', locked };
    });
    const picked = await host.choose({ id: c.id, prompt: val(c.prompt), seconds: 0, options });
    const at = options.findIndex((o) => o.id === picked && !o.locked), o = c.options[at < 0 ? options.findIndex((x) => !x.locked) : at];
    change(o);
    await run(o.play);
  }
  async function run(step) {
    if (ending) return;
    step = val(step);
    if (!step) return;
    if (Array.isArray(step)) { for (const x of step) await run(x); return; }
    if (typeof step === 'string') return say(step, true);
    const x = step;
    if (x.off) await say(x.off, false);
    if (x.scene) await scene(x.scene, x.cue);
    if (x.floor) floor(x.floor);
    if (x.on !== undefined) await actor(x.on, x.mood);
    if (x.show) await host.show(x.show);
    if (x.music !== undefined) host.music(x.music);
    if (x.sfx) host.sfx(x.sfx);
    if (x.wait) await host.wait(x.wait);
    if (x.note) await host.note(val(x.note));
    if (x.card) await host.card({ ...x.card, foot: val(x.card.foot) });
    if (x.tap) { const i = await host.tap(x.tap); if (x.flag) state.flags[x.flag] = x.values[i] ?? x.values[0]; }
    if (x.cashOut) { book.closeAll(); showStats(); }
    if (x.flags || x.stats || x.cash) change(x);
    if (x.market) release(x.market);
    if (x.trade) await trade(x.trade);
    if (x.choose) await choose(x.choose);
    if (x.minigame) {
      const score = await host.minigame(x.minigame);
      const v = state.flags[x.flag] = Number.isFinite(score) ? Math.round(Math.min(1, Math.max(0, score)) * 20) : null;
      if (v) showStats(applyStats(state, { clout: v }));
    }
    if (x.end) ending = val(x.end);
  }

  const first = Math.max(0, from ? act.beats.findIndex((b) => b.id === from) : 0);
  showStats();
  for (const beat of act.beats.slice(first)) {
    if (beat.scene) await scene(beat.scene, beat.cue);
    if (beat.floor) floor(beat.floor);
    await run(beat.play);
    if (ending) break;
  }

  const end = act.endings[ending];
  if (!end) throw new Error('The act ran out of beats without an outcome');
  const cash = book.closeAll();
  state.rank = act.rank(s, ending);
  showStats();
  const stats = { cash, clout: state.clout, soul: state.soul, heat: state.heat, rank: state.rank };
  const again = await host.ending({ id: ending, chapter: act.chapter, next: act.next, title: val(end.title), verdict: val(end.verdict), cliffhanger: val(act.cliffhanger), stats, choices: [...state.choices] });
  return { ending, rank: state.rank, again };
}
/** Every choice in an act, in the order it is written (for tests and tools). */
export function choices(act) {
  const out = [], walk = (x) => { if (Array.isArray(x)) x.forEach(walk); else if (x?.choose) { out.push(x.choose); x.choose.options.forEach((o) => walk(o.play)); } };
  act.beats.forEach((b) => walk(b.play)); return out;
}
