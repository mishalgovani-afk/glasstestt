"""OmniGorge headquarters: a building that has eaten too much. 60 units tall, front = -Y (glTF +Z)."""
from set_lib import *

HIDDEN = .1; OUTNAME = 'tower'
EYES = [(60 * math.sin(a), -60 * math.cos(a), z) for a in np.linspace(-1.9, 1.9, 6) for z in (6, 40)] + [(0, -26, 3), (8, -24, 48), (0, -30, 58)]
ROOM = [(50 * math.sin(a), -50 * math.cos(a), z) for a in np.linspace(0, 6.28, 9)[:-1] for z in (3, 30, 75)] + [(0, -14, 52), (0, -10, 53)]
WORLD = ('#6a4ac0', .55); CAM = (0, -75, 14); LOOK = (0, 0, 31)
T1 = f'{HERE}/set_fonts/titan-one.ttf'
KEY = [(0, 9.6), (3, 9.2), (8, 7.6), (14, 7.4), (21, 9.6), (27, 10.8), (31, 10.4), (37, 7.8), (43, 5.6), (47, 5.3), (50, 6.4)]


def R(z):
    for (a, ra), (b, rb) in zip(KEY, KEY[1:]):
        if z <= b: t = (z - a) / (b - a); t = t * t * (3 - 2 * t); return ra + (rb - ra) * t
    return KEY[-1][1]


def off(z): return 2.6 * math.sin(z / 50 * 4.1) + z * .035, -1.6 * math.sin(z / 50 * math.pi) ** 2


def S(a, z, pad=0.):
    """Point on the skin: a rounded square that leans, bulges and sags. a = 0 is the front."""
    c, s = math.cos(a), math.sin(a); e = 3.2
    r = (R(z) + pad) / (abs(c) ** e + abs(s) ** e) ** (1 / e) * (1 + .025 * math.sin(3 * a + z * .3))
    ox, oy = off(z); sag = .45 * math.sin(2 * a + z * .22) * min(1, z / 8)
    return Vector((r * s + ox, -r * c * .9 + oy, z + sag))


def ring(k, prof, mat, n=56, **kw):
    """Moulding: prof = [(pad, z)...] swept around the skin."""
    V = [S(2 * math.pi * i / n, z, p)[:] for p, z in prof for i in range(n)]; F = []
    for j in range(len(prof) - 1):
        for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; F.append((a, b, b + n, a + n))
    k.add(V, F, mat, **kw)


@cached
def facade():
    n = N('facade'); v = n.pw; z = n.sep(v)[2]
    c = n.ramp(n.math('DIVIDE', z, 50.), [(0, '#3a2c22'), (.16, '#7a5a3c'), (.42, '#c98a5a'), (.75, '#e8b890'), (1, '#fff0d8')])
    c = n.mix(n.math('MULTIPLY', n.step(n.noise(v, .35, 6, .62), .4, .72), .5), c, '#6a2a4a')
    c = n.mix(n.math('MULTIPLY', n.step(n.noise(n.scale(v, (1.3, 1.3, .07)), 1, 6, .62), .5, .72), .75), c, '#24140c')
    foot = n.math('SUBTRACT', 1., n.step(n.math('ADD', z, n.math('MULTIPLY', n.noise(v, .4, 5), 9.)), 5., 17.))
    c = n.mix(n.math('MULTIPLY', foot, .85), c, '#1a120c')
    c = n.mix(n.math('MULTIPLY', n.math('MULTIPLY', foot, n.step(n.noise(v, .6, 6), .52, .62)), .7), c, '#5a7a14')
    return n.out(c, n.noise(v, 2, 6, .65), .5, .12)


