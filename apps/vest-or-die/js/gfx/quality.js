// Starts from a guess, then scales resolution from measured frame time. Never changes looks mid-shot, only pixels.
const q = new URLSearchParams(location.search).get('q');
const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
const touch = matchMedia('(pointer: coarse)').matches;

const TIERS = {
  low: { name: 'low', dpr: 1.25, min: 0.75, msaa: 0, shadows: false, outline: false, detail: 0.5, sky: 512 },
  mid: { name: 'mid', dpr: 1.75, min: 0.9, msaa: 4, shadows: false, outline: true, detail: 0.8, sky: 768 },
  high: { name: 'high', dpr: 2, min: 1, msaa: 4, shadows: true, outline: true, detail: 1, sky: 1024 },
};
const guess = cores <= 4 || mem <= 3 ? 'low' : touch ? 'mid' : 'high';
export const quality = { ...(TIERS[q] || TIERS[guess]) };
quality.fixed = !!TIERS[q];
quality.scale = Math.min(devicePixelRatio || 1, quality.dpr);
const top = quality.scale;

let acc = 0, n = 0, calm = 0;
/** Feed raw frame seconds. Returns true when `quality.scale` changed. */
export function measure(dt) {
  if (quality.fixed || dt > 0.25) return false;
  acc += dt; n++;
  if (acc < 1.2) return false;
  const ms = (acc / n) * 1000; acc = 0; n = 0;
  const floor = Math.min(quality.min, top);
  if (ms > 21 && quality.scale > floor) { quality.scale = Math.max(floor, quality.scale * 0.86); calm = 0; return true; }
  // Climb back only after a long calm spell, so it doesn't pump up and down.
  if (ms < 17.2 && quality.scale < top && ++calm > 6) { quality.scale = Math.min(top, quality.scale * 1.1); calm = 0; return true; }
  return false;
}
