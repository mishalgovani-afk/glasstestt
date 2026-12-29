# The Post · Chapter one dialogue QA

## Five biggest problems

1. Kevin can thank you for being fast after you barely touch the post. Brenda can call a full pocket empty. Both make the characters sound as though they missed your turn.
2. Buying Kevin’s points sounds like buying victory. You can pay, lose and come up short yourself.
3. The last lift confuses getting the sandwich with eating it. On one route Dolores never asks the question you’re nodding at.
4. The bag can take $60 for a watch you leave behind. It also tells you to sacrifice an item when the shoe is free.
5. The game spends too many words explaining trades and too few on the gestures that cost you something.

## Line changes

IDs refer to `js/content/act1.js` unless a file is named. Keep existing takes outside the stated conditions. Cut means delete only that text.

| Priority | Scene | ID or file | Current | Replacement | Why |
|---|---|---|---|---|---|
| should | 3 · First string | minigames/sort.js | Swipe down. Nobody's looking | Swipe down to nick it. Nobody's looking | DOWN already means the right pipe. |
| should | 4 · Poor first round only | k_hi | You're fast. Fuck. Sorry. I'm Kevin. I've done nineteen nights. | Fuck. Sorry. I'm Kevin. I've done nineteen nights. | Trim the take when Kevin’s plainly faster. |
| should | 5 · Deny kinship | kin.no recap | Said he was nobody | Said you weren't family | You denied kinship, not Eddie’s existence. |
| should | 7 · Recall | act1.js | The big bundle is still on the side. The string has come loose. | There's a big bundle beside the printer. The string's come loose. | A slow player may never have seen it. |
| must | 7 · Trade | ui/trade.js | You can put in $${limit} a session. BUY shares, then SELL if the price rises. | $${limit} per session. BUY shares, then SELL if the price rises. | Fits the hint limit and keeps the cap. |
| must | 7 · Trade | ui/trade.js | CALL bets on a rise. PUT bets on a fall. In 15 seconds you could lose your stake. | CALL for up, PUT for down. Risk your stake for 15 seconds. | Keeps direction, risk and time under thirteen words. |
| must | 8 · Free shoe or wrist | ui/bag.js | Something has to go | Where does it go? | Full pockets still leave legal places. |
| should | 9 · Coffee | minigames/coffee.js | Keep the dot in green | Slide left or right. Stay in green | Gives the missing gesture before the first spill. |
| should | 9 · Split recap | coffee.split | Split the coffee with Kevin | Split the points with Kevin | He doesn’t carry or drink it. |
| could | 9 · Pillows | act1.js | His phone shows him something. He reads it out, because he has never in his life had to keep a secret. | His phone lights up. He reads it aloud. | Give Gorge the punchline. |
| must | 10 · Coat | ui/bag.js | Tap a thing on the coat to see it. Tap one of yours, and she says what she’d pay. | Tap her things for prices. Tap yours for offers. | Two taps, two outcomes, within thirteen words. |
| should | 10 · Second trade | ui/trade.js | So far today | This session | The total resets between trades. |
| must | 11 · Search | ui/bag.js | Move things about. Take as long as you like. The shoe is never searched. | Move things before you tap Ready. She never checks your shoe. | Names the commit button within thirteen words. |
| must | 11 · Legal contents | b_clean | Empty. Lovely. You want to treat yourself to some things. | Nothing for me, then. Lovely. | A clean pocket can be full. |
| must | 11 · Worn watch | sim/story.js | Eleven o’clock. Something in your bag starts to beep. | Eleven o’clock. Your wrist starts to beep. | The player put it on. |
| should | 11 · Confiscation | sim/story.js | She keeps the somebody's pay packet. That's fifteen dollars. | She keeps the pay packet. That's fifteen dollars. | Removes the doubled determiner. |
| should | Bag · Drop | ui/bag.js | You leave the eddie's watch behind. | You leave Eddie's watch behind. | Preserve the name and possessive. |
| could | 12 · Moving post | content/post.js | A sack. It turns over | A sack rolls over | Fits the four-word front without losing motion. |
| must | 13 · Buy points | kevin.bought hint | It's a desk for forty-five dollars | $45. You gain twenty points. He loses twenty. | The gap can exceed forty. |
| should | 13 · Short of cash | sim/story.js | Pay it | Pay what you can | The balance can follow you upstairs. |
| should | 13 · Denied Eddie | act1.js | He's looking at you. “Family,” he says, but not out loud. | He mouths “Family” at you. | Let the player feel caught. |
| could | 13 · GOOD NIGHT, KEVIN | act1.js | Who is this? | Cut | Accounts wishing him luck is cruel enough. |
| should | 14 · Gave it, Kevin short | sandwichTold | Nod / Shake your head | Say he ate it / Say he didn't | Answers Kevin’s request without changing Dolores’s recording. |
| should | 14 · Paid voicemail | voicemail.hear | It's the kindest voice you've heard all night, and it's asking about your tea. | Cut | Eddie’s question does this better. |
| should | End · Lost, Kevin paid | family-kept | He beat you, and he's back on nought, and he said well done. | He beat you. They put him back on nought. | Kevin never congratulated you. |
| could | End · Won, Kevin short | won-nights | It was a fair count, more or less. It has a drawer. Kevin's things are in it, for some reason, in an envelope. | The desk has a drawer. Inside, an envelope with Kevin's things. | Lose the wink. End on what’s left of Kevin. |

