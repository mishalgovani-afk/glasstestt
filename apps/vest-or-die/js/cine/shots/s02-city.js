// Out of the coins, over a city of bullion, to find out who owns it. The Market is the sun, and it is looking at you.
import { coinRain, skyline, sign, ease } from '../../gfx/props.js';
import { createSky, lightRig } from '../../gfx/env.js';
import { S, sculpt, weld, track, aim, led, traffic, smog, windowed, word, rnd, clamp, mix, drift } from '../../gfx/shotkit-a.js';

const INK = '#1a0b2e', PALM = -30; // PALM: how far down the hand hides
//             t    camera              looks at            fov roll
const WIDE = [
  [0, 0, 74, 182, 0, 60, 60, 84, 0.25], [1.3, 3, 56, 160, 0, 48, 40, 66, 0.1], [2.8, 12, 33, 136, 4, 38, 40, 54, -0.16], [4.4, 14, 25, 116, -2, 31, 40, 52, -0.2], [5.9, 4, 28, 98, 0, 50, 0, 40, 0.05], [7.4, -5, 29, 84, 0, 50, 0, 38, 0.02],
  [8.7, -8, 24, 69, 2, 24, 20, 56, 0.2], [10.2, 2, 21, 52, -9, 22, 20, 50, 0.04], [11.3, 5, 17, 36, -16, 14, -20, 60, -0.18],
  [12.2, -29, 7, -7, -30, 14, -30, 60, -0.1], [13.0, -13, 6, -6, -10, 14, -30, 58, 0.06], [13.9, 8, 6, -6, 10, 13, -30, 58, -0.05], [14.8, 26, 7, -5, 29, 14, -30, 58, 0.07], [15.5, 20, 12, 6, 12, 14, -30, 62, 0.05],
  [17.0, 8, 34, 60, 0, 36, -30, 60, -0.04], [18.3, -6, 38, 72, 0, 40, -32, 54, 0.02], [19.4, -8, 36, 72, 0, 44, -40, 54, 0.0], [20.9, 0, 26, 64, 0, 82, -90, 56, -0.02], [22, 2, 24, 56, 0, 96, -95, 50, 0],
];
const TALL = [
  [0, 0, 74, 182, 0, 60, 60, 92, 0.25], [1.3, 3, 56, 160, 0, 48, 40, 80, 0.1], [2.8, 12, 33, 136, 4, 36, 40, 70, -0.14], [4.4, 14, 26, 118, 0, 31, 40, 70, -0.16], [5.9, 4, 27, 98, 0, 42, 0, 62, 0.04], [7.4, -5, 28, 84, 0, 42, 0, 60, 0.02],
  [8.7, -6, 24, 70, 3, 23, 20, 72, 0.16], [10.2, -1, 21, 56, -8, 19, 20, 72, 0.03], [11.3, 3, 17, 38, -16, 12, -20, 74, -0.16],
  [12.2, -29, 7, -2, -30, 11, -30, 70, -0.08], [13.0, -11, 6, -1, -10, 11, -30, 70, 0.05], [13.9, 10, 6, -1, 10, 11, -30, 70, -0.05], [14.8, 29, 7, 0, 30, 11, -30, 70, 0.06], [15.5, 20, 12, 12, 10, 12, -30, 72, 0.05],
  [17.0, 6, 32, 74, 2, 28, -30, 74, -0.04], [18.3, -4, 34, 84, 3, 30, -30, 70, 0.02], [19.4, -5, 34, 84, 3, 34, -40, 70, 0.0], [20.9, 0, 26, 74, 0, 58, -90, 70, -0.02], [22, 1, 24, 66, 0, 68, -95, 66, 0],
];

