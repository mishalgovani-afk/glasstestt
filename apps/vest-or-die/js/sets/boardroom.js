import { mergeGeometries } from '../../vendor/three/addons/utils/BufferGeometryUtils.js';

// A cathedral for six shareholders. Batch the architecture by finish, keeping
// each ejector seat separate so only the film needs to move it.
export default function build({ THREE: T, mats }) {
  const room = new T.Group(), gold = mats.gold;
  const finish = (color, roughness, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const velvet = finish('#9c083d', .79), glass = finish('#150c23', .13, .46);
  const bronze = finish('#672b26', .34, .75), floor = finish('#301039', .29, .32);
  const lamp = new T.MeshBasicMaterial({ color: new T.Color(2.6, .86, .19) });
  const batches = new Map();
  function place(mat, geo, x, y, z) {
    if (!batches.has(mat)) batches.set(mat, []);
    batches.get(mat).push(geo.translate(x, y, z));
  }
  function flush(group) {
    for (const [mat, parts] of batches) {
      const geo = mergeGeometries(parts);
      geo.userData.shared = mat.userData.shared = true;
      group.add(new T.Mesh(geo, mat));
    }
    batches.clear();
  }
  function spot(name, x, y, z) {
    const node = new T.Group();
    node.name = name;
    node.position.set(x, y, z);
    room.add(node);
    return node;
  }
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const orb = (x, y, z) => new T.SphereGeometry(1, 12, 8).scale(x, y, z);
  const ring = (r, d) => new T.TorusGeometry(r, d, 6, 36);
  const lathe = (points, n) => new T.LatheGeometry(points.map(p => new T.Vector2(...p)), n);
  place(floor, box(11, .2, 12), 0, -.1, 1);
  for (const x of [-4.7, -3, 3, 4.7]) place(gold, box(.025, .01, 12), x, .002, 1);
  // Lancet arches, twin lights and rose windows. Leave the panes open to the sky.
  for (let bay = -1; bay <= 1; bay++) {
    const x = bay * 3.4;
    for (const [dx, w, h] of [[0, 1.7, 5.85], [-.85, .85, 3.86], [.85, .85, 3.86]]) {
      for (const s of [-1, 1]) {
        const curve = new T.CubicBezierCurve3(...[[w, 2.6], [w, h - 1], [.64 * w, h - .58], [0, h]]
          .map(([a, b]) => new T.Vector3(s * a, b, 0)));
        place(bronze, new T.TubeGeometry(curve, 14, .066, 6), x + dx, 0, -3);
        place(gold, new T.TubeGeometry(curve, 14, .024, 5), x + dx, 0, -2.94);
      }
    }
    place(bronze, box(.1, 2.65, .1), x, 1.3, -3);
    place(gold, ring(.63, .061), x, 4.42, -3);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      place(bronze, ring(.2, .034), x + Math.sin(a) * .4, 4.42 + Math.cos(a) * .4, -3);
    }
    place(lamp, orb(.18, .18, .1), x, 4.42, -3);
  }
  for (const s of [-1, 1]) {
    for (const [x, z] of [[1.7, -3], [5.1, -3], [5.1, .5], [5.1, 4]]) {
      place(gold, lathe([[.71, 0], [.68, .08], [.47, .13], [.39, .32], [.4, .45], [.26, .53],
        [.19, 2], [.27, 3.2], [.25, 3.48], [.44, 3.56], [.53, 3.8], [.37, 3.89], [.36, 6]], 20), s * x, 0, z);
      place(lamp, ring(.4, .036).rotateX(Math.PI / 2), s * x, .38, z);
      for (let i = 0; i < 7; i++) {
        const a = i * 2 * Math.PI / 7, d = .42 + .95 * Math.sin(23 * i + x) ** 2;
        place(gold, lathe([[.001, -d], [.065, .07 - d], [.04, .17 - d], [.036, -.23], [.106, 0]], 8),
          s * x + .39 * Math.sin(a), 3.61, z + .39 * Math.cos(a));
      }
    }
    place(bronze, box(.1, .65, 9), s * 5.1, .31, 1);
    place(gold, box(.2, .07, 9), s * 5.1, .66, 1);
  }
  // Ribbed velvet and a gold sunburst behind Gorge.
  place(velvet, box(1.9, 1.8, .32), 0, .96, -1.13);
  for (let i = -5; i <= 5; i++) {
    const h = 2.5 - .023 * i * i;
    place(velvet, orb(.134, h / 2, .19), i * .166, h / 2, -1);
    place(gold, new T.ConeGeometry(.13, 1.07 + .22 * (i % 2 === 0), 6)
      .translate(0, 1.03, 0).rotateZ(i * .237), 0, 1.65, -1.18);
  }
  place(gold, ring(.93, .07), 0, 1.65, -.96);
  place(lamp, ring(.85, .016), 0, 1.65, -.94);
  place(velvet, box(2, .24, 1.1), 0, .43, -.58);
  for (const s of [-1, 1]) {
    place(gold, box(.15, 1.8, .18), s * .95, .9, -.91);
    place(gold, orb(.14, .18, .14), s * .95, 1.92, -.91);
  }
  // Chamfered black lacquer slab, double inlay and six empty gold plates.
  for (const z of [1.15, 3.5]) place(gold, lathe([[.66, 0], [.62, .07], [.23, .21], [.22, .54], [.65, .75]], 24), 0, 0, z);
  for (const [mat, y, w, h] of [[gold, .71, 1.11, .14], [glass, .8, 1.14, .13], [gold, .87, 1.13, .025], [glass, .89, 1.1, .03]]) {
    place(mat, new T.CylinderGeometry(1, 1, h, 8, 1, false, Math.PI / 8).scale(w, 1, 2.25), 0, y, 2.38);
  }
  for (const x of [-.34, -.29, .29, .34]) place(gold, box(.013, .01, 4.14), x, .903, 2.38);
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1, z = 1.25 + Math.floor(i / 2) * 1.23;
    place(gold, lathe([[.001, 0], [.205, .003], [.29, .03], [.283, .04], [.18, .014], [.001, .015]], 24), .69 * s, .907, z);
    place(gold, ring(.55, .021).rotateX(Math.PI / 2), 1.55 * s, .012, z);
    spot('spot_board_' + (i + 1), 1.55 * s, 0, z);
  }
  flush(room);
  const chair = new T.Group();
  place(gold, lathe([[.34, 0], [.35, .055], [.075, .11], [.08, .41], [.34, .47]], 12), 0, 0, 0);
  place(velvet, orb(.46, .12, .43), 0, .5, 0);
  place(gold, orb(.45, .7, .105), 0, 1, -.42);
  place(velvet, orb(.41, .65, .135), 0, 1, -.39);
  flush(chair);
  for (let i = 1; i <= 6; i++) {
    const seat = room.getObjectByName('spot_board_' + i);
    const copy = chair.clone();
    copy.name = 'chair_' + i;
    copy.rotation.y = Math.sign(-seat.position.x) * Math.PI / 2;
    seat.add(copy);
  }
  spot('spot_actor', 0, 0, -.38);
  spot('spot_cam', 0, 1.6, 2.18);
  spot('spot_look', 0, 1.58, -.38);
  return room;
}
