// Boot and flow: title -> cinematic -> chapter one -> chapter review -> title.
import * as THREE from 'three';
import { createGfx } from './gfx/gfx.js';
import { quality } from './gfx/quality.js';
import { createMats } from './gfx/mats.js';
import { studioEnv } from './gfx/env.js';
import { createAssets } from './core/assets.js';
import { createCast } from './gfx/cast.js';
import { audio } from './core/audio.js';
import { createDirector } from './cine/director.js';
import { SHOTS } from './cine/shots/index.js';
import { createTitle, TITLE_ASSETS } from './title3d.js';
import { createStage, GAME_ASSETS } from './stage.js';
import { createUI } from './ui/index.js';
import { Market } from './sim/market.js';
import { Book } from './sim/book.js';
import { createState, START_CASH } from './sim/state.js';
import { runAct } from './sim/story.js';
import { ACT1, LINES } from './content/act1.js';
import { pack, unpack } from './sim/save.js';
import { slots } from './minigames/index.js';

const params = new URLSearchParams(location.search), $ = (s) => document.querySelector(s);
const store = { get: (k) => { try { return localStorage.getItem(`vod.${k}`); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(`vod.${k}`, v); } catch { /* private mode */ } }, del: (k) => { try { localStorage.removeItem(`vod.${k}`); } catch { /* same */ } } };
const easy = () => store.get('easy') === '1';      // "Take your time": slower belts, longer warnings
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const gfx = createGfx($('#gl')), mats = createMats(), assets = createAssets(mats), cast = createCast(assets, mats, gfx);
const envs = new Map(), fired = new Set();
const ctx = {
  THREE, gfx, mats, assets, audio, cast, quality, portrait: gfx.portrait,
  env: (k = 'studio') => { if (!envs.has(k)) envs.set(k, studioEnv(gfx, k)); return envs.get(k); },
  /** Run fn once when shot time crosses `at`. */
  beat(key, t, at, fn) { const id = `${ctx.director?.shot}:${key}`; if (t < at) fired.delete(id); else if (!fired.has(id)) { fired.add(id); if (t < at + 0.4) fn(); } },
  voice: (who) => ctx.director?.level(who) ?? 0,
};
const ui = createUI($('#ui'), { audio });
if (params.has('mute')) audio.mute(true);

let view = null, market = null, tutorialPaused = false, last = performance.now(), frames = 0;
const dbg = (window.__vod = { ready: false, view: '', gfx: gfx.stats, frames: 0, quality });
function loop(now) {
  requestAnimationFrame(loop);
  const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, 0.25);
  if (document.hidden) return;
  if (market && !tutorialPaused) { let left = dt; while (left > 0) { const s = Math.min(left, 0.1); market.step(s); left -= s; } }
  if (!dbg.frozen) view?.frame(dt, raw);
  ui.tick(dt); dbg.frames = ++frames;
}
requestAnimationFrame(loop);

async function showTitle() {
  dbg.view = 'title'; market = new Market(Date.now() % 1e6);
  ui.loading(0.05, 'Inflating assets'); await assets.preload(TITLE_ASSETS, (p) => ui.loading(p, 'Inflating assets'));
  const title = createTitle(ctx); title.enter(); await gfx.compile(title.scene, title.camera); view = title; ui.loading(1);
  audio.music('title'); dbg.ready = true;
  const run = unpack(store.get('run'), ACT1);
  const choice = await new Promise((r) => { ctx.titleUI = ui.title({ market, hasSeenIntro: !!store.get('intro'), easy: easy(), onEasy: (on) => store.set('easy', on ? '1' : '0'), onCarry: run && (() => r('carry')), onStart: () => r('intro'), onSkipToGame: () => r('game') }); });
  await audio.unlock(); audio.sfx('slam'); ctx.titleUI.close();
  const first = choice === 'intro' ? makeDirector(0) : null; first?.d.prepare(0);
  await title.leave(); title.dispose(); view = null;
  if (first) await playIntro(first);
  return playGame(choice === 'carry' ? run : null);
}

function makeDirector() {
  const bar = ui.cine({ onSkip: () => d.skip() });
  const d = createDirector({ ctx, shots: SHOTS, audio, bar }); ctx.director = d; return { d, bar };
}
async function playIntro({ d, bar }, from = 0, at = 0) {
  dbg.view = 'intro'; view = d; setTimeout(() => assets.preload(GAME_ASSETS), 9000);
  const how = await d.play(from, at); store.set('intro', '1'); bar.close(); audio.music(null);
  if (how === 'skip') { audio.sfx('whoosh'); gfx.fx.fade = 1; }
  view = null; d.release(); ctx.director = null;
}

