import { h, blob, boil, squish, esc, clamp, wait, calm } from './shape.js';
import { icons, itemIcon } from './icons.js';

export const cast = {
  gorge: ['Sir Maximilian', 'tang'], brenda: ['Brenda', 'mag'], kevin: ['Kevin', 'lime'], dolores: ['Dolores', 'uv'],
  hr9000: ['HR-9000', 'sky'], ann: ['Ann', 'tang'], folder: ['The woman with the folder', 'cream'], eddie: ['Eddie', 'cream'], phone: ['Your phone', 'lime'], voice: ['?', 'uv'], narrator: ['Narrator', 'ink'], ad: ['Sponsored', 'lime'], you: ['You', 'cream'],
};
export const who = (id) => cast[id] || [id ? id[0].toUpperCase() + id.slice(1) : '', 'cream'];

const SIGNATURE = '<svg class="sig" viewBox="0 0 220 60" aria-label="One letter and a long line"><path d="M40 14C16 10 14 28 34 29 10 32 14 52 44 45 84 36 120 41 208 35"/></svg>';

// chalk: bundles of five, the way anybody would
const tallyMarks = (n) => { const per = 14; let d = ''; for (let i = 0; i < Math.min(n, 140); i++) { const g = Math.floor(i / 5), x = (g % per) * 17 + 2, y = Math.floor(g / per) * 17 + 2, k = i % 5; d += k < 4 ? `M${x + k * 3.2} ${y + (k % 2)}l${(k % 3) * 0.5 - 0.4} 12` : `M${x - 1.5} ${y + 10}l13-7`; } return `<svg class="marks" viewBox="0 0 ${per * 17 + 2} ${Math.max(1, Math.ceil(Math.min(n, 140) / 5 / per)) * 17}" aria-hidden="true"><path d="${d || 'M0 0'}"/></svg>`; };

