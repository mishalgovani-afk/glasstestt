# VEST OR DIE: the plan

> **27 December 2026: `GDD.md` is now the plan for the story, the systems and chapter one.** Chapter one becomes *The Post*. Anything below about Door Nine, the Head of Safety or the inquiry describes the build as it stands today, not what to make next.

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
3. **Chapter one, Door Nine.** Nine scenes, about twenty minutes: basement B7, the boardroom, and floor ten.

**Chapter one is not the game.** The full game runs a few hours at least (`story/FULL-GAME.md`), and its end goal is to
usurp Gorge as CEO. Whom you name tonight, Brenda, Kevin or yourself, decides how chapter two starts. It is never a game
over and no outcome fires the player. Finishing a chapter saves its outcome, stats and flags in the browser
(`vod.chapter1`) for the next chapter to read.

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
| **Ann** | Off the line. Comes out of Door Nine holding her brother's boots. |
| **The woman with the folder** | From legal, floor sixty. Never raises her voice. |
| **The crowd** | Grey people walking out of the door. One instanced mesh. |
| **You** | Daniel. First person. Never seen, frequently blamed. |

## Core loop
`Meeting (pick an option) → the market reacts → trading window → next meeting, one floor closer to the sun`

**Stats:** Cash buys one thing in the last lift down: a voicemail or the printer's memory, never both. Clout, Soul and Heat are saved for later chapters.

**Trading:** prices pause for the first tutorial, then keep moving during meetings. Four tickers. Buy and sell shares, or buy a 15-second CALL or PUT for leverage.

| Ticker | Company | Mood |
|---|---|---|
| GORG | OmniGorge | Your employer. Follows Gorge's temper. |
| AIRR | Breathe+ | Subscription air. Scandal-prone. |
| NAPP | Nappr | Sleep as a service. Hype. |
| DOOM | Doomscroll Media | Rises when things go wrong. |

## Chapter one: Door Nine

**This is the old chapter, still in the code. `GDD.md` part 9 replaces it.**

Adult-rated. Gritty, dirty, sad: a bad trip with a payroll. The jokes are gallows jokes. Nobody explains a clue: not the
safety note, not "You're not him", not page 1 of 2, and not that Kevin has stopped swearing.

You came in to find Eddie. Your first night's work is a form for a door that has been shut since Tuesday, and there are people behind it.

- **Nine scenes:** lift down, Brenda, Kevin at Door Nine, the printer, HR-9000, Gorge's lift with the coffee, the door
  opening, the boardroom, the last lift. It ends on "You haven't got the desk for that floor."
- **Seven choices:** how you sign, who asks for the door, what you do with the page, whose name shut it, what you watch,
  what you buy, whom you name. The boardroom's options depend on what you signed, bought, kept or shredded.
- **Money:** $70 to start. Air goes *up* on "412 voluntary departures"; air and OmniGorge fall when the living walk out.
  $125 buys one thing, and only reading the trades (or selling your signature and shredding the page) gets you there.
  Being broke never blocks the story.
- **Pace:** no timers on choices, no narrator during play. Boxed text is what you do and see.
- **Later:** effects marked "Later" in the story file are flags in `vod.chapter1`. Nothing reads them yet.

## Who builds what
**Claude:** engine, simulation, UI, audio, puppets, Blender sets, title screen, shots 1, 2, 3, 4 and 6.
**ChatGPT:** story, shots 5, 7 and 8 from scratch, the penthouse boardroom (seen in shot 5 *and* the end of the game), the
minigame, all generated art, every colour grade, then a polish pass on Claude's shots.
Ideas go both ways in `FRESH-EYES.md`.

We are building, not reviewing. If it runs and looks better than before, push it.
