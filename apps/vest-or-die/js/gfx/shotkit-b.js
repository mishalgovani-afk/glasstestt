// Shared tricks for the advert (s03) and the factory (s04): fat labels, sticker atlases, puppet tinting, framing, an intern crowd.
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { ease } from './props.js';

export const FAT = 'Chango, "Arial Black", Impact, sans-serif', TXT = 'Gabarito, Arial, sans-serif';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = ease.seg;
/** 0 -> 1 with a springy overshoot starting at `a`, lasting about `d` seconds. */
export const pop = (t, a, d = 0.35) => Math.max(0.0001, ease.back(seg(t, a, a + d)));

/** Draw now, and once more when the web fonts have arrived. */
function whenFonts(draw) { draw(); const f = document.fonts; if (!f || (f.check(`20px Chango`) && f.check('800 20px Gabarito'))) return; Promise.all([f.load('20px Chango'), f.load('800 20px Gabarito')]).then(draw, () => {}); }
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.userData.redraw = (fn = draw) => { draw = fn; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; };
  whenFonts(() => t.userData.redraw()); return t;
}
/** Centered text squeezed to fit, optional fat outline. */
export function text(x, s, cx, cy, max, size, { fill = '#1d0b2e', line = 0, stroke = '#fff', font = FAT, weight = 900, align = 'center' } = {}) {
  x.textAlign = align; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = `${weight} ${size}px ${font}`; const k = Math.min(1, max / x.measureText(s).width); x.font = `${weight} ${size * k}px ${font}`;
  if (line) { x.lineWidth = line; x.strokeStyle = stroke; x.strokeText(s, cx, cy); } x.fillStyle = fill; x.fillText(s, cx, cy);
}
export const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
export function burst(x, cx, cy, r1, r2, n) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI, r = i % 2 ? r1 : r2; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); }

/** A flat card with a canvas on it. */
export function card(w, h, draw, { px = 320, glow = 1, blend = false, depth = true, order = 0 } = {}) {
  const t = canvasTex(Math.round(w * px), Math.round(h * px), draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: blend ? 0 : 0.02, color: new THREE.Color(glow, glow, glow), side: THREE.DoubleSide, depthTest: depth, depthWrite: false }));
  m.renderOrder = order; m.userData.redraw = t.userData.redraw; return m;
}

/** Many stickers, one draw call: every instance picks a cell from a grid atlas. set(i, pos, quat, scale, cell) then commit(). */
export function stickers(cells, count, cw, ch, { cols = 4, glow = 1, w = 1, aspect = cw / ch, order = 3 } = {}) {
  const rows = Math.ceil(cells.length / cols);
  const t = canvasTex(cw * cols, ch * rows, (x) => cells.forEach((d, i) => { x.save(); x.translate((i % cols) * cw, Math.floor(i / cols) * ch); x.beginPath(); x.rect(0, 0, cw, ch); x.clip(); d(x, cw, ch); x.restore(); }));
  const g = new THREE.PlaneGeometry(w, w / aspect), cell = new THREE.InstancedBufferAttribute(new Float32Array(count), 1); g.setAttribute('aCell', cell);
  const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.03, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(glow, glow, glow) });
  mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aCell;')
    .replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv = (vec2(mod(aCell, ${cols}.), ${rows - 1}. - floor(aCell / ${cols}. + .001)) + uv) / vec2(${cols}., ${rows}.);`); };
  mat.customProgramCacheKey = () => `st${cols}_${rows}`;
  const m = new THREE.InstancedMesh(g, mat, count), o = new THREE.Object3D(); m.frustumCulled = false; m.renderOrder = order;
  m.userData.set = (i, p, q, s, c) => { o.position.copy(p); o.quaternion.copy(q); o.scale.setScalar(Math.max(s, 0.0001)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (c !== undefined && cell.array[i] !== c) { cell.array[i] = c; cell.needsUpdate = true; } };
  m.userData.commit = () => { m.instanceMatrix.needsUpdate = true; }; return m;
}

/** Bake a list of [geometry, colour, matrix?] into one vertex-coloured geometry. */
export function paint(parts) {
  const c = new THREE.Color();
  return mergeGeometries(parts.map(([g, col, m]) => {
    g = g.index ? g : mergeGeometriesIndex(g); if (m) g.applyMatrix4(m); c.set(col); const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g;
  }));
}
function mergeGeometriesIndex(g) { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]); return g; }
export const at = (x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
export const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y)), seg);
/** Rounded slab, thickness along Z. */
export function slab(w, h, d, r = 0.05, bevel = 0.02) {
  const s = new THREE.Shape(), a = w / 2 - bevel, b = h / 2 - bevel, q = Math.min(r, a, b);
  s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.absarc(a - q, -b + q, q, -Math.PI / 2, 0); s.lineTo(a, b - q); s.absarc(a - q, b - q, q, 0, Math.PI / 2); s.lineTo(-a + q, b); s.absarc(-a + q, b - q, q, Math.PI / 2, Math.PI); s.lineTo(-a, -b + q); s.absarc(-a + q, -b + q, q, Math.PI, Math.PI * 1.5);
  return new THREE.ExtrudeGeometry(s, { depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, -d / 2 + bevel);
}

/** Copy a puppet's materials so one shot can drain, or blue, just that puppet. uniforms: gray 0..1, blue 0..1, level = world height the blue has climbed to. */
export function tintPuppet(p) {
  const u = { gray: { value: 0 }, blue: { value: 0 }, level: { value: 0 } }, made = new Map();
  p.root.traverse((o) => {
    if (!o.isMesh || o.material.isShaderMaterial) return; const src = o.material;
    if (!made.has(src)) {
      const m = src.clone(); m.userData = {}; const skin = src.name === 'skin'; m.name = src.name;
      m.onBeforeCompile = (s, r) => { src.onBeforeCompile(s, r); Object.assign(s.uniforms, { uGray: u.gray, uBlue: u.blue, uLevel: u.level });
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWy;').replace('#include <project_vertex>', '#include <project_vertex>\nvWy = (modelMatrix * vec4(transformed, 1.)).y;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWy; uniform float uGray, uBlue, uLevel;')
          .replace('#include <opaque_fragment>', `{ float yy = dot(outgoingLight, vec3(.3, .59, .11)); ${skin ? 'outgoingLight = mix(outgoingLight, yy * vec3(.34, .72, 1.75), uBlue * smoothstep(uLevel + .06, uLevel - .06, vWy));' : ''}
            outgoingLight = mix(outgoingLight, vec3(yy) * .9, uGray); }\n#include <opaque_fragment>`); };
      m.customProgramCacheKey = () => `${src.customProgramCacheKey()}|tint${skin}`; made.set(src, m);
    }
    o.material = made.get(src);
  });
  return u;
}
/** Puppets are springs, not functions of time. This settles them after a jump, and sub-steps slow frames. */
export function drive(p) {
  let last = -99; return (t, before) => { const d = t - last; last = t; if (d < -0.001 || d > 0.6) { before?.(); for (let i = 0; i < 24; i++) p.update(0.05); return; } let n = Math.max(0, d); while (n > 1e-4) { const s = Math.min(n, 0.04); p.update(s); n -= s; } };
}

