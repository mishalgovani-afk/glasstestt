// Chapter 1: Basement B7 to the first desk. The opening of a long climb to Gorge's chair, never the end of the game. LINES = every spoken word (id = assets/vo/<id>.mp3). ACT1 = the beats.
const L = (id, who, mood, text) => ({ id, who, text, mood });

export const LINES = [
  L('d01', 'dolores', 'neutral', "Basement seven. Mind the gap. It's the one between our salaries and theirs."),
  L('shift_lift1', 'dolores', 'neutral', "One paid desk upstairs. Last manager got fired over those nine thousand layoffs."),
  L('shift_lift2', 'dolores', 'sad', "My boy Kevin wants that desk too. Be decent to him. He's terrible at this."),
  L('b01', 'brenda', 'happy', "Welcome to the family! I'm Brenda, Chief of Vibes. Hugs are tracked."),
  L('b02', 'brenda', 'smug', "Here's your contract. It's a living document. It feeds on you."),
  L('shift_offer', 'brenda', 'happy', "Sell Gorge an air plan. Survive the inquiry. Get paid."),
  L('b10', 'brenda', 'happy', "No questions! I love that. And that's the kidney clause sorted, too."),
  L('b11', 'brenda', 'shock', "Oh. You're reading it. With your eyes."),
  L('b12', 'narrator', 'neutral', 'Clause three hundred and nine: any intern who takes the blame becomes, legally, management.'),
  L('b13', 'brenda', 'angry', "Money? We don't say the M word here. We say 'journey'."),
  L('b14', 'brenda', 'smug', "Fine. Forty dollars. And I'm putting 'difficult' in your file."),
  L('b15', 'brenda', 'happy', 'You froze, so I signed it for you! I do a lovely you.'),
  L('shift_intro', 'kevin', 'happy', "Hi, I'm Kevin. Mum said to watch out for you. I think she meant kindly."),
  L('k05', 'kevin', 'happy', 'I stayed up all night on this deck. It saves nine thousand jobs.'),
  L('shift_valves', 'kevin', 'scared', "Gorge fired the valve crew. Breathe Plus is selling yesterday's air."),
  L('shift_nights', 'kevin', 'sad', "Mum worked nights there. She still sets two alarms."),
  L('shift_nine', 'kevin', 'neutral', "Slide nine. Reactivate their badges. Full tanks by supper."),
  L('k06', 'kevin', 'scared', "Could you print it for me? I'd go, but the printer can smell hope."),
  L('k10', 'narrator', 'neutral', 'You change one word in the whole deck. The word is Kevin.'),
  L('k11', 'kevin', 'happy', "You fixed slide nine! Nobody's ever fixed my slide nine. I'm telling my mum."),
  L('shift_credit', 'kevin', 'shock', "You left my name on it? Even Mum puts hers first."),
  L('shift_jam', 'narrator', 'neutral', "The printer coughs up a signed order. Then it asks you to clear its memory."),
  L('shift_order', 'narrator', 'neutral', "\u201cDisable nine thousand badges immediately. Keep billing for air.\u201d Signed, Brenda Vile."),
  L('shift_cost', 'narrator', 'neutral', "Lost your evidence? A certified printer audit costs $125."),
  L('m11', 'narrator', 'neutral', "You send it to every journalist in the country. Both of them."),
  L('shift_copy', 'narrator', 'neutral', "You slip it into your shoe. Ten seconds into trading, the reserve gauge goes public."),
  L('m12', 'narrator', 'neutral', "The shredder's little screen says: thank you, valued accomplice."),
  L('shift_cover', 'brenda', 'happy', "No order, no layoffs! I'll tell the market we invented self-filling tanks."),
  L('shift_leak', 'hr9000', 'neutral', "Both newspapers printed Brenda's signature. One of them got it the right way up."),
  L('shift_private', 'hr9000', 'smug', "Trading Breathe Plus before the gauge goes public will disqualify your copy. We timestamp everything."),
  L('h01', 'hr9000', 'happy', "Hello, employee! Congratulations on your extremely well-timed trade. The doors are locked."),
  L('shift_taint', 'hr9000', 'happy', "Evidence disqualified. Buy an audit. You’re free to go once you take this coffee."),
  L('shift_clean', 'hr9000', 'neutral', "No early air trades. Your copy is admissible. Please remove the shoe."),
  L('h03', 'hr9000', 'neutral', 'Your left kidney tells us you seem tense.'),
  L('h04', 'hr9000', 'shock', 'You read your contract. This has never happened. We are shortening the alphabet.'),
  L('h05', 'hr9000', 'neutral', "Your file says 'difficult'. It says it forty times. Once per dollar."),
  L('h06', 'hr9000', 'smug', "Your signature is identical to Brenda's. How nice for you both."),
  L('shift_file', 'hr9000', 'smug', "Slide nine is in the inquiry file. We scan everything. Even the staples."),
  L('shift_ride', 'hr9000', 'happy', "Gorge only sees the coffee courier. Here’s your appointment. Careful, it’s hot."),
  L('shift_shots', 'hr9000', 'neutral', "Deliver eleven shots for twenty Clout. Thirty lets you sell the plant."),
  L('g01', 'gorge', 'happy', 'Ah! A small asset, in my lift! You have forty floors to amuse me.'),
  L('shift_full', 'gorge', 'happy', "All that coffee and a steady hand. Pick a department. I'll sack the trembly ones."),
  L('shift_spill', 'gorge', 'angry', "My latte's on your shirt. Come closer. I'm going to need a straw."),
  L('shift_empty', 'gorge', 'sad', "A cup of air. I believe we already sell this."),
  L('shift_nod', 'gorge', 'neutral', "You have my attention. It costs considerably more than yours."),
  L('shift_recall', 'gorge', 'happy', "Badges back on! Nine thousand salaries. Tell the shareholders to breathe into a bag."),
  L('g13', 'gorge', 'happy', "We're out of air? Marvellous! Triple the price, and tell them to inhale less!"),
  L('shift_sell', 'gorge', 'smug', "Sell the plant to the crew for a dollar? Fine. Charge them two for the pen."),
  L('g16', 'gorge', 'smug', 'Forty floors of silence. Finally, somebody who understands leadership.'),
  L('shift_payroll', 'dolores', 'neutral', "Watch Gorge shares fall. Wall Street just discovered wages."),
  L('shift_hike', 'dolores', 'angry', "They'll cheer the price hike. Then the taps run dry."),
  L('shift_buyout', 'dolores', 'happy', "Losing the plant hurts. Losing its debts helps. Give the accountants a minute to notice."),
  L('shift_cashout', 'dolores', 'neutral', "I’ll cash you out at the bell. Remember, $125 buys proof."),
  L('shift_back', 'dolores', 'happy', "Listen. Nine thousand badges going green. Sounds like rain on a tin roof."),
  L('shift_owners', 'dolores', 'happy', "My badge says \u201cOwner.\u201d I tried it twice. Just in case the first one was a typo."),
  L('shift_dry', 'dolores', 'sad', "Still red. All nine thousand. Kevin's filling freezer bags with air for the neighbours."),
  L('shift_loss', 'gorge', 'angry', "My payroll grew nine thousand heads. Who locked them out in the first place?"),
  L('shift_fine', 'gorge', 'angry', "They fined me for selling empty lungs! Who shut the valves?"),
  L('shift_deed', 'gorge', 'angry', "I just paid two dollars to breathe in my own lift. Who started this?"),
  L('f02', 'brenda', 'happy', "We're a family, Sir Maximilian. So let's pick a child."),
  L('f03', 'kevin', 'sad', "Hang on. That's my deck. With your name on it."),
  L('f04', 'kevin', 'scared', "Whatever happens, I'm with you. I brought both our coats."),
  L('shift_alone', 'kevin', 'scared', "I wrote the plan. I didn't lock anybody out. There's a difference, right?"),
  L('shift_expose', 'kevin', 'angry', "You forged my slides. I kept the original. Want to compare signatures?"),
  L('f11', 'kevin', 'sad', 'But... you fixed slide nine.'),
  L('f10', 'kevin', 'sad', 'Oh. Okay. Can I still come to the leaving party?'),
  L('f13', 'brenda', 'shock', "Me? I'm vibes! You can't fire vibes!"),
  L('f14', 'gorge', 'angry', 'Vibes are down eleven percent. Goodbye, Brenda.'),
  L('shift_receipt', 'hr9000', 'happy', "Audit complete. Brenda's signature survived in the printer memory. Your $125 did not."),
  L('f20', 'gorge', 'shock', 'Clause three hundred and nine? Somebody READ it? Curses. Welcome to management.'),
  L('shift_defend', 'kevin', 'angry', "We wrote it together. You don't get to take the fall alone. Here's my carbon copy."),
  L('shift_backstop', 'gorge', 'shock', "Two volunteers? I only budgeted for one. You with the coffee, take the desk."),
  L('f19', 'gorge', 'happy', 'A volunteer! Security, be gentle. Actually, no, be quick.'),
  L('shift_default', 'hr9000', 'neutral', "No name supplied. We used the one on your lanyard."),
  L('e01', 'gorge', 'happy', "Congratulations, asset. You're promoted. It comes with a window. Don't open it."),
  L('e02', 'gorge', 'smug', 'Congratulations, asset. You are now a cautionary tale. Take the box. Leave the stapler.'),
  L('e10', 'dolores', 'neutral', 'Going up, kid. Careful. The last shark on two is what they serve on three.'),
  L('shift_kind', 'dolores', 'happy', "Kevin saved you a seat. I saved you a key. Try it on the roof."),
  L('shift_paper', 'dolores', 'smug', "They made you management on paper. Don't get wet."),
  L('shift_b8', 'dolores', 'neutral', "Going down. There's a floor under seven. Nobody watches it. That's what I'd call a head start."),
  L('climb_chair', 'dolores', 'smug', "Gorge started in this basement, too. Somebody else had the chair back then. Think about it."),
];

