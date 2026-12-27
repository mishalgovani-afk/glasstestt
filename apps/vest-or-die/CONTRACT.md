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
