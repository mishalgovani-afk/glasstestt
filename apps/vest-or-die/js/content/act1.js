// Chapter 1: Basement B7 to the first desk. The opening of a long climb to Gorge's chair, never the end of the game. LINES = every spoken word (id = assets/vo/<id>.mp3). ACT1 = the beats.
const L = (id, who, mood, text) => ({ id, who, text, mood });

export const LINES = [
  L('d01', 'dolores', 'neutral', "Basement seven. Breathe slow. They meter the air down here, and you're already in debt."),
  L('shift_lift1', 'dolores', 'neutral', "One paid desk upstairs. The last bastard left through the window. That window doesn't open."),
  L('shift_lift2', 'dolores', 'angry', "My Kevin's going for it too. If it comes down to you or him, love, it's you."),
  L('b01', 'brenda', 'happy', "Fresh meat! I'm Brenda. I'm lovely. Ask the last four interns. Oh. You can't."),
  L('b02', 'brenda', 'smug', "Sign here. It makes you Head of Safety. Backdated to last Tuesday. Don't ask what happened Tuesday."),
  L('shift_offer', 'brenda', 'smug', "There's an inquiry tonight. The board wants a name. If you last, you get his desk."),
  L('b10', 'brenda', 'happy', "Didn't read a fucking word. Perfect. You're now responsible for everything I did."),
  L('b11', 'brenda', 'shock', "Are you reading it? Nobody reads it. Stop reading it, you little shit."),
  L('b12', 'narrator', 'neutral', "Clause three hundred and nine. Whoever accepts the blame becomes management. Management cannot be prosecuted."),
  L('b13', 'brenda', 'angry', "Money? I've got nine thousand people screaming down a pipe, and you want money?"),
  L('b14', 'brenda', 'smug', "Forty dollars. That's what you cost. I've paid more for a sandwich I didn't eat."),
  L('b15', 'brenda', 'happy', "Cat got your tongue? I'll sign it for you. I did the last one's, too."),
  L('shift_intro', 'kevin', 'scared', "You're the other one. Kevin. Sorry, I haven't slept. I can hear them in the pipes."),
  L('k05', 'kevin', 'scared', "Tuesday, Gorge sacked the valve crew. Nine thousand of them. He killed their badges mid-shift."),
  L('shift_valves', 'kevin', 'scared', "The badges open the doors. They're still down there. There's no fucking air."),
  L('shift_nights', 'kevin', 'sad', "My dad's on that crew. He taps the pipe so I know. Every ten minutes."),
  L('shift_nine', 'kevin', 'neutral', "Slide nine turns the badges back on. That's it. One switch. Somebody just has to say yes."),
  L('k06', 'kevin', 'sad', "Print it for me? They took my badge. I keep asking people to let them out."),
  L('k10', 'narrator', 'neutral', "You change one word in the deck. The word is Kevin. The pipe taps twice."),
  L('k11', 'kevin', 'sad', "You'd put your name next to mine? Nobody does that here. Thank you. Fuck. Thank you."),
  L('shift_credit', 'kevin', 'scared', "You kept my name on it? Then they'll know exactly who to come for."),
  L('shift_jam', 'narrator', 'neutral', "The printer's warm. It has been printing death certificates since Tuesday. One page isn't a certificate."),
  L('shift_order', 'narrator', 'neutral', "\u201cKill the badges. Leave the doors shut. Keep billing them for the air.\u201d Signed, Brenda Vile."),
  L('shift_cost', 'narrator', 'neutral', "Under it, four hundred and twelve names. The cause of death is already typed in. Resigned."),
  L('m11', 'narrator', 'neutral', "You send it to the papers. They print it on page nine, under an advert for air."),
  L('shift_copy', 'narrator', 'neutral', "You fold it into your shoe. Ten seconds into trading, the death toll goes public."),
  L('m12', 'narrator', 'neutral', "The names go in last. The shredder jams on one. You push it through with your thumb."),
  L('shift_cover', 'brenda', 'happy', "Good dog. Nobody died. I'll tell the market the tanks fill themselves now."),
  L('shift_leak', 'hr9000', 'neutral', "Somebody talked. We are interviewing everyone's families. Thank you for your patience."),
  L('shift_private', 'hr9000', 'smug', "If you trade Breathe Plus before then, we'll know. Your copy becomes evidence against you."),
  L('h01', 'hr9000', 'happy', "Hello, employee. You bet on the bodies before we'd finished counting them. The door is locked."),
  L('shift_taint', 'hr9000', 'happy', "Your evidence is now a confession. Only a paid audit can clean it. Stop crying, please."),
  L('shift_clean', 'hr9000', 'neutral', "You watched them die and didn't make a cent. We've marked you down as unstable."),
  L('h03', 'hr9000', 'neutral', "You signed without reading. There was a kidney clause. We've booked you in for Thursday."),
  L('h04', 'hr9000', 'smug', "You read the contract. We've read your medical file. Now we both know things."),
  L('h05', 'hr9000', 'neutral', "Forty dollars. Brenda told everyone. They've agreed to stop sitting with you."),
  L('h06', 'hr9000', 'smug', "You let Brenda sign for you. So did the last one. He's still in the lobby. Mostly."),
  L('shift_file', 'hr9000', 'smug', "Slide nine is in the inquiry file. We know whose name is on it."),
  L('shift_ride', 'hr9000', 'happy', "Take Gorge his coffee. He only speaks to people who are carrying something."),
  L('shift_shots', 'hr9000', 'neutral', "Spill it and he'll remember. Twenty Clout if you don't. Thirty, and he'll sell you the plant."),
  L('g01', 'gorge', 'smug', "You smell of basement. Stand there. You've got forty floors, then I forget you were alive."),
  L('shift_full', 'gorge', 'happy', "Not a drop spilled. Frightened people have such lovely steady hands. Talk."),
  L('shift_spill', 'gorge', 'angry', "That's on my shoe. I've buried men for less, and billed their wives. Talk."),
  L('shift_empty', 'gorge', 'angry', "An empty fucking cup. The last one who did that is holding up the car park."),
  L('shift_nod', 'gorge', 'neutral', "Talk. I can hear tapping in the walls, and it's giving me a headache."),
  L('shift_recall', 'gorge', 'angry', "Fine. Open the doors. Dock them for Tuesday. And sack the prick who's been tapping."),
  L('g13', 'gorge', 'happy', "They're running out? Then triple the price! Jesus, kid. Look at that. Goosebumps."),
  L('shift_sell', 'gorge', 'smug', "Sell them the plant? And the debts? And the bodies? Oh, you are a nasty piece of work."),
  L('g16', 'gorge', 'smug', "Forty floors, and not one word. That's how the last lot died, too."),
  L('shift_payroll', 'dolores', 'neutral', "The doors are opening. Living workers cost money, so Gorge drops. I bet on it Monday."),
  L('shift_hike', 'dolores', 'angry', "They'll cheer the price, then the bodies start to smell. I've been betting on that since Monday."),
  L('shift_buyout', 'dolores', 'neutral', "First it drops. Then they see he's dumped the debts. I've had my money down since Monday."),
  L('shift_cashout', 'dolores', 'sad', "I knew about the sackings. Nobody told me about the doors. Don't look at me. Trade."),
  L('shift_back', 'dolores', 'sad', "They walked out grey. I stood at the gate till it was empty. He didn't come."),
  L('shift_owners', 'dolores', 'sad', "They own it now. They've got to buy their own body bags. My husband's in number nine."),
  L('shift_dry', 'dolores', 'sad', "The tapping stopped at four o'clock. Kevin's still got his ear on the pipe."),
  L('shift_loss', 'gorge', 'angry', "Four hundred dead, and the shares are down. One of those things matters. Who do I hang?"),
  L('shift_fine', 'gorge', 'angry', "Nine thousand dead! Do you know what that does to a brand? Somebody's going to fucking hang."),
  L('shift_deed', 'gorge', 'angry', "I'm down a whole plant, and there are widows in my lobby. Whose fault is this?"),
  L('f02', 'brenda', 'happy', "It was the Head of Safety, Sir Maximilian. It's in writing. Since last Tuesday."),
  L('f03', 'kevin', 'angry', "That's my plan. That's my dad's shift on slide nine. You cut my name out?"),
  L('f04', 'kevin', 'sad', "My dad's dead. I don't care what they do to me. I'll say whatever you need."),
  L('shift_alone', 'kevin', 'sad', "I asked everyone. I asked every single person in this building to open a fucking door."),
  L('shift_expose', 'kevin', 'angry', "I've got the original, you piece of shit. Dad's name's on it. So's mine. Read it out."),
  L('f11', 'kevin', 'sad', "But you put your name next to mine."),
  L('f10', 'kevin', 'scared', "No. No, please. My mum's only got me. Please. Tell them. Tell them I didn't."),
  L('f13', 'brenda', 'shock', "He told me to! He fucking told me to! Ask him! I've got a little girl!"),
  L('f14', 'gorge', 'neutral', "Never seen her before. Open the floor. And somebody shut her up."),
  L('shift_receipt', 'hr9000', 'happy', "Audit complete. The printer remembers Brenda's signature, and every name. Would you like them alphabetical?"),
  L('f20', 'gorge', 'shock', "Three hundred and nine? You clever little fucker. That makes you management. Kill who you like."),
  L('shift_defend', 'kevin', 'angry', "No! I sat outside that door for two days. If you want somebody, have me, you fat prick."),
  L('shift_backstop', 'gorge', 'smug', "How sweet. Take the loud one away. You, with the coffee. You can have the desk."),
  L('f19', 'gorge', 'happy', "It volunteered! God, I love interns. Hold its arms. Not the face. There are photographers."),
  L('shift_default', 'hr9000', 'neutral', "Nobody spoke. We have used the name on your lanyard. It was already typed."),
  L('e01', 'gorge', 'happy', "Here's your desk. It's still warm. There are nail marks underneath. Don't mind those."),
  L('e02', 'gorge', 'smug', "Scrape that up and put it in basement eight. If it's still breathing, charge it."),
  L('e10', 'dolores', 'angry', "My son cried all the way down. You stood next to him and watched the numbers."),
  L('shift_kind', 'dolores', 'sad', "You tried. He's still dead, and they sacked Kevin for crying. That's what trying buys you here."),
  L('shift_paper', 'dolores', 'neutral', "You don't exist now. No payslip, no grave. You'd be surprised how many of us there are."),
  L('shift_b8', 'dolores', 'neutral', "There's a floor under seven. It's where they put the ones who wouldn't die."),
  L('climb_chair', 'dolores', 'angry', "Gorge started in that basement. He killed the man in the chair. So. How hungry are you?"),
];

