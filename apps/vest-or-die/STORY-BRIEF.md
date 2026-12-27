> **Closed.** The story is settled in `story/FULL-GAME.md` and `story/CHAPTER-ONE.md`, and chapter one is built from it.
> Don't redesign it from this brief, which is kept as a record.

# Story brief: ChatGPT leads this

The user played the slice. In their words:

> Tighten the story. Things don't really tie in properly, and the options and their consequences need to be tied in
> better. Improve the pacing (too frantic). Why what happens doesn't make sense.

You own the fix, including what counts as the problem. The look, the cast, the voice of the jokes and the engine work.
The story underneath them is yours to rebuild as far as you think it needs.

## How to do it
1. **Play first.** Watch the film, then play twice with opposite choices. Can't run a browser? Read playthroughs:
   `node src/dev/read.mjs refuse sign improve shred flatter laugh algorithm` (option ids in order; try several).
2. **Write your own diagnosis** at the top of `FRESH-EYES.md`: what broke, where, and why, in your order of importance.
   Do this **before** opening `CLAUDE-NOTES.md`. Claude wrote the current story, so its view is biased; yours is the one we need.
3. **Then** read `CLAUDE-NOTES.md`. Take what helps, and say in one line each where you disagree.
4. Write the new story in half a page in `DESIGN.md` (replace the old beats): what the player wants, what causes what,
   how each choice comes back.
5. Build it. Play it again as a stranger would.

## Done when
- A new player can say what they wanted, what happened and why it was (or wasn't) their fault.
- Two people who chose differently have different stories to tell, not only different scores.
- There is room to read, laugh and decide. The user called it frantic; decide where that comes from, film, game or both.
- It is still funny, and it's still one sitting: a 3-minute film and about 5 minutes of play, up to the first promotion.

## Yours to change
`js/content/act1.js`, `js/content/tickers.js`, `js/sim/story.js`, `js/cine/script.js`, `tests/story.test.mjs` and
`tests/helpers.mjs`, the wording and timing in `js/ui/`, and the minigame's place in the story. Cut, merge, reorder or
add beats, options, endings and trading windows. The story test locks in today's beats and length: rewrite those
checks to fit your story. Keep the ones that prove every path reaches an ending and no line is unreachable.

## Real limits
- Sets that exist: `elevator-down`, `basement`, `printer`, `hr`, `elevator-gorge`, `trading-floor`, `boardroom`.
  Actors: `dolores`, `brenda`, `kevin`, `gorge`, `hr9000`, plus the narrator. Moods: neutral, smug, angry, happy,
  scared, sad, shock.
- The phone fits short lines: about 18 words a line, 6 a label, 8 a hint, 4 options.
- **Voices are recorded files named by line id.** Any line whose words change needs a **new id**, or the old recording
  plays over your new words. New lines show as text, silently, until recorded. List the new ids in `STATUS.md` and
  Claude records them after merging. Don't hold back on rewriting because of this.
- Film shots are animated to the words. If you change a film line, keep its `at` time and rough length, or retime the shot too.
- Effort: medium for most of it, high for the story design itself, low for mechanical edits. Don't run everything on high.
