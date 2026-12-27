// Shared materials. Micro-detail (pores, weave, brushed scratches) is one small tiling texture projected in object
// space, so nothing needs UVs and nothing swims when a face moves.
import * as THREE from 'three';
import { quality } from './quality.js';

const N = 256;
function heightTex(paint) {
  const h = new Float32Array(N * N); paint(h);
  const d = new Uint8Array(N * N * 4), at = (x, y) => h[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    d[i] = 128 + 127 * Math.max(-1, Math.min(1, (at(x - 1, y) - at(x + 1, y)) * 2)); // slope x, slope y, height
    d[i + 1] = 128 + 127 * Math.max(-1, Math.min(1, (at(x, y - 1) - at(x, y + 1)) * 2));
    d[i + 2] = 255 * Math.max(0, Math.min(1, at(x, y))); d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const cells = (n) => (h) => { // pores and creases: distance to scattered points
  const p = Array.from({ length: n }, () => [rnd() * N, rnd() * N, 0.6 + rnd() * 0.8]);
  const grid = 16, bs = N / grid, b = Array.from({ length: grid * grid }, () => []);
  p.forEach((q) => b[Math.floor(q[1] / bs) * grid + Math.floor(q[0] / bs)].push(q));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let a = 99, c = 99; const gx = Math.floor(x / bs), gy = Math.floor(y / bs);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const q of b[((gy + j + grid) % grid) * grid + ((gx + i + grid) % grid)]) {
      let dx = Math.abs(x - q[0]), dy = Math.abs(y - q[1]); if (dx > N / 2) dx = N - dx; if (dy > N / 2) dy = N - dy;
      const e = Math.hypot(dx, dy) * q[2]; if (e < a) { c = a; a = e; } else if (e < c) c = e;
    }
    h[y * N + x] = Math.min(1, (c - a) / 7) * 0.75 + rnd() * 0.05 - (a < 1.4 ? 0.35 : 0) + 0.25;
  }
};
const weave = (h) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const u = (x / 8) * Math.PI * 2, v = (y / 8) * Math.PI * 2, over = (Math.floor(x / 8) + Math.floor(y / 8)) % 2;
  h[y * N + x] = 0.5 + 0.4 * (over ? Math.cos(u) * 0.35 + Math.sin(v * 2) * 0.2 : Math.cos(v) * 0.35 + Math.sin(u * 2) * 0.2) + rnd() * 0.12; } };
const streaks = (h) => { const c = Array.from({ length: N }, () => rnd());
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const w = Math.round(3 * Math.sin((y / N) * Math.PI * 2)); h[y * N + x] = 0.65 * c[(x + w + N) % N] + 0.35 * c[(x * 3 + w + N) % N]; } };

/** Adds triplanar detail bump plus optional fake subsurface glow to a standard/physical material. */
function detail(mat, tex, { scale, strength, sss = 0, rough = 0 }) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.dTex = { value: tex }; s.uniforms.dScale = { value: scale }; s.uniforms.dStr = { value: strength * quality.detail };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDP; varying vec3 vDN;')
      // Quantized GLBs store squashed positions; the model scale turns them back into metres.
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDP = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vDN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDP; varying vec3 vDN; uniform sampler2D dTex; uniform float dScale, dStr; uniform mat3 normalMatrix; float dH = .5;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 dw = pow(abs(normalize(vDN)), vec3(4.)); dw /= dw.x + dw.y + dw.z; vec3 dp = vDP * dScale;
          vec3 dx = texture2D(dTex, dp.zy).rgb, dy = texture2D(dTex, dp.xz).rgb, dz = texture2D(dTex, dp.xy).rgb;
          vec3 off = vec3(0., dx.g-.5, dx.r-.5)*dw.x + vec3(dy.r-.5, 0., dy.g-.5)*dw.y + vec3(dz.r-.5, dz.g-.5, 0.)*dw.z;
          dH = dx.b*dw.x + dy.b*dw.y + dz.b*dw.z;
          normal = normalize(normal + normalMatrix * off * dStr); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + (texture2D(dTex, vDP.xy * dScale * .23).b - .5) * ${rough.toFixed(2)}, .03, 1.);`)
      .replace('#include <opaque_fragment>', `${sss ? `{ float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
          float lum = dot(outgoingLight, vec3(.3,.6,.1));
          outgoingLight += diffuseColor.rgb * vec3(1., .22, .10) * ${sss.toFixed(2)} * (pow(1. - nv, 2.) * .5 + .16) * (1. - smoothstep(.0, .9, lum));
          outgoingLight *= mix(.86, 1.05, dH); }` : ''}\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => `d${sss}_${rough}`;
  return mat;
}

