// Chapter one: The Post. The story and every word of it are settled in GDD.md, part 9; this file only stages it.
// LINES = every spoken word (id = assets/vo/<id>.mp3). ACT1 = the steps, run by js/sim/story.js (step types are listed there).
const L = (id, who, mood, text) => ({ id, who, text, mood });

export const LINES = [
  L('e_hiya', 'eddie', 'neutral', "Hiya. It's me. Don't"),
  L('p_more', 'phone', 'happy', "Your message continues! One hundred and twenty-five dollars. Shall we?"),
  L('d_rid', 'dolores', 'neutral', "I'd get rid of it."),
  L('d_notphone', 'dolores', 'neutral', "Didn't say the phone."),
  L('d_skinny', 'dolores', 'neutral', "There's a lad in the post. Skinny. See he gets that."),
  L('d_fifty', 'dolores', 'neutral', "Fifty cents. And don't say who it's from."),
  L('d_count', 'dolores', 'neutral', "It's the count tonight. Don't be short."),
  L('d_makeup', 'dolores', 'neutral', "You make it up on nights."),
  L('b_person', 'brenda', 'happy', "Oh, thank fuck. A person. Daniel! Come here, gorgeous. You didn't see a card."),
  L('b_desk', 'brenda', 'happy', "One desk going on floor ten. Two of you. I count at midnight, and the most post wins. It's a lovely desk, it's got a drawer."),
  L('b_wiped', 'brenda', 'smug', "Kevin was on nineteen hundred. I've wiped it. It's fairer on you."),
  L('b_unpaid', 'brenda', 'happy', "Pays? You're an intern, bless you. It's fifty cents back on every tube. Like bottles."),
  L('b_tin', 'brenda', 'neutral', "And whoever's on the post does the burial fund. It's a biscuit tin. Sign there. Nobody's ever wanted it."),
  L('b_go', 'brenda', 'happy', "Up goes left, down goes right. Off you pop. Don't lick anything."),
  L('k_lovely', 'kevin', 'happy', "Up's left. That's it. Lovely."),
  L('k_shit', 'kevin', 'scared', "Shit. Shit. No, got it."),
  L('k_fruit', 'kevin', 'neutral', "I didn't see that. What was it, though?"),
  L('h_mistake', 'hr9000', 'happy', "Thank you for your mistake."),
  L('k_hi', 'kevin', 'happy', "You're fast. Fuck. Sorry. I'm Kevin. I've done nineteen nights."),
  L('k_belt', 'kevin', 'neutral', "Belt had it. Friday. Keep your thumbs in."),
  L('k_egg', 'kevin', 'neutral', "Did she say it wasn't from her? Don't tell my mum about the hand. Is it egg?"),
  L('k_want', 'kevin', 'neutral', "I need that desk. It's nothing personal. You seem all right."),
  L('k_hatch', 'kevin', 'neutral', "There's a hatch round the corner sells kit. It's a fucking robbery. Get the thumb, though. Thumb's good."),
  L('k_peach', 'kevin', 'shock', "Is that real? It's got hair on it."),
  L('h_perks', 'hr9000', 'happy', "Welcome to Perks. Browsing is free until a quarter past nine. It is a quarter past nine."),
  L('h_kin', 'hr9000', 'neutral', "There are forty-one. I can discuss each of them with his next of kin. Are you next of kin, Daniel?"),
  L('h_recorded', 'hr9000', 'happy', "Thank you. I have recorded that."),
  L('h_bonus', 'hr9000', 'happy', "There is a family bonus. Forty dollars. Families do very well here."),
  L('h_question', 'hr9000', 'neutral', "That question is not available on this form."),
  L('h_cert', 'hr9000', 'happy', "You are now excellent. There are no refunds on excellence."),
  L('b_red', 'brenda', 'happy', "Red stamp goes up the middle, my darlings! That's nights. I don't care what the address says."),
  L('k_hey', 'kevin', 'shock', "Hey. Hey! That's yours!"),
  L('k_nights', 'kevin', 'neutral', "It's just nights. You go down, you sleep, and your air's free. My dad's on it."),
  L('k_daysoff', 'kevin', 'sad', "They're meant to get days off."),
  L('h_knew', 'hr9000', 'smug', "You bet before it was announced. I have kept the time."),
  L('h_nobet', 'hr9000', 'happy', "You had the news and you did not use it. Are you well?"),
  L('b_sack', 'brenda', 'happy', "Nights' post wants to be down at Door Nine by ten! Both of you, it's heavy. And don't start chatting to it."),
  L('k_shutup', 'kevin', 'scared', "Shut up. Sorry. Hiya. Shut up a sec."),
  L('k_three', 'kevin', 'scared', "Three. He's started doing three. He always did two."),
  L('k_vocab', 'kevin', 'sad', "Two's “all right”. That's my dad's whole fucking vocabulary. So what's three?"),
  L('k_hours', 'kevin', 'sad', "Since Thursday, ten to eight. Ninety-seven hours of three."),
  L('k_stuff', 'kevin', 'neutral', "They send their things out. They're not allowed them. It'd wake them up."),
  L('k_who', 'kevin', 'neutral', "Who've you got in there?"),
  L('k_tuesday', 'kevin', 'happy', "Tuesday? Oh, that's nothing. That's nothing, that. He'll still know his name."),
  L('k_fair', 'kevin', 'neutral', "No, fair. It's none of my business."),
  L('k_sign', 'kevin', 'angry', "Desk staff can sign people off nights. That's why I want it. That's all it is. I don't even want a fucking drawer."),
  L('k_twodad', 'kevin', 'sad', "Two, Dad."),
  L('b_coffee', 'brenda', 'smug', "Himself wants a coffee in the lift at half past ten. Twenty on the board for somebody with two working hands."),
  L('k_drop', 'kevin', 'sad', "No, go on. I'd only drop it."),
  L('k_split', 'kevin', 'happy', "You don't have to do that. Nobody does that down here. Fuck. Thanks."),
  L('g_coffee', 'gorge', 'happy', "Coffee! Marvellous. Oh, it's dreadful. It tastes of radiator."),
  L('g_post', 'gorge', 'happy', "And which one are you? Don't tell me. You're the post."),
  L('g_know', 'gorge', 'neutral', "Do I know your... no. It's gone. There's butter somewhere."),
  L('g_desk', 'gorge', 'happy', "A desk? Everybody ought to have a desk. Tell somebody I said so."),
  L('g_egg', 'gorge', 'happy', "Is that egg? In foil? Oh, somebody's mother made that. Here. Here's fifty."),
  L('g_mine', 'gorge', 'shock', "That's one of mine. You brought it back! They never bring them back."),
  L('g_pillows', 'gorge', 'neutral', "Nine thousand more pillows. Is that good? I'm told that's very good, for pillows."),
  L('g_drawer', 'gorge', 'neutral', "Is it? I've a whole drawer of them. What an odd thing to do."),
  L('d_drive', 'dolores', 'neutral', "I drive the lift."),
  L('d_pockets', 'dolores', 'neutral', "Pockets are open, if you're short of anything. Cash. I don't do forms."),
  L('d_notthat', 'dolores', 'sad', "Not that one."),
  L('b_mummy', 'brenda', 'sad', "It's Mummy. Is the light on your machine green? Go and look. I'll wait."),
  L('b_hand', 'brenda', 'smug', "That's for funerals, my love."),
  L('b_search', 'brenda', 'sad', "Floor forty says somebody's been at the post. So I've got to look in everybody's bag. It isn't me, it's them."),
  L('b_clean', 'brenda', 'happy', "Empty. Lovely. You want to treat yourself to some things."),
  L('b_found', 'brenda', 'sad', "Oh, sweetheart. And you'd only just got here."),
  L('b_alarm', 'brenda', 'smug', "No alarms on B7, darling. You'll wake somebody."),
  L('b_kevin', 'brenda', 'angry', "Kevin. Kevin, Kevin, Kevin."),
  L('k_notmine', 'kevin', 'scared', "That's not mine. That's not... no. All right."),
  L('b_last', 'brenda', 'happy', "Last belt! If it's crossed out, use the new one. If it's moving, it's nights."),
  L('k_glue', 'kevin', 'scared', "It's stuck. It's stuck to my... don't pull it. Don't fucking pull it."),
  L('k_short', 'kevin', 'scared', "I'm forty-five short. I've been over it four times. I'm not asking. I'm just saying it to somebody."),
  L('k_payback', 'kevin', 'happy', "I'll pay you back. I won't, will I. But I'll have a go."),
  L('k_ninety', 'kevin', 'sad', "Ninety. Yeah. No, that's fair. It's not, but yeah."),
  L('k_points', 'kevin', 'sad', "What, my points? ...Yeah. All right. Take them. Fuck it. Take them."),
  L('k_course', 'kevin', 'sad', "No, course. You've only just got here."),
  L('b_midnight', 'brenda', 'happy', "Midnight! Pens down. Hands where I can see your little faces."),
  L('b_win', 'brenda', 'happy', "Daniel! Floor ten! Oh, I knew. I've got a tummy for people."),
  L('b_lose', 'brenda', 'shock', "Kevin. Well, look at that. It's Kevin."),
  L('h_first', 'hr9000', 'happy', "There is a note. Daniel has family on the premises. Family is placed first."),
  L('b_policy', 'brenda', 'neutral', "Oh. Well, that's only policy, Kev. Nobody's being horrible."),
  L('k_allright', 'kevin', 'neutral', "All right."),
  L('k_again', 'kevin', 'neutral', "Right. Nought, then. Here we go."),
  L('h_hemay', 'hr9000', 'neutral', "Kevin is short. He may make it up on nights."),
  L('k_onehouse', 'kevin', 'scared', "I can't. It's one from a house. My dad's already on."),
  L('h_free', 'hr9000', 'happy', "It is one per household. A place has come free in yours."),
  L('k_thursday', 'kevin', 'neutral', "Thursday. About ten to eight."),
  L('b_cake', 'brenda', 'neutral', "You should have some of that cake. It won't keep."),
  L('k_nothanks', 'kevin', 'neutral', "No, that's fine, thank you."),
  L('k_mum', 'kevin', 'sad', "Would you tell my mum I ate the egg one?"),
  L('k_tea', 'kevin', 'sad', "Would you tell my mum I had my tea?"),
  L('h_youmay', 'hr9000', 'neutral', "You are short. You may make it up on nights."),
  L('v_lanyard', 'voice', 'neutral', "Is that my lanyard?"),
  L('h_already1', 'hr9000', 'neutral', "One per household. There is already one from yours."),
  L('d_ground', 'dolores', 'neutral', "Ground?"),
  L('d_eight', 'dolores', 'angry', "I've just taken my son to eight. He says ask you about a sandwich."),
  L('d_tookhim', 'dolores', 'angry', "I've just taken my son to eight. Did he get his sandwich?"),
  L('d_hates', 'dolores', 'sad', "He hates egg."),
  L('d_without', 'dolores', 'sad', "He went without it. I'd said take it."),
  L('d_owe', 'dolores', 'angry', "That's one you owe me."),
  L('d_paid', 'dolores', 'neutral', "He says you saw him right. I'd not make a habit of it."),
  L('d_lent', 'dolores', 'angry', "Ninety. For forty-five. You'll do well here."),
  L('d_bought', 'dolores', 'angry', "Forty-five dollars. He'd done nineteen nights for that."),
  L('e_eaten', 'eddie', 'neutral', "Nothing to worry about. Have you eaten? Listen"),
  L('d_took', 'dolores', 'neutral', "I took a lad down, Tuesday. He had your face."),
  L('d_notgot', 'dolores', 'neutral', "You haven't got the desk for that floor."),
  L('d_ten', 'dolores', 'neutral', "Ten can't sign for eight. Forty signs for eight."),
];

