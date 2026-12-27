// BREATHE+. Canned air, the advert: black-and-white misery, a hero can, a happy customer, a bill, a very blue customer.
import { ease, V, rnd, lerp, seg, pop, text, rr, burst, card, stickers, paint, at, lathe, slab, tintPuppet, drive, frame, shake, syncAspect, puffs, canvasTex, TXT } from '../../gfx/shotkit-b.js';
import { contactShadow } from '../../gfx/env.js';

const INK = '#1d0b2e', PINK = '#ff2d87', LIME = '#c6ff1a', SKY = '#8fe0ff', CREAM = '#fff6e4';
const BARS = 5, FREEZE = 17.95;

const label = (x, w, h) => { // printed twice round the tin, so a logo always faces us
  for (let k = 0; k < 2; k++) { x.save(); x.translate((k * w) / 2, 0); x.beginPath(); x.rect(0, 0, w / 2, h); x.clip(); const W = w / 2;
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5fd4ff'); g.addColorStop(0.5, '#e9fbff'); g.addColorStop(1, '#ffb4dc'); x.fillStyle = g; x.fillRect(0, 0, W, h);
    x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 16; i++) { x.save(); x.translate(W / 2, h * 0.44); x.rotate((i / 16) * Math.PI * 2); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, -W * 0.09); x.lineTo(W, W * 0.09); x.fill(); x.restore(); }
    x.fillStyle = PINK; x.beginPath(); x.moveTo(0, h * 0.7); x.bezierCurveTo(W * 0.3, h * 0.6, W * 0.6, h * 0.84, W, h * 0.7); x.lineTo(W, h); x.lineTo(0, h); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = h * 0.022; x.beginPath(); x.moveTo(0, h * 0.7); x.bezierCurveTo(W * 0.3, h * 0.6, W * 0.6, h * 0.84, W, h * 0.7); x.stroke();
    text(x, 'BREATHE+', W / 2, h * 0.42, W * 0.72, h * 0.24, { fill: PINK, line: h * 0.05, stroke: '#fff' });
    text(x, 'REAL  AIR  FLAVOUR', W / 2, h * 0.2, W * 0.6, h * 0.07, { fill: '#0a5a96', font: TXT });
    text(x, 'CONTAINS: AIR', W / 2, h * 0.86, W * 0.6, h * 0.075, { fill: '#fff', font: TXT });
    text(x, 'may contain traces of air', W / 2, h * 0.94, W * 0.6, h * 0.045, { fill: '#ffe0f0', font: TXT }); x.restore(); }
};
const TERMS = ['Side effects of cancelling may', 'include not breathing, turning', 'a premium shade of blue, and', 'brief periods of being dead.', 'Air remains the property of', 'OmniGorge. Exhaled air is', 'also ours and must be', 'returned in original packaging.', 'Yawns bill as two breaths.', 'Sighs are a luxury item.', 'Sneezing voids the warranty.', 'Family plan covers one', 'nostril per child. Hiccups', 'round up. Do not hold your', 'breath for a refund.', 'By gasping, you agree.'];

