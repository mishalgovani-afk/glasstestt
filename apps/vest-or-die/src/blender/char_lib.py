"""Sculpting kit for the cast: numpy distance fields -> surface -> morphs -> simplify -> AO -> GLB.
Axes everywhere: metres, +Y up, characters face +Z, character's left is +X."""
import json, math, os, struct, subprocess, tempfile
import numpy as np
from skimage.measure import marching_cubes, label
from scipy.ndimage import map_coordinates

F = np.float32
HERE = os.path.dirname(os.path.abspath(__file__))
A = lambda *a: np.array(a, F)

# ---------- colour ----------
def lin(h):
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(F)
def mix(a, b, t):
    t = np.clip(t, 0, 1)
    if np.ndim(t): t = np.asarray(t)[:, None]
    return a * (1 - t) + b * t
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def fill(h, n): return np.repeat(lin(h)[None], n, 0)
_lat = {}
def noise(P, freq, seed=0):
    if seed not in _lat:
        _lat[seed] = np.random.default_rng(seed + 77).uniform(-1, 1, (32, 32, 32)).astype(F)
    return map_coordinates(_lat[seed], ((P * freq + 7.3 * (seed + 1)) % 32).T, order=1, mode='grid-wrap')
def fbm(P, f, seed=0): return noise(P, f, seed) * .6 + noise(P, f * 2.1, seed + 1) * .3 + noise(P, f * 4.3, seed + 2) * .2

# ---------- distance fields ----------
def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def rot(x=0, y=0, z=0):
    cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return (np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
            @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])).astype(F)
def ell(P, c, r, R=None):
    q = P - A(*c)
    if R is not None: q = q @ R
    r = A(*r) if np.ndim(r) else A(r, r, r)
    k0 = np.sqrt(((q / r) ** 2).sum(1)); k1 = np.sqrt(((q / r ** 2) ** 2).sum(1)) + 1e-9
    return k0 * (k0 - 1) / k1
def box(P, c, b, r=0., R=None):
    q = P - A(*c)
    if R is not None: q = q @ R
    q = np.abs(q) - A(*b) + r
    return np.sqrt((np.maximum(q, 0) ** 2).sum(1)) + np.minimum(q.max(1), 0) - r
def tube(P, pts, rs, m=.08):
    """Polyline with radii; exact near it, a cheap lower bound further than m away."""
    pts = np.asarray(pts, F); rs = np.broadcast_to(np.asarray(rs, F), (len(pts),))
    lo = pts.min(0) - rs.max(); hi = pts.max(0) + rs.max()
    far = np.sqrt((np.maximum(np.maximum(lo - P, P - hi), 0) ** 2).sum(1))
    out = far + .0; idx = np.nonzero(far < m)[0]
    if len(idx) == 0: return out
    Q = P[idx]; d = np.full(len(idx), 9., F)
    for a, b, ra, rb in zip(pts[:-1], pts[1:], rs[:-1], rs[1:]):
        ab = b - a; t = np.clip(((Q - a) @ ab) / (ab @ ab + 1e-12), 0, 1)
        d = np.minimum(d, np.sqrt(((Q - a - t[:, None] * ab) ** 2).sum(1)) - ra - (rb - ra) * t)
    out[idx] = d; return out
def both(P, f):
    return np.minimum(f(P), f(P * A(-1, 1, 1)))
def poly2(x, y, pts):
    p = np.stack([x, y], 1); v = np.asarray(pts, F); d = np.full(len(p), 1e9, F); s = np.ones(len(p), F)
    for i in range(len(v)):
        a, b = v[i], v[i - 1]; e = b - a; w = p - a
        t = np.clip(w @ e / (e @ e), 0, 1); d = np.minimum(d, ((w - t[:, None] * e) ** 2).sum(1))
        c1 = p[:, 1] >= a[1]; c2 = p[:, 1] < b[1]; c3 = e[0] * w[:, 1] > e[1] * w[:, 0]
        s[(c1 & c2 & c3) | (~c1 & ~c2 & ~c3)] *= -1
    return s * np.sqrt(d)
def line2(x, y, pts, w):
    p = np.stack([x, y], 1); v = np.asarray(pts, F); d = np.full(len(p), 9., F)
    for a, b in zip(v[:-1], v[1:]):
        e = b - a; t = np.clip((p - a) @ e / (e @ e + 1e-12), 0, 1)
        d = np.minimum(d, np.sqrt(((p - a - t[:, None] * e) ** 2).sum(1)))
    return d - w
def decal(base, shape, t, th, zmin=0., k=.004):
    """A conforming layer: 2-D front-view shape, sitting at height t on `base`."""
    def f(P):
        d = smax(shape(P[:, 0], P[:, 1]), np.abs(base(P) - t) - th, k)
        return np.maximum(d, zmin - P[:, 2])
    return f
