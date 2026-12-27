# The Post: what's left, one session per step

Each step below is done by its own fresh session, then handed on. **Read only this file, `GDD.md` part 10 and the parts of the
GDD the step names, then the code you touch.** Take the next step that isn't ticked. When it's shipped: tick it, correct
anything here that has changed, push, and start the session for the next one (see "Handing on").

- [x] 1. The story as data, choices, bill and endings
- [x] 2. Sorting
- [x] 3. The bag, both shops, the search
- [x] 4. Kevin's tin, and trading on a limit
- [x] 5. Saving, "Carry on", easy mode
- [x] 6. Voices for the 73 new lines
- [ ] 7. Feel, then the three full playthroughs and the closing message

## Rules for every step
- What the user asked for: "build ship build ship till chapter one is new and improved. Nothing about the environment should change in chapter one since its the most sinister, but we need inventory management and the initial storyline is boring, rethink it. This whole firing employees is boring. Just give me work to do, i am new i shouldnt have access to central issues in this corporation yet". Later: "ship ship ship", and "Instead of compacting, break steps into different sessions. Better for efficiency".
- `GDD.md` is the only truth. If something feels wrong in play, change the numbers and update the GDD to match.
- No edits to the sets, light, grime or trip effects, the opening film, or the title (it has "Carry on", "Start again" and "Take your time"; leave it there): `assets/set-*`, `js/cine/`, `js/sets/`, `js/gfx/`.
- Keep the dialogue as written. Nobody explains the clues. Unhurried outside the work rounds; choices are untimed.
- Adult and gritty. No sexual content, no real people or brands.
- Work only in `apps/vest-or-die`. Branch `claude/vest-the-post` only. No pull request, no merge, no force push. No model names in commits or files.
- Work alone, no subagents, no review rounds. Settle questions yourself. Every push must be playable to the end.
- Slow commands: keep each under about a minute, run independent ones side by side, at most two browsers at once.

## Shipping
0. `git fetch` and merge the branch first: other sessions push to it, and `ship.sh` still packs when its push is rejected, so check `git status -sb` before refreshing the preview.
1. `OUT=<scratch dir> FOOT="<your commit attribution lines>" src/dev/ship.sh "message"` runs the tests, commits, pushes and packs.
2. Refresh the user's existing private preview, never a new one: https://claude.ai/artifact/WwjbkwAnA4aifwbXX97A3B, slug `f27d6ffc-c4d8-4c9c-8621-d47a4cf43372`. Get the live version with `get_artifact`, look at `list_files`, then `publish_files` with `base_version` and `$OUT/pack/index.html`, `app.js`, and `game.bin` / `title.bin` only when assets changed.

## Handing on
Start the next session with `create_session` (same repository, `source_revision` and `outcome_branch` `claude/vest-the-post`), telling
it to read this file and do the next step. One at a time, never in parallel: they edit the same files. The last one
writes the closing message and reports to the session that asked for the chapter, `session_01JXDJe1TUQYH8SEgga3WPt2`.

