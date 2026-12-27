// Door Nine: a hot corridor, a foot of steel, a drum to post things through, and the room behind it.
// build() makes the set, like the boardroom. doorRig(model) brings a copy of it to life: the door, the drum, the people.
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/three/addons/utils/BufferGeometryUtils.js';

const DOOR_Z = -4, TALL = 2.35, PEOPLE = 38, PAIRS = 84;
const rnd = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

const paint = (g, color, side = 1) => { // one flat colour per part, darker towards the floor
  if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const k = side * (0.72 + 0.28 * Math.min(1, Math.max(0, g.attributes.position.getY(i) / 1.4))); a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
};
const ball = (x, y, z, a, b, c, col, w = 9, h = 7) => paint(new THREE.SphereGeometry(1, w, h).scale(a, b, c).translate(x, y, z), col);
const limb = (from, to, r, col) => { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a), g = new THREE.CylinderGeometry(r * 0.8, r, d.length(), 7, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return paint(g.translate(...a.add(b).multiplyScalar(0.5).toArray()), col); };

/** One grey person, facing +Z, one hand out for the sleeve in front. The same person every time, which is why you have to look. */
function person() {
  const suit = '#5e6058', skin = '#9a978c', hole = '#17131a';
  return mergeGeometries([
    limb([-0.09, 0.62, 0], [-0.1, 0.05, 0.03], 0.085, suit), limb([0.09, 0.62, 0], [0.1, 0.05, -0.04], 0.085, suit), ball(-0.1, 0.05, 0.08, 0.06, 0.05, 0.12, '#26221f', 7, 5), ball(0.1, 0.05, 0.01, 0.06, 0.05, 0.12, '#26221f', 7, 5),
    ball(0, 0.92, 0, 0.21, 0.36, 0.14, suit, 12, 9), ball(0, 1.14, -0.01, 0.245, 0.12, 0.13, suit, 12, 6),
    limb([0.22, 1.14, 0], [0.25, 0.86, 0.1], 0.06, suit), limb([0.25, 0.86, 0.1], [0.16, 0.92, 0.36], 0.05, suit), ball(0.15, 0.93, 0.4, 0.045, 0.04, 0.055, skin, 7, 5),
    limb([-0.23, 1.14, 0], [-0.26, 0.72, -0.02], 0.058, suit), ball(-0.26, 0.66, 0, 0.042, 0.06, 0.045, skin, 7, 5),
    limb([0, 1.18, 0.01], [0, 1.32, 0.03], 0.06, skin), ball(0, 1.46, 0.05, 0.135, 0.175, 0.145, skin, 14, 11), ball(0, 1.34, 0.09, 0.09, 0.07, 0.09, skin, 10, 7),
    ball(0, 1.55, 0.01, 0.142, 0.115, 0.145, '#3a3733', 12, 7), ball(0, 1.45, 0.19, 0.022, 0.045, 0.03, '#8a8579', 6, 5),
    ball(-0.052, 1.475, 0.165, 0.036, 0.034, 0.025, hole), ball(0.052, 1.475, 0.165, 0.036, 0.034, 0.025, hole), ball(-0.05, 1.472, 0.187, 0.012, 0.012, 0.008, '#d8d2b8', 6, 4), ball(0.05, 1.472, 0.187, 0.012, 0.012, 0.008, '#d8d2b8', 6, 4),
    ball(0, 1.355, 0.17, 0.034, 0.012, 0.014, hole, 8, 5),
  ]);
}
const boots = () => mergeGeometries([-0.075, 0.075].flatMap((x) => [paint(new THREE.CylinderGeometry(0.05, 0.055, 0.2, 9, 1, true).translate(x, 0.13, -0.04), '#5a4636'), ball(x, 0.05, 0.03, 0.055, 0.05, 0.12, '#6a5240', 9, 6), ball(x, 0.2, -0.04, 0.042, 0.012, 0.042, '#0c090c', 8, 4)]));