const note = (text) => ({ note: text }), tap = (label, icon) => ({ tap: [label], icons: [icon] }), off = (id) => ({ off: id }), wait = (s) => ({ wait: s }), sfx = (n) => ({ sfx: n }), show = (o) => ({ show: o }), on = (who, mood) => ({ on: who, mood });
const card = (kind) => (title, lines = [], foot) => ({ card: { kind, title, lines: [lines].flat(), foot } });
const phone = card('phone'), paper = card('paper'), hand = card('hand');
const F = (s) => s.flags, has = (s, id) => s.kit.bag.has(id), nights = (s) => F(s).kevin === 'nights';
const event = (at, sym, pct, text) => ({ at, shock: [sym, pct, 5], news: { sym, text, tone: pct > 0 ? 'good' : 'bad' }, public: true });

const recallTrade = {
  seconds: 30, focus: 'AIRR', tutorial: true, title: 'You know first', goal: "You've read the post. They haven't.",
  events: (s) => [F(s).recall === 'lost' ? event(8, 'AIRR', 30, 'Breathe+ quality is perfect. Nobody has complained') : event(8, 'AIRR', -35, 'Breathe+ recalls batch 309. Customers report “a man”')],
  after: ({ result }) => {
    const early = result.entries.some((e) => e.sym === 'AIRR' && e.type !== 'settle' && e.t < result.publicAt - 1e-9);
    return early ? [{ flags: { knew: true }, stats: { heat: 5 } }, off('h_knew')] : result.entries.length ? [] : off('h_nobet');
  },
};
const pillowTrade = { seconds: 30, focus: 'NAPP', title: 'Pillows', goal: 'He said it out loud. In a lift.', events: [event(8, 'NAPP', 34, 'Nappr wins order for 9,000 pillows. Will not say whose heads')] };

