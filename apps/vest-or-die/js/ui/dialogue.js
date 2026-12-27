import { h, blob, boil, squish, esc, clamp, wait, calm } from './shape.js';
import { icons } from './icons.js';

export const cast = {
  gorge: ['Sir Maximilian', 'tang'], brenda: ['Brenda', 'mag'], kevin: ['Kevin', 'lime'], dolores: ['Dolores', 'uv'],
  hr9000: ['HR-9000', 'sky'], narrator: ['Narrator', 'ink'], ad: ['Sponsored', 'lime'], you: ['You', 'cream'],
};
export const who = (id) => cast[id] || [id ? id[0].toUpperCase() + id.slice(1) : '', 'cream'];

export function createDialogue(root, audio, keys) {
  let job = null, pick = null;
  const live = h('div', 'sr'); live.setAttribute('aria-live', 'polite'); root.append(live);

  async function say({ id, who: w, text, mood, onVoice }) {
    if (job) job.finish(true);
    const [name, col] = who(w), solo = w === 'narrator' || w === 'you' || !w;
    const layer = h('div', 'saylayer'), bal = h('button', `balloon m-${mood || 'neutral'} ${solo ? 'solo' : ''}`);
    const words = String(text).split(/\s+/);
    const p = h('span', 'txt', words.map((x) => `<span>${esc(x)}</span>`).join(' '));
    const tag = h('span', `name c-${col}`, esc(name)), more = h('span', 'more', icons.tap);
    bal.append(p, more); if (name) bal.append(tag);
    bal.setAttribute('aria-label', `${name}: ${text}. Continue`);
    layer.append(bal); root.append(layer);
    const b = boil(blob(bal, { r: 24, wob: 2.4, tail: solo ? null : { side: 'top', at: 0.64, len: 30, lean: 20, width: 36 } }));
    blob(tag, { r: 9, wob: 1.2 });
    live.textContent = `${name}: ${text}`;
    const spans = [...p.children], v = audio.say(id, text), guess = words.length * 0.3 + 0.7;
    const dur = Math.max(0.5, v?.duration || guess), chars = words.map((x) => x.length + 1), total = chars.reduce((a, c) => a + c, 0);
    if (v) try { onVoice?.(v); } catch { /* the line still plays */ }
    let acc = 0; const at = chars.map((c) => { const t = (acc / total) * dur * 0.94; acc += c; return t; });
    let n = 0, t = 0, voiceT = null, silent = !v;
    return new Promise((res) => {
      const reveal = (to) => { while (n < to) spans[n++].classList.add('on'); if (n === spans.length) bal.classList.add('done'); };
      const J = job = {
        finish(cut) {
          if (job !== J) return; job = null; if (cut || voiceT === null) audio.stopVoice();
          live.textContent = ''; layer.classList.add('out'); setTimeout(() => layer.remove(), 200); res();
        },
        tap() { if (t < 0.15) return; if (n < spans.length) { reveal(spans.length); } else { audio.sfx('click'); J.finish(); } },
        tick(dt) {
          t += dt; let k = n; while (k < at.length && at[k] <= t) k++; if (k > n) reveal(k);
          b.o.wob = 2.2 + 3 * clamp(audio.level(v));
          if (voiceT === null && t > dur + 2.5) voiceT = t;
          const ended = silent ? t > dur : voiceT !== null;
          if (ended && n === spans.length) { if (voiceT === null) voiceT = t; if (t - voiceT > (silent ? 1.4 : 0.9)) J.finish(); }
        },
      };
      if (calm()) reveal(spans.length);
      Promise.resolve(v?.done).then(() => { if (!silent && voiceT === null) voiceT = Math.max(t, 0.01); }, () => { silent = true; });
      layer.addEventListener('click', J.tap);
    });
  }

  function choose({ prompt, seconds, options }) {
    if (job) job.finish(true);
    return new Promise((res) => {
      const wrap = h('div', 'choose'), fuse = seconds > 0 ? h('div', 'fuse', `<svg aria-hidden="true"><path class="rope0"/><path class="rope"/><path class="burnt"/><g class="spark"><path d="M0-13L3.500-4.500 12-8 6 0 13 5 4 5.500 1 13-3 5.500-11 8-5.500 1-13-4-4-4z"/><circle r="4"/></g></svg><span class="secs"></span>`) : null;
      wrap.setAttribute('role', 'group'); if (prompt) wrap.setAttribute('aria-label', prompt);
      if (prompt) { const q = h('h2', 'prompt', esc(prompt)); wrap.append(q); }
      if (fuse) wrap.append(fuse);
      const list = h('div', `memos n${options.length}`); wrap.append(list);
      const cols = ['lime', 'mag', 'tang', 'sky'];
      let left = seconds, age = 0, done = false, len = 0, lastS = -1, rope, spark, secs;
      const btns = options.map((o, i) => {
        const b = h('button', `memo ${o.locked ? 'locked' : ''}`, `<span class="in"><span class="n c-${cols[i % 4]}">${o.locked ? icons.lock : i + 1}</span><span class="t"><b>${esc(o.label)}</b>${o.hint || o.locked ? `<small>${esc(o.hint || (typeof o.locked === 'string' ? o.locked : 'Not for you. Yet.'))}</small>` : ''}</span></span>`);
        b.style.setProperty('--i', i); b.style.setProperty('--r', `${[-0.8, 0.7, -0.4, 0.9][i % 4]}deg`);
        if (o.locked) b.setAttribute('aria-disabled', 'true');
        b.addEventListener('click', () => sel(i)); list.append(b);
        squish(b, { r: 10, wob: 2, shine: false }); blob(b.querySelector('.n'), { kind: o.locked ? 'rect' : 'burst', spikes: 11, r: 12, wob: 1 });
        return b;
      });
      root.append(wrap);
      const build = () => {
        if (!fuse) return; const w = fuse.clientWidth - 46; if (w < 40) return; let d = 'M2 17';
        for (let x = 2, i = 0; x < w - 14; x += 26, i++) d += `q13 ${i % 2 ? 11 : -11} 26 0`;
        fuse.querySelectorAll('path').forEach((p, i) => i < 3 && p.setAttribute('d', d));
        rope = fuse.querySelector('.rope'); spark = fuse.querySelector('.spark'); secs = fuse.querySelector('.secs'); len = rope.getTotalLength();
      };
      build(); const onR = () => build(); addEventListener('resize', onR);
      const end = async (id, i) => {
        done = true; pick = null; removeEventListener('resize', onR); wrap.classList.add('decided');
        const t = i >= 0 ? btns[i] : list; if (i >= 0) btns[i].classList.add('chosen');
        t.append(h('span', `stamp ${i >= 0 ? '' : 'late'}`, i >= 0 ? ['Filed', 'Noted', 'Approved', 'So be it'][(options[i].label.length) % 4] : 'Too slow'));
        audio.sfx('stamp'); await wait(i >= 0 ? 520 : 950); wrap.classList.add('out'); setTimeout(() => wrap.remove(), 220); res(id);
      };
      const sel = (i) => {
        if (done || age < 0.35 || !options[i]) return;
        if (options[i].locked) { audio.sfx('lose'); btns[i].classList.remove('no'); void btns[i].offsetWidth; btns[i].classList.add('no'); return; }
        audio.sfx('choose'); end(options[i].id, i);
      };
      pick = {
        sel,
        tick(dt) {
          age += dt; if (!fuse || done) return; left -= dt;
          const f = clamp(left / seconds);
          if (rope) { const at = len * f, q = rope.getPointAtLength(at); rope.style.strokeDasharray = `${at} ${len}`; spark.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${((age * 9) | 0) * 47}) scale(${1 + 0.25 * (((age * 9) | 0) % 2)})`); }
          const s = Math.ceil(left); if (s !== lastS) { lastS = s; if (secs) secs.textContent = Math.max(0, s); if (s <= 5 && s > 0) { audio.sfx('tick'); wrap.classList.add('panic'); } }
          if (left <= 0) end('timeout', -1);
        },
      };
    });
  }
  keys.push((e) => {
    if (pick && e.key >= '1' && e.key <= '9') { pick.sel(e.key - 1); return true; }
    if (job && (e.key === ' ' || e.key === 'Enter') ) { job.tap(); return true; }
    return false;
  });
  return { say, choose, tick(dt) { job?.tick(dt); pick?.tick(dt); } };
}
