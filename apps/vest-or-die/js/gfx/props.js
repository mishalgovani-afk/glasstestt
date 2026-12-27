// Reusable showpieces for shots and sets: coins, coin rain, a skyline of bullion, canvas labels.
import * as THREE from 'three';

let coinGeo;
/** A fat cartoon coin, 1 unit across, reeded edge, embossed snout logo on both faces. */
export function coinGeometry() {
  if (coinGeo) return coinGeo;
  const pts = [[0, 0.055], [0.33, 0.055], [0.36, 0.05], [0.385, 0.062], [0.4, 0.085], [0.45, 0.088], [0.485, 0.075], [0.5, 0.05]];
  const prof = [...pts, ...pts.slice().reverse().map(([r, y]) => [r, -y])].map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y)).reverse();
  const body = new THREE.LatheGeometry(prof, 72); const p = body.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > 0.49) { const k = Math.floor(i / prof.length) % 2 ? 0.985 : 1; p.setX(i, x * k); p.setZ(i, z * k); } }
  body.computeVertexNormals();
  const nn = body.attributes.normal, np = prof.length; // weld the lathe's seam
  for (let j = 0; j < np; j++) { const b = p.count - np + j, v3 = new THREE.Vector3(nn.getX(j) + nn.getX(b), nn.getY(j) + nn.getY(b), nn.getZ(j) + nn.getZ(b)).normalize(); nn.setXYZ(j, v3.x, v3.y, v3.z); nn.setXYZ(b, v3.x, v3.y, v3.z); }
  const parts = [body]; const add = (g, x, z, side, ry = 0, sx = 1, sz = 1) => { const c = g.clone(); c.scale(sx, 1, sz); c.rotateY(ry); c.translate(x, 0.056 * side, z); parts.push(c); };
  const dome = (r, h) => new THREE.SphereGeometry(r, 20, 10).scale(1, h / r, 1), ring = new THREE.TorusGeometry(0.2, 0.022, 8, 40).rotateX(Math.PI / 2);
  for (const s of [1, -1]) { add(ring, 0, 0, s, 0, 1.25, 0.92); add(dome(0.05, 0.03), -0.09, 0, s, 0, 0.8, 1.4); add(dome(0.05, 0.03), 0.09, 0, s, 0, 0.8, 1.4); }
  // Merge by hand (indexed) so this file has no extra dependency
  let v = 0, n = 0; for (const g of parts) { v += g.attributes.position.count; n += g.index.count; }
  const P = new Float32Array(v * 3), N = new Float32Array(v * 3), I = new Uint32Array(n); let vo = 0, io = 0;
  for (const g of parts) { P.set(g.attributes.position.array, vo * 3); N.set(g.attributes.normal.array, vo * 3); for (let i = 0; i < g.index.count; i++) I[io + i] = g.index.array[i] + vo; vo += g.attributes.position.count; io += g.index.count; }
  coinGeo = new THREE.BufferGeometry(); coinGeo.setAttribute('position', new THREE.BufferAttribute(P, 3)); coinGeo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); coinGeo.setIndex(new THREE.BufferAttribute(I, 1));
  coinGeo.userData.shared = true; return coinGeo;
}

let lowCoin;
/** Many tumbling coins in one draw call. `update(t)` is a pure function of time. */
export function coinRain(mat, { count = 160, box = [8, 10, 8], speed = 1.2, size = 0.3, up = false } = {}) {
  lowCoin ||= Object.assign(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 20), { userData: { shared: true } });
  const m = new THREE.InstancedMesh(lowCoin, mat, count); m.frustumCulled = false;
  const r = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  // Only time changes between frames. Keep the seeded values at full precision.
  const coins = Array.from({ length: count }, (_, i) => ({
    phase: r(i, 1), speedScale: 0.6 + r(i, 4) * 0.8,
    x: (r(i, 2) - 0.5) * box[0], z: (r(i, 3) - 0.5) * box[2],
    spinX: 1 + r(i, 5) * 3, spinZ: 0.5 + r(i, 6) * 2, scale: size * (0.6 + r(i, 7) * 0.8),
  }));
  const o = new THREE.Object3D();
  m.userData.update = (t) => {
    if (!m.visible) return;
    for (let i = 0; i < m.count; i++) {
      const c = coins[i], f = (c.phase + (t * speed * c.speedScale) / box[1]) % 1;
      o.position.set(c.x, ((up ? f : 1 - f) - 0.5) * box[1], c.z);
      o.rotation.set(t * c.spinX + i, i * 1.7, t * c.spinZ);
      o.scale.setScalar(c.scale); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true; };
  m.userData.update(0); return m;
}

