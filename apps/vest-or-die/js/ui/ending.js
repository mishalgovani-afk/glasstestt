import { h, blob, squish, esc, wait, money, calm } from './shape.js';

const LABEL = { cash: 'Cash', net: 'Net worth', profit: 'Profit', clout: 'Clout', soul: 'Soul', heat: 'Heat', rank: 'Position', trades: 'Trades', best: 'Best trade' };
const rows = (s) => (Array.isArray(s) ? s.map((r) => (Array.isArray(r) ? r : [r.label ?? r.name ?? r.id, r.value ?? r.v]))
  : Object.entries(s || {}).filter(([, v]) => typeof v !== 'object' && v !== undefined).map(([k, v]) => [LABEL[k] || k[0].toUpperCase() + k.slice(1), typeof v === 'number' ? (/cash|net|profit|best/.test(k) ? money(v) : Math.round(v)) : v]));

export function createEnding(root, audio) {
  return function ending({ id, chapter, next, title, verdict, cliffhanger, stats, choices }) {
    return new Promise((res) => {
      const el = h('div', `ending e-${id || ''}`), sheet = h('div', 'sheet');
      sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', `Chapter ${chapter} complete: ${title}`);
      const body = h('div', 'body', `<header><span>Chapter ${esc(String(chapter))} complete</span><span>Performance review</span></header>
        <h2 class="rubber">${esc(title)}</h2><p class="verdict">${esc(verdict)}</p>
        <dl>${rows(stats).map(([k, v]) => `<div${String(v).length > 8 ? ' class="wide"' : ''}><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        ${cliffhanger ? `<p class="cliff">${esc(cliffhanger)}</p>` : ''}
        ${next ? `<p class="next">${esc(next)}</p>` : ''}
        ${choices?.length ? `<h3>Following you upstairs</h3><ul>${choices.map((c) => `<li>${esc(typeof c === 'string' ? c : c.text ?? c.label ?? c.id)}</li>`).join('')}</ul>` : ''}`);
      body.tabIndex = 0;
      const again = h('button', 'btn go', '<span class="in">Replay chapter</span>'), out = h('button', 'btn', '<span class="in">Title</span>');
      const acts = h('div', 'acts', [again, out]);
      sheet.append(body, acts); el.append(sheet); root.append(el);
      blob(sheet, { kind: 'torn', r: 6, wob: 1.4 }); squish(again, { r: 20, wob: 2 }); squish(out, { r: 16, wob: 2, shine: false });
      blob(body.querySelector('.rubber'), { r: 10, wob: 1.6 });
      wait(calm() ? 0 : 620).then(() => { el.classList.add('slam'); audio.sfx('stamp'); });
      let done = false;
      const fin = (v) => () => { if (done) return; done = true; audio.sfx('click'); el.classList.add('out'); setTimeout(() => el.remove(), 350); res(v); };
      again.addEventListener('click', fin('replay')); out.addEventListener('click', fin('title'));
    });
  };
}
