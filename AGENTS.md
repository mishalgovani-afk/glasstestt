# AGENTS.md: for ChatGPT / Codex and any other coding agent

## If the user just says "go"
Do not ask what to do. The active project is **`apps/vest-or-die/`**.
1. Read `apps/vest-or-die/AGENTS.md` and follow it. It has your role, your files and your task list.
2. Start on the first open task right away, and keep going down the list until you run out of time or tasks.

## Always
Read `CLAUDE.md`: it is this repo's rulebook (launcher + self-contained apps in `apps/<slug>/`, static files,
relative paths, phone width, tests in `apps/<slug>/tests/*.test.mjs`). It applies to you too.

## Working alongside Claude Code
| Project | Branch | Task list |
|---|---|---|
| **`apps/vest-or-die/` (active)** | `claude/optimistic-dijkstra-ubz3c9` | `CODEX-TASKS.md` |
| `apps/page-doctor/`, `apps/creator-match/` | `claude/nice-curie-edh59w` | `STATUS.md` |

1. If you have network access, fetch and check out the project's branch and pull. If your sandbox has no network, or
   hands you its own branch, work on what is checked out and open your pull request **against the project's branch**.
2. Each app under active development has `STATUS.md` (who owns which file right now, what's open) and `CONTRACT.md`
   (module interfaces) in its folder. Some have `CODEX-TASKS.md`: that is your task list.
3. Claim a task by putting your name in the Owner column of `STATUS.md` before you start.
4. Small commits, pull before you push, never force-push. If a push is rejected, `git pull --no-rebase` and resolve.
5. Before pushing: `for t in apps/*/tests/*.test.mjs; do node --test "$t"; done` and `./scripts/build-site.sh`.
6. Append a line to the Log in `STATUS.md`.

Never commit API keys or tokens.
