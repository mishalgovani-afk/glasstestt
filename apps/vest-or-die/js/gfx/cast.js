// Brings a sculpted puppet to life: blinking, darting eyes, breathing, squash, moods, lip flap.
import * as THREE from 'three';

const MOODS = {
  // morphs, eyelid rest (0 open, 1 shut), head pitch, head roll, energy
  neutral: { m: {}, lid: 0.06, x: 0, z: 0, e: 1 },
  smug: { m: { smile: 0.55, browUp: 0.25, squint: 0.3 }, lid: 0.16, x: -0.09, z: 0.09, e: 0.8 },
  angry: { m: { browDown: 1, frown: 0.7, squint: 0.35 }, lid: 0.08, x: 0.1, z: 0, e: 1.7 },
  happy: { m: { smile: 1, browUp: 0.5 }, lid: 0.06, x: -0.04, z: -0.05, e: 1.5 },
  scared: { m: { browUp: 1, frown: 0.55, jawOpen: 0.16 }, lid: -0.12, x: 0.05, z: 0.05, e: 2.4 },
  sad: { m: { frown: 1, browUp: 0.6 }, lid: 0.17, x: 0.16, z: -0.07, e: 0.55 },
  shock: { m: { browUp: 1, jawOpen: 0.7 }, lid: -0.2, x: -0.1, z: 0, e: 1.4 },
};
const damp = THREE.MathUtils.damp, clamp = THREE.MathUtils.clamp;
const v = new THREE.Vector3(), q = new THREE.Vector3();

