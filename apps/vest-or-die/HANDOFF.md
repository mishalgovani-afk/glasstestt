# Handoff

Read this, then `STATUS.md`. `DESIGN.md` is the plan and `CONTRACT.md` the interfaces; open those when you need them.

## What the user asked for
- A satirical options-matter game: climb the corporate ladder, trade a live market between choices. Funky acid cartoon
  shapes, hyperreal surfaces, right at the limit of what a phone can run.
- For now **only** the start screen, a 3-minute opening film and the first 5 minutes of play. Not the whole game.
- Claude and ChatGPT build it together. First split was 80/20; the user then asked for ChatGPT to get real building
  work, not just improvements, because Claude's usage was running out.
- Build, build, build. Not much code review.
- Subagents are welcome, with effort matched to each job. Don't run everything on high. ChatGPT was told the same.
- ChatGPT should be able to start from the single word "go" (`AGENTS.md` in the repo root and in this folder).

## Where it is
- Branch `claude/optimistic-dijkstra-ubz3c9`, pushed. **Not merged to `main`.** The public site publishes from `main`, so
  the game isn't on it. The user was asked whether to merge and has not answered.
- All of the slice exists and plays: title, 8 shots (5, 7 and 8 by ChatGPT, merged in PR #2), act one, 4 endings, Coffee Run.
- Private preview the user plays on: https://claude.ai/artifact/WwjbkwAnA4aifwbXX97A3B

## Tested
- 22 of 22 tests. The film ran from the title into the game with no errors. Four bots finished the game (Shark, Ghost, Saint, Scapegoat).

## Not tested
- Any real phone: frame rate, heat, Safari, iOS sound. Sound was measured, never listened to.

## User feedback after playing
The story doesn't tie together, options and consequences are loose, the pacing is too frantic, and it's unclear why things
happen. **ChatGPT leads that fix** (`STORY-BRIEF.md`). The user wants it to find problems itself first; Claude's own feedback is
in `CLAUDE-NOTES.md`.

## Next for Claude
1. Stay out of the story files until ChatGPT's pull request arrives (base: the project branch).
2. Merge it, run the tests, run the bots and play it.
3. Record the new lines ChatGPT listed in `STATUS.md` with `src/voice/make.py`, which only makes lines that changed.
4. Refresh the private preview with `src/preview/pack.mjs`, same link.
5. Ask the user about merging to `main`. ChatGPT's tasks 6 to 10 (art, colour, polish) are still open.

## Tools
Run `python3 -m http.server 8123` in the repo root first. Scripts in `src/dev/` need Playwright.

| Command | What it does |
|---|---|
| `node src/dev/shoot.cjs 390x844 out.png "shot=s05-boardroom&t=12&freeze&q=mid"` | One frame. Add more `file "query"` pairs |
| `node src/dev/stage.cjs 390x844 out.png basement brenda happy` | A game scene with an actor and mood |
| `node src/dev/bot.cjs name sign,credit,shred,deck,me [none\|early\|late] [outdir] [replay\|title]` | Plays chapter one with those picks and stops at the chapter card |
| `node src/dev/read.mjs refuse sign improve shred flatter laugh algorithm` | Prints that playthrough as a script, instantly |
| `node src/dev/film.cjs` | Title, whole film, into the game. About 3.5 minutes |
| `NODE_PATH=<node_modules with esbuild> node src/preview/pack.mjs <outdir>` | The 4 files of the private preview |

Software rendering is slow: run at most two browsers at once, with two to four frames each.

Rebuilding assets: `src/blender/` needs `pip install bpy` (Python 3.13). `src/voice/make.py` needs `KOKORO_MODEL` (join the
parts in the npm package `kokoro-q8-shards`) and `KOKORO_VOICES` (the `voices` folder of the npm package `kokoro-js`), and `MISAKI` for the pronunciation dictionaries (see its header).
