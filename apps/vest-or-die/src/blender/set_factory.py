"""Where new hires are pressed. The belt comes out of the furnace mouth towards the camera, under the stamp."""
from set_lib import *

CAM = (.85, -8.2, 3.0); LOOK = (0, 0, 2.45)
EYES = [CAM, (-1.5, -7, 2.2), (0, -8, 4), (2.6, -3, 1.6), (-2.6, -3.5, 2.4), (.5, -5, 1.8)]
ROOM = [(x, y, z) for x in (-3.5, 0, 3.5) for y in (-7, -3, 2, 8) for z in (1.4, 3, 6)]
WORLD = ('#2c1064', .3)
T1 = f'{HERE}/set_fonts/titan-one.ttf'; T2 = f'{HERE}/set_fonts/chango.ttf'
W, F0, F1, BZ, BW = 6.2, -9.5, 13.5, .95, 1.5
Y0, Y1 = 11.2, -5.6      # belt start (furnace) and end


def warp(x, y, z):
    e = min(1, max(0, abs(x) - 1.2) / 2.5); k = max(0, z) / 7
    return (x + e * (.28 * k * math.sin(.7 * y + .5) + .4 * math.sin(math.pi * min(1, k)) * math.copysign(1, x)), y, z + e * .22 * k * math.sin(.9 * x + .6 * y))


@cached
def hazard():
    n = N('hazard'); v = n.pc; x, y, z = n.sep(v)
    s = n.math('PINGPONG', n.math('MULTIPLY', n.math('ADD', n.math('ADD', x, y), z), 3.2), 1.)
    c = n.mix(n.step(s, .47, .53), '#ffb400', '#1a0c18')
    return n.out(n.mix(n.math('MULTIPLY', n.step(n.noise(n.shift(v), 3, 7, .66), .5, .66), .75), c, '#5a3a20'))


