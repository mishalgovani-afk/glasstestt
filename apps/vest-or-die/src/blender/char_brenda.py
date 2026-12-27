from char_lib import *; from char_face import *
PV = (0, 1.30, .0)
def body():
    sl = [np.array([[.235, 1.185, -.02], [.315, 1.06, -.03], [.335, .93, -.03], [.305, .80, .06], [.255, .72, .17]], F), np.array([[-.235, 1.185, -.02], [-.315, 1.06, -.03], [-.330, .92, -.03], [-.325, .77, .02], [-.310, .64, .09]], F)]
    def trunk(P):
        d = smin(ell(P, (0, 1.06, 0), (.170, .17, .115)), ell(P, (0, .86, 0), (.105, .16, .088)), .09); d = smin(d, ell(P, (0, .70, -.01), (.185, .13, .135)), .09)
        d = smin(d, both(P, lambda Q: ell(Q, (.065, 1.03, .075), (.065, .06, .055))), .05); return d
    def jacket(P):
        d = trunk(P) - .008; d = smin(d, both(P, lambda Q: box(Q, (.215, 1.20, -.015), (.115, .040, .095), .038, rot(0, 0, .20))), .055)
        for s in sl:
            a = tube(P, s, [.075, .062, .055, .050, .046]); q = P[:, 1]; a = a - .003 * np.sin((q + P[:, 2] * .7) * 120) * ss(.16, .02, np.abs(q - s[2][1])); d = smin(d, a, .035)
        for s in (1, -1):
            for y in (.90, .86, .82): d = groove(d, P, [(s * .03, .865, .10), (s * .07, .865 + (y - .86) * 1.6, .085), (s * .125, .865 + (y - .86) * 3, .03)], [.009, .006, .002], .012)
        peplum = np.abs(ell(P, (0, .66, -.005), (.225, .22, .175))) - .008; peplum = np.maximum(np.maximum(peplum, P[:, 1] - .80), .66 + .03 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 9) - P[:, 1]); return smin(d, peplum, .02)
    def skirt(P): return np.maximum(smin(ell(P, (0, .68, -.01), (.188, .16, .142)), tube(P * A(1, 1, 1.25), [(0, .62, 0), (0, .33, 0)], [.165, .118]), .06), .33 - P[:, 1])
    c = []; lo, hi = (-.46, .60, -.26), (.46, 1.29, .28)
    def pk(v, n): return mix(fill('#ff1f8f', len(v)), lin('#ff5a4a'), .5 * ss(-.3, .6, noise(v, 5, 1))) * (1 + .16 * noise(v, 120, 2))[:, None]
    neck = lambda P: tube(P, [(0, 1.15, -.01), (0, 1.4, -.01)], .055)
    c.append(piece(jacket, lo, hi, .0065, pk, 1900, [(neck, .01)])); c.append(piece(skirt, (-.24, .30, -.2), (.24, .82, .2), .009, pk, 420, [(jacket, .02)]))
    V = lambda x, y: poly2(x, y, [(-.085, 1.24), (.085, 1.24), (.0, .93)]); L = [(.075, 1.255), (.14, 1.225), (.165, 1.13), (.125, 1.12), (.135, 1.085), (.012, .90), (-.006, .92), (.055, 1.10)]
    c.append(piece(decal(jacket, V, .002, .006), (-.12, .9, 0), (.12, 1.26, .2), .005, '#d9ff2e', 260))
    for s in (1, -1): c.append(piece(decal(jacket, lambda x, y: poly2(x * s, y, L), .009, .007, k=.007), (-.2, .87, 0), (.2, 1.28, .2), .005, lambda v, n: fill('#c80f8a', len(v)) * (1 + .15 * noise(v, 60, 2))[:, None], 330))
    ly = lambda x, y: np.minimum(line2(x, y, [(.062, 1.255), (.085, 1.08), (.02, .80)], .0095), line2(x, y, [(-.062, 1.255), (-.080, 1.08), (.012, .80)], .0095))
    c.append(piece(decal(jacket, ly, .019, .004, k=.003), (-.12, .77, 0), (.12, 1.27, .2), .0045, '#19d6c0', 420))
    p = surf(jacket, .016, .76)[0]; f = lambda P: box(P, p + A(0, -.01, .026), (.052, .070, .006), .006, rot(-.12, 0, -.06))
    def cc(v, n):
        q = v - p; o = np.where((q[:, 1] > .025)[:, None], lin('#5b1fd0'), lin('#fff8ff')); face = np.linalg.norm((q[:, :2] - A(-.018, -.008)) / A(.018, .024), axis=1) < 1; hr = np.linalg.norm((q[:, :2] - A(-.018, .008)) / A(.021, .026), axis=1) < 1
        o = np.where(hr[:, None], lin('#ff8a1a'), o); o = np.where(face[:, None], lin('#e8a184'), o); ln = (q[:, 0] > .008) & (q[:, 0] < .042) & (np.abs(np.abs(q[:, 1] + .02) % .018 - .009) < .003) & (q[:, 1] < .012); return np.where(ln[:, None], lin('#2a1030'), o)
    pl = [piece(f, p - .11, p + .11, .0036, cc, 420)]; gold = [lathe([(.016, -.004), (.018, .004), (.014, .009), (1e-4, .011)], '#ffffff', snap(jacket, surf(jacket, 0, .865))[0], (0, 0, 1), 12), pipe([p + A(-.004, .055, .024), p + A(0, .085, .016)], .007, '#ffffff', 6)]
    sk = [piece(lambda P: both(P, lambda Q: smin(tube(Q, [(.068, .42, 0), (.070, .28, -.012), (.072, .10, -.015)], [.054, .050, .026]), ell(Q, (.072, .055, .02), (.032, .03, .07)), .03)), (-.16, .02, -.12), (.16, .45, .15), .009, lambda v, n: fill('#c98a6a', len(v)), 420, [(skirt, .02)])]
    for s in (1, -1): pl.append(piece(lambda P: np.minimum(smax(smin(ell(P, (.073 * s, .035, .07), (.036, .026, .085)), ell(P, (.072 * s, .07, -.03), (.036, .04, .035)), .04), -ell(P, (.072 * s, .085, .02), (.028, .03, .06)), .01), tube(P, [(.072 * s, .06, -.05), (.072 * s, .004, -.055)], [.016, .007])), (-.13, -.01, -.1), (.13, .13, .17), .006, '#7a1fff', 260))
    kids = []
    for s, sd, nm in ((sl[0], 1, 'L'), (sl[1], -1, 'R')):
        H = hand(.165, .70, '#e8a47c', '#d0604c', nail='#ff1050', curl=.24, side=sd, tris=700, spread=1.1); nl = []
        for g in H['segs']: d = g[-1] - g[-2]; d /= np.linalg.norm(d); nl.append(pipe([g[-1] - d * .004 + A(sd * .006, 0, 0), g[-1] + d * .018 + A(sd * .005, 0, 0), g[-1] + d * .034], [.0085, .0070, .001], '#ff1050', 6))
        occlude([H['skin']], (), .07, .4); d = s[4] - s[3]; d /= np.linalg.norm(d); g = H['segs'][1]; q = g[0] + (g[1] - g[0]) * .6
        kids.append(Node('hand' + nm, s[4] + d * .012, {'skin': H['skin'], 'plastic': join(nl), 'gold': ball(q + A(sd * .016, 0, 0), (.011, .014, .014), '#ffffff', 8, 6)}))
    return join(c), join(pl), join(sk), join(gold), kids
