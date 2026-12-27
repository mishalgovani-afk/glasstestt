# VEST OR DIE: the plan

**One line:** climb the ladder of the greediest company on Earth by making bad choices, and trade the stock market
those choices move, live, between meetings.

**The pun is the game.** "Options" are what you pick in a meeting *and* what you trade on your phone. A choice in a
meeting moves a price. A price you bet on changes which choices you can afford.

## Look: acid cartoon, real materials
- **Cartoon in the shape, photo in the surface.** Huge heads, tiny legs, bulging eyes. But skin has pores, gold is real
  gold, suits have weave, eyes are wet.
- **Acid in the light.** Lime, hot magenta, tangerine and ultraviolet lamps. Shadows go violet, never grey.
- **Things melt when money is involved.** Screen warp is a storytelling tool: use it on greed, crashes and big wins only.
- Never: flat clip-art, neon grid, generic cyberpunk, real people, real brands.

## The phone budget (go to the limit, not over it)
| Budget | Limit |
|---|---|
| Frame rate | 60 fps on a recent phone, never under 30 on a 4-year-old one |
| Triangles on screen | 180k |
| Draw calls | 90 |
| Any texture | 2048 px, WebP |
| First load (title screen usable) | 3 MB |
| Whole slice | 14 MB |
| Real-time shadow maps | 1, at 1024 px, high tier only |

How we afford it: light is path-traced in Blender Cycles and **baked** into the sets, so bounce light costs nothing at
runtime. `js/gfx/quality.js` measures frame time and scales resolution before anyone notices.

## The slice being built now
1. **Title screen.** The Tower at acid sunset, melting gold logo, live ticker.
2. **Opening cinematic, 3:00.** Eight shots, real-time 3D, narrated, skippable.
3. **First five minutes of play.** Basement B7 to your first promotion.

**Chapter one is not the game.** The full game runs a few hours at least, and its end goal is to usurp Gorge as CEO.
Saint, Shark, Ghost and Scapegoat are chapter one *outcomes*: how you start chapter two, never a game over. No outcome
fires the player for good. Even the Scapegoat stays in the building, in basement eight. Finishing a chapter saves its
outcome, stats and flags in the browser (`vod.chapter1`) for the next chapter to read.

Not in the slice: everything after chapter one, cloud saves, multiplayer.

## Cinematic (180 s)
| # | Shot | s | The joke |
|---|---|---|---|
| 1 | Coin | 20 | In the beginning there was nothing. Then somebody charged for it. |
| 2 | City | 22 | A skyline of gold bars. The Market saw that it was good, so it raised the price. |
| 3 | Breathe+ | 24 | An advert for a subscription to air. |
| 4 | Factory | 24 | New hires on a conveyor, stamped with their depreciation. |
| 5 | Boardroom | 28 | Gorge eats a golden planet and lays off nine thousand "children". |
| 6 | Line goes up | 20 | The share price is a rollercoaster. The track ends. |
| 7 | Descent | 24 | From the penthouse, down past management, past plumbing, past hope. |
| 8 | You | 18 | Day one. Unpaid. Unvested. Logo slam, straight into play. |

## Cast
| Who | What they are |
|---|---|
| **Sir Maximilian Gorge III** | CEO. A boulder of appetite with a gold tooth. Calls everyone "asset". |
| **Brenda Vile** | Chief of Vibes, Middle Management. Smile never reaches the eyes, or the ears. |
| **Kevin** | The other intern. Talented, honest, doomed. |
| **Dolores** | Runs the elevator. Thirty-one years. Quietly the best trader in the building. |
| **HR-9000** | A smile on a monitor. |
| **You** | First person. Never seen, frequently blamed. |

## Core loop
`Meeting (pick an option) → the market reacts → trading window → next meeting, one floor closer to the sun`

**Stats:** Cash buys an audit. Clout unlocks the buyout. Soul and Heat decide whether a rescue earns a clean record.

**Trading:** prices pause for the first tutorial, then keep moving during meetings. Four tickers. Buy and sell shares, or buy a 15-second CALL or PUT for leverage.

| Ticker | Company | Mood |
|---|---|---|
| GORG | OmniGorge | Your employer. Follows Gorge's temper. |
| AIRR | Breathe+ | Subscription air. Scandal-prone. |
| NAPP | Nappr | Sleep as a service. Hype. |
| DOOM | Doomscroll Media | Rises when things go wrong. |

## The five minutes — Who gets a key?

Get the one paid job upstairs. Dolores runs the lift. Her son Kevin is the other intern.
The last manager took the fall for Gorge's layoffs, leaving a vacancy and nine thousand locked badges.
Brenda offers a contract. Sign fast for influence, negotiate a $40 advance toward an audit,
or read clause 309 and discover that only a manager can accept liability.

Kevin's mum used to work a second shift opening Breathe+ valves. Slide nine puts the dismissed
crew back on shift before the reserve tanks run dry. Share credit and Kevin will testify,
steal it for Clout and he'll keep the original, or leave his name alone and let him keep the credit.
The printer gives you Brenda's signed order to lock out the crew. Publish it and AIRR falls now,
keep it and trade ahead of the bulletin under HR surveillance, or shred it to sustain the cover story.
A $125 independent audit can recover the order or get tainted evidence admitted.

Gorge only sees whoever carries his coffee. Keep the latte full to earn Clout.
Sell him the recall, triple the price, or spend influence on a worker takeover.
GORG sells off on payroll costs, rises then tanks on empty pipes, or loses a division and its liabilities.
Dolores explains the move before you trade. Afterward she reports whose badge works.

At the inquiry, name Brenda with admissible proof, frame Kevin, take responsibility, or buy the audit.
Kevin can defend a partner or expose a thief. A clean rescue can earn Saint, a profitable betrayal
Shark, a procedural escape Ghost, and an exposed lie or an unprotected confession Scapegoat.
The review names the outcome for the crew. Decisions wait for a tap. Only the two markets and coffee run use clocks.

## Who builds what
**Claude:** engine, simulation, UI, audio, puppets, Blender sets, title screen, shots 1, 2, 3, 4 and 6.
**ChatGPT:** story, shots 5, 7 and 8 from scratch, the penthouse boardroom (seen in shot 5 *and* the end of the game), the
minigame, all generated art, every colour grade, then a polish pass on Claude's shots.
Ideas go both ways in `FRESH-EYES.md`.

We are building, not reviewing. If it runs and looks better than before, push it.