def build(sc):
    k = Kit(21); k.warp = warp; r = random.Random(4); G, C, Rb = extra('gold'), extra('chrome'), extra('rubber')
    k.pivots = dict(stamp=(0, 0, 3.05), roller_end=(0, Y1, BZ - .33), roller_start=(0, Y0, BZ - .33), gear1=(-4.9, 3.4, 3.6), gear2=(-4.9, 1.55, 4.55))
    wl = wall('#5a1f4a', '#b0603a', '#ffb400', 2.2, '#170c10'); st = paint('#d8641a', '#5a4038', .6, .6, .5); bl = paint('#2a7a7a', '#6a4030', .7, .58, .5); con = concrete('#9a8070', '#4a3448', '#1c0c08', .45)
    k.grid((-W, F0, 0), (2 * W, 0, 0), (0, F1 - F0, 0), 16, 26, con)
    k.grid((-W, F0, 0), (0, F1 - F0, 0), (0, 0, 7), 26, 10, wl); k.grid((W, F1, 0), (0, F0 - F1, 0), (0, 0, 7), 26, 10, wl)
    k.grid((-W, F1, 0), (2 * W, 0, 0), (0, 0, 7), 14, 10, wl); k.grid((W, F0, 0), (-2 * W, 0, 0), (0, 0, 7), 6, 4, wl)
    k.grid((-W, F1, 7), (2 * W, 0, 0), (0, F0 - F1, 0), 12, 16, wall('#3a1a4a', '#3a1a4a', '#3a1a4a', 0, '#120818'))
    # rib cage: fat arches swallowing the belt
    for i, y in enumerate((10.4, 7.4, 4.4, 1.6, -2.6)):
        pts = [(sx * a, y + .25 * math.sin(i + b), b) for sx, a, b in ((-1, 5.6, 0), (-1, 5.75, 1.6), (-1, 5.3, 3.4), (-1, 3.9, 5.1), (-1, 1.7, 6.0), (1, 0, 6.2), (1, 1.7, 6.0), (1, 3.9, 5.1), (1, 5.3, 3.4), (1, 5.75, 1.6), (1, 5.6, 0))]
        k.tube(pts, lambda t, i=i: .27 + .2 * (2 * abs(t - .5)) ** 3 + .05 * math.sin(t * 40 + i), paint('#e0b088', '#7a3a4a', .6, .62, .4), n=9, res=4)
    # belt bed, legs, side rails
    ln = Y0 - Y1; ym = (Y0 + Y1) / 2
    for sx in (-1, 1):
        k.box((.16, ln, .34), (sx * (BW / 2 + .12), ym, BZ - .3), hazard(), bevel=.03, cuts=(0, 12, 0)); k.box((.2, ln, .05), (sx * (BW / 2 + .13), ym, BZ + .06), st, bevel=.015, cuts=(0, 6, 0))
        for i in range(9):
            y = Y1 + .7 + i * 1.95; k.box((.22, .26, BZ - .3), (sx * (BW / 2 + .12), y, 0), bl, bevel=.04, taper=.8); k.box((.46, .5, .08), (sx * (BW / 2 + .14), y, 0), bl, bevel=.02)
        for i in range(26):
            y = Y1 + .4 + i * .63; k.lathe([(.1, 0), (.1, .05), (.05, .08), (0, .085)], (sx * (BW / 2 + .2), y, BZ - .13), C, n=9, rot=(0, sx * math.pi / 2, 0), node='x_chrome')
    k.box((BW, ln - .8, .06), (0, ym, BZ - .42), flat('#1a1018'), bevel=0)
    # belt loop with metric UVs along V
    R_ = .33; prof = [(Y0, BZ)] + [(Y0 + (Y1 - Y0) * i / 28, BZ) for i in range(1, 29)] + [(Y1 - R_ * math.sin(a), BZ - R_ + R_ * math.cos(a)) for a in np.linspace(0, math.pi, 9)[1:]] + [(Y0 + R_ * 0, BZ - 2 * R_)]
    V, U, F, d = [], [], [], 0
    for j, (y, z) in enumerate(prof):
        if j: d += math.hypot(y - prof[j - 1][0], z - prof[j - 1][1])
        for i in range(3): V.append(((i / 2 - .5) * BW, y, z)); U.append((i / 2, -d / BW))
    for j in range(len(prof) - 1):
        for i in range(2): q = j * 3 + i; F.append((q, q + 3, q + 4, q + 1))
    k.add(V, F, Rb, 'belt', uv=U, warp=False)
    for nm, y in (('roller_end', Y1), ('roller_start', Y0)): k.lathe([(.07, -BW / 2 - .2), (.07, -BW / 2 - .05), (.31, -BW / 2 - .04), (.31, BW / 2 + .04), (.07, BW / 2 + .05), (.07, BW / 2 + .2)], (0, y, BZ - R_), C, n=12, rot=(0, math.pi / 2, 0), node=nm, lobes=(6, .03), warp=False)
    # stamping press: a housing with a face
    for sx in (-1, 1):
        k.box((.62, 1.15, 4.3), (sx * 1.55, .1, 0), st, bevel=.14, seg=2, cuts=(0, 0, 5), bulge=.16); k.box((.86, 1.45, .3), (sx * 1.55, .1, 0), hazard(), bevel=.06, seg=1)
        k.tube([(sx * 1.3, -.42, 4.2), (sx * 1.75, -.75, 3.4), (sx * 1.95, -.62, 2.2), (sx * 1.7, -.55, .9)], .085, paint('#d8102e', '#c0b0a0', .3), n=8, res=4)
        k.cyl(.42, .16, (sx * .78, -.62, 5.0), st, n=20, bev=.04, rot=(math.pi / 2, 0, 0)); k.lathe([(.36, 0), (.36, .02), (0, .05)], (sx * .78, -.78, 5.0), flat('#fff4d8', .2, '#c0a060'), n=20, rot=(math.pi / 2, 0, 0))
        k.tube([(sx * .78 + .39 * math.cos(a), -.8, 5.0 + .39 * math.sin(a)) for a in np.linspace(0, 6.2832, 21)], .045, G, n=7, res=1, node='x_gold', cap=False)
        k.lathe([(.13, 0), (.1, .03), (0, .035)], (sx * .78 - .1, -.83, 4.9), flat('#1a0818', 0), n=12, rot=(math.pi / 2, 0, 0)); k.box((.9, .2, .16), (sx * .8, -.78, 5.42), st, bevel=.06, seg=2, rot=(0, -sx * .32, 0), base=False)
        k.lathe([(.16, 0), (.24, .3), (.2, 1.0), (.34, 1.25), (.3, 1.3), (.15, 1.0)], (sx * 1.35, .3, 5.4), bl, n=12)
    k.box((3.9, 1.3, 1.25), (0, .1, 4.2), st, bevel=.24, seg=3, cuts=(4, 1, 1), bulge=.07)
    k.box((2.5, .1, .42), (0, -.62, 4.12), flat('#22101e', .3), bevel=.04); k.text('DEPRECIATE', (0, -.69, 4.335), .32, glow('#ffe24a', 1.6), (math.pi / 2, 0, 0), .01, T1)
    # the stamp itself: gold head, chrome ram, rubber face with raised letters
    k.box((1.3, .95, .42), (0, 0, 3.05), G, bevel=.1, seg=3, node='stamp', bulge=.06, warp=False); k.box((1.12, .8, .1), (0, 0, 2.97), Rb, bevel=.02, node='stamp', warp=False)
    k.lathe([(.42, 0), (.36, .1), (.24, .2)], (0, 0, 3.45), G, n=18, node='stamp', warp=False); k.cyl(.19, 2.2, (0, 0, 3.6), C, n=16, node='stamp', warp=False)
    k.text('ASSET', (0, 0, 2.965), .3, G, (math.pi, 0, 0), .012, T1, node='stamp', res=1, warp=False); k.text('ASSET', (0, -.5, 3.26), .27, C, (math.pi / 2, 0, 0), .02, T1, node='stamp', res=1, warp=False)
    # furnace mouth
    fy = Y0 + .7; k.lathe([(2.1, 0), (2.5, .1), (2.7, .5), (2.5, .9), (1.75, 1.0), (1.6, .5), (1.6, -.6)], (0, fy + .8, 2.1), paint('#8a3a2a', '#2a1410', .8, .55, .35), n=28, rot=(math.pi / 2, 0, 0), sc=(1.15, 1, 1))
    k.grid((-2.1, fy + .75, .2), (4.2, 0, 0), (0, 0, 3.9), 1, 1, extra('lamp'), node='lamp_furnace')
    for i in range(7): x = -1.35 + i * .45; k.box((.36, .3, .62), (x, fy - .12, 3.62 - .8 * (x / 1.5) ** 2 - .35), flat('#ffe0a0', .7, '#7a3a10', 3.), bevel=.08, taper=1.3, seg=1)
    k.box((3.2, .16, .75), (0, fy - .1, 4.75), hazard(), bevel=.05, rot=(.1, .03, 0)); k.box((2.95, .05, .56), (0, fy - .2, 4.84), flat('#22101e', .3), bevel=.02, rot=(.1, .03, 0)); k.text('NEW HIRES', (0, fy - .25, 5.12), .44, glow('#ff2f9a', 2.2), (math.pi / 2 + .1, .03, 0), .012, T1)
    # goo vats
    def vat(x, y, rr, h, col, body):
        k.lathe([(rr * .8, 0), (rr, .15), (rr * 1.12, h * .5), (rr, h - .15), (rr * 1.08, h - .08), (rr * 1.08, h), (rr * .9, h), (rr * .9, h - .25)], (x, y, 0), body, n=20); k.lathe([(rr * .93, h - .16), (rr * .5, h - .1), (0, h - .13)], (x, y, 0), glow(col, .9), n=18)
        for i in range(5): a = r.uniform(-2.6, -.5) if x < 0 else r.uniform(-2.6, -.5); L = r.uniform(.25, h * .6); q = lambda z_: (x + rr * 1.13 * math.cos(a), y + rr * 1.13 * math.sin(a), z_); k.tube([(x + rr * .85 * math.cos(a), y + rr * .85 * math.sin(a), h - .08), q(h + .02), q(h - L * .5), q(h - L)], lambda t: (.055 + .06 * t * t) * (1 if t < .95 else .35), glow(col, .3), n=7, res=3)
        for i in range(4): a = r.uniform(0, 6.28); k.ball(r.uniform(.07, .16), (x + rr * .5 * math.cos(a), y + rr * .5 * math.sin(a), h - .1), glow(col, .9), n=10, m=6)
    vat(-3.1, -.6, .85, 1.5, '#a8ff10', bl); vat(-3.9, 2.6, 1.0, 2.1, '#a8ff10', st); vat(3.5, 1.9, .95, 1.7, '#ff1f90', bl); vat(3.2, 5.6, .9, 2.0, '#ff1f90', st)
    # pipes everywhere
    pipes = [([(-5.6, -8, 4.9), (-5.2, -3, 5.0), (-5.0, 3, 5.1), (-4.6, 7, 5.0), (-2.6, 10.5, 4.4), (-1.9, 12.4, 3.5)], .3, st), ([(-5.7, -8, 4.2), (-5.4, 0, 4.2), (-5.2, 5, 4.2), (-5.6, 12, 4.2)], .17, bl), ([(5.6, -8, 4.6), (5.2, -2, 4.7), (4.9, 4, 4.8), (3.6, 9, 4.6), (1.9, 12.3, 3.6)], .32, bl),
             ([(5.7, -8, 3.6), (5.4, 0, 3.7), (5.4, 6, 3.6), (5.6, 13, 3.6)], .16, rust()), ([(5.0, 1.9, 4.75), (4.3, 1.9, 4.6), (3.7, 1.9, 4.0), (3.55, 1.9, 2.6)], .17, rust()), ([(-5.0, 2.6, 5.05), (-4.4, 2.6, 4.8), (-3.95, 2.6, 4.2), (-3.9, 2.6, 3.0)], .18, rust()),
             ([(1.35, .3, 5.6), (1.5, .8, 6.3), (3.0, 1.2, 6.2), (4.9, 1.5, 4.9)], .15, paint('#d8102e', '#c0b0a0', .3)), ([(-1.35, .3, 5.6), (-1.6, .9, 6.4), (-3.4, 1.0, 6.0), (-5.1, .5, 5.1)], .15, paint('#d8102e', '#c0b0a0', .3)), ([(-5.6, -4, 0), (-5.3, -4, 1.5), (-5.2, -4, 3), (-5.5, -4, 4.8)], .22, rust())]
    for pts, rad, m in pipes:
        k.tube(pts, rad, m, n=10, res=5)
        for i in range(1, len(pts) - 1):
            dd = (Vector(pts[i + 1]) - Vector(pts[i - 1])).normalized(); k.cyl(rad * 1.35, rad * .7, tuple(Vector(pts[i]) - dd * rad * .35), m, n=10, bev=rad * .1, rot=dd.to_track_quat('Z', 'Y').to_euler())
    # gears on the left wall
    def gear(c, rad, teeth, nd):
        V, F = [], []; n = teeth * 4
        for side in (.14, -.14):
            for i in range(n): a = 2 * math.pi * i / n; q = rad * (1.12 if i % 4 in (1, 2) else .92); V.append((side, q * math.cos(a), q * math.sin(a)))
        for i in range(n): j = (i + 1) % n; F.append((i, i + n, j + n, j))
        F += [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]; k.add(V, F, G, nd, k.T(c), smooth=0, warp=False)
        k.lathe([(rad * .3, 0), (rad * .24, .12), (0, .14)], (c[0] + .14, c[1], c[2]), C, n=12, rot=(0, math.pi / 2, 0), node=nd, warp=False)
        for i in range(5): a = i * 1.2566; k.lathe([(rad * .16, 0), (rad * .16, .01), (0, .012)], (c[0] + .142, c[1] + rad * .58 * math.cos(a), c[2] + rad * .58 * math.sin(a)), Rb, n=10, rot=(0, math.pi / 2, 0), node=nd, warp=False)
    gear((-4.9, 3.4, 3.6), 1.05, 14, 'gear1'); gear((-4.9, 1.55, 4.55), .85, 11, 'gear2')
    # crates of onboarding material
    wd = wood('#c07a3a', '#5a2a10')
    def crate(x, y, z, s_, a, t):
        X = k.X; k.X = k.T((x, y, z), (0, 0, a)); k.box((s_, s_, s_), (0, 0, 0), wd, bevel=.02)
        for sx in (-1, 1):
            k.box((.09, .05, s_), (sx * (s_ / 2 - .045), -s_ / 2 - .02, 0), wd, bevel=.01); k.box((s_, .05, .09), (0, -s_ / 2 - .022, (s_ - .09) * (sx > 0)), wd, bevel=.01)
        k.text(t, (0, -s_ / 2 - .012, s_ * .5), s_ * .2, flat('#5a0a2a', .1), (math.pi / 2, .1, 0), .004, T1, res=1); k.X = X
    crate(3.0, -2.2, 0, 1.0, -.25, 'HOPES'); crate(4.15, -1.7, 0, 1.1, .15, 'TIES'); crate(3.5, -2.0, 1.02, .85, .1, 'SPARE\nKNEES'); crate(-3.4, -3.4, 0, .95, .3, 'EGOS'); crate(4.2, -4.4, 0, 1.0, -.5, 'NDAS')
    # chains and hooks
    for i in range(5):
        x, y = (-2.4, 2.4, -1.9, 2.1, -2.7)[i], (3.2, 3.6, 6.2, 7.4, -1.6)[i]; L = 1.2 + .5 * (i % 3); k.tube([(x, y, 6.4), (x + .03, y, 6.4 - L)], .025, flat('#4a3a48'), n=5)
        z = 6.4 - L; k.tube([(x, y, z), (x + .02, y, z - .15), (x + .16, y, z - .3), (x + .04, y, z - .44), (x - .1, y, z - .34)], .04, G, n=7, res=4, node='x_gold')
    # pendant lamps
    for i, (x, y, z) in enumerate(((0, -3.4, 4.9), (-2.2, 5., 4.9), (2.2, 5.4, 4.9))):
        k.lathe([(.08, .55), (.12, .4), (.3, .28), (.62, 0), (.58, 0), (.28, .22), (0, .3)], (x, y, z), paint('#2a9a5a', '#d8c8a0', .3), n=18); k.tube([(x, y, z + .5), (x, y, 6.9)], .025, flat('#2a2030'), n=5); k.ball(.17, (x, y, z + .08), extra('lamp'), n=12, m=8, node=f'lamp_{i + 1}')
    k.box((1.9, .06, 2.4), (5.62, -4.2, 1.6), wd, bevel=.02, rot=(0, 0, math.pi / 2)) if 0 else None
    k.spot('actor', (0, -2.4, BZ)); k.spot('cam', CAM); k.spot('look', LOOK); k.spot('belt_start', (0, Y0, BZ)); k.spot('belt_end', (0, Y1, BZ)); k.spot('stamp', (0, 0, BZ))
    o = k.build(); light_lamps(o, dict(lamp_furnace=('#ff6a10', 6), lamp_1=('#fff0d0', 8), lamp_2=('#fff0d0', 8), lamp_3=('#fff0d0', 8)))
    area((0, fy + .3, 2.2), (0, 0, 1.4), (3, 2.6), '#ff6a18', 1500, 150); point((0, fy - .8, 2.3), '#ff7a20', 260, .8)
    spotl((0, -3.4, 4.85), (0, -3, 0), '#fff0d8', 520, 125, .2); spotl((-2.2, 5, 4.85), (-2.2, 5, 0), '#ffe8c0', 420, 130, .2); spotl((2.2, 5.4, 4.85), (2.2, 5.4, 0), '#ffe8c0', 420, 130, .2)
    for (x, y, z), c, p in (((-3.1, -.6, 1.75), '#a8ff10', 90), ((-3.9, 2.6, 2.35), '#a8ff10', 150), ((3.5, 1.9, 1.95), '#ff1f90', 110), ((3.2, 5.6, 2.25), '#ff1f90', 110)): point((x, y, z), c, p, .5)
    area((-5, -8.5, 5.5), (0, 0, 3.6), (2, 2), '#ff2a90', 420); area((5.2, -8, 1.2), (0, 0, 4), (2, 2), '#7a30ff', 520); area((0, -8.8, 5.8), (0, 1, 2.5), (3, 1), '#ffd8b0', 330)
    return k, o


