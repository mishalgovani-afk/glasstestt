// What fits in the bag. Numbers are dollars; `sell` is what Dolores pays, scrap at midnight is half of that.
// worn: works only on you. small: fits the shoe. hot: trouble in a search. use: the word on the button (what it does is in js/sim/kit.js).
const I = (id, name, tag, o = {}) => [id, { id, name, tag, buy: 0, sell: 0, worn: false, small: false, hot: false, use: null, ...o }];
export const ITEMS = Object.fromEntries([
  I('sandwich', 'Egg sandwich', 'Not yours. Eat it, and the next belt runs slower.', { use: 'Eat' }),
  I('thumb', 'Rubber thumb', 'Wear it. Post leaves your hand quicker.', { buy: 8, sell: 3, worn: true }),
  I('glasses', 'Reading glasses', 'Wear them. The right mouth glows on the tricky ones.', { buy: 25, sell: 10, worn: true }),
  I('lanyard', 'Gold lanyard', "Wear it. Clout +15, and you can trade $60. You're not staff.", { buy: 45, sell: 25, worn: true, hot: true }),
  I('can', 'Can of air', 'Batch 309. Open it at the belt: fifteen slow seconds.', { buy: 20, sell: 8 }),
  I('cert', 'Certificate of Excellence', 'On the back it says: This does nothing.', { buy: 30, sell: 1 }),
  I('peach', 'Peach', "Floor forty's. It has been counted.", { sell: 40, hot: true, use: 'Eat' }),
  I('packet', "Somebody's pay packet", 'B. Osei, Pumps. It rattles.', { small: true, hot: true, use: 'Open' }),
  I('letter', 'Letter for Brenda', 'From floor ten. Dated Friday.', { small: true, hot: true }),
  I('recall', 'Recall letter', 'Batch 309. Some customers have heard somebody.', { small: true, hot: true }),
  I('watch', "Eddie's watch", 'Cheap. It has an alarm. 309 is scratched on the back.', { small: true, hot: true }),
  I('cuff', 'Gold cufflink', 'He has the other one.', { sell: 60, small: true, hot: true }),
  I('rucksack', "Daniel's rucksack", 'Two more pockets. DANIEL, sewn in, by somebody who could sew.', { buy: 20 }),
  I('stamp', 'Nights stamp', "One use, before the last belt. Kevin's pile.", { buy: 30, sell: 15, small: true, hot: true }),
  I('glue', 'Glue', 'For when something ought to stay put. One use, before the last belt.', { buy: 10, sell: 4, hot: true }),
  I('flask', 'Hip flask', 'Steadies your hand. Or somebody else can have it.', { buy: 15, sell: 6 }),
]);
export const SHOPS = {
  hatch: { title: 'Perks', note: 'No refunds.', goods: ['thumb', 'glasses', 'lanyard', 'can', 'cert'], buys: 0, leave: 'Back to work' },
  coat: { title: 'The coat', note: 'Cash. She buys, too.', goods: ['rucksack', 'stamp', 'glue', 'flask'], buys: 1, leave: 'Leave the coat' },
  scrap: { title: 'Scrap', note: 'Midnight prices.', goods: [], buys: 0.5, leave: "That's everything" },
};