def bez(*p, n=10):
    p = np.array(p, F); t = np.linspace(0, 1, n)[:, None]
    while len(p) > 1 and p.ndim == 2: p = [np.repeat(q[None], n, 0) for q in p]; p = np.array(p)
    while len(p) > 1: p = p[:-1] * (1 - t) + p[1:] * t
    return p[0].astype(F)
def surf(f, x, y, z0=1.2, z1=-.3):
    """Front surface point of f at (x,y)."""
    x = np.atleast_1d(np.asarray(x, F)); y = np.broadcast_to(np.asarray(y, F), x.shape); n = len(x)
    zs = np.linspace(z0, z1, 500, dtype=F); out = np.zeros((n, 3), F)
    for i in range(n):
        d = f(np.stack([np.full(500, x[i]), np.full(500, y[i]), zs], 1).astype(F))
        k = np.nonzero(d < 0)[0]
        if len(k) and k[0] > 0:
            j = k[0]; t = d[j - 1] / (d[j - 1] - d[j]); z = zs[j - 1] + (zs[j] - zs[j - 1]) * t
        else: out[i] = snap(f, np.array([[x[i], y[i], zs[np.argmin(d)]]], F))[0]; continue
        out[i] = (x[i], y[i], z)
    return out
def grad(f, P, e):
    g = np.stack([f(P + d) - f(P - d) for d in np.eye(3, dtype=F) * e], 1)
    return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
def snap(f, P, off=0.):
    for _ in range(3): P = P - (f(P) - off)[:, None] * grad(f, P, .003)
    return P.astype(F)

# ---------- meshes ----------
class Mesh:
    def __init__(s, v, n, f, c, morphs=None):
        s.v, s.n, s.f, s.c = v.astype(F), n.astype(F), f.astype(np.uint32), c.astype(F); s.m = morphs or {}
    def moved(s, t): return Mesh(s.v + A(*t), s.n, s.f, s.c, s.m)
    def mirrored(s): 
        k = A(-1, 1, 1); return Mesh(s.v * k, s.n * k, s.f[:, ::-1], s.c, {a: (p * k, n * k) for a, (p, n) in s.m.items()})
def join(ms):
    ms = [m for m in ms if m is not None and len(m.f)]
    keys = sorted({k for m in ms for k in m.m}); o = 0; f = []
    for m in ms: f.append(m.f + o); o += len(m.v)
    z = lambda m: (np.zeros_like(m.v), np.zeros_like(m.v))
    return Mesh(*(np.concatenate([getattr(m, a) for m in ms]) for a in 'vn'), np.concatenate(f), np.concatenate([m.c for m in ms]),
                {k: tuple(np.concatenate([m.m.get(k, z(m))[i] for m in ms]) for i in (0, 1)) for k in keys})
def vnormals(v, f):
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n = np.zeros_like(v)
    for i in range(3): np.add.at(n, f[:, i], fn)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)

def extract(f, lo, hi, h):
    lo = np.array(lo, F); n = np.ceil((np.array(hi) - lo) / (4 * h)).astype(int)
    ax = [lo[i] + np.arange(n[i] + 1, dtype=F) * 4 * h for i in range(3)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); C = f(G).reshape(n + 1)
    m = np.full(n, 9., F); 
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1):
                m = np.minimum(m, np.abs(C[i:n[0] + i, j:n[1] + j, k:n[2] + k]))
    D = C
    for a in range(3): D = np.repeat(D, 4, axis=a)
    D = D[:4 * n[0] + 1, :4 * n[1] + 1, :4 * n[2] + 1].copy()
    # cells whose sign may be ambiguous are evaluated exactly
    b = np.argwhere(m < 7 * h); r = np.arange(5); o = np.stack(np.meshgrid(r, r, r, indexing='ij'), -1).reshape(-1, 3)
    I = np.unique(np.ravel_multi_index((b[:, None] * 4 + o[None]).reshape(-1, 3).T, D.shape))
    ijk = np.stack(np.unravel_index(I, D.shape), 1)
    D.reshape(-1)[I] = np.concatenate([f((lo + q * h).astype(F)) for q in np.array_split(ijk, max(1, len(ijk) // 300000))])
    v, t, _, _ = marching_cubes(D, 0.); v = (lo + v * h).astype(F); t = t[:, ::-1]
    g = grad(f, v, h * .7); v = v - np.clip(f(v), -h, h)[:, None] * g; g = grad(f, v, h * .7)
    if (np.einsum('ij,ij->i', np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]), g[t[:, 0]]) > 0).mean() < .5: t = t[:, ::-1]
    return v, g, drop_bits(t, len(v))
def drop_bits(t, n, least=80):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components as cc
    _, l = cc(coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), (n, n)), directed=False)
    return t[np.bincount(l)[l[t[:, 0]]] > least]
def cavity(f, v, g, e):
    """+1 in creases, -1 on ridges."""
    return np.clip(sum(f(v + d) + f(v - d) for d in np.eye(3, dtype=F) * e) / e * -1.2, -1, 1)

