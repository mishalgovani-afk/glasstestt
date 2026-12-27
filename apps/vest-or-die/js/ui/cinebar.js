import { h, blob, clamp, esc, calm } from './shape.js';
import { who } from './dialogue.js';
import { icons } from './icons.js';

export function createCine(root, audio, state) {
  return function cine({ onSkip } = {}) {
    const el = h('div', 'cine', '<div class="bar top"></div><div class="bar bot"></div>');
    const cap = h('div', 'cap'); cap.setAttribute('aria-live', 'polite');
    const hair = h('div', 'hair', '<i></i>');
    const skip = h('button', 'holdskip', `<svg class="ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/><circle class="go" cx="24" cy="24" r="20" pathLength="1"/></svg><span class="ri">${icons.skip}</span><span class="tx">Hold to skip</span>`);
    el.append(cap, hair, skip); root.append(el);
    const go = skip.querySelector('.go'), bar = hair.firstChild;
    let held = false, p = 0, closed = false, lastP = -1;
    const on = (e) => { held = true; e?.preventDefault?.(); skip.classList.add('held'); }, off = () => { held = false; skip.classList.remove('held'); };
    skip.addEventListener('pointerdown', (e) => { skip.setPointerCapture?.(e.pointerId); on(e); });
    for (const n of ['pointerup', 'pointercancel', 'blur']) skip.addEventListener(n, off);
    skip.addEventListener('contextmenu', (e) => e.preventDefault());
    const kd = (e) => { if ([' ', 'Enter', 'Escape'].includes(e.key)) { if (!e.repeat) on(e); else e.preventDefault(); } };
    const ku = (e) => { if ([' ', 'Enter', 'Escape'].includes(e.key)) off(); };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    const api = {
      caption(w, text) {
        const old = cap.firstChild; if (old) { old.classList.add('bye'); setTimeout(() => old.remove(), calm() ? 0 : 160); }
        if (!text) return;
        const [name, col] = who(w), c = h('p', `c1 ${w === 'narrator' || !w ? 'nar' : ''}`);
        if (w && w !== 'narrator') { const t = h('span', `name c-${col}`, esc(name)); c.append(t); blob(t, { r: 9, wob: 1.2 }); }
        c.append(h('span', 'tx', esc(text))); cap.append(c);
      },
      progress(v) { const q = Math.round(clamp(v) * 500); if (q !== lastP) { lastP = q; bar.style.transform = `scaleX(${q / 500})`; } },
      close() { if (closed) return; closed = true; state.cine = null; removeEventListener('keydown', kd); removeEventListener('keyup', ku); el.classList.add('out'); setTimeout(() => el.remove(), 480); },
      tick(dt) {
        const was = p; p = clamp(p + (held ? dt / 0.8 : -dt * 3)); if (p !== was) go.style.strokeDashoffset = 1 - p;
        if (p >= 1 && !closed) { held = false; p = 0; audio.sfx('whoosh'); onSkip?.(); }
      },
    };
    state.cine = api; requestAnimationFrame(() => el.classList.add('in'));
    return api;
  };
}
