// The 3D half of the game: sets, actors, a breathing camera, and how the room reacts to money.
import * as THREE from 'three';
import { lightRig, contactShadow, createSky } from './gfx/env.js';
import { rotSet, wear, dust, stranger, dyingLamps } from './gfx/sick.js';
import { doorRig } from './sets/doornine.js';
import { coat } from './sets/coat.js';
import { calm } from './ui/shape.js';

// dread builds through the chapter: it drives the sway, the lean, the edges, the lamps and the walls.
// tint/haze/dirt/pool: what the light does to the set. who: where the stranger stands, relative to the actor.
const SCENES = {
  'elevator-down': { set: 'set-elevator', rig: 'sick-lift', grade: 'sick-lift', env: 'gold', coat: 'hung', shake: 0.5, dread: 0.3, tint: '#b8a860', haze: '#0e0418', dirt: 0.75, pool: 0.22, who: [0.5, -0.45] },
  basement: { set: 'set-basement', rig: 'sick-basement', grade: 'sick-basement', env: 'studio', dread: 0.42, tint: '#a9b878', haze: '#120722', dirt: 0.8, pool: 0.09, who: [-0.62, -1.7] },
  printer: { set: 'set-basement', rig: 'sick-basement', grade: 'sick-printer', env: 'studio', focus: 'spot_printer', gain: 3.2, dread: 0.52, tint: '#8fb096', haze: '#100a26', dirt: 0.8, pool: 0.05, who: [0.6, -1.5] },
  hr: { set: 'set-basement', rig: 'sick-hr', grade: 'sick-hr', env: 'studio', side: -0.5, dread: 0.62, tint: '#7fae90', haze: '#1a0630', dirt: 0.9, pool: 0.12, who: [-0.6, -1.5] },
  'elevator-gorge': { set: 'set-elevator', rig: 'sick-gorge', grade: 'sick-gorge', env: 'gold', shake: 0.6, dread: 0.72, tint: '#a07044', haze: '#1a0418', dirt: 0.9, pool: 0.3, who: [-0.5, -0.45] },
  'door-nine': { set: 'set-door', rig: 'sick-door', grade: 'sick-door', env: 'studio', dread: 0.6, tint: '#c08a70', haze: '#2a0410', gain: 2.9, dirt: 0.65, pool: 0.014, who: [-0.7, -2.2] },
  'basement-eight': { set: 'set-elevator', rig: 'sick-hr', grade: 'sick-board', env: 'studio', gain: 0.32, dread: 1.1, tint: '#4a5a58', haze: '#03010a', dirt: 1, pool: 1.6, who: [-0.5, -0.45] },
  'elevator-last': { set: 'set-elevator', rig: 'sick-lift', grade: 'sick-lift', env: 'gold', coat: 'folded', low: 0.85, dread: 0.2, tint: '#9a9078', haze: '#0a0418', dirt: 0.7, pool: 0.3, who: [0.5, -0.45] },
  boardroom: { set: 'set-boardroom', rig: 'sick-board', grade: 'sick-board', env: 'gold', sky: 'bile', gain: 1.5, dread: 1, tint: '#8f9050', haze: '#1c0a2c', dirt: 1, pool: 0.07, who: [-0.62, -0.5] },
};
export const GAME_ASSETS = ['set-elevator', 'set-basement', 'set-door', 'char-dolores', 'char-brenda', 'char-kevin', 'char-gorge', 'char-hr9000', 'char-ann', 'char-folder'];
const axes = ['x', 'y', 'z'];
const damp = THREE.MathUtils.damp, tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3();

// Window listeners must not retain a completed chapter's rooms on replay.
const input = { x: 0, y: 0 };
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  addEventListener('pointermove', (e) => { input.x = (e.clientX / innerWidth - 0.5) * 2; input.y = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; input.x = Math.max(-1, Math.min(1, e.gamma / 28)); input.y = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 34)); }, { passive: true });
}

