// Hand-drawn outlines. Every sticker, balloon and button is an SVG blob redrawn from its element's size.
const NS = 'http://www.w3.org/2000/svg';
const TAU = Math.PI * 2;
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function h(tag, cls = '', kids = '') {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (tag === 'button') el.type = 'button';
  if (typeof kids === 'string') el.innerHTML = kids;
  else for (const k of [].concat(kids)) if (k) el.append(k);
  return el;
}
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export function money(v, sign = false) {
  const a = Math.abs(v), s = v < -0.5 ? '−' : sign ? '+' : '';
  if (a >= 1e6) return `${s}$${(a / 1e6).toFixed(2)}M`;
  return `${s}$${Math.round(a).toLocaleString('en-US')}`;
}

function outline(w, H, o) {
  const r = Math.min(o.r ?? 18, w / 2, H / 2), pts = [], step = o.kind === 'scallop' ? 3 : 9;
  const line = (x0, y0, x1, y1, nx, ny) => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / step));
    for (let i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, nx, ny]);
  };
  const arc = (cx, cy, a0) => {
    const n = Math.max(2, Math.round((r * TAU / 4) / step));
    for (let i = 0; i < n; i++) { const a = a0 + (TAU / 4) * i / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)]); }
  };
  line(r, 0, w - r, 0, 0, -1); arc(w - r, r, -TAU / 4);
  line(w, r, w, H - r, 1, 0); arc(w - r, H - r, 0);
  line(w - r, H, r, H, 0, 1); arc(r, H - r, TAU / 4);
  line(0, H - r, 0, r, -1, 0); arc(r, r, TAU / 2);
  return pts;
}

export function shapePath(w, H, o = {}) {
  const seed = o.seed ?? 1, wob = o.wob ?? 1.6, f = (v) => v.toFixed(1);
  if (o.kind === 'burst') {
    const n = o.spikes ?? 16, out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * TAU + seed, j = 1 + Math.sin(i * 7.3 + seed * 3) * 0.05, k = (i % 2 ? 1 : 1.2) * j;
      out.push(`${f(w / 2 + Math.cos(a) * w / 2 * k)} ${f(H / 2 + Math.sin(a) * H / 2 * k * 1.06)}`);
    }
    return `M${out.join('L')}Z`;
  }
  const pts = outline(w, H, o), N = pts.length, per = 2 * (w + H);
  const k1 = Math.max(2, Math.round(per / 120)), k2 = Math.max(3, Math.round(per / 53)), k3 = Math.round(per / 11);
  const d = o.dent, sag = d ? d.amt : 0;
  const P = pts.map(([x, y, nx, ny], i) => {
    const s = (i / N) * TAU;
    let n = (Math.sin(k1 * s + seed * 1.7) + 0.6 * Math.sin(k2 * s + seed * 4.1)) * wob;
    if (o.kind === 'scallop') n += Math.abs(Math.sin(k3 * s / 2)) * 4 - 2;
    let X = x + nx * n, Y = y + ny * n;
    if (sag) {
      if (ny < -0.3) Y += sag * Math.min(H * 0.3, 16) * Math.exp(-(((x - d.x) / Math.max(34, w * 0.22)) ** 2));
      X += nx * sag * 6 * Math.sin((y / H) * Math.PI);
      if (ny > 0.3) Y += sag * 3 * Math.sin((x / w) * Math.PI);
    }
    if (o.kind === 'torn' && ny > 0.6) Y += (i % 2 ? 4 : -3) + Math.sin(i * 2.3 + seed) * 2;
    return [X, Y];
  });
  if (o.tail) { // { side:'top'|'bottom', at:0..1, len, lean, width }
    const { side = 'top', at = 0.3, len = 26, lean = 14, width = 30 } = o.tail, top = side === 'top', cx = clamp(at * w, 34, w - 34);
    const inT = (q, i) => Math.abs(pts[i][0] - cx) < width / 2 && (top ? pts[i][3] < -0.9 : pts[i][3] > 0.9);
    const idx = P.map((q, i) => (inT(q, i) ? i : -1)).filter((i) => i >= 0);
    if (idx.length) {
      const ty = top ? -len : H + len, by = top ? 0 : H, tx = cx + lean, dir = top ? 1 : -1;
      P.splice(idx[0], idx.length, [cx - dir * width / 2, by], [cx - dir * width * 0.2 + lean * 0.4, by + (ty - by) * 0.45], [tx - dir, ty], [tx, ty], [tx + dir, ty], [cx + dir * width * 0.3 + lean * 0.25, by + (ty - by) * 0.4], [cx + dir * width / 2, by]);
    }
  }
  if (o.kind === 'torn') return `M${P.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z`;
  const M = P.length, mid = (a, b) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  let s = `M${mid(P[M - 1], P[0])}`;
  for (let i = 0; i < M; i++) s += `Q${f(P[i][0])} ${f(P[i][1])} ${mid(P[i], P[(i + 1) % M])}`;
  return s + 'Z';
}