def build():
    cloth, pl, sk, gold, hands = body(); E = [((.058, .285, .098), .050), ((-.056, .289, .098), .047)]
    def base(P):
        d = smin(ell(P, (0, .30, -.005), (.118, .19, .125)), ell(P, (0, .15, .02), (.106, .13, .112)), .08)
        d = smin(d, ell(P, (.004, .040, .078), (.044, .042, .046)), .06); d = smin(d, both(P, lambda Q: ell(Q, (.082, .200, .070), (.042, .032, .045))), .035)
        d = smin(d, both(P, lambda Q: ell(Q, (.085, .10, .0), (.030, .035, .05))), .05); nk = tube(P, [(0, -.17, -.02), (0, -.05, -.015), (0, .10, -.015)], [.060, .047, .055])
        nk = smin(nk, both(P, lambda Q: tube(Q, [(.055, .07, .0), (.018, -.13, .040)], [.010, .008])), .02); return smin(d, nk, .035)
    rig = Rig(base, .100, 4.6, .084, E, (.16, -.02), (-.02, .055), [.372, .378], jaw=.34, ms=.05, tilt=.03, back=-.04, smile=.7)
    brow = [surf(base, np.array([.022, .055, .085, .108]) * s, np.array([.358, .398, .396, .362]) + (.012 if s < 0 else 0)) for s in (1, -1)]
    fold = [surf(base, np.array([.034, .075, .100, .104, .085]) * s, [.198, .182, .150, .110, .07]) for s in (1, -1)]; N = A(.003, .205, .182)
    crow = [surf(base, np.array([.108, .117]) * s, [y, y + d]) for s in (1, -1) for y, d in ((.262, -.012), (.275, .0), (.250, -.022))]
    def full(P):
        d = base(P)
        for e, R in E: d = socket(d, P, e, R, .92, -.40, 1.04, .008, 1.28, .028)
        for f in fold: d = groove(d, P, f, [.003, .007, .008, .006, .002], .018)
        for f in crow: d = groove(d, P, f, .0022, .008)
        n = smin(tube(P, [(0, .30, .115), (.002, .245, .150), N], [.013, .016, .019]), both(P, lambda Q: ell(Q, N + A(.018, -.006, -.026), (.012, .012, .02))), .014)
        n = smax(n, -both(P, lambda Q: ell(Q, N + A(.010, -.021, -.012), (.0055, .008, .012))), .005); d = smin(d, n, .016)
        d = rig.mouth(d, P, .021, .10, .010, .012, lz=.004, inner=(.068, .048, .048)); d = smin(d, ell(P, (0, .066, .080), (.050, .015, .05)), .008)
        for b in brow: d = smin(d, tube(P, b, [.005, .006, .005, .002]), .005)
        return smin(d, ell(P, (.052, .163, .112), .005), .003)
    def paint(v, n, cv):
        k = len(v); c = fill('#f0a070', k); c = mix(c, lin('#ffc39a'), .5 * ss(-.2, .6, noise(v, 18, 1))); c = mix(c, lin('#d9764a'), .4 * ss(.1, .8, fbm(v, 30, 4)))
        for s in (1, -1): c = mix(c, lin('#ff2f7a'), .75 * np.exp(-(((v - A(.088 * s, .195, .09)) @ rot(0, 0, .5 * s) / A(.045, .022, .06)) ** 2).sum(1)))
        c = mix(c, lin('#e07050'), .5 * np.exp(-((v - N) ** 2).sum(1) / .022 ** 2)); c = mix(c, lin('#fff0dc'), .35 * np.exp(-((v[:, 0]) / .008) ** 2) * (v[:, 1] > .22) * (v[:, 1] < .3) * (v[:, 2] > .12))
        for (e, r) in E:
            q = v - A(*e); c = mix(c, lin('#12c9c4'), .92 * np.exp(-((np.linalg.norm(q, axis=1) - r * 1.2) / .024) ** 2) * ss(-.0, .02, q[:, 1]) * (v[:, 2] > .04)); c = mix(c, lin('#7a2fa0'), .5 * np.exp(-((np.linalg.norm(q, axis=1) - r * 1.1) / .012) ** 2) * (q[:, 1] < 0))
        c = c * (1 - .36 * np.clip(cv, 0, 1)[:, None] * A(.65, 1.1, 1.1)) * (1 + .12 * np.clip(-cv, 0, 1))[:, None]
        for b in brow: c = mix(c, lin('#5a1408'), ss(.002, -.001, tube(v, b, [.005, .006, .005, .002]) - .0005))
        c = mix(c, lin('#4a1a10'), ss(.002, -.001, ell(v, (.052, .163, .114), .0045))); c = mix(c, lin('#ff0a4a'), .97 * rig.lipmask(v, .003)); c = mix(c, lin('#5a1420'), rig.inside(v)); return mix(c, lin('#d4545c'), ss(.004, -.002, ell(v, (0, .066, .080), (.050, .015, .05))) * (rig.inside(v) > .5))
    eyes = [eye(R, '#3fbf4a', '#c9ff3a', .46, .13) for _, R in E]
    lids = [lid(E[0][1], .50, -.10, .10, skin='#f0a070', rim='#1a0a1a', shadow='#12b9c4', side=1, lash=.42), lid(E[1][1], .62, -.10, .10, skin='#f0a070', rim='#1a0a1a', shadow='#12b9c4', side=-1, lash=.42)]
    U, _ = dentures(rig, 14, .0126, .0165, .011, True, W=.080, dy=.002, col='#fffaf0', jitter=.06); L, _ = dentures(rig, 12, .0112, .011, .0155, False, W=.066, dy=-.008, col='#fff6e4', jitter=.08)
    skull = lambda P: ell(P, (0, .30, -.005), (.118, .19, .125))
    def hair(P):
        a = np.arctan2(P[:, 0], P[:, 2] + .03); q = P + np.stack([.035 * np.sin(P[:, 1] * 9), 0 * a, 0 * a], 1).astype(F)
        d = ell(q, (0, .575, -.045), (.205, .235, .185)); d = smin(d, ell(q, (.03, .72, -.03), (.135, .135, .13)), .10); d = smin(d, ell(q, (.06, .845, -.01), (.058, .055, .06)), .06)
        d = smin(d, both(P, lambda Q: tube(Q, [(.135, .46, -.03), (.150, .30, -.04), (.140, .16, -.03), (.175, .075, -.015), (.225, .105, .005), (.222, .145, .01)], [.085, .065, .055, .046, .032, .014])), .06); d = smin(d, ell(P, (0, .28, -.11), (.13, .22, .08)), .06)
        th = P[:, 1] * 34 + 2.3 * a + 1.0 * np.sin(a * 2 + P[:, 1] * 5); d = d + .0125 * (np.abs(np.sin(th * .5)) - .6) + .0016 * np.sin(th * 5 + 3 * noise(P, 9, 2))
        return smax(d, -ell(P, (0, .25, .165), (.108, .185, .165)), .025)
    hc = lambda v, n: mix(fill('#ff7a12', len(v)), lin('#ffc04a'), ss(-.4, .9, np.sin((v[:, 1] * 34 + 2.3 * np.arctan2(v[:, 0], v[:, 2] + .03) + 1.0 * np.sin(np.arctan2(v[:, 0], v[:, 2] + .03) * 2 + v[:, 1] * 5)) * 5 + 3 * noise(v, 9, 2)) * .5 - .5 * np.sin(v[:, 1] * 34 + 2.3 * np.arctan2(v[:, 0], v[:, 2] + .03))))
    hm = piece(hair, (-.29, .02, -.27), (.29, .93, .20), .0072, hc, 3000, [(skull, .012)], cw=.25)
    gz = .168; fr = []; gls = []; go = []
    for s, (e, R) in zip((1, -1), E):
        a = np.linspace(0, 2 * np.pi, 30, endpoint=False); u, w = np.cos(a), np.sin(a); rx, ry = .070, .062; sg = lambda t: np.sign(t) * np.abs(t) ** .8
        x = sg(u) * rx; y = sg(w) * ry; up = np.clip(w, 0, 1) * np.clip(u, 0, 1); x = x + up * .026; y = y + up * .042; pt = np.stack([(e[0] * s + .026 + x) * s, e[1] - .004 + y, gz - .22 * np.clip(x, 0, 1) - 1.3 * np.clip(x, 0, 1) ** 2], 1).astype(F)
        fr.append(pipe(pt, .0085 + .0055 * up, '#7a12ff', 7, closed=True)); cc = pt.mean(0); gm = Mesh(np.r_[pt, [cc + A(0, 0, .010)]].astype(F), np.repeat(A(0, 0, 1)[None], 31, 0), np.array([[i, (i + 1) % 30, 30][::(1 if s > 0 else -1)] for i in range(30)]), np.ones((31, 3), F)); gm.n = vnormals(gm.v, gm.f); gls.append(gm)
        tip = pt[np.argmax(up)]; fr.append(pipe([tip, tip + A(.010 * s, .0, -.02), A(.158 * s, .315, .02), A(.150 * s, .30, -.06)], .0065, '#7a12ff', 6)); go += [ball(tip + A(-.004 * s, -.003 - .009 * i, .013), .0042, '#ffffff', 6, 4) for i in range(3)]
        go.append(ball((.128 * s, .100, .055), .0, '#ffffff', 6, 4) if 0 else pipe(A(.112 * s, .085, .02) + np.stack([0 * a, np.cos(a) * .030 - .02, np.sin(a) * .030], 1)[::2], .006, '#ffffff', 6, closed=True))
    fr.append(pipe(bez((.022, .300, gz + .002), (.01, .316, gz + .006), (-.01, .316, gz + .006), (-.022, .302, gz + .002), n=5), .008, '#7a12ff', 6))
    head = build_head('brenda', PV, full, rig, paint, (-.17, -.20, -.18), (.17, .52, .25), .0036, 7400, eyes, lids, hm, {'plastic': join(fr), 'gold': join(go), 'glass': join(gls)}, U, L, None, [cloth], .16)
    occlude([cloth, pl, sk], [head.meshes['skin'].moved(PV)], .2, .28)
    return Node('char-brenda', kids=[Node('body', meshes={'cloth': cloth, 'plastic': pl, 'skin': sk, 'gold': gold}, kids=hands), head])
