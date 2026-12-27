// The four tickers. `price` = opening price, `vol` = noise per 0.2 s tick (log units), `headlines` = idle chatter.
export const TICKERS = {
  GORG: {
    sym: 'GORG', name: 'OmniGorge', blurb: 'Your employer. Follows its CEO\'s stomach.', color: '#ffb52e', price: 142, vol: 0.0048,
    headlines: ['OmniGorge acquires the letter O', 'Gorge skips lunch, analysts evacuated', 'OmniGorge beats forecast, then forecaster'],
  },
  AIRR: {
    sym: 'AIRR', name: 'Breathe+', blurb: 'Subscription air. Scandal-prone.', color: '#3fe0ff', price: 64, vol: 0.0056,
    headlines: ['Breathe+ adds second lung to family plan', 'Sighing moved to premium tier', 'Regulator holds breath, is billed'],
  },
  NAPP: {
    sym: 'NAPP', name: 'Nappr', blurb: 'Sleep as a service. Mostly hype.', color: '#b66bff', price: 23, vol: 0.0064,
    headlines: ['Nappr unveils pillow, calls it a platform', 'Nappr CEO asleep, shares calm', 'Dreams now carry six-second adverts'],
  },
  DOOM: {
    sym: 'DOOM', name: 'Doomscroll Media', blurb: 'Rises when things go wrong.', color: '#ff3d7f', price: 31, vol: 0.0056,
    headlines: ['Everything fine, Doomscroll shares slump', 'Study: you should be worried, tap for why', 'Doomscroll hires asteroid as columnist'],
  },
};
export const SYMS = Object.keys(TICKERS);