export const ACT1 = {
  chapter: 1, next: 'Next, chapter two. Sweet dreams.',
  beats: [
    { id: 'lift', scene: 'elevator-down', floor: 'B7', play: [
      on('dolores'), wait(2.2),
      note("A brass lift, going down. A man's winter coat hangs on the hook behind her."),
      note("Your lanyard says DANIEL. That was the last intern's name. Printing costs money."),
      phone('EDDIE', 'Voicemail. Tuesday.', '5 min 12 sec'),
      note('Your brother works here. He rang on Tuesday. You saw it, and turned the phone over.'),
      tap('Play it'), off('e_hiya'), sfx('click'), off('p_more'),
      wait(1.8), note('She is looking at your face. It goes on too long.'),
      'd_rid', note('You put the phone away.'), wait(0.8), 'd_notphone',
      note('She holds out something square, wrapped in foil, the corners folded like a hospital bed.'),
      'd_skinny', tap('Take it', 'sandwich'), { give: 'sandwich' }, note('Her hand stays out.'), 'd_fifty', { cash: -0.5 }, wait(0.6),
      tap("Ask her what it's like"), 'd_count', tap("Ask what happens if you're short"), 'd_makeup',
      note('She straightens the sleeve of the coat. The lift stops.'), sfx('ding'), wait(0.8),
    ] },
    { id: 'brenda', scene: 'basement', play: [
      wait(1.6), note('B7. Mail and interns. The pipes breathe in when you do.'),
      on('brenda'), note('A woman is writing in a very large card. She sees you, and sits on it.'),
      'b_person', 'b_desk', 'b_wiped', note("A boy at the tubes looks at the clean blackboard. He doesn't say anything."),
      tap('Ask what it pays'), 'b_unpaid',
      paper("TONIGHT'S BILL", ['Lanyard, hire of: $15', 'Light: $10', 'Standing charge, for standing: $20', 'Air, four hours: $60', 'Induction, including this: $13', 'Burial fund: $2'], '$120. Due at midnight.'),
      'b_tin', tap('Sign'), { card: { kind: 'paper', title: 'TREASURER', lines: [], sign: true } }, sfx('stamp'),
      note("One letter and a long line, the way Eddie taught you when you were six. It could be anybody's name."),
      'b_go',
    ] },
    { id: 'sort1', scene: 'printer', play: [wait(0.8), { sort: 1 }, { board: true }] },
    { id: 'kevin', scene: 'basement', play: [
      on('kevin'), wait(0.8), 'k_hi', note('Two of his fingers are taped to a teaspoon.'), tap('Look at the hand'), 'k_belt',
      (s) => (has(s, 'sandwich') ? { choose: { id: 'sandwich', prompt: "There's a lad in the post. Skinny.", options: [
        { id: 'gave', label: 'Give it to him', hint: "It's his", item: 'sandwich', take: 'sandwich', flags: { sandwich: 'gave' }, stats: { soul: 5 }, recap: 'Gave Kevin his sandwich', play: [
          'k_egg', note('He looks at the corners of the foil for a bit. He puts it in his bag without opening it.')] },
        { id: 'kept', label: 'Keep it', hint: 'You might be hungry. So might somebody else', flags: { sandwich: 'kept' }, recap: 'Kept the sandwich', play: [note('The foil is still warm. You do your bag up.')] },
      ] } } : note("He looks at the crumbs on your lanyard. He doesn't ask.")),
      'k_want', 'k_hatch',
      (s) => (has(s, 'peach') ? { tap: ['Give him the peach', 'Say nothing'], icons: ['peach'], needs: true, then: [[{ take: 'peach', flags: { peach: 'kevin' }, stats: { soul: 5 }, recap: 'Gave Kevin a peach' }, 'k_peach']] } : []),
    ] },
    { id: 'hatch', scene: 'hr', play: [
      wait(1.2), on('hr9000', 'happy'), wait(0.6), 'h_perks', { cash: -1 }, tap("Ask if there's an Eddie here"), 'h_kin',
      { choose: { id: 'kin', prompt: 'Are you next of kin?', options: [
        { id: 'yes', label: 'Yes', hint: "It's true", flags: { kin: 'yes' }, stats: { soul: 5 }, cash: 40, recap: 'Said you were his family', play: ['h_recorded', 'h_bonus'] },
        { id: 'no', label: 'No', hint: 'Kevin has come in behind you', flags: { kin: 'no' }, stats: { soul: -5 }, recap: 'Said he was nobody', play: [note("It's the second time you've turned him face down."), 'h_recorded'] },
      ] } },
      tap("Ask which one's mine"), 'h_question', { shop: 'hatch' },
      (s) => (F(s).bought?.includes('cert') ? 'h_cert' : []),
      (s) => (F(s).bought?.includes('can') ? note('Batch 309. Somebody has breathed on the label from the inside.') : []),
    ] },
    { id: 'sort2', scene: 'printer', play: [
      wait(0.6), off('b_red'), { sort: 2 }, { music: null, breath: 0.5 },
      { card: { kind: 'hand', title: 'EDDIE', lines: ['Pumps, OmniGorge'], inked: 'NIGHTS' } }, note("It's your handwriting. It's the Christmas card. You put it inside your shirt."),
      { music: 'office', breath: 0.03 }, { board: true }, on('kevin'), tap('Ask him what nights is'), 'k_nights', 'k_daysoff',
    ] },
    { id: 'recall', scene: 'printer', play: [
      on(null), note('Kevin goes to rinse his hand.'), note('The big bundle is still on the side. The string has come loose.'),
      paper('BREATHE+ RECALL', ['Batch 309.', 'Some customers have reported hearing somebody. This is normal.'], 'Forty thousand copies. Urgent.'),
      { choose: { id: 'recall', prompt: 'What do you do with it?', options: [
        { id: 'sent', label: 'Send it up', hint: "It's the job. Five on the board", flags: { recall: 'sent' }, tally: { you: 5 }, recap: 'Sent the recall up' },
        { id: 'lost', label: 'Drop it behind the printer', hint: 'Nobody would know. Heat', flags: { recall: 'lost' }, stats: { heat: 10, soul: -8 }, recap: 'Lost the recall behind a printer' },
        { id: 'kept', label: 'Send it, and keep one', hint: "Takes a pocket. You don't know why you want it", hide: (s) => !s.kit.bag.room(), flags: { recall: 'kept' }, tally: { you: 5 }, stats: { heat: 5 }, recap: 'Kept a copy of the recall', play: [{ give: 'recall' }] },
      ] } },
      note("Your phone wakes up. It would like to know if you've heard anything."), { trade: recallTrade },
    ] },
    { id: 'door', scene: 'door-nine', play: [
      { breath: 0.16 }, show({ door: 0 }), wait(1.6), off('b_sack'),
      note('The gate opens on red light. The corridor is hot. At the end is a steel door with a 9 on it, and a metal drum set into it, like the night safe at a bank.'),
      note('This is as far as the post goes.'),
      on('kevin', 'scared'), note('Kevin has let go of the sack, and put his ear to a pipe.'),
      'k_shutup', sfx('knock3'), wait(2.4), 'k_three', 'k_vocab',
      tap('Listen'), { breath: 0.5 }, wait(1), note('Kevin goes quiet. Behind the steel, a great many people breathe in. You wait for them to breathe out.'), wait(5), note('In, in. Out.'), { breath: 0.16 }, 'k_hours',
      tap('Put the post in the drum'), show({ drum: 1 }), sfx('drag'), wait(1), note("It goes round full and comes back empty. That's the whole job."),
      tap("Put Eddie's card in"), show({ drum: 1 }), sfx('drag'), wait(2), show({ drum: 1 }), note('It goes round. It comes back.'),
      note("The card's gone. There's a watch in the drum, still warm. A cheap one, with an alarm. You bought it for him."), hand('309', [], 'scratched on the back'), 'k_stuff',
      { give: 'watch', choose: true }, 'k_who',
      { choose: { id: 'told', prompt: 'Who have you got?', options: [
        { id: 'yes', label: 'My brother', hint: "He'll know what you're here for", flags: { told: 'yes' }, stats: { soul: 5 }, recap: 'Told Kevin about Eddie', play: [tap('Say since Tuesday'), 'k_tuesday'] },
        { id: 'no', label: 'Nobody', hint: "He'll believe you", flags: { told: 'no' }, stats: { soul: -5 }, recap: 'Told Kevin you had nobody', play: ['k_fair'] },
      ] } },
      tap('Look at the door'), 'k_sign', note('One desk.'),
      note('He knocks on the pipe with the teaspoon.'), sfx('knock2'), wait(2.4), sfx('knock3'), wait(2.4), 'k_twodad', wait(0.8),
    ] },
    { id: 'coffee', scene: 'basement', play: [
      { breath: 0.03 },
      on('brenda'), wait(0.6), 'b_coffee', { board: true }, note('Kevin puts his hand in his pocket.'),
      { choose: { id: 'coffee', prompt: 'Who takes the tray?', options: [
        { id: 'took', label: 'Take it', hint: "Twenty, all yours. If you don't spill", flags: { coffee: 'took' }, stats: { soul: -5 }, recap: 'Took the coffee run', play: ['k_drop'] },
        { id: 'split', label: "Say you'll split it with him", hint: "Ten each. If you don't spill", flags: { coffee: 'split' }, stats: { soul: 8 }, recap: 'Split the coffee with Kevin', play: ['k_split'] },
      ] } },
    ] },
    { id: 'gorge', scene: 'elevator-gorge', play: [
      { carry: true }, on('gorge'), wait(1), note('He gets in with a lobster in a napkin. Dolores faces the buttons.'),
      (s) => (F(s).tray >= 0.55 ? [note('The tray is steady. He likes that.'), { stats: { clout: 5 } }] : note("It's all over his shoe. You do the rest of this on your knees.")),
      'g_coffee', note('He drinks all of it. He looks down to see what brought it.'), 'g_post',
      note('He looks from the lanyard to your face, and stops chewing.'), wait(1.2), 'g_know',
      { choose: { id: 'gorge', prompt: "He's looking at you.", options: [
        { id: 'nothing', label: 'Say nothing', hint: 'Interns are furniture', recap: 'Said nothing to Gorge', play: [note("He forgets you while he's looking at you.")] },
        { id: 'desk', label: 'Ask him for the desk', hint: 'Up is up', clout: 25, lockedHint: "He'd have to know you exist. Clout 25", flags: { asked: true }, tally: { you: 5 }, recap: 'Asked Gorge for the desk', play: ['g_desk'] },
        { id: 'sandwich', label: 'The sandwich', hint: "It was somebody's", item: 'sandwich', take: 'sandwich', flags: { sandwich: 'gorge' }, cash: 50, stats: { clout: 5 }, recap: "Fed Gorge somebody's sandwich", play: ['g_egg'] },
        { id: 'peach', label: 'The peach', hint: "It's one of his", item: 'peach', take: 'peach', flags: { peach: 'gorge' }, stats: { clout: 10, heat: 5 }, recap: 'Gave Gorge his own peach', play: ['g_mine'] },
      ] } },
      note('His phone shows him something. He reads it out, because he has never in his life had to keep a secret.'), 'g_pillows',
      on(null), note("He gets out. On the carpet there's a gold cufflink."),
      { choose: { id: 'cuff', prompt: 'The cufflink', options: [
        { id: 'kept', label: 'Pick it up', hint: 'Gold. Takes a pocket. Heat', hide: (s) => !s.kit.bag.room(), flags: { cuff: 'kept' }, stats: { heat: 10 }, recap: "Pocketed Gorge's cufflink", play: [{ give: 'cuff' }] },
        { id: 'returned', label: 'Call him back', hint: "He'll remember you", flags: { cuff: 'returned' }, stats: { clout: 10 }, recap: 'Gave the cufflink back', play: ['g_drawer'] },
        { id: 'left', label: 'Leave it', hint: 'Dolores is looking at the ceiling', flags: { cuff: 'left' }, recap: 'Left the cufflink', play: [note("When you look again, it isn't there.")] },
      ] } },
    ] },
    { id: 'coat', scene: 'elevator-down', play: [
      on('dolores'), wait(0.8), tap('Ask her what she saw'), 'd_drive', 'd_pockets',
      note('She turns the coat round on its hook. Things in every pocket. People leave them in the lift, on the way down.'),
      { shop: 'coat' }, note("Between floors there's one bar of signal."), { trade: pillowTrade },
    ] },
    { id: 'tin', scene: 'basement', play: [
      on('brenda'), { turn: 1 }, wait(0.6), note("Brenda has her back to you. She's on the phone. The biscuit tin is open at her elbow."), 'b_mummy',
      { choose: { id: 'tin', prompt: 'The burial fund', options: [
        { id: 'leave', label: 'Leave it', hint: "It's only a biscuit tin", flags: { tin: 0 }, recap: 'Left the burial fund alone' },
        { id: 'hand', label: 'Put your hand in', hint: "You're the treasurer", stats: { soul: -5 }, recap: 'Put your hand in the burial fund', play: [{ nerve: 'tin' }, (s) => (F(s).caught ? ['b_hand', { turn: 1 }] : [])] },
      ] } },
      note('She rings off.'), { turn: 0 }, wait(0.5), 'b_search', (s) => (F(s).peach ? [] : note("There's juice on her chin.")), { search: true },
    ] },
    { id: 'sort3', scene: 'printer', play: [
      wait(0.6), off('b_last'), (s) => prank(s), { sort: 3 },
      (s) => (F(s).letter ? [note('You go round the side of the printer and open it.'), paper('FLOOR TEN. ONE DESK.', ['Give it to Daniel. Family first.'], 'Dated: Friday.'), note("You didn't apply until Saturday."), { flags: { letter: 'read' }, stats: { soul: -3 } }] : []),
    ] },
    { id: 'count', scene: 'basement', play: [
      { cashOut: true }, wait(0.8), note('Three minutes to midnight.'), on('kevin', 'scared'), note("He's got his money out on the table in little piles."), 'k_short',
      { choose: { id: 'kevin', prompt: "Kevin's forty-five dollars", options: [
        { id: 'paid', label: 'Pay it', cost: 45, hint: (s) => (s.kit.cash - 45 < s.kit.due ? "You'd be short" : "You can't spend it twice"), flags: { kevin: 'paid' }, stats: { soul: 15 }, recap: "Paid Kevin's bill", play: ['k_payback'] },
        { id: 'lent', label: 'Lend it, at double', cost: 45, soulMax: 45, lockedHint: "You couldn't. Not yet", hint: "He'll sign anything", flags: { kevin: 'lent' }, stats: { soul: -10 }, recap: 'Lent Kevin $45, at double', play: ['k_ninety'] },
        { id: 'bought', label: 'Buy his points with it', cost: 45, hide: (s) => s.total() >= s.state.tally.kevin, hint: "It's a desk for forty-five dollars", flags: { kevin: 'bought' }, tally: { you: 20, kevin: -20 }, stats: { soul: -8 }, recap: "Bought Kevin's points", play: ['k_points'] },
        { id: 'nights', label: 'Let him be short', hint: "It isn't your bill", flags: { kevin: 'nights' }, stats: { soul: -12 }, recap: 'Let Kevin be short', play: ['k_course'] },
      ] } },
      on('brenda', 'happy'), 'b_midnight', { board: 'final' },
      (s) => (F(s).won ? ['b_win', note('Kevin claps. He does it properly, with both hands.'), F(s).asked ? note('Somebody upstairs had said something, too.') : []]
        : ['b_lose', on('kevin', 'shock'), note('Kevin has put his good hand over his mouth.'), 'h_first', 'b_policy', 'k_allright', F(s).told === 'no' ? note("He's looking at you. “Family,” he says, but not out loud.") : []]),
      { bill: true, last: watch }, watch,
      (s) => (nights(s) ? [
        'h_hemay', 'k_onehouse', 'h_free', { music: null, breath: 0 }, wait(3), 'k_thursday', wait(1.4), note("That's when it went to three."), wait(0.8),
        note("Brenda brings out the card. It's big enough for a whole department to sign."), hand('GOOD NIGHT, KEVIN', ['Sweet dreams! x', 'Good luck from all in Accounts', 'Who is this?']),
        'b_cake', 'k_nothanks', F(s).sandwich === 'gave' ? 'k_mum' : 'k_tea', wait(1.6),
      ] : [on('kevin', 'neutral'), note('Kevin pays his bill in coins. It takes a while. Nobody says anything.'), note('Brenda slides the big card back under the cake.'), 'k_again']),
      (s) => (F(s).short ? [
        'h_youmay', on(null), { scene: 'basement-eight' }, { floor: 'B8' }, wait(2.4), note('The doors open on the dark. A great many people are asleep in it.'), { breath: 0.5 }, wait(1.6), off('v_lanyard'), wait(1.6), off('h_already1'),
        { breath: 0.03 }, sfx('ding'), note('The doors close again.'), note('What you owe has been moved to your new desk.')] : []),
    ] },
    { id: 'last', play: [
      (s) => ({ scene: nights(s) ? 'elevator-last' : 'elevator-down' }), { floor: 'B7' }, wait(1.8), note('One in the morning.'), on('dolores'), wait(0.8), 'd_ground', tap('Say ten'), wait(0.8),
      (s) => ({ paid: 'd_paid', lent: 'd_lent', bought: 'd_bought', nights: [
        F(s).sandwich === 'gave' ? 'd_eight' : 'd_tookhim', { tap: ['Nod', 'Shake your head'], flag: 'sandwichTold', values: ['lied', 'told'] }, wait(0.8), 'd_hates', wait(1), 'd_without',
        note('She moves the coat an inch, so it sits straight.'), 'd_owe'] })[F(s).kevin],
      note('Your phone lights up your chin.'), phone('EDDIE', 'Voicemail. Tuesday.', '5 min 09 sec left'),
      { choose: { id: 'voicemail', prompt: 'The message', options: [
        { id: 'hear', label: 'Hear a bit more', hint: '$125', cost: 125, flags: { voicemail: true }, recap: 'Paid $125 to hear Eddie', play: [off('e_eaten'), wait(1.4), note("It's the kindest voice you've heard all night, and it's asking about your tea.")] },
        { id: 'over', label: 'Turn it over', hint: '', flags: { voicemail: false }, recap: 'Turned the phone over again' },
      ] } },
      wait(0.8), 'd_took', wait(1.2), note("She has known since nine o'clock."),
      tap('Press B8'), sfx('tick'), note("It doesn't light."), 'd_notgot',
      (s) => tap(F(s).letter ? 'Hold up the desk letter' : "Say you've got a desk now"), 'd_ten',
      note('Eddie is one floor below you. The only way down is up.'), note('The lift starts to climb.'), { floor: '10' }, wait(2), sfx('knockfar'), wait(3), note('Three.'), wait(0.6),
      { end: (s) => `${F(s).won ? 'won' : 'family'}-${nights(s) ? 'nights' : 'kept'}` },
    ] },
  ],
  rank: () => 'Junior, floor 10',
  endings: {
    'won-nights': { title: 'You got the desk', verdict: "It was a fair count, more or less. It has a drawer. Kevin's things are in it, for some reason, in an envelope." },
    'won-kept': { title: 'You got the desk', verdict: 'Kevin is still in the post, on nought. He waved.' },
    'family-nights': { title: 'They gave you the desk', verdict: "He beat you. Everybody saw. It's your name on the drawer, and his on a card." },
    'family-kept': { title: 'They gave you the desk', verdict: "He beat you, and he's back on nought, and he said well done." },
  },
  short: (s) => (F(s).short ? ` You start on ten owing $${F(s).debt}.` : ''),
  cliffhanger: 'February. Floor ten. A headset, a list of people who are short, and Eddie one floor below where you started.',
};

