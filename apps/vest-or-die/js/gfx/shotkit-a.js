// Tools for the big outdoor shots: soft sculpting (signed distance -> mesh), camera tracks, LED billboards, traffic, smog.
import * as THREE from 'three';

/** Repeatable random 0..1 from two numbers. */
export const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return s - Math.floor(s); };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => a + (b - a) * k;
/** Smooth wandering value, -1..1. */
export const drift = (t, k = 0) => (Math.sin(t * 1.7 + k * 5.1) + Math.sin(t * 2.9 + k * 2.3) * 0.6 + Math.sin(t * 5.3 + k * 7.7) * 0.3) / 1.9;

// ---- Distance shapes. p = x, y, z numbers, so nothing is allocated while meshing.
export const S = {
  ball: (x, y, z, r) => Math.hypot(x, y, z) - r,
  egg: (x, y, z, a, b, c) => { const k = Math.hypot(x / a, y / b, z / c), g = Math.hypot(x / (a * a), y / (b * b), z / (c * c)); return g < 1e-6 ? -Math.min(a, b, c) : (k * (k - 1)) / g; },
  box: (x, y, z, a, b, c, r) => { const X = Math.abs(x) - a + r, Y = Math.abs(y) - b + r, Z = Math.abs(z) - c + r; return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r; },
  rod: (x, y, z, ax, ay, az, bx, by, bz, ra, rb = ra) => { const dx = bx - ax, dy = by - ay, dz = bz - az, h = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz)); return Math.hypot(x - ax - dx * h, y - ay - dy * h, z - az - dz * h) - (ra + (rb - ra) * h); },
  can: (x, y, z, r, h, e) => { const a = Math.hypot(x, z) - r + e, b = Math.abs(y) - h + e; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - e; },
  join: (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; },
  cut: (a, b, k) => -S.join(-a, b, k),
};
/** Mesh a distance function with surface nets. paint(x,y,z,color) fills vertex colours. Empty space is skipped in blocks. */
export function sculpt(fn, min, max, cell, paint) {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / cell / 4) * 4 + 1), [nx, ny, nz] = n, at = (i, j, k) => i + nx * (j + ny * k);
  const v = new Float32Array(nx * ny * nz).fill(1e3), B = 4, reach = B * cell * 0.87 * 1.7;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const d = fn(min[0] + (i + 1.5) * cell, min[1] + (j + 1.5) * cell, min[2] + (k + 1.5) * cell), far = Math.abs(d) > reach;
    for (let c = k; c < Math.min(k + B, nz); c++) for (let b = j; b < Math.min(j + B, ny); b++) for (let a = i; a < Math.min(i + B, nx); a++) v[at(a, b, c)] = far ? d : fn(min[0] + a * cell, min[1] + b * cell, min[2] + c * cell);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = at(i, j, k); let m = 0, x = 0, y = 0, z = 0, c = 0;
    for (let q = 0; q < 8; q++) if (v[o + (q & 1) + ((q >> 1) & 1) * nx + (q >> 2) * nx * ny] < 0) m |= 1 << q;
    if (m === 0 || m === 255) continue;
    for (let q = 0; q < 8; q++) for (let ax = 0; ax < 3; ax++) { const w = q | (1 << ax); if (w === q || ((m >> q) & 1) === ((m >> w) & 1)) continue;
      const f = (e) => v[o + (e & 1) + ((e >> 1) & 1) * nx + (e >> 2) * nx * ny], a = f(q), s = a / (a - f(w)); x += (q & 1) + (ax === 0 ? s : 0); y += ((q >> 1) & 1) + (ax === 1 ? s : 0); z += (q >> 2) + (ax === 2 ? s : 0); c++; }
    id[o] = P.length / 3; P.push(min[0] + (i + x / c) * cell, min[1] + (j + y / c) * cell, min[2] + (k + z / c) * cell);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  const X = 1, Y = nx, Z = nx * ny;
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = at(i, j, k), s = v[o] < 0;
    if (s !== v[o + X] < 0) quad(id[o - Y - Z], id[o - Z], id[o], id[o - Y], !s);
    if (s !== v[o + Y] < 0) quad(id[o - Z - X], id[o - X], id[o], id[o - Z], !s);
    if (s !== v[o + Z] < 0) quad(id[o - X - Y], id[o - Y], id[o], id[o - X], !s); }
  const g = new THREE.BufferGeometry(), N = new Float32Array(P.length), C = new Float32Array(P.length).fill(1), e = cell * 0.4, col = new THREE.Color();
  for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; const a = fn(x + e, y - e, z - e), b = fn(x - e, y - e, z + e), c = fn(x - e, y + e, z - e), d = fn(x + e, y + e, z + e);
    const p = a - b - c + d, q = -a - b + c + d, r = -a + b - c + d, l = Math.hypot(p, q, r) || 1; N[i] = p / l; N[i + 1] = q / l; N[i + 2] = r / l; if (paint) { paint(x, y, z, col); col.toArray(C, i); } }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(I); return g;
}

