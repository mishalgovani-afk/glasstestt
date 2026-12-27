// All sound. Contract: CONTRACT.md. Nothing here is sampled except the voices in assets/vo/.
// Drums, stabs and effects are drawn once into small buffers with plain maths and then reused; only the
// 303 and the drones are live oscillators. That keeps a phone at a couple of dozen nodes.
// `createEngine(ctx)` also runs on an OfflineAudioContext, which is how it is tested.

const RATE = 32000, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
let seed = 7;
let gseed = 4242;
const gr = () => (gseed = (gseed * 16807) % 2147483647) / 2147483647;           // 0..1, only for the gameplay cues
const apart = (fn) => { const keep = seed; seed = 99; try { return fn(); } finally { seed = keep; } };   // gameplay noise must not shift the film's noise
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;   // -1..1, same every run

/* ------------------------------------------------------------------ drawing sounds */

const buf = (s) => new Float32Array(Math.ceil(s * RATE));
const WAVES = {
  sin: (p) => Math.sin(TAU * p), saw: (p) => 2 * (p % 1) - 1, sq: (p) => (p % 1 < 0.5 ? 1 : -1),
  tri: (p) => 4 * Math.abs((p % 1) - 0.5) - 1,
};
const env = (t, d, a = 0.002) => Math.min(1, t / a) * Math.exp(-t * 5 / d);   // d = seconds until it is all but gone

// Add a tone to `o` at `at`. f: number or function of t. d: length. curve: 'exp' fades like a bell, 'flat' holds.
function tone(o, { at = 0, f, d = 0.2, g = 1, w = 'sin', a = 0.002, curve = 'exp', vib = 0, vr = 6 }) {
  const wave = WAVES[w], n0 = Math.floor(at * RATE), n = Math.min(o.length - n0, Math.floor(d * RATE)); let p = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE, e = curve === 'exp' ? env(t, d, a) : Math.min(1, t / a, (d - t) / 0.02);
    p += (typeof f === 'function' ? f(t) : f) * (1 + vib * Math.sin(TAU * vr * t)) / RATE;
    o[n0 + i] += wave(p) * e * g;
  }
  return o;
}
// Filter in place. cut: number or function of t. mode 'lp' | 'hp' | 'bp'
function filt(o, cut, q = 0.7, mode = 'lp') {
  let a = 0, b = 0, g = 0; const k = 1 / q;
  for (let i = 0; i < o.length; i++) {
    if (i % 16 === 0) g = Math.tan(Math.PI * clamp((typeof cut === 'function' ? cut(i / RATE) : cut) / RATE, 0.0005, 0.45));
    const v1 = (a + g * (o[i] - b)) / (1 + g * (g + k)), v2 = b + g * v1;
    const hp = o[i] - k * v1 - v2;
    a = 2 * v1 - a; b = 2 * v2 - b;
    o[i] = mode === 'lp' ? v2 : mode === 'bp' ? v1 * k : hp;
  }
  return o;
}
// Filtered noise burst, added to `o`.
function hiss(o, { at = 0, d = 0.1, g = 1, cut = 4000, q = 0.7, mode = 'bp', a = 0.001, shape }) {
  const x = new Float32Array(Math.floor(d * RATE));
  for (let i = 0; i < x.length; i++) x[i] = rnd();
  filt(x, cut, q, mode);
  const n0 = Math.floor(at * RATE);
  for (let i = 0; i < x.length && n0 + i < o.length; i++) { const t = i / RATE; o[n0 + i] += x[i] * g * (shape ? shape(t / d) : env(t, d, a)); }
  return o;
}
const drive = (o, k) => { for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * k); return o; };
const arc = (u) => Math.sin(Math.PI * u) ** 1.5;
const horn = (o, n, at, d, g = 0.4) => { for (const c of [0.994, 1, 1.007]) tone(o, { at, f: hz(n) * c, d, g, w: 'saw', a: 0.02, curve: 'flat', vib: 0.004 }); return o; };

