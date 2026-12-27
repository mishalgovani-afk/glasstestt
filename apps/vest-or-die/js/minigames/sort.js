// Sorting the post: swipe each thing into the right pipe. The rules are in js/sim/belt.js; this is the thumb, the pictures and the noise.
import { h, blob, calm, esc, clamp, wait } from '../ui/shape.js';
import { itemIcon } from '../ui/icons.js';
import { Belt, kevinAdds } from '../sim/belt.js';

const FAR = 104, NEAR = 30, QUICK = 0.42;            // px: thrown at once / thrown on release. px per ms: a flick
const HOLD = 260;                                     // ms before it turns over
const ROOT = [0, 0, -4, -4, 3, 3, -2, -2, 5, 7], STEP = { up: 4, down: 0, nights: 7, bag: -5 };   // semitones: three pipes, a chord that moves as you go
const CHAT = { 1: [['k_lovely', 6], ['k_shit', 21]], 2: [], 3: [] };
const LESSON = { up: ['left', 'Floors go up. Swipe left'], down: ['right', 'B goes down. Swipe right'], nights: ['top', 'Red stamp. Swipe up'] };
const ARROW = '<svg viewBox="0 0 90 60" aria-hidden="true"><path d="M86 20H40V4L4 30l36 26V40h46z"/></svg>';
const PIPE = '<svg class="pipe" viewBox="0 0 90 120" aria-hidden="true"><path class="ol" d="M0 26h46q34 0 34 34T46 94H0z"/><ellipse class="rim" cx="52" cy="60" rx="31" ry="44"/><ellipse class="hole" cx="55" cy="60" rx="21" ry="32"/><path class="shine" d="M30 34q8-14 20-15"/></svg>';
const STRING = '<svg class="string" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0V100M0 23H100"/></svg><svg class="bow" viewBox="0 0 60 34" aria-hidden="true"><path d="M30 17C14-6-4 10 8 20s18 0 22-3c4 3 10 13 22 3S46-6 30 17zM28 19l-9 13M32 19l9 13"/></svg>';

function face(x) {
  const el = h('div', `post s-${x.shape} ${x.moving ? 'moves' : ''} ${x.string ? 'tied' : ''}`), card = h('div', 'pc'), a = h('div', 'pf'), b = h('div', 'pb');
  a.innerHTML = `${x.string ? STRING : ''}<span class="ad">${x.cross ? `<s>${esc(x.cross)}</s>` : ''}<b>${esc(x.front)}</b></span>${x.red ? '<span class="nst">NIGHTS</span>' : ''}`;
  b.innerHTML = `<span>${esc(x.back)}</span>`;
  const o = x.shape === 'sack' ? { r: 60, wob: 5 } : x.shape === 'tube' ? { r: 40, wob: 1.4 } : { r: x.shape === 'letter' ? 5 : 9, wob: 1.2 };
  card.append(a, b); el.append(card); el.paint = () => { blob(a, o); blob(b, o); }; return el;
}

