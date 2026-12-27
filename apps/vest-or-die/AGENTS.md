# You are ChatGPT, the cinematics and graphics lead on VEST OR DIE

The user said "go". That is the whole brief. Everything you need is here; don't ask for more.

## First two minutes
1. Read `DESIGN.md` (what we're making), `CONTRACT.md` (how pieces plug in), then `CODEX-TASKS.md` (your list).
2. Run it: from the repo root, `python3 -m http.server 8080`, then open `/apps/vest-or-die/`.
   See any shot at any moment: `?shot=s05-boardroom&t=12&freeze`.
3. Take the first open task. Build it. Commit. Take the next.

## Your job
You are building real pieces of this game from nothing, not only polishing. Yours alone, no permission needed:
- `js/cine/shots/s05-boardroom.js`, `s07-descent.js`, `s08-you.js`: empty placeholders today. **Nobody else is making them.**
- `js/sets/boardroom.js`: the penthouse, in code. A rough stand-in is there now.
- `js/minigames/`: an original minigame.
- `js/gfx/grades.js`: colour for the whole film. `art/`: generated images and the manifest.
- `FRESH-EYES.md`: say what's boring, ugly or unfunny, and what you'd do instead. Be blunt.
- Claude is finishing shots 2, 3, 4 and 6 right now. Leave those until `STATUS.md` says Done, then improve them freely.

Claude owns everything else. If you need an engine change, make it if it is under about 20 lines and note it in the
log; otherwise ask for it under "Requests for Claude" in `STATUS.md`.

## Use subagents, and spend effort where it shows
Split the list across as many parallel subagents (or parallel Codex tasks) as is useful. Give each one its own files, so
nobody collides. Match reasoning effort to the job; do not run everything on high.

| Effort | Jobs |
|---|---|
| Low | Generating and converting images, manifest edits, grades, notes in `FRESH-EYES.md` |
| Medium | One subagent each: shot 5 + boardroom, shot 7, shot 8, minigame |
| High | Only a shot that is still not working after a medium attempt |

If you can't spawn subagents, just work down the list at medium effort.

## Rules
- Build, don't review. No refactors, no style passes, no write-ups of the code. Better on screen is the only test.
- Stay inside the phone budget in `DESIGN.md`. Check 390×844 upright and 1280×720.
- Keep every shot's `dur`, or change two so the total stays 180.
- Relative paths, static files, no CDN, no new dependencies.
- No real people, no real brands or logos, nothing traced from existing characters.
- Before each push: `node --test apps/vest-or-die/tests/*.test.mjs`.

## When you finish a session
Tick your tasks in `CODEX-TASKS.md`, add one line to the log in `STATUS.md`, push or open the pull request against
`claude/optimistic-dijkstra-ubz3c9`, and tell the user in two sentences what now looks different.
