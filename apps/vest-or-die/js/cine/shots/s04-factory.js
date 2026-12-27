// The new-hire factory. One belt, one stamp, one beat: the press lands every 0.96 s (two beats at 125 bpm).
import { ease, V, rnd, lerp, seg, pop, text, rr, card, stickers, paint, at, lathe, slab, drive, frame, shake, syncAspect, puffs, eggCrowd, TXT } from '../../gfx/shotkit-b.js';

const INK = '#1d0b2e', BEAT = 0.96, STEP = 1.2, TOP = 0.95, EDGE = 5.55, STOP = 23; // STOP: the belt's last step
const stampArt = (x, w, h) => { x.save(); x.translate(w / 2, h / 2); x.rotate(-0.04); x.strokeStyle = x.fillStyle = '#d80a28'; x.lineWidth = h * 0.07; rr(x, -w * 0.47, -h * 0.38, w * 0.94, h * 0.76, h * 0.12); x.fillStyle = 'rgba(255,236,214,.9)'; x.fill(); x.stroke(); text(x, 'DEPRECIATING', 0, h * 0.02, w * 0.84, h * 0.5, { fill: '#d80a28' }); x.restore(); };
const tagArt = (a, b, bg) => (x, w, h) => { rr(x, w * 0.14, h * 0.06, w * 0.72, h * 0.88, h * 0.12); x.fillStyle = bg; x.fill(); x.lineWidth = h * 0.05; x.strokeStyle = INK; x.stroke(); text(x, a, w / 2, h * 0.38, w * 0.62, h * 0.4); text(x, b, w / 2, h * 0.73, w * 0.6, h * 0.2, { font: TXT }); };
/** Wrap a flat sticker round a forehead. */
const bend = (g, r) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / r; p.setX(i, Math.sin(a) * r); p.setZ(i, Math.cos(a) * r - r); } return g; };

