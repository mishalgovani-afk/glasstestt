from char_lib import *; from char_face import *
PV = (0, .93, .0)
def body():
    sl = [np.array([[.165, .835, -.01], [.235, .71, -.02], [.255, .60, -.01], [.215, .50, .10], [.150, .475, .205]], F), np.array([[-.165, .835, -.01], [-.235, .71, -.02], [-.262, .59, -.01], [-.265, .48, .05], [-.245, .385, .125]], F)]
    def trunk(P):
        d = smin(ell(P, (0, .76, -.01), (.175, .14, .125)), ell(P, (0, .58, .02), (.190, .17, .155)), .09); return smin(d, both(P, lambda Q: ell(Q, (.075, .695, .085), (.085, .075, .075))), .05)
    def jacket(P):
        d = trunk(P) - .008; d = smin(d, both(P, lambda Q: ell(Q, (.160, .845, -.01), (.075, .055, .075))), .05)
        for s in sl:
            a = tube(P, s, [.075, .070, .064, .058, .056]); a = a - .0035 * np.sin((P[:, 1] + P[:, 2] * .8) * 110) * ss(.16, .02, np.linalg.norm(P - s[2], axis=1)); d = smin(d, a, .03)
        for y in (.76, .69, .62): d = groove(d, P, [(-.06, y, .16), (0, y - .006, .175), (.06, y, .16)], [.004, .002, .004], .012) if 0 else d
        fl = ell(P, (0, .44, .0), (.235, .24, .195)) + .006 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 10); fl = np.maximum(np.maximum(np.abs(fl) - .009, P[:, 1] - .56), .40 - P[:, 1]); return smin(d, fl, .025)
    def skirt(P): return np.maximum(tube(P * A(1, 1, 1.15), [(0, .52, 0), (0, .22, 0)], [.19, .195]) + .008 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 13) * ss(.5, .25, P[:, 1]), .235 - P[:, 1])
    c = []; lo, hi = (-.37, .30, -.26), (.37, .93, .32); neck = lambda P: tube(P, [(0, .8, -.01), (0, 1.05, -.01)], .07)
    red = lambda v, n: mix(fill('#a80f2e', len(v)), lin('#d42a3a'), .5 * ss(-.3, .6, noise(v, 7, 1))) * (1 + .18 * noise(v, 130, 2))[:, None]
    c.append(piece(jacket, lo, hi, .0065, red, 1900, [(neck, .01)])); c.append(piece(skirt, (-.26, .20, -.22), (.26, .56, .22), .009, lambda v, n: fill('#3a0f3a', len(v)) * (1 + .15 * noise(v, 90, 2))[:, None], 620, [(jacket, .02)]))
    def collar(P):
        q = P - A(0, .905, .0); r = np.sqrt(q[:, 0] ** 2 + q[:, 2] ** 2); d = np.maximum(np.abs(r - .088 - q[:, 1] * -.2) - .008, np.abs(q[:, 1]) - .030); return np.maximum(d, .012 - np.abs(q[:, 0]) - 9 * (q[:, 2] < 0))
    c.append(piece(collar, (-.13, .85, -.13), (.13, .96, .13), .005, red, 340))
    plac = lambda x, y: np.abs(poly2(x, y, [(-.115, .86), (.115, .86), (.075, .53), (-.075, .53)])) - .0055
    gold = [piece(decal(jacket, plac, .006, .005, k=.004), (-.15, .5, .03), (.15, .89, .3), .0045, '#ffffff', 420)]
    for s in (1, -1):
        for y in (.815, .745, .675, .605): x = .055 + (y - .6) * .13; q = snap(jacket, surf(jacket, x * s, y))[0]; gold.append(lathe([(.016, -.004), (.018, .004), (.013, .010), (1e-4, .013)], '#ffffff', q, grad(jacket, q[None], .02)[0], 12))
        def ep(P): q = (P - A(.172 * s, .905, -.01)) @ rot(0, 0, -.32 * s); return np.maximum(ell(q, (0, 0, 0), (.080, .014, .066)), -q[:, 1] - .006)
        gold.append(piece(ep, (.06 if s > 0 else -.28, .84, -.11), (.28 if s > 0 else -.06, .96, .09), .006, '#ffffff', 220))
        for i in range(13): a = -1.35 + i * .225; b = A((.172 + .072 * math.cos(a)) * s, .905 - .072 * math.cos(a) * .32, -.01 + .062 * math.sin(a)); gold.append(pipe([b, b + A(.012 * s, -.018, .006 * math.sin(a)), b + A(.012 * s, -.046, .006 * math.sin(a))], .0052, '#ffffff', 4, caps=False))
    for y in (.44, .455):
        a = np.linspace(-1.5, 1.5, 0)
    for s in sl: d = s[4] - s[3]; d /= np.linalg.norm(d); B = basis(d); a = np.linspace(0, 2 * np.pi, 16, endpoint=False); gold += [pipe(s[4] - d * k + (np.cos(a)[:, None] * B[:, 0] + np.sin(a)[:, None] * B[:, 1]) * .060, .0045, '#ffffff', 5, closed=True) for k in (.0, .022)]
    pl = []; sk = [piece(lambda P: both(P, lambda Q: tube(Q, [(.085, .32, 0), (.088, .16, -.01), (.088, .07, -.01)], [.055, .046, .032])), (-.17, .04, -.1), (.17, .4, .1), .009, lambda v, n: mix(fill('#8a5a4a', len(v)), lin('#5a2f3a'), .5 * (np.sin(v[:, 1] * 160) > .5)), 300, [(skirt, .02)])]
    for s in (1, -1): pl.append(piece(lambda P: np.maximum(smin(ell(P, (.09 * s, .04, .045), (.046, .04, .085)), ell(P, (.088 * s, .055, -.025), (.042, .055, .04)), .03), .003 - P[:, 1]), (-.16, -.01, -.1), (.16, .13, .15), .008, '#2a0c20', 220))
    p = snap(jacket, surf(jacket, .115, .79))[0]; pl.append(piece(lambda P: box(P, p + A(0, 0, .008), (.032, .012, .004), .003, rot(-.35, .5, 0)), p - .05, p + .05, .0035, '#fff4d0', 100))
    kids = []
    for s, sd, nm in ((sl[0], 1, 'L'), (sl[1], -1, 'R')):
        H = hand(.150, .92, '#e2ab94', '#b8503f', nail='#c8102e', curl=.42, side=sd, tris=750, spots=.6, spread=1.); occlude([H['skin']], (), .06, .4); d = s[4] - s[3]; d /= np.linalg.norm(d); kd = []
        ms = {'skin': H['skin']}
        if sd < 0:   # cigarette holder, nothing in it: she gave up, kept the holder
            g = H['segs'][2]; q = (g[1] + g[2]) / 2 + A(.010, .0, .016); dr = A(-.30, .22, 1.); dr /= np.linalg.norm(dr); ms['plastic'] = pipe([q - dr * .06, q - dr * .02, q + dr * .10], [.0045, .006, .0065], '#14060f', 7); ms['gold'] = pipe([q + dr * .10, q + dr * .125, q + dr * .135], [.0075, .009, .0095], '#ffffff', 8)
        kids.append(Node('hand' + nm, s[4] + d * .006, ms))
    return join(c), join(pl), join(sk), join(gold), kids
