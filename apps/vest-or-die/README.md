# Vest or Die

A satirical 3D browser game. Climb the ladder at OmniGorge, the greediest company on Earth, by picking options in
meetings and trading options on your phone. Your choices move the market.

**In this version:** title screen, a 3-minute opening film, and chapter one: The Post, about twenty-five minutes. Sort the mail,
manage your bag, trade on a $30 limit, and get the desk before Kevin does. Four endings. It saves as you go.
This is the opening of a game planned to run for hours, ending with you taking the CEO's chair.

## Run it
```sh
python3 -m http.server 8080     # from the repo root, then open /apps/vest-or-die/
```
No build step. Plain ES modules and a vendored three.js.

| Add to the URL | What it does |
|---|---|
| `?play` | Straight into the game |
| `?shot=s05-boardroom&t=12&freeze` | Hold one moment of the film |
| `?q=low`, `mid`, `high` | Force a quality tier (automatic otherwise) |
| `?seed=42` | The same market every time |
| `?mute` | Silence |

Tests: `node --test apps/vest-or-die/tests/*.test.mjs`

## Where things are
`HANDOFF.md` start here · `GDD.md` the plan · `DESIGN.md` the look · `CONTRACT.md` interfaces · `STATUS.md` who's doing what · `CODEX-TASKS.md` ChatGPT's list

| Folder | |
|---|---|
| `js/cine/` | The film: director, script, one file per shot |
| `js/sim/`, `js/content/` | Market, trading, story engine, and every line of act one |
| `js/minigames/` | Sorting, the coffee run, the burial tin |
| `js/gfx/` | Renderer, materials, puppets, colour grades |
| `js/ui/` | Title, dialogue, the bag, trading phone, endings |
| `assets/`, `art/` | Models with baked light, voices; replaceable posters and sky |
| `src/` | How the assets were made (Blender and voice scripts). Not published |

## Credits
three.js (MIT). Voices: Kokoro-82M (Apache-2.0). Fonts: see `vendor/fonts/`. Music and effects are synthesised live.