/** A city of leaning gold bars with lit windows, one instanced draw. Fades into `fog` with distance. */
export function skyline({ count = 420, radius = 150, inner = 26, seed = 3, fog = '#ff6a2a', scale = 1, night = 0, haze = 1, maxZ = Infinity } = {}) {
  const g = new THREE.BoxGeometry(1, 1, 1, 1, 6, 1); g.translate(0, 0.5, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 - p.getY(i) * 0.24; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals();
  const mat = new THREE.ShaderMaterial({
    uniforms: { fog: { value: new THREE.Color(fog) }, time: { value: 0 }, night: { value: night }, haze: { value: haze }, sun: { value: new THREE.Vector3(0.1, 0.25, -1).normalize() }, near: { value: inner * 1.2 }, far: { value: radius * 1.15 } },
    vertexShader: `attribute vec3 aCol; attribute float aSeed; varying vec3 vC, vW, vN, vL; varying float vS, vD; uniform float time;
      void main(){ vC = aCol; vS = aSeed; vec4 w = instanceMatrix * vec4(position, 1.); float hh = length(instanceMatrix[1].xyz);
        float y = position.y; w.x += sin(aSeed * 40. + y * 2.4 + time * .25) * y * y * hh * .035; // everything leans, slowly
        vL = vec3(position.x * length(instanceMatrix[0].xyz), y * hh, position.z * length(instanceMatrix[2].xyz)); vN = normalize(mat3(instanceMatrix) * normal);
        w = modelMatrix * w; vW = w.xyz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vC, vW, vN, vL; varying float vS, vD; uniform vec3 fog, sun; uniform float time, night, near, far, haze;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW); vec3 r = reflect(-v, n);
        vec3 sky = mix(vec3(1.,.38,.1), vec3(.42,.06,.5), smoothstep(-.05,.7,r.y)); sky += vec3(1.,.8,.4) * 3. * pow(max(dot(r, sun),0.), 30.);
        vec3 c = vC * (.12 + .55 * max(dot(n, sun), 0.)) + vC * sky * .75;
        vec2 uv = abs(n.x) > abs(n.z) ? vL.zy : vL.xy; vec2 cell = floor(uv * vec2(1.1, .8)), f = fract(uv * vec2(1.1, .8));
        float win = step(.22,f.x)*step(f.x,.78)*step(.25,f.y)*step(f.y,.75) * step(abs(n.y),.6); float on = step(.52 - night * .15, h(cell + vS * 99.));
        float fl = .8 + .2 * sin(time * 3. + h(cell) * 40.); float aa = smoothstep(far * .55, near, vD);
        c = mix(c, c * .35, win * .7 * aa); c += win * on * fl * mix(vec3(1.,.75,.25), vec3(.75,1.,.3), step(.8, h(cell + 7.))) * (1.1 + night) * mix(.35, 1., aa);
        c *= .55 + .45 * smoothstep(0., 9., vL.y);
        float d = smoothstep(near, far, vD); c = mix(c, fog, d * d * .92 * haze + .5 * exp(-max(vW.y,0.) * .11) * smoothstep(near * .5, near * 2., vD) * .8 * haze);
        gl_FragColor = vec4(c, 1.); }`,
  });
  const m = new THREE.InstancedMesh(g, mat, count); const o = new THREE.Object3D(), col = new Float32Array(count * 3), sd = new Float32Array(count); m.frustumCulled = false;
  let s = seed; const r = () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); for (let i = 0; i < 9; i++) r();
  const C = ['#ffb52e', '#ffb52e', '#e8902a', '#c4502a', '#8a2a6a', '#ffd76a'].map((x) => new THREE.Color(x));
  for (let i = 0; i < count; i++) { const a = r() * 6.283, d = inner + (radius - inner) * Math.sqrt(r()); const w = (3 + r() * 5) * scale; if (Math.sin(a) * d > maxZ) { i--; continue; }
    o.position.set(Math.cos(a) * d, -1, Math.sin(a) * d); o.rotation.y = Math.floor(r() * 4) * 0.4; o.scale.set(w, (7 + 34 * Math.pow(r(), 2.4)) * scale, w * (0.7 + r() * 0.6)); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    C[Math.floor(r() * C.length)].toArray(col, i * 3); sd[i] = r(); }
  g.setAttribute('aCol', new THREE.InstancedBufferAttribute(col, 3)); g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(sd, 1));
  m.userData.update = (t) => { mat.uniforms.time.value = t; }; return m;
}

/** Canvas-drawn sign. draw(ctx2d, w, h) */
export function sign(w, h, draw, { px = 256, glow = 1, transparent = false } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const x = c.getContext('2d'); draw(x, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent, color: new THREE.Color(glow, glow, glow), side: transparent ? THREE.DoubleSide : THREE.FrontSide }));
  m.userData.redraw = (fn) => { fn(x, c.width, c.height); t.needsUpdate = true; }; return m;
}

export const ease = {
  io: (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); },
  out: (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3),
  in: (x) => Math.pow(Math.min(1, Math.max(0, x)), 3),
  /** 0..1 as t runs from a to b */
  seg: (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
  back: (x) => { x = Math.min(1, Math.max(0, x)); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
};
