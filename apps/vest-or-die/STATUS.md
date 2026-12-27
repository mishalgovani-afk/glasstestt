# Status board

| Area | Files | Owner | State |
|---|---|---|---|
| Engine, title, stage | `js/core/`, `js/gfx/`, `js/stage.js`, `js/title3d.js` | Claude | Done |
| **Story, choices, pacing** | `js/content/`, `js/sim/story.js`, `js/cine/script.js`, story tests, `js/ui/` wording and timing | **Codex** | Done, pending voice recording |
| Market, trading, UI | `js/sim/market.js`, `js/sim/book.js`, `js/ui/`, `styles.css` | Claude | Done |
| Voice, music | `src/voice/`, `js/core/audio.js` | Claude | Done, 115 lines recorded |
| Puppets, baked sets, tower, logo | `assets/`, `src/blender/` | Claude | Done |
| Shots 1, 2, 3, 4, 6 | `js/cine/shots/` | Claude, now free for ChatGPT to improve | Done |
| Shots 5, 7, 8, boardroom, Coffee Run | `js/cine/shots/`, `js/sets/`, `js/minigames/` | ChatGPT | Done, merged in #2 |
| **Generated art** | `art/` | **ChatGPT** | **Open: task 6** |
| **Grades** | `js/gfx/grades.js` | **ChatGPT** | **Open: task 7** |
| **Fresh eyes, one improvement per Claude shot, wild card** | | **ChatGPT** | **Open: tasks 8 to 10** |

## Requests for Claude
Record these 46 new Act 1 lines after merging. The script is in `js/content/act1.js`.

- dolores — `shift_lift1`, `shift_lift2`, `shift_payroll`, `shift_hike`, `shift_buyout`, `shift_cashout`, `shift_back`, `shift_owners`, `shift_dry`, `shift_kind`, `shift_paper`, `shift_b8` (replaces `shift_last`), `climb_chair`
- brenda — `shift_offer`, `shift_cover`
- kevin — `shift_intro`, `shift_valves`, `shift_nights`, `shift_nine`, `shift_credit`, `shift_alone`, `shift_expose`, `shift_defend`
- narrator — `shift_jam`, `shift_order`, `shift_cost`, `shift_copy`
- hr9000 — `shift_leak`, `shift_private`, `shift_taint`, `shift_clean`, `shift_file`, `shift_ride`, `shift_shots`, `shift_receipt`, `shift_default`
- gorge — `shift_full`, `shift_spill`, `shift_empty`, `shift_nod`, `shift_recall`, `shift_sell`, `shift_loss`, `shift_fine`, `shift_deed`, `shift_backstop`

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
