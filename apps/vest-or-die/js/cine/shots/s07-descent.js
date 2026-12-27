// A dollhouse section through the tower. Each storey has its own little clockwork gag.
import { sign, ease } from '../../gfx/props.js';

export default {
  id: 's07-descent', dur: 24, grade: 'descent', enter: 'flash', assets: [],
  build(ctx) {
    const { THREE: T, gfx } = ctx;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, .05, 55);
    scene.background = new T.Color('#0a0417');
    const key = new T.PointLight(0xffcf86, 52, 9);
    const edge = new T.PointLight(0xff488b, 42, 8);
    const fill = new T.HemisphereLight(0xffe7ee, 0x874987, .82);
    scene.add(key, edge, fill);

    const ink = 0x1a112c, gold = 0xffb833, cream = 0xfff2cf, pink = 0xff2667, lime = 0xcfff34;
    const solids = {
      box: new T.BoxGeometry(), ball: new T.SphereGeometry(.5, 16, 10),
      tube: new T.CylinderGeometry(.5, .5, 1, 20),
      cone: new T.ConeGeometry(.5, 1, 16),
      ring: new T.TorusGeometry(.43, .07, 8, 28),
    };
    const enamel = new T.MeshPhongMaterial({ shininess: 42, specular: 0x706079 });
    const lit = new T.MeshBasicMaterial();
    const floors = [], textures = [], animations = [];
    const sides = [-1, 1];
    const slide = (t, a, b) => ease.io(ease.seg(t, a, b));
    const halfPi = Math.PI / 2;

    // One instance batch per primitive and floor. Moving subassemblies carry their own batches.
    const parts = new Map();
    function rig(parent, x = 0, y = 0, z = 0) {
      const g = new T.Group();
      g.position.set(x, y, z);
      parent.add(g);
      parts.set(g, {});
      return g;
    }
    function shape(kind, g, color, x, y, z, w, h, d, rz = 0, rx = 0) {
      const groups = parts.get(g);
      const transform = new T.Object3D();
      transform.position.set(x, y, z);
      transform.scale.set(w, h, d);
      transform.rotation.set(rx, 0, rz);
      transform.updateMatrix();
      (groups[kind] ||= []).push([transform.matrix, new T.Color(color)]);
    }
    const box = (...args) => shape('box', ...args);
    const ball = (...args) => shape('ball', ...args);
    const tube = (...args) => shape('tube', ...args);
    const ring = (...args) => shape('ring', ...args);
    const shine = (g, color, ...args) => shape('lamp', g, new T.Color(color).multiplyScalar(3), ...args);
    function plaque(g, words, x, y, z, w, h, bg = ink, fg = '#ffdf79') {
      const panel = sign(w, h, (c, width, height) => {
        c.fillStyle = typeof bg === 'string' ? bg : '#' + bg.toString(16).padStart(6, '0');
        c.fillRect(0, 0, width, height);
        c.strokeStyle = c.fillStyle = fg;
        c.lineWidth = height * .032;
        const m = height * .08;
        c.strokeRect(m, m, width - m * 2, height - m * 2);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '900 ' + height * .68 + 'px Arial, sans-serif';
        c.fillText(words, width / 2, height * .54, width - .55 * height);
      }, { px: 150, glow: 1.4 });
      panel.position.set(x, y, z);
      g.add(panel); textures.push(panel.material.map);
      return panel;
    }
    // Keep all of the slabs in the same shaft. The front lips wipe the frame on the way down.
    const walls = [0xff8431, 0xb72a60, 0x543a83, 0x357381, 0x176151, 0x12362e, 0x09061a, 0x334633];
    for (const [i, wall] of walls.entries()) {
      const g = rig(scene, 0, -i * 5);
      floors.push(g);
      const trim = i < 3 ? gold : 0x627373;
      box(g, wall, 0, 2.5, -2.55, 19, 5, .3);
      box(g, ink, 0, -.22, 0, 19, .44, 5);
      box(g, trim, 0, -.07, 2.5, 19, .07, .06);
      for (const s of sides) {
        box(g, ink, s * 6, 2.4, 2.1, .42, 5, .6);
        box(g, trim, s * 5.78, 2.4, 2.23, .05, 5, .32);
        for (let j = 0; j < 5; j++) {
          box(g, i < 3 ? 0x722451 : ink, s * (3.2 + j * 1.22), 2.3, -2.33, .09, 4.6, .14);
        }
        if (i !== 6) {
          box(g, ink, s * 3.8, 4.42, .1, 2.65, .19, .6);
          shine(g, i < 3 ? 0xffcf69 : lime, s * 3.8, 4.31, .1, 2.4, .08, .44);
        }
      }
    }

    const [pent, managers, meeting, parking, pipes, hope, dark, basement] = floors;
    // First the sun, then the fruit, then the one thing money can't buy.
    const dawn = sign(18, 6.6, (c, w, h) => {
      const sun = c.createRadialGradient(w * .5, h * .53, 0, w * .5, h * .53, h * .82);
      for (const [p, color] of [[0, '#ffffff'], [.25, '#fffddd'], [.26, '#ffe943'], [.5, '#ff8534'], [1, '#970751']]) sun.addColorStop(p, color);
      c.fillStyle = sun; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) {
        c.fillStyle = i % 2 ? '#d74638' : '#eb6334';
        c.fillRect(i * w / 40, h * (.62 + Math.sin(i * 17) * .14), w / 40, h);
      }
    }, { px: 70, glow: 2.4 });
    dawn.position.set(0, 3.3, -2.21); pent.add(dawn); textures.push(dawn.material.map);
    box(pent, ink, 0, 6, -2.47, 19, 3, .2);
    for (const s of sides) {
      for (let j = 0; j < 4; j++) tube(pent, gold, s * (2.25 + j * 1.6), 3, -2, .16, 7, .16);
      tube(pent, gold, s * 4, 2.7, .6, .85, 6, .85);
      for (let j = 0; j < 4; j++) tube(pent, gold, s * 4, .12 + j * .16, .6, 1.4 - j * .15, .15, 1.4 - j * .15);
    }
    tube(pent, 0x59224a, 0, .57, 0, 1.35, 1.14, 1.35);
    for (const y of [.08, .99, 1.14]) tube(pent, gold, 0, y, 0, y === 1.14 ? 3.2 : 1.75, .14, y === 1.14 ? 2 : 1.75);
    const fruit = rig(pent, 0, 1.24, 0);
    ball(fruit, gold, 0, .32, 0, 3, .98, 1.92);
    tube(fruit, gold, 0, .54, 0, 3.15, .14, 2.06);
    for (let j = 0; j < 10; j++) {
      const x = Math.cos(j * 2.4) * (j < 6 ? 1.04 : .49), y = j < 6 ? .8 : 1.27;
      const z = Math.sin(j * 2.4) * (j < 6 ? .65 : .32);
      ball(fruit, [pink, lime, 0xff6608][j % 3], x, y, z, .79, .76, .79);
      ball(fruit, 0x61c138, x + .11, y + .4, z, .41, .13, .22, .52);
    }
    const immunity = rig(pent);
    for (const s of sides) tube(immunity, ink, s * 1.55, 5.05, 1.05, .04, 3, .04);
    box(immunity, gold, 0, 3.45, 1, 4.18, .87, .16);
    plaque(immunity, 'LEGAL IMMUNITY', 0, 3.45, 1.09, 4, .76);
    animations.push(t => {
      fruit.rotation.y = t * .72;
      immunity.position.y = 4 * (1 - ease.back(ease.seg(t, 4.25, 5.18))) + 4 * (1 - slide(t, 3.8, 4.4));
    });

    // Three bosses nod in unison. Downstairs the same face has become a slide deck.
    function boss(g, x, y, z, size, phase) {
      const b = rig(g, x, y, z);
      b.scale.setScalar(size);
      ball(b, 0x342452, 0, .45, 0, 1.25, 1.36, .91);
      box(b, pink, 0, .6, .47, .14, .78, .06);
      ball(b, 0xff925b, 0, 1.52, 0, 1.86, 1.42, 1.38);
      ball(b, ink, -.08, 2.07, -.1, 1.83, .64, 1.26, .1);
      for (const s of sides) {
        ball(b, cream, s * .31, 1.63, .59, .59, .62, .4);
        ball(b, ink, s * .23, 1.58, .78, .18, .23, .09);
        box(b, ink, s * .35, 1.91, .78, .66, .12, .12, s * .28);
        ball(b, ink, s * .22, 1.27, .69, .58, .19, .18, -s * .3);
      }
      ball(b, pink, 0, 1.39, .76, .42, .31, .27);
      animations.push(t => { b.rotation.x = .14 * Math.sin(t * 7 + phase); b.rotation.y = .23 * Math.sin(t * 3 + phase) - x * .15; });
    }
    for (let j = -2; j <= 2; j++) {
      const h = 1.24 - Math.abs(j) * .39;
      box(managers, 0x52163b, j * 2.24, h / 2, 0, 2.22, h, 1.6);
      box(managers, gold, j * 2.24, h, 0, 2.22, .08, 1.62);
      boss(managers, j * 2.24, h, 0, 1.2 - Math.abs(j) * .19, j * .3);
    }
    plaque(managers, 'BOSS', 0, .67, .82, 1.9, .72);
    for (const s of sides) plaque(managers, 'BOSS', s * 2.24, .43, .82, 1.48, .58);
    plaque(meeting, 'MORE BOSSES?', 0, 3.78, -1.87, 5.3, .94, '#fff3bf', '#42124d');
    for (const s of sides) {
      boss(meeting, s * 1.68, .58, -.16, .96, s * 2);
      boss(meeting, s * 3.78, .46, .15, 1.08, s);
      tube(meeting, ink, s * 2.15, .66, .76, .34, 1.32, .34);
    }
    box(meeting, 0x9a4860, 0, 1.26, .81, 8.8, .25, 1.54);
    box(meeting, gold, 0, 1.32, 1.59, 8.82, .05, .04);
    for (let j = 0; j < 3; j++) {
      const h = .94 + j * .18;
      box(meeting, cream, (j - 1) * .51, h, -1.89, .36, h * 2, .09);
      boss(meeting, (j - 1) * .51, h * 2, -1.65, .23, j);
    }
    for (let j = -3; j <= 3; j++) tube(meeting, cream, j * 1.21, 1.56, 1.1, .27, .35, .27);

    // The compact spot is occupied by a stretch limousine.
    plaque(parking, 'COMPACT ONLY', 0, 3.6, -1.9, 4.85, .9, '#ffce21', '#211627');
    const limo = rig(parking);
    box(limo, ink, 0, 1.03, 0, 10.6, 1.03, 1.7);
    box(limo, ink, 0, 1.98, 0, 8.2, 1.04, 1.5);
    for (let j = -4; j <= 4; j++) box(limo, 0x4ddbc9, j * .88, 1.99, .76, .79, .73, .05);
    box(limo, gold, 0, 1.4, .87, 10.6, .08, .05);
    for (const s of sides) {
      for (const x of [3.12, 4.37]) {
        tube(limo, ink, x * s, .58, .87, 1.16, .28, 1.16, 0, halfPi);
        tube(limo, gold, x * s, .58, 1.03, .75, .08, .75, 0, halfPi);
      }
      shine(limo, s < 0 ? pink : cream, s * 5.09, 1.1, .88, .4, .33, .06);
    }
    plaque(limo, 'CEO', 0, .94, .9, 1.38, .58);
    animations.push(t => {
      const phone = ctx.portrait();
      limo.scale.set(phone ? .6 : 1, phone ? .8 : 1, 1);
      limo.position.x = (phone ? .34 : .75) * Math.sin((t - 17.2) * 2);
    });

    // Every drain in the building leads to one company mug.
    for (const s of sides) {
      for (let j = 0; j < 3; j++) {
        const x = s * (1.56 + j * 1.4);
        tube(pipes, 0x49ae98, x, 2.3, -.3, .74, 4.6, .74);
        for (const y of [.67, 3.92]) tube(pipes, ink, x, y, -.3, .92, .24, .92);
        ring(pipes, pink, x, 2.2, .31, 1.1, 1.1, .94);
        for (let k = 0; k < 3; k++) box(pipes, pink, x, 2.2, .32, .95, .08, .1, k * Math.PI / 3);
      }
    }
    tube(pipes, 0x85b7a1, 0, 3.36, .42, .61, 14, .61, halfPi);
    tube(pipes, 0x85b7a1, 0, 3.02, .42, .67, .93, .67);
    tube(pipes, ink, 0, 2.59, .42, .82, .21, .82);
    tube(pipes, cream, 0, .71, .45, 1.64, 1.4, 1.64);
    ring(pipes, cream, .91, .73, .5, .91, 1, 1);
    plaque(pipes, 'COFFEE', 0, .77, 1.29, 1.43, .5);
    const drip = rig(pipes);
    ball(drip, lime, 0, 0, .42, .21, .42, .21);
    animations.push(t => { drip.position.y = 2.45 - 1.24 * ((t * 3) % 1) ** 2; });

    tube(hope, 0xcb503d, 0, .58, 0, 1.6, 1.16, 1.6);
    tube(hope, 0xff8765, 0, 1.1, 0, 1.85, .28, 1.85);
    plaque(hope, 'HOPE', 0, .57, .82, 1.41, .56);
    tube(hope, lime, 0, 1.95, 0, .1, 1.6, .1);
    for (const s of sides) ball(hope, 0x67bc34, s * .42, 1.78, 0, 1, .29, .46, s * .54);
    const flower = rig(hope, 0, 2.64, 0);
    for (let j = 0; j < 9; j++) {
      const a = j * 2 * Math.PI / 9;
      ball(flower, cream, .57 * Math.cos(a), .57 * Math.sin(a), 0, .84, .4, .29, a);
    }
    ball(flower, gold, 0, 0, .14, .94, .94, .38);
    for (const s of sides) ball(flower, ink, s * .17, .05, .34, .1, .22, .08);
    animations.push(t => { flower.rotation.x = 1.6 * slide(t, 20.05, 20.67); });
    for (let j = -2; j <= 2; j++) {
      for (const s of sides) shine(dark, lime, 2 * j + s * .16, 2.25 + Math.sin(j * 8), 0, .22, .08, .05, s * .4);
    }

    box(basement, ink, 0, 1.97, -.55, 4.7, 3.94, .56);
    for (const s of sides) {
      box(basement, 0x668579, s * 1.02, 1.75, -.22, 2, 3.5, .16);
      box(basement, 0x263739, s * 2.26, 1.82, 0, .4, 3.64, .7);
      for (let i = 0; i < 5; i++) box(basement, gold, s * 2.26, .28 + i * .74, .36, .41, .24, .04, .42);
      for (let i = 0; i < 3; i++) tube(basement, 0x386363, s * (3.68 + i * .73), 2.3, -.8, .48, 4.6, .48);
    }
    shine(basement, lime, 0, 3.76, -.21, 3.32, .14, .12);
    plaque(basement, 'B7', 0, 2.37, -.11, 2.2, 1.42, ink, '#cfff45');
    plaque(basement, 'NEW HIRES', 0, 1.32, -.11, 2.2, .5, ink, '#cfff45');

    for (const [parent, groups] of parts) {
      for (const [kind, instances] of Object.entries(groups)) {
        const batch = new T.InstancedMesh(solids[kind] || solids.box, kind === 'lamp' ? lit : enamel, instances.length);
        instances.forEach(([matrix, color], i) => {
          batch.setMatrixAt(i, matrix);
          batch.setColorAt(i, color);
        });
        parent.add(batch);
      }
    }
    parts.clear();

    // Ease through each landing without ever reversing. Leave enough horizontal room on phones.
    const drops = [[6.1, 9.3], [9.7, 12.7], [13.6, 17.23], [17.28, 18.76],
      [18.77, 20.12], [20.54, 21.8], [21.82, 23.16]];
    const amber = new T.Color(0xffcb74), sick = new T.Color(0xc7ff72);
    const rose = new T.Color(0xff4076), mint = new T.Color(0x48ffa2);
    return {
      scene, camera,
      update(t) {
        let level = 0;
        for (const [start, end] of drops) level += slide(t, start, end);
        const low = slide(t, 10, 18), arrival = slide(t, 22.1, 24);
        const y = 3.72 - 1.42 * slide(t, 0, 5.2) - 5 * level - .39 * slide(t, 6, 20);
        const pull = slide(t, 13.8, 16.9) - slide(t, 17.4, 18.8);
        const z = Math.max(8.45 + 2.38 * pull + .94 * Math.sin(t * .91) - 2.28 * arrival,
          (5.66 + 1.9 * pull - 2.38 * arrival) / (.688 * gfx.aspect));
        camera.position.set(Math.sin(t * .84) * 1.29, y + .42, z);
        camera.lookAt(0, y, 0);
        key.position.set(1.47, y + 1.67, 3.34);
        key.color.lerpColors(amber, sick, low);
        edge.position.set(-2.2, y + .96, -.92);
        edge.color.lerpColors(rose, mint, low);
        const outage = slide(t, 20.59, 21.41) - slide(t, 22, 22.77);
        key.intensity = 52 * (1 - outage);
        edge.intensity = 34 * (1 - outage);
        fill.intensity = (.84 - .46 * low) * (1 - outage);
        gfx.fx.exposure = 1 - .79 * outage;
        for (const fn of animations) fn(t);
        ctx.beat('immunity', t, 4.83, () => ctx.audio.sfx('stamp'));
        ctx.beat('out', t, 20.77, () => ctx.audio.sfx('click'));
        ctx.beat('arrival', t, 22.91, () => ctx.audio.sfx('ding'));
      },
      dispose() { textures.forEach(texture => texture.dispose()); },
    };
  },
};
