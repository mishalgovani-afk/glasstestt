// Her husband's winter coat. On the hook at nine o'clock, folded on the stool at one.
import * as THREE from 'three';

export function coat(folded) {
  const g = new THREE.Group(), wool = new THREE.MeshStandardMaterial({ color: '#7a776a', roughness: 0.95 }), inner = new THREE.MeshStandardMaterial({ color: '#2a2024', roughness: 0.9 }), brass = new THREE.MeshStandardMaterial({ color: '#b58a3a', roughness: 0.35, metalness: 0.9 });
  const add = (geo, mat, x, y, z, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz; g.add(m); return m; };
  if (folded) {
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24), inner, 0, 0.62, 0); for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283 + 0.5; add(new THREE.CylinderGeometry(0.018, 0.022, 0.62, 8), brass, Math.cos(a) * 0.14, 0.31, Math.sin(a) * 0.14); }
    for (let i = 0; i < 4; i++) add(new THREE.CapsuleGeometry(0.032, 0.3 - i * 0.012, 5, 12).rotateZ(Math.PI / 2).scale(1, 1, 4.2), wool, (i % 2) * 0.012, 0.675 + i * 0.052, 0);
    add(new THREE.CapsuleGeometry(0.02, 0.2, 4, 10).rotateZ(Math.PI / 2).scale(1, 1, 2), inner, 0, 0.865, 0.04); return g;
  }
  const body = new THREE.CylinderGeometry(0.12, 0.25, 0.86, 26, 10), p = body.attributes.position; // hangs in folds
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + 0.12 * Math.sin(a * 7) * (0.45 - p.getY(i)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 0.45); } body.computeVertexNormals();
  add(body, wool, 0, -0.5, 0); add(new THREE.SphereGeometry(0.17, 18, 10).scale(1.15, 0.5, 0.55), wool, 0, -0.1, 0); add(new THREE.TorusGeometry(0.075, 0.028, 8, 18).rotateX(1.2), inner, 0, -0.03, 0.02);
  for (const s of [-1, 1]) add(new THREE.CapsuleGeometry(0.058, 0.58, 5, 12), wool, s * 0.22, -0.46, 0.02, s * 0.1);
  for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.014, 8, 6), brass, 0.02, -0.25 - i * 0.15, 0.085 + i * 0.012);
  add(new THREE.TorusGeometry(0.035, 0.01, 6, 14, 4.2), brass, 0, 0.05, -0.02); return g;
}
