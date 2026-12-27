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

// Chapter one's things, in a 64 box: thick ink, two or three flat colours, a bit of dirt.
const k = 'stroke="#1d0b2e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"', t = 'fill="none" stroke="#1d0b2e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
const ITEM = {
  sandwich: `<path d="M32 5L56 35H8z" fill="#fff3d6" ${k}/><path d="M32 13L48 33H16z" fill="#e9c48d"/><path d="M15 27q8-6 16-1t18 0l7 9H8z" fill="#ffc23d" ${k} stroke-width="3"/><path d="M4 33l13 5 14-6 15 6 14-6-6 25q-22 5-44 0z" fill="#d5dbe3" ${k}/><path d="M17 38l5 20M46 38l-9 21M22 58l12-13" ${t}/><path d="M12 42l2 9M51 41l-3 9M29 39l3 5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  thumb: `<path d="M20 56V26Q20 8 33 8t13 18v30q-13 5-26 0z" fill="#ff9d6b" ${k}/><path d="M26 46h14M26 38h14M27 30h12" ${t}/><path d="M27 20q1-6 6-6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M20 52q13 5 26 0" ${t}/>`,
  glasses: `<path d="M6 30l6-14M58 30l-6-14" ${t}/><circle cx="19" cy="36" r="13" fill="#c9f2ff" ${k}/><circle cx="45" cy="36" r="13" fill="#c9f2ff" ${k}/><path d="M29 33q3-4 6 0" ${t}/><path d="M12 35l7-7M40 41l9-10" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M46 42l4 4 1-6" ${t}/>`,
  lanyard: `<path d="M18 4l12 26h6L46 4" fill="none" stroke="#1d0b2e" stroke-width="10" stroke-linejoin="round"/><path d="M18 4l12 26h6L46 4" fill="none" stroke="#d99a12" stroke-width="4"/><path d="M14 30h36v28H14z" fill="#ffc23d" ${k}/><circle cx="25" cy="41" r="5" fill="#fff3d6" ${k} stroke-width="3"/><path d="M20 53q5-6 10 0M36 40h8M36 48h8" ${t}/>`,
  can: `<path d="M18 18h28v36q-14 7-28 0z" fill="#8fd8ff" ${k}/><path d="M18 18q0-8 14-8t14 8q-14 6-28 0z" fill="#e8edf2" ${k}/><path d="M28 10V5h8v5" fill="#ff2d87" ${k}/><path d="M24 32q8-6 16 0M24 40q8 6 16 0" ${t}/><path d="M22 26v22" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  cert: `<path d="M8 12h48v34H8z" fill="#fff3d6" ${k}/><path d="M17 22h30M22 30h20" ${t}/><circle cx="44" cy="44" r="9" fill="#ff2d87" ${k}/><path d="M39 51l-2 10 7-4 7 4-2-10" fill="#ff2d87" ${k}/>`,
  peach: `<path d="M32 18C14 8 4 24 9 39s17 20 23 16c6 4 18-1 23-16S50 8 32 18z" fill="#ff9d5c" ${k}/><path d="M32 18q-7 18 0 37" ${t}/><path d="M33 17q3-12 17-11-3 12-17 11z" fill="#8dff00" ${k}/><path d="M15 32q1-8 7-9" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M42 36q6-1 8-7" stroke="#ff4d5a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  packet: `<path d="M10 14h44v40H10z" fill="#d9a066" ${k}/><path d="M10 14l22 17 22-17" ${t}/><path d="M18 42h16M18 48h10" ${t}/><circle cx="45" cy="46" r="7" fill="#ffc23d" ${k} stroke-width="3"/>`,
  letter: `<path d="M6 16h52v34H6z" fill="#fff3d6" ${k}/><path d="M6 16l26 20 26-20M6 50l19-19M58 50L39 31" ${t}/><path d="M27 31q5-6 10 0t-5 10q-10-4-5-10z" fill="#ff2d5a" ${k} stroke-width="3"/>`,
  recall: `<path d="M14 6h28l10 10v42H14z" fill="#fff3d6" ${k}/><path d="M42 6v10h10" ${t}/><path d="M21 18h12" stroke="#ff2d5a" stroke-width="6" stroke-linecap="round"/><path d="M21 29h23M21 37h23M21 45h14" ${t}/><path d="M36 53l5-6 5 6z" fill="#ff2d5a" ${k} stroke-width="3"/>`,
  watch: `<path d="M23 20L26 4h12l3 16M23 44l3 16h12l3-16" fill="#6b4a3a" ${k}/><circle cx="32" cy="32" r="16" fill="#e8edf2" ${k}/><path d="M32 23v9l7 4" ${t}/><path d="M48 32h5" ${k}/><path d="M22 28q3-6 8-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  cuff: `<path d="M28 34l14 15" fill="none" stroke="#1d0b2e" stroke-width="13" stroke-linecap="round"/><path d="M28 34l14 15" fill="none" stroke="#d99a12" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="25" r="17" fill="#ffc23d" ${k}/><path d="M31 20q-6-7-12 0t2 11q8 3 10-5h-6" ${t}/><path d="M38 52l10-9" ${k}/>`,
  rucksack: `<path d="M22 14q0-10 10-10t10 10" ${t}/><path d="M14 24q0-13 18-13t18 13v32H14z" fill="#5a8f6a" ${k}/><path d="M20 38h24v18H20z" fill="#79b088" ${k}/><path d="M14 27q18 8 36 0" ${t}/><path d="M28 45h8" ${t}/><path d="M9 32v18h5M55 32v18h-5" ${t}/>`,
  stamp: `<path d="M25 8h14l-2 20 11 7v8H16v-8l11-7z" fill="#a0622d" ${k}/><path d="M13 43h38v7H13z" fill="#ff2d5a" ${k}/><path d="M18 58h28" stroke="#ff2d5a" stroke-width="5" stroke-linecap="round" stroke-dasharray="7 7"/>`,
  glue: `<path d="M27 15l5-11 5 11z" fill="#ff8a1f" ${k}/><path d="M18 24q0-9 9-9h10q9 0 9 9v33H18z" fill="#fff3d6" ${k}/><path d="M18 32h28v14H18z" fill="#6a2cff" ${k}/><path d="M36 6q10 2 9 12" fill="none" stroke="#e8f6ff" stroke-width="5" stroke-linecap="round"/><path d="M25 39h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  flask: `<path d="M26 14V6h12v8" fill="#8a97a5" ${k}/><path d="M14 24q0-10 18-10t18 10v24q0 10-18 10T14 48z" fill="#c3ccd6" ${k}/><path d="M14 33q18 7 36 0v11q-18 7-36 0z" fill="#8c4a2f" ${k}/><path d="M21 22v6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
};
export const itemIcon = (id) => (ITEM[id] ? `<svg class="it" viewBox="0 0 64 64" aria-hidden="true">${ITEM[id]}</svg>` : '');
