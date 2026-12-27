// The bag on screen: a canvas flap that slides up, pockets left to right, a boot, a coat hanger, and a paper tag that says what
// a thing is. The same panel is both shops, the scrap table and the search. The rules are in js/sim/bag.js and js/sim/kit.js.
import { h, blob, squish, esc, wait, calm } from './shape.js';
import { itemIcon, icons } from './icons.js';
import { ITEMS, SHOPS } from '../content/items.js';

const BOOT = '<svg class="art" viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true"><path d="M26 4h34v28q30 5 34 20v12H26z"/><path class="ln" d="M26 56h68M34 14h16M34 23h16"/></svg>';
const HANGER = '<svg class="art hang" viewBox="0 0 120 60" aria-hidden="true"><path class="ln" d="M60 20q-1-6 5-8 7-4 1-9-6-3-9 3M60 20L112 52H8z"/></svg>';
const SATCHEL = '<svg viewBox="0 0 48 46" aria-hidden="true"><path d="M16 13q0-10 8-10t8 10" fill="none"/><path d="M5 13h38l-2 30H7z" fill="#8a865c"/><path d="M5 13h38l-3 14q-16 6-32 0z" fill="#a39e6c"/><path d="M21 25h6v8h-6z" fill="#ffc23d"/></svg>';