def post(objs):
    """Vertex colours carry the light along the belt, and the belt gets its own tiling texture."""
    me = objs['belt'].data; ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for v, c in zip(me.vertices, ca.data):
        y = v.co.y; w = np.exp(-((y - Y0) / 4.5) ** 2); l = np.exp(-((y + 3.4) / 2.6) ** 2); s = .22 if v.co.z < BZ - .1 else 1
        q = (np.array([.30, .24, .34]) + w * np.array([1.0, .42, .10]) + l * np.array([.62, .56, .46])) * s; c.color = (*np.clip(q, 0, 1), 1)
    me.color_attributes.active_color = ca
    belt_texture()


def belt_texture(n=512):
    from PIL import Image, ImageFilter
    rg = np.random.default_rng(3); y, x = np.mgrid[0:n, 0:n] / n
    def tn(f):
        a = np.array(Image.fromarray((rg.random((f, f)) * 255).astype('u1')).resize((n, n), Image.BICUBIC), float) / 255
        b = np.roll(a, n // 2, 0); w = np.abs(2 * y - 1) ** 2; return a * (1 - w) + b * w
    no = tn(8) * .4 + tn(24) * .3 + tn(90) * .3; s = (y * 6) % 1; seam = np.clip(np.minimum(s, 1 - s) / .06, 0, 1)
    col = np.array([.36, .30, .40]) * (.55 + .8 * no)[..., None]
    chev = ((y * 2 + np.abs(x - .5) * 1.1) % 1 < .3) & (np.abs(x - .5) < .3) & (no > .43); col = np.where(chev[..., None], np.array([1., .68, .05]) * (.6 + .6 * no)[..., None], col)
    edge = np.abs(x - .5) > .455; col = np.where((edge & (no > .4))[..., None], np.array([.9, .1, .35]) * (.6 + .6 * no)[..., None], col)
    col = col * (.35 + .65 * seam)[..., None] + (np.exp(-((s - .12) / .04) ** 2) * .16)[..., None]
    Image.fromarray((np.clip(col, 0, 1) * 255).astype('u1')).save(f'{OUT}/set-factory-belt.webp', quality=82)
