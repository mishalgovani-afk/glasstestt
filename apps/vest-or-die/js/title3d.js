// Title screen: the Tower, an acid sunset, and a logo that can't hold its shape in this heat.
import * as THREE from 'three';
import { disposeScene } from './gfx/gfx.js';
import { createSky, lightRig } from './gfx/env.js';
import { coinRain, skyline } from './gfx/props.js';

export const TITLE_ASSETS = ['logo', 'tower'];
export function createTitle(ctx) {
  const { gfx, assets, mats } = ctx, scene = new THREE.Scene(); scene.environment = ctx.env('gold');
  const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 700);
  const info = assets.artInfo('sky-title'), sky = createSky(gfx, 'sunset', { art: info.file ? assets.art('sky-title') : null }); scene.add(sky.mesh);
  const city = skyline({ count: 380, inner: 40, haze: 0.55, fog: '#c02a6a', maxZ: 26 }); city.position.set(0, -14, -60); scene.add(city);
  const tower = assets.glb('tower'); tower.position.set(0, -17, -96); scene.add(tower);
  tower.traverse((o) => { // dusk behind the logo: a violet silhouette with a few warm windows
    if (!o.isMesh) return;
    if (/^windows/.test(o.name) || o.parent?.name === 'windows') o.material = new THREE.MeshBasicMaterial({ color: '#c8407a' });
    else if (o.material.name === 'baked') { const src = o.material; o.material = src.clone(); o.material.userData.shared = false; o.material.onBeforeCompile = src.onBeforeCompile; o.material.customProgramCacheKey = src.customProgramCacheKey; o.material.color.set('#8a4a9a'); }
  });
  const logo = assets.glb('logo'), hold = new THREE.Group(); hold.add(logo); scene.add(hold);
  const uni = { t: { value: 0 }, melt: { value: 0 } }; const box = new THREE.Box3().setFromObject(logo), size = box.getSize(new THREE.Vector3()); box.getCenter(logo.position).multiplyScalar(-1);
  logo.traverse((o) => { if (!o.isMesh) return; const src = mats.gold, m = src.clone(); m.roughness = 0.16; m.userData = {};
    m.onBeforeCompile = (s, r) => { src.onBeforeCompile(s, r); s.uniforms.uT = uni.t; s.uniforms.uM = uni.melt; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT, uM;')
      .replace('#include <project_vertex>', `{ vec4 wp = modelMatrix * vec4(transformed, 1.); float d = sin(wp.x * 5.1 + 1.3) * .5 + sin(wp.x * 11.7) * .3 + .5; vec3 off = vec3(sin(wp.y * 3. + uT * 1.3) * .022, -max(d, 0.) * uM * .34 + sin(wp.x * 2.4 + uT * 1.7) * .03, sin(wp.x * 3. + uT) * .03);
        transformed += (inverse(modelMatrix) * vec4(off, 0.)).xyz; }\n#include <project_vertex>`); };
    m.customProgramCacheKey = () => 'logo'; o.material = m; });
  lightRig(gfx, scene, 'sunset', [0, 0, 0]);
  const rain = coinRain(mats.gold, { count: gfx.quality.name === 'low' ? 50 : 110, box: [16, 16, 10], speed: 0.9, size: 0.3 }); rain.position.z = -7; scene.add(rain);
  let px = 0, py = 0, sx = 0, sy = 0; const mv = (e) => { px = (e.clientX / innerWidth - 0.5) * 2; py = (e.clientY / innerHeight - 0.5) * 2; }; addEventListener('pointermove', mv, { passive: true });
  // On short phones, keep the logo between sound and Clock In. Measure
  // the settled layout, not the animated button transforms.
  const span = 14 * Math.tan(21 * Math.PI / 180);
  let maxFit = Infinity, logoY = 1.15, controls, observer;
  function fitControls() {
    const sound = document.querySelector('.title .snd');
    maxFit = Infinity; logoY = 1.15;
    if (!sound || !controls || !gfx.portrait()) return;
    const h = controls.parentElement.clientHeight;
    const top = sound.offsetTop + sound.offsetHeight + 14, bottom = controls.offsetTop - 18;
    if (!h || bottom <= top) return;
    const center = h * (0.5 - (logoY - 0.35) / span);
    const half = 0.45 * gfx.aspect * h * size.y / size.x;
    if (center - half >= top - 14 && center + half <= controls.offsetTop) return;
    maxFit = (bottom - top) * span / (h * size.y);
    logoY = 0.35 + (0.5 - (top + bottom) / (2 * h)) * span;
  }
  let t = 0, out = 0, leaving = false;
  return {
    scene, camera,
    enter() { gfx.resetFx(); gfx.grade('title'); leaving = false; out = 0; },
    leave() { observer?.disconnect(); leaving = true; return new Promise((r) => setTimeout(r, 650)); },
    frame(dt, raw) {
      t += dt; if (leaving) out = Math.min(1, out + dt / 0.65); sx += (px - sx) * dt * 3; sy += (py - sy) * dt * 3;
      if (!controls && !leaving) {
        controls = document.querySelector('.title .cta');
        if (controls) {
          fitControls();
          observer = new ResizeObserver(fitControls);
          observer.observe(controls); observer.observe(controls.parentElement);
        }
      }
      const P = gfx.portrait(), fit = P ? Math.min(maxFit, span * gfx.aspect * 0.9 / size.x) : Math.min(1.5, span * 0.72 / size.y);
      hold.scale.setScalar(fit * (1 + out * 0.6)); hold.position.set(sx * 0.12 - (P ? 0 : 2.69 * gfx.aspect * 0.4), (P ? logoY : 0.55) + Math.sin(t * 0.8) * 0.05, 0); hold.rotation.set(-0.06 + sy * 0.12, Math.sin(t * 0.45) * 0.16 + sx * 0.28, Math.sin(t * 0.6) * 0.02);
      uni.t.value = t; uni.melt.value = 0.35 + 0.35 * Math.sin(t * 0.5) + out * 4;
      camera.position.set(sx * 0.5, 0.1 - sy * 0.25, 7); camera.lookAt(0, 0.35, 0);
      city.userData.update(t); rain.userData.update(t); sky.update(t);
      gfx.fx.warp = 0.12 + out * 6; gfx.fx.fade = Math.max(out, 1 - t / 0.8, 0); gfx.fx.bloom = 1;
      gfx.render(scene, camera, t, raw); return true;
    },
    dispose() { observer?.disconnect(); removeEventListener('pointermove', mv); sky.dispose(); if (sky.texture) scene.remove(sky.mesh); disposeScene(scene); },
  };
}