const DRAW = {
  /* drums */
  kick() { const o = buf(0.42); tone(o, { f: (t) => 48 + 190 * Math.exp(-t * 38), d: 0.42, g: 1.3 }); hiss(o, { d: 0.012, g: 0.5, cut: 3000 }); return drive(o, 1.7); },
  boom() { const o = buf(1.1); tone(o, { f: (t) => 41 + 80 * Math.exp(-t * 22), d: 1.1, g: 1.2 }); return drive(o, 1.5); },
  snare() { const o = buf(0.24); tone(o, { f: (t) => 180 + 120 * Math.exp(-t * 60), d: 0.13, g: 0.7, w: 'tri' }); return hiss(o, { d: 0.24, g: 0.9, cut: 1700, mode: 'hp' }); },
  clap() { const o = buf(0.28); for (const at of [0, 0.011, 0.023]) hiss(o, { at, d: 0.03, g: 0.9, cut: 1300, q: 1.6 }); return hiss(o, { at: 0.034, d: 0.24, g: 1, cut: 1200, q: 1.3 }); },
  hat() { return hiss(buf(0.055), { d: 0.055, cut: 8000, mode: 'hp' }); },
  open() { return hiss(buf(0.34), { d: 0.34, cut: 7200, mode: 'hp' }); },
  shake() { return hiss(buf(0.08), { d: 0.08, cut: 6000, q: 1.5, shape: arc }); },
  rim() { const o = buf(0.06); tone(o, { f: 1720, d: 0.05, w: 'tri' }); return tone(o, { f: 480, d: 0.05, g: 0.8 }); },
  bell808() { const o = buf(0.28); tone(o, { f: 562, d: 0.28, w: 'sq', g: 0.5 }); tone(o, { f: 845, d: 0.28, w: 'sq', g: 0.5 }); return filt(o, 1500, 1.4, 'bp'); },
  tom() { return drive(tone(buf(0.4), { f: (t) => 95 + 90 * Math.exp(-t * 14), d: 0.4 }), 1.4); },
  crash() { const o = buf(1.7); hiss(o, { d: 1.7, cut: 5200, mode: 'hp' }); for (const f of [3170, 4230, 5410]) tone(o, { f, d: 1.1, g: 0.1, w: 'sq' }); return o; },
  stomp() { const o = buf(0.5); tone(o, { f: (t) => 52 + 130 * Math.exp(-t * 30), d: 0.4, g: 1.2 }); hiss(o, { d: 0.16, g: 0.9, cut: 700, q: 0.8 }); for (const f of [311, 467, 742]) tone(o, { f, d: 0.3, g: 0.22, w: 'sq' }); return drive(filt(o, 2600), 2); },
  clang() { const o = buf(0.9); for (const [f, g] of [[523, 1], [787, 0.8], [1241, 0.7], [1873, 0.5], [2690, 0.35]]) tone(o, { f, d: 0.9 * (500 / f + 0.3), g: g * 0.5, vib: 0.002, vr: 11 }); return hiss(o, { d: 0.03, g: 1, cut: 3500 }); },
  steam() { return hiss(buf(0.7), { d: 0.7, cut: (t) => 6500 - 3500 * t, q: 0.8, shape: (u) => Math.min(1, u * 20) * (1 - u) ** 2 }); },
  /* instruments: all drawn at A (named octave) and re-pitched by playback rate */
  slap() {   // A1
    const o = buf(0.55); tone(o, { f: 55, d: 0.55, w: 'saw', g: 0.8 }); tone(o, { f: 55.2, d: 0.5, w: 'sq', g: 0.4 });
    filt(o, (t) => 260 + 3400 * Math.exp(-t * 26), 2.2); tone(o, { f: 55, d: 0.5, g: 0.5 }); hiss(o, { d: 0.014, g: 0.5, cut: 2600 }); return drive(o, 1.8);
  },
  brass() {  // A3
    const o = buf(0.5); for (const c of [0.993, 1, 1.008]) tone(o, { f: (t) => 220 * c * (1 - 0.05 * Math.exp(-t * 60)), d: 0.42, g: 0.4, w: 'saw', a: 0.012, curve: 'flat' });
    filt(o, (t) => 500 + 4200 * Math.min(1, t * 30) * Math.exp(-t * 6), 1.1); for (let i = 0; i < o.length; i++) o[i] *= Math.exp(-i / RATE * 4); return o;
  },
  organ() {  // A3
    const o = buf(0.62); for (const [m, g] of [[0.5, 0.7], [1, 1], [1.5, 0.5], [2, 0.6], [3, 0.25], [4, 0.25]]) tone(o, { f: 220 * m, d: 0.6, g: g * 0.35, a: 0.004, curve: 'flat', vib: 0.003 });
    hiss(o, { d: 0.008, g: 0.35, cut: 2400 }); return drive(o, 1.3);
  },
  clav() { const o = buf(0.2); tone(o, { f: 220, d: 0.2, w: 'sq' }); return filt(o, (t) => 900 + 2600 * Math.exp(-t * 30), 3, 'bp'); },   // A3
  glock() { const o = buf(0.7); tone(o, { f: 880, d: 0.7 }); tone(o, { f: 2640, d: 0.25, g: 0.35 }); return tone(o, { f: 4820, d: 0.08, g: 0.25 }); },   // A5
  pluck() { const o = buf(0.35); tone(o, { f: 440, d: 0.35, w: 'tri' }); tone(o, { f: 880, d: 0.16, w: 'saw', g: 0.25 }); return filt(o, 3500); },   // A4
  whistle() { return tone(buf(0.36), { f: (t) => 1760 * (1 - 0.06 * Math.exp(-t * 30)), d: 0.35, a: 0.03, curve: 'flat', vib: 0.012 }); },   // A6
  tuba() { const o = buf(0.5); tone(o, { f: 110, d: 0.45, w: 'saw', a: 0.02 }); filt(o, (t) => 220 + 500 * Math.exp(-t * 10), 1); return tone(o, { f: 110, d: 0.45, g: 0.5, a: 0.02 }); },   // A2
  choir() {  // A3, "aah"
    const o = buf(1.6), s = buf(1.6); for (const c of [0.991, 1, 1.006, 1.012]) tone(s, { f: 220 * c, d: 1.6, w: 'saw', g: 0.3, a: 0.2, curve: 'flat', vib: 0.005, vr: 5 });
    for (const [f, g] of [[700, 1], [1150, 0.6], [2700, 0.25]]) { const x = filt(s.slice(), f, 5, 'bp'); for (let i = 0; i < o.length; i++) o[i] += x[i] * g; }
    for (let i = 0; i < o.length; i++) o[i] *= arc(i / o.length); return o;
  },
  /* effects */
  coin() { const o = buf(0.9); tone(o, { f: 1976, d: 0.09, g: 0.6 }); for (const [f, g] of [[2637, 1], [5290, 0.4], [7110, 0.2]]) tone(o, { at: 0.07, f, d: 0.8, g }); return o; },
  stamp() { const o = buf(0.35); tone(o, { f: (t) => 60 + 170 * Math.exp(-t * 45), d: 0.28, g: 1.3 }); hiss(o, { d: 0.05, g: 1, cut: 900 }); hiss(o, { at: 0.13, d: 0.1, g: 0.18, cut: 2500 }); return drive(o, 1.8); },
  click() { const o = buf(0.05); tone(o, { f: 1500, d: 0.03, w: 'tri' }); return hiss(o, { d: 0.012, g: 0.6, cut: 4000 }); },
  choose() { const o = buf(0.3); tone(o, { f: 440, d: 0.1, w: 'sq', g: 0.5 }); tone(o, { at: 0.06, f: (t) => 660 + 900 * t, d: 0.22, w: 'sq', g: 0.6 }); return filt(o, (t) => 5000 * Math.exp(-t * 6) + 500, 3); },
  buy() { const o = buf(0.65); hiss(o, { d: 0.05, g: 0.8, cut: 2500 }); hiss(o, { at: 0.06, d: 0.07, g: 0.7, cut: 1400 }); for (const f of [2093, 2637, 3140, 5200]) tone(o, { at: 0.13, f, d: 0.5, g: 0.5 }); return o; },
  sell() { const o = buf(0.55); for (let i = 0; i < 9; i++) hiss(o, { at: i * 0.026, d: 0.03, g: 0.7, cut: 2600 + i * 260, q: 1.5 }); tone(o, { at: 0.25, f: 1568, d: 0.25, g: 0.6 }); return tone(o, { at: 0.31, f: 1175, d: 0.24, g: 0.7 }); },
  win() { const o = buf(1.5); [57, 61, 64, 69].forEach((n, i) => horn(o, n, i * 0.1, i === 3 ? 0.75 : 0.11, 0.35)); horn(o, 61, 0.3, 0.75, 0.25); horn(o, 64, 0.3, 0.75, 0.25); filt(o, 3800); for (let i = 0; i < 9; i++) tone(o, { at: 0.35 + i * 0.07, f: hz(81 + [0, 4, 7, 12, 16, 19, 24, 19, 28][i]), d: 0.4, g: 0.35 }); return o; },
  lose() { const o = buf(1.7); [[58, 0], [57, 0.3], [56, 0.6]].forEach(([n, at]) => horn(o, n, at, 0.26)); for (const c of [0.99, 1.01]) tone(o, { at: 0.9, f: (t) => hz(55) * c * (1 - 0.13 * t), d: 0.75, w: 'saw', g: 0.5, a: 0.03, curve: 'flat', vib: 0.03, vr: 6 }); return filt(o, (t) => 900 + 700 * Math.sin(TAU * 3.3 * t), 1.6); },
  news() { const o = buf(0.95); for (let i = 0; i < 8; i++) hiss(o, { at: i * 0.045, d: 0.025, g: i % 3 ? 0.5 : 0.9, cut: 3200, q: 2 }); for (const [n, at] of [[74, 0.38], [74, 0.5], [81, 0.62]]) { tone(o, { at, f: hz(n), d: 0.3, w: 'sq', g: 0.4 }); tone(o, { at, f: hz(n - 12), d: 0.3, w: 'saw', g: 0.3 }); } return filt(o, 5200); },
  ding() { const o = buf(1.6); for (const [m, g] of [[1, 1], [2.76, 0.4], [5.4, 0.18]]) { tone(o, { f: 1047 * m, d: 1.2 / m ** 0.4, g }); tone(o, { at: 0.32, f: 831 * m, d: 1.25 / m ** 0.4, g }); } return o; },
  bite() { const o = buf(0.6); for (const [at, g] of [[0, 1], [0.03, 0.8], [0.055, 0.9], [0.1, 0.6], [0.29, 0.7], [0.33, 0.5], [0.45, 0.35]]) hiss(o, { at, d: 0.07, g, cut: 900 + 900 * (rnd() + 1), q: 1.3 }); tone(o, { f: (t) => 70 + 200 * Math.exp(-t * 40), d: 0.15 }); return drive(o, 2); },
  scream() {
    const s = buf(1.7), o = buf(1.7); for (const [b, k] of [[620, 0.42], [790, 0.36], [930, 0.5], [540, 0.3]]) tone(s, { f: (t) => b * (1 + 0.35 * Math.min(1, t * 6)) * (1 - k * t * 0.7), d: 1.65, w: 'saw', g: 0.35, a: 0.05, curve: 'flat', vib: 0.035, vr: 6 + b / 200 });
    hiss(s, { d: 1.6, g: 0.25, cut: 2500, shape: arc });
    for (const [f, g] of [[950, 1], [1500, 0.8], [2900, 0.5]]) { const x = filt(s.slice(), f, 3, 'bp'); for (let i = 0; i < o.length; i++) o[i] += x[i] * g; }
    for (let i = 0; i < o.length; i++) o[i] *= (1 - i / o.length) ** 0.8; return drive(o, 1.5);
  },
  slam() { const o = buf(1.5); tone(o, { f: (t) => 36 + 150 * Math.exp(-t * 18), d: 1.3, g: 1.4 }); hiss(o, { d: 0.35, g: 1, cut: 500 }); hiss(o, { d: 1.4, g: 0.25, cut: 5000, mode: 'hp' }); return drive(o, 1.9); },
  whoosh() { return hiss(buf(0.7), { d: 0.7, cut: (t) => 300 + 4200 * Math.sin(Math.PI * Math.min(1, t / 0.7)) ** 2, q: 1.4, shape: arc }); },
  tick() { const o = buf(0.05); tone(o, { f: 2300, d: 0.03, w: 'sq', g: 0.5 }); return tone(o, { f: 900, d: 0.045 }); },
  melt() { const o = buf(1.8); for (const c of [1, 1.26, 1.51]) tone(o, { f: (t) => 420 * c * Math.exp(-t * 1.5) * (1 + 0.09 * Math.sin(TAU * 4 * t * (1 - t * 0.2))), d: 1.75, w: 'saw', g: 0.35, a: 0.03, curve: 'flat' }); for (let i = 0; i < o.length; i++) o[i] *= Math.min(1, (o.length - i) / RATE * 2.5); filt(o, (t) => 2600 * Math.exp(-t * 1.6) + 180, 4); for (let i = 0; i < 6; i++) tone(o, { at: 0.5 + i * 0.19, f: (t) => 240 + 2600 * t, d: 0.09, g: 0.35 }); return o; },
  applause() { const o = buf(2.6); for (let i = 0; i < 230; i++) { const at = (rnd() + 1) * 1.22; hiss(o, { at, d: 0.03, g: 0.5 * Math.min(1, at * 4 + 0.2, (2.55 - at) * 1.2), cut: 1000 + 900 * (rnd() + 1), q: 1.4 }); } for (const at of [0.4, 1.1]) tone(o, { at, f: (t) => 1300 + 1500 * arc(Math.min(1, t / 0.5)), d: 0.5, g: 0.18, curve: 'flat', a: 0.04 }); return o; },
};
// Gameplay only: the bad trip. Dark, long, and mostly under or over the speech band.
const TRIP = {
  pipe() { const o = buf(0.7); for (const [f, g, d] of [[196, 0.7, 0.2], [437, 1, 0.5], [1013, 0.55, 0.34], [1787, 0.3, 0.2], [3120, 0.16, 0.1]]) tone(o, { f, d, g, vib: 0.002, vr: 13 }); hiss(o, { d: 0.015, g: 0.6, cut: 1800 }); return o; },
  heart() { const o = buf(0.36); tone(o, { f: (t) => 52 + 60 * Math.exp(-t * 26), d: 0.34, g: 1.3, a: 0.006 }); return filt(drive(o, 2.6), 260); },
  pound() { const o = buf(0.6); tone(o, { f: (t) => 62 + 90 * Math.exp(-t * 34), d: 0.4, g: 1.2 }); hiss(o, { d: 0.12, g: 0.7, cut: 380, q: 0.8 }); for (const at of [0.05, 0.085, 0.13]) hiss(o, { at, d: 0.04, g: 0.22, cut: 2900, q: 3 }); return drive(o, 1.6); },
  breath() {   // in through the teeth, a catch, then out
    const o = buf(2.5); hiss(o, { d: 1.0, cut: (t) => 1500 + 1900 * t, q: 1.6, g: 0.55, shape: (u) => u ** 1.4 * Math.min(1, (1 - u) * 9) * (1 + 0.4 * Math.sin(u * 95)) });
    return hiss(o, { at: 1.15, d: 1.3, cut: (t) => 950 - 480 * t, q: 1.8, g: 1, shape: (u) => Math.min(1, u * 7) * (1 - u) ** 1.6 * (1 + 0.25 * Math.sin(u * 140)) });
  },
  suck() {     // A3: a struck cluster, backwards
    const o = buf(2.6), up = (t) => (t / 2.6) ** 3; for (const [m, g] of [[0.5, 1], [1, 0.7], [1.0595, 0.7], [1.414, 0.5], [2.83, 0.12]]) tone(o, { f: (t) => 220 * m * (1 + 0.025 * Math.sin(3.1 * t * m)), d: 2.6, g, w: m < 2 ? 'tri' : 'sin', curve: 'flat' });
    hiss(o, { d: 2.6, g: 0.6, cut: (t) => 200 + 900 * t, shape: () => 1 }); for (let i = 0; i < o.length; i++) o[i] *= up(i / RATE); return o;
  },
  monks() {    // A2, mouths shut
    const o = buf(4.4), x = buf(4.4); for (const [c, vr] of [[0.988, 3.1], [1, 4.3], [1.009, 3.7], [0.5, 2.3]]) tone(x, { f: 110 * c, d: 4.4, w: 'saw', g: 0.3, a: 0.3, curve: 'flat', vib: 0.007, vr });
    for (const [f, g] of [[290, 1], [560, 0.45]]) { const y = filt(x.slice(), f, 3.5, 'bp'); for (let i = 0; i < o.length; i++) o[i] += y[i] * g; }
    for (let i = 0; i < o.length; i++) o[i] *= arc(i / o.length); return o;
  },
  toll() { const o = buf(4.5); for (const [m, g, d] of [[0.5, 0.8, 4.4], [1, 1, 3.6], [1.19, 0.6, 2.8], [1.51, 0.3, 2], [2.03, 0.35, 1.6], [2.74, 0.2, 0.9]]) tone(o, { f: 110 * m, d, g, vib: 0.0015, vr: 1.3 }); return o; },   // A2
  keys() {     // A3: a piano on a dying tape machine
    const o = buf(2.8); for (const [m, g, d] of [[1, 1, 2.7], [1.004, 0.6, 2.4], [2.01, 0.3, 1.3], [3.03, 0.1, 0.6]]) tone(o, { f: (t) => 220 * m * (1 + 0.007 * Math.sin(TAU * 0.9 * t) - 0.012 * t * t / 3), d, g, a: 0.012, w: m < 2 ? 'tri' : 'sin' });
    hiss(o, { d: 2.7, g: 0.02, cut: 3500, shape: arc }); return filt(o, 1500);
  },
  wail() {     // somebody, two doors away
    const x = buf(2.2), o = buf(2.2); for (const c of [0.985, 1, 1.02]) tone(x, { f: (t) => 410 * c * (1 + 0.22 * Math.sin(Math.min(1, t / 0.7) * 1.6) - 0.24 * Math.max(0, t - 0.6)), d: 2.2, w: 'saw', g: 0.3, a: 0.2, curve: 'flat', vib: 0.022, vr: 5.3 });
    for (const [f, g] of [[620, 1], [1050, 0.4]]) { const y = filt(x.slice(), f, 4, 'bp'); for (let i = 0; i < o.length; i++) o[i] += y[i] * g; }
    for (let i = 0; i < o.length; i++) o[i] *= arc(i / o.length); return filt(o, 1100);
  },
  groan() {    // the building
    const o = buf(3.2); for (const c of [1, 1.06, 1.43]) tone(o, { f: (t) => c * (88 - 11 * t + 7 * Math.sin(5 * t + 3 * Math.sin(2.3 * t))), d: 3.2, w: 'saw', g: 0.4, curve: 'flat' });
    filt(o, (t) => 260 + 210 * Math.sin(2.1 * t + 1.5 * Math.sin(3.7 * t)), 7); for (let i = 0; i < o.length; i++) o[i] *= arc(i / o.length); return o;
  },
};
// Somebody on the other end of the pipe, with a spoon. Unhurried.
const taps = (n) => () => { const o = buf(n * 0.62 + 0.6); for (let i = 0; i < n; i++) { const at = i * 0.62; for (const [f, g, d] of [[196, 0.8, 0.2], [437, 1, 0.5], [1013, 0.5, 0.34], [1787, 0.25, 0.2]]) tone(o, { at, f, d, g, vib: 0.002, vr: 13 }); hiss(o, { at, d: 0.015, g: 0.6, cut: 1800 }); } return o; };
Object.assign(DRAW, { knock2: taps(2), knock3: taps(3), knockfar: taps(3), knockfar2: taps(2),
  drag() { const o = buf(2.2); hiss(o, { d: 2.1, g: 1, cut: (t) => 240 + 120 * Math.sin(t * 9) + 60 * Math.sin(t * 31), q: 2.5, shape: (u) => Math.min(1, u * 8) * (1 - u) ** 0.5 * (0.6 + 0.4 * Math.sin(u * 60)) }); tone(o, { f: (t) => 48 + 9 * Math.sin(t * 7), d: 2, w: 'saw', g: 0.3, a: 0.1, curve: 'flat' }); return filt(drive(o, 1.6), 700); } });
