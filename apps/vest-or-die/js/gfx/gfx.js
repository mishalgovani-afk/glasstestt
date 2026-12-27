// Renderer and post: HDR scene -> bloom chain -> one composite pass (melt warp, chromatic split, grade, grain).
import * as THREE from 'three';
import { quality, measure } from './quality.js';
import { GRADES } from './grades.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (fragmentShader, uniforms) => new THREE.ShaderMaterial({
  vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false,
});

const DOWN = `varying vec2 vUv; uniform sampler2D tex; uniform vec2 px; uniform float knee;
vec3 s(vec2 o){ return min(texture2D(tex, vUv + o * px).rgb, vec3(24.)); }
void main(){
  vec3 c = s(vec2(0.)) * .25 + (s(vec2(-1.,-1.)) + s(vec2(1.,-1.)) + s(vec2(-1.,1.)) + s(vec2(1.,1.))) * .125
         + (s(vec2(-2.,0.)) + s(vec2(2.,0.)) + s(vec2(0.,-2.)) + s(vec2(0.,2.))) * .0625;
  if (knee > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(knee, knee + 1., l); }
  gl_FragColor = vec4(c, 1.);
}`;
const UP = `varying vec2 vUv; uniform sampler2D tex; uniform sampler2D add; uniform vec2 px;
void main(){
  vec3 c = texture2D(tex, vUv).rgb * .25;
  c += (texture2D(tex, vUv + vec2(px.x,0.)).rgb + texture2D(tex, vUv - vec2(px.x,0.)).rgb
      + texture2D(tex, vUv + vec2(0.,px.y)).rgb + texture2D(tex, vUv - vec2(0.,px.y)).rgb) * .125;
  c += (texture2D(tex, vUv + px).rgb + texture2D(tex, vUv - px).rgb
      + texture2D(tex, vUv + vec2(px.x,-px.y)).rgb + texture2D(tex, vUv + vec2(-px.x,px.y)).rgb) * .0625;
  gl_FragColor = vec4(c * .85 + texture2D(add, vUv).rgb, 1.);
}`;
const FINAL = `varying vec2 vUv;
uniform sampler2D tex, glow; uniform vec2 res;
uniform float time, exposure, sat, contrast, bloom, ca, grain, vignette, hue, warp, flash, fade, invert, sick;
uniform vec3 shadow, high, flashColor;
float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
vec3 aces(vec3 x){ // gentle shoulder that keeps acid colours acid
  vec3 a = clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.);
  float l = max(x.r, max(x.g, x.b)); vec3 n = x / max(l, 1e-4); float t = (l*(2.51*l+.03))/(l*(2.43*l+.59)+.14);
  vec3 keep = mix(n, vec3(1.), smoothstep(.75, 1., t) * .55) * min(t, 1.);
  return mix(a, keep, .38);
}
vec3 hueRot(vec3 c, float a){ const vec3 k = vec3(.57735); float s = sin(a), o = cos(a); return c*o + cross(k,c)*s + k*dot(k,c)*(1.-o); }
void main(){
  vec2 uv = vUv, c = uv - .5; float asp = res.x / res.y;
  if (warp > .001) { // the melt: slow syrupy sines, stronger lower down so the picture drips
    float w = warp * .045; vec2 q = vec2(uv.x * asp, uv.y);
    uv.x += w * sin(q.y * 9. + time * 1.7 + sin(q.x * 5. + time) * 1.4);
    uv.y += w * (sin(q.x * 11. + sin(q.y * 4. - time * .8) * 1.8) * .8 + .5) * (1.2 - uv.y);
    uv = clamp(uv, .001, .999);
  }
  float r2 = dot(c, c); vec2 d = c * (ca + warp * .006) * (1. + r2 * 6.);
  vec3 col = vec3(texture2D(tex, uv + d).r, texture2D(tex, uv).g, texture2D(tex, uv - d).b);
  col += texture2D(glow, uv).rgb * bloom * .22;
  col *= exposure * (1. - vignette * smoothstep(.1, .75, r2 * 1.6));
  if (sick > .001) { // gameplay's bad trip: the edges see double, sweat violet and grow veins; the middle stays readable
    float e = smoothstep(.06, .3, r2) * sick; vec2 s = .02 * e * vec2(sin(time * .37 + uv.y * 3.), cos(time * .29));
    vec3 g = texture2D(tex, clamp(.5 + (uv - .5) * (1. - .09 * e) + s, .001, .999)).rgb; col = mix(col, max(col * .55, g), e * .6);
    vec2 q = vec2(c.x * asp, c.y) * 7.; q += vec2(sin(q.y * 1.7 + time * .21), sin(q.x * 2.1 - time * .17)) * .9; q += .45 * vec2(sin(q.y * 3.9 - time * .13), sin(q.x * 4.3));
    float v = smoothstep(.16, .0, abs(sin(q.x + sin(q.y)) * cos(q.y * .7))); float beat = .7 + .3 * sin(time * 1.9);
    col *= 1. - e * (.3 + .55 * v * beat); col += vec3(.014, .0, .024) * e * beat;
  }
  if (hue != 0.) col = max(hueRot(col, hue), 0.);
  col = pow(max(aces(col), 0.), vec3(1. / 2.2)); // grade in display space, or contrast crushes the darks
  float l = dot(col, vec3(.2126,.7152,.0722));
  col += shadow * (1. - l) * (1. - l) * .8 + high * l * l;
  col = mix(vec3(l), col, sat);
  col = (col - .5) * contrast + .5;
  col = mix(col, 1. - col.brg, invert);
  col = mix(col, flashColor, flash) * (1. - fade);
  col += (hash(gl_FragCoord.xy * .37 + fract(time) * 61.) - .5) * grain * (1.1 - l);
  gl_FragColor = vec4(col, 1.);
}`;