export function createBagUI(root, audio, keys, talk) {
  let kit = null, S = null, changed = false, allow = true;
  const tab = h('button', 'bagtab', `${SATCHEL}<b></b>`); tab.hidden = true; tab.setAttribute('aria-label', 'Open your bag'); root.append(tab);
  tab.addEventListener('click', () => { if (!S && allow) { audio.sfx('zip'); open({ mode: 'look', title: 'Your bag' }); } });
  const count = () => { if (!kit) return; const n = kit.bag.places.filter((p) => kit.bag.at(p)).length; tab.lastChild.textContent = n || ''; };
  const name = (id) => ITEMS[id].name, low = (id) => name(id)[0].toLowerCase() + name(id).slice(1);

  function open(o) {
    S?.end(null);
    return new Promise((res) => {
      const el = h('div', `bagw b-${o.mode}`), p = h('section', 'bagp'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', o.title);
      const veil = h('div', 'veil'); const body = h('div', 'bagb'); p.append(body); el.append(veil, p); blob(p, { r: 24, wob: 2.6 }); root.append(el); tab.hidden = true; changed = false;
      const me = S = { ...o, el, p: body, sel: o.sel ?? null, sure: null, said: '', planted: null, busy: false,
        end(v) { if (S !== me) return; S = null; el.classList.add('out'); setTimeout(() => el.remove(), 260); tab.hidden = !allow; count(); res(v); if (changed) talk.again(); } };
      veil.addEventListener('click', () => { if (o.mode === 'look' || o.mode === 'give') shut(); });
      draw(); p.classList.add('rise'); setTimeout(() => p.classList.remove('rise'), 420);
    });
  }
  const shut = (v = null) => { audio.sfx('zip', -4); S?.end(v); };
  const act = (fn, sound) => { const r = fn(); if (r !== false && r !== null && r !== 0) { changed = true; if (sound) audio.sfx(sound); } return r; };

  /* ---- what you can do with the thing you've tapped */
  function actions() {
    const B = kit.bag, out = [], add = (label, fn, cls = '', asks = false) => out.push({ label, fn, cls, asks }), M = S.mode;
    if (M === 'place') {
      if (S.sel !== null) { const old = B.at(S.sel); add(`Lose the ${low(old)}`, () => { audio.sfx('drag'); shut(S.sel); }, 'bad'); }
      add('Leave it', () => shut('left')); return out;
    }
    if (S.good) { const why = kit.cannotBuy(S.good), g = S.good; if (!why) add(`Buy it. $${ITEMS[g].buy}`, () => { act(() => kit.buy(g), 'buy'); S.good = null; const at = B.find(g); S.sel = at; S.said = g === 'rucksack' ? 'Two more pockets, on the right.' : ''; }, 'go'); else S.said = why; return out; }
    if (S.sel === null) return out;
    const at = S.sel, id = B.at(at), it = ITEMS[id]; if (!id) return out;
    const offer = SHOPS[S.shop]?.buys ? kit.offer(at, S.shop) : 0;
    if (offer) add(`Sell it. $${offer}`, () => { act(() => kit.sell(at, S.shop), 'sell'); S.sel = null; S.said = S.mode === 'scrap' ? (kit.cash < kit.due ? `Sold. $${kit.due - kit.cash} to go.` : 'Sold. That covers it.') : 'Sold.'; }, 'go');
    if (S.shop === 'coat' && id === 'watch') add('Offer it', () => { S.said = `“${S.say('d_notthat')}”`; });
    if (M === 'search' && it.hot && !S.planted) add("Kevin's bag", () => move(at, 'kevin'), 'bad');
    if (M !== 'scrap') {
      if (it.use && at !== 'shoe') add(it.use, () => { const said = act(() => kit.use(at), id === 'packet' ? 'coin' : 'bite'); S.sel = null; S.said = said || ''; });
      if (B.fits(id, 'worn') && at !== 'worn') add('Wear', () => move(at, 'worn'));
      if (at === 'worn' || at === 'shoe') add(at === 'worn' ? 'Take off' : 'Take out', () => { const f = B.data.pockets.indexOf(null); if (f < 0) S.said = 'No pocket free.'; else move(at, f); });
      if (it.small && at !== 'shoe') add('Shoe', () => move(at, 'shoe'));
      add(S.sure === at ? 'Gone for good?' : 'Drop', () => { if (S.sure !== at) { S.sure = at; return; } act(() => kit.drop(at), 'drag'); S.sel = null; S.said = `You leave the ${low(id)} behind.`; }, S.sure === at ? 'bad' : '', true);   // asks twice
    }
    return out;
  }
  function move(from, to) {
    const B = kit.bag; S.sure = null; S.said = '';
    if (from === 'kevin') { if (to === 'kevin') return; const f = typeof to === 'number' && !B.at(to) ? to : B.data.pockets.indexOf(null); if (f < 0) { S.said = 'No pocket free.'; return; } B.place(S.planted, f); S.planted = null; S.sel = f; changed = true; audio.sfx('pick'); return; }
    const id = B.at(from);
    if (to === 'kevin') {
      if (S.planted) { S.said = "There's only room for one."; return; }
      if (!ITEMS[id].hot) { S.said = 'Nobody would mind him having that.'; return; }
      kit.drop(from); S.planted = id; S.sel = null; changed = true; audio.sfx('land'); S.said = "It's under his jumper. He folds his jumpers."; return;
    }
    if (kit.move(from, to)) { changed = true; S.sel = to; audio.sfx('land'); }
    else { S.said = to === 'shoe' ? "It won't go in a shoe." : to === 'worn' ? "You can't wear that." : "It won't go there."; audio.sfx('land', -8); }
  }
  function tapPlace(at) {
    const B = kit.bag, id = at === 'kevin' ? S.planted : B.at(at); if (S.busy) return;
    S.sure = null; S.good = null; S.said = '';
    if (S.mode === 'place') {
      if (!B.fits(S.id, at)) { S.said = at === 'shoe' ? "It won't go in a shoe." : "You can't wear that."; audio.sfx('land', -8); return draw(); }
      if (!id) { audio.sfx('land'); return shut(at); }
      S.sel = at; audio.sfx('pick'); return draw();
    }
    if (id && at === 'kevin') move('kevin', 0);
    else if (id) { S.sel = S.sel === at ? null : at; audio.sfx('pick'); }
    else if (S.sel !== null) move(S.sel, at);
    draw();
  }

  /* ---- drawing it. Small enough to redo from scratch each time */
  function cell(at, label) {
    const id = at === 'kevin' ? S.planted : kit.bag.at(at), pocket = typeof at === 'number', lit = S.mode === 'search' && pocket && at < kit.searched;
    const b = h('button', `cell ${pocket ? 'pocket' : at} ${id ? 'has' : ''} ${S.sel === at ? 'sel' : ''} ${lit ? 'lit' : ''}`, `${at === 'shoe' ? BOOT : at === 'worn' ? HANGER : ''}<span class="in">${id ? itemIcon(id) : ''}</span>${label ? `<em>${label}</em>` : ''}${id && ITEMS[id].hot ? '<u aria-hidden="true"></u>' : ''}`);
    b.dataset.at = at; b.setAttribute('aria-label', `${pocket ? `Pocket ${at + 1}` : at === 'kevin' ? "Kevin's bag" : at === 'worn' ? 'Worn' : 'Shoe'}: ${id ? name(id) : 'empty'}`);
    if (S.fresh === at && !calm()) b.classList.add('fresh');
    const target = S.mode === 'place' ? kit.bag.fits(S.id, at) && !id : S.sel !== null && S.sel !== at && !id && (at === 'kevin' ? ITEMS[kit.bag.at(S.sel)]?.hot : kit.bag.fits(kit.bag.at(S.sel), at));
    b.classList.toggle('open', !!target); return b;
  }
  function draw() {
    if (!S) return; const { p } = S, B = kit.bag, shop = SHOPS[S.shop]; p.textContent = '';
    const top = h('header', 'flap', `<h2>${esc(S.title)}</h2><p class="due">Tonight: $${kit.due}</p>`); p.append(top);
    if (S.mode === 'search') { const k = h('div', 'his', "<span>Kevin's bag. It's open. There's room for one thing.</span>"); k.append(cell('kevin')); p.append(k); }
    const acts = S.busy ? [] : actions(), id = S.mode === 'place' ? S.id : S.good || (S.sel !== null ? B.at(S.sel) : null), it = id && ITEMS[id];
    const worth = it && !S.good && S.mode !== 'place' ? (S.mode === 'scrap' ? (kit.offer(S.sel, 'scrap') ? '' : 'Nobody wants it.') : SHOPS[S.shop]?.buys ? '' : it.sell ? `Worth $${it.sell} to the right coat.` : '') : '';
    const tag = h('div', 'tagp', it ? `${itemIcon(id)}<div><h3>${esc(it.name)}</h3><p>${esc(it.tag)}</p>${it.hot && !S.said ? '<p class="hotw">Trouble, if somebody finds it on you.</p>' : ''}${S.said ? `<p class="said">${esc(S.said)}</p>` : worth ? `<p class="wr">${worth}</p>` : ''}</div>` : `<div><p class="${S.said ? 'said' : ''}">${esc(S.said || S.hint || 'Tap a thing to see what it is. Drag it to move it.')}</p></div>`);
    if (acts.length) { const row = h('div', 'doing'); for (const a of acts) { const b = h('button', `do ${a.cls}`, `<span class="in">${esc(a.label)}</span>`); b.addEventListener('click', () => { if (!S || S.busy) return; const was = S;   // a second tap while it's closing
         if (!a.asks) S.sure = null; a.fn(); if (S === was) draw(); }); row.append(b); squish(b, { r: 13, wob: 1.4, shine: false }); } tag.append(row); }
    p.append(tag);
    // under the tag, so that a longer tag grows upwards and nothing moves under the thumb
    if (shop?.goods.length) {
      const g = h('div', `goods n${shop.goods.length}`); g.setAttribute('aria-label', 'For sale');
      for (const id of shop.goods) {
        const mine = kit.cannotBuy(id) === 'You have one', b = h('button', `good ${S.good === id ? 'sel' : ''} ${mine ? 'mine' : kit.cash < ITEMS[id].buy ? 'dear' : ''}`, `${itemIcon(id)}<b>${mine ? 'Yours' : `$${ITEMS[id].buy}`}</b>`);
        b.setAttribute('aria-label', `${name(id)}, $${ITEMS[id].buy}`); b.addEventListener('click', () => { if (!S || S.busy) return; S.good = S.good === id ? null : id; S.sel = null; S.said = ''; audio.sfx('pick'); draw(); }); g.append(b);
      }
      p.append(g);
    }
    const row = h('div', `pockets n${B.data.pockets.length}`); B.data.pockets.forEach((_, i) => row.append(cell(i))); p.append(row);
    const ends = h('div', 'ends'); ends.append(cell('shoe', 'Shoe'), cell('worn', 'Worn'));
    if (S.mode !== 'place') { const done = h('button', 'bagdone', `<span class="in">${esc(S.done || 'Shut the bag')}</span>`); done.addEventListener('click', () => { if (!S || S.busy) return; if (S.mode === 'search') look(); else shut(); }); ends.append(done); squish(done, { r: 15, wob: 1.8 }); if (S.busy) done.disabled = true; }
    p.append(ends); blob(tag, { kind: 'torn', r: 4, wob: 1.1 }); S.fresh = null;
  }

  /* ---- dragging: from any place to any other */
  let drag = null;
  root.addEventListener('pointerdown', (e) => {
    const c = e.target.closest?.('.cell'); if (!c || !S || S.busy || drag) return;
    const at = isNaN(c.dataset.at) ? c.dataset.at : +c.dataset.at; drag = { id: e.pointerId, at, x: e.clientX, y: e.clientY, ghost: null, has: c.classList.contains('has') };
  });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return; const d = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    if (!drag.ghost && d > 9 && drag.has && S && S.mode !== 'place') { const it = drag.at === 'kevin' ? S.planted : kit.bag.at(drag.at); drag.ghost = h('div', 'ghost', itemIcon(it)); root.append(drag.ghost); S.p.querySelector(`[data-at="${drag.at}"]`)?.classList.add('lifted'); audio.sfx('pick'); }
    if (drag.ghost) drag.ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  });
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; d.ghost?.remove(); if (!S) return;
    const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.cell'), to = t ? (isNaN(t.dataset.at) ? t.dataset.at : +t.dataset.at) : null;
    if (e.type === 'pointercancel') return draw();
    if (!d.ghost) { if (to === d.at) tapPlace(to); return; }
    S.good = null; if (to !== null && to !== d.at) move(d.at, to); draw();
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  root.addEventListener('click', (e) => { if (e.detail === 0) { const c = e.target.closest?.('.cell'); if (c && S) tapPlace(isNaN(c.dataset.at) ? c.dataset.at : +c.dataset.at); } });   // keyboard

  /* ---- Brenda looks, one pocket a second */
  async function look() {
    const me = S, res = kit.bag.search(kit.state.heat); let flask = false;
    me.busy = true; me.sel = null; me.said = ''; me.hint = 'She licks her thumb.'; draw();
    if (kit.bag.holds('flask')) { const f = h('button', 'do go slide', `<span class="in">${itemIcon('flask')}Slide her the flask</span>`); f.addEventListener('click', () => { if (kit.spend('flask')) { flask = true; audio.sfx('zip'); f.remove(); } }); me.p.querySelector('.tagp').append(f); squish(f, { r: 13, wob: 1.6 }); }
    const slow = me.easy ? 2 : 1; await wait(800 * slow);
    for (let i = 0; i < res.pockets && !flask; i++) {
      const c = me.p.querySelector(`[data-at="${i}"]`); c?.classList.add('looking'); audio.sfx('land', i * 2); await wait(1000 * slow); if (flask) break;
      if (res.found?.at === i) { c?.classList.add('caught'); audio.sfx('glass'); await wait(700); break; }
      c?.classList.remove('looking'); c?.classList.add('okd');
    }
    if (!flask && res.found?.at === 'worn') { me.p.querySelector('.worn')?.classList.add('looking', 'caught'); audio.sfx('glass'); await wait(900); }
    await wait(flask ? 500 : 250); me.end({ planted: me.planted, flask });
  }

  keys.push((e) => { if (S) { if (e.key === 'Escape' && ['look', 'give', 'shop'].includes(S.mode)) shut(); return e.key === 'Escape'; } if (e.key === 'b' && !tab.hidden) { tab.click(); return true; } return false; });
  return {
    bind(k) { kit = k; allow = true; tab.hidden = false; count(); },
    /** Off during work, trades and the title. */
    allow(on) { allow = on; tab.hidden = !on || !kit || !!S; if (!on && S?.mode === 'look') S.end(null); },
    unbind() { S?.end(null); kit = null; tab.hidden = true; }, count,
    give: ({ id, at }) => { audio.sfx('zip'); return open({ mode: 'give', title: 'Your bag', sel: typeof at === 'number' ? at : null, fresh: at }); },
    place: ({ id }) => { audio.sfx('zip'); return open({ mode: 'place', id, title: kit.bag.room() ? 'Where does it go?' : 'Something has to go', said: '' }); },
    async shop({ id }, say) { const s = SHOPS[id]; audio.sfx('ding'); await open({ mode: id === 'scrap' ? 'scrap' : 'shop', shop: id, title: s.title, done: s.leave, hint: id === 'scrap' ? `You're $${kit.due - kit.cash} short. Everything has a price, at midnight.` : id === 'coat' ? 'Tap a thing on the coat to see it. Tap one of yours, and she says what she’d pay.' : s.note, say }); changed = false; },
    search: ({ easy } = {}) => open({ easy, mode: 'search', title: `She checks the first ${kit.searched > 1 ? kit.searched : 'one'}`, done: 'Ready', hint: 'Move things about. Take as long as you like. The shoe is never searched.' }),
  };
}