const event = (at, sym, pct, text) => ({
  at, shock: [sym, pct, 5], news: { sym, text, tone: pct > 0 ? 'good' : 'bad' },
});

const airMarket = {
  seconds: 29, focus: 'AIRR', tutorial: true, title: 'The air report',
  goal: ({ flags: f }) => ({
    leak: 'The names are out. AIRR is falling. A PUT bets on a drop.',
    pocket: 'Death toll public in 10s. Trade AIRR early and lose your proof.',
    shred: 'Brenda says nobody died. Will AIRR rise?',
  })[f.memo],
  events({ flags: f }) {
    if (f.memo === 'shred') return [event(1, 'AIRR', 32, 'Breathe+ denies deaths, cuts labour costs to zero')];
    if (f.memo === 'leak') return [event(0, 'AIRR', -42, 'Leaked order: Breathe+ sealed 9,000 workers inside')];
    return [{ ...event(10, 'AIRR', -54, 'Breathe+ admits 412 dead. Blames the dead'), public: true }];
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
    deck: 'Survivors want wages. A PUT bets against GORG. $125 buys proof.',
    coop: 'Plant dumped on the survivors. $125 buys proof.',
    air: 'Higher prices first. Then the bodies. $125 buys proof.',
  })[f.pitch],
  events: ({ flags: f }) => ({
    deck: [event(3, 'GORG', -32, 'Gorge opens the doors. Survivors expect to be paid')],
    coop: [event(2, 'GORG', -23, 'Gorge sells death-trap plant for $1'), event(15, 'GORG', 46, 'Survivors inherit the debt, the lawsuits and the dead')],
    air: [event(2, 'GORG', 27, 'Gorge triples air prices'), event(14, 'GORG', -61, 'Breathe+ doors opened. Nobody walks out')],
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
    deck: '412 dead. The rest are back on shift tonight.',
    coop: 'The survivors own the plant, the debt and 412 bodies.',
    air: 'Nine thousand dead. Nobody walked out.',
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
      prompt: 'Sign for last Tuesday?', seconds: 0,
      options: [
        { id: 'sign', label: 'Just sign it', hint: 'Gain 15 Clout. Find out later.',
          flags: { contract: 'sign' }, stats: { clout: 15, soul: -5 }, say: ['b10'], recap: 'Signed for Tuesday without asking' },
        { id: 'read', label: 'Read all four hundred pages', hint: 'Find out who can take the blame.',
          flags: { contract: 'read' }, say: ['b11', 'b12'], recap: 'Found out who can’t be prosecuted' },
        { id: 'haggle', label: 'Ask for money', hint: '$40 now. Brenda tells everyone.',
          flags: { contract: 'haggle' }, cash: 40, say: ['b13', 'b14'], recap: 'Sold last Tuesday for $40' },
      ],
      timeout: { flags: { contract: 'proxy' }, say: ['b15'], recap: 'Let Brenda sign for you' },
    },
    {
      id: 'slides', say: ['shift_intro', 'k05', 'shift_valves', 'shift_nights', 'shift_nine', 'k06'],
      prompt: 'Whose name goes on slide nine?', seconds: 0,
      options: [
        { id: 'improve', label: 'Put yours beside his', hint: 'Share the risk. Gain a witness.',
          flags: { deck: 'improve' }, stats: { clout: 5, soul: 12 }, say: ['k11'], recap: 'Put your name next to Kevin’s' },
        { id: 'steal', label: 'Cut his name out', hint: 'Gain 15 Clout. He keeps the original.',
          flags: { deck: 'steal' }, stats: { clout: 15, soul: -20 }, say: ['k10'], recap: 'Cut Kevin’s name off his own plan' },
        { id: 'credit', label: 'Leave it as his', hint: 'If it goes wrong, it’s him.',
          flags: { deck: 'credit' }, stats: { soul: 9 }, say: ['shift_credit'], recap: 'Let Kevin carry it alone' },
      ],
      timeout: { flags: { deck: 'credit' }, say: ['shift_credit'], recap: 'Let Kevin carry it alone' },
    },
    {
      id: 'memo', scene: 'printer', actor: null, say: ['shift_jam', 'shift_order', 'shift_cost'],
      prompt: 'Four hundred and twelve names.', seconds: 0,
      options: [
        { id: 'leak', label: 'Send it to the papers', hint: 'Public proof. No head start trading.',
          flags: { memo: 'leak' }, stats: { soul: 8 }, say: ['m11', 'shift_leak'], recap: 'Gave the names to the papers' },
        { id: 'pocket', label: 'Hide it in your shoe', hint: 'Trade early or keep usable proof.',
          flags: { memo: 'pocket' }, say: ['shift_copy', 'shift_private'], recap: 'Hid the names in your shoe' },
        { id: 'shred', label: 'Shred the names', hint: 'Gain 10 Clout. Destroy your proof.',
          flags: { memo: 'shred' }, stats: { clout: 10, soul: -12 }, say: ['m12', 'shift_cover'], recap: 'Shredded 412 names' },
      ],
      timeout: { flags: { memo: 'shred' }, say: ['shift_cover'], recap: 'Let Brenda bury the names' },
    },
    { id: 'airReport', actor: null, trade: airMarket },
    {
      id: 'courier', scene: 'hr',
      say: [s => ({ sign: 'h03', read: 'h04', haggle: 'h05', proxy: 'h06' })[s.flags.contract], 'shift_file', 'shift_ride', 'shift_shots'],
    },
    {
      id: 'pitch', scene: 'elevator-gorge', minigame: 'beforePitch',
      say: ['g01', ({ flags: f }) => f.coffee === null ? 'shift_nod' : f.coffee === 0 ? 'shift_empty' : f.coffee >= 14 ? 'shift_full' : 'shift_spill'],
      prompt: s => 'The tapping is slowing down. ' + s.state.clout + ' Clout.',
      seconds: 0,
      options: [
        { id: 'deck', label: s => thief(s) ? 'Pitch “my” plan' : partner(s) ? 'Pitch our plan' : 'Pitch Kevin’s plan',
          hint: 'Open the doors. GORG pays the wages.', flags: { pitch: 'deck' }, stats: { soul: 8 },
          say: ['shift_recall'], recap: 'Got the doors opened, too late for 412' },
        { id: 'air', label: 'Triple the price of air', hint: 'Leave them in there. Get noticed.',
          ...defaultHike, say: ['g13'], recap: 'Left 9,000 behind the door' },
        { id: 'coop', label: 'Sell them their own plant', hint: 'Spend 30 Clout. They get out, in debt.',
          open: s => s.state.clout >= 30, lockedHint: 'Needs 30 Clout from choices and coffee.',
          flags: { pitch: 'coop' }, stats: { clout: -30, soul: 15 }, say: ['shift_sell'], recap: 'Sold the survivors their own grave' },
      ],
      timeout: { ...defaultHike, say: ['g16', 'g13'], recap: 'Said nothing while the tapping stopped' },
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
      prompt: 'They want a body. Whose?', seconds: 0,
      options: [
        { id: 'brenda', label: 'Give them Brenda', hint: 'Prove whose signature it is.',
          open: proof, lockedHint: s => s.state.heat >= 50 ? 'Early trading disqualified your evidence.' : 'You shredded the only copy.',
          ...evidence, recap: 'Gave them Brenda' },
        { id: 'kevin', label: 'Give them Kevin', hint: s => thief(s) ? 'He kept the original.' : 'He’ll beg. You’ll climb.',
          flags: { framed: true }, stats: { soul: -30 }, say: s => thief(s) ? 'shift_expose' : partner(s) ? ['f11', 'f10'] : 'f10',
          outcome: s => ({ ending: thief(s) ? 'scapegoat' : 'shark' }), recap: 'Gave them Kevin' },
        { id: 'me', label: s => protectedByClause(s) ? 'Invoke clause 309' : 'Give them yourself',
          hint: s => protectedByClause(s) ? 'Management cannot be prosecuted.' : partner(s) ? 'Kevin won’t let you.' : 'No protection. This will hurt.',
          say: s => protectedByClause(s) ? 'f20' : partner(s) ? ['shift_defend', 'shift_backstop'] : 'f19',
          outcome: s => ({ ending: protectedByClause(s) || partner(s) ? promoted(s) : 'scapegoat' }), recap: 'Gave them yourself' },
        { id: 'audit', label: 'Buy the printer’s memory', hint: 'Spend $125. Give them Brenda.',
          open: s => s.book.cash >= 125, lockedHint: 'Needs $125 after the closing bell.',
          ...evidence, cash: -125, say: ['shift_receipt', 'f13', 'f14'], recap: 'Paid $125 to give them Brenda' },
      ],
      timeout: { say: ['shift_default'], outcome: { ending: 'scapegoat' }, recap: 'Said nothing, so it was you' },
    },
  ],
  rank: (_, ending) => ({ shark: 'Head of Cuts', ghost: 'Does Not Exist', saint: 'Head of Safety', scapegoat: 'Intern, Basement 8' })[ending],
  endings: {
    shark: { title: 'The Shark', say: ['e01', 'e10'], verdict: review(f => f.framed
      ? 'They dragged Kevin out by his lanyard. You got the desk.'
      : f.deck === 'steal' ? 'His plan, your name. They sacked Kevin for trespassing.' : 'You put a price on the last breath. Gorge hired you on the spot.'),
      cliffhanger: 'Your first job is choosing who’s next. Half the form is already filled in.' },
    saint: { title: 'The Saint', say: ['e01', 'shift_kind'], verdict: review('You did the right thing. They gave you a dead man’s desk.'),
      cliffhanger: 'Kevin’s father’s badge is in the drawer. It still opens one door.' },
    ghost: { title: 'The Ghost', say: ['e01', 'shift_paper'], verdict: review((f, state) => state.heat >= 50
      ? 'HR has your trades on file. They own you now, off the books.'
      : 'They pay you in cash to have never been here.'),
      cliffhanger: 'The next envelope has a key in it, and somebody else’s blood on it.' },
    scapegoat: { title: 'The Scapegoat', say: ['e02', 'shift_b8'], verdict: review(f => f.framed
      ? 'Kevin proved you did it. They beat you, then sacked him for having proof.'
      : 'They took turns. Then they sent you down to basement eight.'),
      cliffhanger: 'Something down there is tapping. It isn’t a pipe.' },
  },
};