export function createCast(assets, mats, gfx) {
  return {
    names: ['gorge', 'brenda', 'kevin', 'dolores', 'hr9000', 'ann', 'folder'],
    make(name, { ink = true } = {}) {
      const root = new THREE.Group(), model = assets.glb(`char-${name}`); root.add(model); root.name = name;
      const n = (id) => model.getObjectByName(id);
      const body = n('body'), head = n('head'), eyes = [n('eyeL'), n('eyeR')].filter(Boolean), lids = [n('lidL'), n('lidR')].filter(Boolean);
      const hands = [n('handL'), n('handR')].filter(Boolean), scr = n('screen');
      let screen = scr?.isMesh ? scr : null; scr?.traverse((o) => { if (!screen && o.isMesh) screen = o; });
      const morphs = [], hulls = [];
      model.traverse((o) => {
        if (!o.isMesh) return;
        if (gfx.quality.shadows && o.material.name !== 'glass') o.castShadow = o.receiveShadow = true;
        if (o.morphTargetDictionary) morphs.push(o);
        if (ink && gfx.quality.outline && ['skin', 'cloth', 'hair', 'plastic'].includes(o.material.name)) hulls.push(o);
      });
      for (const o of hulls) {
        const h = new THREE.Mesh(o.geometry, mats.ink); h.frustumCulled = false;
        if (o.morphTargetInfluences) { h.morphTargetInfluences = o.morphTargetInfluences; h.morphTargetDictionary = o.morphTargetDictionary; }
        o.add(h);
      }
      const rest = { head: head?.rotation.clone(), headP: head?.position.clone(), body: body?.scale.clone(), hands: hands.map((h) => [h.position.clone(), h.rotation.clone()]) };
      const face = screen && screenFace(screen);
      const cur = {}, seed = name.length * 7.3; let mood = MOODS.neutral, moodName = 'neutral', t = seed, blink = 2, bl = 0, talk = 0, talkT = 0, squash = 0, sv = 0;
      const target = new THREE.Vector3();
      let look = null, yaw = 0, pitch = 0, sx = 0, sy = 0, sacc = 0, hop = 0, stare = 0, tic = 0, ticT = 3;

      const api = {
        name, root, head, model,
        mood(m) { moodName = MOODS[m] ? m : 'neutral'; const next = MOODS[moodName]; if (next !== mood) { mood = next; sv += 1.6; } return api; },
        lookAt(p) { look = p ? (p.isVector3 ? target.copy(p) : target.set(...p)) : null; return api; },
        talk(l) { talkT = clamp(l, 0, 1); return api; },
        /** A cartoon jolt: squash then overshoot. */
        pop(k = 1) { sv -= 5 * k; return api; },
        hop() { hop = 1; return api; },
        /** Gameplay only. 0..1: blinks dry up, the eyes lock on, and now and then the neck jerks. */
        creep(k) { stare = k; return api; },
        update(dt) {
          dt = Math.min(dt, 0.05); t += dt;
          talk = damp(talk, talkT, 26, dt);
          for (const k of ['jawOpen', 'smile', 'frown', 'browUp', 'browDown', 'squint']) cur[k] = damp(cur[k] || 0, mood.m[k] || 0, 9, dt);
          const wob = 0.75 + 0.25 * Math.sin(t * 31);
          const jaw = clamp(cur.jawOpen + talk * wob, 0, 1);
          for (const o of morphs) { const d = o.morphTargetDictionary, w = o.morphTargetInfluences;
            for (const k in cur) if (d[k] !== undefined) w[d[k]] = k === 'jawOpen' ? jaw : k === 'smile' ? cur[k] * (1 - talk * 0.35) : k === 'browUp' ? clamp(cur[k] + talk * 0.25 * Math.sin(t * 2.3), 0, 1) : cur[k]; }
          // Blink
          blink -= dt; if (blink < 0) { bl = 1; blink = Math.random() < 0.2 ? 0.22 : 1.4 + Math.random() * 3.4; }
          bl = Math.max(0, bl - dt * 7); const shut = clamp(mood.lid + (bl > 0 ? Math.sin(bl * Math.PI) : 0), -0.25, 1);
          for (const l of lids) l.rotation.x = shut * 1.2;
          // Eyes dart first, the head follows
          let ty = 0, tp = 0;
          if (look && head) { v.copy(look); root.worldToLocal(v); head.getWorldPosition(q); root.worldToLocal(q); v.sub(q); v.y -= 0.16; ty = clamp(Math.atan2(v.x, v.z), -1, 1); tp = clamp(-Math.atan2(v.y, Math.hypot(v.x, v.z)), -0.6, 0.6); }
          sacc -= dt; if (sacc < 0) { sacc = 0.35 + Math.random() * 1.6 / mood.e; sx = (Math.random() - 0.5) * 0.16 * mood.e; sy = (Math.random() - 0.5) * 0.09 * mood.e; }
          if (stare) { sx *= 1 - Math.min(1, dt * 8 * stare); sy *= 1 - Math.min(1, dt * 8 * stare); if (bl <= 0) blink += dt * 0.65 * stare;
            ticT -= dt; if (ticT < 0) { tic = (Math.random() < 0.5 ? -1 : 1) * (0.05 + 0.07 * stare); ticT = Math.random() < 0.3 ? 0.35 : 3 + Math.random() * 7 * (1.4 - stare); } tic = damp(tic, 0, 7, dt); }
          yaw = damp(yaw, ty * 0.75, 5, dt); pitch = damp(pitch, tp * 0.7, 5, dt);
          for (const e of eyes) { e.rotation.y = damp(e.rotation.y, clamp(ty - yaw + sx, -0.5, 0.5), 28, dt); e.rotation.x = damp(e.rotation.x, clamp(tp - pitch + sy, -0.35, 0.35), 28, dt); }
          if (head) {
            const E = mood.e, shiver = moodName === 'scared' ? Math.sin(t * 47) * 0.012 : 0;
            head.rotation.set(rest.head.x + pitch + mood.x * 1 + Math.sin(t * 1.1) * 0.018 * E - talk * 0.07, rest.head.y + yaw + Math.sin(t * 0.7) * 0.03 * E + shiver, rest.head.z + damp(head.rotation.z - rest.head.z, mood.z, 5, dt) + talk * 0.025 * Math.sin(t * 5.2));
            if (stare) { head.rotation.z += tic; head.rotation.y -= tic * 0.6; }
            head.position.copy(rest.headP); head.position.y += Math.sin(t * 1.9 - 0.5) * 0.006 + talk * 0.008;
          }
          if (body) { const b = Math.sin(t * 1.9); body.scale.set(rest.body.x * (1 + b * 0.008), rest.body.y * (1 + b * 0.005), rest.body.z * (1 + b * 0.014)); }
          hands.forEach((h, i) => { const [p, r] = rest.hands[i], s = i ? 1 : -1; const g = talk * mood.e;
            h.position.set(p.x + s * g * 0.012, p.y + Math.sin(t * 1.9 + i) * 0.005 + g * 0.02 * (1 + Math.sin(t * 6 + i * 2)), p.z + g * 0.016); h.rotation.set(r.x - g * 0.14 * Math.sin(t * 5 + i), r.y, r.z + s * g * 0.1); });
          // Squash and stretch spring
          sv += (-squash * 190 - sv * 13) * dt; squash += sv * dt; hop = Math.max(0, hop - dt * 2.6);
          model.scale.set(1 - squash * 0.5, 1 + squash, 1 - squash * 0.5); model.position.y = Math.sin(hop * Math.PI) * 0.16;
          face?.(moodName, talk, bl, t, yaw, dt);
        },
        dispose() { face?.dispose(); },
      };
      return api;
    },
  };
}