export function createStage(ctx) {
  listen(); input.x = input.y = 0;
  const { gfx, assets, cast, audio } = ctx, rooms = new Map(), actors = new Map();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 400);
  const eye = new THREE.Vector3(0, 1.55, 2), aim = new THREE.Vector3(0, 1.5, 0), ptr = { sx: 0, sy: 0 };
  let focus = null;
  let room = null, def = SCENES.basement, who = null, t = 0, phone = 0, phoneT = 0, heat = 0, heatT = 0, warp = 0, fade = 1, fadeT = 0, kick = 0, voice = null;
  let away = 0, awayT = 0; // how far the actor has turned from you: 0 facing, 1 their back
  let spike = 0, loss = 0, dread = 0, lean = 0, seen = 0, seenT = 14, side = 1, inside = 0, insideT = 0; // spike: bad news, fading over a few seconds

  function build(d) {
    const key = `${d.set}|${d.rig}|${d.coat || ''}`; if (rooms.has(key)) return rooms.get(key);
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0414'); scene.environment = ctx.env(d.env); scene.environmentIntensity = 0.5;
    const model = assets.glb(d.set); scene.add(model); scene.updateMatrixWorld(true);
    const spot = (n, f) => { const o = model.getObjectByName(n); return o ? o.getWorldPosition(new THREE.Vector3()) : f && new THREE.Vector3(...f); };
    const actorAt = spot('spot_actor', [0, 0, 0]);
    if (d.coat) { const c = coat(d.coat === 'folded'); c.position.copy(actorAt).add(new THREE.Vector3(...(d.coat === 'folded' ? [0.26, 0, -0.15] : [0.46, 1.44, -0.42]))); model.add(c); }
    const rig = lightRig(gfx, scene, d.rig, [actorAt.x, 1.5, actorAt.z]);
    const lamps = []; model.traverse((o) => { if (o.isMesh && o.name.startsWith('lamp_')) { o.material = o.material.clone(); lamps.push([o.material, o.material.color.clone()]); } });
    const rot = rotSet(model, actorAt, d), motes = dust(actorAt, d.tint), ghost = stranger(), dying = dyingLamps(lamps.length || 2); scene.add(motes.mesh, ghost);
    const lights = rig.children.filter((l) => l.isLight).map((l) => [l, l.intensity]);
    const sky = d.sky && createSky(gfx, d.sky); if (sky) scene.add(sky.mesh);
    const shadow = contactShadow(0.75, 0.7); shadow.position.set(actorAt.x, actorAt.y + 0.015, actorAt.z); shadow.visible = false; scene.add(shadow);
    const live = d.set === 'set-door' && doorRig(model);
    const r = { key, scene, live, model, lights, lamps, rot, motes, ghost, dying, sky, shadow, spot, actorAt, cam: spot('spot_cam', [0, 1.55, 1.7]), look: spot('spot_look', [0, 1.45, 0]) };
    rooms.set(key, r); return r;
  }
  const actor = (name) => { if (!actors.has(name)) { const a = cast.make(name); wear(a.root); a.enter = 0; a.root.updateMatrixWorld(true); // how far hair, hats and aerials rise above the neck
    a.tall = Math.min(0.85, new THREE.Box3().setFromObject(a.head).max.y - a.head.getWorldPosition(tmp).y); actors.set(name, a); } return actors.get(name); };

  return {
    camera,
    get scene() { return room?.scene; },
    async warm(ids) { for (const id of ids) { const r = build(SCENES[id]); for (const n of ['dolores', 'brenda', 'kevin', 'gorge', 'hr9000']) { const a = actor(n); r.scene.add(a.root); } await gfx.compile(r.scene, camera); for (const a of actors.values()) a.root.removeFromParent(); } },
    async go(id) {
      const d = SCENES[id] || SCENES.basement;
      if (room && d === def) { if (who) who.leaving = true; return; }   // still in the same place: no cut, they just walk off
      const changing = room && d !== def;
      if (changing) fadeT = 1;
      const fadeOut = changing && new Promise((resolve) => setTimeout(resolve, 260));
      await assets.preload([d.set]);
      const next = build(d);
      next.ready ??= gfx.compile(next.scene, camera);
      await next.ready;
      if (changing) { await fadeOut; audio.sfx('whoosh'); }
      def = d; room = next; gfx.grade(d.grade); room.rot.gTint.value.set(d.tint).multiplyScalar(d.gain || 1); room.rot.gHaze.value.set(d.haze); room.rot.gDirt.value = d.dirt; room.rot.gPool.value = d.pool;
      focus = d.focus && room.spot(d.focus);
      room.rot.gC.value.copy(focus || room.actorAt).y += focus ? 0.9 : 1.5;
      inside = insideT = 0; seen = 0; seenT = 7 + Math.random() * 8; room.ghost.visible = false; if (who) who.root.removeFromParent(); who = null; room.shadow.visible = false;
      eye.copy(room.cam); aim.copy(room.look); fadeT = 0; warp = Math.max(warp, 0.8);
    },
    /** Door Nine: { door: 0..1, drum: 1, crowd: 0..1, inside: 0 | 1 }. */
    show(o) { if (o.inside !== undefined) insideT = o.inside; if (o.door) { kick = 0.6; warp += 0.2; } room?.live?.show?.(o); },
    async actor(name, { mood = 'neutral' } = {}) {
      if (!name) { if (who) who.leaving = true; return; }
      await assets.preload([`char-${name}`]); const a = actor(name);
      // All stage rigs have the same light counts. Compile once per actor
      // with the room's environment, then detach before the next frame.
      if (!a.ready) {
        room.scene.add(a.root);
        a.ready = gfx.compile(room.scene, camera);
        a.root.removeFromParent();
        await a.ready;
      }
      if (who !== a) { away = awayT = 0; who?.root.removeFromParent(); who = a; a.leaving = false; a.enter = 0; a.root.position.copy(room.actorAt); a.root.rotation.y = 0; room.scene.add(a.root); room.shadow.visible = true; a.pop(0.8); }
      a.leaving = false; a.mood(mood);
    },
    say(name, mood, v) { voice = { name, v }; if (who?.name === name) { who.mood(mood || 'neutral'); who.pop(0.25); } if (mood === 'shock' || mood === 'scared' || mood === 'angry') spike = Math.max(spike, 0.4); v?.done?.then(() => { if (voice?.v === v) voice = null; }); },
    // Good news is only a flush of fever. Bad news takes the lights with it.
    react(kind) { if (kind === 'good') { who?.pop(0.35); warp += 0.25; } if (kind === 'bad') { kick = 1; spike = 1; seenT = 0; room?.dying.drop(); who?.pop(1); } },
    /** 1: their back to you. 0: facing you. Walking on already turned if they've only just come in. */
    turn(x) { awayT = x; if (who && who.enter < 0.3) away = x; },
    trading(on) { phoneT = on ? 1 : 0; },
    greed(x) { heatT = Math.max(0, Math.min(1, x)); loss = Math.max(0, Math.min(1, -x * 2)); },
    frame(dt, raw) {
      if (!room) return false; t += dt;
      ptr.sx = damp(ptr.sx, input.x, 3, dt); ptr.sy = damp(ptr.sy, input.y, 3, dt);
      phone = damp(phone, phoneT, 5, dt); heat = damp(heat, heatT, 2.5, dt); warp = damp(warp, 0, 2.6, dt); fade = damp(fade, fadeT, 14, dt); away = damp(away, awayT, awayT < 0.1 ? 13 : 8, dt); kick = damp(kick, 0, 7, dt);
      const P = gfx.portrait(), still = calm(), A = still ? 0.2 : 1; // reduced motion: keep the filth, lose the movement
      spike = damp(spike, 0, 0.9, dt); dread = damp(dread, Math.min(1.35, def.dread + spike * 0.45 + loss * 0.35), 2.5, dt);
      lean = damp(lean, (voice && who ? 0.07 : 0) + spike * 0.1 + 0.05 * Math.sin(t * 0.23), 1.4, dt) * (still ? 0 : 1);
      if (who) {
        who.enter = Math.min(1, who.enter + dt * (who.leaving ? -3 : 2.6)); const k = 1 - Math.pow(1 - Math.max(0, who.enter), 3);
        who.root.position.set(room.actorAt.x + (1 - k) * 1.5, room.actorAt.y, room.actorAt.z - (1 - k) * 0.4); who.root.rotation.y = (1 - k) * -0.9 + Math.atan2(camera.position.x - room.actorAt.x, camera.position.z - room.actorAt.z) * 0.6 + away * 2.75;
        room.shadow.position.x = who.root.position.x; room.shadow.material.opacity = 0.7 * k;
        who.lookAt(away > 0.45 ? null : tmp.copy(camera.position)); who.talk(voice?.name === who.name && voice.v ? voice.v.level() : 0); who.creep(still ? 0 : Math.min(1, dread)); who.update(dt);
        if (who.leaving && who.enter <= 0) { who.root.removeFromParent(); room.shadow.visible = false; who = null; }
      }
      // Frame the head: on upright phones the actor sits in the upper half, clear of the UI
      const headY = who?.head ? who.head.getWorldPosition(tmp2).y : room.look.y;
      const wantAim = tmp.copy(room.look), low = !P && innerHeight < 520, dist = (P ? 2.15 : 2.0) - def.dread * 0.12 - lean * (0.5 + def.dread * 0.6), half = dist * Math.tan(((P ? 47 : 38) * Math.PI) / 360);
      const foc = !who && focus;
      // Top of the hair sits just under the stats bar; everything below the chest belongs to the UI
      if (who) wantAim.set(room.actorAt.x, headY + who.tall - half * (P ? 0.74 : low ? 1.02 : 0.7), room.actorAt.z);
      if (!who && def.low) { wantAim.y = def.low; wantAim.x += 0.16; }
      if (foc) wantAim.copy(foc).y = P ? 0.75 : 1.05;
      const aimY = wantAim.y; wantAim.y -= phone * (P ? 0.3 : 0.08); wantAim.x += (def.side || 0) * 0.3 + (P ? 0 : phone * 0.45);
      for (const a of axes) aim[a] = damp(aim[a], wantAim[a], 4, dt);
      tmp.copy(room.cam); if (who) { tmp.y = THREE.MathUtils.lerp(aimY, headY, 0.45); tmp.z = room.actorAt.z + dist; } tmp.z += phone * 0.12; tmp.x += (def.side || 0);
      if (foc) { tmp.set(foc.x * 0.5, 1.6, foc.z + (P ? 3.1 : 2.7)); }
      if (room.live) { inside = damp(inside, insideT, 1.1, dt); if (inside > 0.001) { tmp.lerp(tmp3.set(0, 1.75, -3.9), inside); aim.lerp(tmp3.set(0, 0.25, -7), inside); } room.rot.gC.value.z = room.actorAt.z - 5 * inside; room.live.update(dt, t, !!who); }
      const sh = still ? 0 : (def.shake || 0) * 0.004 + (def.alarm ? 0.004 : 0) + kick * 0.03, sw = dread * A;
      tmp.x += ptr.sx * 0.11 + Math.sin(t * 0.53) * 0.018 * A + Math.sin(t * 0.31 + 1) * 0.07 * sw + Math.sin(t * 31) * sh; tmp.y += -ptr.sy * 0.06 + Math.sin(t * 0.71) * 0.012 * A + Math.sin(t * 0.43) * 0.03 * sw + Math.sin(t * 37) * sh;
      for (const a of axes) eye[a] = damp(eye[a], tmp[a], 6, dt);
      camera.position.copy(eye); camera.lookAt(aim); camera.rotateZ(Math.sin(t * 0.4) * 0.006 * A + Math.sin(t * 0.27) * 0.035 * sw + spike * 0.03 * A * Math.sin(t * 1.1) + ptr.sx * -0.012 + heat * Math.sin(t * 1.3) * 0.02 * A);
      const fov = (P ? 47 : 38) - phone * 3 - heat * 2; if (Math.abs(camera.fov - fov) > 0.02) { camera.fov = fov; camera.updateProjectionMatrix(); }
      // Lamps die one at a time, then all at once for too long. The face keeps enough light to read.
      const D = room.dying; D.update(dt, dread, still); const pulse = def.alarm && !still ? 0.82 + 0.18 * Math.sin(t * 2.4) : 1, power = D.power * pulse;
      room.lamps.forEach(([m, c], i) => m.color.copy(c).multiplyScalar(0.04 + 0.55 * D.lv[i] * pulse));
      room.lights.forEach(([l, k], i) => { l.intensity = k * (i === 0 ? 0.72 + 0.28 * power : i === 3 ? 0.7 + 0.3 * power : 0.85 + 0.15 * Math.sin(t * 0.6 + i * 2)); });
      const R = room.rot; R.gT.value = t; R.gPower.value = power; R.gBreath.value = (0.012 + 0.03 * dread + 0.03 * spike) * (still ? 0 : 1);
      const M = room.motes.U; M.t.value = still ? 0 : t; M.power.value = power; M.h.value = gfx.main.height;
      // Somebody at the edge. Comes up slowly in the dark, and is gone when you look.
      seenT -= dt; if (seenT < 0 && !still) { side = -side; seen = 1.6 + dread * 1.2; seenT = 13 + Math.random() * 16 * (1.4 - def.dread); D.drop(); }
      seen -= dt; const G = room.ghost, go = G.material.opacity = damp(G.material.opacity, seen > 0 && !still ? 0.92 : 0, seen > 0 ? 2.6 : 9, dt); G.visible = go > 0.01;
      if (G.visible) { G.position.set(room.actorAt.x + def.who[0] * side * Math.sign(def.who[0]), room.actorAt.y + 1.18, room.actorAt.z + def.who[1]); G.scale.x = side; }
      room.sky?.update(t);
      const f = gfx.fx; f.warp = (warp * 0.7 + heat * 0.45 + 0.05 * dread * (1 + Math.sin(t * 0.37)) + spike * 0.28 + loss * 0.15) * A; f.hue = (dread * 0.11 * Math.sin(t * 0.19) + heat * Math.sin(t * 1.1) * 0.12 - spike * 0.22 * Math.sin(t * 0.8)) * A;
      f.bloom = 1 + heat * 0.4; f.ca = (0.0012 * dread + heat * 0.002 + kick * 0.008 + spike * 0.003) * A; f.sick = Math.min(1.2, dread) * (still ? 0.5 : 1); f.fade = fade < 0.004 ? 0 : fade; f.flash = 0; f.invert = 0; f.exposure = (1 - phone * 0.12) * (1 - spike * 0.14);
      gfx.render(room.scene, camera, t, raw); return true;
    },
  };
}
