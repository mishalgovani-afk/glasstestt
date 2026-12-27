// All sound. Contract: CONTRACT.md. Nothing here is sampled except the voices in assets/vo/.
// Drums, stabs and effects are drawn once into small buffers with plain maths and then reused; only the
// 303 and the drones are live oscillators. That keeps a phone at a couple of dozen nodes.
// `createEngine(ctx)` also runs on an OfflineAudioContext, which is how it is tested.

const RATE = 32000, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
let seed = 7;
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
const A_NOTE = { slap: 33, brass: 57, organ: 57, clav: 57, glock: 81, pluck: 69, whistle: 93, tuba: 45, choir: 57 };
const SFX = { coin: 0.4, stamp: 0.75, click: 0.6, choose: 0.4, buy: 0.45, sell: 0.45, win: 0.55, lose: 0.55, news: 0.4, ding: 0.4, bite: 0.65, scream: 0.5, slam: 0.85, whoosh: 0.5, tick: 0.6, melt: 0.55, applause: 0.5 };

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
  function acid(cue, { wave = 'sawtooth', level = 0.3, dirt = 2.6, send = 0.25 }) {
    const post = gain(level, cue.mid), toDelay = gain(send, cue.delay); post.connect(toDelay);
    const sh = shaper((x) => Math.tanh(dirt * x) / Math.tanh(dirt), post);
    const amp = gain(0, sh), f2 = filter('lowpass', 300, 8, amp), f1 = filter('lowpass', 300, 2, f2);
    const o = ctx.createOscillator(); o.type = wave; o.connect(f1); o.start(); cue.live.push(o);
    let tied = false;
    return (t, step, { n, acc, slide }, { cut = 320, open = 0.5, res = 0.7, decay = 0.18, g = 0.5 } = {}) => {
      const f = Math.min(5000, hz(n + cue.bend)), len = slide ? step * 1.02 : step * 0.62;
      if (tied) o.frequency.setTargetAtTime(f, t, 0.022); else o.frequency.setValueAtTime(f, t);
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

  let cue = null, amount = 0.4;

  function start(name, t) {
    const def = CUES[name], c = { name, t0: t, next: t, i: 0, bend: 0, live: [], S: {} };
    c.bus = gain(0.0001, duck); c.bus.gain.setValueAtTime(0.0001, t); c.bus.gain.linearRampToValueAtTime(def.vol, t + (def.fade ?? 0.05));
    c.mid = gain(1, c.bus);
    const pan = (p) => { if (!ctx.createStereoPanner) return c.bus; const n = ctx.createStereoPanner(); n.pan.value = p; n.connect(c.bus); return n; };
    c.left = pan(-0.45); c.right = pan(0.45);
    c.wet = gain(1, verb);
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
    def.start?.(c, t); c.def = def; return c;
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
    music(name, t = now() + 0.03) { if ((cue?.name ?? null) === name) return; if (cue) stop(cue, t); cue = name ? start(name, t) : null; },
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
    sfx(name) { if (SFX[name]) play(name, now(), { g: SFX[name], to: sfxBus, cap: 34, rate: ['tick', 'click', 'coin', 'stamp'].includes(name) ? 1 + Math.random() * 0.06 : 1 }); },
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
  office: {  // laid back, because it is not their money
    bpm: 94, vol: 0.6, swing: 0.22,
    start(c) { c.a = c.acid({ wave: 'square', level: 0.14, dirt: 1.6, send: 0.5 }); },
    S: pat('A1 . . G1 A1 . C2 . . . E1 . G1 . G#1 .'), T: pat('D2 . . C2 D2 . F2 . . . A1 . B1 . E1 .'), A: pat('. . . . A2~ C3 . . . . . E3* D3~ C3 . .'),
    step(c, i, t, s, x) {
      const k = i % 16, bar = (i >> 4) % 4, d = bar === 2, sl = (d ? this.T : this.S)[k], a = this.A[k];
      c.hit('kick', t, 0.7 * hit('X.....X...X.....', k)); c.hit('snare', t, 0.36 * hit('....X.......X...', k) + 0.1 * hit('.......x.x......', k), { wet: 0.15 });
      c.hit('hat', t, 0.18 * hit('XoxoXoxoXoxoXox.', k), { to: c.right }); if (k === 15) c.hit('open', t, 0.1, { to: c.right });
      if (sl) c.hit('slap', t, 0.6, { n: sl.n }); if (hit('..X....X..X..X..', k)) c.chord('clav', t, d ? D9 : AM7, 0.24, { to: c.left });
      if ((bar === 1 || bar === 3) && hit('X.....X.........', k)) c.chord('organ', t, bar === 3 ? E7 : AM7, 0.24, { wet: 0.4 });
      if (a && (bar % 2 || x > 0.6)) c.a(t, s, a, { cut: 420, open: 0.25 + 0.5 * x, res: 0.7, decay: 0.25 }); if (x > 0.5) c.hit('bell808', t, 0.12 * hit('..X..X....X..X..', k), { to: c.right });
    },
  },
  trade: {   // the line is moving and so are you
    bpm: 128, vol: 0.66,
    start(c) { c.a = c.acid({ level: 0.36, dirt: 3.4 }); c.b = c.acid({ wave: 'square', level: 0.15, dirt: 2, send: 0.6 }); },
    A: pat('A1 A1* A2 A1~ C2 A1 G2*~ A2 A1 . A1 E2* D2~ C2 A1 G1*'), B: pat('A1 A1* A2 A1~ Eb2 D2 C2*~ A1 A1 . G2 A2* G2~ Eb2 D2 C2*'), C: pat('A3 . . C4* . . A3 . G3~ A3 . . E4* . D4~ C4'),
    step(c, i, t, s, x) {
      const k = i % 16, bar = i >> 4, n = (bar % 4 === 3 ? this.B : this.A)[k], tr = bar % 8 >= 6 ? 3 : 0, sweep = 0.12 * Math.sin(i / 50);
      if (n) c.a(t, s, { ...n, n: n.n + tr }, { cut: 230, open: 0.12 + x * 0.85 + sweep, res: 0.72 + 0.28 * x, decay: 0.1 + 0.14 * x });
      c.hit('kick', t, i % 4 ? 0 : 0.62 + 0.3 * x); c.hit('hat', t, 0.24 * hit('o.X.o.X.o.X.o.Xx', k) * (0.5 + x), { to: c.right });
      if (x > 0.2) c.hit('open', t, 0.2 * hit('..X...X...X...X.', k)); if (x > 0.35) c.hit('clap', t, 0.5 * hit('....X.......X...', k) + (bar % 4 === 3 ? 0.3 * hit('..............X.', k) : 0), { wet: 0.25 });
      if (x > 0.45) c.hit('bell808', t, 0.2 * hit('X..X..X..X..X.X.', k), { to: c.left }); if (x > 0.6 && this.C[k]) c.b(t, s, { ...this.C[k], n: this.C[k].n + tr }, { cut: 700, open: x * 0.8, res: 0.9 });
      if (x > 0.7 && hit('X..X......X.....', k) && bar % 2) c.chord('brass', t, (tr ? F7 : AM7).map((q) => q + (tr ? 7 : 0)), 0.42, { wet: 0.3 }); if (x > 0.85) c.hit('snare', t, 0.12 * hit('.x.x.x.x.x.x.xXX', k), { to: c.right });
      if (i % 128 === 0 && i) c.hit('crash', t, 0.22 * (0.4 + x));
    },
  },
  crash: {   // everyone, at once, towards one door
    bpm: 156, vol: 0.64,
    start(c, t) {
      c.a = c.acid({ level: 0.36, dirt: 6 }); const d = c.drone('square', 620, 0.045, 2400, c.right), lfo = ctx0(c).createOscillator(), dep = ctx0(c).createGain();
      lfo.type = 'triangle'; lfo.frequency.value = 0.65; dep.gain.value = 230; lfo.connect(dep); dep.connect(d.o.frequency); lfo.start(t); c.live.push(lfo);   // siren
    },
    A: pat('A2* G#2 G2~ F#2 F2* E2 Eb2~ D2 C#2* C2 B1~ Bb1 A1* A2 A1~ A2'),
    step(c, i, t, s, x) {
      const k = i % 16, bar = i >> 4; c.bend = bar % 4 === 3 ? 1 : 0; c.a(t, s, this.A[k], { cut: 420, open: 0.45 + 0.5 * x + 0.1 * Math.sin(i / 9), res: 0.95, decay: 0.09 });
      c.hit('kick', t, 0.85 * hit(bar % 2 ? 'X.X...X.X.X..X..' : 'X...X...X...X.X.', k)); c.hit('snare', t, 0.45 * hit(bar % 4 === 3 ? '....X.....XxXxXX' : '....X..x.x..X...', k), { wet: 0.15 }); c.hit('hat', t, 0.22, { to: c.left });
      if (hit('X.....X.....X...', k)) c.chord('brass', t, chord('A3 C4 Eb4 G#4'), 0.5, { wet: 0.2 }); c.hit('bell808', t, 0.22 * hit('X.X.X.X.X.X.X.X.', k) * (bar % 2), { to: c.right }); if (i % 64 === 0) c.hit('crash', t, 0.35); if (i % 128 === 96) c.hit('scream', t, 0.18, { wet: 0.5 });
    },
  },
  ending: {  // gospel for the balance sheet
    bpm: 82, vol: 0.66, swing: 0.16,
    start(c) { c.a = c.acid({ level: 0.13, dirt: 1.8, send: 0.6 }); },
    H: [chord('A3 C#4 E4 G4'), chord('F#3 A3 D4 F#4'), chord('F3 A3 D4 F4'), chord('E3 A3 C#4 E4')], R: [33, 38, 29, 28], A: pat('A2~ C#3 E3 . G3* . E3~ C#3 A2 . . E3* . D3~ C#3 .'),
    step(c, i, t, s, x) {
      const k = i % 16, b = (i >> 4) % 4, h = this.H[b]; if (hit('X...X.X...X.X...', k)) c.chord('organ', t, h, 0.44, { wet: 0.4, to: k % 8 ? c.left : c.mid }); if (k === 0) c.chord('choir', t, h, 0.5, { wet: 0.8 });
      if (hit('X..x..x.X.....x.', k)) c.hit('slap', t, 0.55, { n: this.R[b] + (k === 6 ? 12 : k === 14 ? 7 : 0) }); c.hit('kick', t, 0.7 * hit('X......xX.x.....', k)); c.hit('clap', t, 0.42 * hit('....X.......X...', k), { wet: 0.5 }); c.hit('shake', t, 0.2 * hit('XoxoXoxoXoxoXoxo', k), { to: c.right });
      if (this.A[k] && i >= 32) c.a(t, s, this.A[k], { cut: 380, open: 0.3 + 0.4 * x, res: 0.7, decay: 0.24 }); if (b === 3 && k >= 12 && i > 32) c.hit('brass', t, 0.3, { n: 64 + k - 12, wet: 0.4 }); if (i % 64 === 0) c.hit('crash', t, 0.14, { wet: 0.4 });
    },
  },
};
const ctx0 = (c) => c.bus.context;
export const CUE_NAMES = Object.keys(CUES), SFX_NAMES = Object.keys(SFX);

/* ------------------------------------------------------------------ the public face */

const WEB = typeof window !== 'undefined' && typeof document !== 'undefined';
const VO = new URL('../../assets/vo/', import.meta.url);
let eng = null, ctx = null, timer = 0, muted = false, wanted = null, level = 0.4, lengths = null, current = null;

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
        ctx = new AC({ latencyHint: 'playback' }); eng = createEngine(ctx);
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* the ring switch will silence us; fine */ }
      } catch { try { ctx?.close(); } catch { /* nothing to close */ } ctx = eng = null; return false; }
      const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start();   // iOS wants a sound inside the tap
      eng.out.gain.value = muted ? 0 : 1; eng.intensity(level);
      for (const ev of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(ev, wake, { passive: true, capture: true });
      document.addEventListener('visibilitychange', () => { if (document.hidden) { run(false); ctx.suspend().catch(() => {}); } else { wake(); run(true); } });
      window.addEventListener('pagehide', () => { ctx.suspend().catch(() => {}); }); window.addEventListener('pageshow', wake);
      if (wanted) quiet(() => eng.music(wanted)); run(true);
      [...new Set(['click', 'choose', 'stamp', 'tick', 'coin', ...Object.keys(DRAW)])].forEach((n, i) => setTimeout(() => quiet(() => eng.sound(n)), 200 + i * 45));   // draw everything early, in crumbs, so no frame pays for it later
    }
    if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
    pump(); return ctx.state === 'running';
  },

  music(cue) { wanted = CUES[cue] ? cue : null; if (eng) quiet(() => { eng.music(wanted); pump(); }); },
  intensity(x) { level = clamp(+x || 0); eng?.intensity(level); },
  sfx(name) { if (eng && !muted && ctx.state === 'running') quiet(() => eng.sfx(name)); },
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