const event = (at, sym, pct, text) => ({
  at, shock: [sym, pct, 5], news: { sym, text, tone: pct > 0 ? 'good' : 'bad' },
});

const airMarket = {
  seconds: 29, focus: 'AIRR', tutorial: true, title: 'The air report',
  goal: ({ flags: f }) => ({
    leak: 'Order public. AIRR is falling. A PUT bets on a drop.',
    pocket: 'Gauge public in 10s. Trade AIRR early and lose your proof.',
    shred: 'Brenda promises free refills. Will AIRR rise?',
  })[f.memo],
  events({ flags: f }) {
    if (f.memo === 'shred') return [event(1, 'AIRR', 32, 'Automatic tanks! AIRR cuts labour costs to zero')];
    if (f.memo === 'leak') return [event(0, 'AIRR', -42, 'Signed order reveals Breathe+ has no valve crew')];
    return [{ ...event(10, 'AIRR', -54, 'Reserve gauge hits empty. AIRR blames gauge'), public: true }];
  },
  after({ result, flags }) {
    if (flags.memo !== 'pocket') return {};
    const caught = result.entries.some(e => e.sym === 'AIRR' && e.t < result.publicAt - 1e-9 && e.type !== 'settle');
    return caught ? { stats: { heat: 60 }, say: ['h01', 'shift_taint'] } : { say: ['shift_clean'] };
  },
};