def simplify(m, tris, cw=.6, nw=.15, mw=.0):
    if len(m.f) <= tris: return compact(m)
    at = [m.c, m.n]; w = [cw] * 3 + [nw] * 3
    s = float(np.ptp(m.v, axis=0).max())
    for k, (p, _) in m.m.items():
        if mw and k in ('jawOpen', 'smile'): at.append(p / s); w += [mw] * 3
    at = np.concatenate(at, 1).astype(F)
    with tempfile.TemporaryDirectory() as d:
        m.f.tofile(d + '/i'); m.v.tofile(d + '/v'); at.tofile(d + '/a')
        json.dump({'w': w, 'n': int(tris * 3), 'k': at.shape[1]}, open(d + '/j', 'w'))
        subprocess.run(['node', HERE + '/char_tools.mjs', 'simplify', d], check=True)
        f = np.fromfile(d + '/o', np.uint32).reshape(-1, 3)
    return compact(Mesh(m.v, m.n, f, m.c, m.m))
def compact(m):
    u, inv = np.unique(m.f, return_inverse=True)
    return Mesh(m.v[u], m.n[u], inv.reshape(-1, 3), m.c[u], {k: (p[u], n[u]) for k, (p, n) in m.m.items()})
def piece(f, lo, hi, h, col, tris, hide=(), cw=.2, **kw):
    """One garment: extract, colour, drop what is buried in others, simplify."""
    v, n, t = extract(f, lo, hi, h)
    for g, e in hide:
        t = t[~(g(v) < -e)[t].all(1)]
    c = col(v, n) if callable(col) else fill(col, len(v)) * (1 + .10 * fbm(v, 9, 5) + .06 * noise(v, 90, 3))[:, None]
    cv = cavity(f, v, n, h * 2.5); c = c * (1 - .28 * np.clip(cv, 0, 1) + .14 * np.clip(-cv, 0, 1))[:, None]
    return simplify(compact(Mesh(v, n, t, np.clip(c, 0, 1))), tris, cw=cw, **kw)

def grid(P, c, closeu=False, closev=False):
    """P[u,v,3] -> smooth-shaded quad grid."""
    U, V = P.shape[:2]; idx = np.arange(U * V).reshape(U, V)
    iu = np.arange(U if closeu else U - 1); iv = np.arange(V if closev else V - 1)
    a = idx[np.ix_(iu, iv)]; b = idx[np.ix_((iu + 1) % U, iv)]; d = idx[np.ix_(iu, (iv + 1) % V)]; e = idx[np.ix_((iu + 1) % U, (iv + 1) % V)]
    f = np.concatenate([np.stack([a, b, e], -1).reshape(-1, 3), np.stack([a, e, d], -1).reshape(-1, 3)])
    v = P.reshape(-1, 3).astype(F); ok = (np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1) > 1e-12); f = f[ok]
    c = np.broadcast_to(c, (U, V, 3)).reshape(-1, 3) if np.ndim(c) != 3 else c.reshape(-1, 3)
    return Mesh(v, vnormals(v, f), f, c)
def pipe(pts, r, col, seg=8, closed=False, caps=True):
    pts = np.asarray(pts, F); n = len(pts); r = np.broadcast_to(np.asarray(r, F), (n,)).copy()
    T = (np.roll(pts, -1, 0) - np.roll(pts, 1, 0)) if closed else np.gradient(pts, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    u = np.cross(T[0], A(0, 0, 1) if abs(T[0][2]) < .8 else A(1, 0, 0)); fr = []
    for t in T: u = u - t * (u @ t); u /= np.linalg.norm(u); fr.append((u.copy(), np.cross(t, u)))
    if caps and not closed:
        pts = np.r_[pts[:1] - T[:1] * r[0] * .5, pts, pts[-1:] + T[-1:] * r[-1] * .5]; pts = np.r_[pts[:1], pts, pts[-1:]]
        r = np.r_[1e-5, r[0] * .7, r, r[-1] * .7, 1e-5]; fr = [fr[0]] * 2 + fr + [fr[-1]] * 2
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    P = np.stack([pts[i] + r[i] * (np.cos(a)[:, None] * fr[i][0] + np.sin(a)[:, None] * fr[i][1]) for i in range(len(pts))])
    return grid(P, lin(col), closed, True)
def basis(n):
    n = np.asarray(n, F) / np.linalg.norm(n); u = np.cross(A(0, 1, 0) if abs(n[1]) < .9 else A(1, 0, 0), n); u /= np.linalg.norm(u)
    return np.stack([u, np.cross(n, u), n], 1)
def lathe(prof, col, pos=(0, 0, 0), nrm=(0, 0, 1), seg=16):
    """prof = [(radius, height along nrm)...] from the outside rim to the tip."""
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False); pr = np.array(prof, F)
    P = np.stack([np.stack([r * np.cos(a), r * np.sin(a), np.full(seg, z)], 1) for r, z in pr]) @ basis(nrm).T + A(*pos)
    m = grid(P, lin(col), False, True)
    if ((m.n @ np.asarray(nrm, F)) * 1).mean() < 0: m = Mesh(m.v, -m.n, m.f[:, ::-1], m.c)
    return m