export default {
  id: 's02-city', dur: 22, grade: 'city', enter: 'cut', assets: ['tower'],
  build(ctx) {
    const { THREE, mats, gfx } = ctx, low = gfx.quality.name === 'low', scene = new THREE.Scene(); scene.environment = ctx.env('gold'); scene.fog = new THREE.Fog('#ff6a2a', 90, 420);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 900), cam = { w: track(WIDE), t: track(TALL) }, o = new Float32Array(8), O = new THREE.Object3D();
    const mesh = (g, m, x = 0, y = 0, z = 0, p = scene) => { const a = new THREE.Mesh(g, m); a.position.set(x, y, z); p.add(a); return a; };
    lightRig(gfx, scene, 'sunset', [0, 0, 0]);
    const sky = createSky(gfx, 'sunset'); sky.mesh.rotation.y = Math.PI / 2; scene.add(sky.mesh);

    // ---- The city. Buildings standing in the flight path step aside.
    const city = skyline({ count: low ? 420 : 620, inner: 4, radius: 210, seed: 11 }); city.material.uniforms.near.value = 60; city.material.uniforms.far.value = 330; city.material.uniforms.sun.value.set(0.05, 0.2, -1).normalize(); scene.add(city);
    const spots = []; for (let t = 0; t <= 11.5; t += 0.25) { cam.w(t, o); spots.push([o[0], o[2]]); }
    const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), K = new THREE.Vector3();
    for (let i = 0; i < city.count; i++) { city.getMatrixAt(i, M); M.decompose(P, Q, K); P.z += 10;
      for (const [x, z] of spots) { const dx = P.x - x, dz = P.z - z, r = Math.hypot(dx, dz), need = 13 + K.x * 0.7; if (r < need) P.x = x + Math.sign(dx || 1) * Math.sqrt(need * need - Math.min(dz * dz, need * need)); }
      if (Math.abs(P.x) < 24 && P.z < 120 && P.z > -60) K.y = Math.min(K.y, 9 + rnd(i) * 6);
      if (Math.abs(P.x) < 54 && P.z < 46 && P.z > -62) K.y = 2 + rnd(i, 2) * 4;
      M.compose(P, Q, K); city.setMatrixAt(i, M); }
    const ground = mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 p; varying float d; void main(){ vec4 w = modelMatrix * vec4(position,1.); p = w.xyz; vec4 m = viewMatrix * w; d = -m.z; gl_Position = projectionMatrix * m; }',
      fragmentShader: `varying vec3 p; varying float d; uniform float t; float h(vec2 q){ return fract(sin(dot(q, vec2(12.9,78.2))) * 43758.5); }
        void main(){ vec2 g = p.xz / 9.; vec2 f = abs(fract(g) - .5); float road = max(smoothstep(.42,.5,f.x), smoothstep(.42,.5,f.y)); vec2 q = f.x > f.y ? vec2(p.z, floor(g.x+.5)) : vec2(p.x, floor(g.y+.5)); float car = step(.72, h(vec2(floor(q.x * .8 - t * (h(vec2(q.y,2.)) - .5) * 14.), q.y)));
          vec3 c = mix(vec3(.05,.008,.09), vec3(.30,.05,.14), road); c += road * car * vec3(2.2,1.1,.3); gl_FragColor = vec4(mix(c, vec3(1.,.145,.023), smoothstep(40., 260., d)), 1.); }` }));

    // ---- Foreground towers: leaning stacks of ingots with people inside them, working late
    const bar = new THREE.ExtrudeGeometry(new THREE.Shape([[-4.4, 0], [4.4, 0], [3.7, 2.7], [-3.7, 2.7]].map((a) => new THREE.Vector2(...a))), { depth: 4.6, bevelEnabled: true, bevelSize: 0.28, bevelThickness: 0.28, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -2.3);
    const stacks = []; cam.w(0, o); [[2.1, -1, 15, 13], [2.7, 1, 16, 9], [3.3, -1, 17, 11], [3.9, 1, 12, 10], [4.6, -1, 25, 7], [5.2, 1, 14, 10], [6.2, 1, 21, 12], [6.6, -1, 18, 11], [7.6, -1, 15, 11], [8.1, 1, 22, 11], [9.3, 1, 19, 9], [9.8, -1, 24, 8], [10.6, 1, 15, 7], [1.2, 1, 20, 14], [1.3, -1, 23, 15]].forEach(([t, s, off, n]) => { cam.w(t + 0.4, o); stacks.push([o[0] + s * off, o[2] - 7, n]); });
    for (const s of [-1, 1]) for (const [z, x, n] of [[-18, 62, 12], [-52, 72, 15], [12, 58, 9], [34, 50, 10], [-88, 50, 17]]) stacks.push([s * x, z + s * 5, n]);
    const nBars = stacks.reduce((a, b) => a + b[2], 0), bars = new THREE.InstancedMesh(bar, windowed(mats.gold, { cell: [0.62, 0.95], from: 0.35, to: 2.4, lit: 0.5, glow: 2.4, seed: 'instanceMatrix[3].y + instanceMatrix[3].x', key: 'bar' }), nBars); bars.frustumCulled = false; scene.add(bars); let bi = 0;
    stacks.forEach(([x, z, n], k) => { const yaw = rnd(k, 3) * 3, lx = (rnd(k, 4) - 0.5) * 0.16; for (let i = 0; i < n; i++) { const g = 1 - i * 0.022; O.position.set(x + lx * i * i * 0.28 + (rnd(k, i) - 0.5) * 0.9, i * 3.18 * 0.98 - 1, z + (rnd(i, k) - 0.5) * 0.8); O.rotation.set(0, yaw + (i % 2 ? 0.12 : -0.1) + (rnd(k * 9 + i) - 0.5) * 0.35, 0); O.scale.set(g, 1, g * 1.25); O.updateMatrix(); bars.setMatrixAt(bi++, O.matrix); } });

    const lanes = [[0, 17, 60, 0, 0, -1, 260], [-22, 13, 60, 0, 0, 1, 260], [24, 21, 40, 0, 0, 1, 280], [0, 9, 12, 1, 0, 0, 240], [0, 27, 60, 1, 0.02, 0.1, 240], [0, 20, -52, -1, 0, 0, 240], [0, 34, 88, -1, 0, 0.2, 220], [40, 45, -60, -0.4, 0, 1, 240]];
    const cars = traffic(lanes, low ? 18 : 34, 0.42); scene.add(cars);
    const puffs = []; for (let i = 0; i < (low ? 16 : 30); i++) { const a = rnd(i, 1) * 6.283, r = 45 + rnd(i, 2) * 130; puffs.push([Math.cos(a) * r, 1 + rnd(i, 3) * 5, Math.sin(a) * r + 10, 30 + rnd(i, 4) * 34, 0.5]); }
    for (let i = 0; i < 9; i++) puffs.push([(i - 4) * 11, 1 + rnd(i, 7) * 3, -20 + rnd(i, 5) * 16, 20 + rnd(i, 6) * 12, 0.75]);
    const fog = smog(puffs, { top: '#ffb45a', low: '#a81a78' }); scene.add(fog);

    // ---- The Market: a sun with an eye in it, and a candlestick for a pupil
    const sunG = new THREE.Group(); scene.add(sunG);
    const sun = mesh(new THREE.PlaneGeometry(220, 220), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, open: { value: 0 }, look: { value: new THREE.Vector2() }, hurt: { value: 0 }, pup: { value: 1 } },
      vertexShader: 'varying vec2 p; void main(){ p = (uv - .5) * 4.6; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec2 p; uniform float t, open, hurt, pup; uniform vec2 look; float h(vec2 q){ return fract(sin(dot(q, vec2(41.3,289.1))) * 45758.5); } float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){ float r = length(p), a = atan(p.y, p.x); float w = n(p * 3. + t * .15) * .6 + n(p * 7. - t * .2) * .4;
          vec3 body = mix(vec3(2.6,1.5,.16), vec3(2.4,.42,.03), smoothstep(.25, 1., r + (w - .5) * .35)); body *= .8 + w * .5;
          float lid = (1. - p.x * p.x / .62); float up = .47 * open * lid, dn = -.36 * open * lid; float e = min(up - p.y, p.y - dn) * step(p.x * p.x, .62); float in_ = smoothstep(.0, .012, e);
          float crease = smoothstep(.10, .0, abs(p.y - up - .09 - .05 * open)) * step(p.x*p.x, .5) * (1. - in_); body *= 1. - .55 * crease; body = mix(body, vec3(.55,.03,.05), smoothstep(-.05, 0., e) * (1. - in_));
          vec2 q = p - look * .26 - vec2(0., .03); float ir = length(q), ia = atan(q.y, q.x); vec3 white = vec3(1.7,1.55,1.25); float vein = smoothstep(.05,.0, abs(n(vec2(a * 5., r * 3.)) - .5)) * smoothstep(.3,.8,abs(p.x)); white = mix(white, vec3(1.7,.1,.12), vein * (.55 + hurt * .4)); white *= .62 + .38 * smoothstep(0.,.18,up - p.y);
          float fib = n(vec2(ia * 9., ir * 5. - t * .3)) * .6 + n(vec2(ia * 22., ir * 9.)) * .4; vec3 iris = mix(vec3(.35,1.9,.12), vec3(1.6,.05,.75), smoothstep(.12,.32, ir + (fib - .5) * .16)) * (.55 + fib * .9); iris *= 1. - .8 * smoothstep(.27,.32,ir);
          vec2 c = q / pup; float pu = min(min(.055 - abs(c.x), .125 - abs(c.y + .01)), 9.); pu = max(pu, min(.011 - abs(c.x), .215 - abs(c.y))); iris = mix(iris, vec3(.02,0.,.03), smoothstep(0.,.008,pu));
          iris += vec3(3.) * smoothstep(.05,.035,length(q - vec2(.1,.11))); vec3 eye = mix(white, iris, smoothstep(.33,.32,ir));
          vec3 col = mix(body, eye, in_); float disc = smoothstep(1.005, .985, r); float rays = .75 + .25 * sin(a * 18. + t * .6) * sin(a * 7. - t * .3); float g = exp(-(r - 1.) * 2.6) * rays * .75 * smoothstep(2.3, 1.2, r);
          gl_FragColor = vec4(mix(vec3(2.,.85,.12), col, disc), max(disc, g)); }` }), 0, 0, 0, sunG); sun.renderOrder = -5;
    const tag = sign(64, 33, (x, w, h) => { x.translate(w / 2, h / 2); x.fillStyle = '#fff2cc'; x.strokeStyle = INK; x.lineWidth = 16; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-w * 0.36, -h * 0.45); x.lineTo(w * 0.47, -h * 0.45); x.lineTo(w * 0.47, h * 0.45); x.lineTo(-w * 0.36, h * 0.45); x.lineTo(-w * 0.48, 0); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.arc(-w * 0.38, 0, h * 0.06, 0, 7); x.fillStyle = INK; x.fill();
      word(x, 'SUNLIGHT', w * 0.05, -h * 0.29, w * 0.7, h * 0.17, '#d4126c'); word(x, '$4.99', w * 0.05, h * 0.06, w * 0.7, h * 0.46, INK); word(x, 'PER RAY · NO REFUNDS', w * 0.05, h * 0.34, w * 0.68, h * 0.11, '#d4126c'); }, { px: 14, transparent: true, glow: 1.25 }); tag.material.fog = false; tag.renderOrder = -4; sunG.add(tag);
    const hike = sign(52, 30, (x, w, h) => { x.translate(w / 2, h / 2); x.beginPath(); for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.283, r = i % 2 ? 0.49 : 0.42; x.lineTo(Math.cos(a) * w * r, Math.sin(a) * h * r); } x.closePath(); x.fillStyle = '#ff1f5a'; x.fill(); x.lineWidth = 12; x.strokeStyle = '#fff'; x.stroke(); word(x, 'NOW ONLY', 0, -h * 0.2, w * 0.5, h * 0.13, '#ffe14a'); word(x, '$499.99', 0, h * 0.07, w * 0.74, h * 0.34, '#fff', INK); }, { px: 14, transparent: true, glow: 1.35 }); hike.material.fog = false; hike.renderOrder = -3; sunG.add(hike);

    // ---- Billboards that watch, and the airships that feed them
    const zzz = led(17, 12, (x, w, h, f) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a1070'); g.addColorStop(1, '#8a4bff'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffc9b0'; x.beginPath(); x.ellipse(w * 0.36, h * 0.5, w * 0.24, h * 0.36, 0, 0, 7); x.fill(); x.fillStyle = '#5a1bd1'; x.beginPath(); x.ellipse(w * 0.36, h * 0.2, w * 0.23, h * 0.14, 0, 3.14, 6.29); x.fill(); x.beginPath(); x.moveTo(w * 0.2, h * 0.2); x.quadraticCurveTo(w * 0.05, h * -0.05, w * 0.06, h * 0.34); x.lineTo(w * 0.24, h * 0.17); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(w * 0.06, h * 0.36, h * 0.05, 0, 7); x.fill();
      x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = INK; for (const s of [-1, 1]) { const ex = w * (0.36 + s * 0.095), ey = h * 0.44; if (f) { x.fillStyle = '#fff'; x.beginPath(); x.arc(ex, ey, h * 0.085, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(ex + 8, ey, h * 0.035, 0, 7); x.fill(); } else { x.beginPath(); x.arc(ex, ey - 8, h * 0.07, 0.3, 2.84); x.stroke(); } } x.fillStyle = INK; x.beginPath(); x.ellipse(w * 0.36, h * 0.67, w * (f ? 0.07 : 0.045), h * (f ? 0.03 : 0.07), 0, 0, 7); x.fill();
      word(x, 'nappr', w * 0.79, h * 0.24, w * 0.36, h * 0.2, '#fff'); word(x, f ? 'YOU BLINKED.' : 'SLEEP IS A', w * 0.79, h * 0.5, w * 0.36, h * 0.14, '#ffe14a'); word(x, f ? '+$0.40' : 'SUBSCRIPTION', w * 0.79, h * 0.68, w * 0.37, f ? h * 0.2 : h * 0.13, f ? '#ff4a7d' : '#ffe14a'); }, { frames: 2, px: 34, bend: 1.6 });
    zzz.position.set(-7, 25, 97); zzz.rotation.y = 0.62; scene.add(zzz);
    const feed = (w, h) => led(w, h, (x, W, H) => { x.fillStyle = '#10040f'; x.fillRect(0, 0, W, H); const n = 6, c = ['#ff2f4a', '#ff7a18', '#ffe14a', '#ff2f9e', '#b8ff2e', '#7a4bff'], l = ['BAD NEWS', 'WORSE NEWS', 'AN AD', 'YOUR EX, THRIVING', 'IT WAS YOU', 'KEEP GOING']; for (let i = 0; i < n; i++) { const y = (i * H) / n, d = H / n; x.fillStyle = c[i]; x.beginPath(); x.roundRect(W * 0.05, y + d * 0.06, W * 0.9, d * 0.88, 14); x.fill(); word(x, l[i], W / 2, y + d * 0.36, W * 0.78, d * 0.3, INK); x.fillStyle = 'rgba(26,11,46,.35)'; x.fillRect(W * 0.12, y + d * 0.62, W * 0.7, d * 0.06); x.fillRect(W * 0.12, y + d * 0.75, W * 0.45, d * 0.06); } }, { px: 26, glow: 1.4 });
    const doomA = feed(11, 21); doomA.position.set(10.5, 20, 55); doomA.rotation.y = -0.55; scene.add(doomA);
    const frame = weld([[new THREE.BoxGeometry(18.4, 13.4, 1.2).rotateY(0.62).translate(-7.6, 25, 96), '#24103c'], [new THREE.CylinderGeometry(0.7, 1, 26, 8).translate(-9, 10, 95), '#24103c'], [new THREE.BoxGeometry(12.2, 22.4, 1.4).rotateY(-0.55).translate(11.0, 20, 54.1), '#24103c'], [new THREE.CylinderGeometry(0.8, 1.1, 20, 8).translate(12, 4, 53), '#24103c']]); mesh(frame, mats.plastic);
    const hull = sculpt((x, y, z) => { let d = S.egg(x, y, z, 9, 3.9, 3.9); for (const s of [-1, 1]) { d = S.join(d, S.box(x + 7.6, y - s * 2.6, z, 1.5, 1.9, 0.25, 0.2), 0.8); d = S.join(d, S.box(x + 7.6, y, z - s * 2.6, 1.5, 0.25, 1.9, 0.2), 0.8); } return S.join(d, S.box(x - 0.5, y + 4.4, z, 2.2, 0.8, 0.9, 0.5), 0.5); }, [-10, -6, -5.5], [10, 5.5, 5.5], 0.42, (x, y, z, c) => c.set(y < -3.9 ? '#2a1040' : Math.abs(Math.atan2(y, z) * 2.55) % 2 < 1 || x < -6.6 ? '#ffffff' : '#ffffff').multiplyScalar(0.9));
    const ship = (col, a, b, bg, fg) => { const g = new THREE.Group(), m = mats.plastic.clone(); m.color.set(col); mesh(hull, m, 0, 0, 0, g); const s = sign(10, 3.6, (x, w, h) => { x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.fill(); x.lineWidth = 8; x.strokeStyle = fg; x.stroke(); word(x, a, w / 2, h * 0.38, w * 0.86, h * 0.44, fg); word(x, b, w / 2, h * 0.76, w * 0.84, h * 0.2, fg); }, { px: 46, transparent: true, glow: 1.5 }); s.position.set(0.3, 0.1, 4); g.add(s); scene.add(g); return g; };
    const air = ship('#7fe8ff', 'BREATHE+', 'THAT ONE WAS FREE', '#fff', '#ff2f8e'), mom = ship('#ffd76a', "MOM & POP'S", 'FAMILY BAKERY SINCE 1931', '#fff4d6', '#8a3a10');

    // ---- OmniGorge acquires a small business
    const maw = new THREE.Group(); maw.position.set(-13, 21, 21); maw.rotation.y = 0.75; scene.add(maw);
    const jawG = sculpt((x, y, z) => { let d = S.egg(x, y, z, 8.4, 6.4, 8); d = S.cut(d, S.egg(x, y, z - 2, 7, 5.1, 8.6), 0.5); d = Math.max(d, -y); d = S.join(d, Math.max(S.rod(0, 0, 0, 0, 0, 0.001, 0, 0, 0, 0), Math.abs(Math.hypot(x / 7.9, (z + 0.5) / 7.7) - 1) * 7 - 0.7, Math.abs(y - 0.5) - 0.75), 0.6);
      for (let i = -3; i <= 3; i++) { const a = i * 0.36, tx = Math.sin(a) * 7.1, tz = Math.cos(a) * 7.0 - 0.4; d = Math.min(d, S.box((x - tx) * Math.cos(a) - (z - tz) * Math.sin(a), y + 0.7, (x - tx) * Math.sin(a) + (z - tz) * Math.cos(a), 1.12, 1.5, 0.55, 0.4)); } return d; }, [-9.6, -2.8, -9.5], [9.6, 7.4, 9.6], 0.42, (x, y, z, c) => { const r = Math.hypot(x / 7.5, (z + 0.45) / 7.35); if (y < -0.08 || (y < 0.8 && r < 0.99 && z > 0 && r > 0.88)) c.set(Math.abs(x - 2.5) < 1.2 ? '#ffae1c' : '#fff6e2'); else if (S.egg(x, y, z, 7.8, 5.8, 7.4) < 0 || r < 0.95 && y < 0.6) c.set('#7a0a3a'); else c.set(y < 1.5 ? '#ff1f6e' : '#ff9d1c'); });
    const jaws = [1, -1].map((s) => { const j = mesh(jawG, mats.plastic, 0, 0, 0, maw); j.scale.y = s; return j; }); mesh(weld([[new THREE.CylinderGeometry(5, 7, 16, 14).translate(0, -14, -2), '#ff9d1c'], [new THREE.CylinderGeometry(7.4, 7.4, 1.6, 18).translate(0, -6.6, -2), '#5a1040']]), windowed(mats.plastic, { cell: [1, 1.3], to: -7.6, key: 'maw' }), 0, 0, 0, maw);
    const brand = sign(15, 3.4, (x, w, h) => { x.fillStyle = INK; x.fillRect(0, 0, w, h); word(x, 'OMNIGORGE', w / 2, h * 0.38, w * 0.9, h * 0.5, '#ffd23a'); word(x, 'WE GREW BY ACQUISITION', w / 2, h * 0.8, w * 0.86, h * 0.2, '#ff5a9a'); }, { px: 40, glow: 1.8 }); brand.position.set(0, -9.6, 6.4); maw.add(brand);

    // ---- Four beloved companies, each with something under it
    const FX = [-30, -10, 10, 30], KX = [-16.5, -5.6, 5.6, 16.5], hand = new THREE.Group(); hand.position.set(0, 0, PALM); scene.add(hand);
    const seats = FX.map((x) => { const g = new THREE.Group(); g.position.x = x; hand.add(g); return g; });
    const nap = sculpt((x, y, z) => { let d = 1e3; for (let i = 0; i < 4; i++) { const a = i * 0.5, c = Math.cos(a), s = Math.sin(a), X = x * c - z * s, Z = x * s + z * c, k = 1 - i * 0.07, Y = y - 2.4 - i * 3.9, e = 1 - 0.32 * Math.max(Math.abs(X) / 6.6, Math.abs(Z) / 6) ** 2; d = S.join(d, S.box(X, Y, Z, 6.2 * k, 2.35 * e + 0.2, 5.4 * k, 1.5), 0.5); }
      d = S.join(d, S.ball(x, y - 20.4, z, 5), 0.5); d = S.join(d, S.ball(x, y - 19.6, z - 5.1, 0.95), 0.4); d = Math.min(d, S.box(x, y - 21.6, z, 5.3, 1.35, 5.3, 1.2)); d = S.join(d, S.rod(x, y, z, 0, 23.5, -0.5, 4.2, 28.4, 0, 3.8, 0.9), 0.3); return Math.min(d, S.ball(x - 5.4, y - 26.6, z, 1.5), S.rod(x, y, z, 4.2, 28.4, 0, 5.4, 26.6, 0, 0.8)); }, [-8, -0.8, -8], [8, 30.2, 8], 0.5, (x, y, z, c) => { if (y < 16.4) c.set(['#c9a8ff', '#fff0fa', '#a274ff', '#ffd1ec'][clamp(Math.round((y - 2.4) / 3.9), 0, 3)]); else if (S.ball(x - 5.4, y - 26.6, z, 1.5) < 0.25) c.set('#ffffff'); else if (Math.abs(y - 21.6) < 1.5 && Math.hypot(x, z) > 4.85) c.set('#3a12a0'); else c.set(y > 22.8 ? '#6a2be8' : '#ffb79a'); });
    mesh(nap, windowed(mats.plastic, { cell: [1.1, 1.3], to: 15.4, lit: 0.42, key: 'nap' }), 0, 0, 0, seats[0]);
    const snore = mesh(new THREE.SphereGeometry(1, 20, 14), mats.glass, 1.4, 19, 6.2, seats[0]);
    const can = weld([[new THREE.LatheGeometry([[0, 0], [5, 0], [5.6, 0.5], [5.6, 15.5], [5.2, 16.4], [3.6, 18.2], [3.4, 19.2], [3.4, 19.21]].map((a) => new THREE.Vector2(...a)), 36), '#eafcff'], [new THREE.CylinderGeometry(3.1, 3.3, 3.4, 28).translate(0, 20.8, 0), '#ff2f8e'], [new THREE.BoxGeometry(1.3, 1.1, 2.4).translate(0, 21.6, 3.2), '#ff2f8e'], [new THREE.CylinderGeometry(2.4, 3.1, 0.9, 28).translate(0, 22.9, 0), '#ff7ab8'], [new THREE.TorusGeometry(5.6, 0.4, 8, 36).rotateX(Math.PI / 2).translate(0, 0.9, 0), '#ff2f8e'], [new THREE.TorusGeometry(5.3, 0.4, 8, 36).rotateX(Math.PI / 2).translate(0, 16.1, 0), '#ff2f8e']]);
    mesh(can, windowed(mats.plastic, { cell: [1.1, 1.3], from: 1.6, to: 15, lit: 0.4, col: '#6fe0ff', alt: '#ff7ab8', key: 'can' }), 0, 0, 0, seats[1]);
    const lung = sculpt((x, y, z) => S.join(S.join(S.egg(x - 1.2, y + 1.6, z, 1.9, 3, 1.5), S.egg(x - 0.7, y - 1.4, z, 1.3, 2.5, 1.2), 1.6), S.rod(x, y, z, 0.2, 1.4, 0, -1.4, 4.2, 0, 0.42, 0.55), 0.6), [-2.6, -5.4, -2], [3.8, 5.2, 2], 0.3, (x, y, z, c) => c.set(y > 2.6 ? '#ffb0d0' : '#ff4a90'));
    const lungs = [1, -1].map((s) => { const l = mesh(lung, mats.plastic, s * 1.35, 9.6, 6.3, seats[1]); l.scale.x = s; return l; });
    mesh(weld([[sculpt((x, y, z) => S.join(S.box(x, y - 11.8, z, 5.9, 11.8, 1.5, 1.2), S.box(x, y - 0.6, z, 6.4, 0.9, 4, 0.8), 1.4), [-7, -0.8, -4.8], [7, 24.4, 4.8], 0.55, (x, y, z, c) => c.set(y < 1.3 ? '#ff2f4a' : '#1c0d26')), null], [new THREE.BoxGeometry(2.6, 0.35, 0.2).translate(0, 22.4, 1.55), '#ff2f4a']]), windowed(mats.plastic, { cell: [1, 1.2], from: 2, to: 22, col: '#ff4a5a', key: 'slab' }), 0, 0, 0, seats[2]);
    const doomB = feed(10.2, 19.4); doomB.position.set(0, 12, 1.62); seats[2].add(doomB);
    const thumb = mesh(sculpt((x, y, z) => S.join(S.rod(x, y, z, 0, 0, 0, 3.4, -4.6, 2.2, 1.5, 1.9), S.rod(x, y, z, 3.4, -4.6, 2.2, 8.4, -7.6, 1.2, 1.9, 2.3), 1), [-2, -11, -2.2], [11.4, 2, 4.8], 0.4, (x, y, z, c) => c.set(z > 0.55 - y * 0.35 && y > -1.6 && Math.abs(x - 0.1) < 1.1 ? '#ffe0ea' : '#ff9d78')), mats.plastic, 1, 12, 3.6, seats[2]);
    const bear = sculpt((x, y, z) => { const X = Math.abs(x); let d = S.egg(x, y - 7.4, z, 6.2, 7.4, 5.4); d = S.join(d, S.egg(x, y - 17.8, z, 5.4, 4.9, 4.7), 0.7); d = S.join(d, S.ball(X - 4.3, y - 22, z, 1.9), 0.4); d = S.join(d, S.egg(x, y - 16.6, z - 4.2, 2.3, 1.7, 1.5), 0.4); d = S.join(d, S.rod(X, y, z, 5, 11.6, 0.6, 6.6, 6.6, 3.8, 1.8, 2), 0.5); return S.join(d, S.rod(X, y, z, 3.6, 1.9, 2.6, 4.7, 2.2, 6, 2, 2.2), 0.4); }, [-9.2, -0.8, -6], [9.2, 24.6, 9], 0.5, (x, y, z, c) => { const X = Math.abs(x); if (S.egg(x, y - 17.5, z - 5.7, 0.95, 0.62, 0.7) < 0.16 || Math.hypot(X - 1.9, (y - 18.6) * 1) < 0.62 && z > 3) c.set('#1a0b2e'); else if (S.egg(x, y - 16.6, z - 4.2, 2.3, 1.7, 1.5) < 0.12 || S.egg(x, y - 7.6, z - 3.2, 3.9, 4.6, 2.6) < 0.1 && z > 3 || S.ball(X - 4.3, y - 22, z - 1, 1.4) < 0.1) c.set('#ffd9ea'); else if (z > 7.4 && y < 4.4) c.set('#ffd9ea'); else c.set('#ff5a9e'); });
    mesh(bear, windowed(mats.plastic, { cell: [1.15, 1.35], from: 2.5, to: 13, lit: 0.32, key: 'bear' }), 0, 0, 0, seats[3]);
    const label = (i, w, h, y, z, a, b, bg, fg, ry = 0) => { const s = sign(w, h, (x, W, H) => { x.fillStyle = bg; x.beginPath(); x.roundRect(3, 3, W - 6, H - 6, 18); x.fill(); x.lineWidth = 6; x.strokeStyle = fg; x.stroke(); word(x, a, W / 2, H * (b ? 0.38 : 0.52), W * 0.86, H * (b ? 0.48 : 0.7), fg); if (b) word(x, b, W / 2, H * 0.78, W * 0.84, H * 0.22, fg); }, { px: 44, transparent: true, glow: 1.5 }); s.position.set(0, y, z); s.rotation.x = ry; seats[i].add(s); };
    label(0, 9.6, 3.8, 9.8, 6.6, 'nappr', 'SLEEP, FROM $9/NIGHT', '#2a0f78', '#ffffff'); label(1, 9, 3, 3.4, 6.1, 'BREATHE+', 'NOW WITH OXYGEN', '#ffffff', '#e8187a'); label(2, 10.6, 2.6, 0.9, 4.4, 'DOOMSCROLL', '', '#1c0410', '#ff4a5a'); label(3, 7.6, 3.6, 7.8, 6.1, 'HUGCORP', 'HUGS $4/SEC', '#fff6d8', '#c01060');

    // ---- The hand that has been under all of it
    const seg = (x, y, z, i) => S.join(S.rod(x, y, z, KX[i], -31, 0, mix(KX[i], FX[i], 0.55), -15, 0.8, 5.1, 4.7), S.rod(x, y, z, mix(KX[i], FX[i], 0.55), -15, 0.8, FX[i], -4.2, 0, 4.7, 4.6), 1.5);
    const handG = sculpt((x, y, z) => { let d = S.box(x + 0.5, y + 43, z, 22, 14, 6.6, 6.4); for (let i = 0; i < 4; i++) d = S.join(d, seg(x, y, z, i), i ? 2.2 : 2.2); d = S.join(d, S.join(S.rod(x, y, z, 14, -52, 2, 30, -42, 5, 8, 6), S.rod(x, y, z, 30, -42, 5, 37, -29, 6, 5.6, 4.9), 2), 5); d = S.join(d, S.rod(x, y, z, 0, -54, 0, 0, -72, 0, 14, 12.5), 5);
      d = S.cut(d, S.rod(x, y, z, -18, -40, 9.4, 14, -38, 9.6, 2.2), 2); return S.cut(d, S.rod(x, y, z, 16, -34, 9.8, 6, -54, 10.2, 2.4), 2); }, [-38, -74, -15], [45, 2, 15], low ? 1.7 : 1.25);
    { const p = handG.attributes.position, a = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); let b = 0, bd = 1e9; for (let k = 0; k < 4; k++) { const u = clamp((y + 31) / 27), d = Math.abs(x - mix(KX[k], FX[k], u)); if (d < bd) { bd = d; b = k; } } if (x > 26 && y < -20 && p.getZ(i) > 1) continue; a[i * 4 + b] = ease.io((y + 33) / 16); } handG.setAttribute('fw', new THREE.BufferAttribute(a, 4)); }
    const press = { value: new THREE.Vector4() }, handM = mats.gold.clone(); handM.userData = {}; handM.roughness = 0.24; handM.onBeforeCompile = (s, r) => { mats.gold.onBeforeCompile(s, r); s.uniforms.press = press; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 fw; uniform vec4 press;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += dot(fw, press); transformed.z += dot(fw, press) * -.35;'); }; handM.customProgramCacheKey = () => 'giant-hand';
    const giant = mesh(handG, handM, 0, 0, 0, hand); giant.frustumCulled = false;
    mesh(weld([[new THREE.CylinderGeometry(16.4, 16.4, 9, 40).translate(0, -69, 0), '#fff6ea'], [new THREE.TorusGeometry(16.4, 0.9, 8, 40).rotateX(Math.PI / 2).translate(0, -64.6, 0), '#fff6ea'], [new THREE.CylinderGeometry(19, 21, 40, 40).translate(0, -92, 0), '#3a0f5c'], [new THREE.SphereGeometry(2.6, 20, 12).scale(1, 1, 0.5).translate(0, -69, 16.8), '#b8ff2e']]), mats.plastic, 0, 0, 0, hand);
    const rings = FX.map((x, i) => mesh(new THREE.TorusGeometry(5.3, 0.75, 10, 32).rotateX(Math.PI / 2), mats.chrome, 0, -1.2, 0, seats[i]));
    const boards = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), windowed(mats.gold, { cell: [0.3, 0.3], key: 'chunk' }), low ? 50 : 100); boards.frustumCulled = false; scene.add(boards);
    const dust = smog(Array.from({ length: 12 }, (_, i) => [(rnd(i, 21) - 0.5) * 70, 0, -22 + rnd(i, 22) * 16, 22 + rnd(i, 23) * 14, 0.8]), { top: '#ffd9a0', low: '#d13a5a' }); scene.add(dust);

    // ---- The owner
    const tower = ctx.assets.glb('tower'), hq = new THREE.Group(); hq.position.set(0, -2, -100); scene.add(hq); const bx = new THREE.Box3().setFromObject(tower);
    if (tower.userData.standIn || bx.isEmpty()) { const n = 24, im = new THREE.InstancedMesh(bar, bars.material, n); im.frustumCulled = false; for (let i = 0; i < n; i++) { const g = 4.6 - i * 0.14; O.position.set(Math.sin(i * 0.5) * 1.2, i * 6.6, 0); O.rotation.set(0, i * 0.11, 0); O.scale.set(g, 2.15, g * 1.5); O.updateMatrix(); im.setMatrixAt(i, O.matrix); } hq.add(im); }
    else { const s = 165 / (bx.max.y - bx.min.y); tower.scale.setScalar(s); tower.position.set(0, -bx.min.y * s, 0); tower.traverse((m) => { if (m.isMesh && m.name === 'windows') { m.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.6), fog: false }); } }); hq.add(tower); }
    const hqSign = sign(46, 9, (x, w, h) => { x.fillStyle = 'rgba(26,11,46,.9)'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 30); x.fill(); word(x, 'OMNIGORGE', w / 2, h * 0.54, w * 0.88, h * 0.76, '#ffd23a'); }, { px: 16, transparent: true, glow: 2.2 }); hqSign.material.fog = false; hqSign.position.set(0, 118, 24); hq.add(hqSign);

    // ---- Coins: a curtain we tear through, then a drizzle that never quite stops
    const near = coinRain(mats.gold, { count: low ? 90 : 190, box: [26, 30, 34], speed: 13, size: 2.1 }), far = coinRain(mats.gold, { count: low ? 60 : 130, box: [120, 90, 90], speed: 16, size: 1.5 }); scene.add(near, far);
    const key = new THREE.DirectionalLight('#ffb060', 2.2); key.position.set(2, 8, -20); scene.add(key);
    const E = ease, uS = sun.material.uniforms, dirS = new THREE.Vector3();

    return {
      scene, camera,
      update(t) {
        const tall = ctx.portrait(), quake = E.seg(t, 15.3, 15.7) * (1 - E.seg(t, 17.3, 18.6)), slap = Math.max(0, 1 - Math.abs(t - 6.6) / 0.35) * (t > 6.55 ? 1 : 0), slap2 = t > 7.35 ? Math.max(0, 1 - (t - 7.35) / 0.3) : 0;
        (tall ? cam.t : cam.w)(t, o); aim(camera, o, t, 0.22 + quake * 1.5 + (slap + slap2) * 0.9);
        sky.mesh.position.copy(camera.position); sky.update(t); city.userData.update(t); ground.material.uniforms.t.value = t; cars.userData.update(t); fog.userData.update(t);

        // The Market looks upon the nothing; is pleased; gets priced
        const az = 0.02 + 0.2 * E.io(E.seg(t, 9, 13)); dirS.set(az, tall ? 0.235 : 0.235, -1).normalize(); sunG.position.copy(camera.position).addScaledVector(dirS, 270); sunG.quaternion.copy(camera.quaternion); sunG.rotateZ(-o[7]);
        const blink = Math.max(0, 1 - Math.abs(t - 4.95) / 0.13) + Math.max(0, 1 - Math.abs(t - 19) / 0.13), good = E.io(E.seg(t, 3.7, 4.2)) * (1 - E.io(E.seg(t, 6.3, 6.5)));
        uS.t.value = t; uS.open.value = Math.max(0.03, E.back(E.seg(t, 1.5, 2.3)) * (1 - 0.42 * good) * (1 - blink)) + 0.25 * E.out(E.seg(t, 6.55, 6.7)) * (1 - E.seg(t, 9, 10)); uS.hurt.value = E.seg(t, 6.55, 6.8); uS.pup.value = 1 - 0.45 * E.out(E.seg(t, 6.55, 6.75)) * (1 - E.seg(t, 9, 11));
        const lx = t < 6.6 ? Math.sin(t * 1.9) * 0.55 * (1 - good) : mix(0.1, -0.9, E.seg(t, 9, 14)), ly = t < 6.6 ? -0.45 : t < 9 ? -0.7 : mix(-0.6, t > 19 ? 0.4 : -0.3, E.seg(t, 9, 14)); uS.look.value.set(lx, ly);
        const sq = Math.exp(-Math.max(0, t - 6.55) * 4) * Math.sin(Math.max(0, t - 6.55) * 26) * 0.12, sq2 = Math.exp(-Math.max(0, t - 7.35) * 5) * Math.sin(Math.max(0, t - 7.35) * 28) * 0.08; sun.scale.set(1 + sq + sq2, 1 - sq - sq2, 1);
        tag.visible = t > 6.25 && t < 12; if (tag.visible) { const k = E.in(E.seg(t, 6.25, 6.55)); tag.position.set(mix(60, 5, k), mix(80, -25, k), mix(90, 6, k)); tag.scale.setScalar((mix(2.6, 1, k) * (1 - sq * 0.8)) * (tall ? 0.86 : 1.05)); tag.rotation.set(0, 0, mix(1.4, -0.11, k) + sq * 0.6 + drift(t, 3) * 0.02); }
        hike.visible = t > 7.1 && t < 12; if (hike.visible) { const k = E.in(E.seg(t, 7.1, 7.35)); hike.position.set(mix(-70, tall ? 9 : 15, k), mix(-20, -32, k), mix(110, 12, k)); hike.scale.setScalar((mix(3, 0.95, k) + sq2) * (tall ? 0.82 : 1)); hike.rotation.set(0, 0, mix(-2, 0.17, k) - sq2); }

        // Billboards and airships
        zzz.userData.u.frame.value = t > 3.15 && t < 5.2 && (t % 0.9) < 0.72 ? 1 : 0; doomA.userData.u.frame.value = -(Math.floor(t * 1.4) + E.io(clamp((t * 1.4 % 1) * 1.6))) / 6; doomB.userData.u.frame.value = -(Math.floor(t * 1.7) + E.io(clamp((t * 1.7 % 1) * 1.6))) / 6;
        const breath = 0.5 + 0.5 * Math.sin(t * 2.4);
        if (t < 9) { air.position.set(mix(46, -30, E.seg(t, 1.8, 6.2)), 38 + drift(t * 0.5) * 1, 88); air.rotation.set(0.05, Math.PI * 1.0 + 0.1, 0.06); air.children[1].position.z = -4; air.children[1].rotation.y = Math.PI; } else { air.position.set(mix(-46, -22, E.seg(t, 15, 22)), mix(48, 66, E.seg(t, 15, 22)), 0); air.rotation.set(0.05, 0.25, 0.05); air.children[1].position.z = 4; air.children[1].rotation.y = 0; }
        air.children[0].scale.set(1, 1 + breath * 0.1, 1 + breath * 0.1);
        const bite = 10.35, go = E.seg(t, 7.8, bite - 0.05); mom.visible = maw.visible = t < 12.1; if (maw.visible) { const a = 0.75, dist = mix(46, 1.5, go * (0.65 + 0.35 * go)); mom.position.set(maw.position.x + Math.sin(a) * dist + (1 - go) * 9, 21 + Math.sin(t * 2.2) * 0.4, maw.position.z + Math.cos(a) * dist * 0.55); mom.rotation.set(0, Math.PI + 0.35 + 0.35 * go, 0.05 * Math.sin(t * 3)); mom.children[1].position.z = -4.05; mom.children[1].rotation.y = Math.PI; mom.scale.setScalar(t > bite ? Math.max(0.01, 1 - (t - bite) * 6) : 0.78);
          const chew = t > bite ? Math.abs(Math.sin((t - bite) * 9)) * 0.22 * Math.exp(-(t - bite) * 0.6) : 0, op = t < bite ? 0.42 + 0.28 * E.io(E.seg(t, 9.2, 10.1)) : 0; const shut = t > bite - 0.09 ? 1 - E.seg(t, bite - 0.09, bite) : 1; const a2 = op * shut + chew; jaws[0].rotation.x = -a2; jaws[1].rotation.x = a2 * 0.8; jaws[0].position.y = 1.3; jaws[1].position.y = -1.3; const b = t > bite ? Math.exp(-(t - bite) * 5) * 0.16 : 0; maw.scale.set(1 + b, 1 - b, 1 + b); }

        // The hand: up it comes, then it drums its fingers, because it is waiting for you
        const up = E.back(E.seg(t, 15.5, 17.3)), y = 50 * up; hand.position.y = y - (1 - E.seg(t, 15.4, 15.6)) * 0; hand.rotation.z = drift(t * 0.6, 4) * 0.012 * up + quake * Math.sin(t * 38) * 0.004; giant.visible = t > 15.3; for (const r of rings) r.visible = t > 15.3;
        for (let i = 0; i < 4; i++) { let p = 0; for (let n = 0; n < 4; n++) { const q = t - (17.75 + n * 0.98 + (3 - i) * 0.13); if (q > 0 && q < 0.42) p = Math.sin((q / 0.42) * Math.PI); } const pr = p * 6.5; press.value.setComponent(i, pr); const s = seats[i], hop = 1 + 0.06 * Math.max(0, Math.sin((t - 12.0 - i * 0.85) * 7)) * Math.exp(-Math.abs(t - 12.3 - i * 0.85) * 3); s.position.set(FX[i], pr, -pr * 0.35); s.rotation.set(0, quake * 0.03 * Math.sin(t * 31 + i), (quake * Math.sin(t * 23 + i * 2) * 0.03)); s.scale.set(2 - hop, hop, 2 - hop); }
        const sn = (t * 0.55) % 1; snore.scale.setScalar(0.3 + 2.2 * E.io(sn < 0.9 ? sn / 0.9 : (1 - sn) * 10)); snore.position.set(1.2 + sn, 18.6 + sn * 0.6, 6 + sn * 1.4); lungs.forEach((l, i) => l.scale.set((i ? -1 : 1) * (0.86 + breath * 0.32), 0.9 + breath * 0.24, 0.9 + breath * 0.5));
        thumb.position.y = 9.5 + 7 * E.io(clamp((t * 1.7 % 1) * 1.6)); thumb.position.z = 3.4 + 1.6 * E.seg((t * 1.7) % 1, 0.62, 0.8);
        const q = t - 15.55; boards.visible = q > 0 && q < 4; if (boards.visible) for (let i = 0; i < boards.count; i++) { const a = rnd(i, 1) * 6.283, v = 6 + rnd(i, 2) * 26, d = 6 + rnd(i, 3) * 26, u = 22 + rnd(i, 4) * 36, k = Math.max(0, q - rnd(i, 6) * 0.7); O.position.set(Math.cos(a) * (d + v * k), Math.max(-6, -3 + u * k - 21 * k * k), PALM + Math.sin(a) * (d * 0.6 + v * k)); O.rotation.set(k * 4 + i, k * 3 * rnd(i, 7), i); O.scale.setScalar(0.8 + rnd(i, 5) * 2.6); O.updateMatrix(); boards.setMatrixAt(i, O.matrix); } boards.instanceMatrix.needsUpdate = boards.visible;
        dust.visible = t > 15.3; dust.userData.update(t); dust.position.y = 3 + 7 * E.out(E.seg(t, 15.4, 17)); dust.scale.setScalar(1 + 0.4 * E.out(E.seg(t, 15.4, 18)));

        near.visible = t < 3.4; if (near.visible) { near.position.set(o[0], o[1] + 30 * E.in(E.seg(t, 0.9, 2.6)), o[2] - 13); near.userData.update(t); } far.visible = t < 6 || t > 16.8; if (far.visible) { far.position.set(o[0] * 0.5, t < 6 ? o[1] + 30 * E.seg(t, 2, 6) : 60, t < 6 ? o[2] - 60 : -20); far.userData.update(t); }
        gfx.fx.exposure = 1 + 0.9 * (1 - E.out(E.seg(t, 0, 1.2))); gfx.fx.warp = 0.7 * (1 - E.seg(t, 0, 1)) + 0.5 * quake * up + 1.6 * E.in(E.seg(t, 20.8, 22)); gfx.fx.ca = (slap + slap2) * 0.006 + quake * 0.003; gfx.fx.flash = Math.max(t > 6.55 && t < 6.62 ? 0.35 : 0, t > 7.35 && t < 7.41 ? 0.3 : 0);
        const B = ctx.beat, sfx = (n) => () => ctx.audio.sfx(n); B('burst', t, 0.05, sfx('coin')); B('fly', t, 1.4, sfx('whoosh')); B('tag', t, 6.55, sfx('slam')); B('hike', t, 7.35, sfx('stamp')); B('bite', t, bite, sfx('bite')); B('whip', t, 11.5, sfx('whoosh')); for (let i = 0; i < 4; i++) B(`co${i}`, t, 12.2 + i * 0.85, sfx('ding')); B('rise', t, 15.5, sfx('slam')); for (let n = 0; n < 3; n++) B(`drum${n}`, t, 18 + n * 0.98, sfx('tick'));
      },
      dispose() { sky.dispose(); },
    };
  },
};
