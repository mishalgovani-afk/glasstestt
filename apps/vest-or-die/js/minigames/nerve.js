// Kevin's tin: hold to take, let go when Brenda looks round. The rules are in js/sim/nerve.js; this is the thumb, the tin and the noise.
import { h, blob, calm, wait } from '../ui/shape.js';
import { itemIcon } from '../ui/icons.js';
import { Nerve, GOES, MOST } from '../sim/nerve.js';

const K = 'stroke="#1d0b2e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"', R = 112, LEN = 2 * Math.PI * R;
const coin = (x, y, r = 15, c = '#ffc23d') => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.72}" fill="${c}" ${K} stroke-width="4"/><path d="M${x - r * 0.45} ${y - r * 0.25}q${r * 0.3}-${r * 0.25} ${r * 0.7}-${r * 0.12}" fill="none" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"/>`;
const NOTE = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-34-17h68v34h-68z" fill="#9fbf86" ${K} stroke-width="4"/><circle r="9" fill="none" stroke="#1d0b2e" stroke-width="3"/><path d="M-27-10v20M27-10v20" stroke="#1d0b2e" stroke-width="3"/></g>`;
const LOOT = [NOTE(118, 152, -16), NOTE(178, 128, 22), coin(100, 118), coin(146, 176), coin(186, 168, 15, '#d9a441'), NOTE(140, 108, -6), coin(120, 180, 13, '#c9c2b0'), coin(164, 152, 16), coin(136, 138, 14, '#d9a441')];
// An old round biscuit tin from above, lid off behind it. The only label is a strip of tape.
const TIN = `<svg class="tin" viewBox="0 0 300 300" aria-hidden="true">
  <circle class="rim0" cx="150" cy="150" r="140" fill="#1d0b2e"/>
  <circle class="ring0" cx="150" cy="150" r="${R + 21}" /><circle class="ring" cx="150" cy="150" r="${R + 21}" pathLength="${LEN}" stroke-dasharray="0 ${LEN}" transform="rotate(-90 150 150)"/>
  <g class="can"><circle cx="150" cy="150" r="${R}" fill="#2f5d8c" ${K}/><circle cx="150" cy="150" r="${R - 9}" fill="none" stroke="#d9a441" stroke-width="4" stroke-dasharray="3 11" stroke-linecap="round"/><circle cx="150" cy="150" r="${R - 20}" fill="#170a20" ${K}/>
  <g transform="translate(-86 -84) scale(1.6)"><g class="loot">${LOOT.map((x) => `<g>${x}</g>`).join('')}</g></g>
  <g transform="translate(150 243) rotate(-3)"><path d="M-88-15l176-3 3 30-181 3z" fill="#f3e7c3" ${K} stroke-width="4"/><text y="6" text-anchor="middle">BURIAL FUND</text></g></g>
  <g class="paw"><path d="M124 330C122 268 118 236 121 208c-20-8-29-27-23-34 6-6 17 3 27 13l2-44c1-13 16-13 17 0l2 27 3-35c1-13 17-12 17 1l0 34 6-30c3-12 18-9 16 4l-5 34 9-19c6-11 18-5 15 6-7 26-12 38-19 49-3 30-3 60-2 116z" fill="#e2a77f" ${K}/><path d="M118 300l74-2 4 60h-82z" fill="#e8e2d2" ${K}/></g></svg>`;

