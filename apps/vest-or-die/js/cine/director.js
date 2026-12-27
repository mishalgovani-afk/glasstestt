// Plays shots back to back: preloads the next one early, warms its shaders, cuts, and keeps voice and captions in time.
import * as THREE from 'three';
import { SCRIPT } from './script.js';
import { disposeScene } from '../gfx/gfx.js';

export const CUES = { 's01-coin': 'void', 's02-city': 'title', 's03-air': 'ad', 's04-factory': 'factory', 's05-boardroom': 'boardroom', 's06-line': 'coaster', 's07-descent': 'descent', 's08-you': 'void' };

export function createDirector({ ctx, shots, audio, bar }) {
  const { gfx, assets } = ctx, built = new Map();
  const total = shots.reduce((s, x) => s + x.dur, 0);
  let i = -1, cur = null, t = 0, before = 0, spoken = 0, voice = null, speaker = null, resolve, over = false, swapping = false, clock = 0;

  const prepare = (n) => {
    if (!shots[n]) return null;
    if (!built.has(n)) built.set(n, (async () => {
      audio?.preload?.((SCRIPT[shots[n].id] || []).map((l) => l.id));
      await assets.preload(shots[n].assets || []);
      if (over) return null;
      const s = shots[n].build(ctx); s.update(0, 0); await gfx.compile(s.scene, s.camera); return s;
    })());
    return built.get(n);
  };
  const drop = (n) => { const p = built.get(n); built.delete(n); p?.then((s) => { if (s) { s.dispose?.(); disposeScene(s.scene); } }); };

  async function cut(n, at = 0) {
    swapping = true; const s = await prepare(n); if (over || !s) return;
    const old = i; i = n; cur = s; t = at; spoken = (SCRIPT[shots[n].id] || []).filter((l) => l.at < at - 0.05).length;
    before = shots.slice(0, n).reduce((a, x) => a + x.dur, 0);
    gfx.resetFx(); gfx.grade(shots[n].grade); audio?.music(CUES[shots[n].id] ?? null); audio?.intensity(0.35);
    bar?.caption(null, ''); voice = null; swapping = false;
    if (old >= 0 && old !== n) drop(old);
    setTimeout(() => prepare(n + 1), 1200); // leave the first second of a shot alone
  }
  const end = (how) => { if (over) return; over = true; audio?.stopVoice(); for (const n of [...built.keys()]) if (n !== i) drop(n); resolve?.(how); };

  return {
    total, prepare,
    play(from = 0, at = 0) { return new Promise((r) => { resolve = r; cut(from, at); }); },
    skip: () => end('skip'),
    get shot() { return shots[i]?.id; }, get time() { return t; }, get over() { return over; },
    /** Who is talking, and how loud: shots read this through ctx.voice for lip flap. */
    level: (who) => (voice && speaker === who ? voice.level() : 0),
    frame(dt, raw) {
      clock += dt;
      if (!cur) { return false; }
      const S = shots[i]; t += dt;
      if (!swapping && !over && t >= S.dur) { if (i + 1 < shots.length) cut(i + 1); else end('done'); }
      const lt = Math.min(t, S.dur);
      const lines = SCRIPT[S.id] || [];
      if (!over && lines[spoken] && lt >= lines[spoken].at) { const l = lines[spoken++]; speaker = l.who; voice = audio?.say(l.id); bar?.caption(l.who, l.text, voice?.duration); }
      const f = gfx.fx; f.flash = 0; f.fade = 0; f.warp = 0; f.ca = 0; f.hue = 0; f.bloom = 1; f.invert = 0; f.exposure = 1;
      cur.update(lt, dt);
      // Transitions sit on top of whatever the shot asked for
      const inn = Math.max(0, 1 - lt / 0.45), left = S.dur - lt, next = shots[i + 1]?.enter;
      if (S.enter === 'flash') f.flash = Math.max(f.flash, inn * inn);
      if (S.enter === 'melt') f.warp += inn * 5;
      if (next === 'melt' && left < 0.3) f.warp += (1 - left / 0.3) * 5;
      if (next === 'flash' && left < 0.12) f.flash = Math.max(f.flash, 1 - left / 0.12);
      if (i === 0) f.fade = Math.max(f.fade, 1 - lt / 1.5);
      bar?.progress((before + lt) / total);
      gfx.render(cur.scene, cur.camera, clock, raw);
      return true;
    },
    release() { if (i >= 0) drop(i); cur = null; },
  };
}