export function createGfx(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
  renderer.setPixelRatio(1);
  renderer.info.autoReset = false;
  renderer.shadowMap.enabled = quality.shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const HF = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: false };
  const main = new THREE.WebGLRenderTarget(4, 4, { ...HF, depthBuffer: true, samples: quality.msaa });
  const LV = 5;
  const down = [], up = [];
  for (let i = 0; i < LV; i++) { down.push(new THREE.WebGLRenderTarget(4, 4, HF)); up.push(new THREE.WebGLRenderTarget(4, 4, HF)); }

  const mDown = pass(DOWN, { tex: { value: null }, px: { value: new THREE.Vector2() }, knee: { value: 0 } });
  const mUp = pass(UP, { tex: { value: null }, add: { value: null }, px: { value: new THREE.Vector2() } });
  const U = {}; for (const k of ['time', 'exposure', 'sat', 'contrast', 'bloom', 'ca', 'grain', 'vignette', 'hue', 'warp', 'flash', 'fade', 'invert', 'sick']) U[k] = { value: 0 };
  Object.assign(U, { tex: { value: main.texture }, glow: { value: up[0].texture }, res: { value: new THREE.Vector2(1, 1) },
    shadow: { value: new THREE.Vector3() }, high: { value: new THREE.Vector3() }, flashColor: { value: new THREE.Color(1, 1, 1) } });
  const mFinal = pass(FINAL, U);

  const quad = new THREE.Mesh(new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
    .setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)));
  quad.frustumCulled = false;
  const qScene = new THREE.Scene(); qScene.add(quad);
  const qCam = new THREE.OrthographicCamera();
  const blit = (mat, target) => { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qScene, qCam); };

  let grade = GRADES.title, w = 0, h = 0;
  const FX0 = { warp: 0, bloom: 1, ca: 0, hue: 0, flash: 0, fade: 0, invert: 0, sick: 0, exposure: 1 };
  const fx = { ...FX0 };

  function resize(force) {
    const cw = canvas.clientWidth || innerWidth, ch = canvas.clientHeight || innerHeight;
    const nw = Math.max(2, Math.round(cw * quality.scale)), nh = Math.max(2, Math.round(ch * quality.scale));
    if (!force && nw === w && nh === h) return;
    w = nw; h = nh;
    renderer.setSize(w, h, false); main.setSize(w, h); U.res.value.set(w, h);
    let a = w, b = h;
    for (let i = 0; i < LV; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); down[i].setSize(a, b); up[i].setSize(a, b); }
  }
  resize(true);

  const stats = { calls: 0, tris: 0 };
  const gfx = {
    THREE, renderer, quality, fx, stats, main,
    get aspect() { return (canvas.clientWidth || innerWidth) / (canvas.clientHeight || innerHeight); },
    portrait: () => gfx.aspect < 0.9,
    grade(name) { grade = GRADES[name] || GRADES.title; },
    resetFx() { Object.assign(fx, FX0); U.flashColor.value.set(1, 1, 1); },
    flashColor: U.flashColor.value,
    /** Render one frame of a scene through the whole chain. */
    render(scene, camera, time, rawDt = 0) {
      if (measure(rawDt)) resize();
      resize();
      const asp = w / h;
      if (camera.isPerspectiveCamera && Math.abs(camera.aspect - asp) > 1e-3) { camera.aspect = asp; camera.updateProjectionMatrix(); }
      renderer.info.reset();
      renderer.setRenderTarget(main); renderer.render(scene, camera);
      stats.calls = renderer.info.render.calls; stats.tris = renderer.info.render.triangles;

      let src = main;
      for (let i = 0; i < LV; i++) {
        mDown.uniforms.tex.value = src.texture; mDown.uniforms.px.value.set(1 / src.width, 1 / src.height);
        mDown.uniforms.knee.value = i ? 0 : 0.85; blit(mDown, down[i]); src = down[i];
      }
      for (let i = LV - 2; i >= 0; i--) {
        const s = i === LV - 2 ? down[LV - 1] : up[i + 1];
        mUp.uniforms.tex.value = s.texture; mUp.uniforms.add.value = down[i].texture;
        mUp.uniforms.px.value.set(1 / s.width, 1 / s.height); blit(mUp, up[i]);
      }
      U.time.value = time % 1000;
      U.exposure.value = grade.exposure * fx.exposure; U.sat.value = grade.sat; U.contrast.value = grade.contrast;
      U.bloom.value = grade.bloom * fx.bloom; U.ca.value = grade.ca + fx.ca; U.grain.value = grade.grain; U.vignette.value = grade.vignette;
      U.hue.value = fx.hue + grade.hue * time; U.warp.value = fx.warp; U.flash.value = fx.flash; U.fade.value = fx.fade; U.invert.value = fx.invert; U.sick.value = fx.sick;
      U.shadow.value.fromArray(grade.shadow); U.high.value.fromArray(grade.high);
      blit(mFinal, null);
    },
    /** Reflections from any scene (small, once). */
    envFrom(scene, blur = 0.02) {
      const g = new THREE.PMREMGenerator(renderer); const rt = g.fromScene(scene, blur, 0.05, 200); g.dispose(); return rt.texture;
    },
    async compile(scene, camera) {
      // Warm up shaders against the HDR target so the first visible frame doesn't hitch.
      const previous = renderer.getRenderTarget();
      let pending, timer;
      try {
        renderer.setRenderTarget(main);
        // Three submits synchronously. Restore before yielding to the outgoing scene.
        pending = renderer.compileAsync(scene, camera);
      } catch { return; /* fall back to first draw */ }
      finally { renderer.setRenderTarget(previous); }
      try {
        await Promise.race([pending, new Promise((resolve) => { timer = setTimeout(resolve, 4000); })]);
      } catch { /* fall back to first draw */ }
      finally { clearTimeout(timer); }
    },
    blitTo: blit, makePass: pass,
  };
  return gfx;
}

/** Free everything a finished scene owned, except shared things flagged userData.shared. */
export function disposeScene(scene) {
  scene.traverse((o) => {
    if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
    for (const m of [o.material].flat()) if (m && !m.userData.shared) m.dispose();
    if (o.isInstancedMesh) o.dispose();
    if (o.shadow?.map) o.shadow.map.dispose();
  });
}
