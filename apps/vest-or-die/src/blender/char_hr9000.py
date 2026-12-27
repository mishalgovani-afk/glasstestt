from char_lib import *
PV = (0, 1.16, .03)
def build():
    CASE, DK, ACC = '#f2ddb0', '#2a1a3a', '#19c7b0'
    def shell(P):   # tapered telly: big soft front, humped tube at the back
        w = 1 - .10 * ss(-.05, -.32, P[:, 2]); d = box(P / A(1, 1, 1) * np.stack([1 / w, 1 / w, np.ones(len(P))], 1).astype(F), (0, .30, -.02), (.315, .255, .20), .085)
        d = smin(d, box(P, (0, .30, -.25), (.19, .165, .13), .07), .10); d = smin(d, ell(P, (0, .30, -.38), (.10, .10, .05)), .05)
        d = smin(d, box(P, (0, .035, .0), (.13, .04, .12), .03), .05)
        return d + .004 * np.sin(P[:, 0] * 5) * np.sin(P[:, 1] * 7)
    sc = lambda x, y: (np.abs(np.clip(x / .235, -9, 9)) ** 4 + np.abs(np.clip((y - .345) / .175, -9, 9)) ** 4) ** .25
    def case(P):
        d = shell(P); r = (sc(P[:, 0], P[:, 1]) - 1) * .175; lip = np.maximum(np.abs(r - .022) - .013, np.abs(P[:, 2] - .185) - .022) ; d = smin(d, lip, .018); d = smax(d, -np.maximum(r, .135 - P[:, 2]), .012)
        for i in range(7): d = np.maximum(d, -box(P, (0, .535 + .0 * i, -.02 - i * .024), (.12, .05, .006), .004))
        for y in (.20, .24, .28, .32, .36): d = np.maximum(d, -(box(P * A(1, 1, 1), (.31, y, -.04), (.04, .007, .07), .005))); d = np.maximum(d, -box(P, (-.31, y, -.04), (.04, .007, .07), .005))
        d = smax(d, -np.maximum(np.abs(P[:, 2] + .055) - .003, .05 - np.abs(P[:, 0])), .004); d = np.maximum(d, -box(P, (-.13, .088, .20), (.075, .010, .06), .005)); return d
    def cc(v, n):
        c = fill(CASE, len(v)) * (1 + .06 * fbm(v, 9, 2))[:, None]; c = mix(c, lin('#d99a3a'), .35 * ss(.1, .8, fbm(v, 5, 6))); r = (sc(v[:, 0], v[:, 1]) - 1) * .175
        c = mix(c, lin(ACC), ss(.040, .036, r) * (v[:, 2] > .165) * 1.); return mix(c, lin(DK), ss(.006, .001, r) * (v[:, 2] > .10) + .8 * (shell(v) < -.012))
    pc = piece(case, (-.37, -.03, -.46), (.37, .60, .25), .0072, cc, 6500, nw=.3, cw=.6)
    # face badge, knobs, stickers
    pl = []; ch = []; lamp = []
    for i, (x, c) in enumerate(((.10, '#ff3c8a'), (.165, '#ffb400'))):
        a = np.linspace(0, 2 * np.pi, 24, endpoint=False); q = surf(shell, x, .088)[0]; k = lathe([(.029, -.02), (.029, .022), (.024, .028), (1e-4, .029)], c, q, (0, 0, 1), 20); pl.append(k); pl.append(pipe([q + A(0, 0, .029), q + A(.012 * (1 - 2 * i), .020, .028)], .0035, '#fff4e0', 5))
    q = surf(shell, .235, .088)[0]; lamp.append(ball(q + A(0, 0, .004), .013, '#ff2a2a', 12, 8)); ch.append(lathe([(.018, 0), (.018, .006), (.013, .006)], '#ffffff', q, (0, 0, 1), 16))
    for s, t in ((1, (.30, .93, -.10)), (-1, (-.21, .98, -.03))):   # rabbit ears, one bent
        p = A(.035 * s, .555, -.04); q = np.array(t, F); m = (p + q) / 2 + (A(-.05, .02, 0) if s < 0 else A(0, 0, 0)); ch += [pipe(bez(p, m, q, n=9) if s < 0 else [p, m, q], np.linspace(.010, .005, 9 if s < 0 else 3), '#ffffff', 6), ball(q, .020, '#ffffff', 12, 8)]
    pl.append(ball((0, .555, -.04), (.07, .035, .05), DK, 14, 8))
    note = grid(np.stack([np.stack([.175 + u * .0 + .085 * v - .0, .575 + .012 * np.sin(v * 3) * 0 - u * .10 + 0 * v, .175 + .034 * u ** 2 + .015 + 0 * v], 1) for v in [np.linspace(0, 1, 4)] for u in np.linspace(0, 1, 6)]) @ rot(0, 0, 0).T, lin('#e4ff2a')); note.v = (note.v - A(.21, .54, .19)) @ rot(0, 0, -.16).T + A(.215, .545, .212); note.n = vnormals(note.v, note.f)
    if note.n[:, 2].mean() < 0: note = Mesh(note.v, -note.n, note.f[:, ::-1], note.c)
    pl.append(note); pl.append(pipe([(.187, .545, .2150), (.198, .528, .2165), (.212, .53, .2165), (.225, .546, .216)], .0022, '#3a1040', 5)); pl += [ball((x, .557, .214), .0035, '#3a1040', 6, 4) for x in (.192, .216)]
    # bulging tube glass, UV 0..1
    U, V = 25, 19; u, v = np.meshgrid(np.linspace(-1, 1, U), np.linspace(-1, 1, V), indexing='ij'); k = (np.abs(u) ** 4 + np.abs(v) ** 4 + 1e-9) ** .25; m = np.maximum(np.abs(u), np.abs(v)); f = np.where(m > 1e-6, m / k, 1); su, sv = u * (1 + (f - 1) * m ** 6), v * (1 + (f - 1) * m ** 6)
    P = np.stack([su * .240, .345 + sv * .180, .150 + .052 * (1 - .5 * su ** 2 - .5 * sv ** 2)], -1); S = grid(P, lin('#ffffff')); 
    if S.n[:, 2].mean() < 0: S = Mesh(S.v, -S.n, S.f[:, ::-1], S.c)
    uv = np.stack([(su + 1) / 2, 1 - (sv + 1) / 2], -1).reshape(-1, 2); scr = Node('screen', (0, 0, 0), {'screen': S}, uv=uv)
    # gooseneck, base, tie
    pts = bez((0, .12, 0), (0, .50, -.02), (.02, .78, -.20), (.0, .93, .06), (0, 1.17, .02), n=100); w = np.arange(100); neck = pipe(pts, .032 + .0065 * np.cos(w * np.pi * .5), '#ffffff', 12)
    n0 = lathe([(.09, -.03), (.095, 0), (.085, .02), (.05, .035), (.04, .055)], '#ffffff', (0, 1.115, .02), (0, 1, 0), 20); n1 = lathe([(.115, 0), (.115, .03), (.09, .055), (.05, .075), (.042, .11)], '#ffffff', (0, .11, 0), (0, 1, 0), 22); cr = [neck, n0, n1]; ru = []; bp = []
    def legs(P):
        d = ell(P, (0, .115, 0), (.13, .035, .13))
        for i in range(5): a = i * 2 * np.pi / 5 + .31; q = A(math.sin(a), 0, math.cos(a)); d = smin(d, tube(P, [q * .05 + A(0, .125, 0), q * .20 + A(0, .115, 0), q * .32 + A(0, .085, 0)], [.040, .032, .026]), .04)
        return d
    bp.append(piece(legs, (-.38, .03, -.38), (.38, .18, .38), .011, ACC, 1300))
    for i in range(5):
        a = i * 2 * np.pi / 5 + .31; q = A(math.sin(a), 0, math.cos(a)) * .325; cr.append(pipe([q + A(0, .085, 0), q + A(0, .055, 0)], .010, '#ffffff', 8)); t = a + 1.1 + i; ax = A(math.cos(t), 0, math.sin(t))
        for s in (1, -1): ru.append(lathe([(.012, -.011), (.034, -.010), (.038, -.004), (.038, .004), (.034, .010), (.010, .011), (1e-4, .008)], '#241a2a', q + A(0, .038, 0) + ax * .014 * s, ax * s, 16)); cr.append(lathe([(.014, .010), (.010, .014), (1e-4, .015)], '#ffffff', q + A(0, .038, 0) + ax * .014 * s, ax * s, 10))
    # keyboard on a little tray, for shaking hands
    tr = lambda P: box(P, (0, .70, .10), (.20, .014, .075), .012, rot(.22, 0, .05)); bp.append(piece(tr, (-.24, .62, 0), (.24, .78, .22), .008, CASE, 260)); R = rot(.22, 0, .05); rng = np.random.default_rng(2)
    for r in range(3):
        for c in range(9 - r % 2): col = ['#fff4e0', '#fff4e0', '#fff4e0', '#ff3c8a', '#19c7b0'][rng.integers(5)]; bp.append(ball(A((c - (8 - r % 2) / 2) * .040, .020, (r - 1) * .042) @ R.T + A(0, .70, .10), (.0165, .010, .0165), col, 6, 4, R, .5))
    cr.append(pipe([(0, .60, -.07), (0, .67, .02), (0, .69, .08)], .013, '#ffffff', 8))
    knot = A(0, 1.075, .085)
    def tie(P):
        x, y = P[:, 0], P[:, 1]; z = .083 + .035 * np.sin((1.08 - y) * 7) + .012 * np.sin(y * 30); s = poly2(x, y, [(-.020, 1.07), (.020, 1.07), (.062, .84), (.0, .775), (-.062, .84)]); return smin(smax(s, np.abs(P[:, 2] - z) - .007, .008), ell(P, knot, (.034, .030, .024)), .010)
    cl = [piece(tie, (-.09, .75, .03), (.09, 1.13, .16), .0055, lambda v, n: mix(fill('#ff2f8f', len(v)), lin('#ffe23a'), np.sin((v[:, 0] + v[:, 1]) * 120) > .35), 900, cw=.8)]
    a = np.linspace(0, 2 * np.pi, 24, endpoint=False); cl.append(pipe(np.stack([np.cos(a) * .062, 1.085 + .01 * np.sin(a), .02 + np.sin(a) * .066], 1), .011, '#ff2f8f', 6, closed=True))
    cloth, chr_, rub, bpl = join(cl), join(cr), join(ru), join(bp); hp, hc = join([pc] + pl), join(ch); O = A(*PV)
    for m in (hp, hc, S, *lamp): m.v = m.v * 1.18
    occlude([hp], [S, hc, cloth.moved(-O)], .2, .28); occlude([cloth, chr_, rub, bpl], [hp.moved(O)], .25, .35)
    for m in (chr_,): m.c = np.maximum(m.c, .35).astype(F)
    return Node('char-hr9000', kids=[Node('body', meshes={'chrome': chr_, 'plastic': bpl, 'rubber': rub, 'cloth': cloth}), Node('head', PV, {'plastic': hp, 'chrome': hc, 'lamp': join(lamp)}, [scr])])