// The post, the bag and the watch.
Object.assign(TRIP, {
  tube() {     // A4: a letter hits the back of a brass pipe. Re-pitched, so a good run is a tune
    const o = buf(0.55); hiss(o, { d: 0.06, g: 0.9, cut: (t) => 2600 - 22000 * t, q: 1.1 }); tone(o, { at: 0.018, f: (t) => 70 + 150 * Math.exp(-t * 60), d: 0.16, g: 1.1 });
    for (const [m, g, d] of [[1, 0.75, 0.5], [2.01, 0.3, 0.26], [3.9, 0.16, 0.1]]) tone(o, { at: 0.018, f: 440 * m, d, g, w: m < 2 ? 'tri' : 'sin' }); return drive(o, 1.3);
  },
  pick() { const o = buf(0.07); hiss(o, { d: 0.05, g: 0.8, cut: 3400, q: 0.8, shape: arc }); return tone(o, { f: (t) => 320 + 1800 * t, d: 0.05, g: 0.35 }); },
  land() { const o = buf(0.12); hiss(o, { d: 0.07, g: 0.7, cut: 1100 }); return tone(o, { f: 130, d: 0.08, g: 0.5 }); },
  glass() { const o = buf(0.7); hiss(o, { d: 0.05, g: 1, cut: 1500 }); tone(o, { f: (t) => 95 + 90 * Math.exp(-t * 40), d: 0.25, g: 1 }); for (const [f, g] of [[1860, 0.25], [2790, 0.16], [4120, 0.1]]) tone(o, { at: 0.01, f, d: 0.5, g, vib: 0.004, vr: 17 }); return drive(o, 1.6); },
  bell() { const o = buf(1.3); for (const at of [0, 0.11]) for (const [m, g, d] of [[1, 0.8, 1.1], [2.7, 0.35, 0.5], [5.3, 0.15, 0.2]]) tone(o, { at, f: 1568 * m, d, g }); return o; },
  zip() { const o = buf(0.3); for (let i = 0; i < 14; i++) hiss(o, { at: i * 0.016, d: 0.02, g: 0.35 + i * 0.03, cut: 1800 + i * 190, q: 2 }); return o; },
  beep() { const o = buf(1.5); for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) tone(o, { at: k * 0.7 + i * 0.11, f: 2093, d: 0.07, w: 'sq', g: 0.4, curve: 'flat' }); return o; },
  buzz() { const o = buf(1.2); for (const at of [0, 0.42]) tone(o, { at, f: 118, d: 0.3, w: 'saw', g: 0.6, a: 0.02, curve: 'flat' }); return filt(o, 420); },
  hiss() { return hiss(buf(1.1), { d: 1.1, g: 1, cut: (t) => 6200 - 3000 * t, q: 0.6, shape: (u) => Math.min(1, u * 30) * (1 - u) ** 2 }); },
  inout() {    // a great many people: in, in, out. 5.2 seconds, and it loops
    const o = buf(5.2), many = (at, d, c0, c1, g, sh) => { for (let v = 0; v < 5; v++) hiss(o, { at: at + 0.07 * v * gr(), d, g: g * (0.7 + 0.5 * gr()), cut: (t) => (c0 + (c1 - c0) * t / d) * (0.85 + 0.09 * v), q: 1.7, shape: sh }); };
    const inn = (u) => u ** 1.3 * Math.min(1, (1 - u) * 8); many(0.05, 0.95, 900, 1900, 0.35, inn); many(1.2, 0.85, 1100, 2300, 0.4, inn);
    many(2.35, 2.4, 760, 330, 0.75, (u) => Math.min(1, u * 6) * (1 - u) ** 1.5); return o;
  },
});
for (const [n, draw] of Object.entries(TRIP)) DRAW[n] = () => apart(draw);
const A_NOTE = { suck: 57, monks: 45, toll: 45, keys: 57, slap: 33, brass: 57, organ: 57, clav: 57, glock: 81, pluck: 69, whistle: 93, tuba: 45, choir: 57 };
const SFX = { coin: 0.4, stamp: 0.75, click: 0.6, choose: 0.4, buy: 0.45, sell: 0.45, win: 0.55, lose: 0.55, news: 0.4, ding: 0.4, bite: 0.65, scream: 0.5, slam: 0.85, whoosh: 0.5, tick: 0.6, melt: 0.55, applause: 0.5, knock2: 0.5, knock3: 0.5, knockfar: 0.16, knockfar2: 0.16, drag: 0.5, tube: 0.55, pick: 0.35, land: 0.3, glass: 0.6, bell: 0.4, zip: 0.5, beep: 0.35, buzz: 0.6, hiss: 0.5, inout: 0.7 };

