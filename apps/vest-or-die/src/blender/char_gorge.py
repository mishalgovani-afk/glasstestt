from char_lib import *; from char_face import *
PV = (0, 1.36, .02)
def body_fields():
    def trunk(P):
        d = smin(ell(P, (0, .98, -.02), (.60, .50, .46)), ell(P, (.01, .80, .10), (.66, .44, .54)), .2)
        d = smin(d, both(P, lambda Q: ell(Q, (.50, 1.20, -.05), (.24, .19, .22))), .16)
        return d
    btn = [(.03, 1.02), (.035, .86), (.03, .70)]
    pt = [surf(trunk, x, y)[0] for x, y in btn]
    sl = [np.array([[.55, 1.20, -.05], [.76, 1.02, -.02], [.865, .84, .04], [.86, .70, .15], [.81, .575, .27]], F), np.array([[-.55, 1.20, -.05], [-.77, 1.02, -.02], [-.88, .84, .03], [-.89, .70, .12], [-.85, .565, .22]], F)]
    def jacket(P):
        d = trunk(P) - .012
        for (x, y), q in zip(btn, pt):   # strain folds fanning out of the buttons
            for s in (-1, 1):
                for a, l in ((.30, .30), (-.05, .36), (-.38, .28)):
                    e = [(x + s * l * k, y + a * l * k * (1 + k * .5)) for k in (.12, .55, 1.)]; w = np.array([surf(trunk, *u)[0] for u in e]); d = groove(d, P, w, [.022, .015, .004], .03)
        for i, s in enumerate(sl):
            a = tube(P, s, [.185, .18, .165, .145, .125])
            for j, (yy, am) in enumerate(((.93, .8), (.87, 1.), (.81, .9), (.75, .7), (.66, .6))): a = a - am * .008 * np.cos(np.clip((P[:, 1] - yy + (P[:, 2] - .05) * (.5 - .25 * j)) / .035, -np.pi, np.pi)) - .008 * am
            d = smin(d, a, .07)
        d = d + .004 * noise(P, 5, 2)
        return smax(d, -(P[:, 1] - .44 - .05 * np.abs(P[:, 0])), .02)
    return trunk, jacket, pt, sl