def ball(c, r, col, seg=12, rings=8, R=None, sq=1.):
    t = np.linspace(1e-3, np.pi - 1e-3, rings + 1); a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    p = lambda x: np.sign(x) * np.abs(x) ** sq
    P = np.stack([np.stack([p(np.sin(q)) * p(np.cos(a)), np.full(seg, p(np.cos(q))), p(np.sin(q)) * p(np.sin(a))], 1) for q in t]) * A(*(r if np.ndim(r) else (r, r, r)))
    if R is not None: P = P @ R.T
    m = grid((P + A(*c))[:, ::-1], lin(col), False, True); 
    if np.einsum('ij,ij->i', m.n, m.v - A(*c)).mean() < 0: m = Mesh(m.v, -m.n, m.f[:, ::-1], m.c)
    return m
def ribbon(pts, nrm, w, col, off):
    pts = np.asarray(pts, F); T = np.gradient(pts, axis=0); s = np.cross(nrm, T); s /= np.linalg.norm(s, axis=1, keepdims=True) + 1e-9
    q = pts + nrm * off; P = np.stack([q - s * w, q + s * w], 1); m = grid(P, lin(col))
    if (m.n * np.repeat(nrm, 2, 0)).sum(1).mean() < 0: m = Mesh(m.v, m.n, m.f[:, ::-1], m.c)
    m.n = np.repeat(nrm, 2, 0).astype(F); return m

# ---------- eyes, lids, teeth, hands ----------
def eye(R, iris, iris2, ia=.62, pa=.28, white='#f3eee2', edge='#d9826a', seg=22):
    rng = np.random.default_rng(3); W, I, I2, K, E = lin(white), lin(iris), lin(iris2), lin('#070408'), lin(edge)
    rows = [(1e-3, K), (pa * .98, K), (pa, I2 * 1.2), ((pa + ia) * .5, I), (ia * .88, I * .6), (ia, I * .12), (ia + .02, W * .72), (ia + .12, W), (1.05, W), (1.35, mix(W, E, .35)), (1.65, E * .8), (2.3, E * .5)]
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False); P = []; C = []
    for t, c in rows:
        r = R * (1 + .035 * (1 - ss(ia * .7, ia * 1.25, t)))
        P.append(np.stack([r * np.sin(t) * np.cos(a), r * np.sin(t) * np.sin(a), np.full(seg, r * np.cos(t))], 1))
        k = np.ones(seg)
        if pa <= t < ia: k = 1 + .35 * rng.uniform(-1, 1, seg)
        cc = np.clip(c[None] * k[:, None], 0, 1)
        if t > ia + .3: cc = np.where((np.arange(seg) % 4 == 0)[:, None], mix(cc, lin('#c4402f'), .4), cc)
        C.append(cc)
    m = grid(np.stack(P), np.stack(C), False, True); m.n = m.v / np.linalg.norm(m.v, axis=1, keepdims=True); 
    if np.cross(m.v[m.f[:, 1]] - m.v[m.f[:, 0]], m.v[m.f[:, 2]] - m.v[m.f[:, 0]])[60] @ m.n[m.f[60, 0]] < 0: m.f = m.f[:, ::-1]
    return m
def lid(R, e0, tilt=0., arch=.12, skin='#d99', rim='#a44', shadow=None, lash=0., side=1, thick=.10, nu=17):
    """Upper lid. e0 = elevation of its edge when open (rad); turning X by +1.2 shuts it. tilt>0 droops the outer corner."""
    t = np.linspace(.10, np.pi - .10, nu); x = np.cos(t) * side; P = []; C = []
    e = e0 + arch * (np.sin(t) - .6) - tilt * x; s0, s1 = lin(skin), lin(shadow or skin)
    rows = [(0, 1.00, 0), (-.05, 1.0 + thick * .5, .0), (.0, 1.05 + thick, .7), (.10, 1.05 + thick * .95, .9), (.28, 1.05 + thick * .55, 1.), (.55, 1.05 + thick * .5, 1.), (.95, 1.05 + thick * .5, .8), (1.4, 1.05 + thick * .4, 0), (2.0, 1.04, 0)]
    for de, rr, k in rows:
        an = e + de; P.append(np.stack([R * rr * np.cos(t) * side, R * rr * np.sin(t) * np.sin(an), R * rr * np.sin(t) * np.cos(an)], 1))
        C.append(np.repeat((lin(rim) if k == 0 and de <= 0 else mix(s0, s1, k))[None], nu, 0))
    m = grid(np.stack(P), np.stack(C)); 
    if np.einsum('ij,ij->i', m.n, m.v).mean() < 0: m = Mesh(m.v, -m.n, m.f[:, ::-1], m.c)
    out = [m]
    if lash:
        for i in range(2, nu - 2):
            a = P[2][i]; o = 1. + .5 * max(0, x[i]) * side if side > 0 else 1. + .5 * max(0, -x[i])
            tip = a + lash * R * o * A(x[i] * side * .5 * side if 0 else np.cos(t[i]) * side * .6, .45, .8); w = R * .05
            v = np.array([a + A(-w, 0, 0), a + A(w, 0, 0), a + A(0, -w, w * .5), tip], F)
            f = np.array([[0, 1, 3], [1, 2, 3], [2, 0, 3], [1, 0, 3]]); out.append(Mesh(v, vnormals(v, f[:3]), f[:3], fill('#140a14', 4)))
    return join(out)
