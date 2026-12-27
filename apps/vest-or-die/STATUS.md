# Status board

> **27 December 2026: `GDD.md` is now the plan for the story, the systems and chapter one.** Chapter one becomes *The Post*. Anything below about Door Nine, the Head of Safety or the inquiry describes the build as it stands today, not what to make next.

| Area | Files | Owner | State |
|---|---|---|---|
| Engine, title, stage | `js/core/`, `js/gfx/`, `js/stage.js`, `js/title3d.js` | Claude | Done |
| **Story, choices, pacing** | `story/`, `js/content/`, `js/sim/story.js`, story tests | Claude | Done: Door Nine |
| Market, trading, UI | `js/sim/market.js`, `js/sim/book.js`, `js/ui/`, `styles.css` | Claude | Done |
| Voice, music | `src/voice/`, `js/core/audio.js` | Claude | Done |
| Puppets, baked sets, tower, logo | `assets/`, `src/blender/` | Claude | Done |
| Shots 1, 2, 3, 4, 6 | `js/cine/shots/` | Claude, now free for ChatGPT to improve | Done |
| Shots 5, 7, 8, boardroom, Coffee Run | `js/cine/shots/`, `js/sets/`, `js/minigames/` | ChatGPT | Done, merged in #2 |
| **Generated art** | `art/` | **ChatGPT** | **Open: task 6** |
| **Grades** | `js/gfx/grades.js` | **ChatGPT** | **Open: task 7** |
| **Fresh eyes, one improvement per Claude shot, wild card** | | **ChatGPT** | **Open: tasks 8 to 10** |

## Requests for Claude
None.

## Requests for ChatGPT
See `CODEX-TASKS.md`.

## Log
- 2026-12-27 Claude: plan, contracts and task split written.
- 2026-12-27 Claude: user asked both of us to use parallel subagents with effort matched to the job. Added to `AGENTS.md`.
- 2026-12-27 Claude: engine runs. Shots 5, 7, 8, the boardroom and the minigame moved to ChatGPT as builds from scratch.
- 2026-12-27 Codex completed shots 5, 7 and 8, the shared boardroom and Coffee Run before the pitch. Checked 390×844 and 1280×720.
- 2026-12-27 Claude: merged ChatGPT's #2. All eight shots, all sets and act one play through. Preview packer: `src/preview/pack.mjs`.
- 2026-12-27 Claude: the user finds the story loose and the pacing frantic. Story handed to ChatGPT, see `STORY-BRIEF.md`. Fixed the PANIC+ sign, the early melt in shot 4 and the sideways ending card.
- 2026-12-27 Codex rebuilt Act 1 around the lockout. The trade host calls start when the tutorial ends, main pauses market ticks during instruction, audio reports recorded clips, and scene changes finish before dialogue. Stats pass floor separately from job rank for the closing bell and penthouse.
- 2026-12-27 Claude: took in ChatGPT's #3. User: this is only the start of a game lasting hours, whose goal is to usurp the CEO. Endings became chapter outcomes, the Scapegoat stays employed, and each chapter's result is saved.
- 2026-12-27 Claude: re-recorded all 81 gameplay lines with correct pronunciation (the "ay" sound was wrong everywhere). The film still has the old recordings, on purpose: the user wants the film left alone for now.
- 2026-12-27 Claude: chapter one is now Door Nine, from `story/CHAPTER-ONE.md`. The old act one, its endings and its recordings are gone. New set, Ann, the folder woman, the crowd, a voicemail. The film is unchanged and still tells the old story.
- 2026-12-27 Claude: three browser runs at phone size reached their cards with no errors: Brenda (no trades, $70), Kevin (both trades, bought the printer), yourself (both trades, bought Eddie). All 132 lines voiced. Paused here; not played on a real phone.

- 2026-12-27 Claude: full game design document written, `GDD.md`. New chapter one (The Post), the bag, sorting, new full-game spine. No code changed.
- 2026-12-27 Claude: The Post, steps 1 to 3 built on `claude/vest-the-post`: the new story, the sorting job, the bag, both shops and the search. The user asked for one session per step from here. What's left is in `NEXT.md`.
- 2026-12-27 Claude: The Post, step 4 built: the burial tin (hold to take, Brenda turns round) and trading on a $30 limit ($60 in the gold lanyard). The count, the bill and the scrap table seen working in a browser.
