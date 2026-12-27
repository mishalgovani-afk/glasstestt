"""B7: the mailroom and intern pit."""
from set_lib import *

CAM = (0, -1.6, 1.45); LOOK = (0, 0, 1.36)
EYES = [(0, -1.6, 1.45), (.5, -1.5, 1.2), (-.5, -1.5, 1.7), (0, -.2, 1.3), (0, -2.2, 1.0)]
ROOM = [(x, y, z) for x in (-2.2, 0, 2.2) for y in (-1.8, .8, 3, 5) for z in (.5, 1.5, 2.2)]
T1 = f'{HERE}/set_fonts/titan-one.ttf'; T2 = f'{HERE}/set_fonts/chango.ttf'
W, D0, D1, H = 3.1, -2.6, 6.6, 2.75


def warp(x, y, z):
    k = max(0, z) / H
    x2 = x + .13 * k * math.sin(1.1 * y + .4) + .09 * math.sin(math.pi * k) * math.copysign(1, x) * min(1, abs(x) / 2.4) * (1 + .5 * math.sin(2.1 * y))
    z2 = z - .16 * k ** 2 * (.5 + .5 * math.sin(1.55 * y + 1.9 + .5 * x)) + .03 * k * math.sin(2 * x)
    return (x2, y + .05 * k * math.sin(1.7 * x), z2)


def stack(k, x, y, h, w=.3, d=.24, lean=(0, 0), seed=0, seg=0):
    r = random.Random(seed); z = 0; mats = [paper(), paper('#f6f1e6', '#c0b6a4'), paper('#e9d9b4', '#a88a50'), paper('#f2c7d6', '#b06a88'), paper('#d6ecb8', '#86a050')]
    mw = [6, 6, 3, 1, 1]; px = py = 0
    while z < h:
        t = r.uniform(.05, .17); f = z / h
        px += r.uniform(-.012, .012); py += r.uniform(-.012, .012)
        k.box((w * r.uniform(.86, 1.1), d * r.uniform(.86, 1.1), t), (x + px + lean[0] * f * f, y + py + lean[1] * f * f, z), r.choices(mats, mw)[0],
              bevel=.012 if seg else 0, rot=(r.uniform(-.02, .02) + lean[1] * f * -.5, lean[0] * f * .6 + r.uniform(-.02, .02), r.uniform(-.16, .16)), smooth=0)
        z += t * .985
    # loose top sheets
    for i in range(3):
        sheet(k, (x + px + lean[0], y + py + lean[1], z + .004 + i * .006), r.uniform(-.8, .8), r, curl=r.uniform(.02, .09))


def sheet(k, p, a, r, curl=.05, tilt=(0, 0), s=1.):
    M = k.T(p, (tilt[0], tilt[1], a)); V = []; F = []
    for j in range(4):
        for i in range(3):
            u, v = i / 2 - .5, j / 3 - .5
            V.append((u * .21 * s, v * .297 * s, curl * ((v * 1.7) ** 2 + .6 * u * v * 2)))
    for j in range(3):
        for i in range(2):
            q = j * 3 + i; F += [(q, q + 1, q + 4, q + 3)]
    n = len(V); V += [(a_, b_, c_ - .0015) for a_, b_, c_ in V]; F += [tuple(reversed([i + n for i in f])) for f in F]
    k.add(V, F, printed(), M=M)


@cached
def printed():
    n = N('printed'); v = n.pc; x, y, _ = n.sep(v)
    ln = n.math('PINGPONG', n.math('MULTIPLY', y, 60.), 1.)
    wd = n.noise(n.scale(n.shift(v), (55, 4, 0)), 1, 2)
    t = n.math('MULTIPLY', n.math('MULTIPLY', n.step(ln, .55, .7), n.step(wd, .42, .5)), n.step(n.math('ABSOLUTE', x), .088, .08))
    c = n.mix(n.math('MULTIPLY', t, .75), n.mix(n.rnd, '#fbf6ea', '#ecdcb8'), '#2a2038')
    return n.out(c)


def flange_pipe(k, pts, r, mat, gap=1.1, fm=None, n=10, res=5):
    k.tube(pts, r, mat, n=n, res=res)
    for i in range(len(pts)):
        a = Vector(pts[max(i - 1, 0)]); b = Vector(pts[min(i + 1, len(pts) - 1)]); d = (b - a).normalized(); p = Vector(pts[i])
        rot = d.to_track_quat('Z', 'Y').to_euler()
        k.cyl(r * 1.45, r * .55, tuple(p - d * r * .27), fm or mat, n=n, bev=r * .08, rot=rot)


