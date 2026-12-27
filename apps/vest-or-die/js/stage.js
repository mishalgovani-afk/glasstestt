// The 3D half of the game: sets, actors, a breathing camera, and how the room reacts to money.
import * as THREE from 'three';
import { lightRig, contactShadow, createSky } from './gfx/env.js';

const SCENES = {
  'elevator-down': { set: 'set-elevator', rig: 'elevator', grade: 'elevator', env: 'gold', shake: 0.5 },
  basement: { set: 'set-basement', rig: 'basement', grade: 'basement', env: 'studio' },
  printer: { set: 'set-basement', rig: 'basement', grade: 'basement', env: 'studio', focus: 'spot_printer' },
  hr: { set: 'set-basement', rig: 'basement', grade: 'basement', env: 'studio', side: -0.5 },
  'elevator-gorge': { set: 'set-elevator', rig: 'elevator', grade: 'elevator', env: 'gold', shake: 0.6 },
  'trading-floor': { set: 'set-basement', rig: 'alarm', grade: 'crash', env: 'studio', alarm: true },
  boardroom: { set: 'set-boardroom', rig: 'sunset', grade: 'penthouse', env: 'gold', sky: 'gold' },
};
export const GAME_ASSETS = ['set-elevator', 'set-basement', 'char-dolores', 'char-brenda', 'char-kevin', 'char-gorge', 'char-hr9000'];
const damp = THREE.MathUtils.damp, tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();