/* ------------------------------------------------------------------ notes */

const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const note = (s) => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return 12 * (+m[3] + 1) + NAMES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
// Pattern: 'A1 . A2* C2~' -> rest '.', accent '*', slide into the next note '~'
const pat = (s) => s.trim().split(/\s+/).map((x) => (x === '.' ? null : { n: note(x.replace(/[*~]/g, '')), acc: x.includes('*'), slide: x.includes('~') }));
const chord = (s) => s.split(' ').map(note);
const hit = (s, i) => { const c = s[i % s.length]; return c === 'X' ? 1 : c === 'x' ? 0.6 : c === 'o' ? 0.3 : 0; };

/* ------------------------------------------------------------------ the engine */

export function createEngine(ctx) {
  const now = () => ctx.currentTime;
  const gain = (g, to) => { const n = ctx.createGain(); n.gain.value = g; if (to) n.connect(to); return n; };
  const curve = (f) => { const c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = f(i / 512 - 1); return c; };
  const shaper = (f, to) => { const n = ctx.createWaveShaper(); n.curve = curve(f); n.connect(to); return n; };
  const filter = (type, f, q, to) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };

  // voices, music, effects -> glue compressor -> soft ceiling (can never pass 0.95) -> mute -> out
  const out = gain(1, ctx.destination);
  const ceiling = shaper((x) => 0.95 * Math.tanh(1.12 * x), out);
  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -12; glue.ratio.value = 5; glue.attack.value = 0.004; glue.release.value = 0.16; glue.knee.value = 8; glue.connect(ceiling);
  // phone speakers have no bass and the kick would eat the compressor, so tilt the band towards the acid
  const music = gain(0.78, glue), bite = filter('peaking', 1700, 0.6, music), low = filter('lowshelf', 170, 0, bite), duck = gain(1, low), sfxBus = gain(0.9, glue), voiceBus = gain(1, glue);
  bite.gain.value = 5; low.gain.value = -7;
  const tap = ctx.createAnalyser(); tap.fftSize = 512; tap.connect(voiceBus);
  const verb = ctx.createConvolver();
  { const n = Math.floor(1.3 * ctx.sampleRate), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let lp = 0; for (let i = 0; i < n; i++) { lp += (rnd() - lp) * 0.45; d[i] = lp * (1 - i / n) ** 3; } verb.buffer = b; }
  verb.connect(gain(0.5, duck));
  const sfxWet = gain(0.12, verb); sfxBus.connect(sfxWet);

  const made = new Map();
  function sound(name) {
    let b = made.get(name);
    if (!b) {
      const d = DRAW[name](); let m = 1e-6; for (const x of d) m = Math.max(m, Math.abs(x));
      const f = 64; for (let i = 0; i < d.length; i++) d[i] *= 0.95 / m * Math.min(1, (d.length - 1 - i) / f);
      b = ctx.createBuffer(1, d.length, RATE); b.getChannelData(0).set(d); made.set(name, b);
    }
    return b;
  }
  let ends = [];                       // when each running buffer voice stops
  function play(name, t, { g = 1, rate = 1, to, cap = 26 }) {
    ends = ends.filter((e) => e > t); if (ends.length >= cap) return null;
    const b = sound(name), s = ctx.createBufferSource(), v = gain(g, to);
    s.buffer = b; s.playbackRate.value = rate; s.connect(v); s.start(t); ends.push(t + b.duration / rate);
    s.onended = () => v.disconnect();
    return s;
  }

  // One 303: oscillator -> two lowpasses (24 dB) -> amp -> drive. Mono, lives as long as its cue.
  function acid(cue, { wave = 'sawtooth', level = 0.3, dirt = 2.6, send = 0.25, wet = 0, glide = 0.022 }) {
    const post = gain(level, cue.mid), toDelay = gain(send, cue.delay); post.connect(toDelay); if (wet) post.connect(gain(wet, cue.wet));
    const sh = shaper((x) => Math.tanh(dirt * x) / Math.tanh(dirt), post);
    const amp = gain(0, sh), f2 = filter('lowpass', 300, 8, amp), f1 = filter('lowpass', 300, 2, f2);
    const o = ctx.createOscillator(); o.type = wave; o.connect(f1); o.start(); cue.live.push(o);
    let tied = false;
    return (t, step, { n, acc, slide }, { cut = 320, open = 0.5, res = 0.7, decay = 0.18, g = 0.5 } = {}) => {
      const f = Math.min(5000, hz(n + cue.bend)), len = slide ? step * 1.02 : step * 0.62;
      if (tied) o.frequency.setTargetAtTime(f, t, glide); else o.frequency.setValueAtTime(f, t);
      const base = clamp(cut * 2 ** (open * 1.6), 60, 5000), peak = clamp(base * 2 ** (0.8 + open * 2.2 + (acc ? 1 : 0)), 100, 9000);
      if (!tied || acc) {
        const tc = decay * (acc ? 0.55 : 1);
        for (const x of [f1, f2]) { x.frequency.setTargetAtTime(peak, t, 0.002); x.frequency.setTargetAtTime(base, t + 0.012, tc); }
        f2.Q.setTargetAtTime(6 + 11 * res + (acc ? 2.5 : 0), t, 0.004); f1.Q.setTargetAtTime(1 + 3 * res, t, 0.004);
        amp.gain.setTargetAtTime(g * (acc ? 1.45 : 1), t, 0.002);
      }
      if (!slide) amp.gain.setTargetAtTime(0, t + len, 0.01);
      tied = slide;
    };
  }

  // Gameplay goes through its own long dark room, with a dip where people speak. Built the first time it is needed.
  let hall = null;
  function room() {
    if (hall) return hall;
    const dip = filter('peaking', 1300, 0.5, duck); dip.gain.value = -7;
    const verb2 = ctx.createConvolver(), n = Math.floor(3.8 * ctx.sampleRate), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), pre = 0.035 * ctx.sampleRate; let lp = 0;
    apart(() => { for (let i = 0; i < n; i++) { const u = i / n; lp += (rnd() - lp) * (0.3 * (1 - u) ** 2 + 0.03); d[i] = i < pre ? 0 : lp * Math.exp(-5 * u) * (1 - u); } });
    verb2.buffer = b; verb2.connect(gain(1.1, dip)); return (hall = { dip, verb: verb2 });
  }

  let cue = null, amount = 0.4;

  function start(name, t) {
    const def = CUES[name], trip = def.trip ? room() : null, c = { name, t0: t, next: t, i: 0, bend: 0, live: [], S: {} };
    c.bus = gain(0.0001, trip ? trip.dip : duck); c.bus.gain.setValueAtTime(0.0001, t);
    if (trip) c.bus.gain.setTargetAtTime(def.vol, t, (def.fade ?? 0.6) / 3); else c.bus.gain.linearRampToValueAtTime(def.vol, t + (def.fade ?? 0.05));
    c.mid = gain(1, c.bus);
    const pan = (p) => { if (!ctx.createStereoPanner) return c.bus; const n = ctx.createStereoPanner(); n.pan.value = p; n.connect(c.bus); return n; };
    c.left = pan(-0.45); c.right = pan(0.45);
    c.wet = gain(1, trip ? trip.verb : verb);
    c.delay = ctx.createDelay(1.5); c.delay.delayTime.value = 45 / def.bpm;      // dotted eighth
    { const back = gain(0.42, null), hp = filter('bandpass', 1500, 0.3, back); c.delay.connect(hp); back.connect(c.delay); hp.connect(gain(0.5, c.right)); }
    // handles the cues use
    c.hit = (nm, at, g = 1, o = {}) => {
      if (g <= 0) return; const n = A_NOTE[nm], rate = (o.n != null ? 2 ** ((o.n + c.bend - n) / 12) : 1) * (o.rate || 1);
      const s = play(nm, at, { g, rate, to: o.to || c.mid }); if (s && o.wet) { const w = gain(g * o.wet, c.wet); s.connect(w); s.addEventListener('ended', () => w.disconnect()); }
    };
    c.chord = (nm, at, ns, g, o = {}) => ns.forEach((n) => c.hit(nm, at, g / Math.sqrt(ns.length), { ...o, n }));
    c.acid = (o) => acid(c, o);
    c.drone = (type, f, g, cut, to = c.mid) => { const lp = filter('lowpass', cut, 1, to), a = gain(g, lp), o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(a); o.start(t); c.live.push(o); return { o, a, lp }; };
    c.wind = (g, cut, q) => { const f = filter('bandpass', cut, q, c.mid), a = gain(g, f), s = ctx.createBufferSource(), b = ctx.createBuffer(1, RATE * 2, RATE), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 0.6; s.buffer = b; s.loop = true; s.connect(a); s.start(t); c.live.push(s); return { a, f }; };
    if (trip) {
      // c.mid is the bed (drones, 303s) and can be dimmed to almost nothing; c.far stays up so the pipes carry on alone
      c.far = gain(1, c.bus); c.warp = gain(def.warp ?? 30);           // cents of tape wow on everything live
      for (const [f, g] of [[0.13, 1], [0.41, 0.35]]) { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(gain(g, c.warp)); o.start(t); c.live.push(o); }
      const plain = { acid: c.acid, drone: c.drone };
      c.acid = (o) => { const a = plain.acid(o); c.warp.connect(c.live[c.live.length - 1].detune); return a; };
      c.drone = (...a) => { const d = plain.drone(...a); c.warp.connect(d.o.detune); return d; };
      c.dim = (at, g, tc) => c.mid.gain.setTargetAtTime(g, at, tc);
      c.beat = (at, g, gap = 0.2) => { c.hit('heart', at, g, { to: c.far }); c.hit('heart', at + gap, g * 0.62, { to: c.far, rate: 0.88 }); };
      c.knock = (at, k, g) => { const rate = 0.8 + 0.3 * gr(), to = gr() < 0.5 ? c.left : c.right; for (let j = 0; j < k; j++) { c.hit('pipe', at, g * (0.7 + 0.3 * gr()), { rate: rate * (0.985 + 0.03 * gr()), to, wet: 2.2 }); at += 0.3 + 0.22 * gr() + (j === k - 2 ? 0.28 : 0); } };
      apart(() => def.start?.(c, t));
    } else def.start?.(c, t);
    c.def = def; return c;
  }
  function stop(c, t, fade = 0.3) {
    c.bus.gain.cancelScheduledValues(t); c.bus.gain.setTargetAtTime(0, t, fade / 4);
    c.wet.gain.setTargetAtTime(0, t, fade / 4);
    for (const o of c.live) { try { o.stop(t + fade * 2); } catch { /* already stopped */ } }
    if (c.live[0]) c.live[0].onended = () => { c.bus.disconnect(); c.wet.disconnect(); c.delay.disconnect(); };
    else setTimeout(() => { c.bus.disconnect(); c.wet.disconnect(); c.delay.disconnect(); }, fade * 2000 + 200);
  }

  return {
    ctx, out, tap, duck, sound,
    get cue() { return cue?.name ?? null; },
    music(name, t = now() + 0.03) { if ((cue?.name ?? null) === name) return; if (cue) stop(cue, t, cue.def.trip ? 0.9 : 0.3); cue = name ? start(name, t) : null; },
    intensity(x) { amount = clamp(+x || 0); },
    // Schedule every step that falls before `until`. A late timer drops steps instead of piling them up.
    pump(until) {
      if (!cue) return;
      const { def } = cue;
      if (cue.next < now() - 0.08) { const s = 15 / def.bpm, k = Math.ceil((now() - cue.next) / s); cue.next += k * s; cue.i += k; }
      while (cue.next < until) {
        const el = cue.next - cue.t0, s = 15 / (typeof def.tempo === 'function' ? def.tempo(el) : def.bpm);
        const t = Math.max(now(), cue.next + (cue.i % 2 ? s * (def.swing || 0) : 0));
        def.step(cue, cue.i, t, s, amount, el); cue.next += s; cue.i++;
      }
    },
    // The breath under everything: 0 = off. Starts itself the first time it's wanted.
    breath(v) {
      if (!this.air) { if (!v) return; const s = ctx.createBufferSource(), g = gain(0, glue); s.buffer = sound('inout'); s.loop = true; s.connect(g); s.start(); this.air = g; }
      this.air.gain.setTargetAtTime(v, now(), 0.6);
    },
    sfx(name, semi = 0) { if (SFX[name]) play(name, now(), { g: SFX[name], to: sfxBus, cap: 34, rate: semi ? 2 ** (semi / 12) : ['tick', 'click', 'coin', 'stamp'].includes(name) ? 1 + Math.random() * 0.06 : 1 }); },
    voice(buffer) { const s = ctx.createBufferSource(); s.buffer = buffer; s.connect(tap); s.start(); return s; },
    ducking(on) { const t = now(), k = on ? 0.05 : 0.28; duck.gain.cancelScheduledValues(t); duck.gain.setTargetAtTime(on ? 0.24 : 1, t, k); bite.gain.cancelScheduledValues(t); bite.gain.setTargetAtTime(on ? -5 : 5, t, k); }   // and hollow out the speech band,
  };
}

