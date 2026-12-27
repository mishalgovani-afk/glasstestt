import { createSky, lightRig } from '../../gfx/env.js';
import { coinRain, ease, sign } from '../../gfx/props.js';

const BITE = 4.68, drops = [14.85, 15.52, 16.2, 17.03];
const smooth = (t, a, b) => ease.io(ease.seg(t, a, b));

function planet(T, scene, gold) {
  // A gilt atlas on an orange ocean. The polar cap lifts off in one serving.
  const chart = document.createElement('canvas');
  chart.width = 1024; chart.height = 512;
  const c = chart.getContext('2d');
  c.fillStyle = '#b44a08'; c.fillRect(0, 0, 1024, 512);
  c.strokeStyle = '#ffaf36'; c.lineWidth = 1;
  for (let i = 0; i < 24; i++) {
    c.strokeRect(i * 1024 / 24, 0, 1024 / 24, 512);
    if (i < 12) c.strokeRect(0, i * 512 / 12, 1024, 512 / 12);
  }
  const lands = [
    [[-18,15],[-6,36],[13,37],[33,31],[44,12],[52,10],[42,-4],[32,-28],[19,-35],[10,-13],[8,3],[-9,4]],
    [[-10,37],[-10,44],[2,48],[7,55],[19,70],[30,71],[29,57],[44,66],[82,74],[166,68],[176,58],[128,48],[120,25],[106,12],[99,22],[78,7],[67,25],[56,27],[48,13],[33,30],[27,41],[16,38],[8,45]],
    [[-165,66],[-130,71],[-68,65],[-59,47],[-80,27],[-89,30],[-92,17],[-78,8],[-98,16],[-125,43],[-135,57]],
    [[-80,9],[-63,12],[-45,0],[-33,-7],[-42,-22],[-55,-29],[-67,-54],[-74,-43],[-71,-22],[-83,-8]],
    [[-72,78],[-30,84],[-17,74],[-48,59]], [[-9,51],[-5,59],[1,51]], [[49,-13],[47,-25],[43,-24]],
    [[112,-21],[131,-14],[142,-11],[154,-29],[146,-38],[129,-29],[114,-34]],
  ];
  c.fillStyle = '#ffed82'; c.lineWidth = 5;
  for (const land of lands) {
    c.beginPath();
    for (const [lon, lat] of land) c.lineTo((lon + 180) * 1024 / 360, (90 - lat) * 512 / 180);
    c.closePath(); c.stroke(); c.fill();
  }
  const map = new T.CanvasTexture(chart); map.colorSpace = T.SRGBColorSpace;
  const glaze = new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: .012, roughness: .29, metalness: .54 });
  const world = new T.Group(); scene.add(world);
  const r = .278, cut = 1.06;
  const sphere = (a, b) => new T.Mesh(new T.SphereGeometry(r, 56, 28, 0, Math.PI * 2, a, b - a), glaze);
  const cap = sphere(0, cut), base = sphere(cut, Math.PI);
  const filling = new T.Mesh(new T.CylinderGeometry(Math.sin(cut) * r, .19, .035, 48), gold);
  filling.position.y = Math.cos(cut) * r - .018;
  world.add(base, filling, cap);
  return { world, cap, map };
}