def build():
    cloth, pl, sk, gold, hands = body(); E = [((.078, .232, .118), .056), ((-.076, .228, .118), .053)]
    def base(P):
        W = P + np.stack([.006 * np.sin(P[:, 1] * 14), 0 * P[:, 0], 0 * P[:, 0]], 1).astype(F)
        d = smin(ell(W, (0, .235, -.01), (.168, .165, .155)), ell(W, (0, .115, .03), (.140, .105, .130)), .08); d = smin(d, both(W, lambda Q: ell(Q, (.112, .075, .055), (.062, .072, .070))), .045)
        d = smin(d, ell(W, (.004, .038, .120), (.048, .040, .045)), .04); d = smin(d, both(W, lambda Q: ell(Q, (.098, .158, .105), (.052, .040, .048))), .035)
        nk = tube(W, [(0, -.13, -.02), (0, .06, -.01)], [.072, .080]); nk = smin(nk, both(W, lambda Q: tube(Q, [(.045, .04, .075), (.022, -.05, .070), (.030, -.12, .055)], [.022, .014, .010])), .02); return smin(d, nk, .04)
    rig = Rig(base, .082, -5.5, .062, E, (.13, -.02), (-.04, .03), [.318, .312], jaw=.42, ms=.045, tilt=-.04, back=-.05)
    brow = [surf(base, np.array([.028, .068, .110, .145]) * s, np.array([.305, .334, .335, .300]) + (.012 if s > 0 else 0)) for s in (1, -1)]; N = A(.004, .150, .222)
    G = []; g = lambda xs, ys, r, k=.014: [G.append((surf(base, np.array(xs, F) * s, ys), r, k)) for s in (1, -1)]
    g([.040, .072, .092, .098, .090], [.158, .132, .100, .065, .03], [.003, .008, .009, .007, .003], .020)
    g([.048, .080, .118, .140], [.172, .160, .164, .184], [.002, .006, .006, .002]); g([.058, .088, .122], [.156, .146, .150], [.002, .005, .002]); g([.115, .132, .134, .120], [.150, .115, .08, .04], [.002, .006, .006, .002])
    for y, e in ((.240, .012), (.225, .0), (.210, -.014), (.196, -.03)): g([.143, .152, .160], [y, y + e * .5, y + e], [.003, .0035, .001], .008)
    g([.062, .058, .050], [.066, .046, .026], [.003, .006, .002])
    for y in (.360, .378, .395): G.append((surf(base, np.linspace(-.10, .10, 9), y + .008 * np.cos(np.linspace(-4, 4, 9))), .0038, .012))
    for x in (.012, .004, -.012): pass
    G.append((surf(base, [.012, .010], [.29, .325]), .004, .012)); G.append((surf(base, [-.012, -.013], [.288, .32]), .004, .012))
    for i, x in enumerate(np.linspace(-.046, .046, 9)): G.append((surf(base, [x * 1.15, x * .95], [.126 - 9 * x * x, .106 - 6 * x * x]), .0022, .005)); G.append((surf(base, [x * .9, x * .95], [.060 - 6 * x * x, .046 - 6 * x * x]), .002, .005))
    for y in (-.02, -.05, -.08): G.append((surf(base, np.linspace(-.05, .05, 5), y + .01 * np.linspace(-1, 1, 5) ** 2), .0035, .012))
    def ear(Q):
        q = (Q - A(.170, .195, -.02)) @ rot(0, -.55, -.10); d = ell(q, (0, .01, 0), (.016, .055, .038)); d = smax(d, -ell(q, (.018, .014, .005), (.016, .036, .024)), .008); return smin(d, tube(q, [(0, -.03, .004), (0, -.075, .008)], [.014, .017]), .015)
    def full(P):
        d = base(P)
        for e, R in E: d = socket(d, P, e, R, .60, -.42, 1.04, .008, 1.34, .035)
        for q, r, k in G: d = groove(d, P, q, r, k)
        n = smin(tube(P, [(0, .262, .135), (.003, .215, .180), (.004, .170, .212), N + A(0, -.010, -.004)], [.018, .026, .028, .025]), both(P, lambda Q: ell(Q, N + A(.028, .004, -.034), (.019, .018, .026))), .018)
        n = smax(n, -both(P, lambda Q: ell(Q, N + A(.015, -.020, -.020), (.007, .010, .012))), .006); d = smin(d, n, .018); d = smin(d, both(P, ear), .012)
        d = rig.mouth(d, P, .0035, .09, .0095, .0125, lz=.001)
        for b in brow: d = smin(d, tube(P, b, [.004, .0055, .005, .002]), .004)
        d = smin(d, ell(P, (0, .062, .105), (.036, .013, .045)), .008); return smin(d, ell(P, (-.066, .112, .134), .0065), .004)
    def paint(v, n, cv):
        k = len(v); c = fill('#eab69c', k); R = lin('#c4453a'); c = mix(c, lin('#ffd9c2'), .55 * ss(-.2, .6, noise(v, 18, 1))); c = mix(c, lin('#c9806c'), .5 * ss(.1, .8, fbm(v, 28, 4)))
        c = mix(c, R, .5 * np.exp(-((v - N) ** 2).sum(1) / .036 ** 2))
        for s in (1, -1): c = mix(c, lin('#e8406a'), .62 * np.exp(-((v - A(.108 * s, .150, .13)) ** 2).sum(1) / .036 ** 2)); c = mix(c, R, .3 * ss(.012, -.004, ear(v * A(s, 1, 1))))
        c = mix(c, lin('#8a5232'), .5 * ss(.42, .62, noise(v, 48, 11)) * (np.abs(v[:, 0]) > .07) )
        for (e, r) in E: q = v - A(*e); l = np.linalg.norm(q, axis=1); c = mix(c, lin('#7a4fd0'), .8 * np.exp(-((l - r * 1.2) / .022) ** 2) * ss(0, .02, q[:, 1]) * (v[:, 2] > .05)); c = mix(c, lin('#8a4a6a'), .55 * np.exp(-((l - r * 1.15) / .018) ** 2) * (q[:, 1] < 0))
        c = c * (1 - .50 * np.clip(cv, 0, 1)[:, None] * A(.62, 1.08, 1.1)) * (1 + .16 * np.clip(-cv, 0, 1))[:, None]
        for b in brow: c = mix(c, lin('#4a1f1a'), ss(.002, -.001, tube(v, b, [.004, .0055, .005, .002]) - .0005))
        c = mix(c, lin('#3a1a14'), ss(.003, -.001, ell(v, (-.066, .112, .136), .006))); c = mix(c, lin('#c8102e'), .92 * rig.lipmask(v, .0035)); c = mix(c, lin('#5a1420'), rig.inside(v)); return mix(c, lin('#d4545c'), ss(.004, -.002, ell(v, (0, .062, .105), (.036, .013, .045))) * (rig.inside(v) > .5))
    eyes = [eye(R, '#5a7f9a', '#a8d8e8', .54, .20, white='#efe6cc') for _, R in E]
    lids = [lid(E[0][1], .16, .20, .10, skin='#e0a08a', rim='#3a1426', shadow='#8a5fd8', side=1, lash=.30, thick=.14), lid(E[1][1], .06, .22, .10, skin='#e0a08a', rim='#3a1426', shadow='#8a5fd8', side=-1, lash=.30, thick=.14)]
    U, _ = dentures(rig, 8, .0130, .0095, .012, True, W=.050, dy=.002, col='#ead8a8'); L, _ = dentures(rig, 7, .0125, .0085, .015, False, W=.044, dy=-.003, col='#e6d2a0', skip=(4,))
    skull = lambda P: ell(P, (0, .235, -.01), (.168, .165, .155))
    def phase(P): a = np.arctan2(P[:, 0], P[:, 2] + .03); return a, P[:, 1] * 62 + a * 1. + .9 * np.sin(a * 2 + 1)
    def hair(P):
        a, th = phase(P); q = P + np.stack([-.03 * ss(.4, .8, P[:, 1]) * 1, 0 * a, .02 * ss(.4, .8, P[:, 1])], 1).astype(F)
        d = ell(q, (0, .50, -.045), (.172, .275, .165)); d = smin(d, ell(q, (0, .70, -.045), (.105, .115, .10)), .08); d = smin(d, ell(P, (0, .27, -.075), (.178, .165, .135)), .06); d = smin(d, ell(P, (0, .14, -.155), (.06, .055, .055)), .02)
        d = d + .010 * np.cos(th) + .0020 * np.sin(th * .35 * 7 + a * 26 + 4 * noise(P, 7, 2)); return smax(d, -ell(P, (0, .20, .150), (.156, .192, .150)), .02)
    def hc(v, n): a, th = phase(v); return mix(mix(fill('#aab4d0', len(v)), lin('#f4f6ff'), ss(.6, -.9, np.cos(th))), lin('#6a5f96'), .45 * ss(.2, .9, np.sin(th * .35 * 7 + a * 26 + 4 * noise(v, 7, 2))))
    hm = [piece(hair, (-.22, .06, -.25), (.22, .85, .17), .0070, hc, 2800, [(skull, .012)], cw=.25)]
    hm.append(pipe(bez((.03, .405, .118), (.02, .37, .165), (-.02, .335, .19), (-.045, .345, .172), (-.03, .36, .165), n=12), np.linspace(.010, .002, 12), '#e4e8fa', 6))
    a, b = A(-.235, .585, .035), A(.245, .500, .060); d = (b - a) / np.linalg.norm(b - a); pn = lambda t0, t1, r0, r1, c: pipe([a + (b - a) * t0, a + (b - a) * (t0 + t1) / 2, a + (b - a) * t1], [r0, (r0 + r1) / 2, r1], c, 6)
    pr = [pn(.10, .90, .0115, .0115, '#ffb400'), pn(.90, .985, .0115, .003, '#f0cfa0'), pn(.975, 1., .0034, .0008, '#1a1420'), pn(0., .06, .0125, .0125, '#ff6a9a')]; gd = [pn(.06, .10, .0128, .0128, '#ffffff')]
    for s in (1, -1): p = A(.196 * s, .110, .0); gd += [ball(p + A(0, .004, .008), .013, '#ffffff', 10, 6), pipe([p + A(0, -.006, .008), p + A(0, -.03, .008)], .003, '#ffffff', 5), ball(p + A(0, -.046, .008), (.013, .020, .013), '#ffffff', 10, 6)]
    head = build_head('dolores', PV, full, rig, paint, (-.24, -.16, -.20), (.24, .43, .28), .0040, 8000, eyes, lids, join(hm), {'plastic': join(pr), 'gold': join(gd)}, U, L, None, [cloth], .16)
    occlude([cloth, pl, sk, gold], [head.meshes['skin'].moved(PV)], .2, .28)
    return Node('char-dolores', kids=[Node('body', meshes={'cloth': cloth, 'plastic': pl, 'skin': sk, 'gold': gold}, kids=hands), head])
