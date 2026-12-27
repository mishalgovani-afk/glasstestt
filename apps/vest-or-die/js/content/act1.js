// Act 1: Basement B7 to the first promotion. LINES = every spoken word (id = assets/vo/<id>.mp3). ACT1 = the beats.
const L = (id, who, mood, text) => ({ id, who, text, mood });

export const LINES = [
  // 1. Elevator down
  L('d01', 'dolores', 'neutral', "Basement seven. Mind the gap. It's the one between our salaries and theirs."),
  L('d02', 'dolores', 'neutral', 'Thirty-one years in this lift. Nine vice presidents went up. Eleven came down.'),
  L('d03', 'dolores', 'smug', "You've got the face of someone with a hundred dollars. Want a tip?"),
  L('d10', 'dolores', 'smug', 'Buy Nappr, early. Sell it the second the news says buy.'),
  L('d11', 'dolores', 'neutral', "And you didn't hear it from me. I'm furniture."),
  L('d12', 'dolores', 'neutral', "Integrity. We had one of those. He's a car park now."),
  L('d13', 'dolores', 'shock', 'Me? Nobody has asked about me since they removed the stairs.'),
  L('d14', 'dolores', 'happy', "I buy things, kid. Quietly. I'll remember you when it matters."),
  L('d15', 'dolores', 'neutral', "Not a talker. Good. The last talker is on a poster now. 'Missing'."),

  // 2. Brenda's contract
  L('b01', 'brenda', 'happy', "Welcome to the family! I'm Brenda, Chief of Vibes. Hugs are tracked."),
  L('b02', 'brenda', 'smug', "Here's your contract. It's a living document. It feeds on you."),
  L('b10', 'brenda', 'happy', "No questions! I love that. And that's the kidney clause sorted, too."),
  L('b11', 'brenda', 'shock', "Oh. You're reading it. With your eyes."),
  L('b12', 'narrator', 'neutral', 'Clause three hundred and nine: any intern who takes the blame becomes, legally, management.'),
  L('b13', 'brenda', 'angry', "Money? We don't say the M word here. We say 'journey'."),
  L('b14', 'brenda', 'smug', "Fine. Forty dollars. And I'm putting 'difficult' in your file."),
  L('b15', 'brenda', 'happy', 'You froze, so I signed it for you! I do a lovely you.'),

  // 3. Trade 1
  L('k01', 'kevin', 'happy', "Hi, I'm Kevin! They don't pay us, so at lunch we all just gamble."),
  L('k02', 'kevin', 'shock', 'You made money? In here? Quick, look sad.'),
  L('k03', 'kevin', 'happy', "You lost money! Don't worry. That's what they call culture fit."),
  L('k04', 'kevin', 'neutral', "You didn't trade? Wow. That beats most hedge funds."),

  // 4. Kevin's deck
  L('k05', 'kevin', 'happy', 'I stayed up all night on this deck. It saves nine thousand jobs.'),
  L('k06', 'kevin', 'scared', "Could you print it for me? I'd go, but the printer can smell hope."),
  L('k10', 'narrator', 'neutral', 'You change one word in the whole deck. The word is Kevin.'),
  L('k11', 'kevin', 'happy', "You fixed slide nine! Nobody's ever fixed my slide nine. I'm telling my mum."),
  L('k13', 'narrator', 'neutral', "You add one slide. It's a photo of Sir Maximilian, labelled 'Costs'."),
  L('k15', 'kevin', 'neutral', "You're just sort of holding it. That's fine! Most people drop it."),

  // 5. The memo
  L('m01', 'narrator', 'neutral', 'The printer is busy with a secret memo. Forty copies, for secrecy.'),
  L('m02', 'narrator', 'neutral', "Subject: Breathe Plus. Below that, in bold: 'everybody act normal'."),
  L('m10', 'narrator', 'neutral', 'Breathe Plus has run out of air. The public finds out in ten seconds.'),
  L('m11', 'narrator', 'neutral', "You send it to every journalist in the country. Both of them."),
  L('m12', 'narrator', 'neutral', "The shredder's little screen says: thank you, valued accomplice."),
  L('m13', 'brenda', 'smug', "Did you read that? You blinked. I'm writing down 'blinked'."),
  L('m14', 'dolores', 'smug', "They're out of air. Ten seconds till it's news. Give me that, it was never yours."),

  // 6. After trade 2
  L('t20', 'narrator', 'neutral', 'You are suddenly rich. Somewhere, a compliance officer sits up in bed.'),
  L('t21', 'narrator', 'neutral', "You knew, and did nothing. The law calls that innocent. Traders call it Tuesday."),
  L('t22', 'narrator', 'neutral', 'You lost money. The market thanks you for your feedback.'),
  L('t23', 'narrator', 'neutral', "An honest profit. The phone asks if you're feeling all right."),
  L('t24', 'narrator', 'neutral', 'You leaked the story, then bet on it. Journalists call that a conflict. You call it lunch.'),
  L('t25', 'narrator', 'neutral', 'You made nothing and lost nothing. The phone files a missing person report.'),

  // 7. HR-9000
  L('h01', 'hr9000', 'happy', "Hello, employee! Congratulations on your extremely well-timed trade. The doors are locked."),
  L('h02', 'hr9000', 'happy', 'Hello, employee! You have been randomly selected, because of everything you did.'),
  L('h03', 'hr9000', 'neutral', 'Your left kidney tells us you seem tense.'),
  L('h04', 'hr9000', 'shock', 'You read your contract. This has never happened. We are shortening the alphabet.'),
  L('h05', 'hr9000', 'neutral', "Your file says 'difficult'. It says it forty times. Once per dollar."),
  L('h06', 'hr9000', 'smug', "Your signature is identical to Brenda's. How nice for you both."),
  L('h07', 'hr9000', 'neutral', 'Did you see a memo today? Please be honest. Lying is a premium feature.'),
  L('h10', 'hr9000', 'smug', 'Your pulse disagrees. Your pulse also works here. It reports to me.'),
  L('h11', 'hr9000', 'happy', 'Wonderful. That is exactly what an innocent person would rehearse.'),
  L('h12', 'hr9000', 'shock', 'Honesty detected. I have quarantined it as malware.'),
  L('h13', 'hr9000', 'happy', 'You like my smile? It is mandatory. But it is mine. I will remember this.'),
  L('h14', 'hr9000', 'happy', 'Update complete! Who are you? Never mind. Great work, probably.'),
  L('h15', 'hr9000', 'neutral', 'Silence is also a career choice. I have updated your career.'),

  // 8. Elevator with Gorge
  L('g01', 'gorge', 'happy', 'Ah! A small asset, in my lift! You have forty floors to amuse me.'),
  L('g10', 'gorge', 'happy', "Nine thousand jobs, saved? Wonderful! I'll announce it, then fire them twice."),
  L('g11', 'gorge', 'happy', "What's a Kevin? Never mind. I'll take two."),
  L('g12', 'gorge', 'smug', "'Costs'? That's my best angle! Who made this? Promote him. Then fire him."),
  L('g13', 'gorge', 'happy', "We're out of air? Marvellous! Triple the price, and tell them to inhale less!"),
  L('g14', 'gorge', 'smug', "I hadn't told a joke yet. I like you. You're promoted to audience."),
  L('g15', 'gorge', 'shock', 'The truth? I had mine taken out years ago. They let me keep it in a jar.'),
  L('g16', 'gorge', 'smug', 'Forty floors of silence. Finally, somebody who understands leadership.'),
  L('d20', 'dolores', 'smug', 'Kid. It falls twice today. Buy Gorge after the second drop. Not the first.'),
  L('d21', 'dolores', 'neutral', "You took my Nappr tip and never said thanks. So here's your floor. It's moving."),
  L('d22', 'dolores', 'neutral', "This is your floor. In a minute it'll be everybody's floor."),

  // 9. Trade 3: flash crash
  L('x01', 'hr9000', 'shock', 'Attention. The line has gone down. Panic is now included in your plan.'),
  L('x10', 'narrator', 'neutral', "Everyone lost everything. You found it. Finders keepers is most of economics."),
  L('x11', 'narrator', 'neutral', 'You rode it all the way down. Lovely view. Briefly.'),
  L('x12', 'narrator', 'neutral', 'You watched a trillion dollars burn, and warmed your hands.'),

  // 10. Who takes the blame?
  L('f01', 'gorge', 'angry', 'A trillion dollars, gone! Somebody did this! Not me. I was eating.'),
  L('f02', 'brenda', 'happy', "We're a family, Sir Maximilian. So let's pick a child."),
  L('f03', 'kevin', 'sad', "Hang on. That's my deck. With your name on it."),
  L('f04', 'kevin', 'scared', "Whatever happens, I'm with you. I brought both our coats."),
  L('f05', 'kevin', 'shock', 'I got promoted and fired in one lift ride. Is that a record?'),
  L('f06', 'kevin', 'sad', 'Did someone put a photo of him in my deck? I look insane.'),
  L('f07', 'kevin', 'neutral', "Hi! Me again. Still waiting on that printing. No rush."),
  L('f10', 'kevin', 'sad', 'Oh. Okay. Can I still come to the leaving party?'),
  L('f11', 'kevin', 'sad', 'But... you fixed slide nine.'),
  L('f12', 'gorge', 'happy', 'Splendid! He has the neck for it.'),
  L('f13', 'brenda', 'shock', "Me? I'm vibes! You can't fire vibes!"),
  L('f14', 'gorge', 'angry', 'Vibes are down eleven percent. Goodbye, Brenda.'),
  L('f15', 'hr9000', 'neutral', 'I accept full responsibility. I have also deleted the word responsibility.'),
  L('f16', 'hr9000', 'happy', 'For you? Gladly. You said something nice about my smile.'),
  L('f17', 'hr9000', 'smug', 'Me? I kept logs. I love logs. These ones are yours.'),
  L('f18', 'gorge', 'shock', 'It confessed? On purpose? Promote it, quick, before it spreads!'),
  L('f19', 'gorge', 'happy', 'A volunteer! Security, be gentle. Actually, no, be quick.'),
  L('f20', 'gorge', 'shock', 'Clause three hundred and nine? Somebody READ it? Curses. Welcome to management.'),
  L('f21', 'gorge', 'angry', "Blame that one, in the corner! What? That's a plant? Then who's that?"),
  L('f22', 'hr9000', 'happy', 'One moment! Some trades have matched some crimes. Guess whose lanyard.'),

  // 11. Endings
  L('e01', 'gorge', 'happy', "Congratulations, asset. You're promoted. It comes with a window. Don't open it."),
  L('e02', 'gorge', 'smug', 'Congratulations, asset. You are now a cautionary tale. Take the box. Leave the stapler.'),
  L('e10', 'dolores', 'neutral', 'Going up, kid. Careful. The last shark on two is what they serve on three.'),
  L('e11', 'dolores', 'happy', "Going up, kid. Somebody's on two, asking who the nice one is. They sounded hungry."),
  L('e12', 'dolores', 'shock', "Floor two. Funny. The panel says there's nobody in here. And somebody's pressed your name."),
  L('e13', 'dolores', 'smug', 'They told me to take you to the car park. I pressed the penthouse.'),
];