const _r = V(), _u = V(), _d = V(), _l = V();
/** Put the camera so a w x h subject at `aim` fits the safe part of any screen. dir = from subject to camera. side/lift nudge the framing (fractions of the frame). Returns distance. */
export function frame(cam, aim, dir, w, h, fov, { side = 0, lift = 0.07, roll = 0 } = {}) {
  if (Math.abs(cam.fov - fov) > 1e-3) { cam.fov = fov; cam.updateProjectionMatrix(); }
  const tan = Math.tan((fov * Math.PI) / 360), a = cam.aspect, d = Math.max(h / 0.8 / 2 / tan, w / 0.9 / 2 / (tan * a)), H = 2 * d * tan;
  _d.copy(dir).normalize(); _r.set(_d.z, 0, -_d.x).normalize(); _u.crossVectors(_d, _r);
  _l.copy(aim).addScaledVector(_u, -lift * H).addScaledVector(_r, -side * H * a); cam.position.copy(_l).addScaledVector(_d, d); cam.up.set(0, 1, 0); cam.lookAt(_l); if (roll) cam.rotateZ(roll); return d;
}
export function shake(cam, k, t) { if (k <= 0.001) return; cam.position.x += Math.sin(t * 71) * k; cam.position.y += Math.sin(t * 93 + 1) * k; cam.rotateZ(Math.sin(t * 57) * k * 0.4); }
/** A camera's view for direct jumps: aspect must be right before framing. */
export const syncAspect = (cam, gfx) => { const a = gfx.aspect; if (Math.abs(cam.aspect - a) > 1e-3) { cam.aspect = a; cam.updateProjectionMatrix(); } };

