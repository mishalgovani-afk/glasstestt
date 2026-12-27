// Light and sky. The acid studio gives metals and skin something worth reflecting.
import * as THREE from 'three';

const NOISE = `
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p, float wx){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  vec2 a=vec2(mod(i.x,wx),i.y), b=vec2(mod(i.x+1.,wx),i.y);
  return mix(mix(h21(a),h21(b),f.x),mix(h21(a+vec2(0,1)),h21(b+vec2(0,1)),f.x),f.y); }
float fbm(vec2 p, float wx){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p,wx); p=p*2.+vec2(0.,17.3); wx*=2.; a*=.5; } return s; }`;

const PALETTES = {
  sunset: { top: '#1b0638', mid: '#c4187c', low: '#ff7a18', sun: '#fff06a', cloud: '#5cff9d', sunAt: [0.5, 0.075] },
  toxic: { top: '#08102a', mid: '#4a1b8f', low: '#a8ff2a', sun: '#ffffff', cloud: '#ff3fa4', sunAt: [0.5, 0.1] },
  gold: { top: '#3b0a4a', mid: '#ff5a2a', low: '#ffd34a', sun: '#ffffff', cloud: '#ff9ad5', sunAt: [0.5, 0.12] },
  storm: { top: '#05030d', mid: '#3a0a3a', low: '#d11a2a', sun: '#ff6a3a', cloud: '#20102e', sunAt: [0.5, 0.03] },
  bile: { top: '#040208', mid: '#1c0830', low: '#4a4a08', sun: '#6a5a18', cloud: '#5a7a10', sunAt: [0.5, 0.03] }, // gameplay only
};

/** A sky dome. The swirl is painted into a small texture now and then, so it costs almost nothing per frame. */
export function createSky(gfx, name = 'sunset', { every = 3, art = null } = {}) {
  const geo = new THREE.SphereGeometry(300, 40, 24);
  const mat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false });
  const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = -10; mesh.frustumCulled = false;
  if (art) { mat.map = art; mat.color.setScalar(1.25); return { mesh, update() {}, dispose() {} }; }
  // The swirl texture covers a third of the way round and repeats, so it stays sharp; the dome shader adds the sun.
  const p = PALETTES[name] || PALETTES.sunset, size = gfx.quality.sky;
  const rt = new THREE.WebGLRenderTarget(size * 2, size, { type: THREE.HalfFloatType, depthBuffer: false });
  rt.texture.wrapS = THREE.RepeatWrapping;
  const c = (x) => ({ value: new THREE.Color(x) });
  const pass = gfx.makePass(`varying vec2 vUv; uniform vec3 top, mid, low, cloud; uniform float time, px;
    ${NOISE}
    void main(){
      float y = vUv.y * 1.1 - .1; vec2 q = vec2(vUv.x * 5., y * 5.);
      float a = fbm(q + vec2(0., time*.03), 5.); float b = fbm(q + vec2(a*2.2, a*1.6 - time*.04), 5.);
      float f = clamp(y + (b - .5) * .26, -1., 1.);
      vec3 c = mix(low, mid, smoothstep(-.02, .2, f)); c = mix(c, top, smoothstep(.13, .52, f));
      float k = fract(b * 5.5), ln = smoothstep(.44, .52, k) * smoothstep(.64, .54, k); // liquid-light contour lines
      float puff = smoothstep(.42, .72, b), lit = smoothstep(.35, .75, fbm(q + vec2(a*2.2 + .12, a*1.6 - time*.04 + .16), 5.));
      c = mix(c, c * .62 + top * .2, puff * (1. - lit) * .7); c += (low * .3 + mid * .45) * puff * lit * .6;
      c += cloud * ln * .3 * smoothstep(.0, .16, y) * smoothstep(1., .35, y);
      gl_FragColor = vec4(c, 1.);
    }`, { top: c(p.top), mid: c(p.mid), low: c(p.low), cloud: c(p.cloud), time: { value: 0 }, px: { value: 0 } });
  const dome = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { map: { value: rt.texture }, low: c(p.low), top: c(p.top), sun: c(p.sun), sunY: { value: p.sunAt[1] } },
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 v = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = v.xyww; }',
    fragmentShader: `varying vec3 d; uniform sampler2D map; uniform vec3 low, top, sun; uniform float sunY;
      void main(){ vec3 n = normalize(d); float y = asin(n.y) / 1.5708, x = atan(n.x, -n.z) / 6.28318; // sun sits towards -Z
        vec2 uv = vec2(x * 3. + .5, clamp((y + .1) / 1.1, .002, .998));
        vec3 c = textureGrad(map, uv, dFdx(vec2(abs(x) * 3., uv.y)), dFdy(vec2(abs(x) * 3., uv.y))).rgb;
        float r = length(vec2(x * 6.283, (y - sunY) * 1.571));
        c += sun * (smoothstep(.084, .079, r) * 4. + .4 * exp(-r * 7.) + .1 * exp(-r * 2.2));
        c = mix(c, mix(low * .4, top * .55, smoothstep(0., -.16, y)), smoothstep(.004, -.03, y)); gl_FragColor = vec4(c, 1.); }` });
  mat.dispose(); mesh.material = dome;
  let n = 0;
  const paint = (t) => { pass.uniforms.time.value = t; gfx.blitTo(pass, rt); gfx.renderer.setRenderTarget(null); };
  paint(0);
  return {
    mesh, texture: rt.texture,
    update(t) { if (n++ % every === 0) paint(t); },
    dispose() { rt.dispose(); pass.dispose(); geo.dispose(); dome.dispose(); },
  };
}