def build(sc):
    k = Kit(5); f = facade(); G = extra('gold'); r = random.Random(2); n = 56
    # floors: window band + fat ledge each storey
    z = 6.2; row = 0; V, F, U = [], [], []
    while z < 49:
        h = 1.22; b0, b1 = z + .28, z + h - .14
        belt = 25.0 < z < 28.2
        ring(k, [(-.12, z + h - .1), (.16, z + h - .1), (.24, z + h + .05), (.16, z + h + .24), (-.12, z + h + .28)], f, n)
        if not belt:
            o = len(V)
            for i in range(n + 1):
                a = 2 * math.pi * i / n; V += [S(a, z + .1, -.1)[:], S(a, z + h, -.1)[:]]; U += [(i * 1., row), (i * 1., row + 1.)]
            for i in range(n): q = o + 2 * i; F.append((q, q + 2, q + 3, q + 1))
        else: ring(k, [(-.1, z + .1), (-.1, z + h)], f, n)
        z += h; row += 1
    k.add(V, F, extra('screen'), 'windows', uv=U, smooth=60)
    top = z
    ring(k, [(0, 0), (.3, .4), (.05, 1.), (.0, 3.4), (.5, 3.9), (.6, 5.2), (.1, 5.9), (.1, 6.3)], f, n)
    ring(k, [(.1, top), (.6, top + .4), (.3, top + 1.), (-4, top + 1.1)], f, n)
    # melting pilasters
    for i in range(16):
        a = 2 * math.pi * (i + .5) / 16; pts = [S(a + .03 * math.sin(z_ * .4 + i), z_, .12) for z_ in np.linspace(3.5, 48.6, 17)]
        k.tube(pts, lambda t, i=i: .42 - .2 * t + .1 * math.sin(t * 22 + i * 2), f, n=6, res=1, cap=False)
    # belt straining over the belly, gold buckle, popped shirt buttons
    ring(k, [(.2, 25.2), (.75, 25.35), (.85, 26.6), (.75, 27.9), (.2, 28.05)], flat('#5a1020', .5, '#1a0408', .6), n)
    fr = lambda z_, p=.0, a=0.: S(a, z_, p)
    def bar(pts, rad): k.tube(pts, rad, G, n=8, res=4, node='x_gold')
    c = fr(26.6, 1.25)
    for sx in (-1, 1): bar([c + Vector((sx * 2.2, .25, -2.1)), c + Vector((sx * 2.35, .2, 0)), c + Vector((sx * 2.2, .25, 2.1))], .42)
    for sz in (-1, 1): bar([c + Vector((-2.3, .25, sz * 2.05)), c + Vector((0, 0, sz * 2.25)), c + Vector((2.3, .25, sz * 2.05))], .42)
    bar([c + Vector((-2.4, .1, 0)), c + Vector((0, -.3, .1)), c + Vector((2.6, .05, -.1))], .3)
    # red necktie awning down the neck
    V = []; zz = np.linspace(48.6, 30.2, 12)
    for j, z_ in enumerate(zz):
        t = j / 11; w = (.75 if j == 0 else .5 + 1.25 * t) * (1 if j < 10 else (.98 if j == 10 else .06)); p = S(0, z_, .75 + .25 * math.sin(j * 1.3)); dx = .8 * math.sin(t * 5)
        V += [(p.x - w + dx, p.y + .25, p.z), (p.x + dx, p.y - .12, p.z), (p.x + w + dx, p.y + .25, p.z)]
    @cached
    def tie():
        m = N('tie'); v = m.pw; x, y, z__ = m.sep(v); s = m.math('PINGPONG', m.math('MULTIPLY', m.math('ADD', x, z__), .55), 1.)
        return m.out(m.mix(m.step(s, .45, .52), '#d8103a', '#ff8a1a'))
    k.add(V, [(j * 3 + i, j * 3 + i + 3, j * 3 + i + 4, j * 3 + i + 1) for j in range(11) for i in range(2)], tie())
    k.ball(1.0, tuple(S(0, 49.0, .8)), tie(), n=12, m=7, sc=(1.1, .7, .8))
    # sign across the chest
    word = 'OMNIGORGE'
    for i, ch in enumerate(word):
        a = (i - 4) * .152; p = S(a, 22.6 - .5 * math.cos(a * 2), .55); q = S(a + .02, 22.6, .55) - S(a - .02, 22.6, .55); yaw = math.atan2(q.y, q.x)
        k.text(ch, tuple(p), 1.95, extra('lamp'), (math.pi / 2 - .16, 0, yaw), .16, T1, node='lamp_sign', res=1, warp=False)
        k.box((1.72, .35, 2.5), tuple(p + Vector((0, .5, 0))), flat('#2a1030', .4, '#0c0410', 1.), bevel=.12, rot=(-.16, 0, yaw), base=False)
    # filthy base: mouth-like entrance, vents, pipes, stacks
    p = S(0, 2.5, .2)
    k.lathe([(0, 0), (2.9, 0), (3.1, .5), (2.6, .9)], (p.x, p.y + .3, 1.5), flat('#160a12', .2), n=22, rot=(math.pi / 2, 0, 0), sc=(1.15, 1.1, 1))
    k.tube([(p.x + 3.4 * math.cos(a), p.y - .4, 1.5 + 3.1 * math.sin(a)) for a in np.linspace(-.35, math.pi + .35, 14)], .5, paint('#c8882a', '#2a1a10', .8, .6, .3), n=8, res=1)
    for i in range(7): x = p.x - 2.55 + i * .85; k.box((.6, .5, 1.1), (x, p.y - .55, 3.9 - .9 * ((x - p.x) / 2.6) ** 2 - .5), flat('#f0dca0', .7, '#6a4a10', .8), bevel=.12, seg=1, taper=1.15)
    k.box((4.4, 1.0, 1.4), (p.x, p.y - .2, .1), glow('#ff7a1a', 1.6, '#401408'), bevel=.1)
    for i in range(4): k.box((7.6 - i * .5, 3.4 - i * .7, .3), (p.x, p.y - 1.6 + i * .3, i * .28 - .05), concrete('#8a7a68', '#4a3a48', '#1a0c08', .3), bevel=.08)
    pm = [rust('#a8481a', '#3a160a', '#3a6a4a'), rust('#c06a2a', '#4a200a', '#c06a2a')]
    for i in range(9):
        a = r.uniform(.5, 5.8); h = r.uniform(7, 17); rr = r.uniform(.28, .6)
        pts = [S(a, 0, 2.2), S(a, 2.5, 1.6), S(a + .04, h * .5, .8), S(a - .05, h * .8, .9), S(a + .1, h, .5), S(a + .12, h + .6, -.6)]
        k.tube(pts, rr, pm[i % 2], n=8, res=3)
        for q in (1, 3): d = (pts[q + 1] - pts[q - 1]).normalized(); k.cyl(rr * 1.4, rr * .8, tuple(pts[q]), pm[1], n=10, rot=d.to_track_quat('Z', 'Y').to_euler())
    for i, (a, h) in enumerate(((1.0, 15), (1.25, 12), (5.1, 14), (3.4, 16))):
        p2 = S(a, 0, 3.0); k.lathe([(1.35, 0), (1.05, 2), (.8, h * .7), (.75, h - 1), (1.0, h - .7), (1.0, h), (.7, h), (.65, h - 1)], (p2.x, p2.y, 0), wall('#8a3a2a', '#e8d8c0', '#d8202a', h * .8, '#1a100c'), n=14, world=True)
    for i in range(14):
        a = r.uniform(-1.4, 1.4); z_ = r.uniform(4, 17)
        if abs(a) < .45 and z_ < 6: continue
        q = S(a, z_, .7); k.box((1.5, .9, 1.0), tuple(q), paint('#8a8a80', '#4a2a18', .9, .56, .5), bevel=.12, rot=(0, 0, -a * .9), base=False)
        k.lathe([(.38, 0), (.3, .06), (0, .02)], tuple(q + Vector((math.sin(a) * .5, -.5 * math.cos(a), 0))), flat('#1c1418', .1), n=10, rot=(math.pi / 2, 0, a))
    # pavement
    k.lathe([(17, -.4), (17, 0), (16.6, .1), (0, .1)], (.4, 0, -.05), concrete('#6a5a5a', '#342838', '#120a0c', .12), n=40)
    # ---- the crown: a gold mouth, open to the sun
    ox, oy = off(50); C = Vector((ox + .2, oy - .3, 51.0)); X = k.X
    lip = lambda rad, z0, th, op: None
    k.X = Matrix.Translation(C) @ Matrix.Rotation(.10, 4, 'X')
    k.lathe([(4.6, -1.1), (6.6, -.4), (7.7, .6), (8.1, 1.5), (7.9, 1.9), (7.3, 1.7), (6.6, 1.0), (5, .7), (0, .6)], (0, 0, 0), G, n=36, node='x_gold', lobes=(12, .012))
    k.lathe([(0, .62), (6.4, .98)], (0, 0, .06), flat('#a80a30', .5, '#4a0418', .5), n=28)
    k.X = Matrix.Translation(C + Vector((0, 5.2, 1.4))) @ Matrix.Rotation(-.50, 4, 'X') @ Matrix.Translation((0, -5.2, 0))
    k.lathe([(5.2, .55), (6.6, .35), (7.3, .0), (7.9, .2), (8.1, .8), (7.6, 2.0), (6.3, 3.3), (4.2, 4.2), (2, 4.6), (0, 4.7)], (0, 0, 0), G, n=36, node='x_gold', lobes=(12, .012))
    k.lathe([(6.6, .32), (5.0, 1.1), (0, 1.9)], (0, 0, 0), flat('#c80e3a', .5, '#5a0418', .5), n=28)
    # crown points
    for i in range(9):
        a = 2 * math.pi * i / 9 + .17; h = 3.3 + .7 * math.sin(i * 2.4); b = Vector((5.0 * math.sin(a), -5.0 * math.cos(a), 3.6)); o_ = Vector((math.sin(a), -math.cos(a), 0))
        k.tube([b, b + o_ * .5 + Vector((0, 0, h * .55)), b + o_ * .3 + Vector((0, 0, h))], lambda t: .95 * (1 - t) ** .8 + .12, G, n=8, res=4, node='x_gold'); k.ball(.42, tuple(b + o_ * .3 + Vector((0, 0, h + .2))), extra('lamp'), n=8, m=6, node='lamp_crown')
    iv = flat('#fff2d0', .4, '#b07a2a', .8)
    for i in range(13):
        a = (i - 6) * .235; k.box((1.35, .85, 1.5 if i % 6 else 2.1), (6.85 * math.sin(a), -6.85 * math.cos(a), .35), iv if i != 8 else G, bevel=.25, seg=2, rot=(math.pi, 0, a), node='baked' if i != 8 else 'x_gold')
    k.X = Matrix.Translation(C) @ Matrix.Rotation(.10, 4, 'X')
    for i in range(12):
        a = (i - 5.5) * .235; k.box((1.3, .85, 1.35), (6.85 * math.sin(a), -6.85 * math.cos(a), 1.0), iv, bevel=.25, seg=2, rot=(0, 0, a))
    # tongue rolling out as a balcony, throat glow
    k.tube([(0, 3, 1.3), (0, -2, 1.7), (0, -6, 2.1), (0, -8.6, 1.6), (0, -9.8, .1), (.2, -9.9, -1.6)], lambda t: 1.75 - .5 * t, flat('#ff3a6a', .4, '#a00a3a', .5), n=12, res=4)
    k.ball(1.5, (0, 2.6, 3.4), extra('lamp'), n=14, m=10, node='lamp_throat')
    k.X = X
    # gold running down the neck
    for i in range(20):
        a = 2 * math.pi * i / 20 + r.uniform(-.1, .1); L = r.uniform(1.5, 9); rr = r.uniform(.3, .6)
        if abs(math.sin(a / 2)) < .2: L = 1.5
        pts = [C + Vector((7.2 * math.sin(a), -7.2 * math.cos(a), .0)), C + Vector((6.1 * math.sin(a), -6.0 * math.cos(a), -1.3))] + [S(a, 49.4 - L * t, .45) for t in (0, .33, .66, 1)]
        k.tube(pts, lambda t, rr=rr: rr * (1.25 - .75 * min(1, t * 1.4) + (.75 * max(0, t - .72) / .28)), G, n=7, res=3, node='x_gold'); k.ball(rr * 1.25, tuple(pts[-1]), G, n=8, m=6, node='x_gold')
    k.spot('mouth', tuple(C + Vector((0, -7, 3)))); k.spot('door', (p.x, p.y - 3, 1.5))
    o = k.build(); light_lamps(o, dict(lamp_sign=('#ff2f9a', 3), lamp_crown=('#ffb030', 5), lamp_throat=('#ff7a1a', 9)))
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.4; sun.color = srgb('#ffd0a0'); sun.angle = .04; so = bpy.data.objects.new('sun', sun)
    so.rotation_euler = (Vector((0, 0, 0)) - Vector((-5, -6, 5.5))).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(so)
    area((45, 5, 25), (0, 0, 25), (20, 50), '#ff2a90', 42000); area((-30, 35, 30), (0, 0, 30), (20, 50), '#7a24ff', 30000)
    area((-13, -16, 1), (-2, -4, 7), (6, 3), '#a8ff20', 1300); area((13, -14, 1), (3, -4, 6), (5, 3), '#ff8a1a', 1500)
    point(tuple(C + Vector((0, -1.5, 3.6))), '#ff8a2a', 2600, 1.); point(tuple(S(0, 22.6, 3.)), '#ff2f9a', 700, 1.5)
    return k, o
