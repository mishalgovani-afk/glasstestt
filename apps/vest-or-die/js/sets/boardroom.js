// The penthouse boardroom, built in code. ROUGH STAND-IN: ChatGPT owns this file and replaces it (task 2).
// Must return a Group containing empties named spot_actor, spot_cam, spot_look and spot_board_1..6.
export default function build({ THREE, mats }) {
  const g = new THREE.Group();
  const M = (color, roughness = 0.5, metalness = 0) => { const m = new THREE.MeshStandardMaterial({ color, roughness, metalness }); m.userData.shared = true; return m; };
  const dark = M('#1a1020', 0.12), red = M('#8a1238', 0.7), floor = M('#3a1a4a', 0.18);
  const add = (geo, mat, x, y, z, name) => { geo.userData.shared = true; const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (name) m.name = name; g.add(m); return m; };
  const spot = (name, x, y, z) => { const o = new THREE.Object3D(); o.name = name; o.position.set(x, y, z); g.add(o); };
  add(new THREE.BoxGeometry(14, 0.1, 16), floor, 0, -0.05, -2);
  add(new THREE.BoxGeometry(1.9, 0.12, 2.6), dark, 0, 0.78, 1.55);                    // table, its head towards the actor
  add(new THREE.TorusGeometry(1, 0.03, 8, 48).scale(0.95, 1.3, 1).rotateX(Math.PI / 2), mats.gold, 0, 0.85, 1.55);
  for (const x of [-4.6, -2.3, 2.3, 4.6]) for (const z of [-3.6, 1.5]) {               // melting gold columns, open sky between
    if (z > 0 && Math.abs(x) < 3) continue;
    const p = Array.from({ length: 22 }, (_, i) => new THREE.Vector2(0.3 + 0.12 * Math.sin(i * 0.9 + x) + (i < 3 ? 0.3 - i * 0.1 : 0) + (i > 18 ? (i - 18) * 0.12 : 0), i * 0.3));
    add(new THREE.LatheGeometry(p, 24), mats.gold, x, 0, z);
  }
  add(new THREE.BoxGeometry(1.7, 2.7, 0.3), red, 0, 1.35, -0.95); add(new THREE.TorusGeometry(0.85, 0.09, 10, 32, Math.PI), mats.gold, 0, 2.6, -0.95); // throne
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = 0.9 + Math.floor(i / 2) * 0.85; add(new THREE.BoxGeometry(0.16, 1.25, 0.6), red, s * 1.75, 0.7, z); spot(`spot_board_${i + 1}`, s * 1.45, 0, z); }
  spot('spot_actor', 0, 0, -0.35); spot('spot_cam', 0, 1.55, 1.75); spot('spot_look', 0, 1.5, -0.35);
  return g;
}