function play({ root, audio, rng, state, round, kit, say, easy }) {
  const F = state.flags, bag = kit.bag, belt = root.belt = new Belt({ round, rng, speed: (F.fed ? 0.9 : 1) * (easy ? 0.7 : 1) });
  const nap = bag.worn('thumb') ? 30 : 220, glow = bag.worn('glasses');
  root.classList.add('sort', `r${round}`);
  root.innerHTML = `<div class="table"></div>
    <div class="top"><div class="chalk"><span>YOU <b class="you">0</b></span><span class="tm"><i></i><b></b></span><span>KEVIN <b class="kev">0</b></span></div><div class="pips">${'<i></i>'.repeat(10)}</div></div>
    <div class="cap2" role="status"></div>
    <button type="button" class="mouth up" aria-label="Up: floors 1 to 40">${PIPE}<em>UP</em></button><button type="button" class="mouth down" aria-label="Down: B1 to B7">${PIPE}<em>DOWN</em></button>${round > 1 ? `<button type="button" class="mouth nights" aria-label="Nights">${PIPE}<em>NIGHTS</em></button>` : ''}
    <div class="aside"></div><div class="hand"></div>
    <div class="low"><div class="pile" aria-label="Your pile"></div><button type="button" class="slot" aria-label="Into your bag"><span>Your bag</span><i></i></button><div class="side"></div></div>`;
  const $ = (s) => root.querySelector(s), hold = $('.hand'), pileEl = $('.pile'), slot = $('.slot'), cap = $('.cap2'), sideB = $('.side'), youB = $('.you'), kevB = $('.kev'), tmB = $('.tm b'), tmI = $('.tm i'), pips = [...root.querySelectorAll('.pips i')];
  const mouths = { up: $('.mouth.up'), down: $('.mouth.down'), nights: $('.mouth.nights') };
  blob($('.chalk'), { r: 8, wob: 1.4 }); blob(slot, { r: 15, wob: 2 });
  const btn = (cls, html, fn) => { const b = h('button', `sb ${cls}`, `<span class="in">${html}</span>`); b.addEventListener('pointerdown', (e) => e.stopPropagation()); b.addEventListener('click', fn); sideB.append(b); blob(b, { r: 12, wob: 1.6 }); return b; };

  return new Promise((resolve) => {
    let cur = null, item = null, grab = null, ready = 0, queued = 0, turn = 0, last = performance.now(), time = 0, over = false, tipB = null, canB = null, lastS = -1, chatAt = -9, kevSaid = 0, erred = false, taught = '', shownPile = -1, capT = 0, kev = 0;
    const spots = () => { const w = root.clientWidth, H = root.clientHeight, c = hold.getBoundingClientRect(), m = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - c.left - c.width / 2, r.top + r.height / 2 - c.top - c.height / 2]; }; return { up: m(mouths.up), down: m(mouths.down), nights: mouths.nights && m(mouths.nights), bag: m(slot), w, H }; };
    let at = spots(); const onSize = () => { at = spots(); }; addEventListener('resize', onSize);
    const ms = (n) => (calm() ? Math.min(n, 90) : n);

    const caption = (who, text, secs = 3) => { cap.innerHTML = who ? `<b>${esc(who)}</b> ${esc(text)}` : esc(text); cap.className = `cap2 on ${who ? '' : 'tip'}`; capT = secs; };
    const speak = (id, name) => { const l = say(id); caption(name, l.text, Math.max(2.4, (l.v?.duration || 2) + 0.6)); chatAt = time; };
    const float = (text, x, y, cls) => { const f = h('span', `plus ${cls}`, esc(text)); f.style.cssText = `left:calc(50% + ${x}px);top:calc(50% + ${y}px)`; hold.append(f); setTimeout(() => f.remove(), 750); };
    const thump = (el) => { if (!el) return; el.classList.remove('gulp'); void el.offsetWidth; el.classList.add('gulp'); };

    function deal(fast) {
      const x = belt.front; if (x === item) return;
      item = x; cur = null; hold.querySelector('.lesson')?.remove(); root.classList.remove('lit'); slot.classList.remove('want'); if (!x) return;
      cur = face(x); hold.append(cur); cur.paint();
      if (!calm()) cur.animate([{ transform: 'translate(-34px,120px) scale(.55) rotate(-9deg)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: fast ? 90 : 130, easing: 'cubic-bezier(.2,1.4,.5,1)' });
      if (x.moving) audio.sfx('land', -7);
      if (glow && (x.red || x.cross || x.moving)) mouths[x.goes].classList.add('glow');
      if (belt.teach) { const [dir, text] = LESSON[x.goes]; hold.append(h('div', `lesson l-${dir}`, ARROW)); caption('', x.cross ? "Crossed out. Use the new one" : x.moving ? "It's moving. That's nights" : text, 99); }
      else if (taught === 'lesson') { capT = 0.1; taught = ''; }
      if (belt.teach) taught = 'lesson';
      if (x.string) { slot.classList.add('want'); if (!F.tied) { F.tied = true; caption('', "Swipe down. Nobody's looking", 4); } }
      else if (round === 1 && belt.n > 5 && !F.held) { F.held = true; caption('', 'Hold one to turn it over', 3.5); }
    }
    function piles() {
      const n = Math.max(0, belt.pile.length - 1); if (n === shownPile) return;
      if (n > shownPile && shownPile >= 0) audio.sfx('land', n);
      while (pileEl.children.length < n) { const i = pileEl.children.length, s = h('i'); s.style.cssText = `bottom:${i * 9}px;--r:${[-3, 4, -6, 2, 5, -2, 3][i % 7]}deg;--x:${[0, 5, -4, 3, -6, 4, 0][i % 7]}px;--h:${[0, 1, 2][i % 3]}`; pileEl.append(s); }
      while (pileEl.children.length > n) pileEl.lastChild.remove();
      pileEl.classList.toggle('full', n >= 6); shownPile = n;
    }
    const score = () => { youB.textContent = Math.max(0, belt.points); const n = belt.run % 10; pips.forEach((p, i) => p.classList.toggle('on', i < n)); };

    /* ---- throwing */
    function pose() { if (!cur || !grab) return; const x = grab.x - grab.x0, y = grab.y - grab.y0, d = Math.min(1, Math.hypot(x, y) / 130), side = Math.abs(x) > Math.abs(y); cur.style.transform = `translate(${x}px,${y}px) rotate(${clamp(x * 0.07, -11, 11)}deg) scale(${1.04 + (side ? d * 0.12 : -d * 0.07)},${1.04 + (side ? -d * 0.07 : d * 0.12)})`; }
    function nope(why) {
      if (why) caption('', why, 1.6); audio.sfx('land', -5); const el = cur; if (!el) return; el.style.transform = '';
      if (!calm()) el.animate([{ transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 170 });
    }
    function fly(el, [x, y], from, end) {
      el.classList.add('gone'); el.style.transform = '';
      const flat = Math.abs(x) > Math.abs(y), a = el.animate([{ transform: from || 'none' }, { transform: `translate(${x * 0.72}px,${y * 0.72}px) scale(${flat ? '.95,.6' : '.6,.95'})`, offset: 0.55 }, { transform: `translate(${x}px,${y}px) scale(.12)` }], { duration: ms(165), easing: 'cubic-bezier(.35,0,.8,.5)', fill: 'forwards' });
      a.onfinish = () => { end?.(); el.remove(); };
    }
    function send(dir) {
      const now = performance.now(); clearTimeout(queued); if (over || !item) return;
      if (now < ready) { queued = setTimeout(() => send(dir), ready - now); return; }
      const el = cur, from = el.style.transform, x = item;
      for (const m of Object.values(mouths)) m?.classList.remove('glow');
      if (dir === 'bag') {
        const r = belt.pocket((id) => kit.steal(id)); if (!r.ok) return nope(r.why);
        ready = now + nap; audio.sfx('zip'); thump(slot); fly(el, at.bag, from); F[x.story] = 'took';
        if (x.story === 'peach') setTimeout(() => !over && speak('k_fruit', 'Kevin'), 900); drawSlot(); after(); return;
      }
      const r = belt.send(dir); if (!r) return nope();
      if (r.stay) return nope(x.goes === 'nights' ? 'The other way. Up the middle' : 'The other way');
      ready = now + nap; navigator.vibrate?.(r.ok ? 8 : [20, 30, 20]);
      if (r.aside) { audio.sfx('pound'); audio.sfx('glass', -9); const s = $('.aside'); el.remove(); s.innerHTML = '<b>RECALL</b>'; s.classList.add('on'); caption('', "Too big for the pipe. It'll have to stay on the side", 2.6); after(); return; }
      const m = mouths[dir]; thump(m);
      if (r.ok) {
        audio.sfx('tube', STEP[dir] + ROOT[Math.floor((belt.run - 1) / 4) % ROOT.length]); fly(el, at[dir], from);
        float('+1', at[dir][0] * 0.7, at[dir][1] * 0.7 - (dir === 'nights' ? -30 : 62), 'ok');
        if (r.bell) { audio.sfx('bell'); float('Ten in a row. $1', 0, -130, 'big'); }
      } else {
        audio.sfx('tube', -14); fly(el, at[dir], from, () => {
          audio.sfx('glass'); const g = face(x); g.classList.add('smack'); hold.append(g); g.paint(); setTimeout(() => g.remove(), calm() ? 300 : 620); float('−1', 0, -120, 'bad');
          m.classList.add('bad'); setTimeout(() => m.classList.remove('bad'), 400);
        });
        if (!erred) { erred = true; setTimeout(() => !over && speak('h_mistake', 'HR-9000'), 350); }
      }
      after();
    }
    function after() { score(); deal(nap < 100); piles(); }
    const flip = (on) => { if (!cur) return; cur.classList.toggle('flip', on); };

    /* ---- the thumb */
    const throwDir = (x, y) => (Math.abs(x) > Math.abs(y) * 0.9 ? (x < 0 ? 'up' : 'down') : y < 0 ? 'nights' : 'bag');
    // The pipe you're heading for leans in to meet it, so a slow thumb knows where it'll go before it lets go.
    let aimed = null; const aim = (d) => { if (d === aimed) return; const el = (x) => (x === 'bag' ? slot : mouths[x]); el(aimed)?.classList.remove('aim'); el(d)?.classList.add('aim'); aimed = d; };
    root.addEventListener('pointerdown', (e) => {
      if (over || grab || e.target.closest('.mouth,.slot,.sb')) return;
      grab = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), moved: false, trail: [] };
      try { root.setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ }
      if (cur) { cur.classList.add('held'); audio.sfx('pick'); pose(); }
    });
    root.addEventListener('pointermove', (e) => {
      if (!grab || e.pointerId !== grab.id) return; const now = performance.now();
      grab.x = e.clientX; grab.y = e.clientY; grab.trail.push([now, grab.x, grab.y]); while (grab.trail.length > 2 && now - grab.trail[0][0] > 90) grab.trail.shift();
      const x = grab.x - grab.x0, y = grab.y - grab.y0;
      if (!grab.moved && Math.hypot(x, y) > 9) { grab.moved = true; flip(false); }
      if (Math.hypot(x, y) > FAR && !grab.spent) { const d = throwDir(x, y); grab.spent = true; aim(null); send(d); return; }
      if (!grab.spent) { aim(cur && Math.hypot(x, y) > NEAR ? throwDir(x, y) : null); pose(); }
    });
    const up = (e) => {
      if (!grab || e.pointerId !== grab.id) return; const g = grab, x = g.x - g.x0, y = g.y - g.y0; flip(false); aim(null); cur?.classList.remove('held');
      const a = g.trail[0], dt = a ? performance.now() - a[0] : 0, v = a && dt > 0 ? Math.hypot(g.x - a[1], g.y - a[2]) / Math.max(dt, 8) : 0;
      if (!g.spent && e.type === 'pointerup' && (Math.hypot(x, y) > NEAR * 2 || (Math.hypot(x, y) > NEAR * 0.6 && v > QUICK))) send(throwDir(x, y));
      grab = null; if (cur && !cur.classList.contains('gone')) { const from = cur.style.transform; cur.style.transform = ''; if (from && !calm()) cur.animate([{ transform: from }, { transform: 'none' }], { duration: 120, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }
    };
    root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
    for (const [d, el] of Object.entries(mouths)) el?.addEventListener('click', () => send(d));
    slot.addEventListener('click', () => send('bag'));
    const KEYS = { ArrowLeft: 'up', ArrowRight: 'down', ArrowUp: 'nights', ArrowDown: 'bag' };
    const key = (e) => { if (e.type === 'keyup') { if (e.key === ' ') flip(false); return; } if (KEYS[e.key]) { e.preventDefault(); if (!e.repeat) send(KEYS[e.key]); } else if (e.key === ' ') { e.preventDefault(); flip(true); } };
    addEventListener('keydown', key); addEventListener('keyup', key);

    /* ---- the rest of the table */
    const drawSlot = () => { const n = bag.room(); slot.querySelector('i').textContent = n ? `${n} free` : 'full'; slot.classList.toggle('nil', !n); };
    function buttons() {
      if (belt.canTip && !tipB) tipB = btn('tip', 'Tip it on Kevin', () => { const n = belt.tip(); if (!n) return; audio.sfx('drag'); for (const s of pileEl.children) s.classList.add('slide'); setTimeout(() => { shownPile = -1; pileEl.innerHTML = ''; piles(); }, 260); cur?.remove(); item = null; speak('k_hey', 'Kevin'); deal(); tipB.remove(); tipB = null; });
      if (tipB) tipB.classList.toggle('off', !belt.canTip);
      // once opened, the can's place is kept, so the button above it doesn't move under a thumb
      if (!canB && bag.holds('can') && !belt.slow) canB = btn('can', `${itemIcon('can')}Open it`, () => { if (!kit.spend('can')) return; belt.open(); audio.sfx('hiss'); audio.breath(0.55); root.classList.add('calm'); canB.style.visibility = 'hidden'; canB = null; drawSlot(); caption('', 'Fifteen slow seconds', 3); });
      if (root.classList.contains('calm') && !belt.slow) { root.classList.remove('calm'); audio.breath(0.03); }
    }
    function chat() {
      const gone = belt.R.seconds - belt.left, next = CHAT[round][kevSaid];
      if (next && gone > next[1] && time - chatAt > 8 && !capT) { kevSaid++; speak(next[0], 'Kevin'); }
    }
    function frame(now) {
      if (!root.isConnected) return finish(true);
      if (over) return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now; time += dt;
      const r = belt.tick(dt); if (r.fell) { audio.sfx('drag'); float('One on the floor', -110, 150, 'bad'); }
      if (grab && !grab.moved && !grab.spent && now - grab.t0 > HOLD) flip(true);
      if (belt.front !== item) deal(); piles(); buttons(); chat();
      if (capT > 0 && (capT -= dt) <= 0) { capT = 0; cap.classList.remove('on'); }
      const gone = 1 - belt.left / belt.R.seconds, all = kevinAdds(round, round === 1 ? belt.points : F.sorted?.[0]);
      kev = Math.max(round === 1 ? kev : 0, round === 1 && all > 22 ? Math.max(gone * 22, all - 3 * (1 - gone)) : gone * all - 5 * belt.tipped); kevB.textContent = Math.max(0, Math.floor(kev));
      const s = Math.ceil(belt.left); if (s !== lastS) { lastS = s; tmB.textContent = s; root.classList.toggle('late', s <= 5); if (s <= 5 && s > 0) audio.sfx('tick'); }
      tmI.style.transform = `scaleX(${belt.left / belt.R.seconds})`;
      if (belt.done) return finish();
      requestAnimationFrame(frame);
    }
    async function finish(cut) {
      over = true; clearTimeout(queued); removeEventListener('resize', onSize); removeEventListener('keydown', key); removeEventListener('keyup', key);
      const r = belt.result(); if (cut) return resolve(r);
      root.classList.add('stopped'); root.classList.remove('calm'); hold.querySelector('.lesson')?.remove(); cap.classList.remove('on');
      cur?.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(60px) scale(.9)', opacity: 0 }], { duration: 220, fill: 'forwards' });
      if (belt.R.last) { audio.music(null); audio.breath(0.5); root.classList.add('hush'); await wait(1700); return resolve(r); }
      audio.breath(0.03); audio.sfx('slam');
      const w = h('div', 'slip', `<b>${r.points > 0 ? '+' : ''}${r.points}</b><span>$${(r.right * 0.5 + r.bells).toFixed(2)} for ${r.right} tubes${r.fallen ? `. ${r.fallen} on the floor` : ''}</span>`); hold.append(w); blob(w, { kind: 'torn', r: 4, wob: 1.4 });
      await wait(1900); resolve(r);
    }
    drawSlot(); score(); deal(); piles(); kevB.textContent = 0; requestAnimationFrame((t) => { last = t; at = spots(); frame(t); });
  });
}
export default { id: 'sort', title: 'The post', play };