## Where a first-time player stalls

- **First belt.** UP means left and DOWN means right. Keep the arrows. Name theft on the downward swipe.
- **Door Nine.** Four full pockets make the watch look impossible to keep. Use the existing placement question if any suitable space is free.
- **Coffee.** I know where the dot belongs but not how to move it. Put the slide instruction on screen.
- **Count.** Show the point transfer. Reuse “You'd be short” on lending and buying whenever paying $45 breaks the budget.
- **Last lift.** If Kevin got the sandwich, answer his request about eating it. Otherwise answer Dolores’s direct question about receiving it.

The bill and board establish the two jobs early. Door Nine gives the desk a personal reason. The final button and Dolores’s answer give the next destination. No extra explanation needed.

## Bugs and repeat steps

1. **$60 lost on cancellation.** Start with $400 in the test harness. Keep the sandwich, buy the certificate and can, keep a recall copy, leave the watch and give Gorge nothing. After paying, choose Buy it back, then Leave it. Compared with declining, cash falls from $268.50 to $208.50 with no watch. The recap records a purchase. Charge and record only after placement.
2. **The sandwich comes back.** At Give it to him, open the bag, eat the sandwich and close it. Keep it remains. Pick it and the foil is warm again. Recheck possession when the choice refreshes. Separately, drop it before meeting Kevin and he sees crumbs. Gate crumbs on `sandwich === 'ate'`.
3. **A clean search means empty.** Put a certificate first, carry no hot goods and tap Ready. Brenda says “Empty.” Reserve that take for empty checked slots. Repeat wearing the watch and the alarm text puts it in the bag.
4. **The desk letter comes back.** Take Brenda’s letter on the last belt, read it, then drop it before the last lift. Press B8. Hold up the desk letter still appears. Test possession and use the existing spoken-answer button if absent.
5. **The points promise fails.** In the harness start with $70, score zero on belts and coffee, give the sandwich, deny kinship, lose the recall, skip trading, get caught at the tin and buy Kevin’s points. You lose 21–68 and owe $96. Keep the arithmetic and correct the hint.
6. **Trading profit resets.** Finish the first session in profit. At the second desk, close a position for a different gain over $1. “So far today” shows only the second gain. Change the label.

## Ten lines to protect

1. `d_notphone` — Didn't say the phone.
2. `b_desk` — One desk going on floor ten. Two of you. I count at midnight, and the most post wins. It's a lovely desk, it's got a drawer.
3. `h_perks` — Welcome to Perks. Browsing is free until a quarter past nine. It is a quarter past nine.
4. `k_tuesday` — Tuesday? Oh, that's nothing. That's nothing, that. He'll still know his name.
5. `k_twodad` — Two, Dad.
6. `g_desk` — A desk? Everybody ought to have a desk. Tell somebody I said so.
7. `k_short` — I'm forty-five short. I've been over it four times. I'm not asking. I'm just saying it to somebody.
8. `h_free` — It is one per household. A place has come free in yours.
9. `b_cake` — You should have some of that cake. It won't keep.
10. `d_lent` — Ninety. For forty-five. You'll do well here.

## Coverage

Reviewed `7a97c8f`. Six separate passes. All 107 spoken lines fit the limit, longest 26 words. Cadence was assessed from text, without an aloud performance or recording audit. Eight test files passed. Simulations covered 432 broke and 2,490 rich choice paths, with all four endings reached across checks and no dead end found. Chromium at 390×844 covered the lift through the bag and the first scoring swipe in a separate run. Later routes were checked by script and simulation. Use `node src/dev/read.mjs sandwich=gave kin=yes recall=sent` because bare IDs silently select defaults.

## Voice verdicts

- **Kevin** counts everything and takes back half of what he says.
- **Dolores** can make a price sound like a verdict.
- **Brenda** calls you sweetheart just when you ought to worry.
- **Gorge** loses interest in people halfway through a sentence and finds it again in butter.
- **HR-9000** delivers devastating news with the manners of a booking clerk.
- **Eddie** gets two fragments and still finds time to check you’ve eaten.
- **Your phone** sells the next few seconds with a smile you can hear.
- **Daniel** asks one ordinary question and makes the lanyard feel stolen.
- **The player** sounds most human in small evasions like “Nobody”.
- **The narrator** is sharpest watching hands and weakest explaining feelings.