function play({ root, audio, rng, state, kit, turn = () => {}, easy }) {
  const G = root.nerve = new Nerve({ rng, warn: easy ? 1 : 0.5 }), flask = () => kit.bag.holds('flask');
  root.classList.add('nerve');
  root.innerHTML = `<div class="nshade"></div><div class="nlow"><p class="ntip" role="status">Hold to take. Let go before she turns round</p><div class="namt"><b>$0</b><span class="nmore"></span></div>
    <button type="button" class="grab" aria-label="The tin. Hold to take, let go to keep it">${TIN}</button><div class="nfoot"><div class="ngoes" aria-hidden="true">${'<i></i>'.repeat(GOES)}</div><div class="nbtn"></div></div></div>`;
  const $ = (s) => root.querySelector(s), tip = $('.ntip'), amt = $('.namt b'), more = $('.nmore'), tin = $('.grab'), ring = $('.ring'), loot = [...root.querySelectorAll('.loot g')].filter((g) => g.parentNode.classList.contains('loot')), goes = [...root.querySelectorAll('.ngoes i')];
  const btn = (cls, html, fn) => { const b = h('button', `nb ${cls}`, `<span class="in">${html}</span>`); b.addEventListener('click', fn); $('.nbtn').append(b); blob(b, { r: 14, wob: 1.6 }); return b; };

  return new Promise((resolve) => {
    let id = null, last = performance.now(), over = false, shown = -1, beat = 0, sip = null, resolved = false;
    turn(1);
    const say = (t, bad) => { tip.textContent = t; tip.classList.toggle('bad', !!bad); };
    const paint = () => {
      const n = G.now, all = G.kept + n; if (all !== shown) {
        if (G.holding && n > 0 && all > shown) { audio.sfx('coin', Math.min(14, n)); navigator.vibrate?.(6); if (!calm()) amt.animate([{ transform: 'scale(1.16)' }, { transform: 'none' }], { duration: 120 }); }
        shown = all; amt.textContent = `$${G.holding ? n : G.kept}`; loot.forEach((g, i) => g.classList.toggle('went', all / MOST > (i + 0.5) / loot.length));
      }
      amt.textContent = `$${G.holding ? n : G.kept}`; more.textContent = G.holding ? (G.kept ? `and $${G.kept} up your sleeve` : 'in your hand') : G.started ? 'up your sleeve' : '';
      ring.setAttribute('stroke-dasharray', `${(LEN * all) / MOST} ${LEN}`);
      goes.forEach((g, i) => { g.classList.toggle('used', i >= G.goes); g.classList.toggle('now', G.holding && i === G.goes - 1); });
    };
    const mode = () => { root.classList.toggle('hold', G.holding); root.classList.toggle('warn', G.at === 'warn'); root.classList.toggle('look', G.at === 'look'); };
    const grab = () => {
      if (over) return;
      if (!G.grab()) { audio.sfx('land', -6); return; }
      audio.sfx('pick'); beat = 0; say('Let go before she turns round'); paint(); mode();
    };
    const drop = () => {
      if (over || !G.holding) return; const n = G.release(); audio.sfx(n ? 'zip' : 'land'); shown = -1; paint(); mode();
      if (G.done) return finish(); say(n ? `$${n}. ${G.goes === 1 ? 'One more go' : 'Two more goes'}` : `Nothing. Hold it for longer`);
    };
    tin.addEventListener('pointerdown', (e) => { if (id !== null) return; id = e.pointerId; try { tin.setPointerCapture(id); } catch { /* a made-up pointer */ } grab(); });
    const up = (e) => { if (e.pointerId !== id) return; id = null; drop(); };
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) tin.addEventListener(n, up);
    root.addEventListener('contextmenu', (e) => e.preventDefault());
    const key = (e) => { if (e.key !== ' ' && e.key !== 'Enter') return; if (e.target.closest?.('.nb')) return; e.preventDefault(); if (e.type === 'keyup') drop(); else if (!e.repeat) grab(); };
    const away = () => { id = null; drop(); };         // a call comes in: you've let go
    addEventListener('keydown', key); addEventListener('keyup', key); addEventListener('blur', away); document.addEventListener('visibilitychange', away);

    btn('enough', 'Leave it there', () => { if (over) return; G.stop(); finish(); });
    if (flask()) sip = btn('sip', `${itemIcon('flask')}Sip it`, () => { if (over || !kit.spend('flask')) return; G.warn = Math.max(G.warn, easy ? 2 : 1); audio.sfx('bite'); sip.remove(); say('Steady. You can see her thinking about it'); });

    function frame(now) {
      if (over) return; if (!root.isConnected) return finish();
      const dt = Math.min(0.1, (now - last) / 1000); last = now; const e = G.tick(dt);
      if (e === 'warn') { turn(0.72); audio.sfx('drag', 9); if (G.holding) navigator.vibrate?.(30); }
      if (e === 'look') { turn(0); audio.sfx('land', -9); if (!G.holding) say('She’s looking'); }
      if (e === 'away') { turn(1); if (!G.holding) say('Now'); }
      if (e) mode();
      if (e === 'caught') return finish();
      if (e === 'full') { drop(); return; }
      if (G.holding && (beat -= dt) <= 0) { audio.sfx('heart'); beat = Math.max(0.34, 0.8 - G.held * 0.11); }
      paint(); requestAnimationFrame(frame);
    }
    async function finish() {
      if (over) return; over = true; const r = G.result();
      removeEventListener('keydown', key); removeEventListener('keyup', key); removeEventListener('blur', away); document.removeEventListener('visibilitychange', away);
      if (!root.isConnected) return resolve(r);
      root.classList.remove('hold', 'warn'); root.classList.add('over'); $('.nbtn').remove(); shown = -1; paint();
      if (r.caught) { root.classList.add('nabbed'); audio.sfx('slam'); audio.sfx('glass', -7); navigator.vibrate?.([40, 40, 90]); turn(0); say('She saw that', true); more.textContent = r.amount ? 'still up your sleeve' : 'back in the tin'; await wait(1500); }
      else { turn(1); say(r.amount >= MOST ? 'That’s all there was' : r.amount ? 'She never turned a hair' : 'You left it alone'); await wait(1300); }
      if (!resolved) { resolved = true; resolve(r); }
    }
    paint(); mode(); void state; requestAnimationFrame((t) => { last = t; frame(t); });
  });
}
export default { id: 'nerve', title: 'The burial fund', play };
