from char_lib import *; from char_face import *
PV = (0, 1.22, .0)
def arms_pts(): return [np.array([[.165, 1.135, -.02], [.235, 1.0, -.03], [.262, .86, -.025], [.262, .74, .03], [.250, .625, .10]], F), np.array([[-.165, 1.125, -.02], [-.24, .99, -.03], [-.272, .85, -.02], [-.27, .73, .035], [-.255, .61, .10]], F)]
def body():
    sl = arms_pts()
    def shirt(P):
        d = smin(ell(P, (0, .97, 0), (.165, .20, .115)), ell(P, (0, .80, .015), (.16, .14, .125)), .10); d = smin(d, tube(P, [(-.13, 1.125, -.02), (.13, 1.135, -.02)], .05), .09)
        d = d + .006 * np.sin(P[:, 1] * 55 + 10 * np.abs(P[:, 0]) + 2 * noise(P, 8, 1)) * ss(.92, .74, P[:, 1])
        for s in sl:
            a = tube(P, s[:3], [.060, .076, .092]); dr = s[2] - s[1]; dr /= np.linalg.norm(dr); q = (P - s[1]) @ dr
            a = np.maximum(a + .004 * np.sin(q * 90 + P[:, 2] * 25), q - .085); a = smax(a, -np.maximum(tube(P, s[1:3], [.066, .084]), .055 - q), .004); d = smin(d, a, .035)
        d = np.maximum(d, .705 - P[:, 1]); return d
    def pants(P):
        d = ell(P, (0, .69, .0), (.158, .10, .115))
        return smin(d, both(P, lambda Q: tube(Q, [(.075, .66, 0), (.085, .38, .015), (.09, .115, .0)], [.085, .066, .070]) + .005 * np.sin(Q[:, 1] * 80 + Q[:, 0] * 30) * ss(.42, .1, Q[:, 1])), .04)
    c = []; lo, hi = (-.42, .66, -.22), (.42, 1.25, .24)
    def sc(v, n):
        c = fill('#f4e36a', len(v)); c = mix(c, lin('#ffd9ec'), .35 * ss(0, .7, noise(v, 6, 1))); 
        for s in sl: c = mix(c, lin('#a8902a'), .75 * ss(.10, .04, np.linalg.norm(v - (s[0] + A(-.01 * np.sign(s[0][0]), -.09, .02)), axis=1)))
        return c
    neck = lambda P: tube(P, [(0, 1.1, -.01), (0, 1.35, -.01)], .05)
    c.append(piece(shirt, lo, hi, .0065, sc, 2300, [(neck, .008)]))
    c.append(piece(lambda P: np.maximum(pants(P), .09 - P[:, 1]), (-.25, .07, -.2), (.25, .83, .2), .009, '#6a4a8a', 1000, [(shirt, .02)]))
    # collar, two sizes too big
    def collar(P):
        q = P - A(0, 1.165, .005); r = np.sqrt(q[:, 0] ** 2 + (q[:, 2] * 1.05) ** 2); d = np.abs(r - .074 - q[:, 1] * -.30) - .006; d = np.maximum(d, np.abs(q[:, 1] + .02 * ss(.0, .08, q[:, 2])) - .034); return np.maximum(d, -(np.abs(q[:, 0]) - .25 * (-q[:, 1] + .035)) * (q[:, 2] > 0) - 9 * (q[:, 2] <= 0))
    c.append(piece(collar, (-.13, 1.09, -.13), (.13, 1.24, .13), .0045, '#fbf0a0', 420))
    # tie: fat crooked knot, both ends showing
    T = lambda x, y: np.minimum(poly2(x, y, [(-.028, 1.150), (.036, 1.158), (.026, 1.092), (-.012, 1.088)]), poly2(x, y, [(-.008, 1.10), (.020, 1.10), (.066, .905), (.042, .865), (.012, .90)]))
    T2 = lambda x, y: poly2(x, y, [(-.008, 1.10), (.010, 1.10), (-.030, .80), (-.052, .775), (-.060, .81)])
    tc = lambda v, n: mix(fill('#e0184a', len(v)), lin('#19c7b0'), np.sin((v[:, 0] * .7 + v[:, 1]) * 210) > .45)
    c.append(piece(decal(shirt, T2, .006, .007, k=.006), (-.1, .75, 0), (.1, 1.2, .2), .005, tc, 260)); 
    c.append(piece(lambda P: smin(decal(shirt, T, .014, .008, k=.010)(P), ell(P, (.005, 1.122, .092), (.030, .032, .026), rot(0, 0, .25)), .012), (-.1, .84, 0), (.12, 1.2, .2), .005, tc, 460))
    ly = lambda x, y: np.minimum(line2(x, y, [(.055, 1.18), (.075, 1.0), (.018, .80)], .008), line2(x, y, [(-.060, 1.18), (-.07, 1.0), (.012, .80)], .008))
    c.append(piece(decal(shirt, ly, .010, .004, k=.003), (-.12, .77, 0), (.12, 1.19, .2), .0042, '#ff4fb0', 420))
    c.append(piece(decal(shirt, lambda x, y: poly2(x, y, [(.055, 1.01), (.125, 1.02), (.125, .935), (.09, .92), (.055, .93)]), .005, .005), (.04, .9, 0), (.14, 1.04, .2), .0045, '#e8d65a', 160))
    p = surf(shirt, .014, .765)[0]; card = piece(lambda P: box(P, p + A(0, -.02, .022), (.042, .056, .006), .005, rot(.05, 0, .12)), p - .1, p + .1, .0042, lambda v, n: np.where((np.linalg.norm((v[:, :2] - p[:2] - A(-.002, -.005)) / A(.017, .021), axis=1) < 1)[:, None], lin('#e8a184'), np.where((v[:, 1] < p[1] - .045)[:, None], lin('#5b1fd0'), lin('#f6f6ff'))), 260)
    pl = [card, pipe([(.075, .93, .118), (.078, 1.035, .118)], .0045, '#2a5cff', 6), pipe([(.098, .93, .112), (.10, 1.03, .108)], .0045, '#20c040', 6)]
    pl.append(pipe([(-.15, .708, .02), (-.09, .705, .108), (0, .702, .132), (.09, .705, .108), (.15, .708, .02)], .013, '#3a1c10', 6))
    for s in (1, -1): pl.append(piece(lambda P: np.maximum(smin(ell(P, (.095 * s, .045, .06), (.056, .045, .12)), ell(P, (.092 * s, .06, -.02), (.052, .06, .06)), .03), .004 - P[:, 1]), (-.2, -.01, -.12), (.2, .15, .22), .009, '#5a2c14', 240))
    kids = []; sk = []
    for s, sd, nm in ((sl[0], 1, 'L'), (sl[1], -1, 'R')):
        q = lambda P: tube(P, s[1:], [.036, .037, .030, .024]); sk.append(piece(q, s.min(0) - .08, s.max(0) + .08, .007, lambda v, n: fill('#f2b79c', len(v)) * (1 + .1 * fbm(v, 14, 2))[:, None], 330, [(shirt, .012)]))
        H = hand(.165, .78, '#f2b79c', '#e0705c', curl=.30, side=sd, tris=800, spread=1.); occlude([H['skin']], (), .07, .4); d = s[4] - s[3]; d /= np.linalg.norm(d); kids.append(Node('hand' + nm, s[4] + d * .008, {'skin': H['skin']}))
    return join(c), join(pl), join(sk), kids