const RIGS = {
  // [colour, intensity, x, y, z] : key, rim, rim, then hemisphere sky/ground/intensity
  studio: { d: [['#fff1dc', 2.6, 1.6, 2.6, 3], ['#b6ff2e', 3.4, -3.2, 1.6, -2.2], ['#ff2f9e', 3.8, 3.2, 1.2, -2.4]], h: ['#8a7bff', '#ff7a3a', 0.55] },
  basement: { d: [['#eaffd0', 2.5, -0.8, 3, 2.2], ['#a8ff3a', 3.2, 3, 1.8, -2], ['#ff2f9e', 3.4, -3, 1, -1.8]], h: ['#b8c7ff', '#5a2a6a', 0.6] },
  elevator: { d: [['#ffe2b0', 2.1, 0.6, 3, 2.4], ['#ff3a5a', 3, -3, 1, -1.6], ['#ffb03a', 3.2, 3, 1.6, -1.8]], h: ['#ffd9a0', '#7a1030', 0.6] },
  sunset: { d: [['#ffc27a', 2.3, 2.4, 1.4, 2.6], ['#ff2f9e', 3.8, -3, 1.4, -2], ['#8dff4a', 2.4, 3, 0.6, -2.6]], h: ['#b06bff', '#ff6a2a', 0.7] },
  ad: { d: [['#ffffff', 3, 1.5, 3, 3], ['#8fe8ff', 2.4, -3, 1.5, -1], ['#ff9ad8', 2.4, 3, 1.5, -1]], h: ['#ffffff', '#ffd0f0', 1.1] },
  alarm: { d: [['#ffd0c0', 2.2, 1, 2.6, 2.8], ['#ff1a2a', 5, -3, 1.4, -1.6], ['#ff5a1a', 4, 3, 1, -2]], h: ['#ff5a7a', '#30051a', 0.55] },
  // Gameplay only. Keys drop lower as the chapter sours, until the boardroom is lit from under the chin.
  'sick-lift': { d: [['#e6dc9a', 1.7, 0.9, 2.6, 2.2], ['#7a1fae', 3, -3, 1, -1.6], ['#a8861c', 2, 3, 1.6, -1.8]], h: ['#8a8250', '#30104a', 0.45] },
  'sick-basement': { d: [['#d3e6a0', 1.7, -1.3, 2.6, 2], ['#7d9a20', 2.2, 3, 1.8, -2], ['#6a22b8', 3.4, -3, 1, -1.8]], h: ['#76805c', '#33124e', 0.42] },
  'sick-hr': { d: [['#a9e6b8', 1.6, 1.6, 1.2, 2.2], ['#3f9a58', 2.4, 3, 1.4, -2], ['#8a1fc0', 4, -3, 1, -1.8]], h: ['#5a7a70', '#3a0e5a', 0.4] },
  'sick-gorge': { d: [['#dcc27c', 1.7, -1.4, 0.5, 2.3], ['#a01226', 3.4, 3, 1, -1.6], ['#5a16a0', 3.4, -3, 1.6, -1.8]], h: ['#806040', '#3a0826', 0.4] },
  'sick-alarm': { d: [['#d8cf90', 1.6, 1.2, 0.7, 2.4], ['#b80f1e', 3.8, -3, 1.4, -1.6], ['#5c18a8', 3.6, 3, 1, -2]], h: ['#7a4a48', '#2a0838', 0.4] },
  'sick-door': { d: [['#ffb48a', 1.9, -1.1, 1.4, 2.4], ['#ff2412', 4.4, 2.4, 1.6, -2.4], ['#8a16a0', 2.6, -3, 1, -1.4]], h: ['#b04a34', '#3a0a26', 0.6] },
  'sick-board': { d: [['#b4d46a', 2, 0.9, -1.1, 2.1], ['#7a14b4', 4.4, -3, 1.6, -2], ['#7f9414', 2.8, 3, 0.8, -2.4]], h: ['#4c4060', '#3c4210', 0.45] },
};
/** Three directional lights and a hemisphere: enough for faces, cheap on phones. */
export function lightRig(gfx, scene, name = 'studio', focus = [0, 1.4, 0]) {
  const r = RIGS[name] || RIGS.studio; const group = new THREE.Group();
  r.d.forEach(([col, i, x, y, z], k) => {
    const l = new THREE.DirectionalLight(col, i); l.position.set(focus[0] + x, focus[1] + y, focus[2] + z); l.target.position.fromArray(focus);
    if (k === 0 && gfx.quality.shadows) {
      l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; l.shadow.radius = 4;
      Object.assign(l.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.2, far: 9 });
    }
    group.add(l, l.target);
  });
  group.add(new THREE.HemisphereLight(...r.h)); scene.add(group);
  return group;
}