def body():
    trunk, jacket, pt, sl = body_fields(); out = []; S = '#2a1c4a'
    def suit(v, n):
        c = fill(S, len(v)); return mix(c, lin('#4a2468'), .5 * ss(-.2, .6, noise(v, 3, 1))) * (1 + .10 * noise(v, 25, 2))[:, None]
    lo, hi = (-1.12, .38, -.62), (1.12, 1.46, .78)
    def legs(P): return both(P, lambda Q: tube(Q, [(.27, .62, 0), (.29, .30, .02), (.29, .10, .02)], [.29, .19, .165]) + .008 * np.sin(Q[:, 1] * 70 + Q[:, 0] * 9) * ss(.35, .12, Q[:, 1]))
    out.append(piece(jacket, lo, hi, .012, suit, 2700, [(lambda P: tube(P, [(0, 1.2, 0), (0, 1.5, 0)], .3), .05)]))
    out.append(piece(lambda P: np.maximum(legs(P), .07 - P[:, 1]), (-.62, .03, -.35), (.62, .75, .4), .014, suit, 480, [(trunk, .05)]))
    V = lambda x, y: poly2(x, y, [(-.27, 1.5), (.27, 1.5), (.035, 1.06), (.0, 1.04)])
    out.append(piece(decal(jacket, V, .003, .010), (-.4, 1., .1), (.4, 1.5, .7), .009, '#f2e6f0', 160))
    lap = [(.13, 1.52), (.30, 1.45), (.40, 1.30), (.31, 1.27), (.34, 1.22), (.20, 1.10), (.03, 1.02), (.075, 1.12), (.17, 1.32)]
    for s in (1, -1): out.append(piece(decal(jacket, lambda x, y: poly2(x * s, y, lap), .014, .012, k=.012), (-.5, .98, 0), (.5, 1.52, .7), .008, lambda v, n: fill('#c2188a', len(v)) * (1 + .15 * noise(v, 30, 2))[:, None], 320))
    out.append(piece(decal(jacket, lambda x, y: np.minimum(poly2(x, y, [(-.075, 1.33), (.075, 1.33), (.04, 1.24), (-.04, 1.24)]), poly2(x, y, [(-.04, 1.26), (.04, 1.26), (.085, 1.07), (.03, 1.0), (-.055, 1.07)])), .022, .013, k=.02), (-.2, .96, .1), (.2, 1.4, .8), .008, lambda v, n: mix(fill('#ff7a00', len(v)), lin('#7a0f5a'), np.sin((v[:, 0] + v[:, 1]) * 150) > .3), 420, cw=.8))
    out.append(piece(decal(jacket, lambda x, y: poly2(x, y, [(.24, 1.06), (.27, 1.13), (.30, 1.09), (.33, 1.15), (.365, 1.08), (.37, 1.05)]), .012, .012), (.1, .98, 0), (.5, 1.25, .7), .008, '#c7ff1a', 220))
    stripes = []
    for x in np.arange(-.60, .61, .075):
        for y0, y1 in ((.50, 1.22),):
            y = np.linspace(y0, y1, 15); xx = x * (1 + .10 * np.sin((y - .5) * 3)); p = surf(jacket, xx, y, .9, -.05); ok = (p[:, 2] > .12) & (np.abs(x) > .20 + (y - 1.02) * .75) & (jacket(p) < .01)
            if ok.sum() > 3: q = snap(jacket, p[ok]); stripes.append(ribbon(q, grad(jacket, q, .012), .0035, '#d9b8ff', .0075))
    for x in (.12, .2, .28, .36, .44):
        for s in (1, -1):
            y = np.linspace(.46, .13, 5); p = surf(legs, np.full(5, x * s), y); ok = p[:, 2] > .03
            if ok.sum() > 2: q = snap(legs, p[ok]); stripes.append(ribbon(q, grad(legs, q, .02), .0035, '#d9b8ff', .009))
    for s in sl:   # sleeves
        c = bez(s[0], s[1] * 1.0, s[2] * 1., s[3], s[4], n=9); c = np.array([s[0] * .3 + s[1] * .7, s[1], (s[1] + s[2]) / 2, s[2], (s[2] + s[3]) / 2, s[3], s[4]])
        for a in np.arange(5) * .7 - 1.0:
            o = np.array([A(np.sign(s[0][0]) * math.cos(a), .15 * math.cos(a), math.sin(a) + .25) for _ in c]); o /= np.linalg.norm(o, axis=1, keepdims=True); p = c + o * .13
            q = snap(jacket, snap(jacket, p)); stripes.append(ribbon(q, grad(jacket, q, .012), .0035, '#d9b8ff', .0075))
    cloth = out + stripes; gold = []
    for q, (x, y) in zip(pt, [(0, 0)] * 3):
        q = snap(jacket, q[None])[0]; n = grad(jacket, q[None], .03)[0]; gold.append(lathe([(.036, -.01), (.040, .008), (.036, .018), (.029, .019), (.026, .013), (.012, .013), (1e-4, .016)], '#ffffff', q, n, 18))
    chain = surf(jacket, np.linspace(-.33, -.02, 15), 0); xs = np.linspace(-.40, .0, 17); ys = .84 - .10 * np.sin(np.linspace(0, np.pi, 17)); p = surf(jacket, xs, ys); p[:, 2] += .010; gold.append(pipe(p, .008 + .003 * np.cos(np.arange(17) * np.pi), '#ffffff', 6))
    shoes = []; white = []; hands = []
    for s in (1, -1): shoes.append(piece(lambda P: smax(smin(ell(P, (.29 * s, .06, .10), (.125, .095, .22)), ell(P, (.29 * s, .10, -.02), (.12, .10, .13)), .05), .005 - P[:, 1], .01), (-.5, -.02, -.25), (.5, .25, .4), .014, lambda v, n: mix(fill('#2a0c24', len(v)), lin('#f0e0d0'), ss(.012, -.0, v[:, 2] - .10 + (v[:, 1] - .1) * .6) * ss(.035, .045, v[:, 1])), 260))
    for s in sl:
        d = s[4] - s[3]; d /= np.linalg.norm(d); white.append(pipe([s[4] - d * .03, s[4] + d * .035, s[4] + d * .05, s[4] + d * .045, s[4] - d * .02], [.108, .108, .100, .085, .08], '#f2e6f0', 16, caps=False))
        gold.append(ball(s[4] + d * .02 + A(np.sign(s[0][0]) * .105, 0, 0), .016, '#ffffff', 8, 5))
    kids = []
    for s, sd, nm in ((sl[0], 1, 'L'), (sl[1], -1, 'R')):
        H = hand(.275, 1.28, '#e59a80', '#c9402f', nail='#f3c4ae', curl=.42, side=sd, tris=820, spread=1.1); gm = []
        for i, k in ((0, 0), (1, 0), (2, 0)) if sd > 0 else ((0, 0), (2, 0)):
            g = H['segs'][i]; d = g[1] - g[0]; d /= np.linalg.norm(d); c = g[0] + (g[1] - g[0]) * .62; a = np.linspace(0, 2 * np.pi, 14, endpoint=False); B = basis(d); r = H['fr'][1] * 1.02
            gm.append(pipe(c + (np.cos(a)[:, None] * B[:, 0] + np.sin(a)[:, None] * B[:, 1]) * r, .0085, '#ffffff', 6, closed=True)); gm.append(ball(c + A(sd * r * 1.05, 0, 0), (.012, .016, .018), '#ffffff', 8, 5))
        occlude([H['skin']], gm, .12, .4); d = s[4] - s[3]; d /= np.linalg.norm(d); kids.append(Node('hand' + nm, s[4] + d * .05, {'skin': H['skin'], 'gold': join(gm)}))
    c = join(cloth + white); sh = join(shoes); g = join(gold); return c, sh, g, kids, trunk
