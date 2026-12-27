// Runs an act: walks its steps, asks the host to show them, and applies what the player did.
import { applyStats } from './state.js';
import { Kit, BILL } from './kit.js';
import { kevinAdds } from './belt.js';
import { ITEMS } from '../content/items.js';
import { LINES } from '../content/act1.js';

const CAST = new Set(['dolores', 'brenda', 'kevin', 'gorge', 'hr9000', 'ann', 'folder']);
const NO_STAGE = { scene() {}, actor() {}, note() {}, card() {}, tap: () => 0, show() {}, wait() {}, sfx() {}, breath() {}, music() {}, turn() {}, news() {}, stats() {}, kit() {}, give() {}, place() {}, shop() {}, search() {}, save() {}, minigame: () => null };
export const AVERAGE = { 1: 22, 2: 29, 3: 29 };       // what a round is worth if the game can't be played

/** runAct(act, { host, state, market, book, rng, from }) -> { ending, rank, again: 'replay' | 'title' }
    `from` (optional) starts at a beat id: a saved game, or development.
    A beat is { id, scene, floor, cue, play: steps }. A step is one of:
      'line_id'                         somebody says it, on stage          { off: 'line_id' }   heard, not seen
      { note }                          silent words on screen              { card }             a phone, a page, handwriting
      { tap: [labels], icons, flag, values, then }  one thing to do, or a few (needs: only if you still have it)           { choose: { id, prompt, options } }
      { on: who | null, mood }  { scene }  { floor }  { show }  { wait }  { sfx }  { music }  { breath }  { turn: 1 | 0 }  back to you, or facing     staging
      { flags, stats, cash, tally, take, recap }    what changes            { cashOut: true }    sell every share
      { give: item, choose }            into the bag; choose = the player picks the place         { shop: 'hatch' | 'coat' }
      { sort: 1 | 2 | 3 }  { carry }  { nerve }     the work                { search: true }     Brenda looks in the bag
      { board: true | 'final' }  { bill, last }     the tally, the bill     { trade }            a trading window
      { end }                           and an array, or a function of `s` that returns any of these
    An option in `choose` can have: item (hidden unless carried), take, cost, clout, soulMax, hide(s), open(s), lockedHint. */
