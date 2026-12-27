"""The elevator: brass, buttoned red velvet, too many floors, and a looking glass that is really a second cabin."""
from set_lib import *

CAM = (0, -1.6, 1.45); LOOK = (0, 0, 1.36)
EYES = [(0, -1.6, 1.45), (.4, -1.4, 1.3), (-.4, -1.4, 1.6), (0, -.5, 1.4), (0, 0, 1.4)]
ROOM = [(x, y, z) for x in (-.8, 0, .8) for y in (-1.9, -.8, .5) for z in (.4, 1.4, 2.2)] + [(0, -4, 1.4), (-1, -3.6, 1.8), (1, -3.6, .8)]
WORLD = ('#3a1040', .18)
T1 = f'{HERE}/set_fonts/titan-one.ttf'
W, F0, F1, H = 1.12, -2.2, 1.1, 2.5


def warp(x, y, z):
    k = min(max(z, 0) / H, 1.1); e = min(1, max(0, (y - F0 - .15) / .5)) if y < 0 else min(1, max(0, (F1 + .02 - y) / .4)) * .6 + .4
    return (x * (1 + .1 * math.sin(math.pi * min(k, 1)) * e) + .05 * k * math.sin(1.6 * y) * e, y, z + .05 * k * math.sin(2.6 * x + .5) * e)


def tuft(k, o, u, v, nu, nv, cells, depth, mat, btn):
    """Diamond-buttoned upholstery."""
    o, u, v = Vector(o), Vector(u), Vector(v); n = u.cross(v).normalized(); cu, cv = cells
    def f(a, b, p):
        s, t = a * cu, b * cv; d1 = abs(math.sin(math.pi * (s + t) / 2)); d2 = abs(math.sin(math.pi * (s - t) / 2))
        return p + n * depth * (d1 * d2) ** .42
    k.grid(o, u, v, nu, nv, mat, fn=f)
    for i in range(cu + 1):
        for j in range(cv + 1):
            if (i + j) % 2 == 0: k.ball(.017, tuple(o + u * i / cu + v * j / cv + n * .012), btn, n=6, m=4, node='x_gold')


