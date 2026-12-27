# Handoff

> **Building The Post now, one session per step: start with `NEXT.md`.** Branch `claude/vest-the-post`. Steps 1 to 4 (story, sorting, bag and shops, the tin and the trading limit) are live in the preview.

> **27 December 2026: `GDD.md` is now the plan for the story, the systems and chapter one.** Chapter one becomes *The Post*. Anything below about Door Nine, the Head of Safety or the inquiry describes the build as it stands today, not what to make next.

Read this, then `STATUS.md`. `DESIGN.md` is the plan and `CONTRACT.md` the interfaces; open those when you need them.

## What the user asked for
- A satirical options-matter game: climb the corporate ladder, trade a live market between choices. Funky acid cartoon
  shapes, hyperreal surfaces, right at the limit of what a phone can run.
- For now **only** the start screen, a 3-minute opening film and chapter one. Not the whole game.
- Claude and ChatGPT build it together. First split was 80/20; the user then asked for ChatGPT to get real building
  work, not just improvements, because Claude's usage was running out.
- Build, build, build. Not much code review.
- **Ship every little change:** push it and refresh the private preview (`src/preview/pack.mjs`, same link) straight away. Don't
  wait for a batch, and don't over-test: one quick run of the tests is enough.
- This is only chapter one of a game lasting hours. The end goal is to usurp the CEO. No outcome ends the game.
- **Adult-rated, gritty, dirty, sad, acid bad trip.** Swearing is right. No cosy helpers. The settled story is in `GDD.md`, and it wins over every other file.
- Leave the film alone for now, including its mispronounced lines.
- Subagents are welcome, with effort matched to each job. Don't run everything on high. ChatGPT was told the same.
- ChatGPT should be able to start from the single word "go" (`AGENTS.md` in the repo root and in this folder).

## Where it is
- Branch `claude/vest-chapter-one`, pushed. **Not merged to `main`**, which is what the public site publishes.
- Chapter one plays `story/CHAPTER-ONE.md` from start to finish: nine scenes, seven choices, two trades, three outcomes.
- The film and title are untouched. **The film still tells the old story.** The user will have it remade later.
- Private preview the user plays on: https://claude.ai/artifact/WwjbkwAnA4aifwbXX97A3B

## How chapter one is put together
- `js/content/act1.js` holds every line and beat; `js/sim/story.js` runs its steps; `story/CHAPTER-ONE.md` is the source.
- New: `js/sets/doornine.js` (door, drum, crowd, boots, all made in code), `js/sets/coat.js`, `char-ann.glb` and
  `char-folder.glb` (rebuilt from the Dolores and Brenda puppets by `src/blender/char_ann.py` and `char_folder.py`).
- `?play&from=<beat id>` starts at a scene: lift, contract, door, printer, hr, gorge, opening, inquiry, last.

## Stand-ins
- Ann and the woman with the folder are reworked copies of existing puppets. The crowd is simple shapes in low light.

## Tested
- 21 of 21 tests, which walk every path of choices, rich and broke. See `STATUS.md` for the browser runs.

## Not tested
- Any real phone: frame rate, heat, Safari, iOS sound. Sound was measured, never listened to.

## Next
1. Build chapter one from `GDD.md`, part 10, step by step, pushing each one.
2. Merging to `main` is the user's call.

## Tools
Run `python3 -m http.server 8123` in the repo root first. Scripts in `src/dev/` need Playwright.

| Command | What it does |
|---|---|
| `node src/dev/shoot.cjs 390x844 out.png "shot=s05-boardroom&t=12&freeze&q=mid"` | One frame. Add more `file "query"` pairs |
| `node src/dev/stage.cjs 390x844 out.png basement brenda happy` | A game scene with an actor and mood |
| `node src/dev/bot.cjs name sign,both,shoe,me,faces,none,brenda [none\|early\|late] [outdir] [replay\|title]` | Plays chapter one with those picks and stops at the chapter card |
| `node src/dev/read.mjs read both shred kevin price eddie kevin` | Prints that playthrough as a script, instantly |
| `node src/dev/film.cjs` | Title, whole film, into the game. About 3.5 minutes |
| `NODE_PATH=<node_modules with esbuild> node src/preview/pack.mjs <outdir>` | The 4 files of the private preview |

Software rendering is slow: run at most two browsers at once, with two to four frames each.

Rebuilding assets: `src/blender/` needs `pip install bpy` (Python 3.13). `src/voice/make.py` needs `KOKORO_MODEL` (join the
parts in the npm package `kokoro-q8-shards`) and `KOKORO_VOICES` (the `voices` folder of the npm package `kokoro-js`), and `MISAKI` for the pronunciation dictionaries (see its header).