def tooth(c, r, yaw, col='#efe3c4', roll=0., up=True):
    m = ball((0, 0, 0), r, col, 7, 5, None, .55); y = (m.v[:, 1] / r[1]) * (1 if up else -1)
    m.c = mix(m.c, lin('#b98a4a'), ss(.1, 1., y) * .7).astype(F); R = rot(0, yaw, roll); m.v = m.v @ R.T + A(*c); m.n = m.n @ R.T; return m

def hand(L, fat, base, red, nail='#e9b9a4', curl=.5, fingers=3, tris=950, spots=0., side=1, h=None, spread=1., extra=None):
    """Left hand hanging from the wrist (origin), palm toward -X, thumb forward."""
    zs = np.linspace(-.24, .26, fingers) * L * spread; segs = []; nails = []
    for i, z in enumerate(zs):
        ln = L * (.50 + .07 * math.sin(np.pi * (i + .6) / fingers)) * (1. if i else .86); p = A(.01 * L, -.62 * L, z); a = .10 + .1 * (fingers - i) * .5; pts = [p]
        for k in range(3):
            d = A(-math.sin(a), -math.cos(a), (z / L) * .55 * spread * (1 - k * .3)); p = p + d / np.linalg.norm(d) * ln * (.42, .34, .24)[k]; pts.append(p); a += curl * (.7 + .15 * k)
        segs.append(np.array(pts)); d = pts[-1] - pts[-2]; d /= np.linalg.norm(d); o = A(-d[1], d[0], 0); nails.append((pts[-1] + o * .10 * L * fat, d))
    th = np.array([[-.03, -.22, .16], [-.06, -.40, .36], [-.10, -.60, .47], [-.13, -.74, .47]], F) * L
    fr = np.array([.115, .118, .108, .092], F) * L * fat
    def f(P):
        d = ell(P, (0, -.40 * L, .0), (.15 * L * (.5 + .5 * fat), .36 * L, .31 * L * (.6 + .4 * fat)))
        d = smin(d, tube(P, [(0, .16 * L, 0), (0, -.15 * L, 0)], [.15 * L * fat, .17 * L * fat]), .12 * L)
        d = smin(d, tube(P, th, fr * [1.25, 1.1, 1., .85]), .10 * L)
        fd = np.full(len(P), 9., F)
        for s in segs: fd = smin(fd, tube(P, s, fr), .012 * L)
        d = smin(d, fd, .08 * L)
        for s in segs:
            d = smin(d, ell(P, s[0] + A(.05 * L * fat, .04 * L, 0), .085 * L * fat), .05 * L)
            for q in (1, 2): d = d + .009 * L * np.exp(-((P - s[q]) ** 2).sum(1) / (.075 * L) ** 2 * 1.2) * np.cos((P[:, 1] - s[q][1]) / L * 90) * (P[:, 0] > s[q][0] - .05 * L)
        d = smax(d, -tube(P, [(-.13 * L, -.25 * L, .1 * L), (-.15 * L, -.45 * L, .0), (-.13 * L, -.58 * L, -.05 * L)], .012 * L), .03 * L)
        for c, dr in nails: d = smin(d, ell(P, c, (.02 * L, .07 * L * fat, .058 * L * fat), rot(0, 0, math.atan2(dr[0], -dr[1]))), .006 * L)
        return d
    def col(v, n):
        c = fill(base, len(v)) * (1 + .10 * fbm(v, 3 / L, 1))[:, None]; R = lin(red)
        for s in segs:
            for q, w in ((0, .5), (1, .45), (3, .5)): c = mix(c, R, w * np.exp(-((v - s[q]) ** 2).sum(1) / (.11 * L) ** 2))
        c = mix(c, R, .35 * (n[:, 0] < -.4))
        if spots: c = mix(c, lin('#7a4a2a'), spots * ss(.42, .6, noise(v, 6 / L, 9)) * (n[:, 0] > 0))
        for cc, dr in nails: c = mix(c, lin(nail), ss(.03 * L, .012 * L, ell(v, cc, (.03 * L, .068 * L * fat, .054 * L * fat), rot(0, 0, math.atan2(dr[0], -dr[1])))))
        return c
    m = piece(f, (-.62 * L, -1.35 * L, -.5 * L), (.35 * L, .22 * L, .75 * L), h or L * .022, col, tris, cw=.5)
    out = {'skin': m, 'segs': segs, 'fr': fr}
    if side < 0:
        out['skin'] = m.mirrored(); out['segs'] = [s * A(-1, 1, 1) for s in segs]
    return out

