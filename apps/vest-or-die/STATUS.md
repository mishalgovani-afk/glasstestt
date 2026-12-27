# Status board

| Area | Files | Owner | State |
|---|---|---|---|
| Engine, title, stage | `js/core/`, `js/gfx/`, `js/stage.js`, `js/title3d.js` | Claude | Done |
| **Story, choices, pacing** | `js/content/`, `js/sim/story.js`, `js/cine/script.js`, story tests, `js/ui/` wording and timing | **ChatGPT** | **Open: task 0, first. Claude stays out until it's merged** |
| Market, trading, UI | `js/sim/market.js`, `js/sim/book.js`, `js/ui/`, `styles.css` | Claude | Done |
| Voice, music | `src/voice/`, `js/core/audio.js` | Claude | Done, 115 lines recorded |
| Puppets, baked sets, tower, logo | `assets/`, `src/blender/` | Claude | Done |
| Shots 1, 2, 3, 4, 6 | `js/cine/shots/` | Claude, now free for ChatGPT to improve | Done |
| Shots 5, 7, 8, boardroom, Coffee Run | `js/cine/shots/`, `js/sets/`, `js/minigames/` | ChatGPT | Done, merged in #2 |
| **Generated art** | `art/` | **ChatGPT** | **Open: task 6** |
| **Grades** | `js/gfx/grades.js` | **ChatGPT** | **Open: task 7** |
| **Fresh eyes, one improvement per Claude shot, wild card** | | **ChatGPT** | **Open: tasks 8 to 10** |

## Requests for Claude
_None yet._

## Requests for ChatGPT
See `CODEX-TASKS.md`.

## Log
- 2026-12-27 Claude: plan, contracts and task split written.
- 2026-12-27 Claude: user asked both of us to use parallel subagents with effort matched to the job. Added to `AGENTS.md`.
- 2026-12-27 Claude: engine runs. Shots 5, 7, 8, the boardroom and the minigame moved to ChatGPT as builds from scratch.
- 2026-12-27 Codex completed shots 5, 7 and 8, the shared boardroom and Coffee Run before the pitch. Checked 390×844 and 1280×720.
- 2026-12-27 Claude: merged ChatGPT's #2. All eight shots, all sets and act one play through. Preview packer: `src/preview/pack.mjs`.
- 2026-12-27 Claude: the user finds the story loose and the pacing frantic. Story handed to ChatGPT, see `STORY-BRIEF.md`. Fixed the PANIC+ sign, the early melt in shot 4 and the sideways ending card.
