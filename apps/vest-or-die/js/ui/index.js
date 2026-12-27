import { h, blob, tickShapes, esc, wait, clamp } from './shape.js';
import { createHud, createNews } from './hud.js';
import { createDialogue } from './dialogue.js';
import { createBagUI } from './bag.js';
import { createTrade } from './trade.js';
import { createEnding } from './ending.js';
import { createCine } from './cinebar.js';
import { createTitle } from './title.js';
import * as T from '../content/tickers.js';

// Every call into the audio module goes through here, so the UI also runs in silence.
function safeAudio(a) {
  const t = (fn, d) => { try { const r = fn(); return r === undefined ? d : r; } catch { return d; } };
  let m = false;
  return {
    sfx: (n, semi) => { t(() => a?.sfx?.(n, semi)); },
    say: (id) => (id && a?.say ? t(() => a.say(id), null) : null),
    level: (v) => t(() => v?.level?.(), 0) || 0,
    stopVoice: () => { t(() => a?.stopVoice?.()); },
    intensity: (v) => { t(() => a?.intensity?.(v)); },
    mute: (v) => { m = v; t(() => a?.mute?.(v)); },
    get muted() { return !!(a?.muted ?? m); },
  };
}

export function createUI(root, { audio } = {}) {
  root.classList.add('ui');
  const A = safeAudio(audio), keys = [];
  const layers = {};
  for (const n of ['hudL', 'talkL', 'bagL', 'tradeL', 'newsL', 'topL']) root.append(layers[n] = h('div', `layer ${n}`));
  const table = T.TICKERS || T.default || {};
  const state = {
    market: null, book: null, state: null, cine: null, title: null,
    syms: () => (Array.isArray(table) ? table : Object.entries(table).map(([sym, v]) => ({ sym, ...v }))),
    open: (m, s) => { if (m.open) return m.open(s); const x = m.history(s)?.[0]; return typeof x === 'number' ? x : x?.p ?? x?.price ?? x?.v ?? 0; },
  };
  const hud = createHud(layers.hudL), news = createNews(layers.newsL, A.sfx);
  const talkKeys = [], talk = createDialogue(layers.talkL, A, talkKeys), bag = createBagUI(layers.bagL, A, keys, talk); keys.push(...talkKeys);
  const desk = createTrade(layers.tradeL, A, state, hud, keys, root);
  // a bet that settles after the phone is put away still gets reported
  state.onSettle = (e) => news.push({ sym: e.sym, tone: e.profit > 0 ? 'good' : 'bad', text: e.dollars > 1 ? `your ${e.kind.toUpperCase()} paid $${Math.round(e.dollars)}.` : `your ${e.kind.toUpperCase()} expired worthless.` });
  const cine = createCine(layers.topL, A, state), title = createTitle(layers.topL, A, state);
  const ending = createEnding(layers.topL, A);

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || state.cine) return;
    const onBtn = document.activeElement?.tagName === 'BUTTON' && !document.activeElement.classList.contains('balloon');
    if (onBtn && (e.key === ' ' || e.key === 'Enter')) return;
    for (const k of keys) if (k(e)) { e.preventDefault(); return; }
  });

  let load = null;
  return {
    say: talk.say, choose: talk.choose, note: talk.note, card: talk.card, tap: talk.tap, stats: (x) => { hud.stats(x); bag.count(); }, bag,
    trade: async (o) => { bag.allow(false); try { return await desk.trade(o); } finally { bag.allow(true); } },
    ending: (o) => { bag.unbind(); return ending(o); },
    title: (o) => { bag.unbind(); hud.show(false); return title(o); }, cine: (o) => { hud.show(false); return cine(o); },
    news: (n) => news.push(n),
    bindMarket(market, book, st) { state.market = market; state.book = book; state.state = st; desk.bind(); },
    hud: (on) => hud.show(on),
    loading(p, text) {
      if (p >= 1) { if (load) { const l = load; load = null; l.set(1); setTimeout(() => l.el.classList.add('out'), 160); setTimeout(() => l.el.remove(), 560); } return; }
      if (!load) {
        const el = h('div', 'loading', '<div class="lk"><p class="lt"></p><div class="tube"><span><i></i></span></div><p class="pc"></p></div>');
        el.setAttribute('role', 'progressbar'); layers.topL.append(el); blob(el.querySelector('.tube'), { r: 20, wob: 2.4 });
        const i = el.querySelector('i'), pc = el.querySelector('.pc'), lt = el.querySelector('.lt');
        load = { el, lt, set(v) { i.style.transform = `translateX(${(clamp(v) * 100 - 100).toFixed(1)}%)`; pc.textContent = `${Math.round(clamp(v) * 100)}%`; el.setAttribute('aria-valuenow', Math.round(v * 100)); } };
      }
      load.set(p); load.lt.textContent = text || 'Warming up the greed';
    },
    async titleCard(text, sub) {
      const el = h('div', 'tcard', `<div class="tc"><h2>${esc(text)}</h2></div>${sub ? `<p>${esc(sub)}</p>` : ''}`);
      layers.topL.append(el); blob(el.firstChild, { r: 14, wob: 3 }); if (sub) blob(el.lastChild, { r: 9, wob: 1.4 }); A.sfx('slam');
      await wait(1900); el.classList.add('out'); setTimeout(() => el.remove(), 320);
    },
    tick(dt) {
      dt = Math.min(dt || 0, 0.25); // same cap as the market in main.js
      tickShapes(dt); talk.tick(dt); desk.tick(dt); news.tick(dt); state.cine?.tick(dt); state.title?.tick(dt);
    },
  };
}