# ---------- the face rig ----------
class Rig:
    """Mouth, brow and eye landmarks, and the six morph deformers."""
    def __init__(s, base, my, mc, W, eyes, hinge, neck, brow_y, jaw=.42, ms=None, tilt=0., back=-.1, smile=1.):
        s.base, s.my, s.mc, s.W, s.eyes, s.hinge, s.neck, s.brow_y, s.jaw, s.tilt, s.back, s.sm = base, my, mc, W, eyes, hinge, neck, brow_y, jaw, tilt, back, smile
        s.s = ms or W * .8
        s.zm = float(surf(base, 0, my)[0, 2])
    def my_at(s, x): return s.my + s.mc * x * x + s.tilt * x
    def line(s, n=17, W=None, dy=0., dz=0.):
        x = np.linspace(-1, 1, n) * (W or s.W); p = surf(s.base, x, s.my_at(x) + dy); p[:, 2] += dz; return p
    def rigid(s, P, w):
        a = s.jaw * w; q = P - A(0, *s.hinge); c, si = np.cos(a), np.sin(a)
        return np.stack([q[:, 0], q[:, 1] * c - q[:, 2] * si + s.hinge[0], q[:, 1] * si + q[:, 2] * c + s.hinge[1]], 1).astype(F)
    def deform(s, k, P):
        x, y, z = P.T; dy = y - s.my_at(np.clip(x, -s.W * 1.3, s.W * 1.3)); u = np.abs(x) / s.W
        if k == 'jawOpen':
            a = np.sqrt(np.clip(1 - u ** 2, 0, 1)); w = np.where(dy < 0, 1 - (1 - a) * np.exp(-(dy / s.s) ** 2), 0)
            w = w * ss(s.neck[0], s.neck[1], y) * ss(s.back - .04, s.zm * .45, z)
            Q = s.rigid(P, w); up = np.where(dy >= 0, np.exp(-(dy / s.s) ** 2) * a, 0) * ss(s.zm * .4, s.zm * .8, z); Q[:, 1] += up * s.s * .18
            return Q
        D = np.zeros_like(P); front = ss(s.zm * .15, s.zm * .6, z); S = s.s
        if k in ('smile', 'frown'):
            g = np.exp(-(dy / (S * 1.1)) ** 2) * ss(1.9, .9, u) * front; sg = np.sign(x) * ss(0, .3, u); v = np.clip(u, 0, 1.15)
            if k == 'smile':
                D[:, 0] = sg * g * v * S * .55 * s.sm; D[:, 1] = g * (v ** 2 * .75 - .18) * S * s.sm
                for e, R in s.eyes:
                    c = A(e[0] * 1.15, s.my * .45 + e[1] * .55, 0); q = np.exp(-((x - c[0]) ** 2 + (y - c[1]) ** 2) / (S * .85) ** 2) * front
                    D[:, 1] += q * S * .22; D[:, 2] += q * S * .16
            else:
                D[:, 0] = -sg * g * v * S * .12; D[:, 1] = -g * (v ** 2 * .85 - .28) * S; D[:, 2] += np.exp(-((dy + S * .35) / (S * .35)) ** 2) * ss(1, .2, u) * front * S * .18
        for i, (e, R) in enumerate(s.eyes):
            by = s.brow_y[i]; sd = np.sign(e[0]); sidef = ss(-.6 * R, .5 * R, x * sd); 
            b = np.exp(-((y - by) / (R * .75)) ** 2) * ss(2.3, 1.1, np.abs(x - e[0]) / R) * front * sidef * ss(1.12, 1.6, np.linalg.norm(P - A(*e), axis=1) / R); inn = ss(.9, -.9, (x - e[0]) * sd / R)
            if k == 'browUp': D[:, 1] += b * R * (.55 + .2 * inn)
            if k == 'browDown': D[:, 1] -= b * R * (.12 + .5 * inn); D[:, 0] -= b * sd * R * .22 * inn; D[:, 2] += b * R * .12 * inn
            if k in ('squint', 'smile'):
                lo = np.exp(-((y - (e[1] - R * .85)) / (R * .5)) ** 2) * ss(1.7, .7, np.abs(x - e[0]) / R) * front; f = 1. if k == 'squint' else .35
                D[:, 1] += lo * R * .42 * f; D[:, 2] += lo * R * .15 * f
                if k == 'squint': D[:, 1] -= b * R * .22
        Q = P + D; mv = (np.abs(D).sum(1) > 1e-6); q = Q[mv]
        if len(q):
            keep = D[mv][:, 2]; d = np.clip(s.base(q) - s.base(P[mv]) , -.05, .05); q = q - (d - keep * .9)[:, None] * grad(s.base, q, .004)
            for e, R in s.eyes:
                w = q - A(*e); l = np.linalg.norm(w, axis=1); was = np.linalg.norm(P[mv] - A(*e), axis=1); need = np.minimum(was, R * 1.16)
                q = np.where((l < need)[:, None], A(*e) + w / (l[:, None] + 1e-9) * need[:, None], q)
            Q[mv] = q
        return Q.astype(F)
    def apply(s, m, jaw_only=False):
        n0 = vnormals(m.v, m.f)
        for k in ('jawOpen', 'smile', 'frown', 'browUp', 'browDown', 'squint'):
            Q = s.rigid(m.v, np.ones(len(m.v))) if jaw_only and k == 'jawOpen' else m.v if jaw_only else s.deform(k, m.v)
            m.m[k] = (Q - m.v, vnormals(Q, m.f) - n0)
        return m
    # sculpting helpers
    def mouth(s, d, P, gap, depth, up, lo, k=None, lz=0., inner=None, corner=.012):
        """Lips and a real cavity."""
        S = s.s; k = k or S * .22; x = np.linspace(-1, 1, 19); X = x * s.W; pr = np.sqrt(1 - x ** 2 * .97)
        a = getattr(s, '_a', None)
        if a is None:
            U = surf(s.base, X, s.my_at(X) + (gap + up * .75) * pr); L = surf(s.base, X, s.my_at(X) - (gap + lo * .75) * pr); U[:, 2] += lz - up * .35; L[:, 2] += lz - lo * .35
            s._a = a = (U, L, up * (.35 + .65 * pr) * (1 - .22 * np.exp(-(x / .12) ** 2) + .1 * np.exp(-((np.abs(x) - .3) / .15) ** 2)), lo * (.3 + .7 * pr))
        U, L, ru, rl = a; s.lipU, s.lipL = (U, ru), (L, rl)
        d = smin(d, tube(P, U, ru), k); d = smin(d, tube(P, L, rl), k)
        px = P[:, 0]; u = np.clip(np.abs(px) / s.W, 0, 1); dy = P[:, 1] - s.my_at(px); g = gap * np.sqrt(1 - u ** 2 * .96)
        slit = np.maximum(np.maximum(np.abs(dy) - g, np.abs(px) - s.W), np.interp(px, U[:, 0], (U[:, 2] + L[:, 2]) / 2) - max(up, lo) * 1.9 - depth * .8 * np.clip(1 - (u / .8) ** 2, 0, 1) - P[:, 2])
        d = smax(d, -slit, .006)
        r = inner or (s.W * .95, S * .85, depth * .5); s.cav = ((0, s.my - S * .05, s.zm - up * .8 - r[2]), r)
        return smax(d, -ell(P, *s.cav), .006)
    def lipmask(s, P, soft=.004): 
        return ss(soft, -soft, np.minimum(tube(P, *s.lipU), tube(P, *s.lipL)) - .0025)
    def inside(s, P):
        """Inside-of-the-mouth mask."""
        return ss(-.007, -.013, s.base(P)) * (np.abs(P[:, 0]) < s.W * 1.02) * (ell(P, s.cav[0], A(*s.cav[1]) + .012) < 0) * (np.abs(P[:, 1] - s.my_at(P[:, 0])) < s.cav[1][1] * 1.4)