// Six tiny bankers, one instanced mesh for every moving part, down to the tears.
function directors(T, scene, room) {
  const parts = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ roughness: .35 }), 192);
  parts.frustumCulled = false;
  scene.add(parts);
  const frame = new T.Object3D(), o = new T.Object3D(), color = new T.Color();
  let n;
  function oval(tint, x, y, z, w, h, d, tilt = 0) {
    o.position.set(x, y, z); o.scale.set(w, h, d); o.rotation.z = tilt;
    o.updateMatrix(); o.matrix.premultiply(frame.matrix);
    parts.setMatrixAt(n, o.matrix); parts.setColorAt(n++, color.set(tint));
  }
  const phone = new T.Group();
  phone.add(new T.Mesh(new T.BoxGeometry(.29, .49, .047), new T.MeshStandardMaterial({ color: '#130818' })));
  const screen = sign(.26, .43, (c, w, h) => {
    c.fillStyle = '#110d22'; c.fillRect(0, 0, w, h);
    c.textAlign = 'center'; c.font = '900 57px sans-serif'; c.fillStyle = '#fff';
    c.fillText('GORG', w / 2, 86); c.fillStyle = c.strokeStyle = '#acff22';
    c.fillText('+94%', w / 2, h - 55);
    c.beginPath(); c.lineWidth = 13;
    for (const p of [[15,300],[67,222],[107,246],[213,126],[209,181],[213,126],[158,131]]) c.lineTo(...p);
    c.stroke();
  }, { px: 1000, glow: 1.6 });
  screen.position.z = .025; phone.add(screen);
  const seats = Array.from({ length: 6 }, (_, i) => {
    const seat = room.getObjectByName('spot_board_' + (i + 1));
    const device = i >= 4 && phone.clone();
    if (device) scene.add(device);
    const hole = new T.Mesh(new T.CircleGeometry(.54, 36), new T.MeshBasicMaterial({ color: 0x07020e }));
    hole.rotation.x = -Math.PI / 2; hole.position.copy(seat.position); hole.position.y = .008;
    scene.add(hole);
    return { seat, hole, device };
  });
  return {
    dispose() { screen.material.map.dispose(); },
    update(t) {
      n = 0;
      seats.forEach(({ seat, hole, device }, i) => {
        const side = i % 2 ? 1 : -1, fall = Math.max(0, t - (drops[i] ?? Infinity));
        const check = smooth(t, 21.65, 22.48), joy = smooth(t, 23.8, 24.45);
        const drop = 8.8 * fall * fall;
        hole.visible = fall > 0;
        seat.position.y = .125 * Math.sin(Math.min(1, fall * 6) * Math.PI) - drop;
        seat.visible = drop < 2;
        if (!seat.visible) return;
        const angle = -side * (1.28 - .59 * smooth(t, 18.2, 20.4));
        seat.rotation.y = angle + side * Math.PI / 2;
        frame.position.copy(seat.position); frame.rotation.y = angle; frame.updateMatrix();
        const clap = .5 + .5 * Math.cos(t * 18 + i), stop = smooth(t, 19.6, 20.6);
        const skin = ['#ee9477','#af593a','#e5b38d','#bc6645','#85402e','#e5a06d'][i];
        const ink = '#180d21', hair = ['#76381a','#2c1522','#b08975','#47233b','#f6cf87','#aa9fa8'][i];
        const y = 1.43 + .025 * Math.sin(t * 9 + i) + .08 * joy * Math.sin(t * 14) - .08 * stop * (1 - joy);
        oval(i % 2 ? '#211838' : '#2a1538', 0, .91, 0, .34, .45, .27);
        oval('#fffbed', 0, 1, .185, .16, .29, .105);
        oval('#ff1368', 0, 1, .28, .056, .18, .03);
        oval(skin, 0, y, 0, .306, .31, .3);
        oval(hair, -.045, y + .24, -.06, .32, .135, .26, .2);
        oval(hair, .12, y + .275, .02, .19, .13, .22, -.32);
        oval(skin, 0, y - .035, .3, .076, .071, .086);
        oval(ink, 0, y - .154, .26, .109, .034 + .05 * joy, .036);
        oval('#fffceb', 0, y - .138, .295, .094, .013 + .021 * joy, .01);
        for (const s of [-1, 1]) {
          oval(skin, s * .287, y, 0, .061, .094, .05);
          oval('#fff5db', s * .108, y + .041, .25, .111, .115, .088);
          oval(ink, s * .094 - side * check * .032, y + .041 - .056 * check + .087 * joy, .33, .04, .052, .02);
          oval(ink, s * .122, y + .167, .248, .102, .022, .027, s * (.25 - .65 * stop + .48 * joy));
          const hold = check * (s === -side ? 1 : 0);
          oval(skin, s * (.09 + .157 * clap * (1 - stop) + .16 * stop - .114 * hold), 1.04 + .04 * clap + hold * .08 + joy * .22 * (1 - hold), .357 + hold * .14, .084, .135, .103, s * .28);
          if (stop > 0) {
            const f = (t * 2.25 + i + s * .16) % 1;
            oval('#41ceff', s * (.117 + f * (.06 + joy * .23)), y - .041 - f * f * .57, .325, .029 * stop, .071, .033, s * .28);
          }
        }
        if (device) {
          device.visible = check > 0;
          device.position.set(-side * .315, .59 + .57 * check, .48).applyMatrix4(frame.matrix);
          device.rotation.set(-.09, angle + side * .25, side * .13);
        }
      });
      parts.count = n; parts.instanceMatrix.needsUpdate = parts.instanceColor.needsUpdate = true;
    },
  };
}