/** run (optional): a saved one, from unpack(). */
async function playGame(run = null) {
  dbg.view = 'game'; dbg.ready = false;
  if (!GAME_ASSETS.every(assets.has)) await assets.preload(GAME_ASSETS, (p) => ui.loading(Math.min(p, 0.99), 'Riding down to B7'));
  ui.loading(1); gfx.resetFx();
  const seed = run?.seed ?? (Number(params.get('seed')) || (Date.now() % 1e9)), state = run?.state || createState(), book = run?.book || new Book(START_CASH); market = run?.market || new Market(seed);
  const from = run?.beat || params.get('from');
  const stage = createStage(ctx); ui.bindMarket(market, book, state); audio.breath(0.03);
  let cue = 'office'; const setCue = (c) => { cue = c; audio.music(c); };
  const host = {
    scene: async (id, c) => { await stage.go(id); setCue(c || (id === 'boardroom' ? 'g-boardroom' : id === 'basement-eight' ? null : 'office')); },
    show: (o) => stage.show(o), wait: (s) => wait(s * 1000), sfx: (n) => audio.sfx(n), breath: (v) => audio.breath(v), music: (c) => setCue(c),
    note: (t) => ui.note(t), card: (c) => ui.card(c), tap: (l, i) => ui.tap(l, i),
    kit: (k) => { dbg.kit = k; ui.bag.bind(k); }, give: (o) => ui.bag.give(o), place: (o) => ui.bag.place(o), search: () => ui.bag.search({ easy: easy() }), save: (beat) => store.set('run', pack({ beat, seed, state, market, book })),
    shop: (o) => ui.bag.shop(o, (id) => { const l = LINES.find((x) => x.id === id); audio.say(id, l.text); return l.text; }),
    actor: (id, o) => stage.actor(id, o), turn: (x) => stage.turn(x),
    say: (l) => ui.say({ ...l, onVoice: (v) => stage.say(l.who, l.mood, v) }),
    choose: (o) => ui.choose(o),
    trade: async (o) => {
      stage.trading(true); const back = cue; audio.music('trade'); const base = book.net(market);
      const id = setInterval(() => { const gain = book.net(market) / Math.max(1, base) - 1; stage.greed(gain * 1.6); audio.intensity(0.35 + Math.min(0.65, Math.abs(gain) * 1.5)); }, 200);
      tutorialPaused = o.tutorial;
      const r = await ui.trade({ ...o, start() { tutorialPaused = false; o.start(); } }); clearInterval(id); stage.trading(false); stage.greed(0); audio.intensity(0.3); audio.music(back); return r;
    },
    news: (n) => { ui.news(n); if (n.tone === 'bad') stage.react('bad'); },
    stats: (s) => { ui.stats(s); const d = s.delta || {}; if ((d.clout || 0) > 0 || (d.cash || 0) > 0) stage.react('good'); else if ((d.clout || 0) < 0 || (d.heat || 0) > 0) stage.react('bad'); },
    minigame: async (slot, opts = {}) => {
      const g = slots[slot]; if (!g) return null; ui.bag.allow(false); const root = document.createElement('div'); root.className = `minigame mg-${slot}`; document.body.append(root);
      const say = (id) => { const l = LINES.find((x) => x.id === id); return { ...l, v: audio.say(id, l.text) }; }, limit = g.seconds ? wait((g.seconds + 25) * 1000) : new Promise(() => {});
      try { const r = await Promise.race([g.play({ root, audio, rng: Math.random, state, say, turn: stage.turn, easy: easy(), ...opts }), limit]); return r && slot === 'coffee' ? r.score : r ?? null; } catch (e) { console.error('minigame', e); return null; } finally { root.remove(); ui.bag.allow(true); }
    },
    ending: (c) => { store.del('run'); store.set(`chapter${c.chapter}`, JSON.stringify({ v: 2, outcome: c.id, stats: c.stats, flags: state.flags, bag: state.bag, tally: state.tally, debt: state.flags.debt || 0 })); setCue('ending'); audio.breath(0); return ui.ending(c); },
  };
  audio.preload?.(LINES.slice(0, 12).map((l) => l.id)); setTimeout(() => audio.preload?.(LINES.slice(12).map((l) => l.id)), 8000);
  view = stage; await stage.go(ACT1.beats.find((b) => b.id === from)?.scene || (state.flags.kevin === 'nights' ? 'elevator-last' : 'elevator-down')); dbg.ready = true; dbg.stage = stage; dbg.state = state; dbg.book = book; dbg.market = market;
  const next = (await runAct(ACT1, { host, state, market, book, from })).again;
  view = null; return next === 'replay' ? playGame() : showTitle();
}

(async () => {
  await assets.manifestReady;
  const shot = SHOTS.findIndex((s) => s.id === params.get('shot'));
  if (shot >= 0) { // look at one shot: ?shot=s01-coin&t=6&freeze
    const m = makeDirector(), at = Number(params.get('t')) || 0; view = m.d; m.d.play(shot, Math.max(0, at - 0.5)); addEventListener('pointerdown', () => audio.unlock(), { once: true });
    while (m.d.time < at + 0.01 || m.d.shot !== SHOTS[shot].id) await wait(16); if (params.has('freeze')) dbg.frozen = true; dbg.ready = true; dbg.view = 'shot'; ui.loading(1); return;
  }
  if (params.has('play')) { ui.loading(0.1, 'Riding down to B7'); addEventListener('pointerdown', () => audio.unlock(), { once: true }); return playGame(); }
  return showTitle();
})().catch((e) => { console.error(e); ui.loading(0, 'Something broke. Reload to be rehired.'); });