/* ------------------------------------------------------------------ the tunes
   step(c, i, t, s, x, el): c = cue handles, i = step number, t = when, s = step length, x = intensity, el = seconds in */

const AM7 = chord('G3 C4 E4 A4'), D9 = chord('F#3 C4 E4 A4'), F7 = chord('F3 A3 Eb4 A4'), E7 = chord('E3 G#3 D4 G4');

const CUES = {
  title: {   // strutting in with a gold cane
    bpm: 112, vol: 0.62, swing: 0.14,
    start(c) { c.a = c.acid({ level: 0.26 }); },
    A: pat('A1 . A2* . . G1~ A1 . C2 . A1* . E2~ G2 . A2'), B: pat('D2 . D3* . . C2~ D2 . F2 . D2* . E2~ E1 . G#1'),
    S: pat('A1 . . A2 . . G1 . A1 . . C2 . D2 Eb2 E2'), SB: pat('D2 . . D3 . . C2 . D2 . . D3 . B1 E2 G#1'),
    step(c, i, t, s, x) {
      const k = i % 16, bar = (i >> 4) % 4, two = bar === 3, sl = (two ? this.SB : this.S)[k], ac = (two ? this.B : this.A)[k];
      c.hit('kick', t, 0.8 * hit('X...X...X...X..o', k)); c.hit('clap', t, 0.5 * hit('....X.......X...', k), { wet: 0.3 });
      c.hit('hat', t, 0.22 * hit('x.X.x.Xox.X.x.X.', k), { to: c.right }); c.hit('open', t, 0.16 * hit('..X...X...X...X.', k), { to: c.left });
      if (sl) c.hit('slap', t, 0.62, { n: sl.n });
      if (ac && i >= 16) c.a(t, s, ac, { cut: 300, open: 0.3 + x * 0.5 + 0.2 * Math.sin(i / 40), res: 0.8 });
      const h = [[0, 'A4'], [3, 'C5'], [6, 'A4'], [8, 'G4'], [11, 'E4']], g = [[0, 'A4'], [3, 'C5'], [6, 'D5'], [10, 'Eb5'], [11, 'D5'], [14, 'C5']];
      if (i >= 32) for (const [q, n] of bar % 2 ? g : h) if (q === k) { c.hit('brass', t, 0.34, { n: note(n), wet: 0.3 }); c.hit('brass', t, 0.26, { n: note(n) - 12 }); }
      if (hit('...X......X.....', k)) c.chord('organ', t, two ? D9 : AM7, 0.3, { to: c.left });
      if (i % 64 === 32) c.hit('crash', t, 0.2);
    },
  },
  void: {    // nothing, and one coin
    bpm: 60, vol: 0.8, fade: 2.5,
    start(c, t) {
      for (const [f, g] of [[55, 0.3], [55.35, 0.3], [82.6, 0.13], [110.4, 0.09]]) { const d = c.drone('sawtooth', f, g, 130); d.lp.frequency.setTargetAtTime(420, t + 3, 9); }
      c.w = c.wind(0.16, 420, 3); c.w.f.frequency.setTargetAtTime(900, t + 6, 6);
    },
    step(c, i, t) {
      if (i === 8 || (i > 8 && (i - 8) % 26 === 0)) { c.hit('coin', t, 0.34, { wet: 1.4 }); c.hit('coin', t + 0.55, 0.1, { wet: 1, to: c.right }); c.hit('coin', t + 0.95, 0.04, { wet: 1, to: c.left }); }
      if (i % 32 === 20) c.chord('choir', t, chord('A2 E3 B3'), 0.3, { wet: 1 }); if (i % 32 === 4) c.hit('boom', t, 0.4, { wet: 0.8, rate: 0.8 });
    },
  },
  ad: {      // the happiest product on Earth
    bpm: 138, vol: 0.6, swing: 0.1,
    M: pat('E5 . G5 . C6 . G5 . A5 . G5 E5 G5 . . . E5 . A5 . C6 . A5 . B5 . A5 G5 D6 . B5 .'),
    step(c, i, t, s, x) {
      const k = i % 16, bar = (i >> 3) % 4, ch = [chord('C4 E4 G4'), chord('A3 C4 E4'), chord('F3 A3 C4'), chord('G3 B3 D4')][bar], m = this.M[i % 32];
      if (i % 4 === 2) c.chord('pluck', t, ch, 0.5, { to: c.left }); if (i % 4 === 0) c.hit('tuba', t, 0.45, { n: ch[0] - 12 - (i % 8 ? 5 : 0) });
      if (m) { c.hit('glock', t, 0.36, { n: m.n, wet: 0.2 }); if (i >= 64) c.hit('whistle', t, 0.13, { n: m.n, to: c.right, wet: 0.4 }); }
      c.hit('clap', t, 0.4 * hit('....X.......X.X.', k)); c.hit('shake', t, 0.25 * hit('XoxoXoxoXoxoXoxo', k), { to: c.right }); c.hit('kick', t, 0.5 * hit('X.......X.X.....', k));
      if (i % 64 === 63) c.hit('coin', t, 0.3, { wet: 0.5 }); if (i % 128 === 127) c.hit('glock', t, 0.3, { n: note('C#6') });   // the smile slips
    },
  },
  factory: { // people go in, paperwork comes out
    bpm: 98, vol: 0.68,
    start(c) { c.a = c.acid({ wave: 'square', level: 0.3, dirt: 5, send: 0.12 }); const d = c.drone('sawtooth', 41.2, 0.16, 160); d.lp.Q.value = 6; },
    A: pat('E1 . E1 E1* . E1 . F1~ E1 . E1 Bb1* . A1~ G1 F1'),
    step(c, i, t, s, x) {
      const k = i % 16, n = this.A[k];
      c.hit('stomp', t, 0.95 * hit('X.......X..x....', k), { wet: 0.25 }); c.hit('clang', t, 0.32 * hit('....X.......X..o', k), { wet: 0.5, rate: k === 12 ? 0.84 : 1 });
      c.hit('kick', t, 0.6 * hit('X.x.....X.x..x..', k)); c.hit('rim', t, 0.25 * hit('X.xxX.xxX.xxXxxx', k), { to: c.right }); c.hit('steam', t, 0.28 * hit('......X.........', k) * (i & 16 ? 1 : 0), { to: c.left, wet: 0.3 });
      c.a(t, s, n || { n: 28 }, n ? { cut: 190, open: 0.35 + 0.4 * x + 0.2 * Math.sin(i / 21), res: 0.75, decay: 0.12 } : { g: 0 });
      if (i >= 32 && hit('X.....X.........', k)) c.chord('brass', t, chord('E3 Bb3 E4'), 0.42, { wet: 0.4 }); if (i % 64 === 60) c.hit('tom', t, 0.6);
    },
  },
  boardroom: { // a waltz that has gone off
    bpm: 132, vol: 0.62,       // 12 steps to the bar, 4 to the beat
    start(c) { c.sour = 0; },
    M: ['E5:0 D#5:4 E5:8', 'C5:0 A4:6 B4:8', 'D5:0 C#5:4 D5:8', 'B4:0 G#4:6 A4:8', 'C5:0 E5:4 A5:8', 'G#5:0 F5:6 D5:8', 'E5:0 C5:4 G#4:8', 'A4:0 Bb4:8'],
    H: [chord('A3 C4 E4'), chord('A3 C4 E4'), chord('B3 D4 F4'), chord('G#3 B3 E4'), chord('A3 C4 F4'), chord('B3 D4 F4'), chord('G#3 B3 E4'), chord('A3 C4 E4')], R: [33, 28, 38, 28, 29, 38, 28, 33],
    step(c, i, t, s, x) {
      const k = i % 12, bar = Math.floor(i / 12), b = bar % 8, wob = 0.35 * Math.sin(i / 17) + Math.min(0.5, bar * 0.035);   // drifts further out of tune
      if (k === 0) c.hit('tuba', t, 0.75, { n: this.R[b] + 12 }); if (k === 4 || k === 8) c.chord('organ', t, this.H[b].map((n, j) => n + (j === 1 ? -wob : 0)), 0.42, { to: c.left, wet: 0.3 });
      if (bar >= 2) for (const m of this.M[b].split(' ')) { const [n, q] = m.split(':'); if (+q === k) { c.hit('choir', t, 0.34, { n: note(n) - 12 + wob, wet: 0.5 }); c.hit('glock', t, 0.2, { n: note(n) - wob, to: c.right, wet: 0.6 }); } }
      c.hit('kick', t, 0.35 * (k === 0)); c.hit('shake', t, 0.2 * (k === 4 || k === 8), { to: c.right }); if (bar % 8 === 7 && k === 8) c.hit('brass', t, 0.4, { n: 46, wet: 0.4 });
      if (bar % 4 === 3 && k === 10) c.hit('coin', t, 0.1, { to: c.right, wet: 0.6 });
    },
  },
  coaster: { // up for 8.5 s, over the top, down for good
    bpm: 120, vol: 0.62, tempo: (el) => (el < 8.5 ? 112 + el * 9 : 74),
    start(c, t) {
      c.a = c.acid({ level: 0.3, dirt: 4 }); const r = c.drone('sawtooth', 110, 0.1, 500); c.w = c.wind(0.0, 700, 1.5);
      r.o.frequency.exponentialRampToValueAtTime(880, t + 8.5); r.o.frequency.exponentialRampToValueAtTime(36, t + 11.8); r.lp.frequency.exponentialRampToValueAtTime(5000, t + 8.5); r.lp.frequency.exponentialRampToValueAtTime(150, t + 12.5);
      c.w.a.gain.setTargetAtTime(0.5, t + 8.5, 0.5); c.w.f.frequency.setTargetAtTime(250, t + 9, 1.5); c.w.a.gain.setTargetAtTime(0.12, t + 11.5, 1);
    },
    A: pat('A1 A2 A1* E2 A1 A2~ G2* A2'),
    step(c, i, t, s, x, el) {
      if (el < 8.5) {
        c.bend = Math.floor(el / 8.5 * 12); const u = el / 8.5; c.hit('kick', t, i % 4 ? 0 : 0.8); c.hit('rim', t, 0.25, { to: c.right }); c.hit('hat', t, 0.2 * (i % 2)); c.a(t, s, this.A[i % 8], { cut: 260, open: 0.2 + 0.75 * u, res: 0.85 });
        if (el > 4) c.hit('snare', t, (el > 6.4 || i % 2 === 0) ? 0.1 + 0.4 * (u - 0.45) : 0); if (i % 8 === 0) c.chord('brass', t, chord('A3 C#4 E4'), 0.4, { wet: 0.2 });
        c.S.up = true;
      } else {
        if (c.S.up) { c.S.up = false; c.i0 = i; c.a(t, s, { n: 21 }, { g: 0 }); c.hit('crash', t, 0.4, { wet: 0.5 }); c.hit('scream', t + 0.1, 0.4, { wet: 0.4 }); }
        const j = i - c.i0; c.bend = -Math.min(14, (el - 8.5) * 2.2);
        if (el > 11.4) { c.hit('boom', t, j % 16 === 0 ? 0.8 : 0, { wet: 0.4 }); if (j % 8 === 4) c.chord('organ', t, [57, 60.4, 63.8], 0.35, { wet: 0.8 }); if (j % 16 === 10) c.hit('glock', t, 0.16, { n: 88, wet: 1 }); }
        else if (j % 2 === 0) c.hit('tom', t, 0.6, { rate: 1.6 * 0.9 ** j });
      }
    },
  },
  descent: { // the whole band slides down a lift shaft for 24 s
    bpm: 108, vol: 0.66, tempo: (el) => 116 - 46 * clamp(el / 24),
    start(c, t) {
      c.a = c.acid({ level: 0.28, dirt: 3 });
      for (const [f, g] of [[440, 0.05], [221, 0.09], [111, 0.13]]) { const d = c.drone('sawtooth', f, g, 1400); d.o.frequency.exponentialRampToValueAtTime(f / 5, t + 24); d.lp.frequency.exponentialRampToValueAtTime(220, t + 24); }
    },
    A: pat('A2 . E2~ G2 A2* . C3 . B2~ A2 . G2* E2 . D2~ E2'),
    step(c, i, t, s, x, el) {
      const u = clamp(el / 24), k = i % 16, n = this.A[k]; c.bend = 5 - 27 * u;
      if (n) c.a(t, s * (1 + u * 0.3), n, { cut: 500 - 330 * u, open: 0.7 - 0.45 * u, res: 0.85 });
      c.hit('kick', t, 0.75 * hit('X...X...X...X...', k)); c.hit('hat', t, (1 - u) * 0.25 * hit('..X...X...X...X.', k), { to: c.right, rate: 1 - 0.5 * u });
      if (k === 4 || k === 12) c.hit('clap', t, 0.4, { rate: 1 - 0.55 * u, wet: 0.3 + u }); if (k === 0 || k === 6) c.chord('organ', t, AM7, 0.32, { to: c.left, wet: 0.2 + u });
      if (i % 24 === 23) c.hit('ding', t, 0.22, { rate: 1 - 0.5 * u, wet: 0.8 });          // another floor gone
    },
  },
  /* ---- gameplay only, none of these are in the film: a bad trip on a floor with no air ---- */
  office: {  // the carpet is breathing and somebody is in the pipes
    trip: true, bpm: 63, vol: 0.62, fade: 2.5, warp: 38,
    start(c, t) {
      for (const [f, g, cut] of [[55, 0.3, 260], [58.4, 0.2, 240], [155.2, 0.07, 420]]) c.drone('sawtooth', f, g, cut);
      c.w = c.wind(0.035, 260, 1.5); c.a = c.acid({ wave: 'square', level: 0.17, dirt: 3, send: 0.35, wet: 0.5, glide: 0.13 }); c.tap = 9;
    },
    A: pat('A1~ Bb1 . . . . Eb2~ D2~ A1 . . . . G#1~ A1 . . . . Bb2~ A2~ Eb2 . . . . . . .'),    // 29 steps: it never lands where you expect
    step(c, i, t, s, x) {
      const k = i % 80, n = this.A[i % 29], hush = k >= 58; c.bend = 0.45 * Math.sin(i / 13) - 0.3;
      if (k === 58) c.dim(t, 0.07, 0.8); if (k === 0 && i) c.dim(t, 1, 2.2);                       // about five seconds of nearly nothing
      if (n) c.a(t, s, n, { cut: 170, open: 0.2 + 0.55 * x + 0.22 * Math.sin(i / 23), res: 0.9, decay: 0.35, g: hush ? 0 : 0.45 }); else c.a(t, s, { n: 33 }, { g: 0 });
      if (k % 5 === 0 && !(hush && k > 65)) c.beat(t, 0.3 + 0.3 * x, 0.24);
      if (i === c.tap) { c.knock(t + 0.1 * gr(), gr() < 0.5 ? 3 : 4, 0.3); c.tap += 27 + Math.floor(30 * gr()); }
      if (k === 26 || k === 63) c.hit('breath', t, 0.16, { to: c.left, wet: 0.5, rate: 0.85 });
      if (k === 69) c.hit('suck', t, 0.3, { n: 57, wet: 0.5, to: c.far }); if (k === 40) c.hit('groan', t, 0.22, { wet: 1 });
      if (k === 14 || k === 19) c.hit('keys', t, 0.13, { n: k === 14 ? 69 : 75, wet: 1.2, to: c.right });
    },
  },
  trade: {   // too fast, and it knows your name
    trip: true, bpm: 142, vol: 0.62, fade: 0.4, warp: 26,
    start(c, t) {
      c.a = c.acid({ level: 0.32, dirt: 5, send: 0.18, wet: 0.12, glide: 0.045 }); c.b = c.acid({ wave: 'square', level: 0.13, dirt: 3, send: 0.5, wet: 0.4, glide: 0.1 });
      c.drone('sawtooth', 55, 0.16, 210); c.d = c.drone('sawtooth', 77.8, 0.09, 300);
    },
    A: pat('A1 A1 Bb1*~ A1 . A1 Eb2~ E2~ Eb2* A1 . G#1~ A1 A2*~ Bb1'),                          // 15 steps against 16
    B: pat('. . . Bb2~ A2 . . . . Eb3~ D3~ C#3 . . . . . G#2~ A2 . . .'),
    step(c, i, t, s, x) {
      const k = i % 16, q = i % 128, hush = q >= 112, n = this.A[i % 15], b = this.B[i % 22]; c.bend = 0.35 * Math.sin(i / 19) + (q >= 64 && q < 96 ? 1 : 0) + (q > 104 ? -(q - 104) * 0.35 : 0);
      if (q === 112) c.dim(t, 0.05, 0.12); if (q === 0 && i) c.dim(t, 1, 0.02);                   // the floor goes out from under you, then comes back
      if (n && !hush) c.a(t, s, n, { cut: 190, open: 0.1 + 0.75 * x + 0.2 * Math.sin(i / 31), res: 0.8 + 0.2 * x, decay: 0.08 + 0.12 * x, g: 0.5 }); else c.a(t, s, { n: 33 }, { g: 0 });
      if (b && x > 0.4 && !hush) c.b(t, s, b, { cut: 380, open: 0.7 * x, res: 0.95, g: 0.45 }); else c.b(t, s, { n: 45 }, { g: 0 });
      if (k === 0 || k === 7 || (x > 0.6 && k === 11)) c.beat(t, 0.45 + 0.35 * x, 0.15);
      c.hit('rim', t, hush ? 0 : (0.05 + 0.09 * x) * hit('x..x.x..x..x.xx.', k), { to: i & 16 ? c.left : c.right, rate: 1.5 + 0.2 * Math.sin(i / 7) });
      if (q === 40 || q === 114) c.hit('breath', t, 0.24, { to: c.far, rate: 1.5, wet: 0.4 }); if (q === 117) c.knock(t, 3, 0.26); if (q === 106) c.hit('suck', t, 0.36, { n: 58, wet: 0.4, to: c.far });
      if (x > 0.55 && q % 48 === 30) c.hit('monks', t, 0.2 * x, { n: 51, wet: 0.8 }); if (x > 0.8 && q === 72) c.hit('wail', t, 0.2, { to: c.left, wet: 1.2 });
    },
  },
  crash: {   // it falls, stops, and falls again; people are hitting the doors
    trip: true, bpm: 120, vol: 0.68, fade: 0.2, warp: 70, tempo: (el) => 138 - 78 * ((el % 21) / 21) ** 0.8,
    start(c, t) {
      c.a = c.acid({ level: 0.32, dirt: 8, send: 0.2, wet: 0.3, glide: 0.07 }); c.d = [[110, 0.16], [116.8, 0.13], [155.6, 0.1]].map(([f, g]) => ({ f, ...c.drone('sawtooth', f, g, 520) })); c.w = c.wind(0.05, 300, 1); c.lap = -1;
    },
    A: pat('A2~ G#2 . G2~ Eb2* . D2~ C#2 Bb1*~ A1 .'),
    step(c, i, t, s, x, el) {
      const lap = Math.floor(el / 21), u = (el % 21) / 21, hush = u > 0.83, n = this.A[i % 11]; c.bend = -13 * u;
      if (lap !== c.lap) {
        c.lap = lap; c.S = { hush: false, i0: i, door: i + 5 }; c.dim(t, 1, 0.03); c.hit('slam', t, 0.6, { wet: 0.8, to: c.far });
        for (const d of c.d) { d.o.frequency.setTargetAtTime(d.f, t, 0.02); d.o.frequency.setTargetAtTime(d.f * 0.36, t + 1, 8); }
      }
      if (hush && !c.S.hush) { c.S.hush = true; c.dim(t, 0.05, 0.25); c.hit('breath', t + 0.3, 0.26, { to: c.far, wet: 0.5 }); c.hit('suck', t + 0.85, 0.42, { n: 69, wet: 0.4, to: c.far }); }
      const j = i - c.S.i0;
      if (n && !hush) c.a(t, s, n, { cut: 330, open: 0.75 - 0.6 * u + 0.25 * x, res: 0.95, decay: 0.12, g: 0.5 }); else c.a(t, s, { n: 33 }, { g: 0 });
      if (!hush && j % 6 === 0) c.beat(t, 0.6, 0.17);
      if (i >= c.S.door && !hush) { const k = 2 + Math.floor(4 * gr()); let at = t; for (let q = 0; q < k; q++) { c.hit('pound', at, 0.34 + 0.2 * gr(), { to: q % 2 ? c.left : c.right, wet: 0.7, rate: 0.8 + 0.25 * gr() }); at += 0.13 + 0.1 * gr(); } c.S.door = i + 13 + Math.floor(12 * gr()); }
      if (j === 12 || j === 49) c.hit('wail', t, 0.22 + 0.1 * x, { to: j === 12 ? c.left : c.right, wet: 1.4, rate: j === 12 ? 1 : 0.8 }); if (j === 28) c.hit('groan', t, 0.5, { wet: 0.8 }); if (j === 38) c.knock(t, 4, 0.28);
    },
  },
  'g-boardroom': { // mass, for the quarterly numbers
    trip: true, bpm: 48, vol: 0.7, fade: 3, warp: 20,
    start(c, t) { c.drone('sawtooth', 55, 0.24, 200); c.drone('sawtooth', 58.27, 0.12, 190); c.drone('triangle', 110.3, 0.16, 400); c.a = c.acid({ level: 0.13, dirt: 2.5, send: 0.2, wet: 0.9, glide: 0.22 }); c.tap = 37; },
    H: [chord('A2 E3 Bb3'), chord('Bb2 E3 A3'), chord('G2 C#3 G#3'), chord('A2 Eb3 A3')], A: pat('A1~ Bb1~ A1 . . . Eb2~ D2~ Bb1~ A1 . . .'),
    step(c, i, t, s, x) {
      const k = i % 16, bar = (i >> 4) % 5, n = this.A[i % 13], empty = bar === 4; c.bend = 0.25 * Math.sin(i / 21);         // four bars of service, one of silence
      if (k === 0) c.dim(t, empty ? 0.06 : 1, empty ? 0.5 : 1.2);
      if (!empty && (k === 0 || k === 9)) c.chord('monks', t, k ? this.H[bar].map((q) => q - (q === this.H[bar][2] ? 1 : 0)) : this.H[bar], k ? 0.3 : 0.44, { wet: 1.1 });
      if (k === 0 && (bar === 0 || bar === 2)) c.hit('toll', t, 0.34, { n: bar ? 39 : 45, wet: 1, to: c.far });
      if (!empty) c.hit('pound', t, (0.24 + 0.3 * x) * hit('X.....x...x.....', k), { rate: 0.55, wet: 1.2 });
      if (n && !empty && (bar % 2 || x > 0.5)) c.a(t, s, n, { cut: 200, open: 0.2 + 0.6 * x, res: 0.9, decay: 0.5, g: 0.45 }); else c.a(t, s, { n: 33 }, { g: 0 });
      if (empty && k === 3) c.hit('breath', t, 0.17, { to: c.far, wet: 0.9, rate: 0.7 }); if (empty && k === 8) c.hit('suck', t, 0.32, { n: 57, wet: 0.8, to: c.far });
      if (i === c.tap) { c.knock(t, 3, 0.2); c.tap += 48 + Math.floor(30 * gr()); } if (bar === 3 && k === 4) c.hit('wail', t, 0.1, { to: c.right, wet: 1.6, rate: 0.7 });
    },
  },
  ending: {  // nobody left to knock
    trip: true, bpm: 52, vol: 0.72, fade: 2.5, warp: 32,
    start(c, t) { c.drone('triangle', 110, 0.16, 300); c.drone('triangle', 110.9, 0.14, 300); c.drone('sawtooth', 82.2, 0.07, 240); c.w = c.wind(0.03, 340, 1.2); c.pulse = 4; c.gap = 5; c.taps = 4; },
    B: [45, 44, 43, 42, 41, 40], M: ['0:64 6:60 11:59', '2:64 9:62', '0:60 7:59 12:55', '4:57', '0:60 6:57 11:53', '3:56 10:52'],      // a lament: the bass can only go down
    step(c, i, t, s, x) {
      const k = i % 16, bar = (i >> 4) % 7, dead = bar === 6; c.bend = 0.18 * Math.sin(i / 9) - Math.min(1, i / 700);               // the tape is running out
      if (k === 0) c.dim(t, dead ? 0.1 : 1, 1); if (!dead) {
        if (k === 0) { c.hit('keys', t, 0.42, { n: this.B[bar], wet: 0.9 }); c.hit('monks', t, 0.13 + 0.1 * x, { n: this.B[bar] + 7, wet: 1 }); }
        for (const m of this.M[bar].split(' ')) { const [q, n] = m.split(':'); if (+q === k) c.hit('keys', t + 0.05 * gr(), 0.3, { n: +n, wet: 1.3, to: +q % 2 ? c.left : c.right }); }
      }
      if (i === c.pulse && c.gap < 15) { c.beat(t, 0.34, 0.27); c.gap += i % 3 ? 0 : 1; c.pulse += c.gap; }                         // a heart that slows, and stops
      if (c.taps && i % 40 === 28) c.knock(t, c.taps--, 0.22);                                                                     // four, three, two, one
      if (k === 8 && (bar === 1 || bar === 4)) c.hit('breath', t, 0.13, { to: c.far, wet: 0.7, rate: 0.72 }); if (dead && k === 5) c.hit('suck', t, 0.17, { n: 52, wet: 1, to: c.far });
    },
  },
};
const ctx0 = (c) => c.bus.context;
export const CUE_NAMES = Object.keys(CUES), SFX_NAMES = Object.keys(SFX);