/** HR-9000's face: a smile drawn on a dying cathode tube. */
function screenFace(mesh) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 192; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false;
  mesh.material = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.7, 1.7, 1.7) });
  let last = 0;
  const draw = (mood, talk, blink, t) => {
    if (t - last < 0.045 && t > last) return; last = t;
    const bad = mood === 'angry' || mood === 'shock', col = bad ? '#ff5a4a' : mood === 'sad' ? '#7fb8ff' : '#c6ff4a';
    x.fillStyle = bad ? '#2a0410' : '#0b1f16'; x.fillRect(0, 0, 256, 192);
    x.strokeStyle = x.fillStyle = col; x.lineWidth = 13; x.lineCap = 'round'; x.shadowColor = col; x.shadowBlur = 14;
    const jx = Math.random() < 0.04 ? 9 : 0, up = mood === 'happy' || mood === 'smug';
    for (const s of [-1, 1]) { const ex = 128 + s * 48 + jx; x.beginPath();
      if (blink > 0.35) { x.moveTo(ex - 18, 72); x.lineTo(ex + 18, 72); x.stroke(); } else if (up) { x.arc(ex, 82, 19, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
      else { x.ellipse(ex, 72, 12, mood === 'shock' ? 26 : 19, 0, 0, 7); x.fill(); }
      if (bad) { x.beginPath(); x.moveTo(ex - s * 26, 34); x.lineTo(ex + s * 18, 48 - 26); x.stroke(); } }
    x.beginPath(); const o = talk * 30, k = { sad: -20, angry: -14, shock: 0, scared: -8, neutral: 14 }[mood] ?? 30;
    x.moveTo(74 + jx, 132 - k * 0.4); x.quadraticCurveTo(128, 132 + k + o * 0.3, 182, 132 - k * 0.4); if (o > 3) { x.quadraticCurveTo(128, 138 + k + o * 2.1, 74 + jx, 132 - k * 0.4); x.fill(); } x.stroke();
    x.shadowBlur = 0; x.fillStyle = 'rgba(0,0,0,.28)'; for (let y = (t * 30) % 4; y < 192; y += 4) x.fillRect(0, y, 256, 1.5);
    x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(0, (t * 55) % 230 - 30, 256, 24);
    tex.needsUpdate = true;
  };
  draw.dispose = () => { tex.dispose(); mesh.material.dispose(); };
  return draw;
}
