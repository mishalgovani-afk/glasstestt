// Three first-person glances. The company charges even for the snooze button.
import { ease, sign } from '../../gfx/props.js';

function label(c, str, x, y, px, ink, font = 'sans-serif') {
  c.font = `900 ${px}px ${font}`;
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  c.fillStyle = ink;
  c.fillText(str, x, y);
}

function display(c) {
  c.fillStyle = '#12091f';
  c.fillRect(0, 0, 1000, 400);
  const light = '#faff67';
  label(c, 'ALARM', 142, 66, 36, light);
  label(c, 'AM', 897, 222, 51, light);
  label(c, 'MON', 892, 278, 30, '#ff699b');
  c.shadowColor = '#bdff05'; c.shadowBlur = 20;
  // Six bevelled bars and a waist, with the inactive segments still visible.
  function bar(x, y, vertical, on) {
    c.save(); c.translate(x, y);
    if (vertical) c.rotate(Math.PI / 2);
    c.fillStyle = on ? light : '#322235';
    c.beginPath();
    c.moveTo(-55, 0); c.lineTo(-39, -15); c.lineTo(39, -15);
    c.lineTo(55, 0); c.lineTo(39, 15); c.lineTo(-39, 15);
    c.closePath(); c.fill(); c.restore();
  }
  c.transform(1, 0, -.09, 1, 25, 0);
  for (const [x, n] of [[299, 8], [566, 5], [744, 9]]) {
    for (const y of [79, 199, 319]) bar(x, y, false, true);
    bar(x - 60, 139, true, true); bar(x + 60, 139, true, n !== 5);
    bar(x - 60, 259, true, n === 8); bar(x + 60, 259, true, true);
  }
  c.fillStyle = light;
  for (const y of [139, 259]) c.fillRect(416, y - 18, 36, 36);
  c.shadowBlur = 0;
  c.fillStyle = '#ff3468';
  c.beginPath(); c.arc(130, 215, 54, Math.PI, 2 * Math.PI);
  c.lineTo(200, 238); c.lineTo(60, 238); c.fill();
  c.beginPath(); c.arc(130, 244, 17, 0, Math.PI); c.fill();
  c.fillStyle = '#ffffff0c';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(580, 0); c.lineTo(0, 295); c.fill();
}

function badgePrint(c) {
  const ink = '#200d37', cream = '#fff3c9';
  c.fillStyle = cream; c.fillRect(0, 0, 900, 600);
  c.fillStyle = ink; c.fillRect(0, 0, 900, 130);
  label(c, 'OMNIGORGE', 192, 74, 46, cream);
  label(c, 'DAY  01', 749, 74, 47, '#dbff41', 'monospace');
  c.fillStyle = '#c5e142'; c.fillRect(46, 169, 251, 282);
  // The ID portrait is a fingerprint-free, perfectly interchangeable employee.
  c.fillStyle = ink;
  c.beginPath(); c.arc(171, 282, 75, 0, 7); c.fill();
  c.beginPath(); c.arc(171, 451, 105, Math.PI, 2 * Math.PI); c.fill();
  label(c, '?', 171, 289, 115, cream);
  label(c, 'INTERN', 581, 251, 125, ink);
  label(c, 'UNVESTED', 580, 391, 76, ink, 'monospace');
  c.fillStyle = ink;
  for (let x = 46; x < 569; x += 11) c.fillRect(x, 494, 2 + (x * 7) % 8, 60);
  label(c, '#00000001', 724, 529, 42, ink, 'monospace');
}