export function createStage(ctx) {
  const { gfx, assets, cast, audio } = ctx, rooms = new Map(), actors = new Map();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 400);
  const eye = new THREE.Vector3(0, 1.55, 2), aim = new THREE.Vector3(0, 1.5, 0), ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  let room = null, def = SCENES.basement, who = null, t = 0, phone = 0, phoneT = 0, heat = 0, heatT = 0, warp = 0, fade = 1, fadeT = 0, kick = 0, voice = null;

  addEventListener('pointermove', (e) => { ptr.x = (e.clientX / innerWidth - 0.5) * 2; ptr.y = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; ptr.x = Math.max(-1, Math.min(1, e.gamma / 28)); ptr.y = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 34)); }, { passive: true });

  function build(d) {
    const key = `${d.set}|${d.rig}`; if (rooms.has(key)) return rooms.get(key);
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0414'); scene.environment = ctx.env(d.env);
    const model = assets.glb(d.set); scene.add(model); scene.updateMatrixWorld(true);
    const spot = (n, f) => { const o = model.getObjectByName(n); return o ? o.getWorldPosition(new THREE.Vector3()) : f && new THREE.Vector3(...f); };
    const actorAt = spot('spot_actor', [0, 0, 0]);
    const rig = lightRig(gfx, scene, d.rig, [actorAt.x, 1.5, actorAt.z]);
    const lamps = []; model.traverse((o) => { if (o.isMesh && o.name.startsWith('lamp_')) { o.material = o.material.clone(); lamps.push([o.material, o.material.color.clone()]); } });
    const baked = []; if (d.alarm) model.traverse((o) => { if (o.material?.name === 'baked') { o.material = o.material.clone(); o.material.onBeforeCompile = ctx.mats.baked(null).onBeforeCompile; o.material.customProgramCacheKey = () => 'baked'; baked.push(o.material); } });
    const sky = d.sky && createSky(gfx, d.sky); if (sky) scene.add(sky.mesh);
    const shadow = contactShadow(0.75, 0.7); shadow.position.set(actorAt.x, actorAt.y + 0.015, actorAt.z); shadow.visible = false; scene.add(shadow);
    const r = { key, scene, model, rig, lamps, baked, sky, shadow, spot, actorAt, cam: spot('spot_cam', [0, 1.55, 1.7]), look: spot('spot_look', [0, 1.45, 0]) };
    rooms.set(key, r); return r;
  }
  const actor = (name) => { if (!actors.has(name)) { const a = cast.make(name); a.enter = 0; a.root.updateMatrixWorld(true); // how far hair, hats and aerials rise above the neck
    a.tall = Math.min(0.85, new THREE.Box3().setFromObject(a.head).max.y - a.head.getWorldPosition(tmp).y); actors.set(name, a); } return actors.get(name); };

  return {
    camera,
    get scene() { return room?.scene; },
    async warm(ids) { for (const id of ids) { const r = build(SCENES[id]); for (const n of ['dolores', 'brenda', 'kevin', 'gorge', 'hr9000']) { const a = actor(n); r.scene.add(a.root); } await gfx.compile(r.scene, camera); for (const a of actors.values()) a.root.removeFromParent(); } },
    async go(id) {
      const d = SCENES[id] || SCENES.basement;
      if (room && d !== def) { fadeT = 1; await new Promise((r) => setTimeout(r, 260)); audio.sfx('whoosh'); }
      await assets.preload([d.set]); def = d; room = build(d); gfx.grade(d.grade); if (who) who.root.removeFromParent(); who = null; room.shadow.visible = false;
      eye.copy(room.cam); aim.copy(room.look); fadeT = 0; warp = Math.max(warp, 0.8);
    },
    async actor(name, { mood = 'neutral' } = {}) {
      if (!name) { if (who) who.leaving = true; return; }
      await assets.preload([`char-${name}`]); const a = actor(name);
      if (who !== a) { who?.root.removeFromParent(); who = a; a.leaving = false; a.enter = 0; a.root.position.copy(room.actorAt); a.root.rotation.y = 0; room.scene.add(a.root); room.shadow.visible = true; a.pop(0.8); }
      a.leaving = false; a.mood(mood);
    },
    say(name, mood, v) { voice = { name, v }; if (who?.name === name) { who.mood(mood || 'neutral'); who.pop(0.25); } v?.done?.then(() => { if (voice?.v === v) voice = null; }); },
    react(kind) { if (kind === 'good') { who?.hop(); warp += 0.5; } if (kind === 'bad') { kick = 1; who?.pop(1); } },
    trading(on) { phoneT = on ? 1 : 0; },
    greed(x) { heatT = Math.max(0, Math.min(1, x)); },
    frame(dt, raw) {
      if (!room) return false; t += dt;
      ptr.sx = damp(ptr.sx, ptr.x, 3, dt); ptr.sy = damp(ptr.sy, ptr.y, 3, dt);
      phone = damp(phone, phoneT, 5, dt); heat = damp(heat, heatT, 2.5, dt); warp = damp(warp, 0, 2.6, dt); fade = damp(fade, fadeT, 14, dt); kick = damp(kick, 0, 7, dt);
      const P = gfx.portrait();
      if (who) {
        who.enter = Math.min(1, who.enter + dt * (who.leaving ? -3 : 2.6)); const k = 1 - Math.pow(1 - Math.max(0, who.enter), 3);
        who.root.position.set(room.actorAt.x + (1 - k) * 1.5, room.actorAt.y, room.actorAt.z - (1 - k) * 0.4); who.root.rotation.y = (1 - k) * -0.9 + Math.atan2(camera.position.x - room.actorAt.x, camera.position.z - room.actorAt.z) * 0.6;
        room.shadow.position.x = who.root.position.x; room.shadow.material.opacity = 0.7 * k;
        who.lookAt(tmp.copy(camera.position)); who.talk(voice?.name === who.name && voice.v ? voice.v.level() : 0); who.update(dt);
        if (who.leaving && who.enter <= 0) { who.root.removeFromParent(); room.shadow.visible = false; who = null; }
      }
      // Frame the head: on upright phones the actor sits in the upper half, clear of the UI
      const headY = who?.head ? who.head.getWorldPosition(tmp2).y : room.look.y;
      const wantAim = tmp.copy(room.look), low = !P && innerHeight < 520, dist = P ? 2.15 : 2.0, half = dist * Math.tan(((P ? 47 : 38) * Math.PI) / 360);
      const foc = def.focus && !who && room.spot(def.focus);
      // Top of the hair sits just under the stats bar; everything below the chest belongs to the UI
      if (who) wantAim.set(room.actorAt.x, headY + who.tall - half * (P ? 0.74 : low ? 1.02 : 0.7), room.actorAt.z);
      if (foc) wantAim.copy(foc).y = P ? 0.75 : 1.05;
      const aimY = wantAim.y; wantAim.y -= phone * (P ? 0.3 : 0.08); wantAim.x += (def.side || 0) * 0.3 + (P ? 0 : phone * 0.45);
      for (const a of ['x', 'y', 'z']) aim[a] = damp(aim[a], wantAim[a], 4, dt);
      tmp.copy(room.cam); if (who) { tmp.y = THREE.MathUtils.lerp(aimY, headY, 0.45); tmp.z = room.actorAt.z + dist; } tmp.z += phone * 0.12; tmp.x += (def.side || 0);
      if (foc) { tmp.set(foc.x * 0.5, 1.6, foc.z + (P ? 3.1 : 2.7)); }
      const sh = (def.shake || 0) * 0.004 + (def.alarm ? 0.004 : 0) + kick * 0.03;
      tmp.x += ptr.sx * 0.11 + Math.sin(t * 0.53) * 0.018 + Math.sin(t * 31) * sh; tmp.y += -ptr.sy * 0.06 + Math.sin(t * 0.71) * 0.012 + Math.sin(t * 37) * sh;
      for (const a of ['x', 'y', 'z']) eye[a] = damp(eye[a], tmp[a], 6, dt);
      camera.position.copy(eye); camera.lookAt(aim); camera.rotateZ(Math.sin(t * 0.4) * 0.006 + ptr.sx * -0.012 + heat * Math.sin(t * 1.3) * 0.02);
      const fov = (P ? 47 : 38) - phone * 3 - heat * 2; if (Math.abs(camera.fov - fov) > 0.02) { camera.fov = fov; camera.updateProjectionMatrix(); }
      room.lamps.forEach(([m, c], i) => { const n = Math.sin(t * 13 + i * 9) * Math.sin(t * 7.3 + i * 4); m.color.copy(c).multiplyScalar(n > 0.86 ? 0.35 : def.alarm ? 0.6 + 0.6 * Math.max(0, Math.sin(t * 6)) : 1); });
      if (def.alarm) { const p = 0.55 + 0.45 * Math.max(0, Math.sin(t * 6)); for (const m of room.baked) m.color.setRGB(0.75 + p * 0.5, 0.42, 0.46); }
      room.sky?.update(t);
      const f = gfx.fx; f.warp = warp + heat * 0.55; f.hue = heat * Math.sin(t * 1.1) * 0.16; f.bloom = 1 + heat * 0.7; f.ca = heat * 0.002 + kick * 0.01; f.fade = fade < 0.004 ? 0 : fade; f.flash = 0; f.invert = 0; f.exposure = 1 - phone * 0.12;
      gfx.render(room.scene, camera, t, raw); return true;
    },
  };
}
