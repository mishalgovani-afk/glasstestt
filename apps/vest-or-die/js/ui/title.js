import { h, squish, blob, boil, esc } from './shape.js';
import { icons } from './icons.js';

const FINE = [
  '18+. Strong language, violence and death. By clocking in you agree to the terms. The terms do not agree with you.',
  '18+. Past performance is no guarantee of a chair.',
  '18+. Interns were harmed.',
];

export function soundButton(audio) {
  const b = h('button', 'snd', '<span class="in"></span>'), i = b.firstChild;
  const draw = () => { const m = audio.muted; i.innerHTML = m ? icons.mute : icons.sound; b.setAttribute('aria-label', m ? 'Turn sound on' : 'Turn sound off'); b.setAttribute('aria-pressed', String(!m)); };
  b.addEventListener('click', () => { audio.mute(!audio.muted); draw(); audio.sfx('click'); }); draw();
  squish(b, { r: 16, wob: 1.6, shine: false });
  return b;
}

export function createTitle(root, audio, state) {
  return function title({ onStart, onSkipToGame, hasSeenIntro, market } = {}) {
    const el = h('div', 'title');
    const go = h('button', 'clockin', '<span class="in">CLOCK IN</span>');
    const skip = h('button', 'punch', `<span class="in">${hasSeenIntro ? 'Straight to work' : 'Skip the propaganda'} ${icons.skip}</span>`);
    const fine = h('p', 'fine', esc(FINE[hasSeenIntro ? 1 + (Date.now() % 2) : 0]));
    const mid = h('div', 'cta', [go, skip, fine]);
    const tape = h('div', 'tape', '<div class="run"></div>'); tape.setAttribute('aria-hidden', 'true');
    el.append(soundButton(audio), mid, tape); root.append(el);
    boil(squish(go, { r: 34, wob: 3 })); squish(skip, { r: 7, wob: 1.2, shine: false });
    let gone = false, t = 9, cells = [];
    const leave = (fn) => () => { if (gone) return; gone = true; audio.sfx('stamp'); fn?.(); };
    go.addEventListener('click', leave(onStart)); skip.addEventListener('click', leave(onSkipToGame));
    const m = () => market || state.market, run = tape.firstChild;
    const syms = () => state.syms();
    const build = () => {
      const list = syms(); if (!list.length) return;
      const one = list.map((s) => `<span class="q" data-s="${esc(s.sym)}"><b>${esc(s.sym)}</b> <i>${esc(s.name || '')}</i> <span class="v"></span></span>`).join('');
      run.innerHTML = `<div>${one}${one}</div><div>${one}${one}</div>`;
      cells = [...run.querySelectorAll('.q')].map((q) => ({ s: q.dataset.s, q, v: q.querySelector('.v') }));
    };
    const upd = () => {
      if (!cells.length) build(); const mk = m(); if (!mk) return; const memo = {};
      for (const c of cells) {
        const x = memo[c.s] ||= (() => { const p = mk.price(c.s), h0 = state.open(mk, c.s); return [p, h0 ? (p / h0 - 1) * 100 : 0]; })();
        c.v.textContent = `${x[0].toFixed(2)} ${x[1] < 0 ? '−' : '+'}${Math.abs(x[1]).toFixed(1)}%`; c.q.classList.toggle('dn', x[1] < 0);
      }
    };
    const api = {
      close() { state.title = null; gone = true; el.classList.add('out'); setTimeout(() => el.remove(), 380); },
      tick(dt) { if ((t += dt) > 0.8) { t = 0; upd(); } },
    };
    state.title = api; return api;
  };
}