export function createDialogue(root, audio, keys) {
  let job = null, pick = null;
  const live = h('div', 'sr'); live.setAttribute('aria-live', 'polite'); root.append(live);

  async function say({ id, who: w, text, mood, onVoice }) {
    if (job) job.finish();
    const [name, col] = who(w), solo = w === 'narrator' || w === 'you' || !w, far = w === 'eddie' || w === 'phone' || w === 'voice';
    const layer = h('div', 'saylayer'), bal = h('button', `balloon m-${mood || 'neutral'} ${solo ? 'solo' : ''} ${w ? '' : 'note'} ${far ? 'far' : ''}`);
    const words = String(text).split(/\s+/);
    const p = h('span', 'txt', words.map((x) => `<span>${esc(x)}</span>`).join(' '));
    const tag = h('span', `name c-${col}`, esc(name)), more = h('span', 'more', icons.tap);
    bal.append(p, more); if (name) bal.append(tag);
    bal.setAttribute('aria-label', `${name}: ${text}. Continue`);
    layer.append(bal); root.append(layer);
    const b = boil(blob(bal, { r: 24, wob: 2.4, tail: solo || far ? null : { side: 'top', at: 0.64, len: 30, lean: 20, width: 36 } }));
    blob(tag, { r: 9, wob: 1.2 });
    live.textContent = `${name}: ${text}`;
    const spans = [...p.children], v = id ? audio.say(id, text) : null, guess = words.length * 0.3 + 0.7;
    const dur = Math.max(0.5, v?.duration || guess), chars = words.map((x) => x.length + 1), total = chars.reduce((a, c) => a + c, 0);
    if (v) try { onVoice?.(v); } catch { /* the line still plays */ }
    let acc = 0; const at = chars.map((c) => { const t = (acc / total) * dur * 0.94; acc += c; return t; });
    let n = 0, t = 0;
    return new Promise((res) => {
      const reveal = (to) => { while (n < to) spans[n++].classList.add('on'); if (n === spans.length) bal.classList.add('done'); };
      const J = job = {
        finish() {
          if (job !== J) return; job = null; audio.stopVoice();
          live.textContent = ''; layer.classList.add('out'); setTimeout(() => layer.remove(), 200); res();
        },
        tap() { if (t < 0.15) return; if (n < spans.length) { reveal(spans.length); } else { audio.sfx('click'); J.finish(); } },
        tick(dt) {
          t += dt; let k = n; while (k < at.length && at[k] <= t) k++; if (k > n) reveal(k);
          b.o.wob = 2.2 + 3 * clamp(audio.level(v));
        },
      };
      if (!v || v.recorded === false || audio.muted || calm()) reveal(spans.length);
      else if (v.done) {
        const showAll = () => { if (job === J) reveal(spans.length); };
        v.done.then(showAll, showAll);
      }
      layer.addEventListener('click', J.tap);
    });
  }

  // A thing to look at: a phone, a page, somebody's handwriting. Silent. Tap to put it down.
  function card({ kind = 'paper', title, lines = [], foot, sign, inked, you, kevin, bonus }) {
    if (job) job.finish();
    return new Promise((res) => {
      const layer = h('div', 'saylayer'), el = h('button', `prop p-${kind}`), more = h('span', 'more', icons.tap);
      el.innerHTML = `<b>${esc(title)}</b>${lines.map((l) => `<span>${esc(l)}</span>`).join('')}${sign ? SIGNATURE : ''}${inked ? `<span class="inked">${esc(inked)}</span>` : ''}${foot ? `<small>${esc(foot)}</small>` : ''}`;
      if (kind === 'board') el.innerHTML = `<b>${esc(title)}</b><span class="row"><i>YOU</i><em>${you}</em></span>${tallyMarks(you)}<span class="row"><i>KEVIN</i><em>${kevin}</em></span>${tallyMarks(kevin)}${bonus ? `<small>You, +${bonus}, for being a pleasure. ${you + bonus}</small>` : ''}`;
      el.append(more); layer.append(el); root.append(layer); live.textContent = [title, ...lines, foot || ''].join('. ');
      blob(el, kind === 'phone' ? { r: 26, wob: 1.6 } : kind === 'lcd' || kind === 'board' ? { r: 6, wob: 1 } : { kind: 'torn', r: 4, wob: 1.2 });
      let t = 0; const J = job = {
        finish() { if (job !== J) return; job = null; live.textContent = ''; layer.classList.add('out'); setTimeout(() => layer.remove(), 200); res(); },
        tap() { if (t > 0.6) { audio.sfx('click'); J.finish(); } },
        tick(dt) { t += dt; if (t > 0.9) el.classList.add('done'); },
      };
      layer.addEventListener('click', J.tap);
    });
  }

  // The only thing to do next. Never timed, never stamped.
  function tap(labels, icons2 = []) {
    if (job) job.finish();
    return new Promise((res) => {
      const wrap = h('div', 'gesture'); let done = false, age = 0;
      const sel = (i) => { if (done || age < 0.3 || !labels[i]) return; done = true; pick = null; audio.sfx('click'); wrap.classList.add('out'); setTimeout(() => wrap.remove(), 220); res(i); };
      labels.forEach((l, i) => { const b = h('button', 'act1', `<span class="in">${itemIcon(icons2[i])}${esc(l)}</span>`); b.addEventListener('click', () => sel(i)); wrap.append(b); squish(b, { r: 18, wob: 2, shine: false }); });
      root.append(wrap); pick = { sel, enter: () => sel(0), tick(dt) { age += dt; } };
    });
  }

  function choose({ prompt, seconds = 0, options }) {
    if (job) job.finish();
    return new Promise((res) => {
      const wrap = h('div', 'choose'), fuse = seconds > 0 ? h('div', 'fuse', `<svg aria-hidden="true"><path class="rope0"/><path class="rope"/><path class="burnt"/><g class="spark"><path d="M0-13L3.500-4.500 12-8 6 0 13 5 4 5.500 1 13-3 5.500-11 8-5.500 1-13-4-4-4z"/><circle r="4"/></g></svg><span class="secs"></span>`) : null;
      wrap.setAttribute('role', 'group'); if (prompt) wrap.setAttribute('aria-label', prompt);
      if (prompt) { const q = h('h2', 'prompt', esc(prompt)); wrap.append(q); }
      if (fuse) wrap.append(fuse);
      const list = h('div', `memos n${options.length}`); wrap.append(list);
      const cols = ['lime', 'mag', 'tang', 'sky'];
      let left = seconds, age = 0, done = false, len = 0, lastS = -1, rope, spark, secs;
      const btns = options.map((o, i) => {
        const b = h('button', `memo ${o.locked ? 'locked' : ''}`, `<span class="in"><span class="n c-${cols[i % 4]}">${o.locked ? icons.lock : o.item ? itemIcon(o.item) : i + 1}</span><span class="t"><b>${esc(o.label)}</b>${o.hint || o.locked ? `<small>${esc(o.hint || (typeof o.locked === 'string' ? o.locked : 'Not for you. Yet.'))}</small>` : ''}</span></span>`);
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
        sel, again() { if (done) return; done = true; pick = null; removeEventListener('resize', onR); wrap.remove(); res('again'); },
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
    if (pick?.enter && (e.key === 'Enter' || e.key === ' ')) { if (!e.repeat) pick.enter(); return true; }
    if (pick && e.key >= '1' && e.key <= '9') { pick.sel(e.key - 1); return true; }
    if (job && (e.key === ' ' || e.key === 'Enter')) { if (!e.repeat) job.tap(); return true; }
    return false;
  });
  return { say, choose, card, tap, again: () => pick?.again?.(), note: (text) => say({ text }), tick(dt) { job?.tick(dt); pick?.tick(dt); } };
}
