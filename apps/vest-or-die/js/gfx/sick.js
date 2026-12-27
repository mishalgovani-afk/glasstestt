// The bad trip. Gameplay only: filth, breathing walls, dying lamps, dust and the thing at the edge of the frame.
// Works on copies of the shared materials, so the opening film never sees any of it.
import * as THREE from 'three';

const N = 128, noise = (() => { // tiling smoke: r soft, g finer, b vertical runs
  let s = 41; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), out = new Uint8Array(N * N * 4);
  const layer = (gx, gy) => { const g = Array.from({ length: gx * gy }, rnd), f = (v) => v * v * (3 - 2 * v);
    return (x, y) => { const u = (x / N) * gx, v = (y / N) * gy, i = Math.floor(u), j = Math.floor(v), a = f(u - i), b = f(v - j), at = (p, q) => g[(q % gy) * gx + (p % gx)];
      return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }; };
  const L = [4, 8, 16, 32, 64].map((n) => layer(n, n)), R = [layer(24, 2), layer(64, 3)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, n = L.map((l) => l(x, y));
    out[i] = 255 * (n[0] * 0.45 + n[1] * 0.27 + n[2] * 0.16 + n[3] * 0.12); out[i + 1] = 255 * (n[2] * 0.4 + n[3] * 0.35 + n[4] * 0.25); out[i + 2] = 255 * (R[0](x, y) * 0.65 + R[1](x, y) * 0.35); out[i + 3] = 255; }
  return () => { const t = new THREE.DataTexture(out, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
})();
let dirtTex; const dirt = () => (dirtTex ||= noise());

const copy = (m, tag, edit) => {
  const c = m.clone(), was = m.onBeforeCompile, key = m.customProgramCacheKey(); c.name = m.name; c.userData = {};
  c.onBeforeCompile = (s, r) => { was.call(m, s, r); edit(s); }; c.customProgramCacheKey = () => `${key}|${tag}`; return c;
};

/** Rot a whole set: walls breathe away from the actor, stains run, light pools and the corners go violet. */
export function rotSet(model, center, look) {
  const c = (x) => ({ value: new THREE.Color(x) });
  const U = { gT: { value: 0 }, gBreath: { value: 0 }, gPower: { value: 1 }, gDirt: { value: look.dirt }, gPool: { value: look.pool }, gC: { value: center.clone().setY(center.y + 1.5) }, gTint: c(look.tint), gHaze: c(look.haze), gTex: { value: dirt() } };
  const done = new Map();
  model.traverse((o) => {
    if (!o.isMesh || o.name.startsWith('lamp_') || o.material.transparent || !o.material.isMaterial) return;
    if (!done.has(o.material)) done.set(o.material, copy(o.material, 'rot', (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG; uniform float gT, gBreath; uniform vec3 gC;')
        .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 lp = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
          lp = instanceMatrix * lp;
          #endif
          vec3 g = (modelMatrix * lp).xyz; vG = g; vec3 d = g - gC; float k = smoothstep(.5, 2.4, length(d));
          g += normalize(d + 1e-4) * k * gBreath * (sin(gT * .9 + g.y * 1.3 + g.x * .8) + .5 * sin(gT * .53 - g.y * 2.1 + g.z));
          g.x += k * gBreath * .8 * sin(gT * .41 + g.y * 2.4); mvPosition = viewMatrix * vec4(g, 1.); gl_Position = projectionMatrix * mvPosition; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG; uniform float gT, gPower, gDirt, gPool; uniform vec3 gC, gTint, gHaze; uniform sampler2D gTex;')
        .replace('#include <opaque_fragment>', `{ vec3 gn = normalize(cross(dFdx(vG), dFdy(vG))); float flat_ = smoothstep(.6, .8, abs(gn.y));
          vec2 wall = vec2(vG.x + vG.z * .83, vG.y), gu = mix(wall, vG.xz, flat_);
          float a = texture2D(gTex, gu * .21).r, b = texture2D(gTex, gu * .9 + a).g, run = texture2D(gTex, vec2(wall.x * .33, wall.y * .16 + gT * .0015)).b * (1. - flat_);
          float blot = smoothstep(.47, .66, a * .72 + b * .3), drip = smoothstep(.56, .74, run);
          float l = dot(outgoingLight, vec3(.3, .59, .11)); vec3 col = mix(outgoingLight, vec3(l), .38) * gTint;
          col *= mix(vec3(1.), vec3(.2, .13, .1), blot * gDirt); col *= mix(vec3(1.), vec3(.16, .08, .12), drip * gDirt * .85); col *= .72 + .5 * b;
          float d = length(vG - gC), pool = 1. / (1. + d * d * gPool); col *= pool * gPower;
          float fogn = texture2D(gTex, wall * .11 + vec2(gT * .008, -gT * .005)).r;
          col += gHaze * (smoothstep(.8, 6., d) * (.35 + fogn) + .12) * (.55 + .45 * gPower);
          outgoingLight = col; }\n#include <opaque_fragment>`);
    }));
    o.material = done.get(o.material);
  });
  return U;
}

/** Nobody here has slept or washed. Same faces, worse week. */
const worn = new Map();
export function wear(root) {
  const want = { skin: [0.6, 0.3, '#bccfa4'], cloth: [0.85, 0.42, '#b9b0a4'], hair: [0.5, 0.3, '#bdb49c'], plastic: [0.8, 0.35, '#b8b49a'] };
  root.traverse((o) => {
    const m = o.material, w = o.isMesh && want[m?.name]; if (!w) return;
    if (!worn.has(m)) {
      const c = copy(m, `worn-${m.name}`, (s) => { s.uniforms.gTex = { value: dirt() };
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D gTex;\nvarying vec3 vW;')
          .replace('#include <color_fragment>', `#include <color_fragment>
          { float a = texture2D(gTex, vec2(vW.x + vW.z * .6, vW.y) * .9).r, b = texture2D(gTex, vW.xy * 3.1 + a).g; float st = smoothstep(.44, .68, a * .65 + b * .4);
            float l = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l), ${w[1].toFixed(2)});
            diffuseColor.rgb *= mix(vec3(1.), ${m.name === 'skin' ? 'vec3(.74, .46, .44)' : 'vec3(.34, .27, .2)'}, st * ${w[0].toFixed(2)}); }`);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));'); });
      c.color.multiply(new THREE.Color(w[2]));
      if (m.name === 'skin') { c.roughness = 0.36; if (c.clearcoat) { c.clearcoat = 0.7; c.clearcoatRoughness = 0.16; } } // sweat
      if (m.name === 'hair') c.roughness = 0.28;
      worn.set(m, c);
    }
    o.material = worn.get(m);
  });
}

/** Skin flakes and ceiling, hanging in the light. One draw call. */
export function dust(center, color, n = 80) {
  const p = new Float32Array(n * 3), r = new Float32Array(n);
  for (let i = 0; i < n; i++) { p[i * 3] = center.x + (Math.random() - 0.5) * 3; p[i * 3 + 1] = center.y + Math.random() * 2.8; p[i * 3 + 2] = center.z - 1.2 + Math.random() * 2.7; r[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('r', new THREE.BufferAttribute(r, 1));
  const U = { t: { value: 0 }, h: { value: 800 }, power: { value: 1 }, col: { value: new THREE.Color(color) } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute float r; uniform float t, h; varying float a; void main(){ vec3 q = position; q.y -= .25 * sin(t * .05 + r * 30.); q.x += .16 * sin(t * (.1 + r * .1) + r * 40.); q.z += .1 * cos(t * .13 + r * 20.);
      vec4 v = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * v; float d = max(-v.z, .1); gl_PointSize = h * (.0022 + .006 * r * r) / d; a = smoothstep(.45, .9, d) * (.55 - r * .35); }`,
    fragmentShader: 'uniform vec3 col; uniform float power; varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(col * (.3 + .7 * power), a * smoothstep(.5, .12, d)); }' }));
  m.frustumCulled = false; m.renderOrder = 5; return { mesh: m, U };
}

/** Somebody who stopped working here. Too tall, head on wrong, never in the middle of the frame. */
export function stranger() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 320; const x = c.getContext('2d');
  const gl = x.createRadialGradient(64, 90, 8, 64, 110, 64); gl.addColorStop(0, 'rgba(120,112,70,.6)'); gl.addColorStop(1, 'rgba(70,40,100,0)'); x.fillStyle = gl; x.fillRect(0, 0, 128, 200); // sick light behind it, so the dark reads
  x.filter = 'blur(3px)'; x.fillStyle = x.strokeStyle = '#07020d'; x.lineCap = 'round';
  x.save(); x.translate(70, 44); x.rotate(0.42); x.beginPath(); x.ellipse(0, 0, 18, 29, 0, 0, 7); x.fill(); x.restore();
  x.lineWidth = 11; x.beginPath(); x.moveTo(64, 64); x.lineTo(62, 100); x.stroke();
  x.beginPath(); x.moveTo(30, 108); x.quadraticCurveTo(62, 84, 96, 108); x.lineTo(84, 230); x.lineTo(86, 320); x.lineTo(40, 320); x.lineTo(44, 230); x.fill();
  x.lineWidth = 10; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(63 + s * 32, 112); x.quadraticCurveTo(63 + s * 46, 190, 63 + s * 37, 268); x.stroke(); for (let i = -1; i < 2; i++) { x.lineWidth = 3; x.beginPath(); x.moveTo(63 + s * 37, 266); x.lineTo(63 + s * 37 + i * 6, 298); x.stroke(); } x.lineWidth = 10; }
  x.filter = 'blur(1px)'; x.fillStyle = '#d8d2a0'; for (const [a, b] of [[63, 40], [77, 46]]) { x.beginPath(); x.arc(a, b, 2.6, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 2.3), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.renderOrder = 2; return m;
}

/** Dying lamps. One lamp changes at a time and never more than about one change in 0.7 s, so it cannot strobe. */
export function dyingLamps(n) {
  const on = Array(n).fill(1), lv = Array(n).fill(1); let next = 1.5, gap = 0, power = 1;
  return {
    lv, get power() { return power; },
    drop() { if (gap <= 0 && next < 60) { gap = 1.7; next = Math.max(next, 2.6); } },
    update(dt, dread, still) {
      gap -= dt; next -= dt;
      if (next <= 0 && !still) {
        if (Math.random() < 0.18 + dread * 0.2) { gap = 1 + Math.random() * (1.2 + dread * 1.6); next = gap + 1 + Math.random() * 2; } // the long dark
        else { const i = Math.floor(Math.random() * n); if (n) on[i] = on[i] > 0.5 ? 0.06 + Math.random() * 0.3 : 0.75 + Math.random() * 0.25; next = 0.7 + Math.random() * (3.4 - dread * 1.6); }
      }
      let sum = 0; for (let i = 0; i < n; i++) { const to = still ? 0.8 : gap > 0 ? 0.05 : on[i]; lv[i] = THREE.MathUtils.damp(lv[i], to, still ? 1 : 9, dt); sum += lv[i]; }
      power = THREE.MathUtils.damp(power, still ? 0.85 : gap > 0 ? 0.34 : 0.62 + 0.38 * (n ? sum / n : 1), still ? 1 : 6, dt);
    },
  };
}