const tmpC = new THREE.Color();
/** Join geometries into one draw call, giving each a flat colour (or keeping its own when colour is null). */
export function weld(list) {
  let v = 0, n = 0; for (const [g] of list) { v += g.attributes.position.count; n += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(v * 3), N = new Float32Array(v * 3), C = new Float32Array(v * 3), I = new Uint32Array(n); let o = 0, q = 0;
  for (const [g, color] of list) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3);
    if (color != null) { tmpC.set(color); for (let i = 0; i < c; i++) tmpC.toArray(C, (o + i) * 3); } else C.set(g.attributes.color.array, o * 3);
    const m = g.index ? g.index.count : c; for (let i = 0; i < m; i++) I[q + i] = (g.index ? g.index.array[i] : i) + o; o += c; q += m; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); out.setIndex(new THREE.BufferAttribute(I, 1)); return out;
}

/**
 * Camera track. keys: [t, px,py,pz, lookx,looky,lookz, fov, roll]. Smooth through the keys; a key with 'cut' as a tenth item starts a fresh take.
 * Returns fn(t, out) filling out[0..7].
 */
export function track(keys) {
  const slope = (i, c) => { const a = keys[i - 1], b = keys[i], d = keys[i + 1]; if (!a || !d || b[9] || d[9]) return a && !b[9] ? (b[c] - a[c]) / (b[0] - a[0]) * 0.6 : d && !d[9] ? (d[c] - b[c]) / (d[0] - b[0]) * 0.6 : 0; return (d[c] - a[c]) / (d[0] - a[0]); };
  const M = keys.map((_, i) => Array.from({ length: 9 }, (__, c) => (c ? slope(i, c) : 0)));
  return (t, out) => {
    let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], h = b[0] - a[0], k = clamp((t - a[0]) / h), hold = b[9];
    for (let c = 1; c < 9; c++) { if (hold) { out[c - 1] = a[c] + M[i][c] * (t - a[0]); continue; }
      const k2 = k * k, k3 = k2 * k; out[c - 1] = (2 * k3 - 3 * k2 + 1) * a[c] + (k3 - 2 * k2 + k) * h * M[i][c] + (-2 * k3 + 3 * k2) * b[c] + (k3 - k2) * h * M[i + 1][c]; }
    return out;
  };
}
const L = new THREE.Vector3();
/** Put a camera where a track sample says, with handheld wobble. */
export function aim(cam, o, t, shake = 0) {
  cam.position.set(o[0] + drift(t, 1) * shake, o[1] + drift(t, 2) * shake, o[2] + drift(t, 3) * shake * 0.5);
  L.set(o[3] + drift(t * 1.3, 4) * shake * 0.7, o[4] + drift(t * 1.3, 5) * shake * 0.7, o[5]); cam.lookAt(L); cam.rotateZ(o[7] + drift(t, 6) * shake * 0.012);
  if (Math.abs(cam.fov - o[6]) > 1e-3) { cam.fov = o[6]; cam.updateProjectionMatrix(); }
}