const blobs = new WeakMap(), springs = new Set(), boilers = new Set();
const ro = typeof ResizeObserver === 'undefined' ? { observe() {} } : new ResizeObserver((es) => { for (const e of es) blobs.get(e.target)?.measure(); });
let seedN = 1;

// Puts a wobbly ink-outlined shape behind an element's content.
export function blob(el, opts = {}) {
  const old = blobs.get(el);
  if (old) return old.set(opts);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'blob'); svg.setAttribute('aria-hidden', 'true');
  const mk = (c) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', c); svg.append(p); return p; };
  const sh = mk('sh'), bd = mk('bd'), hi = opts.shine ? mk('hi') : null;
  el.classList.add('has-blob'); el.prepend(svg);
  const b = {
    el, o: { seed: (seedN += 1.37), ...opts }, w: 0, h: 0, p: 0, v: 0, to: 0, x: 0,
    set(n) { Object.assign(b.o, n); b.draw(); return b; },
    measure() { const w = el.offsetWidth, H = el.offsetHeight; if (w && H && (w !== b.w || H !== b.h)) { b.w = w; b.h = H; b.draw(); } },
    draw() {
      if (!b.w) return;
      const d = shapePath(b.w, b.h, b.p > 0.01 || b.p < -0.01 ? { ...b.o, dent: { x: b.x, amt: b.p } } : b.o);
      bd.setAttribute('d', d); sh.setAttribute('d', d);
      if (hi) { const r = Math.min(b.o.r ?? 18, b.h / 2), y = Math.min(9, b.h * 0.17) + b.p * 5; hi.setAttribute('d', `M${r * 0.75} ${y + 3}Q${r + 4} ${y - 1} ${r + b.w * 0.16} ${y}M${r + b.w * 0.16 + 9} ${y}l5 .4`); }
    },
  };
  blobs.set(el, b); ro.observe(el); b.measure();
  return b;
}

// A rubber button: dents where the thumb lands, springs back.
export function squish(el, opts = {}) {
  const b = blob(el, { shine: true, ...opts });
  const down = (x) => { if (el.disabled || calm()) { el.classList.add('down'); return; } b.x = x ?? b.w / 2; b.to = 1; springs.add(b); };
  const up = () => { el.classList.remove('down'); b.to = 0; if (b.p) springs.add(b); };
  el.addEventListener('pointerdown', (e) => down(e.clientX - el.getBoundingClientRect().left));
  for (const n of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) el.addEventListener(n, up);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') down(); });
  el.addEventListener('keyup', up);
  return b;
}

export const boil = (b, on = true) => { on && !calm() ? boilers.add(b) : boilers.delete(b); return b; };

let boilT = 0;
export function tickShapes(dt) {
  for (const b of springs) {
    const s = Math.min(dt, 0.033);
    for (let i = 0; i < 2; i++) { b.v += ((b.to - b.p) * 700 - b.v * 19) * s / 2; b.p += b.v * s / 2; }
    if (!b.to && Math.abs(b.p) < 0.01 && Math.abs(b.v) < 0.1) { b.p = b.v = 0; springs.delete(b); }
    b.el.style.setProperty('--p', b.p.toFixed(3)); b.draw();
    if (!b.el.isConnected) springs.delete(b);
  }
  if ((boilT += dt) > 0.16) {
    boilT = 0;
    for (const b of boilers) { if (!b.el.isConnected) { boilers.delete(b); continue; } b.o.seed = (b.o.seed + 0.9) % 50; b.draw(); }
  }
}