export async function runAct(act, { host: h, state, market, book, rng = Math.random, from = null }) {
  const host = new Proxy(h, { get: (o, k) => (typeof o[k] === 'function' ? o[k].bind(o) : NO_STAGE[k]) });
  const lines = new Map((act.lines || LINES).map((l) => [l.id, l]));
  book.attach(market);
  const s = { state, flags: state.flags, market, book, rng, result: null, net: () => book.net(market) };
  const kit = s.kit = new Kit({ state, book, rng, onChange: (delta) => showStats(delta) }), bag = kit.bag;
  s.bonus = () => Math.floor(kit.clout / 10); s.total = () => state.tally.you + s.bonus();
  const val = (v) => (typeof v === 'function' ? v(s) : v);
  let onStage, ending = null;                         // 'who:mood' currently shown

  const showStats = (delta = {}) => host.stats({ cash: book.cash, net: s.net(), clout: kit.clout, soul: state.soul, heat: state.heat, rank: state.rank, floor: s.floor, delta });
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
    if (o.take) { bag.remove(o.take); }
    const t = val(o.tally); if (t) tally(t.you, t.kevin);
    if (o.recap) state.choices.push(val(o.recap));
    if (Object.keys(delta).length) showStats(delta);
  }
  // Puts news on the market's clock. Returns when the first public event lands, and a way to silence headlines not yet read out.
  function release(events) {
    const cancel = []; let publicAt = Infinity;
    for (const e of val(events) || []) {
      if (e.public) publicAt = Math.min(publicAt, market.time + e.at);
      market.later(e.at, ...e.shock);
      cancel.push(market.after(e.at, () => host.news(e.news)));
    }
    return { publicAt, quiet: () => cancel.forEach((off) => off()) };
  }
  const tally = (you = 0, kevin = 0) => { const T = state.tally; T.you = Math.max(0, T.you + you); T.kevin = Math.max(0, T.kevin + kevin); };
  async function trade(t) {
    if (s.net() < 10) {                               // broke: a loan, so that no trading window is ever dead
      book.cash += 20; state.loan += 20;
      host.news({ sym: 'GORG', tone: 'weird', text: "OmniGorge lends you $20. It's on your bill" });
      showStats({ cash: 20 });
    }
    book.open(kit.limit);
    const start = s.net(), from0 = book.log.length;
    let news = null;                                  // tutorials wait for a tap: start the news clock with the order buttons
    const open = () => { news ||= release(t.events); };
    await host.trade({ seconds: t.seconds, title: val(t.title), goal: val(t.goal), focus: t.focus, tutorial: !!t.tutorial, limit: kit.limit, start: open });
    open(); news.quiet();                             // left early: prices still move, headlines don't talk over the next scene
    s.result = { profit: s.net() - start, entries: book.log.slice(from0), publicAt: news.publicAt };
    showStats({ cash: s.result.profit });
    await run(t.after?.(s));
  }
  async function choose(c) {
    for (;;) {                                        // asked again if the bag changed while it was open
      const list = c.options.filter((o) => !(o.item && !bag.holds(o.item)) && !o.hide?.(s));
      const options = list.map((o) => {
        const poor = o.cost && kit.cash < o.cost, locked = !!(poor || (o.clout && kit.clout < o.clout) || (o.soulMax !== undefined && state.soul > o.soulMax) || (o.open && !val(o.open)));
        return { id: o.id, label: val(o.label), hint: poor ? `$${o.cost}. You have $${kit.cash}` : locked ? val(o.lockedHint) : val(o.hint) || '', locked, item: o.item };
      });
      const picked = await host.choose({ id: c.id, prompt: val(c.prompt), seconds: 0, options });
      if (picked === 'again') continue;
      const at = options.findIndex((o) => o.id === picked && !o.locked), o = list[at < 0 ? options.findIndex((x) => !x.locked) : at];
      if ((o.item && !bag.holds(o.item)) || (o.cost && kit.cash < o.cost)) continue;
      change(o.cost ? { ...o, cash: -o.cost } : o);
      return run(o.play);
    }
  }
  // A new thing. With room it goes in a pocket; otherwise, or if the place matters, the player says where.
  async function give(id, ask) {
    if (!ask && bag.room()) { const at = bag.add(id); await host.give({ id, at }); return showStats(); }
    const free = bag.data.pockets.indexOf(null);
    let at = await host.place({ id });
    if (at === undefined) at = free < 0 ? 'left' : free;
    if (at !== 'left' && bag.fits(id, at)) { const c = kit.clout; bag.place(id, at); showStats(kit.clout !== c ? { clout: kit.clout - c } : {}); }
  }
  async function sort(round) {
    const r = (await host.minigame('sort', { round, kit })) || { right: AVERAGE[round], points: AVERAGE[round], bells: 0, tipped: 0, pocketed: [] };
    for (const id of r.pocketed) state.flags[id] = 'took';
    (state.flags.sorted ||= []).push(r.points);
    tally(r.points, kevinAdds(round, state.flags.sorted[0]) - 5 * r.tipped); state.flags.tipped = (state.flags.tipped || 0) + r.tipped; state.flags.fed = false;
    kit.change({ cash: r.right * 0.5 + r.bells, heat: 8 * r.tipped });
  }
  async function carry() {
    const split = state.flags.coffee === 'split', got = await host.minigame('coffee', { kit, points: split ? 10 : 20 });
    const score = state.flags.tray = Number.isFinite(got) ? Math.min(1, Math.max(0, got)) : 0.5, n = Math.round(score * (split ? 10 : 20));
    tally(n, split ? n : 0);
  }
  async function nerve() {
    const r = (await host.minigame('nerve', { kit })) || { amount: 0, caught: false };
    state.flags.tin = r.amount; state.flags.caught = r.caught;
    if (r.caught) tally(-5);
    kit.change({ cash: r.amount, heat: Math.round(r.amount / 2) + (r.caught ? 15 : 0) });
  }
  // Eleven o'clock. The screen lets the player pack first, then plays out what the rules below decide.
  async function search() {
    const F = state.flags, look = bag.search(state.heat);
    const r = (await host.search({ kit })) || {}, now = bag.search(state.heat);
    F.looked = look.pockets;
    if (r.planted) {
      F.planted = r.planted; if (r.planted === 'watch') F.seized = true;
      tally(0, -15); change({ stats: { soul: -12 }, recap: "Hid something in Kevin's bag" });
      await run(['b_kevin', 'k_notmine', { note: "He looks at the thing. Then he looks at you. He doesn't say it." }]);
    }
    if (r.flask) await run([{ on: 'brenda', mood: 'smug' }, { note: "She has a sip. She makes a face. It's tea." }]);
    else if (now.found) {
      const c = kit.clout; bag.remove(now.found.id); F.found = now.found.id; await run({ stats: { heat: 10 }, cash: -15 }); if (kit.clout !== c) showStats();
      await run(['b_found', { note: `She keeps the ${ITEMS[now.found.id].name.toLowerCase()}. That's fifteen dollars.` }]);
    } else await run([{ stats: { clout: 3 } }, 'b_clean']);
    if (now.alarm) { bag.remove('watch'); F.seized = true; host.sfx('beep'); await run([{ note: 'Eleven o’clock. Something in your bag starts to beep.' }, 'b_alarm']); } else if (bag.at('shoe') === 'watch') { host.sfx('buzz'); await run({ note: 'Something buzzes against your ankle. Nobody looks down.' }); }
  }
  async function board(final) {
    const T = state.tally, bonus = final ? s.bonus() : 0;
    await host.card({ kind: 'board', title: final ? 'THE COUNT' : 'THE BOARD', lines: [], you: T.you, kevin: T.kevin, bonus, clout: kit.clout });
    if (final) { T.you += bonus; state.flags.won = T.you >= T.kevin; }
  }
  // Pay, or sell what you've got, or owe.
  async function bill(last) {
    await host.card({ kind: 'bill', title: "TONIGHT'S BILL", lines: [`As agreed: $${BILL}`, ...(state.loan ? [`Loan, from your friends at OmniGorge: $${state.loan}`] : [])], foot: `$${kit.due}. Due now. You have $${kit.cash}.` });
    await host.tap(['Pay it'], []);
    if (kit.cash < kit.due && bag.places.some((p) => kit.offer(p, 'scrap') > 0)) await host.shop({ id: 'scrap', kit });
    if (kit.cash < kit.due && bag.has('watch')) await run(last(s));
    const owed = kit.due - kit.cash; state.flags.short = owed > 0; state.flags.debt = Math.max(0, owed);
    kit.change({ cash: -Math.min(book.cash, kit.due) });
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
    if (x.turn !== undefined) host.turn(x.turn);
    if (x.show) await host.show(x.show);
    if (x.music !== undefined) host.music(x.music);
    if (x.breath !== undefined) host.breath(x.breath);
    if (x.sfx) host.sfx(x.sfx);
    if (x.wait) await host.wait(x.wait);
    if (x.note) await host.note(val(x.note));
    if (x.card) await host.card({ ...x.card, foot: val(x.card.foot) });
    if (x.tap) { let i = await host.tap(x.tap, x.icons || []) || 0; if (x.needs && x.icons[i] && !bag.has(x.icons[i])) i = x.tap.length - 1;   // it went while the bag was open
      if (x.flag) state.flags[x.flag] = x.values[i] ?? x.values[0]; if (x.then) await run(x.then[i]); }
    if (x.cashOut) { if (Object.keys(book.positions).length) host.news({ sym: '', tone: 'weird', text: 'The market has shut. Your shares have been sold for you' }); book.closeAll(); showStats(); }
    if (x.flags || x.stats || x.cash || x.tally || x.take) change(x);
    if (x.give) await give(x.give, x.choose);
    if (x.shop) await host.shop({ id: x.shop, kit });
    if (x.sort) await sort(x.sort);
    if (x.carry) await carry();
    if (x.nerve) await nerve();
    if (x.search) await search();
    if (x.board) await board(x.board === 'final');
    if (x.bill) await bill(x.last);
    if (x.trade) await trade(x.trade);
    if (x.choose && !x.give) await choose(x.choose);
    if (x.end) ending = val(x.end);
  }

  const first = Math.max(0, from ? act.beats.findIndex((b) => b.id === from) : 0);
  s.floor = act.beats.slice(0, first + 1).filter((b) => b.floor).at(-1)?.floor;
  host.kit(kit); showStats();
  for (const beat of act.beats.slice(first)) {
    host.save(beat.id);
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
  const stats = { cash, clout: kit.clout, soul: state.soul, heat: state.heat, rank: state.rank };
  const again = await host.ending({ id: ending, chapter: act.chapter, next: act.next, title: val(end.title), verdict: val(end.verdict) + (act.short?.(s) || ''), cliffhanger: val(act.cliffhanger), stats, choices: [...state.choices] });
  return { ending, rank: state.rank, again };
}
/** Every choice in an act, in the order it is written (for tests and tools). */
export function choices(act) {
  const out = [], walk = (x) => { if (Array.isArray(x)) x.forEach(walk); else if (x?.choose?.options) { out.push(x.choose); x.choose.options.forEach((o) => walk(o.play)); } };
  act.beats.forEach((b) => walk(b.play)); return out;
}
