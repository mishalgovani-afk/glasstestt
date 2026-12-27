// Loads and caches GLBs and textures. A missing model gives a visible stand-in, so work can go on around it.
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../../vendor/three/addons/libs/meshopt_decoder.module.js';
import { paintSlot } from '../gfx/painters.js';
import boardroom from '../sets/boardroom.js';
import doornine from '../sets/doornine.js';

// Sets made in code instead of Blender: name -> build(ctx)
const CODE_SETS = { 'set-boardroom': boardroom, 'set-door': doornine };

const at = (p) => new URL(`../../${p}`, import.meta.url).href;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const texLoader = new THREE.TextureLoader();

export function createAssets(mats) {
  const glbs = new Map(), done = new Map(), texs = new Map(), arts = new Map();
  let manifest = {}, cloneSkinned;
  const manifestReady = fetch(at('art/manifest.json')).then((r) => r.json()).then((m) => { manifest = m; }).catch(() => {});

  const texture = (file, { flipY = false } = {}) => {
    if (!texs.has(file)) texs.set(file, texLoader.loadAsync(at(file)).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.flipY = flipY; t.anisotropy = 4; t.needsUpdate = true; return t;
    }));
    return texs.get(file);
  };

  const art = (slot) => {
    if (!arts.has(slot)) {
      const e = manifest[slot] || {}; const t = new THREE.CanvasTexture(paintSlot(slot, e));
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; arts.set(slot, t);
      if (e.file) new THREE.ImageLoader().loadAsync(at(`art/${e.file}`)).then((img) => { t.dispose(); t.image = img; t.needsUpdate = true; }).catch((err) => console.warn('art', slot, err));
    }
    return arts.get(slot);
  };

  async function prepare(name) {
    if (CODE_SETS[name]) { await manifestReady; return CODE_SETS[name]({ THREE, mats, art }); }
    const baked = name.startsWith('set-') || name === 'tower';
    const [gltf, bakedMap] = await Promise.all([
      loader.loadAsync(at(`assets/${name}.glb`)),
      baked ? texture(`assets/${name}.webp`).catch(() => null) : null,
    ]);
    // Rigid models need only Object3D.clone. Load bone remapping before
    // exposing any skinned model so glb() stays synchronous.
    if (gltf.parser.json.skins?.length) cloneSkinned ??= (await import('../../vendor/three/addons/utils/SkeletonUtils.js')).clone;
    await manifestReady;
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.userData.shared = true;
      const key = (o.material.name || '').split('.')[0].toLowerCase();
      if (o.name.startsWith('art_')) {
        const map = art(o.name.slice(4).split('.')[0]).clone(); map.flipY = false; map.needsUpdate = true;
        o.material = new THREE.MeshBasicMaterial({ map, color: 0xd8d8d8 }); o.material.userData.shared = true; return;
      }
      if (key === 'baked' || o.name === 'baked') {
        o.material = bakedMap ? mats.baked(bakedMap) : new THREE.MeshStandardMaterial({ vertexColors: !!o.geometry.attributes.color, roughness: 0.8 });
        o.material.userData.shared = true; return;
      }
      let m = mats[key]?.isMaterial ? mats[key] : null;
      if (!m) { m = o.material; m.userData.shared = true; }
      // Shared materials expect vertex colours; plain-coloured meshes get their own copy with their own colour.
      if (m.vertexColors && !o.geometry.attributes.color) {
        const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey;
        c.vertexColors = false; if (o.material.color) c.color.copy(o.material.color); c.userData = { shared: true }; m = c;
      } else if (key === 'lamp' && o.material.emissive && o.material.emissive.getHex()) {
        const c = m.clone(); c.color.copy(o.material.emissive).multiplyScalar(3.2); c.userData = { shared: true }; m = c;
      }
      o.material = m;
    });
    return gltf.scene;
  }

  const load = (name) => {
    if (!glbs.has(name)) glbs.set(name, prepare(name).catch((e) => { console.warn(`model ${name} missing`, e.message || e); return standIn(name); })
      .then((s) => { done.set(name, s); return s; }));
    return glbs.get(name);
  };

  return {
    manifestReady, texture, art, load,
    artInfo: (slot) => manifest[slot] || {},
    preload: async (names, onProgress) => {
      let n = 0;
      const pending = names.map((x) => load(x).then(() => onProgress?.(++n / names.length)));
      await Promise.all([manifestReady, ...pending]);
    },
    /** A fresh copy (shared geometry and materials) of a model that was preloaded. */
    glb(name) { const s = done.get(name); if (!s) throw new Error(`${name} was not preloaded`); return cloneSkinned ? cloneSkinned(s) : s.clone(); },
    has: (name) => done.has(name),
  };
}

function standIn(name) {
  const g = new THREE.Group(); g.userData.standIn = true;
  const m = (o, n, x, y, z, p = g) => { o.name = n; o.position.set(x, y, z); p.add(o); return o; };
  const mat = new THREE.MeshStandardMaterial({ color: '#c78a6a', roughness: 0.6 });
  if (name.startsWith('char-')) {
    m(new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.8, 6, 16), mat), 'body', 0, 0.75, 0);
    const h = m(new THREE.Object3D(), 'head', 0, 1.4, 0); m(new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 16), mat), 'face', 0, 0.2, 0, h);
    for (const s of [-1, 1]) m(new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.1 })), s < 0 ? 'eyeR' : 'eyeL', s * 0.1, 0.25, 0.2, h);
  }
  return g;
}