/** An LED wall: a canvas of stacked frames or a long scroll, seen through big glowing dots. */
export function led(w, h, draw, { frames = 1, px = 40, dots = 5, glow = 1.5, bend = 0 } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px * frames); const x = c.getContext('2d'); for (let i = 0; i < frames; i++) { x.save(); x.translate(0, i * h * px); x.beginPath(); x.rect(0, 0, c.width, h * px); x.clip(); draw(x, c.width, h * px, i); x.restore(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapT = THREE.RepeatWrapping; map.anisotropy = 4;
  const u = { map: { value: map }, frame: { value: 0 }, n: { value: frames }, res: { value: new THREE.Vector2(w * dots, h * dots) }, glow: { value: glow }, fog: { value: new THREE.Color('#ff6a2a') }, fogD: { value: new THREE.Vector2(120, 330) } };
  const g = new THREE.PlaneGeometry(w, h, bend ? 12 : 1, 1); if (bend) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / w; p.setZ(i, -a * a * bend * 4 + bend * 0.5); } }
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv; varying float d; void main(){ vUv = uv; vec4 m = modelViewMatrix * vec4(position,1.); d = -m.z; gl_Position = projectionMatrix * m; }',
    fragmentShader: `varying vec2 vUv; varying float d; uniform sampler2D map; uniform float frame, n, glow; uniform vec2 res, fogD; uniform vec3 fog;
      void main(){ vec2 uv = vec2(vUv.x, 1. - (frame + 1. - vUv.y) / n); vec3 c = texture2D(map, uv).rgb; vec2 q = fract(vUv * res) - .5; float px = fwidth(vUv.x) * res.x;
        c *= mix(smoothstep(.52, .3, length(q)) * 1.35 + .1, 1., smoothstep(.12, .45, px)); gl_FragColor = vec4(mix(c * glow, fog, smoothstep(fogD.x, fogD.y, d) * .8), 1.); }` }));
  m.userData.u = u; return m;
}