export default function build({ THREE: T, mats }) {
  const room = new T.Group(), std = (color, roughness, metalness = 0) => { const m = new T.MeshStandardMaterial({ color, roughness, metalness }); m.userData.shared = true; return m; };
  const wall = std('#a4503f', 0.86), floor = std('#7a5552', 0.5, 0.1), steel = std('#a9a7a6', 0.44, 0.35), dark = std('#40383a', 0.6, 0.3), pipe = std('#b8674a', 0.42, 0.3), foil = std('#c8c2b4', 0.3, 0.6), soft = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }); soft.userData.shared = true;
  const red = new T.MeshBasicMaterial({ color: new T.Color(3.4, 0.35, 0.16) }), bulb = new T.MeshBasicMaterial({ color: new T.Color(1.5, 1.35, 0.75) });
  const batch = new Map(), put = (mat, geo, x = 0, y = 0, z = 0) => { if (!batch.has(mat)) batch.set(mat, []); batch.get(mat).push((geo.index ? geo.toNonIndexed() : geo).translate(x, y, z)); };
  const flush = (group) => { for (const [mat, parts] of batch) { const g = mergeGeometries(parts); g.userData.shared = true; group.add(new T.Mesh(g, mat)); } batch.clear(); };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (r, l, n = 14) => new T.CylinderGeometry(r, r, l, n), tube = (pts, r) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 40, r, 9);
  const node = (name, x, y, z) => { const g = new T.Group(); g.name = name; g.position.set(x, y, z); room.add(g); return g; };

  // Corridor. Cut into slabs so the walls can breathe.
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) put(wall, new T.BoxGeometry(0.2, 3.1, 0.98, 1, 8, 3), s * 1.62, 1.55, 3.4 - i);
  put(floor, new T.PlaneGeometry(3.4, 9, 8, 18).rotateX(-Math.PI / 2), 0, 0, 0.1); put(wall, new T.PlaneGeometry(3.4, 9, 6, 14).rotateX(Math.PI / 2), 0, 3, 0.1);
  for (let i = 0; i < 4; i++) { const z = 2 - i * 1.7; for (const s of [-1, 1]) put(dark, box(0.14, 3, 0.16), s * 1.5, 1.5, z); put(dark, box(3.1, 0.16, 0.16), 0, 2.92, z); }
  // The wall the door is in
  for (const s of [-1, 1]) { put(wall, box(0.6, 3.1, 0.3), s * 1.33, 1.55, DOOR_Z + 0.2); put(steel, box(0.16, TALL + 0.1, 0.2), s * 1.06, TALL / 2, DOOR_Z + 0.36); for (let i = 0; i < 9; i++) put(dark, new T.SphereGeometry(0.03, 7, 5), s * 1.06, 0.2 + i * 0.26, DOOR_Z + 0.47); }
  put(wall, box(2.2, 0.75, 0.3), 0, TALL + 0.37, DOOR_Z + 0.2); put(steel, box(2.28, 0.16, 0.2), 0, TALL + 0.05, DOOR_Z + 0.36); put(steel, box(2.1, 0.05, 0.5), 0, 0.02, DOOR_Z + 0.2);
  // Pipes that lead somewhere. The one at ear height is the one he listens to.
  put(pipe, tube([[1.38, 1.02, DOOR_Z + 0.3], [1.36, 1.0, -2.6], [1.34, 1.05, -1], [1.38, 1.0, 1], [1.36, 1.04, 3.6]], 0.075));
  put(pipe, tube([[1.36, 1.02, -1.6], [1.34, 0.6, -1.62], [1.36, 0, -1.6]], 0.055)); put(steel, new T.TorusGeometry(0.13, 0.022, 7, 18).rotateY(Math.PI / 2), 1.24, 1.03, -1.9); for (const z of [-3, -1.3, 0.4]) put(steel, cyl(0.1, 0.09).rotateX(Math.PI / 2), 1.36, 1.02, z);
  for (const [x, y, r] of [[-1.32, 2.7, 0.13], [-1.02, 2.82, 0.08], [1.25, 2.72, 0.15], [0.9, 2.84, 0.07]]) put(pipe, tube([[x, y, DOOR_Z + 0.3], [x + 0.05, y - 0.08, -2], [x - 0.03, y + 0.03, 0], [x, y - 0.05, 3.8]], r));
  put(pipe, tube([[-1.4, 0, -2.2], [-1.38, 1.2, -2.25], [-1.4, 3, -2.2]], 0.09)); put(dark, box(0.12, 0.42, 0.55), -1.48, 1.35, -0.9); // his terminal
  // Nineteen crisp packets, in neat rows
  for (let i = 0; i < 19; i++) put(foil, new T.BoxGeometry(0.13, 0.006, 0.17), 0.62 + (i % 4) * 0.17, 0.012, -2.9 + Math.floor(i / 4) * 0.22);
  // The room behind
  put(dark, new T.PlaneGeometry(9, 11, 6, 8).rotateX(-Math.PI / 2), 0, -0.005, DOOR_Z - 5.4); put(dark, new T.PlaneGeometry(9, 11).rotateX(Math.PI / 2), 0, 3.4, DOOR_Z - 5.4); put(dark, new T.PlaneGeometry(9, 3.6), 0, 1.7, DOOR_Z - 10.8);
  for (const s of [-1, 1]) { put(dark, new T.PlaneGeometry(11, 3.6).rotateY(-s * Math.PI / 2), s * 4.4, 1.7, DOOR_Z - 5.4); for (let i = 0; i < 3; i++) put(steel, cyl(0.16, 3.4, 12), s * 2.6, 1.7, DOOR_Z - 2 - i * 2.8); }
  flush(room);

  const lamp = (name, geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.name = name; m.position.set(x, y, z); room.add(m); };
  lamp('lamp_door', new T.SphereGeometry(0.1, 14, 9), red, 0, TALL + 0.38, DOOR_Z + 0.42); lamp('lamp_l', box(0.07, 0.07, 0.9), red, -1.46, 2.3, -0.6); lamp('lamp_r', box(0.07, 0.07, 0.9), red, 1.46, 2.3, -2.6); lamp('lamp_room', new T.SphereGeometry(0.09, 10, 8), bulb, 0.5, 2.7, DOOR_Z - 3.4);

  // The door, the 9, and the drum
  const door = node('door', 0, 0, DOOR_Z);
  put(steel, new T.BoxGeometry(2.06, TALL, 0.3, 6, 6, 1), 0, TALL / 2, 0); for (const y of [0.32, 1.62, 2.2]) put(dark, box(2.06, 0.09, 0.34), 0, y, 0); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) put(dark, new T.SphereGeometry(0.035, 8, 5), s * 0.92, 0.12 + i * 0.35, 0.16);
  put(dark, new T.TorusGeometry(0.3, 0.05, 8, 26), 0, 0.98, 0.17); for (const s of [-1, 1]) put(steel, box(0.09, 0.42, 0.22), s * 0.42, 0.98, 0.2); flush(door);
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#8b8a8d'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#0d0a0e'; x.font = '270px Chango, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('9', 128, 140);
  x.strokeStyle = '#8b8a8d'; for (let i = 0; i < 26; i++) { x.lineWidth = 1 + rnd(i) * 3; x.beginPath(); const u = rnd(i, 2) * 256, v = 60 + rnd(i, 3) * 190; x.moveTo(u, v); x.lineTo(u + rnd(i, 4) * 26 - 13, v + 30); x.stroke(); } // fingernails, low down
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const nine = new T.Mesh(new T.PlaneGeometry(0.62, 0.52), new T.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.3 })); nine.material.userData.shared = true; nine.position.set(0, 1.9, 0.158); door.add(nine);
  const drum = new T.Group(); drum.name = 'drum'; drum.position.set(0, 0.98, 0.1); door.add(drum);
  put(steel, new T.CylinderGeometry(0.24, 0.24, 0.7, 26, 1).rotateZ(Math.PI / 2)); put(dark, box(0.5, 0.1, 0.03), 0, 0.06, 0.235); put(dark, box(0.5, 0.1, 0.03), 0, -0.06, -0.235); flush(drum);

  const many = (name, geo, n) => { geo.userData.shared = true; const m = new T.InstancedMesh(geo, soft, n); m.name = name; m.frustumCulled = false; m.visible = false; room.add(m); return m; };
  many('crowd', person(), PEOPLE);
  const bt = many('boots', boots(), PAIRS), o = new T.Object3D();
  for (let i = 0; i < PAIRS; i++) { const col = i % 7, row = Math.floor(i / 7); o.position.set((col - 3) * 0.62 + (rnd(i) - 0.5) * 0.16, 0, DOOR_Z - 1.3 - row * 0.68 + (rnd(i, 2) - 0.5) * 0.16); o.rotation.y = (rnd(i, 3) - 0.5) * 0.5; o.scale.setScalar(0.95 + rnd(i, 4) * 0.35); o.updateMatrix(); bt.setMatrixAt(i, o.matrix); }
  node('spot_actor', 0, 0, -0.9); node('spot_cam', 0, 1.5, 2.3); node('spot_look', 0, 1.0, -4);
  return room;
}