/* The beats, in order. Everything that depends on the past is a function of `s`:
   s = { state, flags, market, book, net(), result }   result = the last trade: { profit, traded, entries, known, publicAt }

   beat:   { id, scene, actor, say, prompt, seconds, options, timeout, trade, minigame }
           `say` is a list of line ids, or functions returning an id, a list, or null.
   option: { id, label, hint, open(s), lockedHint, + an outcome }
   outcome: { say, stats: {clout, soul, heat}, cash, flags, shocks: [[sym, pct, seconds]], news, recap, ending }
           Any of these can also be a function of s.
   trade:  { seconds, title, goal, focus, tutorial, events: [{ at, shock, news }], after(s) -> outcome } */

const news = (sym, tone, text) => ({ sym, tone, text });
const CAUGHT = { stats: { clout: -10, heat: 10 }, ending: 'scapegoat' };
export const bribeCost = (s) => Math.round(Math.max(150, s.net() * 0.15));

export const ACT1 = {
  id: 'act1',
  beats: [
    {
      id: 'dolores', scene: 'elevator-down', actor: 'dolores',
      say: ['d01', 'd02', 'd03'],
      prompt: 'Dolores has a stock tip.', seconds: 12,
      options: [
        { id: 'tip', label: 'Take the tip', hint: 'Know something early. Owe somebody.',
          say: ['d10', 'd11'], stats: { clout: 3, soul: -3 }, flags: { tip: true }, recap: "Took Dolores's tip and forgot to say thanks" },
        { id: 'refuse', label: 'Refuse. Stay clean.', hint: 'Good for the soul. Bad for rent.',
          say: ['d12'], stats: { soul: 8, clout: -2 }, flags: { refused: true }, recap: 'Refused a free tip, on principle' },
        { id: 'ask', label: 'Ask about her instead', hint: 'No tip today. Maybe a friend.',
          say: ['d13', 'd14'], stats: { soul: 5 }, flags: { ally: true }, recap: 'Asked Dolores a question. First in 31 years' },
      ],
      timeout: { say: ['d15'], stats: { clout: 1 }, flags: { quiet: true }, recap: 'Said nothing to Dolores, at length' },
    },

    {
      id: 'contract', scene: 'basement', actor: 'brenda',
      say: ['b01', 'b02'],
      prompt: 'Four hundred pages. One pen. The paper is warm.', seconds: 12,
      options: [
        { id: 'sign', label: 'Sign without reading', hint: 'Fast. Popular. Medically interesting.',
          say: ['b10'], stats: { clout: 10, soul: -5 }, flags: { signed: true }, shocks: [['GORG', 4, 3]],
          news: news('GORG', 'good', 'OmniGorge gains one kidney'), recap: 'Signed away a kidney, unread' },
        { id: 'read', label: 'Read all of it', hint: "Slow. Unpopular. Something's in there.",
          say: ['b11', 'b12'], stats: { clout: -5, soul: 5 }, flags: { loophole: true }, shocks: [['GORG', -5, 3]],
          news: news('GORG', 'bad', 'Intern reads contract. Lawyers summoned'), recap: 'Read the contract, clause 309 and all' },
        { id: 'haggle', label: 'Ask to be paid', hint: 'Money now. A reputation later.',
          say: ['b13', 'b14'], stats: { clout: -3, heat: 5 }, cash: 40, flags: { difficult: true }, shocks: [['GORG', -4, 3]],
          news: news('GORG', 'weird', 'Intern requests wages. Shares wobble'), recap: "Haggled for $40 and the word 'difficult'" },
      ],
      timeout: { say: ['b15'], stats: { clout: 5, soul: -3 }, flags: { forged: true }, recap: 'Let Brenda forge your signature' },
    },

    {
      id: 'trade1', scene: 'basement', actor: 'kevin',
      say: ['k01'],
      trade: {
        seconds: 28, title: 'Lunch break', focus: 'NAPP', tutorial: true,
        goal: (s) => (s.flags.tip ? 'Dolores says: buy Nappr NOW. Sell when the news says buy.'
          : 'Buy low, sell high. Nobody has told you which is which.'),
        events: [
          { at: 5, shock: ['NAPP', 65, 9] },
          { at: 14.5, news: news('NAPP', 'good', 'Nappr is the future of lying down. BUY, say experts') },
          { at: 16.5, shock: ['NAPP', -38, 6] },
          { at: 23, news: news('NAPP', 'bad', 'Experts who said buy have sold') },
        ],
        after: (s) => ({
          say: [!s.result.traded ? 'k04' : s.result.profit >= 0 ? 'k02' : 'k03'],
          stats: { clout: s.result.traded && s.result.profit > 0 ? 5 : 0 },
        }),
      },
    },

    {
      id: 'deck', scene: 'basement', actor: 'kevin',
      say: ['k05', 'k06'],
      prompt: "You are holding Kevin's hopes. They are double-sided.", seconds: 11,
      options: [
        { id: 'steal', label: 'Put your name on it', hint: 'Big climb. Small soul. Same slides.',
          say: ['k10'], stats: { clout: 14, soul: -15 }, flags: { deck: 'stolen' }, recap: "Stole Kevin's deck, one word at a time" },
        { id: 'improve', label: 'Make it better, together', hint: 'Slower climb. One actual friend.',
          say: ['k11'], stats: { clout: 3, soul: 12 }, flags: { deck: 'shared' }, recap: 'Fixed slide nine' },
        { id: 'sabotage', label: 'Add one terrible slide', hint: 'Kevin wears it. Probably.',
          say: ['k13'], stats: { clout: 6, soul: -10 }, flags: { deck: 'ruined' }, recap: "Labelled the CEO 'Costs' and blamed the font" },
      ],
      timeout: { say: ['k15'], stats: { clout: -2 }, flags: { deck: 'forgotten' }, recap: "Held Kevin's deck. Just held it" },
    },

    {
      id: 'memo', scene: 'printer', actor: null,
      say: ['m01', 'm02'],
      prompt: 'Nobody is looking. Except the printer.', seconds: 11,
      options: [
        { id: 'pocket', label: 'Pocket it', hint: 'Know first. Sweat first.',
          say: ['m10'], stats: { heat: 10, soul: -5 }, flags: { memo: 'pocketed' }, recap: 'Pocketed the secret memo' },
        { id: 'leak', label: 'Leak it to the press', hint: 'Everybody knows. So does IT.',
          say: ['m11'], stats: { soul: 15, clout: -6, heat: 10 }, flags: { memo: 'leaked' }, shocks: [['DOOM', 12, 5]],
          recap: 'Leaked the memo to both journalists' },
        { id: 'shred', label: 'Shred it unread', hint: 'Loyal. Safe. In the dark.',
          say: ['m12'], stats: { clout: 9, soul: -8, heat: -5 }, flags: { memo: 'shredded' }, recap: 'Shredded the evidence, politely' },
        { id: 'dolores', label: 'Slip it to Dolores', hint: 'She knows where paper goes.',
          open: (s) => s.flags.ally, lockedHint: 'You never asked who she was.',
          say: ['m14'], stats: { soul: 2 }, flags: { memo: 'dolores' }, recap: 'Let Dolores make a memo disappear' },
      ],
      timeout: { say: ['m13'], stats: { heat: 6 }, flags: { memo: 'missed' }, recap: 'Blinked near a memo' },
    },

    {
      id: 'trade2', scene: 'printer', actor: null,
      trade: {
        seconds: 30, focus: 'AIRR',
        title: (s) => ({ pocketed: 'Before everybody knows', dolores: 'Before everybody knows', leaked: 'Front page' }[s.flags.memo] || 'Afternoon trading'),
        goal: (s) => ({
          pocketed: 'Breathe+ is about to fall. A PUT pays when it does. Very illegal.',
          dolores: 'Breathe+ is about to fall. A PUT pays when it does. Dolores was never here.',
          leaked: 'Your story breaks any second. Breathe+ will not enjoy it.',
          shredded: 'Something was in that memo. You made sure nobody knows, including you.',
          missed: 'Brenda is acting very normal about Breathe+.',
        }[s.flags.memo]),
        // Shredding works: with no memo there is no scandal, so the price goes UP.
        events: (s) => (s.flags.memo === 'shredded' ? [
          { at: 7, shock: ['AIRR', 30, 5] },
          { at: 12, news: news('AIRR', 'good', 'Breathe+ has nothing to hide, and no paper to prove it') },
          { at: 18, shock: ['AIRR', -12, 6] },
        ] : [
          { at: s.flags.memo === 'leaked' ? 5 : 9, public: true, shock: ['AIRR', -58, 5] },
          { at: s.flags.memo === 'leaked' ? 5 : 12.5, news: news('AIRR', 'bad', 'Breathe+ runs out of air. Customers asked to hold') },
          { at: 13, shock: ['DOOM', 25, 5] },
          { at: 20, shock: ['AIRR', 18, 6] },
          { at: 24, news: news('DOOM', 'good', 'Doomscroll: ten ways to gasp, number six is free') },
        ]),
        after: (s) => {
          const { result: r, flags } = s;
          const known = flags.memo === 'pocketed' || flags.memo === 'dolores';
          const bet = r.entries.some((e) => e.sym === 'AIRR' && (e.type === 'sell' || (e.type === 'option' && e.kind === 'put'))
            && (flags.memo === 'leaked' || e.t < r.publicAt));
          const out = { say: [], stats: {}, flags: {} };
          if (known && bet) { out.flags.insider = true; out.stats.heat = flags.memo === 'dolores' ? 10 : 30; }
          if (flags.memo === 'leaked' && bet) { out.flags.leakBet = true; out.stats = { heat: 15, soul: -10 }; }
          if (r.traded && r.profit > 0) out.stats.clout = 6;
          if (!r.traded) out.say = [known ? 't21' : 't25'];
          else if (r.profit < 0) out.say = ['t22'];
          else out.say = [out.flags.insider ? 't20' : out.flags.leakBet ? 't24' : 't23'];
          return out;
        },
      },
    },

    {
      id: 'hr', scene: 'hr', actor: 'hr9000',
      say: [
        (s) => (s.flags.insider ? 'h01' : 'h02'),
        (s) => (s.flags.signed ? 'h03' : s.flags.loophole ? 'h04' : s.flags.difficult ? 'h05' : 'h06'),
        'h07',
      ],
      prompt: 'The smile is waiting.', seconds: 11,
      options: [
        { id: 'lie', label: 'What memo?', hint: 'Free, if your hands are clean.',
          say: (s) => [s.state.heat >= 35 ? 'h10' : 'h11'],
          stats: (s) => (s.state.heat >= 35 ? { heat: 20, soul: -5 } : { heat: -5, soul: -5, clout: 5 }),
          recap: 'Lied to a machine that owns your pulse' },
        { id: 'confess', label: 'Confess everything', hint: 'Lighter soul. Heavier paperwork.',
          say: ['h12'], stats: { heat: -20, soul: 12, clout: -8 }, flags: { confessed: true }, recap: 'Confessed, and was quarantined' },
        { id: 'flatter', label: 'Compliment its smile', hint: 'Machines remember.',
          say: ['h13'], stats: { heat: -8, soul: -2, clout: 2 }, flags: { hrFriend: true }, recap: 'Flirted with Human Resources' },
        { id: 'update', label: 'Buy it an update', hint: (s) => `Costs $${bribeCost(s)}. Forgets everything.`,
          open: (s) => s.book.cash >= bribeCost(s), lockedHint: "You can't afford innocence yet.",
          say: ['h14'], cash: (s) => -bribeCost(s), stats: { heat: -100, soul: -8, clout: 4 }, flags: { wiped: true }, recap: "Paid to erase HR's memory" },
      ],
      timeout: { say: ['h15'], stats: { heat: 8 }, recap: 'Stared at HR until it promoted your file' },
    },

    {
      id: 'pitch', scene: 'elevator-gorge', actor: 'gorge', minigame: 'beforePitch',
      say: ['g01'],
      prompt: 'Forty floors. Sir Maximilian is chewing.', seconds: 12,
      options: [
        { id: 'deck',
          label: (s) => ({ stolen: "Pitch 'your' deck", shared: "Pitch Kevin's deck, with credit", ruined: "Hand over Kevin's deck" }[s.flags.deck] || 'Pitch the deck'),
          hint: (s) => ({ stolen: "It's excellent. You'd know. Allegedly.", shared: 'Climb a little. Sleep a lot.', ruined: 'Slide ten is waiting.' }[s.flags.deck]),
          open: (s) => s.flags.deck !== 'forgotten', lockedHint: 'You left it somewhere damp.',
          say: (s) => [{ stolen: 'g10', shared: 'g11', ruined: 'g12' }[s.flags.deck]],
          stats: (s) => ({ stolen: { clout: 22, soul: -8 }, shared: { clout: 12, soul: 6 }, ruined: { clout: 14, soul: -5 } }[s.flags.deck]),
          flags: { pitch: 'deck' }, shocks: (s) => [['GORG', s.flags.deck === 'ruined' ? -8 : 12, 4]],
          news: (s) => ({
            stolen: news('GORG', 'good', 'OmniGorge saves 9,000 jobs, for the press release'),
            shared: news('GORG', 'good', 'OmniGorge orders two Kevins'),
            ruined: news('GORG', 'weird', "Gorge renames himself 'Costs'. Markets confused"),
          }[s.flags.deck]),
          recap: (s) => ({ stolen: "Pitched Kevin's work as yours", shared: 'Pitched with credit. Gorge ordered two Kevins', ruined: 'Got Kevin promoted and fired at once' }[s.flags.deck]) },
        { id: 'air', label: 'Pitch the air shortage', hint: 'He will love it. Hate that.',
          open: (s) => ['pocketed', 'dolores', 'leaked'].includes(s.flags.memo), lockedHint: 'You never saw the memo.',
          say: ['g13'], stats: { clout: 20, soul: -12, heat: 5 }, flags: { pitch: 'air' }, shocks: [['AIRR', 45, 4], ['GORG', 8, 4]],
          news: news('AIRR', 'good', 'Air now scarce, therefore luxury'), recap: 'Turned suffocation into a premium tier' },
        { id: 'truth', label: 'Tell him the truth', hint: 'Nobody has ever tried this.',
          open: (s) => s.state.soul >= 55, lockedHint: 'Your soul is a bit light.',
          say: ['g15'], stats: { clout: -4, soul: 12 }, flags: { pitch: 'truth' }, shocks: [['GORG', -14, 4]],
          news: news('GORG', 'bad', 'CEO exposed to honesty. Condition stable'), recap: 'Told a billionaire the truth' },
        { id: 'laugh', label: 'Laugh at everything', hint: 'Cheap, safe, slightly damp.',
          say: ['g14'], stats: { clout: 8, soul: -4 }, flags: { pitch: 'laugh' }, recap: 'Laughed before the joke' },
      ],
      timeout: { say: ['g16'], stats: { clout: 14 }, flags: { pitch: 'silence' }, shocks: [['GORG', 6, 4]],
        news: news('GORG', 'good', 'Silent intern hailed as visionary'), recap: 'Out-stared the CEO for forty floors' },
    },
    { id: 'pitch-out', scene: 'elevator-gorge', actor: 'dolores', say: [(s) => (s.flags.ally ? 'd20' : s.flags.tip ? 'd21' : 'd22')] },

    {
      id: 'trade3', scene: 'trading-floor', actor: 'hr9000',
      say: ['x01'],
      trade: {
        seconds: 35, title: 'FLASH CRASH', focus: 'GORG',
        goal: (s) => (s.flags.ally ? 'Dolores says: wait for the SECOND drop. Then buy Gorge.' : 'Buy the dip, or ride it down. Which dip? Good question.'),
        events: [
          { at: 1.5, shock: ['GORG', -35, 3] }, { at: 1.5, shock: ['AIRR', -20, 4] }, { at: 1.5, shock: ['NAPP', -22, 4] }, { at: 1.5, shock: ['DOOM', 45, 5] },
          { at: 4, news: news('GORG', 'bad', 'OmniGorge falls. Gorge was eating at the time') },
          { at: 6.5, shock: ['GORG', 18, 3] },
          { at: 9, news: news('GORG', 'good', 'It is over! Safe to buy, says man leaving building') },
          { at: 11.5, shock: ['GORG', -52, 4] },
          { at: 15, news: news('GORG', 'bad', 'It was not over') },
          { at: 21, shock: ['GORG', 110, 9] }, { at: 21, shock: ['DOOM', -30, 8] },
          { at: 27, news: news('GORG', 'weird', 'Gorge eats the dip. Asks for another') },
        ],
        after: (s) => ({
          say: [!s.result.traded ? 'x12' : s.result.profit >= 0 ? 'x10' : 'x11'],
          stats: { clout: s.result.traded && s.result.profit > 0 ? 10 : 0 },
        }),
      },
    },

    {
      id: 'blame', scene: 'boardroom', actor: 'gorge',
      say: ['f01', 'f02', (s) => ({ stolen: 'f03', shared: 'f04', ruined: s.flags.pitch === 'deck' ? 'f05' : 'f06', forgotten: 'f07' }[s.flags.deck])],
      prompt: 'Somebody has to have done this.', seconds: 14,
      options: [
        { id: 'kevin', label: 'Blame Kevin', hint: (s) => (s.flags.deck === 'shared' ? 'He brought you a coat.' : 'Quick. Easy. He would thank you.'),
          recap: 'Fed Kevin to the board',
          say: (s) => (s.state.heat >= 60 ? ['f22'] : [s.flags.deck === 'shared' ? 'f11' : 'f10', 'f12']),
          outcome: (s) => (s.state.heat >= 60 ? CAUGHT : { stats: { clout: 15, soul: s.flags.deck === 'shared' ? -30 : -18 }, ending: 'shark' }) },
        { id: 'brenda', label: 'Blame Brenda', hint: 'You have proof. She has vibes.',
          open: (s) => s.flags.loophole || s.flags.forged || ['pocketed', 'dolores', 'leaked', 'missed'].includes(s.flags.memo),
          lockedHint: 'You have no proof. Only vibes.', recap: 'Fired the vibes',
          say: (s) => (s.state.heat >= 60 ? ['f22'] : ['f13', 'f14']),
          outcome: (s) => (s.state.heat >= 60 ? CAUGHT : { stats: { clout: 18 }, ending: s.state.soul >= 60 ? 'saint' : 'shark' }) },
        { id: 'algorithm', label: 'Blame the algorithm', hint: (s) => (s.flags.hrFriend ? 'It likes you. It said so.' : 'It has feelings now. And logs.'),
          recap: 'Blamed a computer, to its face',
          say: (s) => [s.flags.hrFriend ? 'f16' : s.state.heat >= 30 ? 'f17' : 'f15'],
          outcome: (s) => (!s.flags.hrFriend && s.state.heat >= 30 ? CAUGHT : { stats: { clout: 6, heat: -10 }, ending: 'ghost' }) },
        { id: 'me', label: (s) => (s.flags.loophole ? 'Blame me (clause 309)' : 'Blame me'),
          hint: (s) => (s.flags.loophole ? 'You read it. Nobody else did.' : 'Noble, if your soul checks out.'),
          recap: (s) => (s.flags.loophole ? 'Blamed yourself, with footnotes' : 'Blamed yourself. Voluntarily'),
          say: (s) => [s.flags.loophole ? 'f20' : s.state.soul >= 60 ? 'f18' : 'f19'],
          outcome: (s) => (s.flags.loophole || s.state.soul >= 60 ? { stats: { soul: 15, clout: 10 }, ending: 'saint' } : { stats: { clout: -10, soul: 5 }, ending: 'scapegoat' }) },
      ],
      timeout: { recap: 'Stood very still near a plant',
        say: (s) => [s.state.heat >= 45 ? 'f22' : 'f21'],
        outcome: (s) => (s.state.heat >= 45 ? CAUGHT : { stats: { clout: 4 }, ending: 'ghost' }) },
    },
  ],

  endings: {
    shark: {
      title: 'The Shark', say: ['e01', 'e10'],
      verdict: 'Meets no ethical standards and exceeds every financial one. Recommended for leadership, and for a sturdier fence.',
      cliffhanger: "On your new desk is Gorge's resignation letter. It's dated tomorrow, and it's in your handwriting.",
    },
    saint: {
      title: 'The Saint', say: ['e01', 'e11'],
      verdict: 'Did the right thing on company time, which is theft. HR is checking whether it spreads.',
      cliffhanger: 'Behind your new office wall, someone is walking up the stairs they removed.',
    },
    ghost: {
      title: 'The Ghost', say: ['e01', 'e12'],
      verdict: 'Nobody can confirm this employee exists, which makes them ideal management. Attendance is either perfect or zero.',
      cliffhanger: 'Your new office is already taken. The person in the chair is wearing your lanyard.',
    },
    scapegoat: {
      title: 'The Scapegoat', say: ['e02', 'e13'],
      verdict: 'Personally responsible for a trillion dollars, the weather, and Tuesday. Excellent posture throughout.',
      cliffhanger: "The box they gave you isn't yours. Inside is a gold key, and a photo of Dolores in Gorge's chair.",
    },
  },

  // The clout you end on decides the job title.
  rank: (s, ending) => (ending === 'scapegoat' ? 'Former Intern'
    : s.state.clout >= 70 ? 'Vice President of Blame' : s.state.clout >= 40 ? 'Associate Deputy Nobody' : 'Intern, but Upstairs'),
};