def valve(k, p, r, col='#d8162a', rot=(math.pi / 2, 0, 0)):
    M = k.X; k.X = M @ k.T(p, rot)
    m = paint(col, '#6b6b6b', .4)
    k.tube([(r * math.cos(a), r * math.sin(a), .05 + .012 * math.sin(3 * a)) for a in np.linspace(0, 2 * math.pi, 15)], r * .16, m, n=6, res=1, cap=False)
    for i in range(3):
        a = i * math.pi / 3; k.tube([(-r * math.cos(a), -r * math.sin(a), .05), (r * math.cos(a), r * math.sin(a), .05)], r * .09, m, n=5)
    k.cyl(r * .22, .09, (0, 0, 0), m, 8); k.X = M


def build(sc):
    k = Kit(7); k.warp = warp; r = random.Random(3)
    green, cream = '#2f8a5c', '#d9cfa8'
    wl = wall(green, cream, '#e0307a', 1.2)
    # shell
    k.grid((-W, D0, 0), (2 * W, 0, 0), (0, D1 - D0, 0), 14, 20, checker('#d8c896', '#5a2a86', .5))
    k.grid((-W, D0, 0), (0, D1 - D0, 0), (0, 0, H), 34, 12, wl)
    k.grid((W, D1, 0), (0, D0 - D1, 0), (0, 0, H), 34, 12, wl)
    k.grid((-W, D1, 0), (2 * W, 0, 0), (0, 0, H), 18, 10, wl)
    k.grid((W, D0, 0), (-2 * W, 0, 0), (0, 0, H), 8, 5, wl)
    k.grid((-W, D1, H), (2 * W, 0, 0), (0, D0 - D1, 0), 14, 30, concrete('#a89a86', '#564a5e'))
    # skirting, fat melting columns and beams
    for sx in (-1, 1):
        k.tube([(sx * (W - .02), y, .06) for y in np.linspace(D0, D1, 12)], .07, paint('#7a1f4a'), n=6, res=1)
    for y in (.9, 3.4, 5.9):
        k.box((2 * W, .3, .26), (0, y, H - .24), concrete('#b8a890', '#5a4a60'), bevel=.05, seg=2, cuts=(9, 0, 0), world=True)
        for sx in (-1, 1):
            pr = [(.34, 0), (.36, .1), (.27, .28), (.21, .7), (.2, 1.3), (.22, 1.8), (.3, 2.25), (.42, 2.6), (.5, 2.75)]
            k.lathe(pr, (sx * (W - .06), y, 0), wall('#c94a1c', cream, '#2b1a3a', 1.2), n=14, world=True)
    # ceiling pipes running to the vanishing point
    ys = [-2.4, -.6, 1.2, 3., 4.8, 6.5]
    flange_pipe(k, [(-.98 + .05 * math.sin(y * 2), y, 2.36 + .04 * math.sin(y * 3)) for y in ys], .13, rust(col='#3f8f6a'), n=12)
    flange_pipe(k, [(-.62 + .04 * math.sin(y * 2 + 2), y, 2.44) for y in ys], .075, paint('#e0561a', '#8a8a86'))
    flange_pipe(k, [(1.08 + .06 * math.sin(y * 1.5 + 1), y, 2.4) for y in ys], .1, paint('#8a2be0', '#9a9a90'))
    flange_pipe(k, [(.78, y, 2.5) for y in ys], .045, rust('#c06a2a', '#5a2a14', '#c06a2a'))
    flange_pipe(k, [(1.75, y, 2.42 + .03 * math.sin(4 * y)) for y in ys], .15, paint('#c9c2b0', '#7a5a3a'), n=12)
    # droopy branch with a drip, right above the bucket
    flange_pipe(k, [(-.98, 2.2, 2.36), (-1.5, 2.22, 2.3), (-2.1, 2.2, 2.05), (-2.25, 2.2, 1.4), (-2.2, 2.2, .7), (-2.6, 2.2, .35), (-3.1, 2.2, .3)], .085, rust(col='#c8a020'), n=10)
    flange_pipe(k, [(1.08, 4.2, 2.4), (1.6, 4.25, 2.25), (2.3, 4.2, 2.2), (2.6, 4.2, 1.5), (2.62, 4.2, .1)], .08, paint('#8a2be0', '#9a9a90'))
    valve(k, (-2.2, 2.08, 1.35), .17); valve(k, (1.08, 1.75, 2.22), .13, '#f0b010', (0, 0, 0)); valve(k, (-.98, 3.7, 2.18), .15, '#d8162a', (0, 0, 0))
    # drooping cable swags
    for i in range(7):
        x = r.uniform(-.4, .6); y0 = r.uniform(.2, 5); L = r.uniform(.9, 1.7); s = r.uniform(.12, .3)
        k.tube([(x + .25 * math.sin(t * 5 + i), y0 + L * t, 2.62 - s * math.sin(math.pi * t)) for t in np.linspace(0, 1, 7)], .014, flat(r.choice(['#1c1424', '#c81e5a', '#1c1424', '#e8b010'])), n=5, res=2)
    # tube lamps
    for i, (x, y) in enumerate(((.1, .1), (.15, 2.5), (.05, 4.75))):
        k.box((.34, 1.16, .07), (x, y, 2.4), paint('#e9e4d2', '#8a7a5a', .7), bevel=.025, taper=.7, cuts=(0, 2, 0))
        for sx in (-.35, .35):
            k.tube([(x + sx * .3, y - .45, 2.46), (x + sx * .3, y - .45, 2.72)], .008, flat('#3a3040'), n=4)
        for sx in (-.08, .08):
            k.tube([(x + sx, y - .52, 2.375), (x + sx, y, 2.372), (x + sx, y + .52, 2.375)], .021, extra('lamp'), n=8, res=2, node=f'lamp_tube{i + 1}')
            for e in (-.54, .54): k.box((.05, .035, .07), (x + sx, y + e, 2.34), flat('#8a8590'), bevel=.008)
    # hanging B7 sign, right over the actor
    k.box((1.02, .09, .5), (.02, 2.0, 1.86), paint('#f2b200', '#6a3a10', .5), bevel=.05, seg=2, cuts=(3, 0, 1), rot=(.1, -.06, 0))
    k.box((.9, .02, .4), (.02, 1.95, 1.905), paint('#26123c', '#8a8a86', .3), bevel=.0, rot=(.1, -.06, 0))
    k.text('B7', (-.235, 1.915, 2.12), .37, glow('#ff2f9a', 2.2), (math.pi / 2 + .1, -.06, 0), .012, T2)
    k.text('MAIL &\nINTERNS', (.24, 1.915, 2.14), .125, glow('#d8ff3a', 1.5), (math.pi / 2 + .1, -.06, 0), .008, T1)
    for x in (-.4, .42): k.tube([(x, 2., 2.32), (x * 1.04, 2., 2.75)], .012, flat('#3a3040'), n=5)
    # elevator at the back
    ex = .95; y = D1
    mfr = paint('#b0702a', '#3a2010', .4, scale=.8)
    for sx in (-1, 1): k.box((.2, .22, 2.0), (ex + sx * .68, y - .08, 0), mfr, bevel=.05, seg=2, cuts=(0, 0, 4), bulge=.12)
    k.box((1.75, .26, .3), (ex, y - .08, 1.95), mfr, bevel=.08, seg=2, cuts=(4, 0, 0))
    for sx in (-1, 1):
        k.box((.56, .06, 1.95), (ex + sx * .285, y - .06, 0), paint('#c8bfae', '#6a5a58', .6), bevel=.015, cuts=(0, 0, 4))
        k.box((.36, .03, .7), (ex + sx * .285, y - .1, .2), paint('#a89c8e', '#6a5a58', .6), bevel=.02)
        k.box((.36, .03, .72), (ex + sx * .285, y - .1, 1.08), paint('#a89c8e', '#6a5a58', .6), bevel=.02)
    k.box((.022, .02, 1.9), (ex, y - .1, .02), glow('#ff3aa0', 7.), bevel=0)
    k.lathe([(.27, 0), (.27, .05), (.2, .08), (0, .08)], (ex, y - .2, 2.18), flat('#f5ead0', .2), n=20, rot=(math.pi / 2, 0, 0))
    k.tube([(ex + .27 * math.cos(a), y - .24, 2.18 + .27 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 21)], .028, extra('gold'), n=6, res=1, node='x_gold', cap=False)
    k.tube([(ex, y - .3, 2.18), (ex - .15, y - .3, 2.08)], lambda t: .022 * (1 - t) + .005, flat('#d8102a', 0), n=6)
    k.cyl(.035, .04, (ex + .98, y - .02, 1.1), glow('#b8ff20', 6.), n=10, rot=(math.pi / 2, 0, 0)); k.box((.14, .03, .3), (ex + .98, y - .0, .95), mfr, bevel=.01)
    # pigeonholes, left wall and back-left
    def cubbies(M, nx, ny, seed, cw=.3, ch=.24, dp=.32):
        q = random.Random(seed); X = k.X; k.X = X @ M; wd = wood('#a8622a', '#4a1f0c')
        w, h = nx * cw, ny * ch
        k.grid((0, 0, 0), (w, 0, 0), (0, 0, h), 1, 1, flat('#2a1420'), world=False)
        for i in range(nx + 1): k.box((.028, dp, h + .02), (i * cw, -dp / 2, 0), wd, bevel=0, cuts=(0, 0, 3))
        for j in range(ny + 1): k.box((w + .02, dp, .026), (w / 2, -dp / 2, j * ch - .013), wd, bevel=0, cuts=(5, 0, 0))
        k.box((w + .16, dp + .08, .07), (w / 2, -dp / 2, h + .01), wd, bevel=.02, cuts=(5, 0, 0))
        cols = [paper(), paper('#f6f1e6', '#c0b6a4'), flat('#e2b26a'), flat('#d82a6a'), flat('#7ac020'), flat('#f0e8d8'), flat('#6a2ac0')]
        for i in range(nx):
            for j in range(ny):
                t = q.random(); x0, z0 = i * cw + .02, j * ch + .015
                if t < .12: continue
                if t < .55:
                    x = x0 + .01
                    while x < x0 + cw - .06:
                        th = q.uniform(.008, .035); k.box((th, q.uniform(.2, .32), q.uniform(.12, .19)), (x + th / 2, -.17 - q.uniform(0, .06), z0), q.choice(cols), bevel=0, rot=(0, q.uniform(-.12, .2), 0)); x += th + .012
                else:
                    z = z0
                    for _ in range(q.randint(1, 4)):
                        th = q.uniform(.015, .05); k.box((q.uniform(.17, .24), .28, th), (x0 + .13, -.17 - q.uniform(0, .07), z), q.choice(cols), bevel=0, rot=(0, 0, q.uniform(-.15, .15))); z += th
                    if z > z0 + .18: pass
        for j in range(ny):
            for i in range(nx): k.box((.11, .006, .035), (i * cw + cw / 2, -dp - .004, (j + 1) * ch - .03), flat('#f4ecd4', .2), bevel=0)
        k.X = X
    cubbies(k.T((-W + .06, 5.75, .75), (0, 0, math.pi / 2)) @ k.T((0, 0, 0), (0, 0, math.pi)) @ k.T((0, 0, 0)), 6, 6, 5)
    cubbies(k.T((-2.0, D1 - .03, .02)), 5, 7, 9, cw=.32, ch=.235)
    # paper towers
    st = [(-1.25, 1.35, 1.9, .34, .27, (.3, -.05)), (-2.62, 1.75, 1.35, .33, .26, (.05, .1)), (-1.05, 2.1, 1.5, .34, .26, (-.1, 0)), (-1.45, 2.9, 2.3, .36, .28, (.42, -.1)),
          (-.8, 3.6, 1.25, .32, .26, (0, 0)), (1.3, 2.6, 2.25, .36, .28, (-.38, -.1)), (1.75, 3.05, 1.75, .34, .26, (.1, 0)), (1.05, 3.2, 1.1, .32, .26, (-.05, 0)),
          (2.0, 2.5, 1.1, .34, .26, (.1, 0)), (1.65, 4.5, 2.0, .35, .28, (-.15, 0)), (-1.1, 4.7, 1.8, .34, .28, (.12, 0)), (-.55, 5.3, .8, .32, .26, (0, 0)),
          (.1, 5.9, .55, .34, .26, (0, 0)), (2.55, 5.2, 1.5, .4, .3, (0, 0)), (-2.65, 1.3, .8, .34, .27, (.05, 0)), (2.75, -.9, 1.2, .34, .27, (-.05, 0)), (-2.6, -1.2, 1.5, .34, .27, (.1, 0))]
    for i, (x, y, h, w, d, ln) in enumerate(st): stack(k, x, y, h, w, d, ln, 40 + i, seg=1 if y < 1.8 else 0)
    # sheets on the floor and in the air
    for i in range(34):
        x, y = r.uniform(-2.6, 2.6), r.uniform(-.8, 6)
        sheet(k, (x, y, .006 + .002 * (i % 5)), r.uniform(0, 6), r, curl=r.choice([.0, .02, .06]))
    for p, t in (((-.52, 1.6, 2.02), (.7, .5)), ((.62, 1.4, 1.95), (1.1, -.5)), ((.9, .9, 1.55), (.4, .9)), ((-.95, .7, 1.6), (.9, -.8)), ((-.3, 3.0, 2.2), (1.2, .3)), ((1.7, .6, 1.9), (.8, .5)), ((-1.8, .5, 2.1), (.6, -.4))):
        sheet(k, p, r.uniform(0, 6), r, curl=.09, tilt=t)
    # sad desk with CRT, right
    X = k.X; k.X = X @ k.T((1.95, 1.15, 0), (0, 0, -.45))
    dk = paint('#c9703a', '#e0c8a0', .4); mt = paint('#6a7a70', '#a0a0a0', .5)
    k.box((1.35, .72, .06), (0, 0, .72), wood('#b06a30', '#5a2810'), bevel=.025, seg=2, cuts=(3, 0, 0))
    for sx in (-1, 1): k.box((.36, .62, .72), (sx * .45, .02, 0), mt, bevel=.03, cuts=(0, 0, 2), bulge=.06)
    for sx in (-1, 1):
        for j in range(3): k.box((.3, .03, .19), (sx * .45, -.3, .06 + j * .215), dk, bevel=.012); k.tube([(sx * .45 - .06, -.33, .17 + j * .215), (sx * .45, -.36, .165 + j * .215), (sx * .45 + .06, -.33, .17 + j * .215)], .009, extra('chrome'), n=5, res=2, node='x_chrome')
    bg = paint('#d8cba0', '#a08a60', .7)
    k.box((.52, .2, .47), (-.1, -.02, .84), bg, bevel=.07, seg=3, cuts=(2, 0, 2), bulge=.05)
    k.box((.4, .32, .36), (-.1, .2, .88), bg, bevel=.09, seg=2, taper=.85)
    k.lathe([(.13, 0), (.15, .03), (.06, .06), (.05, .1)], (-.1, .06, .78), bg, n=12)
    k.box((.43, .02, .36), (-.1, -.115, .9), flat('#1a1420', .2), bevel=.0)
    k.grid((-.29, -.128, .925), (.38, 0, 0), (0, 0, .31), 6, 5, extra('screen'), fn=lambda a, b, p: (p.x, p.y - .03 * (1 - (2 * a - 1) ** 2) * (1 - (2 * b - 1) ** 2), p.z), node='screen_crt', world=False, uv01=True)
    k.box((.46, .17, .035), (-.08, -.27, .78), bg, bevel=.012, rot=(.06, 0, .05))
    for j in range(4):
        for i in range(11): k.box((.03, .03, .014), (-.275 + i * .038 + j * .004, -.325 + j * .037, .812 + j * .002), flat('#efe6c8' if (i + j) % 7 else '#d82a6a', .2), bevel=0)
    # mug, sticky notes, desk lamp
    k.lathe([(.042, 0), (.05, .01), (.047, .11), (.04, .11), (.04, .03), (0, .03)], (.32, -.22, .78), flat('#d8ff3a', .3), n=14)
    k.tube([(.365, -.22, .8), (.41, -.22, .82), (.41, -.22, .86), (.362, -.22, .875)], .009, flat('#d8ff3a', .3), n=5, res=3)
    for i, c in enumerate(['#ffe23a', '#ff6ab0', '#9aff4a', '#ffe23a', '#ff9a2a']):
        k.box((.075, .003, .075), (-.33 + i * .115, -.137, [.835, 1.265, 1.27, .84, 1.262][i]), flat(c, .1), bevel=0, rot=(.12, r.uniform(-.2, .2), 0))
    lm = paint('#e8203a', '#d0c0b0', .2)
    k.lathe([(.1, 0), (.1, .02), (.03, .045), (.015, .06)], (.5, .12, .78), lm, n=14)
    k.tube([(.5, .12, .83), (.6, .14, 1.02), (.56, .1, 1.22), (.44, -.02, 1.33)], .012, extra('chrome'), n=6, res=4, node='x_chrome')
    k.lathe([(.022, .0), (.04, .02), (.05, .06), (.115, .16), (.108, .16), (.045, .065), (0, .05)], (.45, -.01, 1.36), lm, n=16, rot=(math.pi - .5, 0, .5))
    k.ball(.036, (.418, -.055, 1.245), extra('lamp'), node='lamp_desk', n=10, m=6)
    stack(k, .5, -.12, .0, .2, .15); k.X = X
    # wheeled office chair with a stuffing wound
    X = k.X; k.X = X @ k.T((1.25, .55, 0), (0, 0, .9)); cb = flat('#5a2a86', .5)
    for i in range(5):
        a = i * 2 * math.pi / 5; k.tube([(0, 0, .12), (.24 * math.cos(a), .24 * math.sin(a), .07)], .02, flat('#2a2430'), n=5); k.ball(.035, (.25 * math.cos(a), .25 * math.sin(a), .035), flat('#18141c'), n=8, m=5)
    k.cyl(.025, .3, (0, 0, .1), flat('#6a6470'), 8); k.box((.42, .42, .1), (0, 0, .4), cb, bevel=.045, seg=2); k.ball(.05, (.12, -.1, .49), flat('#f0d890', .4), n=8, m=5, sc=(1, 1, .5))
    k.tube([(0, .2, .42), (0, .27, .55), (0, .24, .7)], .02, flat('#2a2430'), n=5); k.box((.38, .09, .4), (0, .24, .62), cb, bevel=.04, seg=2, rot=(-.15, .12, 0)); k.X = X
    # the printer: fat, smug, bulging, left
    X = k.X; k.X = X @ k.T((-1.8, .85, 0), (0, 0, .55)); pb = paint('#e6dcc0', '#9a8a6a', .55); pd = paint('#6a5a78', '#b0a8b0', .4)
    k.box((1.0, .72, .5), (0, 0, .06), pd, bevel=.07, seg=2, cuts=(2, 1, 2), bulge=.12)
    k.box((1.06, .78, .42), (0, 0, .57), pb, bevel=.09, seg=3, cuts=(2, 1, 1), bulge=.1)
    k.box((.98, .7, .2), (0, .03, 1.0), pb, bevel=.08, seg=3, taper=.9, cuts=(2, 1, 0))
    k.box((.74, .05, .13), (-.06, -.4, .71), flat('#140c18', .1), bevel=.03, seg=2)
    k.tube([(-.4, -.42, .7), (-.06, -.46, .675), (.28, -.42, .7)], .022, pb, n=6, res=4)
    for i in range(2): k.box((.8, .04, .17), (0, -.385, .1 + i * .22), pb, bevel=.02, seg=1); k.box((.2, .03, .03), (0, -.41, .17 + i * .22), flat('#1c1420'), bevel=.01)
    k.box((.36, .24, .05), (.32, -.27, 1.16), pd, bevel=.02, rot=(.5, 0, 0)); k.box((.17, .008, .1), (.26, -.345, 1.165), glow('#ff5a1a', 2.6), bevel=0, rot=(.5 - math.pi / 2, 0, 0))
    for i in range(6): k.cyl(.014, .016, (.38 + .036 * (i % 3), -.33 + .04 * (i // 3), 1.155 + .022 * (i // 3)), glow(['#b8ff20', '#ff2f9a', '#ffb020'][i % 3], 1.6), n=8, rot=(.5, 0, 0))
    k.box((.52, .46, .03), (-.14, .16, 1.2), pd, bevel=.012, rot=(-.42, 0, 0))
    for i in range(5): sheet(k, (-.14 + .01 * i, .1, 1.262 + .008 * i), .04 * i, r, curl=.02, tilt=(-.42, 0), s=1.25)
    # the long paper tongue
    V, F = [], []
    pth = [(-.3, .705), (-.45, .70), (-.62, .62), (-.7, .42), (-.72, .2), (-.8, .05), (-.98, .02), (-1.15, .06), (-1.3, .02)]
    for j, (yy, zz) in enumerate(pth):
        for x in (-.3, -.06, .18): V.append((x + .05 * math.sin(j * .7), yy, zz + .012 * math.sin(x * 9 + j)))
    for j in range(len(pth) - 1):
        for i in range(2): q = j * 3 + i; F.append((q, q + 1, q + 4, q + 3))
    n = len(V); V += [(a, b + .001, c - .002) for a, b, c in V]; F += [tuple(reversed([i + n for i in f])) for f in F]
    k.add(V, F, printed()); k.X = X
    k.spot('printer', (-1.42, .2, .74))
    # pneumatic mail tubes
    runs = [[(-2.72, .1 + .24 * i, 0.9), (-2.72, .1 + .24 * i, 1.7), (-2.6, .15 + .24 * i, 2.12 + .03 * i), (-1.9 + .1 * i, .7 + .22 * i, 2.2), (-1.55 + .22 * i, 2.2, 2.17), (-1.5 + .22 * i, 4.2, 2.17), (-1.6 + .22 * i, 6.5, 2.17)] for i in range(2)]
    runs.append([(2.8, 6.4, 2.05), (2.6, 3.9, 2.02), (2.35, 1.6, 2.0), (1.6, .75, 2.15), (.9, .75, 2.3), (.62, 1.0, 2.75)])
    for i, p in enumerate(runs):
        k.tube(p, .078, extra('glass'), n=12, res=6, node='x_glass', cap=False)
        for j in range(len(p)):
            if j == len(p) - 1 and i < 2: continue
            a, b = Vector(p[max(j - 1, 0)]), Vector(p[min(j + 1, len(p) - 1)]); d = (b - a).normalized(); c = Vector(p[j])
            k.lathe([(.082, 0), (.1, .012), (.1, .05), (.082, .062)], tuple(c - d * .03), extra('gold'), n=12, rot=d.to_track_quat('Z', 'Y').to_euler(), node='x_gold')
        for j, col in ((1, '#ff2f9a'), (3, '#b8ff20'), (4, '#ff8a1a')):
            a, b = Vector(p[j]), Vector(p[j + 1]); c = a.lerp(b, .5) if i < 2 else a.lerp(b, .35); d = (b - a).normalized(); q = d.to_track_quat('Z', 'Y').to_euler()
            k.lathe([(0, -.13), (.05, -.12), (.055, -.06), (.055, .06), (.05, .12), (0, .13)], tuple(c), flat(col, .15), n=10, rot=q)
    for i in range(2):
        k.box((.22, .22, .34), (-2.74, .1 + .24 * i, .6), paint('#b88a2a', '#4a2a10', .3), bevel=.04, seg=2); k.box((.03, .13, .13), (-2.61, .1 + .24 * i, .68), flat('#140c18', 0), bevel=.01)
    # dying plant
    X = k.X; k.X = X @ k.T((.62, 1.95, 0))
    k.lathe([(.12, 0), (.15, .03), (.2, .3), (.22, .31), (.22, .36), (.18, .36), (.17, .3), (0, .3)], (0, 0, 0), paint('#e0561a', '#e8c8a0', .3), n=16)
    k.X = X
    k.X = X @ k.T((-.98, .95, 0)); gp = paint('#e02a7a', '#e8c8a0', .3)
    k.lathe([(.12, 0), (.15, .03), (.2, .3), (.22, .31), (.22, .36), (.18, .36), (.17, .3), (0, .3)], (0, 0, 0), gp, n=16)
    k.X = X @ k.T((.62, 1.95, 0))
    for i in range(12):
        a = i * 2.4; h = .75 + .5 * r.random(); L = .3 + .2 * r.random(); c, s_ = math.cos(a), math.sin(a)
        p = [(0, 0, .28), (.03 * c, .03 * s_, .28 + h * .55), (.12 * c, .12 * s_, .28 + h * .95), (.12 * c + L * .5 * c, .12 * s_ + L * .5 * s_, .28 + h), (.12 * c + L * c, .12 * s_ + L * s_, .28 + h * .62), (.1 * c + L * c, .1 * s_ + L * s_, .28 + h * .3)]
        k.tube(p[:3], .008, flat('#6a7a20'), n=4, res=2)
        P = [Vector(q) for q in p[2:]]; V, F = [], []; sd = Vector((-s_, c, 0)); N_ = 11
        for j in range(N_):
            u = j / (N_ - 1); q = (1 - u) ** 3 * P[0] + 3 * u * (1 - u) ** 2 * (P[1] * 1.0 + Vector((0, 0, .12))) + 3 * u * u * (1 - u) * P[2] + u ** 3 * P[3]
            w = .036 * math.sin(math.pi * u ** .6) * (1 + .12 * math.sin(j * 2.3)) + .002
            V += [(q - sd * w + Vector((0, 0, .008 * math.sin(j * 1.9))))[:], (q - Vector((0, 0, .014)))[:], (q + sd * w)[:]]
        for j in range(N_ - 1):
            for e in range(2): z = j * 3 + e; F.append((z, z + 1, z + 4, z + 3))
        n = len(V); V += [(a_, b_, c_ - .002) for a_, b_, c_ in V]; F += [tuple(reversed([q + n for q in f])) for f in F]
        k.add(V, F, flat(r.choice(['#8aa020', '#c8a020', '#a86a18', '#6a8a28']), .5, '#4a2208', 12.))
    k.X = X
    # bucket and puddle under the drip
    k.lathe([(.13, 0), (.17, .3), (.18, .3), (.165, .29), (.15, .22), (0, .22)], (-1.95, 1.75, 0), paint('#3a9ad0', '#8a8a8a', .5), n=18)
    # motivational posters
    fr = wood('#5a2a10', '#1c0a06')
    def poster(i, c, rot, w=.62, h=.83):
        M = k.T(c, rot); X = k.X; k.X = X @ M
        for sx in (-1, 1): k.box((.06, .05, h + .12), (sx * (w / 2 + .03), 0, 0), fr, bevel=.015, base=False)
        for sz in (-1, 1): k.box((w + .12, .05, .06), (0, 0, sz * (h / 2 + .03)), fr, bevel=.015, base=False)
        k.box((w, .02, h), (0, .012, 0), flat('#e8dcc0'), bevel=0, base=False)
        k.art(f'poster-{i}', (0, -.004, 0), w, h); k.X = X
    poster(1, (-.24, D1 - .2, 1.72), (.06, -.05, 0), .66, .88)
    poster(2, (-W + .12, 2.75, 1.7), (0, .04, math.pi / 2)); poster(3, (W - .1, 2.1, 1.72), (0, -.05, -math.pi / 2), .72, .96); poster(4, (W - .1, .15, 1.68), (0, .06, -math.pi / 2), .66, .88)
    # wall lettering
    k.text('DAYS SINCE\nLAST HOPE', (-2.05 + .75, D1 - .25, 2.33), .13, paint('#26123c', '#d9cfa8', .2), depth=.004, font=T1) if 0 else None
    k.text('SORT FASTER', (W - .04, 5.05, 1.95), .24, paint('#e0307a', cream, .2), (math.pi / 2, 0, -math.pi / 2), .004, T1)
    k.text('ASSETS ONLY', (-W + .05, 1.55, 1.42), .2, paint('#e0307a', cream, .2), (math.pi / 2, 0, math.pi / 2), .004, T1)
    k.spot('actor', (0, 0, 0)); k.spot('cam', CAM); k.spot('look', LOOK); k.spot('kevin', (.85, .35, 0)); k.spot('elevator', (ex, D1 - .8, 0)); k.spot('drip', (-1.95, 1.75, 2.1))
    o = k.build()
    # light
    light_lamps(o, dict(lamp_tube1=('#f2ffd8', 5), lamp_tube2=('#f2ffd8', 5), lamp_tube3=('#d0ff6a', 5), lamp_desk=('#ff9a30', 12)))
    for (x, y), c, p in (((.1, .1), '#fff6e0', 46), ((.15, 2.5), '#f6ffd8', 52), ((.05, 4.75), '#c8ff5a', 60)):
        area((x, y, 2.33), (x, y, 0), (.3, 1.1), c, p); area((x, y, 2.5), (x, y, 3), (.4, 1.1), c, p * .18)
    area((ex, D1 - .25, 1.0), (.3, 2, 1.2), (.35, 1.8), '#ff2a90', 60)
    area((-2.9, 4.6, .35), (-1, 3, 2.6), (.8, .8), '#6a20ff', 70)
    area((2.95, 3.2, .3), (1, 2.6, 2.6), (.8, .5), '#7a24ff', 60)
    area((2.6, -1.6, 2.2), (1.2, 2, .8), (.6, .6), '#ff7a1a', 30); area((-2.6, -1.9, 1.7), (-1.6, 1.2, .8), (.7, .7), '#ff2a90', 34)
    point((2.12, .99, 1.2), '#ff9030', 9, .03); area((1.8, .93, 1.08), (1.2, -.6, 1.0), (.34, .28), '#7aff5a', 5)
    for sx, c in ((-1, '#d8ff70'), (1, '#ffb070')):   # wall washers so the paint reads
        area((sx * 1.5, 1.6, 2.2), (sx * 3.1, 2.2, 1.3), (.2, 3.2), c, 26)
    point((.02, 1.75, 2.12), '#ff4aa8', 3, .15)
    area((0, -2.4, 2.3), (0, 1.5, 1.0), (1.6, .5), '#ffe8d0', 16)
    return k, o
