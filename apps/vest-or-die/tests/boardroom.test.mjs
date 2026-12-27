import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import * as THREE from '../vendor/three/three.module.js';

// Mirror the browser import map used by Three's geometry utilities.
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name === 'three' ? new URL('../vendor/three/three.module.js', import.meta.url).href : name, context);
  },
});
const { default: build } = await import('../js/sets/boardroom.js');
hooks.deregister();

test('boardroom fits its triangle budget and supplies usable shared meshes and stage marks', () => {
  const room = build({ THREE, mats: { gold: new THREE.MeshStandardMaterial() } });
  for (const mark of ['actor', 'cam', 'look', ...Array.from({ length: 6 }, (_, i) => 'board_' + (i+1))]) {
    assert.ok(room.getObjectByName('spot_' + mark), mark);
  }
  let triangles = 0;
  room.traverse(o => {
    if (!o.isMesh) return;
    assert.ok(o.geometry.userData.shared && o.material.userData.shared);
    for (const a of Object.values(o.geometry.attributes)) assert.ok(a.array.every(Number.isFinite));
    triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
  });
  assert.ok(triangles > 0 && triangles < 45000);
});