/** The moving parts of one copy of the set. */
export function doorRig(model) {
  const get = (n) => model.getObjectByName(n), door = get('door'), drum = get('drum'), crowd = get('crowd'), boot = get('boots');
  const LONG = 10.5, o = new THREE.Object3D(), col = new THREE.Color(), damp = THREE.MathUtils.damp;
  const P = Array.from({ length: PEOPLE }, (_, i) => ({ u: -(i >> 1) * 0.56 - (i % 2) * 0.27, lane: i % 2 ? 1 : -1, on: false, s: 0.94 + rnd(i) * 0.16, w: 0.88 + rnd(i, 5) * 0.34, k: rnd(i, 6) * 6 }));
  P.forEach((p, i) => crowd.setColorAt(i, col.setHSL(0.09 + rnd(i, 7) * 0.09, 0.04 + rnd(i, 8) * 0.07, 0.72 + rnd(i, 9) * 0.28)));
  crowd.visible = false;
  let open = 0, to = 0, turn = 0, turnTo = 0, flow = 0, apart = 0;
  return {
    show(s) {
      if (s.door !== undefined) { to = s.door; if (!to) { open = 0; P.forEach((p, i) => { p.on = false; p.u = -(i >> 1) * 0.56 - (i % 2) * 0.27; }); } }
      if (s.drum) turnTo += Math.PI;
      if (s.crowd !== undefined) flow = s.crowd;
    },
    update(dt, t, actor) {
      open += Math.sign(to - open) * Math.min(Math.abs(to - open), dt * 0.32); door.position.y = open * (TALL + 0.05) + (open !== to ? Math.sin(t * 43) * 0.006 : 0);
      turn = damp(turn, turnTo, 3, dt); drum.rotation.x = turn; apart = damp(apart, actor ? 1 : 0, 1.6, dt); boot.visible = open > 0.05;
      // Keep walking until the last person has left, then stop uploading matrices.
      if (!flow && !crowd.visible) return;
      let any = false;
      P.forEach((p, i) => {
        // Nobody steps out unless the line is moving; whoever is already out keeps walking.
        if (p.on || flow > 0) p.u += dt * 0.62; if (!p.on && p.u > 0) p.on = flow > 0 && (flow >= 1 || rnd(i, 11) < flow); if (p.u > LONG) { p.on = false; p.u -= LONG; }
        const z = DOOR_Z - 3.4 + p.u, near = THREE.MathUtils.smoothstep(z, 0.2, 1.7), lane = THREE.MathUtils.lerp(0.36, 0.78, Math.max(near, apart * THREE.MathUtils.smoothstep(z, -3.4, -1.6)));
        o.position.set(p.lane * lane + Math.sin(t * 0.7 + p.k) * 0.03, Math.abs(Math.sin(t * 2.5 + p.k)) * 0.025, z); o.rotation.set(0.07, -p.lane * near * 0.3 + Math.sin(t * 0.9 + p.k) * 0.1, Math.sin(t * 2.5 + p.k) * 0.045); o.scale.set(p.s * p.w, p.s, p.s);
        if (!p.on) o.scale.setScalar(0); else any = true; o.updateMatrix(); crowd.setMatrixAt(i, o.matrix);
      });
      crowd.visible = any; crowd.instanceMatrix.needsUpdate = true;
    },
  };
}
