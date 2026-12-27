# Handoff

Read this, then `STATUS.md`. `GDD.md` is the plan and the only truth about story, rules and numbers: read the part you need, not all of it.

## What the user asked for
- A satirical options-matter game: climb the corporate ladder, trade a live market between choices. Funky acid cartoon
  shapes, hyperreal surfaces, right at the limit of what a phone can run.
- For now **only** the start screen, the 3-minute opening film and chapter one. This is the start of a game lasting hours; the end goal is to usurp the CEO. No outcome ends the game.
- Chapter one, in their words: "build ship build ship till chapter one is new and improved. Nothing about the environment should change in chapter one since its the most sinister, but we need inventory management and the initial storyline is boring, rethink it. This whole firing employees is boring. Just give me work to do, i am new i shouldnt have access to central issues in this corporation yet".
- **Adult-rated, gritty, dirty, sad, acid bad trip.** Swearing is right. No cosy helpers. No sexual content, no real people or brands.
- Leave the film alone for now, including its mispronounced lines. They will have it remade.
- **Ship every little change:** push it and refresh the private preview straight away, same link. Not much code review, no over-testing.
- Big jobs: "Instead of compacting, break steps into different sessions. Better for efficiency". One session at a time, a notes file between them.
- Claude and ChatGPT build it together. ChatGPT should be able to start from the single word "go" (`AGENTS.md` here and in the repo root).

## Where it is
- Branch `claude/vest-the-post`, pushed. **Not merged to `main`**, which is what the public site publishes. Merging is the user's call.
- Chapter one is **The Post** (`GDD.md` part 9), all fourteen scenes, finished and voiced: sorting, the bag, two shops, the burial tin, the search, two trades on a limit, the count, four endings, saving.
- Private preview the user plays on: https://claude.ai/artifact/WwjbkwAnA4aifwbXX97A3B

## Rules
- If something feels wrong in play, change the numbers and update `GDD.md` to match. Keep the dialogue as written. Nobody explains the clues. Unhurried outside the work rounds; choices are untimed.
- Chapter one's look stays: `assets/set-*`, `js/cine/`, `js/sets/`, `js/gfx/`, and the title.

## Shipping
0. `git fetch` and merge the branch first. `ship.sh` still packs when its push is rejected, so check `git status -sb` before refreshing the preview.
1. `OUT=<scratch dir> FOOT="<your commit attribution lines>" src/dev/ship.sh "message"` runs the tests, commits, pushes and packs.
2. Refresh the existing preview, never a new one: slug `f27d6ffc-c4d8-4c9c-8621-d47a4cf43372`. `get_artifact` for the live version, `list_files`, then `publish_files` with `base_version`, `$OUT/pack/index.html` and `app.js`, and `game.bin` / `title.bin` only when their sha256 differs.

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
- Every line in `LINES` is recorded (all 107), and the film's are untouched. If you change a line's words, run `src/voice/make.py` again: it remakes only what changed. Set-up is in its header and at the end of this file; the npm and PyPI packages all download from here. Odd pronunciations go in `OVERRIDE` in `phonemes.py`, one-off stress in `EMPHASIS` in `make.py`.
- Checked: each line plays through in the browser at the right length, captions match in five scenes played with sound on, and speech recognition got the words back. Nobody has listened by ear. Weakest: Kevin's `k_payback` ("I'll pay you back"), which the recogniser mishears.

## Stand-ins
- The film still tells the old story.
- Item pictures are simple inline drawings. Posters and sky are painted in code. ChatGPT's tasks 6 and 11 replace them.
- Voices are synthetic.

## Tested
- 41 tests. Three whole playthroughs at 390x844 with real touches in a desktop browser (27 December 2026): winning the desk, losing it, and broke with an empty bag. Every scene change watched on film, the title at 320x568.

## Not tested
- Any real phone: frame rate, heat, Safari, iOS sound. Sound was measured, never listened to.

## Next
1. The user is having ChatGPT check the dialogue (wording only). If lines change, `src/voice/make.py` remakes just those.
2. The user plays it on a phone. Then chapter two (`GDD.md` part 5): it reads the `vod.chapter1` save.

## Tools
Run `python3 -m http.server 8123` in the repo root first. Playwright scripts need `NODE_PATH=/opt/node22/lib/node_modules`; `OUT` is where pictures go.

| Command | What it does |
|---|---|
| `node src/dev/bot.cjs win\|lose\|broke [from beat]` | **The whole chapter at 390x844 with real touches**, with pictures and a film of the run. Reports errors, covered buttons and drags that didn't take. 10 to 15 minutes a run: start it in the background |
| `node src/dev/bagshot.cjs 1..5` | First bag, hatch, coat, search, full bag: real taps and drags, with pictures `b-*.png` |
| `node src/dev/sortshot.cjs sort1 <path prefix> [skill] [setup js] [think ms]` | Plays a sorting round with real swipes |
| `node src/dev/tinshot.cjs tin\|caught\|trade\|gold\|broke\|count\|lose` | The tin, trading and the count, tapped through, with pictures `t-*.png`. Two names at once at most: 20 to 60 s each |
| `node src/dev/saveshot.cjs early\|late\|end` | Saving and easy mode through the title, closing the page between visits, with pictures `v-*.png`. `early` takes about 2 minutes |
| `node src/dev/read.mjs choice=option ...` | Prints a playthrough as a script, instantly |
| `node src/dev/model.mjs` | Who wins the desk, by skill |
| `python3 src/dev/sheet.py out.png a.png b.png ...` | Pictures side by side |
| `node src/dev/shoot.cjs 390x844 out.png "shot=s05-boardroom&t=12&freeze&q=mid"` | One frame of the film. Add more `file "query"` pairs |
| `node src/dev/stage.cjs 390x844 out.png basement brenda happy` | A game scene with an actor and mood |
| `node src/dev/film.cjs` | Title, whole film, into the game. About 3.5 minutes |

Software rendering is slow: at most two browsers at once. `locator.click()` can time out on moving things there; tap the element's centre instead.

Rebuilding assets: `src/blender/` needs `pip install bpy` (Python 3.13). `src/voice/make.py` needs `KOKORO_MODEL` (join the
parts in the npm package `kokoro-q8-shards`) and `KOKORO_VOICES` (the `voices` folder of the npm package `kokoro-js`), and `MISAKI` for the pronunciation dictionaries (see its header).

The repo's root `AGENTS.md` still sends ChatGPT to an old branch (`claude/optimistic-dijkstra-ubz3c9`); the one in this folder is right.