/* ------------------------------------------------------------------ the public face */

const WEB = typeof window !== 'undefined' && typeof document !== 'undefined';
const VO = new URL('../../assets/vo/', import.meta.url);
let eng = null, ctx = null, timer = 0, muted = false, wanted = null, level = 0.4, lengths = null, current = null, air = 0;

const loadLengths = () => (lengths ??= fetch(new URL('index.json', VO)).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((j) => { lengths.map = j; return j; }));
if (WEB) loadLengths();

const clips = new Map();     // id -> Promise<AudioBuffer|null>; the ten most recent
function clip(id) {
  let p = clips.get(id); if (p) { clips.delete(id); clips.set(id, p); return p; }
  p = (async () => {
    const map = await loadLengths(); if (Object.keys(map).length && !(id in map)) return null;
    const r = await fetch(new URL(`${encodeURIComponent(id)}.mp3`, VO)); if (!r.ok) return null; const data = await r.arrayBuffer();
    return await new Promise((ok, no) => { const q = ctx.decodeAudioData(data, ok, no); q?.catch?.(no); });     // old Safari only knows callbacks
  })().catch(() => null).then((b) => { if (!b) clips.delete(id); return b; });
  clips.set(id, p); while (clips.size > 10) clips.delete(clips.keys().next().value); return p;
}