// Before the last belt: whatever you bought from the coat for him.
function prank(s) {
  const kit = [['glue', "Glue Kevin's tray", [{ take: 'glue', flags: { glued: true }, tally: { kevin: -12 }, stats: { soul: -10, heat: 5 }, recap: "Glued Kevin's tray" }, off('k_glue')]],
    ['stamp', "Stamp Kevin's pile", { take: 'stamp', flags: { stamped: true }, tally: { kevin: -10 }, stats: { soul: -8, heat: 5 }, recap: "Stamped Kevin's post for nights" }]].filter(([id]) => s.kit.bag.holds(id));
  return kit.length ? { tap: [...kit.map((k) => k[1]), 'Just start'], icons: kit.map((k) => k[0]), needs: true, then: kit.map((k) => [k[2], prank]) } : [];
}
// Eddie's watch, at midnight: hers to sell back, or yours to sell. Straight after the bill, or before it if you can't pay.
function watch(s) {
  const f = F(s); if (f.watch) return [];
  const sell = { cash: 60, take: 'watch', flags: { watch: 'sold' }, recap: "Sold Eddie's watch for $60" }, buy = { cash: -60, flags: { watch: 'kept' }, recap: "Bought Eddie's watch back" };
  if (has(s, 'watch')) return [on('brenda', 'smug'), note("Brenda's seen the watch. She'll give you sixty for it."), { tap: ['Sell it', 'Keep it'], icons: ['watch'], needs: true, then: [sell, { flags: { watch: 'kept' } }] }];
  if (s.kit.cash < 60) return { flags: { watch: 'left' } };
  return [on('brenda', 'smug'), note('She holds up the watch. “It came back up. Sixty.”'), { tap: ['Buy it back', 'Leave it'], icons: ['watch'], then: [[buy, { give: 'watch', choose: true }, (x) => (has(x, 'watch') ? [] : { flags: { watch: 'left' } })], { flags: { watch: 'left' } }] }];
}
