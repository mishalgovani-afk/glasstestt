// The post. P(front, where it goes, what's on the back, { red, cross, moving, shape }).
// red = the NIGHTS stamp beats the address. cross = the address that's crossed out. Floors 1 to 40 go up, B1 to B7 go down.
// Fronts stay at four words or fewer: they are read in half a second, on a phone.
const P = (front, goes, back, o = {}) => ({ front, goes, back, shape: 'letter', ...o });
const red = { red: true }, box = { shape: 'box' }, sack = { shape: 'sack', moving: true }, tube = { shape: 'tube' }, x = (cross, o) => ({ cross, ...o });

const plain = [
  P('Floor 12, Accounts', 'up', 'Contains one apology, unsigned'),
  P('B3, Boilers', 'down', '“Please stop singing”'),
  P('Floor 31, Risk', 'up', 'A smaller envelope. Inside that, a smaller one'),
  P('B5, Lost Property', 'down', 'One shoe. Again', box),
  P('Floor 4, Complaints', 'up', 'A complaint about Complaints'),
  P('B1, Car Park', 'down', 'Parking fine for the ambulance'),
  P('B6, Plumbing', 'down', "“It's not water”", tube),
  P('Floor 22, Weather', 'up', 'Request for a nicer Thursday'),
  P('B2, Archive', 'down', "Everything you've ever typed", box),
  P('Floor 9, Birthdays', 'up', 'Forty identical cards. All signed “Sir M”'),
  P('B4, Canteen', 'down', 'Invoice: grey, 200 kg'),
  P('Floor 17, Legal', 'up', 'A single hair, labelled'),
  P('B3, Boilers', 'down', "“He's still singing”"),
  P('Floor 26, Morale', 'up', "Empty. It's meant to be"),
  P('Floor 33, Forecasts', 'up', "Tomorrow's date. “Fine.”"),
  P('B2, Archive', 'down', 'A box of alarm clocks, all stopped', box),
  P('Floor 1, Front Desk', 'up', '“Is my son there? He started Monday”'),
  P('Floor 40, Fresh Air', 'up', 'Warm', tube),
  P('Floor 14, Carpets', 'up', 'A stain, for approval'),
  P('B1, Car Park', 'down', 'Keys. Forty sets. No cars', box),
  P('Floor 8, Meetings', 'up', 'Minutes of a meeting about minutes'),
  P('B4, Canteen', 'down', "“Whose finger is this? It's fine, just asking”"),
  P('Floor 19, Smiles', 'up', 'Before and after. You can’t tell which'),
  P('B6, Plumbing', 'down', '“It has started answering”'),
  P('Floor 28, Pensions', 'up', 'A very short list'),
  P('B5, Lost Property', 'down', 'Has anybody handed in a brother'),
  P('Floor 37, Curtains', 'up', 'Swatches. Black, black, night', tube),
  P('B3, Boilers', 'down', 'Get well soon, from Boilers'),
  P('Floor 6, Forms', 'up', 'A form to ask for forms'),
  P('Floor 23, Trust', 'up', 'Opened, and stuck down again'),
  P('B2, Archive', 'down', 'Do not read. Somebody has'),
  P('Floor 35, Portraits', 'up', 'Wanted: a frame, larger', box),
  P('B1, Car Park', 'down', '“Who keeps sleeping in bay nine?”'),
  P('Floor 11, Tidy Desks', 'up', 'One photograph of children, confiscated'),
  P('B4, Canteen', 'down', 'Best before. That is all it says', box),
  P('Floor 30, Doors', 'up', 'Quote for removing the handles'),
  P('Floor 16, Listening', 'up', "“We hear you.” It's a recording", tube),
  P('B6, Plumbing', 'down', 'A sample. It has settled'),
];
const nights = [
  P('Floor 12, Accounts', 'nights', 'Final reminder', red),
  P('Bay 40, Nights', 'nights', "A child's drawing of a bed"),
  P('B5, Lost Property', 'nights', 'Glasses. Teeth. A ring', { ...red, ...box }),
  P('Anybody, Nights', 'nights', "“Mum's fine. Wake up soon x”"),
  P('Floor 40', 'nights', '“With thanks for your daughter”', red),
  P('Pillows, 200, Nights', 'nights', 'Nappr delivery note. 1 of 45', box),
  P('Bay 12, Nights', 'nights', 'School photo. She has got so tall'),
  P('B3, Boilers', 'nights', 'So that’s who was singing', red),
  P('Floor 9, Birthdays', 'nights', 'Many happy returns', red),
  P('Bay 31, Nights', 'nights', 'A pair of slippers. One size', box),
  P('Floor 28, Pensions', 'nights', 'Returned unopened. Eleven times', red),
  P('Hoses, 40, Nights', 'nights', 'Fits mouth, adult', tube),
  P('B1, Car Park', 'nights', 'Your car has been sold', red),
  P('Bay 7, Nights', 'nights', "“It's a girl”"),
  P('Floor 17, Legal', 'nights', 'He asked too many questions. Three', red),
  P('Blankets, grey, Nights', 'nights', 'Sender: a school', box),
  P('Bay 22, Nights', 'nights', 'The dog waits at the door'),
  P('B4, Canteen', 'nights', 'One less for lunch', red),
];
const twisted = [
  P('B7, Interns', 'down', '“Position filled”', x('Floor 10')),
  P('Floor 38', 'up', 'Menu, with prices scratched off', x('B4')),
  P('A sack. It turns over', 'nights', 'Do not turn over', sack),
  P('Nights', 'nights', 'Same name, new address', x('Pumps')),
  P('B5, Returned', 'down', 'Personal effects', x('Nights', box)),
  P('A box with holes', 'nights', '“Fragile. Dreaming”', { shape: 'box', moving: true }),
  P('Kevin, B7', 'down', 'From his mum. No stamp', x('Kevin, B7')),
  P('Floor 21, Apologies', 'up', '“Sorry.” Then a price', x('B2')),
  P('B6, Plumbing', 'down', 'Try there', x('Floor 6')),
  P('Nights', 'nights', 'She was only covering for somebody', x('Floor 33')),
  P('A sack, snoring', 'nights', 'Weight: one accountant', sack),
  P('Floor 3, Welcome', 'up', 'Welcome pack. Used', x('Nights')),
  P('B1, Car Park', 'down', '“I will wait in the car”', x('Floor 1')),
  P('Nights', 'nights', "“Daddy's new office”", x('Floor 25')),
  P('A parcel. It sighs', 'nights', 'This way up. Please', { shape: 'box', moving: true }),
  P('Floor 40', 'up', 'It was always going there', x('Floor 4')),
  P('B2, Archive', 'down', 'He asked for his old file back', x('Floor 12')),
  P('Floor 29, Mirrors', 'up', 'Broken. Seven of them', x('B5', box)),
  P('A tube. It hums', 'nights', "Mum's song", { shape: 'tube', moving: true }),
  P('B4, Canteen', 'down', 'Leftovers', x('Floor 40', box)),
];
const special = {
  peach: P('Floor 40, Fresh Fruit', 'up', 'One dozen peaches. Count them', { shape: 'box', string: true, story: 'peach' }),
  packet: P('B. Osei, Pumps, B6', 'down', 'It rattles', { string: true, story: 'packet' }),
  recall: P('Floor 13, Safety', 'up', 'Forty thousand copies', { shape: 'bundle', story: 'recall' }),
  letter: P('Brenda, B7', 'down', 'From floor 10. Not sealed very well', { string: true, story: 'letter' }),
};
export const POST = { 1: plain, 2: nights, 3: twisted, special };
// how often each round reaches for its own new pile
const NEW = { 1: 0, 2: 0.45, 3: 0.45 };

const shuffle = (a, rng) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const seen = new Set();             // across rounds, so the same letter isn't funny twice
/** An endless pile for one round: nothing repeats until everything has been out. The first two teach up, then down. */
export function deck(round, rng = Math.random) {
  const piles = [plain, nights, twisted].slice(0, round).map((p) => ({ all: p, q: shuffle(p, rng).sort((a, b) => seen.has(a) - seen.has(b)) }));
  const draw = (p) => { if (!p.q.length) p.q = shuffle(p.all, rng); const c = p.q.shift(); seen.add(c); return { ...c }; };
  const first = round === 1 ? [plain[0], plain[1]] : round === 2 ? [nights[0]] : [twisted[0], twisted[2]];
  first.forEach((f) => { seen.add(f); piles.forEach((p) => { p.q = p.q.filter((c) => c !== f); }); });
  let last = null;
  return {
    next() {
      if (first.length) return { ...(last = first.shift()) };
      const r = rng(), i = round === 1 ? 0 : r < NEW[round] ? round - 1 : round === 3 && r < 0.7 ? 1 : 0;
      let c = draw(piles[i]); if (c.front === last?.front) c = draw(piles[i]);
      return (last = c);
    },
    special: (id) => ({ ...special[id] }),
  };
}