def build():
    cloth, shoes, gold, hands, trunk = body(); O = A(*PV)
    E = [((.098, .385, .235), .058), ((-.094, .392, .238), .054)]
    def base(P):
        x = P[:, 0]; W = P * A(1, 1, 1) + np.stack([.018 * np.sin(P[:, 1] * 6), 0 * x, 0 * x], 1).astype(F)
        d = smin(ell(W, (0, .52, -.03), (.165, .165, .175)), ell(W, (0, .37, .04), (.215, .20, .215)), .12)
        d = smin(d, both(W, lambda Q: ell(Q, (.185, .185, .10), (.215, .20, .215))), .10)
        d = smin(d, both(W, lambda Q: ell(Q, (.13, .315, .20), (.095, .075, .085))), .06)
        d = smin(d, ell(W, (0, .165, .235), (.13, .095, .115)), .07)
        d = smin(d, ell(W, (0, .055, .12), (.33, .115, .27)), .035)       # chins
        d = smin(d, ell(W, (0, -.045, .06), (.42, .11, .33)), .03)
        d = smin(d, ell(W, (0, .16, -.14), (.24, .16, .18)), .08)
        for y, z, r in ((.33, -.19, .05), (.24, -.27, .055)): d = groove(d, W, [(-.2, y, z + .08), (0, y - .02, z - .02), (.2, y, z + .08)], .012, .04)
        return d
    rig = Rig(base, .232, .9, .150, E, (.30, -.02), (-.02, .13), [.472, .485], jaw=.36, ms=.085, tilt=.10, back=-.12)
    brow = [surf(base, np.array([.03, .075, .125, .165]) * s, np.array([.438, .468, .492, .470]) + (.014 if s < 0 else 0)) + A(0, 0, .002) for s in (1, -1)]
    fold = [surf(base, np.array([.088, .13, .185, .21, .20]) * s, [.318, .295, .245, .19, .13]) for s in (1, -1)]
    fore = [surf(base, np.linspace(-.12, .12, 9), y + .012 * np.cos(np.linspace(-3, 3, 9))) for y in (.535, .572, .605)]
    bag = [surf(base, np.array([.045, .075, .11, .15]) * s, [.33, .312, .312, .335]) for s in (1, -1)]
    N = A(0, .315, .335); wart = surf(base, -.20, .215)[0]
    def ear(Q):
        q = (Q - A(.232, .40, -.03)) @ rot(0, -.5, -.15); d = ell(q, (0, 0, 0), (.022, .070, .045)); return smax(d, -ell(q, (.024, .006, .008), (.020, .046, .026)), .012)
    def full(P):
        d = base(P)
        for i, (e, R) in enumerate(E): d = socket(d, P, e, R, .85, -.42, 1.02, .010, 1.36, .045)
        for f in fold: d = groove(d, P, f, [.002, .010, .013, .010, .004], .035)
        for f in fore: d = groove(d, P, f, .0045, .022)
        for f in bag: d = groove(d, P, f, [.003, .006, .006, .003], .016)
        n = smin(ell(P, N, (.072, .064, .066)), both(P, lambda Q: ell(Q, N + A(.060, -.012, -.03), (.036, .034, .042))), .03); n = smin(n, tube(P, [(0, .43, .235), (.004, .35, .31)], [.030, .04]), .05)
        n = smax(n, -both(P, lambda Q: ell(Q, N + A(.030, -.058, -.008), (.016, .02, .022))), .012); d = smin(d, n, .025)
        d = smin(d, both(P, ear), .02)
        d = rig.mouth(d, P, .0115, .13, .020, .030, lz=.004, corner=.01); d = smin(d, ell(P, (0, .200, .255), (.085, .025, .075)), .02) if 0 else d
        for b in brow: d = smin(d, tube(P, b, [.010, .017, .015, .006]) + bristle(P), .012)
        tg = ell(P, (0, .200, .245), (.085, .022, .08)); d = smin(d, tg, .012)
        d = smin(d, ell(P, (.155, .262, .295), .009), .006); return smin(d, ell(P, wart, .010), .006)
    def paint(v, n, cv):
        k = len(v); c = fill('#e8a184', k); R = lin('#c62f2a'); c = mix(c, lin('#f0b79a'), .6 * ss(-.2, .6, noise(v, 14, 1))); c = mix(c, lin('#c4503f'), .75 * ss(.1, .8, fbm(v, 22, 4)))
        c = mix(c, R, .85 * np.exp(-((v - N) ** 2).sum(1) / .085 ** 2)); c = mix(c, lin('#8a1f4a'), .35 * np.exp(-((v - N - A(0, 0, .03)) ** 2).sum(1) / .05 ** 2) * (noise(v, 90, 6) > .25))
        for s in (1, -1): c = mix(c, R, .55 * np.exp(-((v - A(.165 * s, .29, .27)) ** 2).sum(1) / .085 ** 2)); c = mix(c, R, .5 * ss(.02, .0, ear(v * A(s, 1, 1))))
        w = ss(.29, .22, v[:, 1]) * ss(.10, .16, v[:, 1]) * (v[:, 2] > .05) + .8 * np.exp(-((v[:, 1] - .275 - .05 * np.abs(v[:, 0])) / .018) ** 2) * (np.abs(v[:, 0]) < .13) * (v[:, 2] > .2); c = mix(c, lin('#7c6a78'), .42 * w * ss(-.7, .5, noise(v, 60, 8)))
        c = mix(c, lin('#f6c9a9'), .5 * ss(.56, .68, v[:, 1])); c = mix(c, lin('#8b4a2c'), .45 * ss(.45, .7, fbm(v, 17, 11)) * ss(.5, .56, v[:, 1]))
        for (e, r) in E: c = mix(c, lin('#8e3a6a'), .5 * np.exp(-((np.linalg.norm(v - A(*e), axis=1) - r * 1.1) / .02) ** 2) * (v[:, 1] < e[1] + .02))
        c = c * (1 - .38 * np.clip(cv, 0, 1)[:, None] * A(.7, 1.15, 1.1)); c = c * (1 + .12 * np.clip(-cv, 0, 1))[:, None]
        for b in brow: c = mix(c, lin('#6b2a12') * (1 + .5 * noise(v, 200, 3))[:, None], ss(.004, -.001, tube(v, b, [.010, .017, .015, .006]) - .001))
        c = mix(c, lin('#a8322f'), .85 * rig.lipmask(v, .006)); c = mix(c, lin('#4a0d18'), rig.inside(v)); return mix(c, lin('#d4545c'), ss(.004, -.002, ell(v, (0, .200, .245), (.085, .022, .08))) * (rig.inside(v) > .5))
    eyes = [eye(R, '#c9a21a', '#ffd83a', .56, .2) for _, R in E]
    lids = [lid(E[0][1], .42, .10, skin='#d98a72', rim='#a83a3a', shadow='#b0506a', side=1), lid(E[1][1], .30, .12, skin='#d98a72', rim='#a83a3a', shadow='#b0506a', side=-1)]
    U, g = dentures(rig, 8, .034, .021, .030, True, gold=5, dy=.002); L, _ = dentures(rig, 7, .030, .015, .034, False, W=.10, dy=-.004)
    a = np.linspace(0, 2 * np.pi, 28, endpoint=False); e, R = E[0]; c = A(*e) + A(.004, -.004, R * 1.22); ring = c + np.stack([np.cos(a) * .080, np.sin(a) * .080, -.018 * np.cos(a) ** 2 * (np.cos(a) > 0) * 1.4], 1)
    ch = [c + A(.078, -.02, -.02)]; q = np.linspace(0, 1, 14)[:, None]; cp = bez(c + A(.080, -.02, -.02), (.33, .25, .36), (.40, .12, .34), (.38, -.02, .36), (.33, -.16, .44), n=16)
    gm = join([pipe(ring, .0085, '#ffffff', 8, closed=True), pipe(cp, .0055 + .002 * np.cos(np.arange(16) * np.pi), '#ffffff', 5)]); gl = lathe([(.076, 0), (.05, .008), (1e-3, .012)], '#ffffff', c, (0, 0, 1), 24)
    hs = []
    for i, x in enumerate((-.05, -.015, .02, .05)):
        t = np.linspace(0, 1, 11); p = np.stack([.165 - .32 * t, np.full(11, .72), -.03 + x + .03 * np.sin(t * 3)], 1).astype(F)
        for _ in range(4): p = snap(lambda P: ell(P, (0, .52, -.03), (.165, .165, .175)), p, .004)
        p[-1] += A(-.02, .03 + .01 * i, .0); p[-2] += A(-.004, .008, 0); hs.append(pipe(p, np.r_[.003, np.full(8, .0055), .004, .001], '#5a2410', 4))
    head = build_head('gorge', PV, full, rig, paint, (-.47, -.17, -.42), (.47, .72, .50), .0062, 8000, eyes, lids, join(hs), {'gold': gm, 'glass': gl}, U, L, g, [cloth], .28)
    occlude([cloth, shoes, gold], [head.meshes['skin'].moved(O)], .35, .25)
    return Node('char-gorge', kids=[Node('body', meshes={'cloth': cloth, 'plastic': shoes, 'gold': gold}, kids=hands), head])
