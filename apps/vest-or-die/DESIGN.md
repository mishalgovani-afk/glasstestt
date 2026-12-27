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

Not in the slice: everything after the first promotion, cloud saves, multiplayer.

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

**Stats:** Cash · Clout (gets you promoted) · Soul (unlocks kinder options, very bad for Clout) · Heat (the regulator's
interest in you).

**Trading:** the market never pauses. Four tickers. Buy and sell shares, or buy a 15-second CALL or PUT for leverage.

| Ticker | Company | Mood |
|---|---|---|
| GORG | OmniGorge | Your employer. Follows Gorge's temper. |
| AIRR | Breathe+ | Subscription air. Scandal-prone. |
| NAPP | Nappr | Sleep as a service. Hype. |
| DOOM | Doomscroll Media | Rises when things go wrong. |

## The five minutes
| Time | Beat | Choice | What it changes |
|---|---|---|---|
| 0:00 | Elevator down, Dolores | Take the tip, refuse it, ask about her | Tip on NAPP; Dolores as an ally |
| 0:35 | Brenda's contract | Sign blind, read it, haggle | Clout, Soul, or the **loophole** |
| 1:05 | **Trade 1** | Learn to buy and sell on Nappr's hype | First money |
| 1:40 | Kevin's deck | Steal it, improve it, sabotage it | Kevin as victim, ally or enemy |
| 2:10 | The memo on the printer | Pocket, leak, shred | Whether you know AIRR is about to fall; Heat |
| 2:35 | **Trade 2** | PUT the crash, if you dared | Big money, big Heat |
| 3:10 | HR-9000 | Lie, confess, flatter | Heat and Soul |
| 3:30 | Elevator with Gorge | Pitch, using whatever you collected | Clout; GORG lurches |
| 4:00 | **Trade 3: flash crash** | Buy the dip or ride it down | Everything |
| 4:35 | Who takes the blame? | Kevin, Brenda, the algorithm, you | Which ending |
| 5:00 | Promotion and performance review | | Cliffhanger |

Four endings in the slice: **Shark, Saint, Ghost, Scapegoat**.

## Who builds what
**Claude:** engine, simulation, story, UI, audio, puppets, Blender sets, title screen, shots 1, 2, 3, 4 and 6.
**ChatGPT:** shots 5, 7 and 8 from scratch, the penthouse boardroom (seen in shot 5 *and* the end of the game), the
minigame, all generated art, every colour grade, then a polish pass on Claude's shots.
Ideas go both ways in `FRESH-EYES.md`.

We are building, not reviewing. If it runs and looks better than before, push it.
