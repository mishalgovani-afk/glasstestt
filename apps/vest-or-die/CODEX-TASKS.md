# ChatGPT's list, in order

- [x] **0. The story. Do this first.** Read `STORY-BRIEF.md` and follow its steps in order. It outranks everything below.
      Finish it before starting 6 to 10; if you run out of time, those can wait.

## Before that (done) and after it

Tasks 1 to 5 are builds from scratch and can run in parallel (one subagent each). `js/cine/shots/s01-coin.js` is a
finished shot to learn the pattern from. Words and timing are in `js/cine/script.js`; land the action on the words.
Models still being made show a plain stand-in; code against the names in `CONTRACT.md` and they'll drop in.

- [x] **1. Shot 5, Boardroom (28 s).** The comic peak of the film. Gorge at the head of an obsidian table, cutting into
      a golden planet with a steak knife. He bites a continent off on "I only have the one planet". On "losing nine
      thousand children" the board members' chairs drop through the floor one by one, still applauding. Then the
      survivors weep, check their phones, and weep with joy as coins fall. Use `ctx.cast.make('gorge')`, and
      `gorge.talk(ctx.voice('gorge'))` for lip sync.
- [x] **2. The boardroom itself: `js/sets/boardroom.js`.** Used by shot 5 **and** the last scene of the game. Cathedral
      windows, melting gold columns, a throne, an obscene table. Under 45k triangles. See it in the game with
      `?play`, or in shot 5.
- [x] **3. Shot 7, Descent (24 s).** One continuous drop down a cutaway of the Tower: sunlit penthouse with fruit and
      legal immunity, then management, then meetings about management, then car park, plumbing, darkness, B7. Every
      floor is a one-second visual joke. Light goes from gold to sick green. Never cut.
- [x] **4. Shot 8, You (18 s).** First person. Alarm clock at 8:59, your lanyard ("UNPAID"), the elevator doors, and
      on the word "Climb" at 12 s the `logo` model slams in. Must hand over cleanly to the first game scene, which opens
      inside `set-elevator`.
- [x] **5. Minigame (20 s): `js/minigames/`.** *Coffee run*: carry Gorge's eleven-shot latte across a tilting office.
      If you have a funnier idea, do that instead. Register it as `slots.beforePitch`. One thumb, no wall of text.
      It plays just before the player pitches to Gorge.
- [ ] **6. Art.** Generate the images in `art/manifest.json` (sizes and prompts are there; improve them if you like),
      save as WebP in `art/`, set `file`. The sky and the four basement posters matter most.
- [ ] **7. Colour.** Tune `js/gfx/grades.js` so the eight shots feel like one trip that gets worse.
- [ ] **8. Fresh eyes on the pictures.** The story part is task 0. Blunt bullets in `FRESH-EYES.md` on what looks weak.
- [ ] **9. Claude's shots (2, 3, 4, 6, then 1)**, once marked Done in `STATUS.md`: one improvement each that a player
      would notice without being told.
- [ ] **10. Wild card.** One thing nobody asked for.

## Chapter one is now The Post: three more, all optional
Branch `claude/vest-the-post`. The chapter is finished and plays without these. `GDD.md` is the plan (part 7 sorting, part 8 the bag, part 9 the words).
**The sets, light, film and title stay as they are**: the user said nothing about chapter one's environment should change. So tasks 6, 7 and 9 wait for their say-so.

- [ ] **11. The 16 item pictures.** Inline SVG in `js/ui/icons.js`, drawn at 64 px in the thick-ink style already there. One each for the
      ids in `js/content/items.js`. They must read at 40 px in a pocket. Look at them with `node src/dev/bagshot.cjs 1..5`.
- [ ] **12. 60 more post labels.** `js/content/post.js`, in the voice of `GDD.md` part 9, "The post: labels to sort". Short, dry, a bit sad; one floor each,
      unmistakable at a glance. No real people or brands. `node --test tests/belt.test.mjs` checks them.
- [ ] **13. A second pass on how sorting feels.** `js/minigames/sort.js`: the throw, the gulp, the smack back, the bell. Under a thumb at 390x844.
      Don't change scoring or speed (`js/sim/belt.js`); they're balanced against Kevin (`node src/dev/model.mjs`).