const closingBell = {
  seconds: 29, focus: 'GORG', title: 'Closing bell',
  goal: ({ flags: f }) => ({
    deck: 'Nine thousand salaries. A PUT bets against GORG.',
    coop: 'Plant sold. Watch for the debt write-off.',
    air: 'Higher prices first. Then the fines hit.',
  })[f.pitch],
  events: ({ flags: f }) => ({
    deck: [event(3, 'GORG', -32, 'Recall signed. Nine thousand salaries back on the books')],
    coop: [event(2, 'GORG', -23, 'Gorge sells plant for $1'), event(15, 'GORG', 46, 'Crew assumes plant debt. Gorge buys back his pen')],
    air: [event(2, 'GORG', 27, 'Gorge triples air prices'), event(14, 'GORG', -61, 'Tanks empty. Regulator fines Gorge per lung')],
  })[f.pitch],
  after: () => ({}),
};

const proof = s => s.flags.memo !== 'shred' && s.state.heat < 50;
const partner = s => s.flags.deck === 'improve' && s.flags.pitch !== 'air';
const thief = s => s.flags.deck === 'steal';
const protectedByClause = s => s.flags.contract === 'read';
const rescue = s => s.flags.pitch !== 'air';
function promoted(s) {
  if (!rescue(s) || thief(s)) return 'shark';
  return s.state.soul >= 50 && s.state.heat < 50 ? 'saint' : 'ghost';
}
const evidence = {
  say: ['f13', 'f14'], outcome: s => ({ ending: promoted(s) }),
};
// Keep the crew's fate on the review even if the player loses the desk.
function review(text) {
  return ({ flags: f, state }) => (typeof text === 'function' ? text(f, state) : text) + ' ' + ({
    deck: 'All 9,000 clock in tonight.',
    coop: 'The 9,000 now own the plant.',
    air: 'All 9,000 badges are still red.',
  })[f.pitch];
}
const defaultHike = { flags: { pitch: 'air' }, stats: { soul: -20 } };