def build():
    cloth, pl, sk, hands = body(); E = [((.088, .285, .138), .080), ((-.086, .280, .138), .075)]
    def base(P):
        d = smin(ell(P, (.004, .385, -.015), (.222, .205, .205)), ell(P, (0, .20, .035), (.125, .13, .122)), .14)
        d = smin(d, ell(P, (.003, .085, .072), (.062, .05, .062)), .07); d = smin(d, both(P, lambda Q: ell(Q, (.072, .175, .115), (.05, .04, .045))), .04)
        return smin(d, tube(P, [(0, -.13, -.025), (0, .02, -.02), (0, .13, -.01)], [.052, .043, .05]), .045)
    rig = Rig(base, .128, 1.6, .060, E, (.17, -.0), (.0, .075), [.392, .388], jaw=.40, ms=.045, tilt=.05, back=-.03)
    brow = [surf(base, np.array([.028, .065, .105, .145]) * s, np.array([.408, .402, .388, .362]) + (.012 if s > 0 else 0)) for s in (1, -1)]
    N = A(.004, .196, .200)
    def ear(Q):
        q = (Q - A(.232, .265, -.035)) @ rot(0, -.75, -.18); d = ell(q, (0, .0, 0), (.020, .088, .062)); d = smax(d, -ell(q, (.020, .008, .006), (.018, .064, .042)), .012); d = smin(d, ell(q, (.0, -.062, .01), (.018, .03, .026)), .02); return smin(d, tube(q, [(.004, .035, -.022), (.008, .0, -.028), (.006, -.03, -.01)], .007), .01)
    def full(P):
        d = base(P)
        for e, R in E: d = socket(d, P, e, R, .98, -.52, 1.04, .008, 1.25, .035)
        for s in (1, -1): d = groove(d, P, surf(base, np.array([.05, .085, .125]) * s, [.172, .165, .180]) if 0 else bags[s], [.002, .005, .002], .012)
        n = smin(ell(P, N, (.030, .029, .038)), both(P, lambda Q: ell(Q, N + A(.022, -.010, -.022), (.016, .014, .02))), .014); n = smin(n, tube(P, [(0, .27, .150), (.002, .22, .175)], [.014, .02]), .03)
        n = smax(n, -both(P, lambda Q: ell(Q, N + A(.012, -.028, -.006), (.007, .009, .010))), .006); d = smin(d, n, .018); d = smin(d, both(P, ear), .018); d = smin(d, ell(P, (0, -.035, .022), (.014, .02, .014)), .02)
        d = rig.mouth(d, P, .004, .075, .0085, .0115, lz=.001, corner=.01)
        for b in brow: d = smin(d, tube(P, b, [.006, .011, .010, .004]) + .002 * np.sin(P[:, 0] * 700 + P[:, 1] * 300), .008)
        return smin(d, ell(P, (0, .100, .110), (.034, .012, .04)), .008)
    bags = {s: surf(base, np.array([.045, .085, .13]) * s, [.196, .182, .196]) for s in (1, -1)}
    def paint(v, n, cv):
        k = len(v); c = fill('#f7c3a6', k); R = lin('#e2543f'); c = mix(c, lin('#ffd9bf'), .6 * ss(-.2, .6, noise(v, 18, 1))); c = mix(c, lin('#e58a70'), .35 * ss(.1, .8, fbm(v, 30, 4)))
        c = mix(c, R, .75 * np.exp(-((v - N - A(0, 0, .02)) ** 2).sum(1) / .034 ** 2))
        for s in (1, -1):
            c = mix(c, R, .45 * np.exp(-((v - A(.09 * s, .175, .15)) ** 2).sum(1) / .045 ** 2)); c = mix(c, R, .55 * ss(.012, -.004, ear(v * A(s, 1, 1))))
        fr = ss(.45, .56, noise(v, 95, 13)) * np.exp(-((v[:, 1] - .19) / .035) ** 2) * (v[:, 2] > .08); c = mix(c, lin('#a8502a'), .7 * fr)
        for i, (e, r) in enumerate(E): c = mix(c, lin('#b0649a'), .5 * np.exp(-((np.linalg.norm(v - A(*e), axis=1) - r * 1.1) / .016) ** 2) * (v[:, 1] < e[1]))
        for p in ((.05, .10), (-.03, .485), (.10, .44)): q = surf(base, *p)[0]; c = mix(c, lin('#d42a2a'), .8 * np.exp(-((v - q) ** 2).sum(1) / .008 ** 2))
        c = mix(c, lin('#b58a78'), .3 * (noise(v, 260, 2) > .3) * np.exp(-((v[:, 1] - .152) / .008) ** 2) * (np.abs(v[:, 0]) < .045) * (v[:, 2] > .12))
        c = c * (1 - .34 * np.clip(cv, 0, 1)[:, None] * A(.65, 1.1, 1.1)) * (1 + .1 * np.clip(-cv, 0, 1))[:, None]
        for b in brow: c = mix(c, lin('#8a3d12') * (1 + .5 * noise(v, 300, 3))[:, None], ss(.003, -.001, tube(v, b, [.006, .011, .010, .004]) - .0005))
        c = mix(c, lin('#d8605c'), .75 * rig.lipmask(v, .003)); return mix(c, lin('#5a1420'), rig.inside(v))
    eyes = [eye(R, '#2fa8d8', '#7af0ff', .60, .34, edge='#e58a88') for _, R in E]
    lids = [lid(E[0][1], .74, .22, .10, skin='#f3b498', rim='#d06a5c', shadow='#e79a90', side=1, lash=.0), lid(E[1][1], .70, .24, .10, skin='#f3b498', rim='#d06a5c', shadow='#e79a90', side=-1)]
    U, _ = dentures(rig, 6, .021, .014, .012, True, W=.052, dy=.001, hs=[.7, .8, 1.35, 1.45, .8, .7], col='#f3ead0'); L, _ = dentures(rig, 5, .013, .008, .015, False, W=.036, dy=-.002)
    rng = np.random.default_rng(5); hs = []
    sk0 = lambda P: ell(P, (.004, .385, -.015), (.222, .205, .205))
    def cap(P):
        a = np.arctan2(P[:, 0], P[:, 2] + .02); d = sk0(P) - .010 - .006 * np.sin(a * 17 + 3 * noise(P, 8, 2)) * ss(.2, .4, P[:, 1]); line = .40 + .115 * ss(-.05, .16, P[:, 2]) - .16 * ss(.02, -.14, P[:, 2]) + .012 * np.sin(a * 11)
        return smax(d, line - P[:, 1], .02)
    hc = lambda v, n: mix(fill('#b8541a', len(v)), lin('#ff9a3a'), ss(-.3, .5, np.sin(np.arctan2(v[:, 0], v[:, 2] + .02) * 34 + 4 * noise(v, 8, 2)) * .5 + .4 * noise(v, 50, 1)))
    hs.append(piece(cap, (-.27, .16, -.27), (.27, .63, .24), .0075, hc, 900, [(sk0, .004)]))
    for i in range(9):
        a = rng.uniform(-1, 1); r0 = A(.02 + .045 * a, .580 - .02 * abs(a), .0 + rng.uniform(-.04, .04)); l = rng.uniform(.07, .15); s = rng.uniform(-.6, 1.)
        p = bez(r0, r0 + A(.03 * a, l * .8, .0), r0 + A(.06 * a + .05 * s, l * 1.05, .04), r0 + A(.08 * a + .10 * s, l * .75, .08), n=8); hs.append(pipe(p, np.linspace(.014, .0015, 8), ['#d0661c', '#f08a2c', '#a84812'][i % 3], 6))
    head = build_head('kevin', PV, full, rig, paint, (-.34, -.16, -.26), (.34, .62, .30), .0046, 9000, eyes, lids, join(hs), None, U, L, None, [cloth], .20)
    occlude([cloth, pl, sk], [head.meshes['skin'].moved(PV)], .22, .28)
    return Node('char-kevin', kids=[Node('body', meshes={'cloth': cloth, 'plastic': pl, 'skin': sk}, kids=hands), head])
