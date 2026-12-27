// Nothing. Then a coin. Then the bill.
import { coinGeometry, coinRain, sign, ease } from '../../gfx/props.js';

export default {
  id: 's01-coin', dur: 20, grade: 'void', enter: 'cut', assets: [],
  build(ctx) {
    const { THREE, mats, gfx } = ctx;
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#020006'); scene.environment = ctx.env('gold');
    const camera = new THREE.PerspectiveCamera(32, 1, 0.02, 60);
    const spin = new THREE.Group(), coin = new THREE.Mesh(coinGeometry(), mats.gold.clone()); coin.material.onBeforeCompile = mats.gold.onBeforeCompile; coin.material.customProgramCacheKey = mats.gold.customProgramCacheKey;
    coin.rotation.x = Math.PI / 2; spin.add(coin); scene.add(spin);
    // A black mirror: the reflection is a second coin seen through dark water
    const twin = new THREE.Group(), tCoin = new THREE.Mesh(coinGeometry(), coin.material); tCoin.rotation.x = Math.PI / 2; twin.add(tCoin); twin.scale.y = -1; scene.add(twin);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShaderMaterial({ transparent: true, uniforms: { t: { value: 0 }, hit: { value: 0 } },
      vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position,1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 p; uniform float t, hit; void main(){ float r = length(p.xz); float k = hit > 0. ? sin(r * 16. - hit * 13.) * exp(-r * .7) * exp(-hit * .55) * smoothstep(hit * 1.6 + .2, hit * 1.6 - .5, r) : 0.;
        float fr = pow(1. - abs(normalize(cameraPosition - p).y), 3.); vec3 oil = .5 + .5 * cos(vec3(0.,2.1,4.2) + r * 1.4 - t * .5 + k * 3.);
        gl_FragColor = vec4(vec3(.004,.0,.012) + oil * max(k, 0.) * vec3(1.2,.8,1.4) + oil * fr * .05 * exp(-r * .25), .8 - k * .2); }` }));
    water.rotation.x = -Math.PI / 2; water.renderOrder = 2; scene.add(water);
    const rain = coinRain(mats.gold, { count: gfx.quality.name === 'low' ? 110 : 240, box: [7, 9, 7], speed: 3.4, size: 0.34 }); rain.visible = false; scene.add(rain);
    const tag = sign(0.62, 0.34, (x, w, h) => {
      x.fillStyle = '#fff3d0'; x.strokeStyle = '#1a0b2e'; x.lineWidth = 7; x.lineJoin = 'round'; x.beginPath(); x.moveTo(34, 5); x.lineTo(w - 5, 5); x.lineTo(w - 5, h - 5); x.lineTo(34, h - 5); x.lineTo(6, h / 2); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.arc(32, h / 2, 6, 0, 7); x.fillStyle = '#1a0b2e'; x.fill(); x.font = `900 ${h * 0.4}px "Arial Black", sans-serif`; x.textAlign = 'center'; x.fillText('$9.99', w * 0.56, h * 0.5); x.fillStyle = '#e0106a'; x.font = `800 ${h * 0.2}px Arial`; x.fillText('PER NOTHING', w * 0.56, h * 0.8);
    }, { px: 420, transparent: true }); tag.visible = false; scene.add(tag);
    const key = new THREE.DirectionalLight('#ffe9c0', 3); key.position.set(1, 3, 2); scene.add(key, new THREE.DirectionalLight('#ff2f9e', 3).translateX(-3));

    return {
      scene, camera,
      update(t) {
        const P = ctx.portrait(), fall = ease.in(ease.seg(t, 1.6, 4.2)), hitT = t - 4.2;
        // Falls out of nowhere, slaps the black water, bounces up, hangs there spinning
        const y = hitT < 0 ? 5.5 - 5 * fall : 0.5 + Math.abs(Math.sin(Math.min(hitT, 2.2) * 2.15)) * 0.75 * Math.exp(-hitT * 1.1) + 0.32 * ease.io(ease.seg(hitT, 1.6, 4)) + 0.03 * Math.sin(t * 1.3);
        spin.position.y = y; spin.rotation.y = hitT < 0 ? t * 9 : 13 * (1 - Math.exp(-hitT * 0.8)) + hitT * 0.55; spin.rotation.z = 0.14 * Math.exp(-Math.max(hitT, 0) * 0.5);
        twin.position.y = -y; twin.rotation.y = spin.rotation.y; twin.rotation.z = -spin.rotation.z;
        water.material.uniforms.t.value = t; water.material.uniforms.hit.value = Math.max(0, hitT);
        // Macro push-in, then a hard pull when the price tag lands
        const push = ease.io(ease.seg(t, 4.5, 11.2)), pull = ease.out(ease.seg(t, 11.7, 13)), end = ease.in(ease.seg(t, 16, 20));
        const d = (3.4 - 1.95 * push + 2.0 * pull - 3.3 * end) * (P ? 1.45 : 1), a = 0.5 - t * 0.045;
        camera.position.set(Math.sin(a) * d, 0.62 + 0.55 * (1 - push) + 0.25 * pull, Math.cos(a) * d); camera.lookAt(0, 0.8 - 0.1 * pull + 0.25 * (1 - push) * (hitT < 0 ? 1 : 0), 0);
        tag.visible = t > 11.6; const k = ease.back(ease.seg(t, 11.6, 12.1)); tag.scale.setScalar(Math.max(0.001, k));
        const right = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)); tag.position.set(0, y - 0.36, 0).addScaledVector(right, P ? 0.3 : 0.62).add(new THREE.Vector3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.35)); tag.quaternion.copy(camera.quaternion); tag.rotateZ(-0.12 + Math.sin(t * 5) * 0.12 * Math.exp(-(t - 12) * 0.9));
        rain.visible = t > 14.2; rain.position.y = 9 - 9 * ease.io(ease.seg(t, 14.2, 15.4)); rain.userData.update(t);
        if (t > 4.18 && t < 4.35) gfx.fx.flash = 0.18; gfx.fx.warp = end * 2.2; gfx.fx.exposure = 0.95 + end * 1.6;
        ctx.beat('coin-hit', t, 4.2, () => ctx.audio.sfx('coin')); ctx.beat('tag', t, 11.6, () => ctx.audio.sfx('stamp')); ctx.beat('rain', t, 14.3, () => ctx.audio.sfx('coin'));
      },
    };
  },
};
