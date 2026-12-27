import { h, blob, squish, boil, esc, clamp, money, wait, calm } from './shape.js';
import { icons } from './icons.js';

const INK = '#1d0b2e', CREAM = '#fff3d6', LIME = '#c6ff1a', MAG = '#ff2d87', TANG = '#ff8a1f';
const PAST = 24, rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixT = {}; // colour ramp cold -> hot, cached
function heat(m) {
  const k = Math.round(clamp(m, -1, 1) * 10); if (mixT[k]) return mixT[k];
  const a = rgb('#ffc23d'), b = rgb(k < 0 ? MAG : '#8dff00'), f = Math.abs(k) / 10;
  return (mixT[k] = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * f)).join()})`);
}
const px = (v) => (v >= 1000 ? v.toFixed(0) : v.toFixed(2));

export function createTrade(layer, audio, S, hud, keys, root) {
  let T = null, off = null;
  const cur = () => T;

  function onBook(e) {
    hud.setCash(S.book.cash);
    if (e.type === 'settle' && !T) S.onSettle?.(e);
    if (!T) return;
    if (e.type === 'buy') { audio.sfx('buy'); T.flash = 1; T.say(`Bought ${e.sym} at $${px(e.price)}`); }
    if (e.type === 'option') { audio.sfx('buy'); T.flash = 1; T.say(`${e.kind === 'call' ? 'CALL' : 'PUT'} on ${e.sym}. Fifteen seconds. Pray.`); }
    if (e.type === 'sell' || e.type === 'settle') {
      const win = e.profit > 0.5, flat = Math.abs(e.profit) <= 0.5;
      audio.sfx(win ? 'win' : flat ? 'sell' : 'lose');
      T.stamp(flat ? 'Even' : win ? (e.type === 'settle' ? 'Paid!' : 'Ka-ching!') : (e.type === 'settle' ? 'Gone' : 'Ouch'), flat ? '' : money(e.profit, true), flat ? 'flat' : win ? 'win' : 'loss');
      if (win) T.coins(Math.min(26, 8 + Math.round((e.profit / Math.max(1, e.dollars - e.profit)) * 14)));
    }
    T.slow = 9;
  }

  function trade({ seconds = 30, title = 'Market open', goal = '', focus, tutorial, limit = 30, start: onStart } = {}) {
    if (!S.market || !S.book) return Promise.resolve(null);
    T?.finish();
    return new Promise((res) => {
      const m = S.market, book = S.book, syms = S.syms(), start = book.net(m);
      const el = h('div', 'desk'), ph = h('section', 'phone'); ph.setAttribute('aria-label', `Trading phone: ${title}`);
      ph.innerHTML = `<div class="ant" aria-hidden="true"></div>
        <header><div class="tt"><h2>${esc(title)}</h2>${goal ? `<p>${esc(goal)}</p>` : ''}<p class="lim"></p></div><div class="time" role="timer">${icons.clock}<b></b></div></header>
        <div class="view"><div class="tabs" role="tablist"></div><div class="chart"></div><canvas aria-hidden="true"></canvas><div class="over"><div class="px"><span class="co"></span><b></b><i></i></div></div></div>
        <div class="ctl"><div class="pl"><span class="pin"><em></em><b></b></span></div>
        <div class="stake" role="radiogroup" aria-label="How much to put in"><span>Use</span></div>
        <div class="acts"></div></div>`;
      el.append(ph); layer.append(el); root.classList.add('trading');
      const $ = (s) => ph.querySelector(s), body = blob(ph, { r: 34, wob: 2.6 });
      const view = $('.view'), over = $('.over'), chart = $('.chart'), cv = $('canvas'), g = cv.getContext('2d');
      const timeEl = $('.time'), timeB = $('.time b'), pl = $('.pl'), plT = $('.pl em'), plB = $('.pl b'), pxB = $('.px b'), pxI = $('.px i'), co = $('.px .co'), lim = $('.lim');
      blob(timeEl, { r: 14, wob: 1.4 }); blob(chart, { r: 16, wob: 1.6 }); blob(pl, { r: 12, wob: 1.6 });

      let sym = syms.some((s) => s.sym === focus) ? focus : syms[0].sym, want = Math.round(limit * 2 / 3), left = seconds, closing = false;
      let t10 = 9, now = m.time ?? 0, dp = m.price(sym), lo = 0, hi = 0, fut = 5, mom = 0, lastS = -1, note = 0, W = 0, H = 0, dpr = 1, box = null, wobT = 0;
      const parts = [];

      const tabs = syms.map((s, i) => {
        const b = h('button', 'tab', `<span class="in"><b>${esc(s.sym)}</b><i></i></span>`); b.setAttribute('role', 'tab'); b.setAttribute('aria-label', `${s.name || s.sym}`);
        b.addEventListener('click', () => pick(i)); $('.tabs').append(b); squish(b, { r: 11, wob: 1.2, shine: false });
        return { b, s: s.sym, pct: b.querySelector('i'), last: '' };
      });
      const stakes = [1, 2, 3].map((n) => {
        const f = Math.round((limit * n) / 3), b = h('button', 'stk', `<span class="in">$${f}</span>`); b.setAttribute('role', 'radio');
        b.addEventListener('click', () => { if (f > book.left + 0.5) { audio.sfx('lose'); T.say(short()); return; } want = f; audio.sfx('click'); T.slow = 9; }); $('.stake').append(b); squish(b, { r: 13, wob: 1.2, shine: false });
        return { b, f };
      });
      // What the next order puts in: the stake you picked, or the biggest one that still fits, or whatever's left.
      const short = () => (book.cash < 1 ? 'No cash left' : book.left < 1 ? `Intern account. $${limit} a session.` : book.left < book.cash - 0.5 ? `Only ${money(book.left)} of your limit left` : `You have ${money(book.cash)}`);
      const picked = () => { const fit = stakes.filter((s) => s.f <= book.left + 0.5).map((s) => s.f); return fit.includes(want) ? want : fit.at(-1) ?? 0; };
      const spend = () => (book.left < 1 ? want : Math.min(picked() || book.left, book.left));   // nothing left: ask anyway, and the book says why not
      const drawStake = () => { const p = picked(); stakes.forEach((s) => { s.b.classList.toggle('on', s.f === p); s.b.classList.toggle('off', s.f > book.left + 0.5); s.b.setAttribute('aria-checked', String(s.f === p)); }); };
      const mk = (c, l, ic, fn) => { const b = h('button', `act ${c}`, `<span class="in">${ic}<span class="l"><b>${l}</b><small></small></span></span>`); b.addEventListener('click', fn); $('.acts').append(b); squish(b, { r: 18, wob: 2 }); return { b, sm: b.querySelector('small'), last: '' }; };
      const order = (r, b) => { if (!r.ok) { audio.sfx('lose'); T.say(r.reason); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } else navigator.vibrate?.(12); };
      const buy = mk('buy', 'BUY', '', () => order(book.buy(sym, spend()), buy.b));
      const sell = mk('sell', 'SELL', '', () => order(book.sell(sym, 1), sell.b));
      const call = mk('call', 'CALL', icons.up, () => order(book.option(sym, 'call', spend()), call.b));
      const put = mk('put', 'PUT', icons.down, () => order(book.option(sym, 'put', spend()), put.b));
      const back = h('button', 'leave', '<span class="in">Back to work</span>'); $('.ctl').append(back); squish(back, { r: 12, wob: 1.2, shine: false });
      back.addEventListener('click', () => { audio.sfx('click'); close(); });
      call.sm.textContent = 'goes up · 15 s'; put.sm.textContent = 'goes down · 15 s';

      function pick(i, quiet) {
        const s = tabs[i]; if (!s) return; sym = s.s; dp = m.price(sym); lo = hi = 0; mom = 0; if (!quiet) audio.sfx('click');
        tabs.forEach((x) => { x.b.classList.toggle('on', x === s); x.b.setAttribute('aria-selected', String(x === s)); });
        co.textContent = syms[i].name || sym; T && (T.slow = 9);
      }
      let tut = null;
      const measure = () => {
        dpr = Math.min(2, devicePixelRatio || 1); W = view.offsetWidth; H = view.offsetHeight; if (!W || !H) return;
        Object.assign(over.style, { left: `${chart.offsetLeft}px`, top: `${chart.offsetTop}px`, width: `${chart.offsetWidth}px`, height: `${chart.offsetHeight}px` });
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        box = { x: chart.offsetLeft, y: chart.offsetTop, w: chart.offsetWidth, h: chart.offsetHeight, tabs: tabs.map(({ b }) => [b.offsetLeft + b.offsetParent.offsetLeft * (b.offsetParent !== view), b.offsetTop + b.offsetParent.offsetTop * (b.offsetParent !== view), b.offsetWidth, b.offsetHeight]) };
        tut?.place(); // turning the phone moves what the tip points at
      };
      const ro = new ResizeObserver(measure); ro.observe(view);

      function slowTick() {
        const price = m.price(sym), pos = book.positions[sym], cash = book.cash, can = book.left >= 1;
        drawStake(); const lt = `Intern account. $${limit} limit.${book.used >= 0.5 ? ` ${money(Math.max(0, limit - book.used))} left` : ''}`; if (lim.textContent !== lt) lim.textContent = lt;
        tabs.forEach((x) => {
          const c = (m.price(x.s) / S.open(m, x.s) - 1) * 100, s = `${c < 0 ? '−' : '+'}${Math.abs(c).toFixed(Math.abs(c) >= 100 ? 0 : 1)}%`;
          if (s !== x.last) { x.pct.textContent = x.last = s; x.b.classList.toggle('dn', c < 0); }
          x.b.classList.toggle('held', !!book.positions[x.s] || book.options.some((o) => o.sym === x.s));
        });
        pxB.textContent = `$${px(price)}`;
        const ch = m.change ? m.change(sym, 10) : 0; pxI.textContent = `${ch < 0 ? '−' : '+'}${Math.abs(ch).toFixed(1)}% in 10 s`; pxI.className = ch < 0 ? 'dn' : '';
        hud.setNet(book.net(m), cash);
        const set = (o, s) => { if (o.last !== s) o.sm.textContent = o.last = s; };
        set(buy, can ? `${money(spend())} of ${sym}` : cash < 1 ? 'No cash left' : 'Limit reached');
        set(sell, pos ? `get ${money(pos.qty * price)}` : 'you own none');
        for (const x of [buy, call, put]) x.b.classList.toggle('off', !can); sell.b.classList.toggle('off', !pos);
        // what everything open is worth against what it cost
        let val = 0, cost = 0;
        for (const s in book.positions) { val += book.positions[s].qty * m.price(s); cost += book.positions[s].cost; }
        for (const o of book.options) { val += book.value(o, m); cost += o.stake; }
        const p = val - cost, r = cost ? p / cost : 0;
        if (note > 0) pl.className = 'pl has-blob note';
        else if (!cost) { const made = book.net(m) - start; pl.className = 'pl has-blob idle'; plT.textContent = Math.abs(made) >= 1 ? 'So far today' : 'You own nothing.'; plB.textContent = Math.abs(made) >= 1 ? money(made, true) : 'Peaceful.'; }
        else {
          const st = p > 0.5 ? 'win' : p < -0.5 ? 'loss' : 'even', big = Math.abs(r) > 0.25 ? 'big' : '';
          pl.className = `pl has-blob ${st} ${big}`; plT.textContent = st === 'win' ? (big ? 'You genius' : "You're up") : st === 'loss' ? (big ? 'Oh no' : "You're down") : 'Even'; plB.textContent = money(p, true);
        }
        ph.style.setProperty('--mood', clamp(r * 2, -1, 1).toFixed(2)); ph.classList.toggle('winning', r > 0.12); ph.classList.toggle('losing', r < -0.12);
        const s = Math.max(0, Math.ceil(left));
        if (s !== lastS) { lastS = s; timeB.textContent = s >= 60 ? `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}` : s; timeEl.classList.toggle('end', s <= 5); if (s <= 5 && s > 0) audio.sfx('tick'); }
      }

      function draw(dt) {
        if (!box) return;
        const hist = m.history(sym), price = m.price(sym), entry = book.positions[sym], opts = book.options.filter((o) => o.sym === sym);
        dp += (price - dp) * Math.min(1, dt * 12); now += dt; const real = m.time ?? now; now += (real - now) * Math.min(1, dt * 4);
        const sg = m.sigma ? m.sigma(sym, 2.5) : 0.02, tgt = clamp(((m.change ? m.change(sym, 2.5) : 0) / 100) / (sg * 1.7), -1, 1);
        mom += (tgt - mom) * Math.min(1, dt * 5);
        fut += ((opts.length ? 17 : 6) - fut) * Math.min(1, dt * 4);
        const { x: X, y: Y, w, h: hh } = box, L = X + 6, R = X + w - 6, top = Y + 54, bot = Y + hh - 12, t0 = now - PAST, sx = (R - L) / (PAST + fut);
        const xx = (t) => L + (t - t0) * sx;
        let a = dp, b = dp; const pts = [];
        for (let i = Math.max(0, hist.length - PAST - 2); i < hist.length - 1; i++) { const c = hist[i], t = c.t + 1; if (t < now - 0.2) { pts.push([t, c.c]); if (c.c < a) a = c.c; if (c.c > b) b = c.c; } }
        pts.push([now, dp]);
        const ep = entry && entry.cost / entry.qty; for (const v of [ep, ...opts.map((o) => o.strike)]) if (v) { a = Math.min(a, Math.max(v, dp * 0.6)); b = Math.max(b, Math.min(v, dp * 1.7)); }
        const minR = dp * 0.035, mid = (a + b) / 2, half = Math.max(b - a, minR) * 0.6; a = mid - half; b = mid + half;
        if (!hi) { lo = a; hi = b; } else { const k = Math.min(1, dt * 5); lo += (a - lo) * k; hi += (b - hi) * k; }
        const yy = (v) => clamp(bot - ((v - lo) / (hi - lo)) * (bot - top), Y + 8, bot + 6);

        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round';
        // tab sparklines
        box.tabs.forEach(([tx, ty, tw, th], i) => {
          const hs = m.history(tabs[i].s), n = Math.min(26, hs.length); let l = 1e9, u = 0; for (let k = hs.length - n; k < hs.length; k++) { l = Math.min(l, hs[k].c); u = Math.max(u, hs[k].c); }
          g.beginPath(); for (let k = 0; k < n; k++) { const v = hs[hs.length - n + k].c, qx = tx + 9 + (k / (n - 1)) * (tw - 18), qy = ty + th - 8 - ((v - l) / (u - l || 1)) * (th - 46); k ? g.lineTo(qx, qy) : g.moveTo(qx, qy); }
          g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
        });
        g.save(); g.beginPath(); g.roundRect(X + 3, Y + 3, w - 6, hh - 6, 14); g.clip();
        if (Math.abs(mom) > 0.12) { g.globalAlpha = Math.min(0.34, Math.abs(mom) * 0.38); g.fillStyle = mom > 0 ? LIME : MAG; g.fillRect(X, Y, w, hh); g.globalAlpha = 1; }
        g.strokeStyle = 'rgba(29,11,46,.13)'; g.lineWidth = 2; g.setLineDash([2, 9]);
        for (let i = 1; i < 4; i++) { const q = top + ((bot - top) * i) / 4; g.beginPath(); g.moveTo(L, q); g.lineTo(R, q); g.stroke(); } g.setLineDash([]);
        const base = ep ? yy(ep) : bot + 14, hx = xx(now), hy = yy(dp);
        // option zones: where the line has to be when it reaches the flag
        opts.forEach((o, i) => {
          const isC = o.kind === 'call', y0 = yy(o.strike), xa = Math.max(L - 8, xx(o.bought)), xb = xx(o.expires), pay = book.payoff(o, price), win = pay > o.stake, y1 = isC ? Y : Y + hh;
          g.fillStyle = pay > 0 ? 'rgba(141,255,0,.42)' : 'rgba(106,44,255,.15)'; g.fillRect(xa, Math.min(y0, y1), xb - xa, Math.abs(y1 - y0));
          g.save(); g.beginPath(); g.rect(xa, Math.min(y0, y1), xb - xa, Math.abs(y1 - y0)); g.clip(); g.strokeStyle = 'rgba(29,11,46,.16)'; g.lineWidth = 3; g.beginPath(); for (let q = xa - hh; q < xb; q += 13) { g.moveTo(q, Y + hh); g.lineTo(q + hh, Y); } g.stroke(); g.restore();
          g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(xa, y0); g.lineTo(xb, y0); g.stroke(); g.strokeStyle = isC ? TANG : MAG; g.lineWidth = 2.5; g.stroke();
          for (let q = 0, k = 0; q < hh; q += 7, k++) { g.fillStyle = k % 2 ? CREAM : INK; g.fillRect(xb, Y + q, 5, 7); g.fillStyle = k % 2 ? INK : CREAM; g.fillRect(xb + 5, Y + q, 5, 7); }
          const s = Math.max(0, Math.ceil(o.expires - now)), ly = clamp(y0 + (isC ? -13  : 19) , Y + 20, Y + hh - 10);
          const near = xb - hx < 125, tx = near ? xb + 15 : xb - 6, al = near ? 'left' : 'right';
          tagAt(`${isC ? 'CALL' : 'PUT'} ${s}s`, tx, ly, isC ? TANG : MAG, al);
          if (o === opts[opts.length - 1]) tagAt(win ? `pays ${money(pay)}` : pay > 0 ? `${money(pay)} back` : 'needs a miracle', tx, clamp(ly + (isC ? -25 : 25), Y + 20, Y + hh - 10), win ? LIME : CREAM, al);
        });
        // area, then ink line, then hot core
        g.beginPath(); pts.forEach(([t, v], i) => (i ? g.lineTo(xx(t), yy(v)) : g.moveTo(xx(t), yy(v)))); const P = new Path2D(); pts.forEach(([t, v], i) => (i ? P.lineTo(xx(t), yy(v)) : P.moveTo(xx(t), yy(v))));
        g.lineTo(hx, base); g.lineTo(xx(pts[0][0]), base); g.closePath(); g.globalAlpha = ep ? 0.75 : 0.5; g.fillStyle = ep ? (dp >= ep ? '#8dff00' : MAG) : '#ffc23d'; g.fill(); g.globalAlpha = 1;
        g.strokeStyle = INK; g.lineWidth = 11; g.stroke(P);
        const k = sg * 0.9;
        for (let i = 1; i < pts.length; i++) { g.strokeStyle = heat(Math.log(pts[i][1] / pts[Math.max(0, i - 2)][1]) / k * 0.7); g.lineWidth = 5; g.beginPath(); g.moveTo(xx(pts[i - 1][0]), yy(pts[i - 1][1])); g.lineTo(xx(pts[i][0]), yy(pts[i][1])); g.stroke(); }
        if (ep) { g.strokeStyle = INK; g.lineWidth = 3; g.setLineDash([9, 8]); g.beginPath(); g.moveTo(L, base); g.lineTo(R, base); g.stroke(); g.setLineDash([]); if (!opts.length) tagAt(`You paid ${px(ep)}`, L + 4, clamp(base + (dp >= ep ? 17 : -12), Y + 66, Y + hh - 10), CREAM, 'left'); }
        face(hx, hy);
        for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.l -= dt; if (q.l <= 0) { parts.splice(i, 1); continue; } q.vy += 620 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += dt * 9; g.save(); g.translate(q.x, q.y); g.scale(Math.cos(q.a), 1); g.beginPath(); g.arc(0, 0, q.r, 0, 7); g.fillStyle = '#ffc23d'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); g.restore(); }
        g.restore();
      }
      function tagAt(s, x, y, fill, al) {
        g.font = '800 14px Gabarito, sans-serif'; const w = g.measureText(s).width + 14, X0 = clamp(al === 'right' ? x - w : x, box.x + 6, box.x + box.w - w - 6);
        g.beginPath(); g.roundRect(X0, y - 11, w, 22, 6); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); g.fillStyle = INK; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(s, X0 + 7, y + 1);
      }
      // the price itself: a small nervous creature at the end of the line
      function face(x, y) {
        const u = mom, r = 14, st = calm() ? 0 : u * 0.28, jit = calm() ? 0 : Math.sin(wobT * 40) * Math.max(0, Math.abs(u) - 0.55) * 3;
        g.save(); g.translate(x + jit, y); g.rotate(-u * 0.35);
        if (u > 0.5) { for (let i = 0; i < 3; i++) { const f = 10 + 8 * u + Math.sin(wobT * 21 + i * 2) * 4; g.beginPath(); g.moveTo(-8 + i * 6 - 5, 8); g.quadraticCurveTo(-13 + i * 5, 12 + f, -9 + i * 7, 14 + f); g.quadraticCurveTo(-2 + i * 5, 14, i * 6 - 2, 8); g.fillStyle = i % 2 ? '#ffc23d' : TANG; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); } }
        g.beginPath(); g.ellipse(0, 0, r * (1 - Math.abs(st) * 0.6), r * (1 + Math.abs(st)), 0, 0, 7); g.fillStyle = heat(u); g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke();
        g.fillStyle = '#fff'; g.lineWidth = 2; for (const e of [-5, 5]) { g.beginPath(); g.arc(e, -4, 4.6, 0, 7); g.fill(); g.stroke(); } g.fillStyle = INK; for (const e of [-5, 5]) { g.beginPath(); g.arc(e + 1, -4 - u * 2, 2.1, 0, 7); g.fill(); }
        g.beginPath(); if (u < -0.45) g.ellipse(0, 6.5, 3.4, 2 + -u * 3, 0, 0, 7), g.fill(); else { g.moveTo(-4.5, 5 + (u < -0.1 ? 2 : 0)); g.quadraticCurveTo(0, 5 + u * 9 + 1, 4.5, 5 + (u < -0.1 ? 2 : 0)); g.stroke(); }
        if (u < -0.5) { const d = (wobT * 2.2) % 1; g.fillStyle = '#8fd8ff'; for (const e of [-1, 1]) { g.beginPath(); g.arc(e * (9 + d * 9), -3 - 12 * d + 16 * d * d, 2.6, 0, 7); g.fill(); g.stroke(); } }
        g.restore();
      }

      // Keep the price, orders and news on the same clock. Leaving is always allowed.
      const controls = ph.querySelectorAll('button:not(.leave)');
      const lock = (on) => controls.forEach((b) => { b.disabled = on; });
      if (tutorial) {
        lock(true);
        const steps = [
          [$('.px b'), `One ${sym} share costs this much. Prices stay frozen until you start.`],
          [buy.b, `You can put in $${limit} a session. BUY shares, then SELL if the price rises.`],
          [call.b, 'CALL bets on a rise. PUT bets on a fall. In 15 seconds you could lose your stake.'],
        ];
        let i = -1, c = null, tg = null;
        const opening = setTimeout(() => tut.next(), calm() ? 50 : 550);
        tut = {
          next() {
            c?.remove(); tg?.classList.remove('point');
            if (++i >= steps.length) { tut = null; onStart?.(); lock(false); return; }
            tg = steps[i][0]; tg.classList.add('point');
            c = h('button', 'tip', `<span class="in">${esc(steps[i][1])}<span class="ok">${i < 2 ? 'Got it' : 'Start trading'} <i>${i + 1}/3</i></span></span>`); el.append(c);
            tut.place(); c.addEventListener('click', () => { audio.sfx('click'); tut?.next(); }, { once: true });
          },
          place() {
            if (!c?.isConnected) return;
            const E = el.getBoundingClientRect(), q = tg.getBoundingClientRect(), cw = Math.min(280, E.width - 32); c.style.width = `${cw}px`;
            const tx = q.left + q.width / 2, lx = clamp(tx - E.left - cw / 2, 14, E.width - cw - 14); c.style.left = `${lx}px`;
            const ty = q.top - (i ? 24 : 20); c.style.top = `${Math.max(6, ty - E.top - c.offsetHeight)}px`;
            const at = clamp((tx - E.left - lx) / cw, 0.14, 0.86); boil(blob(c, { r: 16, wob: 2, tail: { side: 'bottom', at, len: 24, lean: 4, width: 30 } }));
          },
          advance() { c?.click(); },
          end() { clearTimeout(opening); c?.remove(); tg?.classList.remove('point'); },
        };
      }

      T = {
        flash: 0, slow: 9,
        say(s) { note = 1.7; plT.textContent = s; plB.textContent = ''; pl.className = 'pl has-blob note'; },
        stamp(a, b, c) { over.querySelector('.res')?.remove(); const s = h('div', `res ${c}`, `<b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}`); over.append(s); blob(s, c === 'win' ? { kind: 'burst', spikes: 17 } : { r: 10, wob: 2 }); setTimeout(() => s.remove(), 1500); },
        coins(n) { if (calm() || !box) return; for (let i = 0; i < n; i++) parts.push({ x: box.x + box.w / 2 + (Math.random() - 0.5) * 60, y: box.y + box.h * 0.6, vx: (Math.random() - 0.5) * 340, vy: -180 - Math.random() * 260, r: 6 + Math.random() * 5, a: Math.random() * 6, l: 1.5 }); },
        key(e) {
          const k = e.key.toLowerCase();
          if (closing) return true;
          if (k === 'escape') { back.click(); return true; }
          if (tut) {
            if (k === 'enter' || k === ' ') { if (!e.repeat) tut.advance(); return true; }
            return false;
          }
          if (k >= '1' && k <= '4') { pick(k - 1); return true; }
          const b = { b: buy, s: sell, c: call, p: put }[k]; if (b) { b.b.click(); return true; }
          if (k === 'arrowleft' || k === 'arrowright') { const n = tabs.findIndex((x) => x.s === sym); pick((n + (k === 'arrowleft' ? 3 : 1)) % tabs.length); return true; }
          return false;
        },
        finish() { close(); },
        tick(dt) {
          if (closing) { draw(dt); return; }
          if (tut) { draw(0); return; }
          left -= dt; t10 += dt; wobT += dt; if (note > 0) note -= dt;
          if (t10 >= 0.1 || T.slow) { t10 = 0; T.slow = 0; slowTick(); }
          draw(dt);
          if (left <= 0) close(true);
        },
      };
      async function close(bell) {
        if (closing) return; closing = true; ph.inert = true; const me = T;
        if (tut) { tut.end(); tut = null; onStart?.(); }
        if (bell) { audio.sfx('ding'); me.stamp('Time!', money(book.net(m) - start, true), book.net(m) >= start ? 'win' : 'loss'); await wait(900); }
        if (T === me) { T = null; root.classList.remove('trading'); }
        el.classList.add('out'); await wait(calm() ? 20 : 300); ro.disconnect(); el.remove(); res({ net: book.net(m), profit: book.net(m) - start });
      }
      drawStake(); pick(tabs.findIndex((x) => x.s === sym), true); measure(); hud.show(true); hud.setCash(book.cash, true); slowTick();
      if (!tutorial) onStart?.();
      void body;
    });
  }

  keys.push((e) => (cur() ? cur().key(e) : false));
  return { trade, bind() { off?.(); off = S.book?.on?.(onBook); }, tick(dt) { T?.tick(dt); } };
}