export default {
  id: 's08-you', dur: 18, grade: 'elevator', enter: 'cut', assets: ['logo'],
  build(ctx) {
    const { THREE: T, gfx, mats } = ctx;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(40, 1, .03, 50);
    scene.background = new T.Color('#04000b');
    scene.environment = ctx.env('gold');
    scene.add(camera);
    const key = new T.DirectionalLight('#ffe0af', 2.1), rim = new T.DirectionalLight('#ff197f', 4);
    key.position.set(-2, 4, 3); rim.position.set(3, 1, -1);
    scene.add(key, rim);

    function put(parent, obj, x = 0, y = 0, z = 0) {
      parent.add(obj); obj.position.set(x, y, z); return obj;
    }
    const solid = (color, metalness = .15) => new T.MeshStandardMaterial({ color, roughness: .32, metalness });
    const dark = solid('#240f36'), red = solid('#ec2159'), brass = mats.gold;
    const neon = new T.MeshBasicMaterial({ color: new T.Color(3, .04, .36) });
    const box = (p, m, w, h, d, ...pos) => put(p, new T.Mesh(new T.BoxGeometry(w, h, d), m), ...pos);
    function rounded(p, mat, w, h, d, r, bevel, ...pos) {
      const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
      for (const [i, a, b] of [[0, x, y], [1, -x, y], [2, -x, -y], [3, x, -y]])
        s.absarc(a, b, r, i * Math.PI / 2, (i + 1) * Math.PI / 2);
      const geo = new T.ExtrudeGeometry(s, { depth: d, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 5 });
      return put(p, new T.Mesh(geo, mat), ...pos);
    }

    const bedside = put(scene, new T.Group()), clock = put(bedside, new T.Group());
    box(bedside, dark, 24, 5, 7, 0, -3.39, 0);
    const shadow = sign(5, 2, (c, w, h) => {
      c.scale(w, h);
      const g = c.createRadialGradient(.5, .5, .16, .5, .5, .5);
      g.addColorStop(0, '#0c001b'); g.addColorStop(1, '#0c001b00');
      c.fillStyle = g; c.fillRect(0, 0, 1, 1);
    }, { transparent: true, px: 70 });
    put(bedside, shadow, 0, -.885, 0).rotation.x = -Math.PI / 2;
    for (const side of [-1, 1]) {
      box(clock, brass, .35, .3, .5, side * 1.02, -.74, 0).rotation.z = side * .25;
      for (let j = 0; j < 3; j++)
        box(bedside, neon, .06, 12, .1, side * (1.32 + j * .32), 0, -3).rotation.z = side * -.26;
    }
    rounded(clock, red, 2.73, 1.27, .6, .18, .11, 0, 0, -.36);
    rounded(clock, brass, 2.65, 1.15, .05, .14, .035, 0, 0, .34);
    rounded(clock, dark, 2.58, 1.08, .04, .13, .025, 0, 0, .4);
    const face = put(clock, sign(2.5, 1, display, { px: 400, glow: 1.65 }), 0, 0, .47);
    rounded(clock, dark, 1.43, .19, .38, .06, .032, 0, .798, -.19);
    put(clock, sign(1.27, .14, c => label(c, 'SNOOZE   $4.99', 254, 29, 44, '#ffda79'), { px: 400 }), 0, .797, .225);

    const id = put(scene, new T.Group());
    for (const side of [-1, 1]) {
      const strap = put(id, sign(.17, 5, (c, w, h) => {
        c.fillStyle = '#ba104d'; c.fillRect(0, 0, w, h);
        c.rotate(-Math.PI / 2);
        for (let i = 0; i < 6; i++) label(c, 'OMNIGORGE', -130 - i * 258, w / 2, 28, '#fff5c4');
      }, { px: 320 }), side * .98, 3.13, -.03);
      strap.rotation.z = -side * .4;
    }
    rounded(id, brass, 1.86, 1.26, .044, .067, .017, 0, 0, -.06);
    put(id, sign(1.8, 1.2, badgePrint, { px: 500 }), 0, 0, .004);
    put(id, new T.Mesh(new T.TorusGeometry(.104, .027, 9, 30), mats.chrome), 0, .71, .03);
    rounded(id, mats.chrome, .21, .22, .05, .04, .015, 0, .617, .04);
    const stamp = put(id, sign(1.5, .44, (c, w, h) => {
      c.fillStyle = '#ffebc8'; c.fillRect(0, 0, w, h);
      c.lineWidth = 14; c.strokeStyle = '#ce0036'; c.strokeRect(10, 10, w - 20, h - 20);
      label(c, 'UNPAID', w / 2, h * .54, 142, '#ce0036');
    }, { px: 450 }), -.09, .064, .016);
    stamp.rotation.z = .15;

    // Fluted brass jambs and an inset, two-piece chevron on the moving leaves.
    const lift = put(scene, new T.Group(), 0, 0, -1.8);
    const panel = solid('#4c2256', .65), wall = solid('#28133a', .52);
    const leaves = [-1, 1].map(side => {
      const leaf = put(lift, new T.Group());
      box(leaf, panel, 2.4, 5.3, .19, side * 1.2, 0, -.1);
      box(leaf, brass, .046, 5.3, .05, side * .05, 0, .01);
      for (let j = 0; j < 3; j++) {
        box(leaf, brass, 2.51, .055, .035, side * 1.15, .42 - j * .19, .026).rotation.z = -side * .46;
        box(leaf, brass, .04, 5.3, .05, side * (1.8 + j * .16), 0, .025);
      }
      box(lift, wall, 10, 14, .45, side * 7.4, 0, .15);
      for (let j = 0; j < 5; j++)
        box(lift, j === 2 ? neon : brass, .085, 12, .12, side * (2.5 + j * .16), 0, .4);
      return leaf;
    });
    box(lift, wall, 12, 5, .48, 0, 5.13, .12);
    box(lift, brass, 5, .088, .3, 0, 2.67, .31);
    box(lift, dark, 14, .2, 12, 0, -2.73, 0);
    rounded(lift, brass, 1.46, .66, .13, .12, .035, 0, 2.24, .11);
    const indicator = put(lift, sign(1.4, .6, c => {
      c.fillStyle = '#130920'; c.fillRect(0, 0, 560, 240);
      label(c, 'B7', 371, 128, 212, '#eeff69', 'monospace');
      c.fillStyle = '#ff376c'; c.beginPath(); c.moveTo(50, 160); c.lineTo(133, 63); c.lineTo(216, 160); c.fill();
    }, { px: 400, glow: 2 }), 0, 2.24, .29);

    const title = put(camera, new T.Group(), 0, 0, -3);
    const logo = ctx.assets.glb('logo'), bounds = new T.Box3().setFromObject(logo);
    const size = bounds.getSize(new T.Vector3());
    bounds.getCenter(logo.position).multiplyScalar(-1);
    logo.traverse(o => { if (o.isMesh) o.material = brass; });
    title.add(logo);
    const burst = put(camera, sign(10, 10, (c, w, h) => {
      c.fillStyle = '#200629'; c.fillRect(0, 0, w, h);
      c.translate(w / 2, h / 2);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, w / 4);
      g.addColorStop(0, '#ff197c'); g.addColorStop(1, '#24073200');
      c.fillStyle = g;
      for (let i = 0; i < 27; i++) {
        c.rotate(2 * Math.PI / 27); c.beginPath(); c.moveTo(0, 0);
        c.lineTo(w / 4, 0); c.lineTo(w / 4, 28); c.fill();
      }
    }, { transparent: true, px: 80 }), 0, 0, -3.8);
    burst.material.depthWrite = false;

    return {
      scene, camera,
      update(t) {
        const ramp = (a, b) => ease.io(ease.seg(t, a, b));
        const aspect = gfx.aspect, phone = ctx.portrait();
        const fit = (w, h) => Math.max(w / aspect, h) / (2 * Math.tan(Math.PI / 9));
        const ring = 1 - ramp(2.5, 3.45), punch = Math.exp(-Math.abs(t - 5.32) * 10);
        const arrival = ramp(7.5, 9.1), open = ramp(15.3, 16.9), walk = ramp(16, 18);
        const impact = Math.max(0, t - 12), shock = Math.exp(-impact * 7);
        const slam = ease.in(ease.seg(t, 11.66, 12)), exit = ease.in(ease.seg(t, 14.8, 15.65));
        bedside.visible = t < 3.54;
        clock.rotation.z = ring * Math.sin(t * 57) * .036;
        clock.position.y = ring * Math.abs(Math.sin(t * 37)) * .048;
        face.material.color.setScalar(1.55 + ring * .48 * Math.sin(t * 16));
        id.visible = !bedside.visible && t < 9.1;
        stamp.visible = t >= 5.32;
        id.position.set(.05 * Math.sin(t * 3), -.04 - arrival * 6 - punch * .04, -.1 * punch);
        id.rotation.set(-.07, .19 * Math.sin(3 * t), .13 * Math.sin(3.4 * t) - arrival * .5);
        lift.visible = !bedside.visible;
        indicator.material.color.setScalar(.04 + 1.96 * ramp(8.4, 9.2));
        leaves.forEach((o, i) => { o.position.x = (i ? 1 : -1) * 2.4 * open; });

        if (bedside.visible) {
          const pull = ramp(0, 3.54);
          camera.position.set(.85 - pull * 1.5, .53 + pull * .3, .5 + fit(3.36 + pull * .38, 2.52 + pull * .72));
          camera.lookAt(0, -.07, 0);
          camera.rotateZ(-.06 + pull * .1 + ramp(3.25, 3.54) * .38);
        } else {
          const liftView = fit(3.05, 5.9) - 1.8 - .83 * ramp(9.2, 11.8);
          const close = fit(2.43, 2.17) + .24 * Math.cos(t * 1.7);
          const distance = T.MathUtils.lerp(close, liftView, arrival);
          camera.position.set(.11 * Math.sin(2 * t), .065 * Math.sin(3 * t), T.MathUtils.lerp(distance, -1.68, walk));
          camera.lookAt(0, .19 * arrival + .29 * ramp(9, 11) - .48 * walk, -1.8 * arrival);
          camera.rotateZ(.16 * (1 - ramp(3.54, 4.1)) + punch * .06 + shock * .07 * Math.sin(impact * 44));
        }

        title.visible = burst.visible = t > 11.66 && t < 15.65;
        burst.rotation.z = impact * .32;
        burst.material.opacity = .94 * slam * (1 - exit);
        const scale = 3 / fit(size.x / .85, size.y / .69);
        title.scale.setScalar(scale * (.04 + .96 * slam + .16 * shock * Math.sin(22 * impact)) * (1 - exit));
        title.rotation.set(-.07, (1 - slam) * 1.8 + .16 * Math.sin(impact * 1.7), -.04 + .03 * Math.sin(impact * 3));
        title.position.y = (phone ? .05 : .01) + exit * 1.5;
        key.position.x = -2 + 5 * ramp(12, 14.8);
        gfx.fx.flash = .28 * punch + (t >= 12 ? .64 * shock : 0);
        gfx.fx.ca = .008 * punch + (t >= 12 ? .01 * shock : 0);
        gfx.fx.fade = ramp(17.14, 17.94);
        for (const [at, sound] of [[.28, 'tick'], [1.28, 'tick'], [2.28, 'tick'], [3.36, 'whoosh'],
          [5.32, 'stamp'], [10.75, 'ding'], [12, 'slam'], [15.3, 'whoosh']])
          ctx.beat('you-' + at, t, at, () => ctx.audio.sfx(sound));
      },
      dispose() {
        scene.traverse(o => { if (o.material?.map?.isCanvasTexture) o.material.map.dispose(); });
      },
    };
  },
};