/** A dark room of coloured softboxes, rendered once into a reflection map. */
export function studioEnv(gfx, kind = 'studio') {
  const s = new THREE.Scene(); s.background = new THREE.Color({ ad: '#c8d8ee', gold: '#7a5a48' }[kind] || '#3a2850');
  const box = (col, k, x, y, z, w, h) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  const sets = {
    studio: [['#fff3dd', 9, 2, 5, 5, 4, 3], ['#ffffff', 4, -5, 3, 4, 1.2, 5], ['#b6ff2e', 6, -6, 0, -3, 2, 6], ['#ff2f9e', 7, 6, 0, -3, 2, 6], ['#ff7a18', 3, 0, -5, 2, 7, 3], ['#6a3bff', 3, 0, 2, -7, 8, 3]],
    ad: [['#ffffff', 8, 2, 6, 4, 6, 4], ['#ffffff', 5, -6, 2, 3, 2, 7], ['#8fe8ff', 4, -5, 0, -4, 3, 6], ['#ff9ad8', 4, 6, 0, -3, 3, 6]],
    gold: [['#fff0d0', 6, 3, 4, 5, 7, 5], ['#ffffff', 5, -5, 2, 4, 1.6, 8], ['#ffe0b8', 1.5, -6, 0, -1, 7, 7], ['#ff5aa8', 2.2, 6, 0, -4, 3, 8], ['#8a5bff', 1.6, -2, 3, -7, 9, 4], ['#ffffff', 6, 0, 7, 0, 5, 2], ['#c8ff6a', 1.6, 4, -5, 3, 4, 2]],
  };
  (sets[kind] || sets.studio).forEach((a) => box(...a));
  const tex = gfx.envFrom(s, 0.03); disposeAll(s); return tex;
}
function disposeAll(s) { s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }

/** Soft dark patch under things that should touch the floor. */
let blobTex;
export function contactShadow(r = 0.7, opacity = 0.6) {
  if (!blobTex) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(12,2,24,1)'); g.addColorStop(0.5, 'rgba(12,2,24,.55)'); g.addColorStop(1, 'rgba(12,2,24,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); blobTex = new THREE.CanvasTexture(c); blobTex.colorSpace = THREE.SRGBColorSpace;
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.renderOrder = 1; return m;
}