const pump = () => { if (ctx?.state === 'running') eng.pump(ctx.currentTime + 0.18); };
const run = (on) => { clearInterval(timer); timer = on ? setInterval(pump, 45) : 0; };
const wake = () => { if (ctx && !document.hidden && ctx.state !== 'running') ctx.resume().catch(() => {}); };   // iOS 'interrupted' (a call, Siri) lands here on the next tap
const quiet = (fn) => { try { return fn(); } catch (e) { console.warn('audio:', e.message); } };

export const audio = {
  get muted() { return muted; },
  get ready() { return !!eng && ctx.state === 'running'; },

  async unlock() {
    if (!WEB) return false;
    if (!eng) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      try {
        ctx = new AC({ latencyHint: 'balanced' }); eng = createEngine(ctx);
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* the ring switch will silence us; fine */ }
      } catch { try { ctx?.close(); } catch { /* nothing to close */ } ctx = eng = null; return false; }
      const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start();   // iOS wants a sound inside the tap
      eng.out.gain.value = muted ? 0 : 1; eng.intensity(level);
      for (const ev of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(ev, wake, { passive: true, capture: true });
      document.addEventListener('visibilitychange', () => { if (document.hidden) { run(false); ctx.suspend().catch(() => {}); } else { wake(); run(true); } });
      window.addEventListener('pagehide', () => { ctx.suspend().catch(() => {}); }); window.addEventListener('pageshow', wake);
      if (wanted) quiet(() => eng.music(wanted)); if (air) quiet(() => eng.breath(air)); run(true);
      [...new Set(['click', 'choose', 'stamp', 'tick', 'coin', ...Object.keys(DRAW)])].forEach((n, i) => setTimeout(() => quiet(() => eng.sound(n)), 200 + i * 45));   // draw everything early, in crumbs, so no frame pays for it later
    }
    if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
    pump(); return ctx.state === 'running';
  },

  music(cue) { wanted = CUES[cue] ? cue : null; if (eng) quiet(() => { eng.music(wanted); pump(); }); },
  intensity(x) { level = clamp(+x || 0); eng?.intensity(level); },
  sfx(name, semi) { if (eng && !muted && ctx.state === 'running') quiet(() => eng.sfx(name, semi)); },
  /** People breathing: 0 off, 0.03 under a scene, 0.5 right behind the door. */
  breath(v) { air = v; if (eng) quiet(() => eng.breath(v)); },
  preload(ids) { if (eng) for (const id of ids.slice(0, 8)) clip(id); },

  // One voice at a time. `text` is optional and only improves the guess when the file is missing.
  say(id, text) {
    audio.stopVoice();
    let src = null, over = false, dog = 0, finish; const v = { id, recorded: !!lengths?.map?.[id], duration: lengths?.map?.[id] ?? (text ? 0.7 + text.length / 15 : 2.5) };
    const data = eng ? new Float32Array(eng.tap.fftSize) : null; let shown = 0;
    v.done = new Promise((res) => { finish = () => { if (over) return; over = true; clearTimeout(dog); if (current === v) { current = null; quiet(() => eng?.ducking(false)); } res(); }; });
    v.level = () => {
      if (!src || over) return (shown *= 0.6) < 0.01 ? (shown = 0) : shown;
      eng.tap.getFloatTimeDomainData ? eng.tap.getFloatTimeDomainData(data) : data.fill(0);
      let s = 0; for (const x of data) s += x * x; const l = clamp(Math.sqrt(s / data.length) * 3.6 - 0.04);
      return (shown += (l - shown) * (l > shown ? 0.7 : 0.35));
    };
    v.stop = () => { try { src?.stop(); } catch { /* never started */ } finish(); };
    const wait = (secs) => { clearTimeout(dog); dog = setTimeout(() => (WEB && document.hidden && !over ? wait(0.5) : finish()), secs * 1000); };   // done always arrives, even if audio dies
    wait(v.duration + (eng ? 4 : 0)); current = v;
    if (eng) {
      const asked = performance.now();
      clip(id).then((b) => {
        if (over) return;
        if (!b || ctx.state !== 'running') return wait(Math.max(0, v.duration - (performance.now() - asked) / 1000));
        v.duration = b.duration; quiet(() => { src = eng.voice(b); eng.ducking(true); src.onended = finish; }); wait(b.duration + 1.5);
      });
    }
    return v;
  },
  level: (v) => (v ?? current)?.level?.() ?? 0,
  stopVoice() { current?.stop(); },
  mute(on) { muted = !!on; if (eng) eng.out.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.02); },
};
