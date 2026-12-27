// Runs an act: walks the beats, asks the host to show them, and applies what the player did.
import { applyStats } from './state.js';
import { LINES } from '../content/act1.js';

const CAST = new Set(['dolores', 'brenda', 'kevin', 'gorge', 'hr9000']);

/** runAct(act, { host, state, market, book, rng, from }) -> { ending, rank, again: 'replay' | 'title' }
    `from` (optional) starts at a beat id, for development. */
export async function runAct(act, { host, state, market, book, rng = Math.random, from = null }) {
  const lines = new Map((act.lines || LINES).map((l) => [l.id, l]));
  book.attach(market);
  const s = { state, flags: state.flags, market, book, rng, result: null, net: () => book.net(market) };
  const val = (v) => (typeof v === 'function' ? v(s) : v);
  let onStage;                                        // 'who:mood' currently shown

  const showStats = (delta = {}) => host.stats({ cash: book.cash, net: s.net(), clout: state.clout, soul: state.soul, heat: state.heat, rank: state.rank, floor: s.floor, delta });
  const actor = async (who, mood = 'neutral') => {
    const key = who && `${who}:${mood}`;
    if (key === onStage) return;
    onStage = key;
    await host.actor(who, { mood });
  };
  async function say(list) {
    for (const item of [val(list)].flat()) {
      for (const id of [val(item)].flat()) {
        if (!id) continue;
        const line = lines.get(id);
        if (!line) throw new Error(`No line called ${id}`);
        if (CAST.has(line.who)) await actor(line.who, line.mood);
        await host.say({ ...line });
      }
    }
  }
  // Works everything out from the state BEFORE the choice, then applies it, then plays the reaction.
  async function outcome(o) {
    const extra = val(o.outcome) || {};
    const said = [val(o.say) || []].flat().map(val);
    const stats = { ...val(o.stats), ...extra.stats }, cash = val(o.cash) || 0;
    const flags = { ...val(o.flags), ...extra.flags }, shocks = val(o.shocks) || [], item = val(o.news), recap = val(o.recap);
    Object.assign(state.flags, flags);
    const delta = applyStats(state, stats);
    if (cash) { const before = book.cash; book.cash = Math.max(0, before + cash); delta.cash = book.cash - before; }
    if (recap) state.choices.push(recap);
    if (Object.keys(delta).length) showStats(delta);
    for (const [sym, pct, seconds] of shocks) market.shock(sym, pct, seconds);
    if (item) host.news(item);
    await say(said);
    return extra.ending || null;
  }

  async function trade(t) {
    if (s.net() < 10) {                               // broke: a loan, so that no trading window is ever dead
      book.cash += 50;
      const delta = applyStats(state, { soul: -5 });
      host.news({ sym: 'GORG', tone: 'weird', text: 'OmniGorge lends you $50 against your soul' });
      showStats({ ...delta, cash: 50 });
    }
    const start = s.net(), from0 = book.log.length, held = Object.keys(book.positions).length > 0;
    const cancel = [];
    let publicAt = Infinity;
    // Tutorials wait for a tap. Start the news clock with the order buttons.
    let started = false;
    const open = () => {
      if (started) return;
      started = true;
      for (const e of val(t.events) || []) {
        if (e.public) publicAt = market.time + e.at;
        if (e.shock) market.after(e.at, () => market.shock(...e.shock));
        if (e.news) cancel.push(market.after(e.at, () => host.news(e.news)));
      }
    };
    await host.trade({ seconds: t.seconds, title: val(t.title), goal: val(t.goal), focus: t.focus, tutorial: !!t.tutorial, start: open });
    open(); // Leaving during instruction still releases the news.
    cancel.forEach((off) => off());                   // left early: prices still move, headlines don't talk over the next scene
    const entries = book.log.slice(from0);
    s.result = { profit: s.net() - start, traded: held || entries.some((e) => e.type !== 'settle'), entries, publicAt };
    showStats({ cash: s.result.profit });
    await outcome(val(() => t.after(s)));
  }

  let ending = null, first = from ? act.beats.findIndex((b) => b.id === from) : 0;
  if (first < 0) first = 0;
  showStats();
  for (const beat of act.beats.slice(first)) {
    if (beat.scene) { await host.scene(beat.scene); onStage = undefined; }
    if (beat.floor) { s.floor = beat.floor; showStats(); }
    if (beat.cashOut) { book.closeAll(); showStats(); }
    if (beat.actor !== undefined) { onStage = undefined; await actor(beat.actor); }
    if (beat.minigame) {
      const score = await host.minigame(beat.minigame);
      s.flags.coffee = Number.isFinite(score) ? Math.round(Math.min(1, Math.max(0, score)) * 20) : null;
      if (s.flags.coffee !== null) showStats(applyStats(state, { clout: s.flags.coffee }));
    }
    await say(beat.say || []);
    if (beat.trade) await trade(beat.trade);
    if (beat.options) {
      const options = beat.options.map((o) => {
        const locked = o.open ? !val(o.open) : false;
        return { id: o.id, label: val(o.label), hint: locked ? val(o.lockedHint) : val(o.hint) || '', locked };
      });
      const picked = await host.choose({ prompt: val(beat.prompt), seconds: beat.seconds, options });
      const legal = options.some((o) => o.id === picked && !o.locked);   // anything else counts as silence
      ending = await outcome(legal ? beat.options.find((o) => o.id === picked) : beat.timeout) || ending;
    }
    if (ending) break;
  }

  const end = act.endings[ending];
  if (!end) throw new Error('The act ran out of beats without an outcome');
  const cash = book.closeAll();
  state.rank = act.rank(s, ending);
  showStats();
  await say(end.say);
  await say(act.outro || []);
  const stats = { cash, clout: state.clout, soul: state.soul, heat: state.heat, rank: state.rank };
  const again = await host.ending({ id: ending, chapter: act.chapter, next: act.next, title: end.title, verdict: val(end.verdict), cliffhanger: val(end.cliffhanger), stats, choices: [...state.choices] });
  return { ending, rank: state.rank, again };
}