export default {
  id: 's05-boardroom', dur: 28, grade: 'boardroom', enter: 'melt', assets: ['set-boardroom', 'char-gorge'],
  build(ctx) {
    const { THREE: T, gfx, mats } = ctx;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(40, 1, .035, 400);
    const room = ctx.assets.glb('set-boardroom'), sky = createSky(gfx, 'gold');
    scene.environment = ctx.env('gold');
    const gorge = ctx.cast.make('gorge');
    gorge.root.position.copy(room.getObjectByName('spot_actor').position);
    scene.add(sky.mesh, room, gorge.root);
    lightRig(gfx, scene, 'sunset');
    const board = directors(T, scene, room), { world, cap, map } = planet(T, scene, mats.gold);
    const rain = coinRain(mats.gold, { count: 145, box: [4, 4, 3], speed: 2.85, size: .147 });
    scene.add(rain);
    const plate = new T.Mesh(new T.CylinderGeometry(.39, .265, .05, 48), mats.gold);
    plate.position.set(0, .937, .755); scene.add(plate);
    const knife = new T.Group(), blade = new T.Shape();
    blade.moveTo(0, .055); blade.lineTo(.51, .055); blade.quadraticCurveTo(.49, -.061, .22, -.065);
    for (let i = 10; i >= 0; i--) blade.lineTo(.02 * i, -.064 + .012 * (i % 2));
    const steel = new T.Mesh(new T.ExtrudeGeometry(blade, { depth: .012, bevelSize: .003, bevelThickness: .003, bevelSegments: 1 }),
      new T.MeshStandardMaterial({ color: '#eae7ff', metalness: .76, roughness: .21 }));
    steel.position.x = .14;
    const hilt = new T.Mesh(new T.BoxGeometry(.35, .088, .078), mats.gold);
    knife.add(steel, hilt); scene.add(knife);
    const hand = gorge.root.getObjectByName('handR');
    const sleeve = new T.Mesh(new T.CylinderGeometry(.103, .142, 1, 16).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: '#31184e' }));
    scene.add(sleeve);
    const palm = gorge.root.getObjectByName('handL'), arm = sleeve.clone();
    const otherElbow = new T.Vector3(.86, .69, -.2);
    scene.add(arm);
    const elbow = new T.Vector3(-.86, .71, -.24), target = new T.Vector3();
    return {
      scene, camera,
      dispose() { sky.dispose(); gorge.dispose(); map.dispose(); board.dispose(); },
      update(t, dt) {
        const p = ctx.portrait(), lift = smooth(t, 3.68, 4.61) - smooth(t, 4.83, 5.83);
        const cut = smooth(t, 1.22, 2.61) - smooth(t, 3.41, 4.16);
        const swallow = Math.max(0, t - BITE), chew = t > BITE && t < 8.9;
        const snap = Math.exp(-swallow * 8) * Number(t >= BITE);
        const saw = cut * Math.sin(t * 14);
        world.position.set(.12 * lift, 1.24 + lift * .17, .755 - lift * .55);
        world.rotation.set(.16 + lift * .24, -1.56 + .42 * Math.sin(t * .61) + .06 * saw, -.17 - lift * .31);
        cap.visible = t < BITE;
        plate.position.copy(world.position); plate.position.y -= .303;
        if (palm) {
          target.copy(plate.position); target.x += .418; target.z -= .06;
          arm.position.copy(otherElbow).lerp(target, .5);
          arm.scale.z = otherElbow.distanceTo(target); arm.lookAt(target);
        } else arm.visible = false;
        gorge.talk(ctx.voice('gorge'));
        if (chew) gorge.talk(.34 * (1 - Math.cos(swallow * 12)));
        if (t > 4.22 && t < BITE) gorge.talk(1);
        gorge.mood(t < 4.2 ? 'smug' : t < BITE ? 'shock' : t < 8 ? 'happy' : t < 13 ? 'smug' : t < 17 ? 'sad' : 'happy');
        gorge.lookAt(target.set(t < 6 ? 0 : .95 * Math.sin(t * 1.28), t < 6 ? 1.3 : 1.6, t < 6 ? .9 : 3));
        gorge.update(dt);
        if (palm) {
          palm.position.copy(plate.position).sub(gorge.root.position);
          palm.position.x += .418; palm.position.z -= .06;
          palm.rotation.set(-.35, 0, -1.61);
        }
        gorge.head.position.z += .19 * lift;
        gorge.head.position.y -= .062 * lift + .045 * snap;
        knife.position.set(-.76 + .23 * cut + .084 * saw, 1.22 + .34 * cut - .38 * smooth(t, 5, 7), .46 + .31 * cut);
        knife.rotation.set(.12, -.27 + .27 * cut, .96 - 1.3 * cut + .056 * saw - 1.05 * smooth(t, 4.6, 6));
        if (hand) {
          hand.position.copy(knife.position).sub(gorge.root.position);
          hand.position.z -= .112; hand.position.y += .052;
          hand.rotation.x = -.6;
        }
        sleeve.position.copy(elbow).lerp(knife.position, .5);
        sleeve.scale.z = elbow.distanceTo(knife.position); sleeve.lookAt(knife.position);
        board.update(t); sky.update(t);
        rain.visible = t > 24;
        rain.position.set(1.4, 1.8 + 2.6 * (1 - smooth(t, 24, 24.88)), 3.15);
        if (rain.visible) rain.userData.update(t);
        // Dolly down the table, move in for the bite, then pull back for the trapdoors.
        const travel = smooth(t, 0, 2.6), zoom = smooth(t, 3.1, 4.41) - smooth(t, 5.5, 7);
        const wide = smooth(t, 10.5, 14.55);
        camera.fov = p ? 55 : 37;
        if (t < 19.84) {
          const depth = (p ? 3.6 : 2.54) + (1 - travel) * 4.5 - zoom * (p ? 1.08 : .56) + wide * (p ? 7.72 : 4.66);
          camera.position.set(.35 * Math.sin(t * .63) - zoom * .81, 1.61 + 1.46 * (1 - travel) + wide * 2.45, depth);
          camera.lookAt(0, 1.43 + .16 * zoom - wide * .31, .23 + wide * 1.86);
        } else {
          const checkPhone = smooth(t, 21.5, 22.5);
          const lean = smooth(t, 20.1, 22.82) - smooth(t, 24.4, 27.9);
          camera.position.set(.41 + .29 * lean - (p ? .52 : 0), 1.59 - .24 * lean, 5.44 - .38 * lean + (p ? .56 : 0));
          camera.lookAt(1.41 - .11 * checkPhone, 1.31, 3.86);
        }
        camera.rotateZ(.022 * Math.sin(t * 1.8) + snap * .085);
        camera.updateProjectionMatrix();
        gfx.fx.exposure = .77;
        gfx.fx.flash = .27 * snap;
        gfx.fx.warp = .8 * snap + .48 * smooth(t, 24, 26);
        const sound = (name, at) => ctx.beat(name + at, t, at, () => ctx.audio.sfx(name));
        sound('bite', BITE); sound('applause', 11.2);
        for (const at of drops) sound('whoosh', at);
        sound('ding', 22.21); sound('coin', 24.22);
      },
    };
  },
};