let dot;
export function softDot() { return dot ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(); }
/** Soft camera-facing puffs, one draw. place(i, t, out) -> scale; out is the position. */
export function puffs(count, { color = '#fff', opacity = 0.6, add = false, tex = softDot() } = {}) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }), count);
  m.frustumCulled = false; m.renderOrder = 5; const o = new THREE.Object3D(), p = V();
  m.userData.update = (cam, t, place) => { for (let i = 0; i < count; i++) { const s = place(i, t, p); o.position.copy(p); o.quaternion.copy(cam.quaternion); o.scale.setScalar(Math.max(0.0001, s)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
  return m;
}

/** An egg in a tie. One instanced draw for bodies, one for pupils. Feet at y = 0, about 1.25 m tall, faces +Z. */
export function eggCrowd(count, { env = 1 } = {}) {
  const skin = '#f0a678', S = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b), parts = [];
  const egg = lathe([[0, 0.2], [0.17, 0.215], [0.27, 0.29], [0.325, 0.42], [0.335, 0.56], [0.325, 0.68]], 36), top = lathe([[0.328, 0.67], [0.32, 0.8], [0.285, 0.96], [0.22, 1.09], [0.17, 1.145], [0.11, 1.18], [0.05, 1.195], [0, 1.2]], 36);
  parts.push([egg, '#ffffff'], [top, skin]); // white = takes the instance's shirt colour
  parts.push([new THREE.TorusGeometry(0.322, 0.03, 8, 36).rotateX(Math.PI / 2), '#fdf6ea', at(0, 0.685, 0)]);
  for (const s of [-1, 1]) {
    parts.push([S(0.105), '#ffffee', at(s * 0.105, 0.93, 0.235, 1, 1.12, 0.8)], [S(0.115, 14, 8), '#c9764f', at(s * 0.105, 0.985, 0.225, 1, 0.62, 0.8, -0.25)], [S(0.055, 10, 8), '#e8895f', at(s * 0.32, 0.86, 0, 0.6, 1.2, 1)]);
    parts.push([new THREE.CapsuleGeometry(0.05, 0.12, 4, 10), '#2b2450', at(s * 0.12, 0.13, 0)], [S(0.085, 12, 8), '#4a1c1c', at(s * 0.12, 0.045, 0.05, 1, 0.55, 1.5)]);
    parts.push([new THREE.CapsuleGeometry(0.05, 0.2, 4, 10), '#fefefe', at(s * 0.35, 0.47, 0.03, 1, 1, 1, 0, 0, s * 0.3)], [S(0.062, 10, 8), skin, at(s * 0.395, 0.31, 0.05)]);
  }
  parts.push([S(0.05, 12, 8), '#e2734c', at(0, 0.835, 0.31, 1.1, 0.9, 1)], [new THREE.TorusGeometry(0.055, 0.014, 6, 14, Math.PI), '#5a1420', at(0, 0.735, 0.318, 1, 0.8, 1, 0.1)]);
  parts.push([new THREE.ConeGeometry(0.06, 0.1, 4), '#ff2d55', at(0, 0.62, 0.335, 1, -1, 0.5, 0.05)], [new THREE.CylinderGeometry(0.04, 0.075, 0.25, 4), '#ff2d55', at(0, 0.46, 0.345, 1, 1, 0.4, 0.02)]);
  for (let i = 0; i < 3; i++) parts.push([new THREE.ConeGeometry(0.022, 0.17, 6), '#7a2f10', at((i - 1) * 0.05, 1.24, 0, 1, 1, 1, 0, 0, (1 - i) * 0.4)]);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, envMapIntensity: env });
  mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n vColor.rgb = min(color.r, min(color.g, color.b)) > .98 ? instanceColor : color.rgb;\n#endif'); };
  mat.customProgramCacheKey = () => 'eggs';
  const body = new THREE.InstancedMesh(paint(parts), mat, count), pg = mergeGeometries([-1, 1].map((s) => new THREE.SphereGeometry(0.044, 10, 8).scale(1, 1.1, 0.5).translate(s * 0.1, 0, 0)));
  const pupil = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: '#12061c', roughness: 0.05 }), count); const group = new THREE.Group(); group.add(body, pupil); body.frustumCulled = pupil.frustumCulled = false;
  const shirts = ['#ff8a1f', '#5cc8ff', '#c6ff1a', '#ff5ab0', '#ffd84a', '#9a7bff'], c = new THREE.Color(); for (let i = 0; i < count; i++) body.setColorAt(i, c.set(shirts[i % shirts.length]));
  const o = new THREE.Object3D(), e = new THREE.Object3D(); o.add(e);
  return { group, body, pupil,
    /** squash: -1 flat .. +1 stretched; gx, gy: where the eyes point (-1..1) */
    set(i, x, y, z, ry = 0, { squash = 0, gx = 0, gy = 0, rz = 0, rx = 0, scale = 1 } = {}) {
      o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(scale * (1 - squash * 0.45), scale * (1 + squash), scale * (1 - squash * 0.45)); e.position.set(gx * 0.035, 0.93 + gy * 0.035, 0.306 - Math.abs(gx) * 0.006); o.updateMatrixWorld(); body.setMatrixAt(i, o.matrixWorld); pupil.setMatrixAt(i, e.matrixWorld); return o.matrixWorld; },
    commit() { body.instanceMatrix.needsUpdate = pupil.instanceMatrix.needsUpdate = true; } };
}
export { ease, mergeGeometries };