export const ACT1 = {
  chapter: 1, next: 'Next, chapter 2. Gorge is still in the chair you want.',
  outro: ['climb_chair'], // every outcome keeps climbing
  beats: [
    { id: 'lift', scene: 'elevator-down', say: ['d01', 'shift_lift1', 'shift_lift2'] },
    {
      id: 'contract', scene: 'basement', say: ['b01', 'shift_offer', 'b02'],
      prompt: 'One paid job. Your terms?', seconds: 0,
      options: [
        { id: 'sign', label: 'Sign on the dotted organ', hint: 'Gain 15 Clout. Skip the small print.',
          flags: { contract: 'sign' }, stats: { clout: 15, soul: -5 }, say: ['b10'], recap: 'Traded a kidney for 15 Clout' },
        { id: 'read', label: 'Read all four hundred pages', hint: 'Find out who can take the blame.',
          flags: { contract: 'read' }, say: ['b11', 'b12'], recap: 'Found the management loophole in clause 309' },
        { id: 'haggle', label: 'Ask for an advance', hint: '$40 now. Brenda keeps a file.',
          flags: { contract: 'haggle' }, cash: 40, say: ['b13', 'b14'], recap: 'Got $40 out of Brenda' },
      ],
      timeout: { flags: { contract: 'proxy' }, say: ['b15'], recap: 'Let Brenda sign for you' },
    },
    {
      id: 'slides', say: ['shift_intro', 'k05', 'shift_valves', 'shift_nights', 'shift_nine', 'k06'],
      prompt: 'Whose name goes on slide nine?', seconds: 0,
      options: [
        { id: 'improve', label: 'Fix it together', hint: 'Share credit. Gain a witness.',
          flags: { deck: 'improve' }, stats: { clout: 5, soul: 12 }, say: ['k11'], recap: 'Co-wrote the recall with Kevin' },
        { id: 'steal', label: 'Replace Kevin’s name', hint: 'Gain 15 Clout. Leave a paper trail.',
          flags: { deck: 'steal' }, stats: { clout: 15, soul: -20 }, say: ['k10'], recap: 'Forged the cover sheet' },
        { id: 'credit', label: 'Print it as written', hint: 'Kevin gets sole credit for the plan.',
          flags: { deck: 'credit' }, stats: { soul: 9 }, say: ['shift_credit'], recap: 'Kept Kevin’s name on the plan' },
      ],
      timeout: { flags: { deck: 'credit' }, say: ['shift_credit'], recap: 'Left the original untouched' },
    },
    {
      id: 'memo', scene: 'printer', actor: null, say: ['shift_jam', 'shift_order', 'shift_cost'],
      prompt: 'Brenda signed the lockout.', seconds: 0,
      options: [
        { id: 'leak', label: 'Call the papers', hint: 'Public proof. No head start trading.',
          flags: { memo: 'leak' }, stats: { soul: 8 }, say: ['m11', 'shift_leak'], recap: 'Published the lockout order' },
        { id: 'pocket', label: 'Keep a signed copy', hint: 'Trade early or keep usable proof.',
          flags: { memo: 'pocket' }, say: ['shift_copy', 'shift_private'], recap: 'Tucked the order into your shoe' },
        { id: 'shred', label: 'Feed the shredder', hint: 'Gain 10 Clout. Destroy your proof.',
          flags: { memo: 'shred' }, stats: { clout: 10, soul: -12 }, say: ['m12', 'shift_cover'], recap: 'Covered up the lockout' },
      ],
      timeout: { flags: { memo: 'shred' }, say: ['shift_cover'], recap: 'Let Brenda bury the order' },
    },
    { id: 'airReport', actor: null, trade: airMarket },
    {
      id: 'courier', scene: 'hr',
      say: [s => ({ sign: 'h03', read: 'h04', haggle: 'h05', proxy: 'h06' })[s.flags.contract], 'shift_file', 'shift_ride', 'shift_shots'],
    },
    {
      id: 'pitch', scene: 'elevator-gorge', minigame: 'beforePitch',
      say: ['g01', ({ flags: f }) => f.coffee === null ? 'shift_nod' : f.coffee === 0 ? 'shift_empty' : f.coffee >= 14 ? 'shift_full' : 'shift_spill'],
      prompt: s => 'The tanks are running out. ' + s.state.clout + ' Clout.',
      seconds: 0,
      options: [
        { id: 'deck', label: s => thief(s) ? 'Pitch “my” recall' : partner(s) ? 'Pitch our recall' : 'Pitch Kevin’s recall',
          hint: 'Rehire everyone. GORG pays the wages.', flags: { pitch: 'deck' }, stats: { soul: 8 },
          say: ['shift_recall'], recap: 'Put all 9,000 back on payroll' },
        { id: 'air', label: 'Triple the price of air', hint: 'Keep the crew locked out. Expect fines.',
          ...defaultHike, say: ['g13'], recap: 'Tripled prices on the last tank' },
        { id: 'coop', label: 'Sell to the workers', hint: 'Spend 30 Clout. Crew owns the plant.',
          open: s => s.state.clout >= 30, lockedHint: 'Needs 30 Clout from choices and coffee.',
          flags: { pitch: 'coop' }, stats: { clout: -30, soul: 15 }, say: ['shift_sell'], recap: 'Handed the plant to its crew' },
      ],
      timeout: { ...defaultHike, say: ['g16', 'g13'], recap: 'Let Gorge set the price' },
    },
    {
      id: 'bell', scene: 'trading-floor', floor: '33',
      say: [s => ({ deck: 'shift_payroll', air: 'shift_hike', coop: 'shift_buyout' })[s.flags.pitch], 'shift_cashout'],
      trade: closingBell,
    },
    {
      id: 'inquiry', scene: 'boardroom', floor: 'PH', cashOut: true,
      say: [s => ({ deck: 'shift_back', air: 'shift_dry', coop: 'shift_owners' })[s.flags.pitch],
        s => ({ deck: 'shift_loss', air: 'shift_fine', coop: 'shift_deed' })[s.flags.pitch],
        'f02', s => thief(s) ? 'f03' : partner(s) ? 'f04' : 'shift_alone'],
      prompt: 'Who answers for the lockout?', seconds: 0,
      options: [
        { id: 'brenda', label: 'Show Brenda’s signature', hint: 'Prove she ordered the lockout.',
          open: proof, lockedHint: s => s.state.heat >= 50 ? 'Early trading disqualified your evidence.' : 'The original went through the shredder.',
          ...evidence, recap: 'Produced Brenda’s signed order' },
        { id: 'kevin', label: 'Pin it on Kevin', hint: s => thief(s) ? 'He kept the original slides.' : 'He loses his job. You climb.',
          flags: { framed: true }, stats: { soul: -30 }, say: s => thief(s) ? 'shift_expose' : partner(s) ? ['f11', 'f10'] : 'f10',
          outcome: s => ({ ending: thief(s) ? 'scapegoat' : 'shark' }), recap: 'Pointed at Kevin' },
        { id: 'me', label: s => protectedByClause(s) ? 'Invoke clause 309' : 'Take the blame',
          hint: s => protectedByClause(s) ? 'Liability comes with a management job.' : partner(s) ? 'Kevin has your back.' : 'No protection. Lose the desk.',
          say: s => protectedByClause(s) ? 'f20' : partner(s) ? ['shift_defend', 'shift_backstop'] : 'f19',
          outcome: s => ({ ending: protectedByClause(s) || partner(s) ? promoted(s) : 'scapegoat' }), recap: 'Accepted liability for the lockout' },
        { id: 'audit', label: 'Buy an independent audit', hint: 'Spend $125 to recover verified proof.',
          open: s => s.book.cash >= 125, lockedHint: 'Needs $125 after the closing bell.',
          ...evidence, cash: -125, say: ['shift_receipt', 'f13', 'f14'], recap: 'Spent $125 to recover the printer log' },
      ],
      timeout: { say: ['shift_default'], outcome: { ending: 'scapegoat' }, recap: 'Let HR fill in the blank' },
    },
  ],
  rank: (_, ending) => ({ shark: 'Head of Cuts', ghost: 'Acting Liability', saint: 'Shift Manager', scapegoat: 'Intern, Basement 8' })[ending],
  endings: {
    shark: { title: 'The Shark', say: ['e01', 'e10'], verdict: review(f => f.framed
      ? 'Kevin cleared his locker. You got the desk.'
      : f.deck === 'steal' ? 'Kevin wrote the plan. Your name is on the payroll.' : 'You sold the last breath at triple price. Gorge hired you.'),
      cliffhanger: 'Your first assignment is to find someone cheaper than you.' },
    saint: { title: 'The Saint', say: ['e01', 'shift_kind'], verdict: review('You got a salary. Payroll calls it a rounding error.'),
      cliffhanger: 'Up on the roof, nine thousand people are waiting to vote on your raise.' },
    ghost: { title: 'The Ghost', say: ['e01', 'shift_paper'], verdict: review((f, state) => state.heat >= 50
      ? 'HR flagged your trades. Your salary comes in an unmarked envelope.'
      : 'Under 50 Soul. HR pays you off the books.'),
      cliffhanger: 'The next envelope has a key to an office missing from the floor plan.' },
    scapegoat: { title: 'The Scapegoat', say: ['e02', 'shift_b8'], verdict: review(f => f.framed
      ? 'Kevin proved the forgery. He gets the desk. You get its box, and basement eight.'
      : 'You took the fall. Kevin gets the desk. You get its box, and basement eight.'),
      cliffhanger: 'Someone has punched air holes in the lid. From the inside.' },
  },
};