export default {
  id: 's04-factory', dur: 24, grade: 'factory', enter: 'cut', assets: ['set-factory', 'char-kevin'],
  build(ctx) {
    const { THREE, mats, gfx } = ctx, low = gfx.quality.name === 'low';
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#170622'); scene.environment = ctx.env('gold'); scene.environmentIntensity = 0.55; scene.fog = new THREE.Fog('#4a1436', 14, 34);
    const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 80);
    const light = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); return l; };
    light('#ffe6c4', 2.1, 1.5, 4, 4); light('#ff6a1a', 3, 0, 2, -6); light('#a8ff2a', 1.9, -5, 1.5, -1); light('#ff2f9e', 2.2, 5, 1.2, -1.5); scene.add(new THREE.HemisphereLight('#b69aff', '#ff7a3a', 0.45));

    // ---- the set
    let set = ctx.assets.glb('set-factory'); if (set.userData.standIn) set = shed(ctx); scene.add(set);
    const N = (n) => set.getObjectByName(n), stamp = N('stamp'), belt = N('belt'), gears = [N('gear1'), N('gear2')], rolls = [N('roller_end'), N('roller_start')], s0 = stamp?.position.y ?? 0, tape = belt?.isMesh ? belt : belt?.children.find((o) => o.isMesh); let tapeMap = tape?.material.map;
    if (tape && !tapeMap) { tape.material = new THREE.MeshBasicMaterial({ vertexColors: !!tape.geometry.attributes.color, color: 0x3a3044 }); ctx.assets.texture('assets/set-factory-belt.webp').then((t) => { tapeMap = t.clone(); tapeMap.wrapS = tapeMap.wrapT = THREE.RepeatWrapping; tapeMap.needsUpdate = true; tape.material.map = tapeMap; tape.material.color.setScalar(1.7); tape.material.needsUpdate = true; }).catch(() => {}); }

    // ---- machinery the set doesn't have: scanner, three write-off years, the hopper
    const steel = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.15, clearcoat: low ? 0 : 0.5, clearcoatRoughness: 0.2 });
    const scan = new THREE.Group(); scan.position.set(0, TOP, STEP); scene.add(scan);
    scan.add(new THREE.Mesh(paint([...[-1, 1].flatMap((s) => [[slab(0.26, 2.5, 0.5, 0.08, 0.04), '#2a9a8a', at(s * 1.06, 1.05, 0)], [slab(0.1, 2.1, 0.54, 0.04, 0.02), '#ffc21a', at(s * 0.98, 1.05, 0)]]), [slab(2.7, 0.5, 0.6, 0.16, 0.06), '#e8641a', at(0, 2.42, 0)]]), steel));
    const scanSign = card(1.7, 0.36, (x, w, h) => { rr(x, 0, 0, w, h, h * 0.2); x.fillStyle = '#1a0820'; x.fill(); text(x, 'SOUL CHECK', w / 2, h * 0.54, w * 0.88, h * 0.66, { fill: '#7dff3a' }); }, { px: 300, glow: 1.5 }); scanSign.position.set(0, 2.42, 0.32); scan.add(scanSign);
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.42), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float k; void main(){ float y = u.y; float line = smoothstep(.05,.0,abs(y-.06)); float g = pow(1.-y, 2.) * .35 * (.7 + .3 * sin(u.x * 140.)); gl_FragColor = vec4(vec3(.35,1.,.15) * (line * 5. + g) * k, 1.); }' })); beam.position.z = 0.34; scan.add(beam);
    const readout = card(1.05, 0.56, (x, w, h) => { rr(x, 4, 4, w - 8, h - 8, 26); x.fillStyle = 'rgba(6,30,14,.94)'; x.fill(); x.lineWidth = 7; x.strokeStyle = '#7dff3a'; x.stroke(); const L = (a, b, y, c = '#b8ff8a') => { text(x, a, w * 0.07, y * h, w * 0.5, h * 0.17, { font: TXT, fill: '#b8ff8a', align: 'left' }); text(x, b, w * 0.93, y * h, w * 0.4, h * 0.17, { font: TXT, fill: c, align: 'right' }); }; L('SOUL', '21 g', 0.2); L('HOPE', 'traces', 0.42); L('KNEES', '2', 0.63); L('RESALE', 'none', 0.84, '#ff5a4a'); }, { px: 420, glow: 1.25, order: 8 }); scene.add(readout);
    const years = [1, 2, 3].map((y, i) => { const g = new THREE.Group(); g.position.set(0, TOP, STEP * (i + 2)); scene.add(g); const s = card(1.05, 0.42, (x, w, h) => { rr(x, 0, 0, w, h, h * 0.2); x.fillStyle = ['#ffd23a', '#ff8a1f', '#ff2d55'][i]; x.fill(); x.lineWidth = 14; x.strokeStyle = INK; x.stroke(); text(x, `YEAR ${y}`, w / 2, h * 0.4, w * 0.84, h * 0.46); text(x, ['-33%', '-33%', '-34%'][i], w / 2, h * 0.76, w * 0.6, h * 0.24, { font: TXT }); }, { px: 340, glow: 1.05 }); s.position.set(-0.55, 2.12, -0.35); g.add(s);
      const hand = new THREE.Mesh(paint([[new THREE.CylinderGeometry(0.05, 0.05, 1.5, 12).rotateZ(Math.PI / 2), '#c8c4da', at(-0.8, 0, 0)], [slab(0.3, 0.34, 0.12, 0.09, 0.04), '#ff3a6a', at(0, 0, 0, 1, 1, 1, 0, Math.PI / 2)], ...[-1, 0, 1].map((k) => [new THREE.CapsuleGeometry(0.045, 0.13, 4, 8), '#ff3a6a', at(0, 0.24, k * 0.1)]), [new THREE.CapsuleGeometry(0.045, 0.1, 4, 8), '#ff3a6a', at(0, 0.05, 0.22, 1, 1, 1, 1.1)]]), steel); g.add(hand); g.userData.hand = hand; const post = new THREE.Mesh(paint([[slab(0.2, 2.6, 0.2, 0.05, 0.03), '#2a7a8a', at(-1.12, 0.95, -0.42)]]), steel); g.add(post); return g; });
    const hop = new THREE.Group(); hop.position.set(0, 0, 7.3); scene.add(hop); hop.add(new THREE.Mesh(paint([[lathe([[0.45, 0.02], [0.55, 0.2], [1.2, 0.86], [1.3, 0.9], [1.3, 1.0]], 48), '#e8641a'], [lathe([[1.3, 1.0], [1.18, 1.0], [1.1, 0.8], [0.5, 0.24], [0, 0.1]], 48), '#3a0a34'], [new THREE.TorusGeometry(1.25, 0.06, 8, 48).rotateX(Math.PI / 2), '#ffc21a', at(0, 1.0, 0)]]), steel));

    // ---- the workforce
    const COUNT = low ? 12 : 15, eggs = eggCrowd(COUNT, { env: 0.8 }); scene.add(eggs.group);
    const marks = stickers([stampArt, tagArt('$31K', 'PER HUMAN', '#c6ff1a'), tagArt('$29K', 'OR BEST OFFER', '#ffd23a'), tagArt('2 FOR 1', 'INTERNS', '#5cd8ff')], COUNT * 2, 384, 160, { cols: 2, w: 0.42 }); bend(marks.geometry, 0.27); scene.add(marks);
    const kev = ctx.cast.make('kevin'), run = drive(kev); scene.add(kev.root); const ink = mats.ink.clone(); ink.userData = {}; kev.root.traverse((o) => { if (o.material === mats.ink) o.material = ink; });
    const brow = card(0.44, 0.15, stampArt, { px: 1200, order: 6 }); brow.geometry.dispose(); brow.geometry = bend(new THREE.PlaneGeometry(0.44, 0.15, 14, 1), 0.27); scene.add(brow);
    const VALS = ['$31,200', '$28,400', '$19,999', '$9,850', '$412', '$0.99'], value = card(0.8, 0.36, () => {}, { px: 480, order: 9, glow: 1.1 }); scene.add(value); let shown = -1;
    const setValue = (i) => { if (i === shown) return; shown = i; value.userData.redraw((x, w, h) => { rr(x, 8, 8, w - 16, h * 0.8, 34); x.fillStyle = INK; x.fill(); x.beginPath(); x.moveTo(w * 0.44, h * 0.8); x.lineTo(w * 0.56, h * 0.8); x.lineTo(w * 0.5, h * 0.98); x.fill(); text(x, 'BOOK VALUE', w / 2, h * 0.2, w * 0.7, h * 0.16, { font: TXT, fill: '#fff' }); text(x, VALS[i], w / 2, h * 0.54, w * 0.84, h * 0.46, { fill: i ? '#ff4a5a' : '#c6ff1a' }); }); };

    const steam = puffs(low ? 20 : 40, { color: '#ffd8c0', opacity: 0.2 }), sparks = puffs(low ? 24 : 50, { color: new THREE.Color(4, 2.2, 0.6), add: true, opacity: 1 }); scene.add(steam, sparks);
    const p = V(), q = V(), sc = V(), dir = V(), look = V(), quat = new THREE.Quaternion(), qt = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -0.18), qe = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -0.42), qk = new THREE.Quaternion(), H = 1.15, KS = 0.85;
    const along = (t) => { const b = Math.min(t / BEAT, STOP + 0.0001), n = Math.floor(b); return n + (n >= STOP ? 0 : ease.io(seg(b - n, 0.3, 0.84))); };
    const crossed = (n) => (n + 4 + 0.62) * BEAT; // when slot n reaches the end of the belt

    return {
      scene, camera,
      update(t) {
        syncAspect(camera, gfx); const P = ctx.portrait(), A = along(t), b = t / BEAT, n = Math.floor(b), f = b - n, since = f * BEAT, halted = t > STOP * BEAT;
        // ---- press: hangs, coils, drops, sticks, leaves
        const crushK = Math.exp(-since * 26), kSlot = t < 12 ? 9 : t < 17.7 ? 14 : 19;
        const hitH = n === kSlot && n !== 14 ? 1.93 * KS : 1.2 * H, down = TOP + hitH * 0.7 - 2.965, up = 0.62, hold = n === 9 ? 0.2 : 0.1;
        const y = halted ? up : f < hold ? down : f < 0.46 ? lerp(down, up, ease.io(seg(f, hold, 0.46))) : f < 0.9 ? up + 0.1 * ease.io(seg(f, 0.74, 0.9)) : lerp(up + 0.1, down, ease.in(seg(f, 0.9, 1)));
        if (stamp) stamp.position.y = s0 + y; gears.forEach((g, i) => { if (g) g.rotation.x = A * (i ? 1.1 : -0.87) + (i ? 0.14 : 0); }); rolls.forEach((r) => { if (r) r.rotation.x = A * 3.6; }); if (tapeMap) tapeMap.offset.y = (A * STEP) / 1.5 % 1;
        const squash = (d) => (d < 0 ? (d > -0.09 ? -0.3 : 0) : d < 0.12 ? -0.3 : (0.3 * ease.io(seg(d, 0.12, 0.24)) - 0.3) + 0.22 * Math.exp(-(d - 0.12) * 4.5) * Math.sin((d - 0.12) * 22));

        // ---- the interns
        const first = Math.floor(A) - 6; // furthest down the line that can still be on screen
        for (let i = 0; i < COUNT; i++) {
          const slot = first + ((i - first) % COUNT + COUNT) % COUNT; let z = (A - slot) * STEP, y0 = TOP, rx = 0, hide = (slot === kSlot && !(t >= 12 && t < 13.88)) || (slot < kSlot && ((t > 7.76 && t < 12) || (t >= 13.88 && t < 17.7))) || (t > 5.9 && t <= 7.76 && z > 0.5) || (slot < kSlot && t > 22.6); const fall = t - crossed(slot);
          if (fall > 0) { z = EDGE + Math.min(fall, 0.6) * 2.7; y0 = TOP + 0.9 * fall - 5.2 * fall * fall; rx = fall * 4.6; if (fall > 1.1) hide = true; }
          const moving = Math.sin(seg(f, 0.3, 0.84) * Math.PI) * (halted ? 0 : 1), hitD = t - slot * BEAT, stare = halted ? 0 : Math.sin(slot * 3.1), wob = Math.sin(t * 6.5 + slot * 2) * 0.03;
          const nearPress = z > -1.5 && z < -0.05, m = eggs.set(i, 0, y0, z, stare * 0.12, { scale: hide ? 0.0001 : H, squash: (hitD > 0 && hitD < 1.4 ? squash(hitD) : 0) + moving * 0.03 + Math.abs(Math.sin(t * 6.545)) * 0.02, rx: rx - moving * 0.1, rz: wob, gx: nearPress ? 0 : stare * 0.8, gy: nearPress ? 0.95 : fall > 0 ? 0.9 : hitD > 0 ? -0.35 : 0.05 });
          m.decompose(p, quat, sc); const done = hitD > 0.1 && !hide; q.set(0, 1.09, 0.335).applyMatrix4(m); quat.multiply(qe); marks.userData.set(i * 2, q, quat, done ? sc.y * 1.02 : 0, 0); m.decompose(p, quat, sc); q.set(0.15, 0.55, 0.345).applyMatrix4(m); marks.userData.set(i * 2 + 1, q, quat, hide || slot % 3 === 1 ? 0 : 0.52, 1 + ((slot % 3) + 3) % 3); }
        eggs.commit(); marks.userData.commit();

        // ---- Kevin
        const kz = (A - kSlot) * STEP, hitD = t - kSlot * BEAT, y1 = [15.36, 16.32, 17.28], late = t >= 17.7;
        let size = KS; if (t >= 13.88) { size = [KS, 0.6, 0.43, 0.3].reduce((s, v, i) => (i ? lerp(s, v, pop(t, y1[i - 1], 0.3)) : v), 0); if (late) size = 0.36; }
        const slap = y1.reduce((m, x) => (t > x && t < x + 0.5 ? Math.exp(-(t - x) * 8) : m), 0) * (t >= 13.88 && !late ? 1 : 0), sq = t < 12 || (t > 13.4 && t < 13.88) ? squash(hitD - (kSlot === 9 ? 0.08 : 0)) : -0.25 * slap;
        kev.root.position.set(0, TOP, kz); kev.root.scale.set(size * (1 - sq * 0.6), size * (1 + sq), size * (1 - sq * 0.6)); kev.root.visible = !(t >= 12 && t < 13.88);
        const turn = ease.io(seg(t, 20.9, 21.5)); kev.root.rotation.set(-0.08 * Math.sin(seg(f, 0.3, 0.84) * Math.PI) * (halted ? 0 : 1), late ? lerp(0, Math.atan2(camera.position.x, camera.position.z - kz) * 0.6, turn) : t < 2.7 ? 0.5 : 0, 0);
        kev.mood(t < 5.9 ? 'happy' : t < 8.64 ? 'scared' : t < 9.5 ? 'shock' : t < 12 ? 'sad' : t < 15 ? 'neutral' : late ? (turn > 0.5 ? 'scared' : 'neutral') : 'shock');
        if (t < 2.7) look.copy(t > 1.2 ? camera.position : p.set(2, 2.2, kz + 4)); else if (t < 5.9) look.set(0.5, 2.6, 6); else if (t < 8.64) look.set(0, 3.6 + y * 0.3, 0.1); else if (t < 12) look.set(0.1, 3.4, kz + 0.9); else if (late) { if (turn > 0.02) look.copy(camera.position); else look.set(0, 1.2, 9); } else look.set(Math.sin(t * 9) * 0.6, 2, kz + 3);
        kev.lookAt(look); run(t); kev.root.updateMatrixWorld(true);
        const marked = hitD > 0.12 && kev.root.visible || late; brow.visible = marked && kev.root.visible; if (brow.visible) { kev.head.getWorldPosition(p); kev.root.getWorldQuaternion(quat); qk.setFromEuler(kev.head.rotation); quat.multiply(qk); q.set(0, 0.405, 0.3).multiplyScalar(size).applyQuaternion(quat); brow.position.copy(p).add(q); quat.multiply(qt); brow.quaternion.copy(quat); brow.scale.setScalar(size * 0.86); }
        // Book value falls as he watches
        value.visible = (t > 9.35 && t < 12) || (t > 15 && t < 17.7); if (value.visible) { const vi = t < 12 ? (t < 9.9 ? 0 : t < 10.6 ? 1 : 2) : t < y1[0] ? 2 : t < y1[1] ? 3 : t < y1[2] ? 4 : 5; setValue(vi); const last = t < 12 ? (vi ? [0, 9.9, 10.6][vi] : 9.35) : vi > 2 ? y1[vi - 3] : 15; value.position.set(0, TOP + 1.93 * size + 0.28 + 0.02 * Math.sin(t * 6), kz + 0.12); value.quaternion.copy(camera.quaternion); value.rotateZ(0.05 * Math.sin(t * 5)); value.scale.setScalar((P ? 0.86 : 1) * (1 + 0.35 * Math.exp(-(t - last) * 9)) * pop(t, t < 12 ? 9.35 : 15, 0.3)); }

        // ---- stations
        scan.visible = t >= 13.88; years.forEach((g, i) => { g.visible = t >= 13.88; const d = t - y1[i], h = g.userData.hand, sKev = [KS, 0.6, 0.43][i], hitNow = d < 0 ? ease.in(seg(d, -0.14, 0)) : 1 - ease.io(seg(d, 0.1, 0.45)); h.position.set(lerp(-1.25, -0.24 * sKev - 0.1, hitNow), 1.45 * sKev, 0.05); h.rotation.x = Math.sin(t * 3 + i) * 0.1; h.scale.setScalar(0.8); });
        const sw = seg(t, 13.95, 14.75), on = t >= 13.88 && t < 14.9; beam.visible = on; beam.position.y = 0.05 + 1.75 * (0.5 - 0.5 * Math.cos(sw * Math.PI * 4)); beam.material.uniforms.k.value = t >= 13.88 ? 1 : 0.4; readout.visible = t > 14.12 && t < 15; readout.position.set(P ? 0.12 : 1.05, TOP + (P ? 0.52 : 1.25), STEP + 0.9); readout.quaternion.copy(camera.quaternion); readout.scale.setScalar(pop(t, 14.12, 0.25) * (P ? 0.72 : 0.9)); hop.visible = t < 6 || t > 13.9;

        // ---- camera
        let kick = 0, roll = 0; const hit = (k) => { kick = Math.max(kick, k * Math.exp(-since * 13)); };
        if (t < 2.7) { const d = t / 2.7; look.set(0, TOP + 1.18 * 0.98, kz + 0.1); const a = lerp(1.0, 0.62, d); dir.set(Math.sin(a), lerp(0.02, 0.12, d), Math.cos(a)); frame(camera, look, dir, lerp(1.0, 1.25, d), lerp(1.05, 1.35, d), 34, { roll: 0.05 - d * 0.05 }); hit(0.004); }
        else if (t < 5.9) { const k = ease.io(seg(t, 2.7, 5.9)); camera.fov = P ? 62 : 46; camera.updateProjectionMatrix(); camera.position.set(lerp(2.3, -0.7, k), lerp(1.25, 3.5, k), lerp(5.4, 7.9, k)); camera.lookAt(lerp(-0.2, 0.1, k), lerp(2.35, P ? 1.9 : 2.1, k), -1); roll = lerp(-0.07, 0.03, k); hit(0.025); }
        else if (t < 7.76) { const k = seg(t, 5.9, 7.76); camera.fov = P ? 66 : 54; camera.updateProjectionMatrix(); camera.position.set(lerp(1.0, 0.72, k), lerp(1.12, 1.3, k), lerp(2.5, 1.75, k)); camera.lookAt(-0.05, lerp(2.35, 2.45, k), -0.6); roll = lerp(0.16, 0.05, k); hit(0.03); }
        else if (t < 9.2) { const k = ease.io(seg(t, 7.76, 8.6)), z = ease.out(seg(t, 8.98, 9.2)); look.set(0, lerp(TOP + 1.35, TOP + 1.2, z), 0.05); const a = lerp(0.42, 0.2, k); dir.set(Math.sin(a), lerp(0.0, 0.05, k), Math.cos(a)); frame(camera, look, dir, lerp(P ? 1.35 : 1.9, P ? 0.98 : 1.45, k) - z * 0.35, lerp(2.4, P ? 2.15 : 1.8, k) - z * 0.85, lerp(40, 33, k), { roll: 0.02 + z * 0.06 }); hit(n === 9 ? 0.075 : 0.03); }
        else if (t < 12) { const k = ease.out(seg(t, 9.2, 9.5)), d = seg(t, 9.5, 12); look.set(0, TOP + lerp(1.2, 1.42, k), kz); const a = lerp(0.16, -0.3, d); dir.set(Math.sin(a), 0.03 + d * 0.05, Math.cos(a)); frame(camera, look, dir, lerp(0.62, P ? 0.92 : 1.05, k), lerp(0.8, 1.35, k), 32, { roll: -0.03 }); hit(0.008); }
        else if (t < 13.88) { const k = seg(t, 12, 13.88), wh = ease.in(seg(t, 13.62, 13.88)); camera.fov = P ? 58 : 44; camera.updateProjectionMatrix(); camera.position.set(lerp(2.7, 2.1, k), lerp(3.15, 2.85, k), lerp(3.1, 3.6, k)); camera.lookAt(-0.1, 1.95 - wh * 0.3, 0 + wh * 1.2); roll = lerp(-0.12, -0.05, k) + wh * 0.25; hit(0.045); }
        else if (t < 15) { const k = ease.out(seg(t, 13.88, 14.15)), d = seg(t, 14.1, 15); look.set(P ? 0 : 0.3 * k, TOP + 1.15, STEP); const a = lerp(0.55, 0.12, k) - d * 0.12; dir.set(Math.sin(a), 0.02, Math.cos(a)); frame(camera, look, dir, lerp(P ? 1.6 : 2.1, P ? 1.02 : 1.9, k), lerp(2.4, 1.95, k) - d * 0.1, 34, { roll: (1 - k) * 0.2 }); hit(0.006); }
        else if (t < 17.7) { const d = seg(t, 15, 17.7); const top = lerp(1.2, 0.56, ease.io(d)); look.set(-0.06, TOP + top, kz); const a = lerp(0.6, 0.34, d); dir.set(Math.sin(a), 0.12 + d * 0.1, Math.cos(a)); frame(camera, look, dir, lerp(P ? 0.98 : 1.45, P ? 0.62 : 1.05, d), lerp(1.9, 1.05, d), 36, { roll: 0.04 }); kick = slap * 0.02; }
        else { const k = ease.io(seg(t, 17.7, 20.9)), z = ease.io(seg(t, 20.9, 22.7)); const kk = P ? 1 : 0; camera.fov = lerp(lerp(P ? 62 : 48, P ? 48 : 38, k), P ? 13 : 11.5, z); camera.updateProjectionMatrix(); camera.position.set(lerp(lerp(-1.3, 0.55, k), 0.3, z), lerp(lerp(3.5, 2.7, k), 1.72, z), lerp(8.9, 8.2, z)); const zz = lerp(4.6, 4.8, z); camera.lookAt(0, lerp(1.45 - kk * 0.1, TOP + 0.5 - (P ? 0.05 : 0.03), z), zz); roll = lerp(-0.06, 0, k); hit(halted ? 0 : 0.012); }
        ink.uniforms.w.value = 0.0045 * Math.min(1.3, Math.tan(camera.fov * 0.00873) / 0.306); if (roll) camera.rotateZ(roll); shake(camera, kick, t);

        steam.userData.update(camera, t, (i, _, v) => { const side = i % 2 ? 1 : -1; if (i < 24) { const a = since / 0.8 - rnd(i, 1) * 0.15; if (a < 0 || a > 1 || halted) return 0; const e = ease.out(a); v.set(side * (0.45 + e * (0.5 + rnd(i, 2) * 0.7)), TOP + 0.15 + rnd(i, 3) * 1.3 + e * 0.3, 0.45 + e * rnd(i, 4) * 0.7); return (0.15 + e * 0.6) * (1 - a); } const a = (rnd(i, 1) + t * 0.12) % 1; v.set(side * (2.6 + rnd(i, 2) * 1.5), 1.6 + a * 3, -5 + rnd(i, 3) * 8); return (0.5 + a * 1.3) * Math.sin(a * Math.PI); });
        sparks.userData.update(camera, t, (i, _, v) => { const a = since / (0.35 + rnd(i, 5) * 0.35); if (a > 1 || halted) return 0; const an = rnd(i, 1) * 6.283, r = 0.35 + since * (1.2 + rnd(i, 2) * 2.6); v.set(Math.cos(an) * r, TOP + hitH * 0.72 + since * (rnd(i, 3) * 3.2 - 0.4) - since * since * 5, 0.1 + Math.abs(Math.sin(an)) * r); return 0.045 * (1 - a); });

        const fx = gfx.fx; fx.exposure = 1; if (t < 17.7 && f < 0.05 && n > 0 && (n === 9 || (t > 12 && t < 13.88))) fx.flash = 0.35; fx.ca = n === 9 ? 0.006 * crushK : 0; if (n === 9 && t < 9.6) fx.warp = 0.5 * Math.exp(-since * 5); if (halted) fx.exposure = lerp(1, 0.86, seg(t, 22.1, 22.3)) * (Math.sin(t * 60) > 0.6 && t < 22.5 ? 0.6 : 1);
        for (let i = 1; i <= STOP; i++) ctx.beat(`s${i}`, t, i * BEAT, () => ctx.audio.sfx(i === 9 ? 'slam' : i > 14 && i < 19 ? 'click' : 'stamp')); ctx.beat('scan', t, 14.05, () => ctx.audio.sfx('ding')); ctx.beat('drop1', t, 9.9, () => ctx.audio.sfx('lose')); ctx.beat('drop2', t, 10.6, () => ctx.audio.sfx('lose'));
      },
      dispose() { scene.traverse((o) => { if (o.material?.map && !o.material.userData.shared) o.material.map.dispose(); }); },
    };
  },
};