def build(sc):
    k = Kit(11); malachite = marble('#12906a', '#064a3c', '#b8ffb0', 2.4); k.warp = warp; G = extra('gold')
    red = velvet('#d0102e', '#6a0528'); brass = paint('#c8882a', '#5a3010', .3, .75); wd = wood('#9a4218', '#3a1006'); dark = flat('#1c0a18', .2)
    k.pivots = dict(doorL=(-.4, F0 - .02, 0), doorR=(.4, F0 - .02, 0), needle=(0, F1 - .1, 2.02), lever=(-.98, -.1, 1.12))
    k.grid((-W, F0, 0), (2 * W, 0, 0), (0, F1 - F0, 0), 10, 14, carpet('#c8102e', '#ff9a1a', '#5a1ac8', 1.0))
    for sx in (-1, 1): k.box((.12, F1 - F0, .02), (sx * (W - .06), (F0 + F1) / 2, 0), marble('#e8dcc8', '#c8a8b0', '#6a3a5a', 3), bevel=.006, cuts=(0, 8, 0))
    # side walls: wood wainscot, rail, tufted velvet, cornice
    for sx in (-1, 1):
        x = sx * W
        if sx < 0: tuft(k, (x, F0 + .1, 1.02), (0, F1 - F0 - .2, 0), (0, 0, 1.28), 48, 24, (12, 6), .085, red, G)
        else: tuft(k, (x, F1 - .1, 1.02), (0, F0 - F1 + .2, 0), (0, 0, 1.28), 48, 24, (12, 6), .085, red, G)
        k.box((.05, F1 - F0, .98), (x + sx * .02, (F0 + F1) / 2, 0), wd, bevel=0, cuts=(0, 10, 3))
        for i in range(4):
            y = F0 + .5 + i * .77; k.box((.035, .6, .62), (x - sx * .01, y, .2), wd, bevel=.025, seg=2, cuts=(0, 2, 2), bulge=.05)
            k.box((.03, .42, .44), (x - sx * .03, y, .29), malachite, bevel=.02, cuts=(0, 2, 2), bulge=.05)
        k.box((.08, F1 - F0, .12), (x - sx * .01, (F0 + F1) / 2, 0), brass, bevel=.025, cuts=(0, 8, 0)); k.box((.07, F1 - F0, .07), (x - sx * .02, (F0 + F1) / 2, .96), brass, bevel=.02, cuts=(0, 10, 0))
        k.box((.12, F1 - F0, .14), (x - sx * .02, (F0 + F1) / 2, 2.27), brass, bevel=.04, seg=2, cuts=(0, 10, 0))
        k.tube([(x - sx * .15, y, 1.0 + .012 * math.sin(9 * y)) for y in np.linspace(F0 + .25, F1 - .3, 12)], .034, G, n=9, res=1, node='x_gold')
        for y in (F0 + .45, -.55, F1 - .5): k.tube([(x, y, .94), (x - sx * .1, y, .93), (x - sx * .15, y, 1.0)], .016, G, n=6, res=3, node='x_gold')
    # ceiling: coffer, petals, and one big yolk of a lamp
    k.grid((-W, F1, H), (2 * W, 0, 0), (0, F0 - F1, 0), 8, 10, paint('#7a1640', '#3a0c1c', .3))
    for r0, z in ((.92, 2.44), (.74, 2.4), (.56, 2.36)): k.tube([(r0 * math.cos(a), -.35 + r0 * 1.05 * math.sin(a), z) for a in np.linspace(0, 2 * math.pi, 29)], .05, brass, n=7, res=1, cap=False)
    for i in range(12):
        a = i * math.pi / 6; k.ball(.12, (.45 * math.cos(a), -.35 + .45 * math.sin(a), 2.42), brass, n=8, m=5, sc=(1.5, .75, .35), rot=(0, .3, a))
    k.lathe([(0, 2.27), (.12, 2.275), (.22, 2.3), (.3, 2.35), (.33, 2.42)], (0, -.35, 0), extra('lamp'), n=24, node='lamp_ceiling')
    # back wall: brass frames the looking glass; the panel leans in from the right
    b = F1
    k.grid((-W, b + .012, 0), (2 * W, 0, 0), (0, 0, 1.0), 8, 4, wd)
    k.grid((-W, b + .012, 1.84), (2 * W, 0, 0), (0, 0, H - 1.84), 8, 4, velvet('#a80c40', '#4a0628'))
    k.box((2 * W, .07, .08), (0, b - .02, .96), brass, bevel=.02, cuts=(8, 0, 0)); k.box((2 * W, .07, .09), (0, b - .02, 1.78), brass, bevel=.025, cuts=(8, 0, 0))
    for i in range(3): k.box((.56, .04, .62), (-.68 + i * .68, b, .2), malachite, bevel=.025, seg=2, bulge=.04, cuts=(2, 0, 2))
    k.box((2 * W, .08, .12), (0, b - .02, 0), brass, bevel=.025, cuts=(8, 0, 0))
    for x in (-1.04, -.34, .34, 1.04):
        if abs(x) > 1: k.lathe([(.1, 0), (.11, .1), (.07, .22), (.065, .9), (.075, 1.4), (.07, 1.9), (.1, 2.15), (.14, 2.3), (.15, 2.5)], (x, b - .04, 0), brass, n=14, lobes=(7, .07))
        else: k.box((.035, .05, .8), (x, b - .01, 1.0), brass, bevel=.012, cuts=(0, 0, 3))
    k.grid((-W, b + .004, 1.0), (2 * W, 0, 0), (0, 0, .8), 8, 4, extra('glass'), node='x_glass')
    # dial: a fat half clock of floors
    X = k.X; k.X = k.T((0, b - .03, 2.02))
    k.add([(0, -.012, 0)] + [(.36 * math.cos(a), -.012, .36 * math.sin(a)) for a in np.linspace(0, math.pi, 25)], [(0, i, i + 1) for i in range(1, 25)], flat('#fff0c8', .15, '#c07a2a'))
    k.tube([(.37 * math.cos(a), -.01, .37 * math.sin(a)) for a in np.linspace(0, math.pi, 19)], .036, G, n=8, res=1, node='x_gold')
    k.tube([(-.41, -.01, -.02), (0, -.02, -.045), (.41, -.01, -.02)], .034, G, n=8, res=5, node='x_gold')
    for i, t in enumerate(['B7', '1', '9', '66', '99', 'P']):
        a = math.pi * (1 - (i + .5) / 6)
        k.text(t, (.255 * math.cos(a), -.018, .255 * math.sin(a) + .005), .085, flat('#c80a3a' if i in (0, 5) else '#2a0c2a', 0), (math.pi / 2, -(a - math.pi / 2) * .6, 0), .002, T1)
    for i in range(25):
        a = math.pi * i / 24; k.box((.006, .004, .03), (.325 * math.cos(a), -.016, .325 * math.sin(a)), dark, bevel=0, rot=(0, -(a - math.pi / 2), 0), base=False)
    k.X = X
    k.add([(-.02, 0, -.05), (.02, 0, -.05), (.012, 0, .2), (0, 0, .3), (-.012, 0, .2), (0, -.02, 0), (0, -.012, .2)], [(0, 1, 5), (1, 2, 6, 5), (2, 3, 6), (3, 4, 6), (4, 0, 5, 6)], extra('plastic'), node='needle', M=k.T((0, b - .08, 2.02)), warp=False)
    k.ball(.035, (0, b - .08, 2.02), G, n=10, m=6, node='x_gold')
    # the absurd button panel
    def panel(M, nx, ny, w, h, q):
        X = k.X; k.X = X @ M; r = random.Random(q)
        k.box((w + .1, .06, h + .1), (0, .02, -.05), brass, bevel=.03, seg=2, cuts=(1, 0, 3)); k.box((w, .02, h), (0, -.012, 0), dark, bevel=.008)
        cs = ['#ffcf5a', '#ffcf5a', '#ffe9b0', '#ff8a1a', '#ff2a90', '#b8ff20', '#7a3aff']; s = min(w / nx, (h - .16) / ny)
        for j in range(ny):
            for i in range(nx):
                x, z = (i - (nx - 1) / 2) * w / nx * .95, .03 + (j + .5) * (h - .18) / ny; on = r.random() < .72
                k.lathe([(s * .46, 0), (s * .36, .013)], (x, -.021, z), brass, n=7, rot=(math.pi / 2, 0, 0))
                k.lathe([(s * .33, .01), (s * .2, .027)], (x, -.021, z), glow(r.choice(cs), .75) if on else flat('#e8dcc0', .1), n=7, rot=(math.pi / 2, 0, 0))
        k.box((w * .82, .012, .11), (0, -.022, h - .135), glow('#1c0408', .5), bevel=.004); k.text('B7', (0, -.031, h - .078), .105, glow('#ff4a1a', 1.6), (math.pi / 2, 0, 0), .002, T1)
        k.X = X
    panel(k.T((.7, b - .16, 1.0), (0, 0, -.42)), 7, 15, .42, .98, 3)
    # operator's corner: lever and stool
    k.lathe([(.13, 0), (.13, .05), (.1, .07), (0, .08)], (-W + .06, -.1, 1.12), brass, n=18, rot=(0, math.pi / 2, 0))
    k.tube([(-.98, -.1, 1.12), (-.93, -.12, 1.2), (-.86, -.18, 1.3)], .017, G, n=7, res=3, node='lever', warp=False); k.ball(.04, (-.86, -.18, 1.32), G, n=10, m=7, node='lever', warp=False)
    k.X = k.T((-.72, .62, 0))
    for i in range(3):
        a = i * 2.094 + .5; k.tube([(.05 * math.cos(a), .05 * math.sin(a), .5), (.14 * math.cos(a), .14 * math.sin(a), .22), (.17 * math.cos(a), .17 * math.sin(a), .02)], .018, G, n=6, res=4, node='x_gold')
    k.lathe([(.16, .5), (.2, .52), (.21, .57), (.18, .62), (.08, .64), (0, .635)], (0, 0, 0), red, n=20, lobes=(10, .03)); k.X = X
    # gold drips along the cornice
    drip = lambda x, y, z, L: k.tube([(x, y, z), (x, y, z - L), (x, y, z - L - .02)], lambda t: .012 + .013 * t * t, G, n=6, res=1, node='x_gold')
    for sx in (-1, 1):
        for i in range(16): drip(sx * (W - .09), F0 + .2 + i * .2, 2.3, .05 + .06 * abs(math.sin(i * 1.9)))
    for i in range(10):
        x = -.95 + i * .211
        if abs(x) > .4: drip(x, b - .08, 2.42, .04 + .07 * abs(math.sin(i * 2.3)))
    # front wall and doors (behind the player)
    y = F0
    for sx in (-1, 1): k.box((W - .8, .16, H), (sx * (W + .8) / 2, y, 0), brass, bevel=.02, cuts=(0, 0, 5))
    k.box((1.6, .16, H - 2.12), (0, y, 2.12), brass, bevel=.02, cuts=(5, 0, 0))
    for sy, rz in ((y + .1, math.pi), (y - .1, 0)): k.text('MIND THE DEBT', (0, sy, 2.3), .15, flat('#5a0a2a', .1), (math.pi / 2, 0, rz), .008, T1)
    for sx, nm in ((-1, 'doorL'), (1, 'doorR')):
        nd = 'baked:' + nm; m = paint('#e0a040', '#6a3a14', .35, .7); ln = paint('#6a1030', '#c8882a', .1)
        k.box((.8, .05, 2.12), (sx * .4, y - .02, 0), m, bevel=.01, cuts=(1, 0, 5), node=nd)
        for sy in (-1, 1):
            for i in range(5): k.tube([(sx * .79, y - .02 + sy * .03, .3), (sx * (.8 - .14 * (i + 1)), y - .02 + sy * .03, .3 + .34 * (i + 1)), (sx * (.8 - .14 * (i + 1)), y - .02 + sy * .03, 2.05)], .013, ln, n=5, res=1, node=nd, smooth_path=False)
            k.lathe([(.13, 0), (.12, .02), (.05, .035), (0, .037)], (sx * .3, y - .02 + sy * .024, 1.1), ln, n=14, rot=(sy * -math.pi / 2, 0, 0), node=nd)
    k.spot('actor', (0, 0, 0)); k.spot('cam', CAM); k.spot('look', LOOK); k.spot('outside', (0, -4.2, 1.4)); k.spot('panel', (.6, .85, 1.5))
    o = k.build(); light_lamps(o, dict(lamp_ceiling=('#fff0c8', 5)))
    area((0, -.35, 2.24), (0, -.35, 0), .6, '#fff0d8', 40); point((0, -.35, 2.18), '#ffdca0', 7, .25)
    area((-.9, .9, .12), (-.4, .6, 2.4), .3, '#ff2a90', 11); area((.95, .3, .1), (1.0, .2, 2.4), (.3, .6), '#7a24ff', 16); area((-.95, -.8, .1), (-1.0, -.8, 2.4), (.3, .9), '#ff7a1a', 9)
    area((.62, .72, 1.95), (.3, .5, 1.2), (.4, .1), '#b8ff20', 4); area((0, -2.0, 1.6), (0, .5, 1.6), (.8, .8), '#ffe0c0', 7)
    area((-.4, .9, 2.44), (0, 1.1, 1.9), (.8, .1), '#ffd080', 4)
    area((0, -4.4, 2.9), (0, F0, 1.4), (1.6, .5), '#ffd0a0', 60); area((-2.4, -3.2, .3), (0, F0, 1.4), .6, '#ff2a90', 18)
    return k, o


def post(objs):
    mirror(objs, ['baked', 'doorL', 'doorR', 'lamp_ceiling'], F1 + .006)
    cull_mirror(objs, [(x, y, z) for x in (-.6, 0, .6) for y in (-5, -1.7, -.4) for z in (1.1, 1.75)], F1 + .006, .9, 1.9, 1.3)
