import { h, blob, clamp, money, calm, esc } from './shape.js';
import { gauge, mouth, icons } from './icons.js';

const reelHTML = `<i>${[...'0123456789'].map((d) => `<b>${d}</b>`).join('')}</i>`;

export function createHud(root) {
  const el = h('div', 'hud'); el.hidden = true;
  const cash = h('div', 'cash'), reels = h('span', 'reels'), cashSR = h('span', 'sr');
  const worth = h('span', 'worth'); cash.append(cashSR, reels, worth); blob(cash, { r: 14, wob: 1.8 });
  const cells = {}, cur = {};
  const gs = h('div', 'gauges');
  for (const k of ['clout', 'soul', 'heat']) {
    const g = h('div', `g g-${k}`, `${gauge(k)}<span class="num">0</span><span class="lab">${k[0].toUpperCase() + k.slice(1)}</span>`);
    cells[k] = { el: g, num: g.querySelector('.num'), fill: g.querySelector('.fill'), mouth: g.querySelector('.mouth') };
    gs.append(g);
  }
  blob(gs, { r: 16, wob: 1.6 });
  const lift = h('div', 'lift', `<span class="arr">${icons.up}</span><span class="fl"><span class="now">B7</span></span>`);
  blob(lift, { r: 9, wob: 1 });
  el.append(cash, gs, lift); root.append(el);

  let shown = null, floor = null;
  function setCash(v, quiet) {
    const n = Math.round(v); if (n === shown) return;
    const txt = money(n), old = [...reels.children];
    // keyed from the right so digits keep their reel
    const want = [...txt];
    while (reels.children.length > want.length) reels.firstChild.remove();
    while (reels.children.length < want.length) reels.prepend(h('span'));
    want.forEach((c, i) => {
      const r = reels.children[i], isD = c >= '0' && c <= '9';
      if (isD) { if (!r.classList.contains('reel')) { r.className = 'reel'; r.innerHTML = reelHTML; } r.style.setProperty('--d', c); }
      else if (r.textContent !== c || r.className) { r.className = c === ',' || c === '.' ? 'pt' : 'ch'; r.textContent = c; }
    });
    cashSR.textContent = `Cash ${txt}`;
    el.classList.toggle('long', want.length > 5);
    if (shown !== null && !quiet && old.length) bump(cash, n > shown ? 'up' : 'dn');
    shown = n;
  }
  // cash alone looks like a loss right after buying, so say what it all adds up to
  let wLast = '';
  function setNet(net, c = shown) {
    const s = net != null && Math.abs(net - c) >= 1 ? `worth ${money(net)}` : '';
    if (s !== wLast) { worth.textContent = wLast = s; cash.classList.toggle('has-worth', !!s); }
  }
  function bump(t, c) { t.classList.remove('up', 'dn'); if (calm()) return; void t.offsetWidth; t.classList.add(c); }
  function pop(t, text, good) {
    const p = h('span', `delta ${good ? 'good' : 'bad'}`, esc(text)); t.append(p);
    setTimeout(() => p.remove(), 1700);
  }
  return {
    el, setCash, setNet,
    show(on = true) { el.hidden = !on; },
    stats({ cash: c, net, clout, soul, heat, rank, floor: location, delta } = {}) {
      el.hidden = false;
      const d = delta && typeof delta === 'object' ? delta : {};
      if (c != null) {
        const diff = d.cash ?? (shown === null ? 0 : c - shown);
        setCash(c); if (Math.abs(diff) >= 1) pop(cash, money(diff, true), diff > 0);
      }
      setNet(net);
      for (const [k, v] of Object.entries({ clout, soul, heat })) {
        if (v == null) continue;
        const g = cells[k], prev = cur[k], diff = Math.round(d[k] ?? (prev == null ? 0 : v - prev)); cur[k] = v;
        const f = clamp(v / 100); g.num.textContent = Math.round(v);
        g.fill.style.transform = `translateY(${(29 - f * 26).toFixed(1)}px)`;
        g.mouth.setAttribute('d', mouth(k, k === 'heat' ? 0.6 - f * 2 : f * 2 - 0.7));
        g.el.classList.toggle('hot', k === 'heat' ? f > 0.6 : false);
        g.el.classList.toggle('low', k === 'soul' && f < 0.25);
        if (diff) { pop(g.el, `${diff > 0 ? '+' : '−'}${Math.abs(diff)}`, k === 'heat' ? diff < 0 : diff > 0); bump(g.el, diff > 0 ? 'up' : 'dn'); }
      }
      const name = rank; if (location) rank = location;
      else if (rank != null && !/^(PH|[BG]?\d+)$/i.test(rank)) rank = /intern/i.test(rank) ? 'B7' : '2';
      if (rank != null && String(rank) !== floor) {
        const fl = lift.querySelector('.fl'), n = h('span', 'now', esc(rank)), o = fl.lastElementChild;
        const num = (r) => { const m = /(-?\d+)/.exec(r); return m ? (/^B/i.test(r) ? -m[1] : +m[1]) : 99; };
        const upw = floor === null || num(String(rank)) >= num(floor);
        lift.classList.toggle('downw', !upw);
        fl.style.setProperty('--n', Math.max(2, String(rank).length));
        if (floor !== null && !calm()) { o.className = `now ${upw ? 'outU' : 'outD'}`; n.classList.add(upw ? 'inU' : 'inD'); fl.append(n); setTimeout(() => o.remove(), 900); lift.classList.add('ding'); setTimeout(() => lift.classList.remove('ding'), 1600); }
        else o.replaceWith(n);
        lift.setAttribute('aria-label', `Floor ${rank}, ${name}`); floor = String(rank);
      }
    },
  };
}

// Breaking-news strip. One at a time, newest pushes the old one along.
export function createNews(root, sfx) {
  const box = h('div', 'newsbox'); box.setAttribute('role', 'status'); root.append(box);
  const q = []; let cur = null, t = 0;
  const next = () => {
    const n = q.shift(); if (!n) return;
    cur = h('div', `news ${n.tone || 'weird'}`, `<span class="flag">${n.tone === 'good' ? 'Lovely!' : n.tone === 'bad' ? 'Uh-oh!' : 'What?!'}</span><p>${n.sym ? `<b class="sym">${esc(n.sym)}</b> ` : ''}${esc(n.text)}</p>`);
    box.append(cur); blob(cur, { kind: 'torn', r: 5, wob: 1.2 }); blob(cur.firstElementChild.nextElementSibling, { r: 8, wob: 1 });
    t = Math.max(3.4, n.text.length * 0.065 + 1.6); sfx('news');
  };
  return {
    push(n) { q.push(n); if (q.length > 2) q.shift(); if (cur) t = Math.min(t, 1.2); },
    tick(dt) {
      if (cur && (t -= dt) <= 0) { const o = cur; cur = null; o.classList.add('out'); setTimeout(() => o.remove(), 260); }
      if (!cur && q.length) next();
    },
  };
}