export default {
  id: 's03-air', dur: 24, grade: 'ad', enter: 'flash', assets: ['char-kevin'],
  build(ctx) {
    const { THREE, mats, gfx } = ctx, low = gfx.quality.name === 'low';
    const scene = new THREE.Scene(); scene.environment = ctx.env('ad'); scene.environmentIntensity = 0.55;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.03, 120); scene.add(camera);
    const sun = new THREE.DirectionalLight('#fff4e2', 1.5); sun.position.set(2, 4, 5); const rimA = new THREE.DirectionalLight('#58d8ff', 1.8); rimA.position.set(-4, 2, -3); const rimB = new THREE.DirectionalLight('#ff5ab8', 2); rimB.position.set(4, 2.4, -3);
    scene.add(sun, rimA, rimB, new THREE.HemisphereLight('#dff2ff', '#ffb0d8', 0.5));

    // The seamless sweep: sky, sunburst, floor, all one cheap shader
    const U = { t: { value: 0 }, gray: { value: 0 }, dead: { value: 0 }, axis: { value: V(0, 0, -1) }, a: { value: new THREE.Color('#ff9fce') }, b: { value: new THREE.Color('#ffe2a8') }, c: { value: new THREE.Color('#5cc8f4') }, ray: { value: 1 } };
    const SWEEP = `uniform float t, gray, dead, ray; uniform vec3 axis, a, b, c;
      vec3 finish(vec3 k){ float y = dot(k, vec3(.3,.59,.11)); k = mix(k, vec3(y) * vec3(.62,.6,.56), gray); return mix(k, vec3(y) * vec3(.26,.3,.52), dead); }
      vec3 sweep(vec3 d){ vec3 k = mix(b, a, smoothstep(-.02,.28,d.y)); k = mix(k, c, smoothstep(.2,.75,d.y));
        vec3 r = normalize(cross(vec3(0.,1.,0.), axis)), u = cross(axis, r); float x = dot(d, r), y = dot(d, u), an = atan(y, x) / 6.28318, rr = length(vec2(x, y));
        float w = abs(fract(an * 18. + t * .16) - .5) * 2.; k *= 1. + ray * (smoothstep(.44,.56,w) - .45) * .34 * smoothstep(.02,.3,rr);
        k += vec3(1.,.95,.85) * .32 * exp(-rr * 5.) * ray; return k * .7; }`;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `varying vec3 d; ${SWEEP} void main(){ gl_FragColor = vec4(finish(sweep(normalize(d))), 1.); }` }));
    dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position,1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 p; ${SWEEP} void main(){ vec3 v = normalize(p - cameraPosition), m = vec3(v.x, -v.y, v.z); float r = length(p.xz), fr = pow(1. - abs(v.y), 3.);
        float ring = step(.5, fract(r * .62 - .1)); vec3 k = mix(a, mix(vec3(1.,.93,.86), a, .25), ring * exp(-r * .06)) * .56; k = mix(k, sweep(m), clamp(.18 + fr * .9, 0., 1.)); k *= .62 + .38 * smoothstep(.6, 3.4, r); k = mix(k, sweep(normalize(vec3(v.x, .0, v.z))), smoothstep(12., 34., r)); gl_FragColor = vec4(finish(k), 1.); }` })); scene.add(floor);

    // The can. One geometry set: the hero uses it once, the chorus line uses it instanced.
    const R = 0.2, labelTex = canvasTex(low ? 1024 : 1792, low ? 512 : 896, label);
    const gBody = new THREE.CylinderGeometry(R, R, 0.64, 64, 1, true).rotateY(-Math.PI / 2).translate(0, 0.42, 0);
    const gChrome = lathe([[0, 0.045], [0.15, 0.045], [0.165, 0.03], [0.185, 0.03], [0.206, 0.05], [0.21, 0.075], [0.206, 0.1], [0.198, 0.105], [0.198, 0.735], [0.206, 0.74], [0.21, 0.76], [0.204, 0.782], [0.185, 0.79], [0.16, 0.82], [0.115, 0.85], [0.105, 0.86], [0.112, 0.875], [0.112, 0.905], [0.1, 0.915], [0, 0.915]], 56);
    const gCap = lathe([[0.03, 0.915], [0.05, 0.92], [0.052, 0.965], [0.075, 0.985], [0.125, 1.02], [0.165, 1.08], [0.182, 1.15], [0.19, 1.165], [0.182, 1.172], [0.17, 1.15], [0.15, 1.085], [0.1, 1.03], [0.04, 1.0], [0, 0.998]], 48);
    const mLabel = new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.28, metalness: 0.15, clearcoat: low ? 0 : 1, clearcoatRoughness: 0.06, color: '#d8d8d8' }), mCap = new THREE.MeshPhysicalMaterial({ color: '#ff3f97', roughness: 0.16, clearcoat: low ? 0 : 1, side: THREE.DoubleSide });
    const chrome = mats.chrome.clone(); chrome.userData = {}; chrome.roughness = 0.06; chrome.envMap = ctx.env('gold'); chrome.envMapIntensity = 1.25; chrome.color.set('#ffffff');
    const makeCan = () => { const g = new THREE.Group(), cap = new THREE.Mesh(gCap, mCap); g.add(new THREE.Mesh(gBody, mLabel), new THREE.Mesh(gChrome, chrome), cap); g.userData.cap = cap; return g; };
    // Condensation: drops that act like tiny lenses
    const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n, v; void main(){ vec4 p = modelViewMatrix * instanceMatrix * vec4(position,1.); n = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * (normal / vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)))); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec3 n, v; void main(){ vec3 m = normalize(n); float e = 1. - max(dot(m, v), 0.); float up = m.y * .5 + .5; vec3 c = mix(vec3(1.,1.,1.), vec3(.16,.34,.62), smoothstep(.25,.95,up)); float s = smoothstep(.955,.985, dot(m, normalize(vec3(-.42,.55,.72)))); gl_FragColor = vec4(c * .9 + s * 3.5, clamp(.16 + e * .75 + s, 0., .95)); }' }), low ? 190 : 420);
    { const o = new THREE.Object3D(); for (let i = 0; i < drops.count; i++) { const a = rnd(i, 1) * 6.283, s = 0.0018 + 0.0095 * Math.pow(rnd(i, 3), 3); o.position.set(Math.sin(a) * R, 0.115 + rnd(i, 2) * 0.61, Math.cos(a) * R); o.rotation.y = a; o.scale.set(s, s * (1 + rnd(i, 4) * 0.7), s * 0.55); o.updateMatrix(); drops.setMatrixAt(i, o.matrix); } drops.frustumCulled = false; }

    // Stage B: the product, alone with its ego
    const B = new THREE.Group(); B.position.x = 60; scene.add(B); const hero = makeCan(); hero.add(drops); B.add(hero);
    const cake = (list) => paint(list.map(([r, y, h, c]) => [lathe([[0, y], [r - 0.02, y], [r, y + 0.02], [r, y + h - 0.03], [r - 0.03, y + h], [0, y + h]], 64), c]));
    const candy = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: low ? 0 : 0.7, clearcoatRoughness: 0.1 });
    const plinth = new THREE.Mesh(cake([[0.42, -0.12, 0.12, '#ffe9c8'], [0.62, -0.3, 0.18, '#ff7fbd'], [0.9, -0.6, 0.3, '#66d6f0']]), candy); B.add(plinth);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.011, 10, 96).rotateX(Math.PI / 2), mats.gold); const halo2 = halo.clone(); halo2.position.y = -0.12; halo2.scale.setScalar(1.43); B.add(halo, halo2);
    const orbs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshPhysicalMaterial({ roughness: 0.22, clearcoat: low ? 0 : 1 }), 14); orbs.frustumCulled = false; { const c = new THREE.Color(), P = ['#ff7fbd', '#8fe0ff', '#ffe08a', '#b8f28a', '#c9a0ff']; for (let i = 0; i < 14; i++) orbs.setColorAt(i, c.set(P[i % 5])); } B.add(orbs);
    const price = card(0.62, 0.62, (x, w) => { burst(x, w / 2, w / 2, w * 0.41, w * 0.49, 18); x.fillStyle = INK; x.fill(); burst(x, w / 2, w / 2, w * 0.38, w * 0.455, 18); x.fillStyle = LIME; x.fill();
      text(x, 'ONLY', w / 2, w * 0.27, w * 0.4, w * 0.09, { font: TXT }); text(x, '$29.99', w / 2, w * 0.46, w * 0.72, w * 0.24, { fill: PINK, line: w * 0.03 }); text(x, 'A MONTH', w / 2, w * 0.64, w * 0.5, w * 0.11); text(x, 'forever', w / 2, w * 0.755, w * 0.4, w * 0.07, { font: TXT }); }, { px: 760, order: 8 }); B.add(price);
    const nothing = card(0.62, 0.16, (x, w, h) => { rr(x, h * 0.55, h * 0.08, w - h * 0.63, h * 0.84, h * 0.42); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.moveTo(0, h * 0.62); x.lineTo(h * 0.8, h * 0.28); x.lineTo(h * 0.8, h * 0.8); x.fill(); text(x, 'actual nothing', w * 0.57, h * 0.51, w * 0.74, h * 0.5, { fill: '#0a5a96', font: TXT }); }, { px: 640, order: 8 }); B.add(nothing);
    const spritz = puffs(low ? 26 : 46, { opacity: 0.5 }); scene.add(spritz);

    // Stage A: the happiest studio on Earth, and a customer
    const A = new THREE.Group(); scene.add(A); const set = new THREE.Group(); A.add(set); const POD = 0.36;
    set.add(new THREE.Mesh(cake([[0.8, POD - 0.12, 0.12, CREAM], [1.05, 0.12, 0.13, '#ff7fbd'], [1.35, 0, 0.12, '#66d6f0']]), candy));
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.815, 0.018, 8, 90).rotateX(Math.PI / 2), mats.gold); trim.position.y = POD - 0.03; set.add(trim);
    const arches = ['#ff5fae', '#ffc86a', '#7adcf6', '#b99bff'].map((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1.75 + i * 0.52, 0.24, 14, 48, Math.PI), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: low ? 0 : 0.6 })); m.position.z = -2.1 - i * 0.55; set.add(m); return m; });
    const fluff = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshStandardMaterial({ color: '#ffd9ec', roughness: 1 }), 30); { const o = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, k = i / 30; o.position.set(s * (2.1 + rnd(i, 1) * 3.2), 0.1 + rnd(i, 2) * 0.35, -1.2 - rnd(i, 3) * 3.4); o.scale.setScalar(0.35 + rnd(i, 4) * 0.45); o.updateMatrix(); fluff.setMatrixAt(i, o.matrix); fluff.setColorAt(i, c.set(k > 0.6 ? '#bfeaff' : '#ffd3ea')); } } set.add(fluff);
    // The can-can
    const NC = 8, chorus = [[gBody, mLabel], [gChrome, chrome], [gCap, mCap]].map(([g, m]) => { const x = new THREE.InstancedMesh(g, m, NC); x.frustumCulled = false; set.add(x); return x; });
    const legs = new THREE.InstancedMesh(paint([[new THREE.CapsuleGeometry(0.028, 0.2, 4, 8), '#ff2d87', at(0, -0.12, 0)], [new THREE.SphereGeometry(0.05, 10, 8), '#fff4d8', at(0, -0.25, 0.03, 1, 0.7, 1.6)]]), candy, NC * 2); legs.frustumCulled = false; set.add(legs);
    const kev = ctx.cast.make('kevin'), tint = tintPuppet(kev), run = drive(kev), kb = kev.model.getObjectByName('body'), eyes = ['eyeL', 'eyeR'].map((n) => kev.model.getObjectByName(n)).filter(Boolean), lids = ['lidL', 'lidR'].map((n) => kev.model.getObjectByName(n)).filter(Boolean), eye0 = eyes.map((e) => e.scale.clone()), head0 = kev.head.scale.clone();
    kev.root.position.y = POD; A.add(kev.root); const sh = contactShadow(0.55, 0.5); sh.position.y = POD + 0.006; A.add(sh);
    const FACE = V(0, 1.47 + POD, 0), MOUTH = V(0, 1.335 + POD, 0.2);
    const can = makeCan(); can.scale.setScalar(0.5); A.add(can);
    // Before: life with free air
    const smog = puffs(18, { color: '#8c8a86', opacity: 0.55 }); scene.add(smog);
    const free = card(0.56, 0.3, (x, w, h) => { x.lineWidth = 10; x.strokeStyle = INK; x.fillStyle = '#d8d4c8'; rr(x, 8, 8, w - 16, h - 16, 26); x.fill(); x.stroke(); text(x, 'FREE AIR', w / 2, h * 0.42, w * 0.82, h * 0.36); text(x, 'used by strangers', w / 2, h * 0.74, w * 0.8, h * 0.17, { font: TXT }); }, { px: 600, order: 6 }); A.add(free);
    const nope = card(1, 1, (x, w) => { x.lineCap = 'round'; for (const [lw, c] of [[w * 0.19, '#fff'], [w * 0.13, '#f01838']]) { x.lineWidth = lw; x.strokeStyle = c; x.beginPath(); x.moveTo(w * 0.14, w * 0.16); x.lineTo(w * 0.86, w * 0.84); x.moveTo(w * 0.86, w * 0.14); x.lineTo(w * 0.14, w * 0.86); x.stroke(); } }, { px: 384, glow: 1.2, order: 20, depth: false }); A.add(nope);

    // Bubbles with prices in them. Everything he does costs something.
    const TAGS = [['SMILE', '$4'], ['BLINK', '$1'], ['SIGH', '$9'], ['YAWN', '$12'], ['GIGGLE', '$7'], ['HICCUP', '$3'], ['SNEEZE', '$49'], ['HOPE', '$99']], NB = low ? 16 : 24;
    const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 26, 18), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 n, v; void main(){ vec4 p = modelViewMatrix * instanceMatrix * vec4(position,1.); n = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: `varying vec3 n, v; ${SWEEP} void main(){ vec3 m = normalize(n); float e = 1. - max(dot(m, v), 0.); vec3 oil = .55 + .45 * cos(vec3(0.,2.1,4.2) + e * 7. + m.y * 2.4 + t * .7); float s = smoothstep(.96,.985, dot(m, normalize(vec3(-.5,.6,.62)))) + .5 * smoothstep(.975,.99, dot(m, normalize(vec3(.45,-.55,.7)))); gl_FragColor = vec4(finish(oil * (.5 + e * .8) + s * 2.4), clamp(.1 + pow(e, 2.2) * .85 + s, 0., 1.)); }` }), NB); bub.frustumCulled = false; bub.renderOrder = 4; A.add(bub);
    const tags = stickers([...TAGS.map(([a, b]) => (x, w, h) => { text(x, a, w / 2, h * 0.3, w * 0.8, h * 0.24, { fill: '#7a1a8a', line: h * 0.07, font: TXT }); text(x, b, w / 2, h * 0.62, w * 0.8, h * 0.42, { fill: PINK, line: h * 0.09 }); }), ...['-$4', '-$7', '-$9', '-$49'].map((s) => (x, w, h) => text(x, s, w / 2, h / 2, w * 0.9, h * 0.62, { fill: '#e8102e', line: h * 0.14 }))], NB + 4, 256, 192, { w: 1, order: 5 }); A.add(tags);
    const inhale = puffs(low ? 24 : 44, { opacity: 0.8 }); scene.add(inhale);
    const seal = card(0.4, 0.2, (x, w, h) => { x.save(); x.translate(w / 2, h / 2); rr(x, -w * 0.48, -h * 0.44, w * 0.96, h * 0.88, h * 0.1); x.fillStyle = INK; x.fill(); rr(x, -w * 0.465, -h * 0.41, w * 0.93, h * 0.82, h * 0.08); x.fillStyle = '#ffe83a'; x.fill(); x.restore();
      text(x, 'EXHALE+', w / 2, h * 0.36, w * 0.84, h * 0.36, { fill: '#e8102e' }); x.fillStyle = INK; x.fillRect(w * 0.035, h * 0.6, w * 0.93, h * 0.25); text(x, 'SOLD SEPARATELY', w / 2, h * 0.73, w * 0.86, h * 0.19, { fill: '#fff', font: TXT }); }, { px: 1000, order: 9 }); A.add(seal);

    // The meter
    const meter = new THREE.Group(); A.add(meter); const back = new THREE.Mesh(slab(0.44, 1.12, 0.12, 0.14, 0.03), new THREE.MeshPhysicalMaterial({ color: '#fff0dc', roughness: 0.25, clearcoat: low ? 0 : 1 })); meter.add(back);
    const mt = card(0.4, 0.27, () => {}, { px: 700, order: 1 }); mt.position.set(0, 0.36, 0.063); meter.add(mt);
    const slot = new THREE.Mesh(slab(0.3, 0.66, 0.04, 0.09, 0.01), new THREE.MeshStandardMaterial({ color: '#2a1540', roughness: 0.3 })); slot.position.set(0, -0.13, 0.055); meter.add(slot);
    const pills = Array.from({ length: BARS }, (_, i) => { const m = new THREE.Mesh(i ? meter.children[3].geometry : slab(0.24, 0.102, 0.05, 0.045, 0.014), new THREE.MeshStandardMaterial({ color: '#000', roughness: 0.3, emissive: '#fff' })); m.position.set(0, -0.385 + i * 0.127, 0.092); meter.add(m); return m; });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 14, 0, 6.29, 0, 1.6), new THREE.MeshStandardMaterial({ color: '#ff2038', roughness: 0.15, emissive: '#ff1030' })); lamp.position.y = 0.55; meter.add(lamp);
    let shown = -1; const showMeter = (n) => { if (n === shown) return; shown = n; mt.userData.redraw((x, w, h) => { text(x, n > 0 ? 'BREATHS LEFT' : 'OUT OF AIR', w / 2, h * 0.17, w * 0.92, h * 0.2, { font: TXT, fill: n > 1 ? INK : '#e8102e' }); text(x, String(n), w / 2, h * 0.64, w * 0.9, h * 0.68, { fill: n > 2 ? '#0a8a5a' : '#e8102e' }); }); };
    const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.035), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), low ? 50 : 110); confetti.frustumCulled = false; { const c = new THREE.Color(); for (let i = 0; i < confetti.count; i++) confetti.setColorAt(i, c.set([PINK, '#ffd23a', '#38c8f0', LIME, '#ffffff'][i % 5]).multiplyScalar(0.85)); } A.add(confetti);

    // The pop-up. Lives on the lens, because of course it does.
    const ui = new THREE.Group(); ui.position.z = -1; camera.add(ui);
    const terms = card(0.5, 0.34, () => {}, { px: 900, order: 30, depth: false }), btn = card(0.5, 0.2, () => {}, { px: 900, order: 32, depth: false });
    const cursor = card(0.09, 0.11, (x, w, h) => { x.scale(w / 90, h / 110); x.lineWidth = 9; x.lineJoin = 'round'; x.strokeStyle = INK; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(8, 6); x.lineTo(8, 84); x.lineTo(28, 66); x.lineTo(42, 100); x.lineTo(58, 93); x.lineTo(44, 60); x.lineTo(72, 58); x.closePath(); x.stroke(); x.fill(); }, { px: 1400, order: 34, depth: false });
    ui.add(terms, btn, cursor); for (const m of [terms, btn, cursor]) m.material.depthTest = false;
    // Small print scrolls inside its card: a tall strip, sliding UVs
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.2), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, map: canvasTex(828, 1440, (x, w) => TERMS.forEach((s, i) => text(x, s, w / 2, 45 + i * 90, w * 0.98, 58, { font: TXT, weight: 700, fill: '#3a2450' }))) })); strip.renderOrder = 31; strip.material.map.repeat.set(1, 0.25); ui.add(strip); strip.position.set(0, -0.045, 0);
    terms.userData.redraw((x, w, h) => { rr(x, 6, 6, w - 12, h - 12, 40); x.fillStyle = INK; x.fill(); rr(x, 14, 14, w - 28, h - 28, 34); x.fillStyle = '#fffaf0'; x.fill(); x.save(); x.clip(); x.fillStyle = PINK; x.fillRect(0, 0, w, h * 0.27); x.restore(); text(x, 'Your air has expired', w / 2, h * 0.155, w * 0.86, h * 0.13, { fill: '#fff' }); });
    let state = ''; const setBtn = (p, hot) => { const k = p + hot; if (k === state) return; state = k; btn.userData.redraw((x, w, h) => { rr(x, 8, 20, w - 16, h - 28, h * 0.4); x.fillStyle = INK; x.fill(); rr(x, 18, 12, w - 36, h - 46, h * 0.38); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, hot ? '#e4ff6a' : '#ff7ab8'); g.addColorStop(1, hot ? '#9ade00' : '#f0106a'); x.fillStyle = g; x.fill(); rr(x, 44, 22, w - 88, h * 0.2, h * 0.1); x.fillStyle = 'rgba(255,255,255,.45)'; x.fill();
      text(x, 'RENEW?', w / 2, h * 0.38, w * 0.74, h * 0.36, { fill: hot ? INK : '#fff' }); text(x, p, w / 2, h * 0.67, w * 0.76, h * 0.18, { fill: hot ? INK : '#fff', font: TXT }); }); };

    const p = V(), q = V(), o3 = new THREE.Object3D(), m4 = new THREE.Matrix4(), base = new THREE.Matrix4(), hold = new THREE.Quaternion(), white = new THREE.Color('#fff'), look = V(), dir = V();
    const bars = [new THREE.Color('#ff2038'), new THREE.Color('#ff8a1f'), new THREE.Color('#ffd23a'), new THREE.Color('#9be82a'), new THREE.Color('#2ee88a')];
    const bubblePos = (i, t, out) => { const near = i % 6 === 0, f = (rnd(i, 1) + t * (0.05 + rnd(i, 2) * 0.05)) % 1, a = rnd(i, 3) * 6.283; const r = near ? 1.5 : 0.95 + rnd(i, 4) * 1.7;
      out.set(Math.sin(a) * r * (near ? 0.55 : 1) + Math.sin(t * 0.9 + i) * 0.09, 0.2 + f * 3.1, near ? 1.5 + rnd(i, 5) * 0.8 : Math.cos(a) * r - 0.5); if (Math.abs(out.x) < 0.55 && out.z > -0.2) out.x = (out.x < 0 ? -1 : 1) * (0.62 + rnd(i, 6) * 0.4); return (0.13 + rnd(i, 7) * 0.13) * Math.min(1, f * 9) * Math.min(1, (1 - f) * 14); };

    return {
      scene, camera,
      update(t) {
        syncAspect(camera, gfx); const P = ctx.portrait(), w = Math.min(t, FREEZE), gray = t < 2.25 ? 1 : 0, prod = t >= 2.25 && t < 6.6, frozen = t >= FREEZE, beat = w * (128 / 60) * Math.PI;
        const breaths = t < 11 ? BARS : t < 14.6 ? 4 : Math.max(0, 3 - Math.floor((t - 14.6) / 0.85));
        U.t.value = w; U.gray.value = gray; U.dead.value = 0.8 * ease.out(seg(t, FREEZE, FREEZE + 0.5)); U.ray.value = gray ? 0 : prod ? 1.25 : 0.8;
        if (prod) { U.a.value.set(t < 4.75 ? '#ff78c0' : '#ffc84a'); U.b.value.set(t < 4.75 ? '#ffe0bc' : '#ff9a7a'); U.c.value.set(t < 4.75 ? '#58c4f8' : '#ff70b8'); } else { U.a.value.set('#ff86c4'); U.b.value.set('#ffdcc0'); U.c.value.set('#5cc8f4'); }
        const dim = 1 - 0.55 * U.dead.value; sun.intensity = 1.5 * dim; rimA.intensity = 1.8 * dim * (gray ? 0.3 : 1); rimB.intensity = 2 * dim * (gray ? 0.3 : 1); scene.environmentIntensity = (gray ? 0.35 : 0.55) * dim;
        B.visible = spritz.visible = prod; A.visible = !prod; floor.visible = !prod; set.visible = !gray; smog.visible = free.visible = !!gray; nope.visible = t > 1.72 && !!gray;
        bub.visible = tags.visible = confetti.visible = !gray && !prod; can.visible = !gray && t < 14.4; inhale.visible = t > 10.7 && t < 12.6; seal.visible = t >= 13.02 && t < 18.2; meter.visible = t > 9.0; ui.visible = t > 18.35;
        let kick = 0;

        if (prod) { // ---------------- the product
          const s1 = seg(t, 2.25, 3.35), press = ease.out(seg(t, 3.95, 4.05)) - ease.io(seg(t, 4.4, 4.6)), up = t > 4.75;
          hero.rotation.set(0, up ? 0.5 - (t - 4.75) * 0.5 : t < 3.35 ? -1.5 + s1 * 1.35 : 6.283 * (1 - ease.out(seg(t, 3.35, 4.0))) - 0.12 + (t - 4) * 0.12, up ? 0.05 * Math.sin(t * 3) : 0); hero.position.y = 0.02 + 0.03 * Math.sin(t * 2.2) + (up ? 0.03 : 0); hero.userData.cap.position.y = -0.03 * press; hero.scale.set(1 + press * 0.03, 1 - press * 0.03, 1 + press * 0.03);
          for (let i = 0; i < 14; i++) { const a = i * 2.4 + t * 0.35, r = 1.15 + rnd(i, 1) * 1.5, s = 0.07 + rnd(i, 2) * 0.17; o3.position.set(Math.sin(a) * r, 0.1 + rnd(i, 3) * 1.4 + 0.08 * Math.sin(t * 1.6 + i), Math.cos(a) * r * 0.5 - 1.1); if (i < 3) { o3.position.set([-0.62, 0.66, -0.5][i] * (P ? 0.62 : 1.5), [0.0, 0.18, 1.18][i] + Math.sin(t * 1.4 + i) * 0.03, 0.95); } o3.rotation.set(0, 0, 0); o3.scale.setScalar(i < 3 ? 0.11 : s); o3.updateMatrix(); orbs.setMatrixAt(i, o3.matrix); } orbs.instanceMatrix.needsUpdate = true;
          if (t < 3.35) { const k = ease.io(s1); look.set(60, lerp(0.18, 0.62, k), 0.1); dir.set(lerp(-0.85, 0.5, k), lerp(-0.1, 0.22, k), 1); frame(camera, look, dir, 0.36 + 0.06 * k, 0.24, 17, { lift: 0.02, roll: lerp(0.22, -0.1, k) }); }
          else if (!up) { const k = ease.out(seg(t, 3.35, 3.8)), d = seg(t, 3.8, 4.75); look.set(60, lerp(0.6, 0.58, k), 0); dir.set(0.12 + d * 0.1, 0.02 + 0.06 * k, 1); frame(camera, look, dir, lerp(0.42, 0.98 - d * 0.1, k), lerp(0.3, 1.5 - d * 0.16, k), 28, { roll: (1 - k) * -0.1 }); }
          else { const k = ease.out(seg(t, 4.75, 5.3)), d = seg(t, 5.2, 6.6), out = ease.in(seg(t, 6.25, 6.6)); look.set(60 + (P ? 0.02 : 0.14), 0.66, 0); dir.set(lerp(-1.3, -0.28, k) + d * 0.16, -0.24, 1); frame(camera, look, dir, 1.0 - d * 0.08, 1.44 - d * 0.12, 22 + out * 30, { roll: 0.07 - d * 0.05 + out * 0.4 }); kick = t > 5.2 ? 0.03 * Math.exp(-(t - 5.2) * 9) : 0; }
          price.visible = t > 5.18; const ps = pop(t, 5.18, 0.4); price.position.set(P ? 0.17 : 0.52, P ? 0.24 : 0.62, 0.36); price.quaternion.copy(camera.quaternion); price.rotateZ(-0.16 + 0.05 * Math.sin(t * 7)); price.scale.setScalar(ps * (P ? 0.82 : 1.15));
          nothing.visible = t > 4.12 && !up; nothing.position.set(P ? 0.13 : 0.62, P ? 1.29 : 1.14, 0.25); nothing.quaternion.copy(camera.quaternion); nothing.scale.setScalar(pop(t, 4.12, 0.25) * (P ? 0.95 : 1.1));
          spritz.userData.update(camera, t, (i, _, v) => { const a = (t - 3.98 - rnd(i, 1) * 0.35) / 0.9; if (a < 0 || a > 1) return 0; const e = ease.out(a), an = rnd(i, 2) * 6.283; v.set(60 + Math.cos(an) * e * 0.24 * rnd(i, 3), 1.12 + hero.position.y + e * (0.25 + rnd(i, 4) * 0.35), Math.sin(an) * e * 0.2); return (0.08 + e * 0.26) * (1 - a); });
        } else { // ---------------- the customer
          const mood = t < 2.25 ? 'sad' : t < 10.9 ? 'happy' : t < 12.75 ? 'happy' : t < 14.6 ? 'scared' : 'shock';
          kev.mood(t > 13.02 && t < 17.5 ? 'scared' : mood); const canAt = can.position, inn = ease.out(seg(t, 6.75, 7.9)), near = ease.io(seg(t, 10.1, 10.9)), away = ease.in(seg(t, 12.7, 13.3));
          const over = ease.io(seg(t, 8.7, 9.2)); canAt.set(lerp(lerp(-1.1, 0.4, inn) - over * 0.82, 0.17, near) + away * 1.6, lerp(lerp(2.6, 0.66 + POD, inn), MOUTH.y - 0.66, near) + 0.02 * Math.sin(w * 3), lerp(lerp(2.6, 0.42, inn), 0.46, near)); can.rotation.set(-0.12 * near, (1 - inn) * -9 - 0.25 * (1 - near) + Math.sin(w * 1.4) * 0.12, (1 - inn) * 1.2 + 0.12 * (1 - near) + 0.2 * near - away * 1.4);
          if (t < 2.25) look.set(0.3, 1.2, 1.4); else if (t < 9.0) look.copy(canAt).setY(canAt.y + 0.3); else if (t < 10.2) meter.getWorldPosition(look); else if (t < 13) look.set(0, 2.25, 2.2); else if (t < 15.4) look.copy(camera.position); else meter.getWorldPosition(look);
          if (t < 9 && t > 7.95 && Math.floor(w * 0.8) % 2) look.copy(camera.position);
          kev.lookAt(look); kev.talk(t > 7.9 && t < 9 ? 0.35 + 0.3 * Math.sin(t * 15) : t > 10.9 && t < 11.9 ? 0.75 : 0);
          if (!frozen) run(t); else run(FREEZE);
          // Overacting, on top of the puppet's own life
          const inh = ease.io(seg(t, 11.0, 11.95)), full = inh * (1 - ease.out(seg(t, 17.4, 17.7))), strain = seg(t, 13, 17.4) * (t < 17.6 ? 1 : 0.4), sad = gray;
          kb.scale.multiply(q.set(1 + full * 0.13, 1 + full * 0.03, 1 + full * 0.22)); kev.head.scale.set(head0.x * (1 + full * 0.06 + strain * 0.1), head0.y * (1 - strain * 0.02), head0.z * (1 + strain * 0.04));
          if (!frozen || t < FREEZE + 0.1) { kev.head.rotation.x += -0.13 * inh * (1 - ease.out(seg(t, 12.75, 13))) + sad * 0.12; kev.head.rotation.z += (t > 6.6 && t < 11 ? Math.sin(beat) * 0.05 : 0) + strain * Math.sin(t * 61) * 0.012; kev.head.position.y += full * 0.03; }
          kev.root.position.y = POD + (t > 6.6 && t < 10.9 ? Math.abs(Math.sin(beat / 2)) * 0.035 : 0) + inh * 0.03 * (t < 13 ? 1 : 0); kev.root.rotation.y = gray ? -0.25 : Math.sin(w * 0.8) * 0.06;
          const bulge = 1 + 0.2 * strain + (t > 12.9 ? 0.06 : 0); eyes.forEach((e, i) => { e.scale.copy(eye0[i]).multiplyScalar(bulge); if (frozen) { const c = cursor.position; e.rotation.y = THREE.MathUtils.clamp(c.x * 1.6, -0.42, 0.42); e.rotation.x = THREE.MathUtils.clamp(-c.y * 1.3, -0.1, 0.35); } });
          const bliss = seg(t, 11.35, 11.6) * (1 - seg(t, 12.7, 12.78)); if (bliss) for (const l of lids) l.rotation.x = Math.max(l.rotation.x, bliss * 1.1);
          tint.gray.value = gray; tint.blue.value = 0.92 * ease.out(seg(t, 13.1, 14.2)); tint.level.value = POD + 1.12 + 0.85 * ease.io(seg(t, 13.1, 17.2));

          if (gray) { const k = seg(t, 0, 2.25), a = 0.5 - k * 0.2; look.copy(FACE).setY(FACE.y - 0.12); dir.set(Math.sin(a), 0.1, Math.cos(a)); frame(camera, look, dir, 1.0 - k * 0.1, 1.5 - k * 0.2, 30, { side: P ? 0 : -0.1 });
            smog.userData.update(camera, t, (i, _, v) => { const a = i * 0.9 + t * (0.6 + rnd(i, 2)), r = 0.2 + rnd(i, 1) * 0.26; v.set(0.02 + Math.cos(a) * r, 2.33 + rnd(i, 3) * 0.2 + Math.sin(a * 1.3) * 0.04, Math.sin(a) * r); return 0.22 + rnd(i, 4) * 0.24; });
            free.position.set(P ? 0.1 : 0.72, P ? 2.36 : 1.95, 0.42); free.quaternion.copy(camera.quaternion); free.rotateZ(0.08 + Math.sin(t * 2.4) * 0.05); free.scale.setScalar(P ? 0.9 : 1.15);
            nope.position.copy(FACE).addScaledVector(dir.normalize(), 0.7); nope.quaternion.copy(camera.quaternion); nope.scale.setScalar((2.6 - 1.7 * ease.out(seg(t, 1.72, 1.86))) * 1.15); kick = t > 1.84 ? 0.03 * Math.exp(-(t - 1.84) * 10) : 0;
          } else {
            const live = seg(t, 6.6, 7.4); arches.forEach((m, i) => { m.position.y = -3.6 * (1 - pop(t, 6.6 + i * 0.1, 0.6)); m.scale.setScalar(1 + 0.018 * Math.sin(beat + i)); });
            for (let i = 0; i < NB; i++) { let s = bubblePos(i, w + 6, p) * live; if (t > 14.4 && i % 6 === 0) s = 0; s *= ease.seg(p.distanceTo(camera.position), 0.8, 1.5); bub.setMatrixAt(i, m4.compose(p, hold.identity(), q.setScalar(Math.max(s, 0.0001)))); p.addScaledVector(dir.copy(camera.position).sub(p).normalize(), 0.01); tags.userData.set(i, p, camera.quaternion, s * 1.5, i % 8); } bub.instanceMatrix.needsUpdate = true;
            // What that smile just cost him
            [8.05, 8.75, 9.3, 9.75].forEach((a, i) => { const k = seg(t, a, a + 1.1); p.set((i % 2 ? -0.42 : 0.4) + (i % 2 ? -1 : 1) * k * 0.1, FACE.y + 0.12 + k * 0.62, 0.35); tags.userData.set(NB + i, p, camera.quaternion, k > 0 && k < 1 ? pop(t, a, 0.2) * (1 - ease.in(k)) * 0.42 : 0, 8 + i); }); tags.userData.commit();
            // Can-can
            for (let i = 0; i < NC; i++) { const side = i < NC / 2 ? -1 : 1, k = i % (NC / 2), kickA = Math.max(0, Math.sin(beat + (k % 2) * Math.PI)); o3.position.set(side * (1.12 + k * 0.42), 0.3 + Math.abs(Math.sin(beat)) * 0.07 - (1 - ease.out(seg(t, 6.9 + k * 0.08, 7.5 + k * 0.08))) * 1.6, -0.62 - k * 0.3); o3.rotation.set(0, -side * 0.25, Math.sin(beat / 2) * 0.14); o3.scale.setScalar(0.78); o3.updateMatrix(); for (const c of chorus) c.setMatrixAt(i, o3.matrix);
              base.copy(o3.matrix); for (const j of [0, 1]) { const up = j ? kickA : Math.max(0, -Math.sin(beat + (k % 2) * Math.PI)); m4.compose(p.set((j ? 1 : -1) * 0.09, 0.05, 0.02), hold.setFromAxisAngle(q.set(1, 0, 0), -up * 1.7), q.set(1.2, 1.2, 1.2)); legs.setMatrixAt(i * 2 + j, base.multiply(m4)); base.copy(o3.matrix); } }
            for (const c of chorus) c.instanceMatrix.needsUpdate = true; legs.instanceMatrix.needsUpdate = true;
            for (let i = 0; i < confetti.count; i++) { const f = (rnd(i, 1) + w * (0.09 + rnd(i, 2) * 0.07)) % 1; o3.position.set((rnd(i, 3) - 0.5) * 5 + Math.sin(w * 2 + i) * 0.1, 3.6 - f * 3.6, (rnd(i, 4) - 0.6) * 4.2); o3.rotation.set(w * (2 + rnd(i, 5) * 3) + i, i, w * 2 + i); o3.scale.setScalar(live); o3.updateMatrix(); confetti.setMatrixAt(i, o3.matrix); } confetti.instanceMatrix.needsUpdate = true;
            // Meter
            showMeter(breaths); const mk = pop(t, 9.0, 0.45), alarm = breaths === 0 ? (Math.sin(w * 22) > 0 ? 1 : 0.2) : breaths < 3 ? 0.35 + 0.35 * Math.sin(w * 9) : 0.02; lamp.material.emissiveIntensity = alarm * 2.4;
            const cur = bars[Math.max(0, Math.min(4, breaths - 1))]; pills.forEach((m, i) => { const on = i < breaths; m.material.emissive.copy(on ? cur : bars[0]); m.material.emissiveIntensity = on ? 0.62 : 0.03; const lost = t > 14.6 ? 14.6 + (2 - i) * 0.85 : 11; m.scale.setScalar(on ? 1 : 0.82); if (!on && t > lost && t < lost + 0.12) m.scale.setScalar(1.3); });
            meter.scale.setScalar(mk * (1 + (t > 14.5 && !frozen ? 0.03 * Math.exp(-((t - 14.6) % 0.85) * 7) : 0)));

            if (t < 9.0) { meter.position.set(-9, 0, 0); // over the bubbles, down onto the happiest man alive
              const k = ease.out(seg(t, 6.6, 7.9)), d = seg(t, 7.6, 9); look.set(0, lerp(1.75, 1.4, k) + POD * 0.6, 0); const a = lerp(-0.75, 0.12, k) + d * 0.22; dir.set(Math.sin(a), lerp(0.42, 0.04, k), Math.cos(a)); frame(camera, look, dir, lerp(2.2, P ? 1.25 : 1.5, k) - d * 0.12, lerp(3.2, 1.75, k) - d * 0.22, lerp(52, 33, k), { roll: (1 - k) * -0.22 }); }
            else if (t < 10.9) { meter.position.set(P ? 0.52 : 0.78, 1.5, 0.42); meter.rotation.set(0, -0.28, 0.04 + 0.03 * Math.sin(w * 5)); const k = ease.out(seg(t, 9.0, 9.4)), d = seg(t, 9.4, 10.9); look.set(P ? 0.2 : 0.3, 1.62, 0); const a = lerp(0.5, 0.16, k) - d * 0.3; dir.set(Math.sin(a), 0.05, Math.cos(a)); frame(camera, look, dir, 1.35 - d * 0.1, 1.45 - d * 0.12, 30); }
            else if (t < 14.4) { meter.position.set(-9, 0, 0); const k = ease.io(seg(t, 10.9, 12)), hit = seg(t, 13.0, 13.12), d = seg(t, 13.1, 14.4); look.copy(FACE).add(p.set(0, -0.02 + 0.06 * k - 0.05 * hit, 0.05)); const a = lerp(-0.62, -0.28, k) + seg(t, 12, 13) * 0.12 + hit * 0.18; dir.set(Math.sin(a), lerp(-0.02, -0.1, k) + hit * 0.08, Math.cos(a)); frame(camera, look, dir, lerp(0.86, 0.72, k) - hit * 0.1 - d * 0.06, lerp(1.0, 0.84, k) - hit * 0.12 - d * 0.06, lerp(34, 26, k), { roll: lerp(0.08, -0.03, k), lift: 0.05 }); kick = t > 13.05 ? 0.016 * Math.exp(-(t - 13.05) * 8) : 0; }
            else if (!frozen) { meter.position.set(P ? 0.47 : 0.62, FACE.y - (P ? 0.3 : 0.2), P ? 0.55 : 0.8); meter.rotation.set(0, -0.2, 0.05); const d = seg(t, 14.4, 17.9), k = ease.io(d), a = lerp(0.22, -0.14, k); look.set(P ? 0.2 : 0.2, FACE.y - 0.1, 0.4); dir.set(Math.sin(a), 0.02, Math.cos(a)); frame(camera, look, dir, lerp(P ? 1.0 : 1.4, P ? 0.9 : 1.2, k), lerp(1.12, 0.95, k), 36, { roll: 0.04 * Math.sin(t * 1.3) }); kick = 0.005 * strain + (t > 17.2 ? 0.012 : 0); }
            else { meter.position.set(P ? 0.62 : -0.62, FACE.y - 0.2, -0.35); meter.rotation.set(0, P ? -0.3 : 0.3, 0.1); const d = seg(t, FREEZE, 24), k = ease.out(seg(t, FREEZE, 18.7)); look.copy(FACE).setY(FACE.y - 0.03); const a = -0.12 + d * 0.2; dir.set(Math.sin(a), 0.03, Math.cos(a)); frame(camera, look, dir, lerp(0.95, P ? 0.72 : 1.5, k) - d * 0.06, lerp(1, P ? 1.35 : 0.92, k) - d * 0.1, 34, P ? { lift: 0.235 } : { side: -0.2 * k, lift: 0.05 }); }

            // Breath in: ribbons of nothing pulled out of the can
            if (inhale.visible) inhale.userData.update(camera, t, (i, _, v) => { const a = (t - 10.95 - rnd(i, 1) * 0.75) / 0.42; if (a < 0 || a > 1) return 0; const an = rnd(i, 2) * 6.283 + a * 5, r = Math.sin(a * Math.PI) * 0.09; v.set(lerp(canAt.x - 0.1, 0, a) + Math.cos(an) * r, lerp(canAt.y + 0.56, MOUTH.y + 0.1 * inh, a) + Math.sin(an) * r * 0.5, lerp(canAt.z, MOUTH.z + 0.06, a * a)); return 0.15 * (1 - a * 0.65); });
            // The sticker rides on his head
            if (seal.visible) { const off = ease.in(seg(t, 17.35, 18.1)); kev.head.updateWorldMatrix(true, false); seal.position.copy(MOUTH).add(p.set(0, 0.0, 0.13)); seal.position.y += kev.root.position.y - POD; seal.position.x += off * 0.7; seal.position.y += off * 0.35; seal.position.z += off * 0.9; seal.rotation.set(-0.08, 0, -0.09 + strain * Math.sin(t * 40) * 0.03 - off * 2.4); seal.scale.setScalar((2.4 - 1.4 * ease.out(seg(t, 13.02, 13.12))) * (0.92 + 0.05 * strain * Math.sin(t * 9))); }
          }
        }
        // ---------------- the pop-up
        if (ui.visible) { const H = Math.tan((camera.fov * Math.PI) / 360), W = H * camera.aspect, k = P ? (W * 2 * 0.86) / 0.5 : (H * 2 * 0.5) / 0.5, cx = P ? 0 : W * 0.42, ty = P ? -H * 0.13 : H * 0.3, by = P ? -H * 0.47 : -H * 0.26;
          const price = t < 21.35 ? '$29.99 a month' : t < 21.95 ? '$59.99 a month' : t < 22.6 ? '$149 a month' : t < 23.2 ? '$999 a breath' : 'card declined', a = pop(t, 18.4, 0.35), b = pop(t, 18.75, 0.35), s = pop(t, 21.35, 0.2) * (t > 21.35 && t < 23.6 ? 1 : 0);
          setBtn(price, t > 21.3 && t < 23.2); terms.position.set(cx, ty, 0); terms.scale.setScalar(k * a); strip.position.set(cx, ty - 0.04 * k, 0); strip.scale.setScalar(k * a); strip.material.map.offset.y = 0.75 - Math.min(0.75, Math.max(0, t - 18.8) * 0.13);
          const bounce = [21.35, 21.95, 22.6].reduce((m, x) => m + (t > x ? 0.14 * Math.exp(-(t - x) * 9) : 0), 0) + 0.02 * Math.sin(t * 7); btn.position.set(cx + (t > 23.2 ? Math.sin(t * 60) * 0.008 * Math.exp(-(t - 23.2) * 5) : 0), by, 0); btn.scale.setScalar(k * b * (1 + bounce) * (s ? 1 : 1));
          const m = ease.io(seg(t, 19.6, 21.3)), j = t > 21.3 ? 0.012 * Math.sin(t * 5) : 0; cursor.position.set(lerp(cx - W * (P ? 0.5 : 1.0), cx + 0.12 * k, m) + 0.05 * Math.sin(m * 6.283) + j, lerp(H * 0.55, by - 0.05 * k, m) + 0.04 * Math.sin(m * 9), 0); cursor.scale.setScalar(k * 0.95 * (t > 21.3 ? 1 - 0.18 * Math.exp(-(((t - 21.35) % 0.62) + 0.001) * 9) : 1) * seg(t, 19.3, 19.5)); }

        shake(camera, kick, t); dome.position.copy(camera.position); (prod ? U.axis.value.set(60, 0.66, 0) : U.axis.value.copy(FACE)).sub(camera.position).normalize();
        const fx = gfx.fx; for (const c of [2.25, 6.6]) if (t >= c && t < c + 0.22) fx.flash = 0.85 * (1 - (t - c) / 0.22); if (t > FREEZE && t < FREEZE + 0.16) fx.flash = 0.5 * (1 - (t - FREEZE) / 0.16);
        fx.bloom = gray ? 0.5 : 0.7; fx.exposure = gray ? 0.95 : 0.9; fx.ca = frozen ? 0.0012 : 0;
        ctx.beat('no', t, 1.74, () => ctx.audio.sfx('lose')); ctx.beat('pop', t, 2.27, () => ctx.audio.sfx('win')); ctx.beat('spritz', t, 3.98, () => ctx.audio.sfx('whoosh')); ctx.beat('price', t, 5.18, () => ctx.audio.sfx('stamp'));
        for (const a of [8.05, 8.75, 9.3, 9.75]) ctx.beat(`c${a}`, t, a, () => ctx.audio.sfx('coin')); ctx.beat('in', t, 10.95, () => ctx.audio.sfx('whoosh')); ctx.beat('seal', t, 13.05, () => ctx.audio.sfx('stamp'));
        for (const a of [14.6, 15.45, 16.3]) ctx.beat(`m${a}`, t, a, () => ctx.audio.sfx('tick')); ctx.beat('empty', t, 17.15, () => ctx.audio.sfx('lose')); ctx.beat('up', t, 18.4, () => ctx.audio.sfx('ding')); for (const a of [21.35, 21.95, 22.6]) ctx.beat(`r${a}`, t, a, () => ctx.audio.sfx('click')); ctx.beat('dec', t, 23.2, () => ctx.audio.sfx('lose'));
      },
      dispose() { [labelTex, strip.material.map].forEach((x) => x.dispose()); scene.traverse((o) => o.material?.map?.dispose?.()); },
    };
  },
};