def socket(d, P, e, R, up, dn, wide=1.05, k=.012, mound=1.32, mk=.04, cx=0.):
    """Fleshy eye mound with an opening from elevation dn to up (radians)."""
    d = smin(d, ell(P, A(*e) + A(0, 0, -R * .12), R * mound), mk); q = P - A(*e)
    y0 = (math.sin(up) + math.sin(dn)) / 2 * R * 1.2; b = (math.sin(up) - math.sin(dn)) / 2 * R * 1.2
    a = np.sqrt(((q[:, 0] - cx) / (R * wide)) ** 2 + ((q[:, 1] - y0) / b) ** 2); cut = np.maximum((a - 1) * b * .9, -q[:, 2] - R * .1)
    d = smax(d, -cut, k); return smax(d, -(np.sqrt((q ** 2).sum(1)) - R * 1.045), .010)
def bristle(P, seed=3): return .0022 * noise(P * A(1, .35, 1), 210, seed) + .0016 * noise(P * A(1, .5, 1), 95, seed + 1)
def groove(d, P, pts, r, k): return smax(d, -tube(P, pts, r), k)

# ---------- occlusion ----------
def occlude(meshes, others=(), dist=.3, floor=.2, tint=(.85, 1.08, .98), strength=1., rays=140):
    from mathutils.bvhtree import BVHTree
    a = [m for m in list(meshes) + list(others) if m is not None]; o = 0; fs = []
    for m in a: fs.append(m.f + o); o += len(m.v)
    T = BVHTree.FromPolygons(np.concatenate([m.v for m in a]).tolist(), np.concatenate(fs).tolist())
    i = np.arange(rays) + .5; ph = np.arccos(1 - 2 * i / rays); th = np.pi * (1 + 5 ** .5) * i; D = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1)
    sky = 1 + .35 * D[:, 1]; Dl = D.tolist()
    for m in meshes:
        out = np.empty(len(m.v)); W = np.clip(m.n @ D.T, 0, 1) * sky
        for v in range(len(m.v)):
            p = (m.v[v] + m.n[v] * .004).tolist(); s = 0.; w = W[v]; tot = 0.
            for r in np.nonzero(w > .08)[0]:
                tot += w[r]; h = T.ray_cast(p, Dl[r], dist)
                s += w[r] * (1. if h[3] is None else (h[3] / dist) ** .8 * .8)
            out[v] = s / max(tot, 1e-6)
        ao = floor + (1 - floor) * np.clip(out * 1.12, 0, 1) ** strength
        m.c = np.clip(m.c * ao[:, None] ** A(*tint)[None], 0, 1).astype(F)

