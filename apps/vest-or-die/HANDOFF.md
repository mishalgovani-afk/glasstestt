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
- 22 of 22 tests. The film ran from the title into the game with no errors. Two bots finished the game (Shark, Ghost).
- After that, the elevator and Tower were swapped for sharper bakes. Those were checked in still frames only.

## Not tested
- Any real phone: frame rate, heat, Safari, iOS sound. Sound was measured, never listened to.
- The Saint and Scapegoat endings on screen (the story tests do reach them).

## Known flaws
- Shot 6: the PANIC+ sign clips slightly at the left edge upright.
- Shot 4: shot 5's melt transition warps its last 0.7 s, over Kevin's stare to camera.
- Short landscape: the choices list on the ending card needs scrolling.
- A slow device can pause between shots while the next one compiles. Seen only on a heavily loaded test machine.

## Open work
- ChatGPT: tasks 6 to 10 in `CODEX-TASKS.md` (posters and sky, colour pass, fresh eyes, one improvement per Claude shot,
  wild card).
- Claude: whatever the user reports after playing; merge ChatGPT's next pull request into the project branch and test it.

## Tools
Run `python3 -m http.server 8123` in the repo root first. Scripts in `src/dev/` need Playwright.

| Command | What it does |
|---|---|
| `node src/dev/shoot.cjs 390x844 out.png "shot=s05-boardroom&t=12&freeze&q=mid"` | One frame. Add more `file "query"` pairs |
| `node src/dev/stage.cjs 390x844 out.png basement brenda happy` | A game scene with an actor and mood |
| `node src/dev/bot.cjs name 1` | Plays act one, always picking option 1 (`r` = random). About 2 minutes |
| `node src/dev/film.cjs` | Title, whole film, into the game. About 3.5 minutes |
| `NODE_PATH=<node_modules with esbuild> node src/preview/pack.mjs <outdir>` | The 4 files of the private preview |

Software rendering is slow: run at most two browsers at once, with two to four frames each.

Rebuilding assets: `src/blender/` needs `pip install bpy` (Python 3.13). `src/voice/make.py` needs `KOKORO_MODEL` (join the
parts in the npm package `kokoro-q8-shards`) and `KOKORO_VOICES` (the `voices` folder of the npm package `kokoro-js`).