## How it fits together
- `js/content/act1.js` lines and beats; `js/sim/story.js` runs them on a `host` (`js/main.js`). A host method that is missing falls back to a no-op in `NO_STAGE`, so a feature with no screen yet is skipped.
- `js/sim/kit.js` is every action on the bag (`limit`, `clout`, `due`, `buy`, `sell`, `spend`...), `js/sim/bag.js` the places, `js/content/items.js` things and shops.
- `js/ui/bag.js` is the bag, both shops, the scrap table (`mode: 'scrap'`) and the search. `ui.bag.allow(false)` hides it during work and trades. If the bag changes while a choice is up, the choice comes back as `'again'` and is asked afresh.
- `js/minigames/` games are called as `play({ root, audio, rng, state, kit, say, ...opts })` and return a result; register them in `index.js` `slots`. `sort.js` is the model to follow.
- `js/sim/nerve.js` and `js/minigames/nerve.js` are the tin. `{ turn: 1 | 0 }` in a beat, or `stage.turn(x)`, turns whoever is on stage away from you and back.
- Trading: `js/ui/trade.js` gets `limit` from the story; `book.left` is what can still go in.
- Saving: `js/sim/save.js` packs and checks a run, `host.save` in `main.js` writes it to `vod.run` as each scene starts, the ending clears it. **Raise `V` there if you change what the chapter keeps in `state`, or rename a beat or an item.** A shock that must outlive its scene goes through `market.later`, not `after`. `?play` also writes `vod.run`.
- "Take your time" is `vod.easy`, read when each game starts: belts at 0.7, tin warning 1 s, Brenda looks at half speed. It isn't part of the run.
- Beats: lift, brenda, sort1, kevin, hatch, sort2, recall, door, coffee, gorge, coat, tin, sort3, count, last. `?play&q=low&mute&seed=9&from=<beat>` starts at one. `window.__vod` has `kit`, `state`, `book`.
- CSS class names are shared by the whole UI. `.done`, `.good`, `.fine`, `.slide`, `.tick` are taken; check before adding one.

## Voices
- Every line in `LINES` is recorded (all 107), and the film's are untouched. If you change a line's words, run `src/voice/make.py` again: it remakes only what changed. Set-up is in its header and in `HANDOFF.md`; the npm and PyPI packages all download from here. Odd pronunciations go in `OVERRIDE` in `phonemes.py`, one-off stress in `EMPHASIS` in `make.py`.
- Checked: each line plays through in the browser at the right length, captions match in five scenes played with sound on, and speech recognition got the words back. Nobody has listened by ear. Weakest: Kevin's `k_payback` ("I'll pay you back"), which the recogniser mishears.

## Step 7: feel and finish
- Tune, breath, board, pictures: whatever is weakest on screen. Sorting and the bag must feel good under a thumb.
- Update `src/dev/bot.cjs` to the new chapter: it still plays the old one. It needs swipes, shops, bag, search, tin, coffee, cards.
- At 390x844 with real swipes and taps, play to the end three times: winning the desk, losing it, and broke with an empty bag. Look at sorting, the bag, a shop, the search and the count.
- Never yet seen working in a browser: the can in sorting round 2.
- ChatGPT's performance pass was merged late (`83636a4`: `stage.js`, `title3d.js`, `gfx/`, smaller GLBs). Since then only Brenda's first scene has been played: watch every scene change, and the title at 320x568.
- Add the GDD's three optional ChatGPT tasks to `CODEX-TASKS.md`. Update `HANDOFF.md` and `STATUS.md`, and delete this file.
- Closing message to the user, short and plain: what's new to play, the preview link, what wasn't tested (a real phone, sound by ear), what is still a stand-in.

## Dev tools
Playwright scripts need `NODE_PATH=/opt/node22/lib/node_modules` and `python3 -m http.server 8123` in the repo root. `OUT` is where pictures go.

| Command | What it does |
|---|---|
| `node src/dev/bagshot.cjs 1..5` | First bag, hatch, coat, search, full bag: real taps and drags, with pictures `b-*.png` |
| `node src/dev/sortshot.cjs sort1 <path prefix> [skill] [setup js] [think ms]` | Plays a sorting round with real swipes |
| `node src/dev/tinshot.cjs tin\|caught\|trade\|gold\|broke\|count\|lose` | The tin, trading and the count, tapped through, with pictures `t-*.png`. Two names at once at most: 20 to 60 s each |
| `node src/dev/saveshot.cjs early\|late\|end` | Saving and easy mode through the title, closing the page between visits, with pictures `v-*.png`. `early` takes about 2 minutes |
| `node src/dev/read.mjs choice=option ...` | Prints a playthrough as a script, instantly |
| `node src/dev/model.mjs` | Who wins the desk, by skill |
| `python3 src/dev/sheet.py out.png a.png b.png ...` | Pictures side by side |

In software rendering `locator.click()` can time out on moving things. Tap with `page.mouse.click` at the element's centre.