# ---------- GLB ----------
MATS = {'skin': dict(r=.45), 'cloth': dict(r=.85), 'hair': dict(r=.4), 'eye': dict(r=.05), 'teeth': dict(r=.2), 'gold': dict(r=.2, m=1, c='#ffc24a'),
        'chrome': dict(r=.08, m=1, c='#e8ecf2'), 'glass': dict(r=.03, c='#dff4ff', a=.18), 'plastic': dict(r=.22), 'rubber': dict(r=.7), 'lamp': dict(r=.3, e=1), 'screen': dict(r=.1, c='#101a14')}
class Node:
    def __init__(s, name, pos=(0, 0, 0), meshes=None, kids=(), uv=None):
        s.name, s.pos, s.meshes, s.kids, s.uv = name, pos, meshes or {}, list(kids), uv
def write_glb(root, path):
    """`meshes` ({material: Mesh}) are in the node's own space; each becomes a child so named pivots stay clean."""
    bin_ = bytearray(); acc = []; views = []; nodes = []; ms = []; mats = []; used = []
    def add(a, ct, ty, target=None, mm=False):
        while len(bin_) % 4: bin_.append(0)
        views.append({'buffer': 0, 'byteOffset': len(bin_), 'byteLength': a.nbytes, **({'target': target} if target else {})}); bin_.extend(a.tobytes())
        acc.append({'bufferView': len(views) - 1, 'componentType': ct, 'count': len(a) if ty != 'SCALAR' else a.size, 'type': ty, **({'min': a.min(0).tolist(), 'max': a.max(0).tolist()} if mm else {})}); return len(acc) - 1
    def mat(k):
        if k not in used:
            d = MATS[k]; b = [*map(float, lin(d['c']) if 'c' in d else (1, 1, 1)), d.get('a', 1.)]; used.append(k)
            mats.append({'name': k, 'pbrMetallicRoughness': {'baseColorFactor': b, 'metallicFactor': d.get('m', 0), 'roughnessFactor': d['r']}, **({'alphaMode': 'BLEND'} if 'a' in d else {}), **({'emissiveFactor': [1, 1, 1]} if 'e' in d else {})})
        return used.index(k)
    def go(n):
        i = len(nodes); nodes.append({'name': n.name, 'translation': [float(x) for x in n.pos]}); kids = []
        for k, m in n.meshes.items():
            if m is None or not len(m.f): continue
            nn = m.n / (np.linalg.norm(m.n, axis=1, keepdims=True) + 1e-9)
            at = {'POSITION': add(m.v.astype(F), 5126, 'VEC3', 34962, True), 'NORMAL': add(nn.astype(F), 5126, 'VEC3', 34962), 'COLOR_0': add(np.c_[m.c, np.ones(len(m.c))].astype(F), 5126, 'VEC4', 34962)}
            if n.uv is not None: at['TEXCOORD_0'] = add(n.uv.astype(F), 5126, 'VEC2', 34962)
            p = {'attributes': at, 'indices': add(m.f.reshape(-1).astype(np.uint32), 5125, 'SCALAR', 34963), 'material': mat(k)}; me = {'name': f'{n.name}_{k}', 'primitives': [p]}
            if m.m:
                p['targets'] = [{'POSITION': add(a.astype(F), 5126, 'VEC3', 34962, True), 'NORMAL': add(b.astype(F), 5126, 'VEC3', 34962)} for a, b in m.m.values()]; me['extras'] = {'targetNames': list(m.m)}; me['weights'] = [0.] * len(m.m)
            ms.append(me); nodes.append({'name': f'{n.name}_{k}', 'mesh': len(ms) - 1}); kids.append(len(nodes) - 1)
        kids += [go(c) for c in n.kids]
        if kids: nodes[i]['children'] = kids
        return i
    go(root)
    j = json.dumps({'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': nodes, 'meshes': ms, 'materials': mats, 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(bin_)}]}).encode()
    j += b' ' * (-len(j) % 4); bin_ += b'\0' * (-len(bin_) % 4)
    with open(path, 'wb') as f: f.write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(bin_)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(bin_), b'BIN\0') + bin_)
def tris(n): return sum(len(m.f) for m in n.meshes.values() if m is not None) + sum(tris(k) for k in n.kids)
