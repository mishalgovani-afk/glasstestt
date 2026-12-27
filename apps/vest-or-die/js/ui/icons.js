// Drawn by hand in a 32 box: ink outline 3, flat fills.
const s = (body, vb = '0 0 32 32') => `<svg class="ic" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const st = 'stroke="#1d0b2e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
export const icons = {
  sound: s(`<path d="M4 12.5l6-.5 8-7 .6 22L10 20.6 4.4 20z" fill="#c6ff1a" ${st}/><path d="M23 11q3.500 5 .2 10M26.500 7q6 9 .2 18" fill="none" ${st}/>`),
  mute: s(`<path d="M4 12.500l6-.5 8-7 .6 22L10 20.600 4.400 20z" fill="#ff2d87" ${st}/><path d="M23 12l7 8M30 11.600l-6.600 8.800" fill="none" ${st}/>`),
  lock: s(`<path d="M10 14V9.500q.4-6 6-6t6 6V14" fill="none" ${st}/><path d="M6 14.400l20-.6.800 14L5.400 28.400z" fill="#ff8a1f" ${st}/><path d="M16 19v4" fill="none" ${st}/>`),
  up: s(`<path d="M16 3L28 17l-7 .2.3 11-10.500.3.2-11.500-7.200.4z" fill="currentColor" ${st}/>`),
  down: s(`<path d="M16 29L28 15l-7-.2.3-11L10.800 3.500 11 15l-7.200-.4z" fill="currentColor" ${st}/>`),
  tap: s(`<path d="M11 29c-2-4-6-7-6-9.500 0-2 2.600-2.600 4.600-.4L11 20.500V6.500c0-4 5-4 5 0V14c2-1.500 4-.6 4.400 1 2-1 3.800 0 4 1.600 2-.6 3.400.6 3.200 3-.2 4-1.600 6-2.600 9.400z" fill="#fff3d6" ${st}/>`),
  skip: s(`<path d="M4 6l11 10L4 26.400zM16 6l11 10-11 10.400z" fill="currentColor" ${st}/>`),
  clock: s(`<circle cx="16" cy="17" r="12" fill="#fff3d6" ${st}/><path d="M16 10v7.500l5 3M11 2.600h10" fill="none" ${st}/>`),
};

// Stat gauges: a vessel that fills up, with a face that knows how it is going.
const vessels = {
  clout: { c: '#ff8a1f', d: 'M4.500 27.500L3 9.500l7.200 6L16 4.500l6 11 7-6.200-1.600 18.400z', eyes: [12, 20, 20.5] },
  soul: { c: '#8fd8ff', d: 'M5 28V14.500Q5.500 3.500 16 3.500T27 14.500V28l-4-3.200-3.500 3.400L16 25l-3.600 3.200L9 24.800z', eyes: [12, 20, 14] },
  heat: { c: '#ff2d5a', d: 'M6 23.500Q5.500 8 16 7.500T26 23.500h2.200v5H3.800v-5z', eyes: [12.5, 19.5, 17], extra: 'M16 1v2.500M5 4.500l2 2.500M27 4.500l-2 2.500' },
};
export function gauge(k) {
  const v = vessels[k], id = `gv-${k}`, [a, b, y] = v.eyes;
  return `<svg class="gv" viewBox="0 0 32 32" aria-hidden="true"><clipPath id="${id}"><path d="${v.d}"/></clipPath>`
    + `<path d="${v.d}" fill="#fff3d6"/><g clip-path="url(#${id})"><path class="fill" d="M-4 0q5-3 10 0t10 0 10 0 10 0v36H-4z" fill="${v.c}"/></g>`
    + `<path d="${v.d}" fill="none" ${st}/>${v.extra ? `<path class="ray" d="${v.extra}" fill="none" ${st}/>` : ''}`
    + `<g class="face"><circle cx="${a}" cy="${y}" r="1.900" fill="#1d0b2e"/><circle cx="${b}" cy="${y}" r="1.900" fill="#1d0b2e"/>`
    + `<path class="mouth" d="M${a} ${y + 5}q${(b - a) / 2} 3 ${b - a} 0" fill="none" ${st} stroke-width="2"/></g></svg>`;
}
export const mouth = (k, happy) => { const [a, b, y] = vessels[k].eyes; return `M${a} ${y + 4.5 + (happy < 0 ? 1.5 : 0)}q${(b - a) / 2} ${(happy * 3.5).toFixed(1)} ${b - a} 0`; };