/** Plain stand-in with the real set's measurements, used only when set-factory.glb can't load. */
function shed({ THREE, mats }) {
  const g = new THREE.Group(), flat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }), box = (w, h, d, x, y, z, m, p = g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); p.add(b); return b; };
  const wall = flat('#5a1f4a'), steel = flat('#d8641a'); box(13, 0.1, 24, 0, -0.05, -2, flat('#6a5060')); box(0.1, 7, 24, -6.2, 3.5, -2, wall); box(0.1, 7, 24, 6.2, 3.5, -2, wall); box(13, 7, 0.1, 0, 3.5, -13.5, wall);
  for (const s of [-1, 1]) { box(0.16, 0.34, 16.8, s * 0.87, 0.8, -2.8, flat('#ffb400')); box(0.62, 4.3, 1.15, s * 1.55, 2.15, -0.1, steel); }
  box(3.9, 1.3, 1.3, 0, 4.9, -0.1, steel); for (const z of [-10.4, -7.4, -4.4, 2.6]) { const a = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.35, 8, 28, Math.PI), flat('#c08a74')); a.position.z = z; g.add(a); }
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#3a3044'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#ffae1a'; x.beginPath(); x.moveTo(24, 30); x.lineTo(64, 70); x.lineTo(104, 30); x.lineTo(104, 60); x.lineTo(64, 100); x.lineTo(24, 60); x.fill();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 11); t.colorSpace = THREE.SRGBColorSpace; const b = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 16.8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); b.name = 'belt'; b.position.set(0, 0.95, -2.8); g.add(b);
  const s = new THREE.Group(); s.name = 'stamp'; s.position.y = 3.05; g.add(s); box(1.3, 0.42, 0.95, 0, 0.2, 0, mats.gold, s); box(1.12, 0.1, 0.8, 0, -0.04, 0, flat('#40203a'), s); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 2.2, 16), mats.chrome); r.position.y = 1.6; s.add(r);
  const f = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.6, 0.3) })); f.position.set(0, 2.1, -12.4); g.add(f); return g;
}
