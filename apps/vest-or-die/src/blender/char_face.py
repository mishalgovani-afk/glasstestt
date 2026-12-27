"""Turns a head field + paint function into the finished `head` node."""
from char_lib import *
def dentures(rig, n, w, h, dz, up=True, W=None, col='#efe3c4', jitter=.12, seed=1, gold=None, skip=(), thick=.45, dy=0., hs=None):
    rng = np.random.default_rng(seed); W = W or rig.W * .86; xs = (np.arange(n) - (n - 1) / 2) / max(n / 2, 1) * W; p = surf(rig.base, xs, rig.my_at(xs)); out = []; g = None
    T = np.gradient(p, axis=0) if n > 1 else np.array([[1, 0, 0]], F)
    for i in range(n):
        if i in skip: continue
        hh = h * (1 + jitter * rng.uniform(-1, 1)) * (hs[i] if hs else 1); yaw = -math.atan2(T[i][2], T[i][0]); s = 1 if up else -1
        t = tooth(p[i] + A(0, s * hh * .55 + dy, -dz), (w * .5 * (1 + jitter * .4 * rng.uniform(-1, 1)), hh, w * thick), yaw, col if i != gold else '#ffffff', rng.uniform(-1, 1) * jitter * .6, up)
        if i == gold: t.c[:] = 1; g = t
        else: out.append(t)
    gum = p[:, :] + A(0, (h * 1.45 + dy) * (1 if up else -1) + dy * 0, -dz * 1.05)
    out.append(pipe(gum, h * .55, '#b5433f', 6)); return join(out), g
def build_head(name, pivot, full, rig, paint, lo, hi, h, ntris, eyes, lids, hair=None, props=None, teeth=None, low=None, gold=None, body=(), ao=.3, cw=.6, mw=.25, floor=.22):
    v, n, t = extract(full, lo, hi, h); cv = cavity(full, v, n, h * 2); c = np.clip(paint(v, n, cv), 0, 1)
    m = simplify(rig.apply(Mesh(v, n, t, c)), ntris, cw=cw, mw=mw)
    if low is not None: m = join([m, rig.apply(low, True)])
    m.v = m.v.astype(F); L = [x.moved(e) for x, (e, _) in zip(lids, rig.eyes)]; E = [x.moved(e) for x, (e, _) in zip(eyes, rig.eyes)]
    hs = [x for x in [hair] if x]; ps = list((props or {}).values()); P = A(*pivot)
    solid = [x for k, x in (props or {}).items() if k != 'glass']
    occlude([m] + hs, E + L + solid + [b.moved(-P) for b in body], ao, floor)
    ins = rig.inside(m.v)[:, None]; m.c = np.maximum(m.c, ins * lin('#6a1222') * (.55 + .45 * np.clip(m.n[:, 2:3], 0, 1))).astype(F)
    if teeth: occlude([teeth], [m], ao * .4, .5)
    k = [Node(f'eye{s}', e, {'eye': x}) for s, x, (e, _) in zip('LR', eyes, rig.eyes)] + [Node(f'lid{s}', e, {'skin': x}) for s, x, (e, _) in zip('LR', lids, rig.eyes)]
    if hair: k.append(Node('hair', meshes={'hair': hair}))
    if teeth or gold: k.append(Node('teeth', meshes={'teeth': teeth, 'gold': gold}))
    if props: k.append(Node('props', meshes=props))
    return Node('head', pivot, {'skin': m}, k)
