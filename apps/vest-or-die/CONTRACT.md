# Interfaces (keep these stable; change one = note it in the STATUS.md log)

Plain ES modules, no bundler, no framework, relative imports only. Three.js r186 is vendored in `vendor/three/` and
imported as `three` (import map in `index.html`).

## A cinematic shot: `js/cine/shots/sNN-name.js`
```js
export default {
  id: 's01-coin',
  dur: 20,                 // seconds. All eight must add up to 180 (a test checks).
  grade: 'void',           // a key in js/gfx/grades.js
  enter: 'cut',            // 'cut' | 'flash' | 'melt'
  assets: ['gorge'],       // GLBs from assets/ to preload
  build(ctx) {
    const scene = new ctx.THREE.Scene();
    const camera = new ctx.THREE.PerspectiveCamera(40, 1, 0.05, 400);
    return {
      scene, camera,
      update(t, dt) {},    // t = seconds since the shot began; must look right when jumped to any t
      dispose() {},        // optional; geometry and materials in `scene` are freed for you
    };
  },
};
```
`ctx`: `{ THREE, gfx, assets, audio, cast, mats, quality, portrait() }`
- `ctx.assets.glb(name)` a clone of a preloaded GLB scene. `ctx.assets.art(slot)` a texture from the art manifest.
- `ctx.cast.make('gorge')` a character: `.root`, `.update(dt)`, `.mood('smug')`, `.lookAt(vec3)`, `.talk(0..1)`.
- `ctx.mats` shared materials (gold, chrome, skin, cloth...). `ctx.gfx.fx` live post settings: `warp`, `bloom`, `ca`,
  `hue`, `flash`, `fade`. Set them in `update`; they reset at every cut.
- `ctx.portrait()` true on an upright phone. Frame every shot for both shapes.
- Words and timing are in `js/cine/script.js`, not in the shots.

Look at one shot: `index.html?shot=s01-coin&t=6` (add `&freeze` to hold that frame, `&mute` for silence).

## Art slots: `art/manifest.json`
Every slot has a working procedural fallback. To replace one, put the file in `art/` and set `file`:
```json
"poster-air": { "file": "poster-air.webp", "w": 768, "h": 1024, "use": "...", "prompt": "..." }
```

## Grades: `js/gfx/grades.js`
Named looks: `{ exposure, sat, contrast, shadow:[r,g,b], high:[r,g,b], bloom, ca, grain, vignette, hue }`.

## A minigame: `js/minigames/<name>.js`, registered in `js/minigames/index.js`
```js
export default {
  id: 'coffee-run', title: 'Coffee run', seconds: 20,
  play({ root, audio, rng, state }) { return Promise.resolve({ score: 0.0 /* 0..1 */ }); },
};
```
`root` is an empty full-screen DOM element, removed afterwards. The story plays `slots.beforePitch` if one is registered
and pays out Clout from the score. With nothing registered the story carries on.

## Simulation (pure, no DOM, tested): `js/sim/`
- `Market(seed)`: `.step(dt)`, `.price(sym)`, `.shock(sym, pct, seconds)`, `.history(sym)`.
- `Book(cash)`: `.buy(sym, $)`, `.sell(sym, fraction)`, `.option(sym, 'call'|'put', $)`, `.net(market)`.
- `story.js` runs the beats in `js/content/act1.js`.

### Story to screen: the `host`
`runAct(act, { host, state, market, book, rng })` awaits these. UI implements the DOM ones, `main.js` the 3D ones.
```js
host.scene(id)                       // 'elevator-down' | 'basement' | 'printer' | 'hr' | 'elevator-gorge' | 'trading-floor' | 'boardroom'
                                     // | 'door-nine' | 'basement-eight' | 'elevator-last'
host.show({ door, drum, crowd, inside })   // moves the parts of door-nine
host.wait(s); host.sfx(name); host.music(cue)
await host.note(text)                // boxed text: what you do and see. Waits for a tap
await host.card({ kind, title, lines, foot })   // 'phone' | 'paper' | 'hand'
await host.tap(label)                // one thing to do
host.actor(id | null, { mood })      // 'dolores' | 'brenda' | 'kevin' | 'gorge' | 'hr9000' | 'ann' | 'folder'
await host.say({ id, who, text, mood })                       // id doubles as the voice file: assets/vo/<id>.mp3
await host.choose({ prompt, seconds, options: [{ id, label, hint, locked }] })  // -> option id; on timeout -> 'timeout'
await host.trade({ seconds, title, goal, focus, tutorial, start })   // opens the phone; resolves when time is up or player leaves
    // Call start() once when orders open or the player exits the tutorial. It starts the news and insider clock.
host.news({ sym, text, tone })       // tone: 'good' | 'bad' | 'weird'
host.stats({ cash, clout, soul, heat, rank, floor, delta })          // delta: what just changed, for the pop animation
await host.minigame(slot)            // -> 0..1 or null when none registered
await host.ending({ id, title, verdict, stats, choices })     // -> 'replay' | 'title'
```
Moods: `neutral smug angry happy scared sad shock`.

## Audio: `js/core/audio.js` exports `audio`
```js
await audio.unlock()          // call in a tap handler
audio.music(cue)              // 'title' | 'void' | 'ad' | 'factory' | 'boardroom' | 'coaster' | 'descent' | 'office' | 'trade' | 'crash' | 'ending' | 'g-boardroom' (game only) | null
audio.intensity(0..1)         // opens the acid filter; follows the market while trading
audio.sfx(name)               // 'coin' 'stamp' 'click' 'choose' 'buy' 'sell' 'win' 'lose' 'news' 'ding' 'bite' 'scream' 'slam' 'whoosh' 'tick' 'melt' 'applause'
const v = audio.say(id)       // -> { duration, done: Promise, level(): 0..1 }  missing file -> silent, duration guessed
audio.stopVoice(); audio.mute(bool); audio.muted
```

## 3D files: `assets/*.glb` (metres, +Y up, characters face +Z, origin on the floor; quantized + meshopt)
**Characters** `char-gorge char-brenda char-kevin char-dolores`: nodes `body`, `head` (origin at the neck), and under
`head`: `eyeL eyeR` (origin at eye centre, iris faces +Z), `lidL lidR` (origin at eye centre; rotate X 0 = open,
1.2 = shut), optional `hair`, `teeth`, `props`. `handL handR` have their origin at the wrist. The `head` face mesh has
morph targets `jawOpen smile frown browUp browDown squint`. `COLOR_0` = albedo with ambient occlusion baked in.
`char-hr9000`: nodes `body`, `head`, `screen` (UV 0..1, drawn at runtime).

**Sets** `set-elevator set-basement set-factory`: node `baked` (UV into `assets/<name>.webp`, unlit: all
light is in the texture), glossy extras as separate meshes, empties `spot_actor`, `spot_cam`, `spot_look` and
others by name, planes `art_<slot>` that take a texture from the art manifest, `lamp_*` meshes that glow.
**Sets made in code:** `set-boardroom` comes from `js/sets/boardroom.js`: `build({ THREE, mats, art })` returns a Group
with the same `spot_*` empties, plus `spot_board_1..6`. Flag geometry and materials `userData.shared = true`. The sky
outside is drawn by the stage or the shot (`createSky` in `js/gfx/env.js`), so leave the windows open.
**Others** `tower` (exterior), `logo` (melting "VEST OR DIE").

Material names map to `mats`: `skin cloth hair eye teeth gold chrome glass plastic rubber lamp screen baked`.