export function createMats() {
  const pores = heightTex(cells(1500)), cloth = heightTex(weave), hair = heightTex(streaks);
  const P = (o) => new THREE.MeshPhysicalMaterial(o), S = (o) => new THREE.MeshStandardMaterial(o);
  const cc = quality.name !== 'low'; // clearcoat is the expensive bit; low tier fakes it with lower roughness
  const mats = {
    skin: detail(cc ? P({ vertexColors: true, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.32 }) : S({ vertexColors: true, roughness: 0.42 }), pores, { scale: 9, strength: 0.55, sss: 0.7, rough: 0.35 }),
    cloth: detail(S({ vertexColors: true, roughness: 0.82 }), cloth, { scale: 14, strength: 0.6, rough: 0.2 }),
    hair: detail(S({ vertexColors: true, roughness: 0.36, metalness: 0.1 }), hair, { scale: 6, strength: 0.9, rough: 0.3 }),
    eye: cc ? P({ vertexColors: true, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.3 }) : S({ vertexColors: true, roughness: 0.08 }),
    teeth: S({ vertexColors: true, roughness: 0.18, envMapIntensity: 1.1 }),
    gold: detail(S({ color: '#ffb52e', metalness: 1, roughness: 0.2, envMapIntensity: 1.25 }), pores, { scale: 2.5, strength: 0.05, rough: 0.22 }),
    chrome: S({ color: '#f2f0ff', metalness: 1, roughness: 0.07, envMapIntensity: 1.2 }),
    glass: S({ color: '#bfe8e0', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.22, envMapIntensity: 2.2, depthWrite: false }),
    plastic: cc ? P({ vertexColors: true, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.12 }) : S({ vertexColors: true, roughness: 0.25 }),
    rubber: S({ vertexColors: true, roughness: 0.72 }),
    lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.4, 2.4) }),
    screen: new THREE.MeshBasicMaterial({ color: '#182028' }),
    ink: new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { w: { value: 0.0045 } },
      vertexShader: `#include <common>\n#include <morphtarget_pars_vertex>\nuniform float w;
        void main(){ #include <beginnormal_vertex>\n#include <morphinstance_vertex>\n#include <begin_vertex>\n#include <morphtarget_vertex>
          vec4 mv = modelViewMatrix * vec4(transformed, 1.); vec3 n = normalize(normalMatrix * objectNormal);
          mv.xyz += n * w * clamp(-mv.z * .55, .5, 6.); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: 'void main(){ gl_FragColor = vec4(.022, .002, .045, 1.); }' }),
  };
  for (const [k, m] of Object.entries(mats)) { m.name = k; m.userData.shared = true; }
  mats.tex = { pores, cloth, hair };
  /** Unlit material for a baked set. Lifts the top end a little so lamps and hot spots reach the bloom. */
  mats.baked = (map) => {
    const m = new THREE.MeshBasicMaterial({ map });
    m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
      'float bl = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); outgoingLight *= 1.12 + 1.6 * smoothstep(.72, 1., bl);\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'baked'; m.name = 'baked'; return m;
  };
  return mats;
}