/** Streams of tiny flying vehicles, all moved on the graphics chip. lanes: [x,y,z, dx,dy,dz, length] */
export function traffic(lanes, per = 26, size = 0.35) {
  const g = new THREE.BoxGeometry(size, size * 0.55, size * 3.2), n = lanes.length * per, A = new Float32Array(n * 4), B = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const l = lanes[i % lanes.length]; A.set([l[0], l[1] + (rnd(i, 1) - 0.5) * 1.2, l[2] + (rnd(i, 2) - 0.5) * 1.6, rnd(i, 3)], i * 4); B.set([l[3], l[4], l[5], l[6]], i * 4); }
  g.setAttribute('a', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(B, 4));
  const mat = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: `attribute vec4 a, b; uniform float t; varying vec3 c; varying float e; void main(){ float k = fract(a.w + t * (6. + fract(a.w * 7.) * 5.) / b.w); vec3 f = normalize(b.xyz), r = normalize(cross(vec3(0.,1.,0.), f)), u = cross(f, r);
      vec3 p = a.xyz + f * (k - .5) * b.w + r * position.x + u * position.y + f * position.z * (1. + fract(a.w * 13.)); e = position.z; c = mix(vec3(3.4,2.2,.8), vec3(3.2,.25,.5), step(position.z, 0.)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: 'varying vec3 c; varying float e; void main(){ gl_FragColor = vec4(c, 1.); }' });
  const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, IDENT); m.userData.update = (t) => { mat.uniforms.t.value = t; }; return m;
}
const IDENT = new THREE.Matrix4();

/** Soft lit smog puffs that always face the camera, one draw call. list: [x,y,z, size, opacity] */
export function smog(list, { top = '#ffd08a', low = '#c4187c', near = 6 } = {}) {
  const g = new THREE.PlaneGeometry(1, 1), n = list.length, A = new Float32Array(n * 4), B = new Float32Array(n * 2); list.forEach((l, i) => { A.set(l.slice(0, 4), i * 4); B.set([l[4], rnd(i, 9)], i * 2); });
  g.setAttribute('a', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(B, 2));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, top: { value: new THREE.Color(top) }, low: { value: new THREE.Color(low) }, near: { value: near } },
    vertexShader: `attribute vec4 a; attribute vec2 b; varying vec2 q; varying vec2 s; varying float d; uniform float t; void main(){ q = uv; s = b; vec4 m = modelViewMatrix * vec4(a.xyz + vec3(sin(t * .13 + b.y * 20.) * 3., 0., 0.), 1.); d = -m.z; m.xy += position.xy * a.w * vec2(1.7, .8); gl_Position = projectionMatrix * m; }`,
    fragmentShader: `varying vec2 q, s; varying float d; uniform float t, near; uniform vec3 top, low; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1))) * 45758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 c = q - .5; float r = length(c) * 2.; vec2 p = q * 4. + s.y * 30.; float w = n(p + t * .06) * .6 + n(p * 2.3 - t * .05) * .3 + n(p * 5.) * .1; float a = smoothstep(1., .1, r + (w - .5) * .9) * s.x * smoothstep(near * .3, near * 2.5, d);
        gl_FragColor = vec4(mix(low, top, smoothstep(.2, .85, q.y + (w - .5) * .7)), a); }` });
  const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; m.renderOrder = 5; for (let i = 0; i < n; i++) m.setMatrixAt(i, IDENT); m.userData.update = (t) => { mat.uniforms.t.value = t; }; return m;
}

/** Big friendly lettering helper for canvases. */
export function word(x, text, cx, cy, max, size, fill, stroke, lw = 0) {
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${size}px "Arial Black", Impact, sans-serif`; const k = Math.min(1, max / x.measureText(text).width); x.font = `900 ${size * k}px "Arial Black", Impact, sans-serif`;
  if (stroke) { x.lineJoin = 'round'; x.lineWidth = lw || size * 0.16; x.strokeStyle = stroke; x.strokeText(text, cx, cy); } x.fillStyle = fill; x.fillText(text, cx, cy);
}

/** A copy of a shared material with rows of small lit windows on its upright faces: instant building. */
export function windowed(src, { cell = [1, 1.3], lit = 0.55, col = '#ffc24a', alt = '#b8ff3a', glow = 2, from = -1e3, to = 1e3, seed = '0.', key = '' } = {}) {
  const m = src.clone(), base = src.onBeforeCompile; m.userData = {}; const c = new THREE.Color(col), a = new THREE.Color(alt), f = (n) => n.toFixed(3);
  m.onBeforeCompile = (s, r) => { base.call(src, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP, wN; varying float wS;').replace('#include <begin_vertex>', `#include <begin_vertex>\nwP = position; wN = normal; wS = ${seed};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wP, wN; varying float wS;').replace('#include <opaque_fragment>', `{ vec3 an = abs(normalize(wN)); vec2 wu = (an.x > an.z ? wP.zy : wP.xy) / vec2(${f(cell[0])}, ${f(cell[1])}); vec2 wc = floor(wu), wf = fract(wu);
      float h = fract(sin(dot(wc + wS, vec2(12.9898, 78.233))) * 43758.5), w = step(.24, wf.x) * step(wf.x, .76) * step(.2, wf.y) * step(wf.y, .72) * step(an.y, .45) * step(${f(from)}, wP.y) * step(wP.y, ${f(to)});
      float fade = 1. - smoothstep(.25, .7, fwidth(wu.y)); outgoingLight = mix(outgoingLight, h < ${f(lit)} ? mix(vec3(${c.r},${c.g},${c.b}), vec3(${a.r},${a.g},${a.b}), step(${f(lit * 0.86)}, h)) * ${f(glow)} : outgoingLight * .22, w * mix(.35, 1., fade)); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => `win${src.customProgramCacheKey?.() || src.name}${key}${cell}${lit}${col}${alt}${glow}${from}${to}${seed}`; return m;
}
