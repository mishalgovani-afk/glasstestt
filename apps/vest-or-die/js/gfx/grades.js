// Named looks. ChatGPT owns this file: tune freely.
// shadow/high = colour pushed into darks/lights (0 = none). hue = whole-frame hue drift in radians per second.
const base = {
  exposure: 1.0, sat: 1.15, contrast: 1.06, shadow: [0.05, 0.0, 0.10], high: [0.04, 0.03, -0.03],
  bloom: 0.55, ca: 0.0016, grain: 0.035, vignette: 0.32, hue: 0,
};
const g = (o) => ({ ...base, ...o });

export const GRADES = {
  title: g({ sat: 1.25, bloom: 0.7, vignette: 0.38 }),
  void: g({ sat: 1.1, contrast: 1.14, bloom: 0.8, shadow: [0.03, 0, 0.06], vignette: 0.5 }),
  city: g({ sat: 1.28, bloom: 0.65, high: [0.07, 0.03, -0.05] }),
  ad: g({ exposure: 1.12, sat: 1.3, contrast: 1.0, shadow: [0.05, 0.05, 0.09], bloom: 0.9, grain: 0.0, vignette: 0.08, ca: 0.0006 }),
  factory: g({ sat: 1.18, contrast: 1.14, shadow: [0.0, 0.05, 0.05], high: [0.08, 0.02, -0.06] }),
  boardroom: g({ sat: 1.2, contrast: 1.1, shadow: [0.09, 0.0, 0.09], high: [0.07, 0.04, -0.05] }),
  line: g({ sat: 1.4, bloom: 0.8, ca: 0.003 }),
  descent: g({ sat: 1.16, contrast: 1.12, shadow: [0.0, 0.03, 0.09] }),
  basement: g({ sat: 1.18, contrast: 1.08, shadow: [0.04, 0.02, 0.10], high: [0.02, 0.05, -0.03] }),
  elevator: g({ sat: 1.18, contrast: 1.08, shadow: [0.08, 0.0, 0.05] }),
  penthouse: g({ sat: 1.24, bloom: 0.65, high: [0.08, 0.04, -0.05] }),
  crash: g({ sat: 1.45, contrast: 1.18, shadow: [0.14, 0.0, 0.04], ca: 0.004, bloom: 0.75 }),
};
