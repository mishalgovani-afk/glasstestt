"""Shared kit for the sets: array-based modelling, procedural materials, atlas bake, export.
Blender space: Z up, the camera looks along +Y, actors face -Y (which is +Z in glTF)."""
import bpy, bmesh, math, os, sys, random, subprocess, json
import numpy as np
from mathutils import Vector, Matrix, Euler, noise as mnoise
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT = os.environ.get('SETS_OUT', '/tmp/claude-0/s/071566485170/scratchpad/sets')
TOOLS = os.environ.get('SETS_TOOLS', '/tmp/claude-0/s/071566485170/scratchpad/tools')
os.makedirs(OUT, exist_ok=True)


def srgb(h):
    if not isinstance(h, str):
        return tuple(h)
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)


# ---------------------------------------------------------------- node DSL
class N:
    def __init__(s, name):
        s.m = bpy.data.materials.new(name)
        s.m.use_nodes = True
        s.t = s.m.node_tree
        s.t.nodes.clear()
        s.pc = s.attr('pc').outputs['Vector']      # object-local position before warping
        s.pw = s.attr('pw').outputs['Vector']      # world position before warping
        s.rnd = s.attr('rnd').outputs['Fac']       # one random number per object

    def node(s, t, **k):
        n = s.t.nodes.new(t)
        for a, b in k.items():
            setattr(n, a, b)
        return n

    def attr(s, n):
        return s.node('ShaderNodeAttribute', attribute_name=n)

    def put(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket):
            s.t.links.new(v, sock)
        elif isinstance(v, str):
            sock.default_value = (*srgb(v), 1)
        elif isinstance(v, (tuple, list)) and sock.type == 'RGBA' and len(v) == 3:
            sock.default_value = (*v, 1)
        else:
            sock.default_value = v

    def math(s, op, a, b=0., c=None, clamp=False):
        n = s.node('ShaderNodeMath', operation=op, use_clamp=clamp)
        s.put(n.inputs[0], a); s.put(n.inputs[1], b)
        if c is not None: s.put(n.inputs[2], c)
        return n.outputs[0]

    def scale(s, v, xyz):
        n = s.node('ShaderNodeVectorMath', operation='MULTIPLY')
        s.put(n.inputs[0], v); n.inputs[1].default_value = xyz
        return n.outputs[0]

    def shift(s, v):   # decorrelate by object
        n = s.node('ShaderNodeVectorMath', operation='ADD')
        c = s.node('ShaderNodeCombineXYZ')
        for i, k in enumerate((37., 91., 53.)):
            s.put(c.inputs[i], s.math('MULTIPLY', s.rnd, k))
        s.put(n.inputs[0], v); s.put(n.inputs[1], c.outputs[0])
        return n.outputs[0]

    def sep(s, v):
        n = s.node('ShaderNodeSeparateXYZ'); s.put(n.inputs[0], v)
        return n.outputs

    def noise(s, v, scale=5, detail=4, rough=.55, dist=0.):
        n = s.node('ShaderNodeTexNoise')
        s.put(n.inputs['Vector'], v)
        for k, x in (('Scale', scale), ('Detail', detail), ('Roughness', rough), ('Distortion', dist)):
            s.put(n.inputs[k], x)
        return n.outputs[0]

    def voro(s, v, scale=5, feature='F1', out='Distance'):
        n = s.node('ShaderNodeTexVoronoi', feature=feature)
        s.put(n.inputs['Vector'], v); s.put(n.inputs['Scale'], scale)
        return n.outputs[out]

    def step(s, f, a, b):   # smoothstep map
        n = s.node('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP')
        s.put(n.inputs[0], f); s.put(n.inputs[1], a); s.put(n.inputs[2], b)
        return n.outputs[0]

    def mix(s, f, a, b, mode='MIX'):
        n = s.node('ShaderNodeMix', data_type='RGBA', blend_type=mode)
        s.put(n.inputs[0], f); s.put(n.inputs[6], a); s.put(n.inputs[7], b)
        return n.outputs[2]

    def ramp(s, f, stops):
        n = s.node('ShaderNodeValToRGB')
        s.put(n.inputs[0], f)
        e = n.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for el, (p, c) in zip(e, stops):
            el.position = p; el.color = (*srgb(c), 1)
        return n.outputs[0]

    def out(s, color, bump=None, bs=.3, bd=.01, emit=None, es=0.):
        d = s.node('ShaderNodeBsdfDiffuse')
        s.put(d.inputs['Color'], color)
        if bump is not None:
            b = s.node('ShaderNodeBump')
            s.put(b.inputs['Strength'], bs); s.put(b.inputs['Distance'], bd); s.put(b.inputs['Height'], bump)
            s.t.links.new(b.outputs[0], d.inputs['Normal'])
        sh = d.outputs[0]
        if emit is not None:
            e = s.node('ShaderNodeEmission'); s.put(e.inputs[0], emit); s.put(e.inputs[1], es)
            a = s.node('ShaderNodeAddShader')
            s.t.links.new(sh, a.inputs[0]); s.t.links.new(e.outputs[0], a.inputs[1]); sh = a.outputs[0]
        o = s.node('ShaderNodeOutputMaterial'); s.t.links.new(sh, o.inputs[0])
        s.color = color
        return s.m


_mats = {}
def cached(fn):
    def w(*a, **k):
        key = fn.__name__ + repr(a) + repr(sorted(k.items()))
        if key not in _mats: _mats[key] = fn(*a, **k)
        return _mats[key]
    return w


@cached
def paint(col, under='#4a4038', dirt=.5, chip=.62, scale=1.):
    n = N('paint'); v = n.shift(n.pc)
    c = n.mix(n.step(n.noise(v, 2.2 * scale, 5), .3, .75), col, n.mix(.55, col, '#20102c'))
    drip = n.step(n.noise(n.scale(v, (9 * scale, 9 * scale, .8 * scale)), 1, 5, .6), .52, .8)
    c = n.mix(n.math('MULTIPLY', drip, dirt), c, '#33250f')
    ch = n.step(n.noise(v, 7 * scale, 8, .68, .4), chip, chip + .025)
    rim = n.step(n.noise(v, 7 * scale, 8, .68, .4), chip - .035, chip)
    c = n.mix(n.math('MULTIPLY', rim, .35), c, '#ffffff')
    c = n.mix(ch, c, under)
    h = n.math('SUBTRACT', n.math('MULTIPLY', n.noise(v, 40 * scale, 3), .25), ch)
    return n.out(c, h, .5, .006)


@cached
def wall(low, high, stripe, split=1.15, grime='#2a1c10'):
    n = N('wall'); v = n.pw; z = n.sep(v)[2]
    zz = n.math('ADD', z, n.math('MULTIPLY', n.math('SUBTRACT', n.noise(v, 1.3, 2), .5), .12))
    c = n.mix(n.step(zz, split, split + .012), low, high)
    st = n.math('MULTIPLY', n.step(zz, split - .05, split - .04), n.math('SUBTRACT', 1., n.step(zz, split + .04, split + .05)))
    c = n.mix(st, c, stripe)
    c = n.mix(n.math('MULTIPLY', n.step(n.noise(v, 1.6, 6, .6), .4, .8), .5), c, grime)
    drip = n.step(n.noise(n.scale(v, (7, 7, .55)), 1, 6, .62), .54, .74)
    c = n.mix(n.math('MULTIPLY', drip, .55), c, '#3a240c')
    foot = n.math('SUBTRACT', 1., n.step(n.math('ADD', z, n.math('MULTIPLY', n.noise(v, 6, 4), .5)), .2, .75))
    c = n.mix(n.math('MULTIPLY', foot, .7), c, grime)
    f = n.noise(v, 3.2, 9, .66, .5)
    ch = n.step(f, .66, .675)
    c = n.mix(n.math('MULTIPLY', n.step(f, .635, .66), .3), c, '#ffffff')
    c = n.mix(ch, c, n.mix(n.noise(v, 30, 4), '#5d5148', '#9b8f82'))
    h = n.math('SUBTRACT', n.math('ADD', n.math('MULTIPLY', n.noise(v, 28, 3), .3), n.math('MULTIPLY', n.noise(v, 3, 2), 1.5)), ch)
    return n.out(c, h, .7, .012)


@cached
def concrete(a='#8f8878', b='#4d4650', stain='#2c1a10', scale=1.):
    n = N('concrete'); v = n.shift(n.pc)
    c = n.mix(n.step(n.noise(v, 1.8 * scale, 8, .62), .3, .7), b, a)
    c = n.mix(n.math('MULTIPLY', n.step(n.noise(v, 1.1 * scale, 5, .6, 1.2), .55, .72), .65), c, stain)
    pit = n.math('SUBTRACT', 1., n.step(n.voro(v, 22 * scale), .06, .16))
    c = n.mix(n.math('MULTIPLY', pit, .5), c, '#1c1418')
    cr = n.math('SUBTRACT', 1., n.step(n.voro(n.scale(v, (1, 1, 1)), 1.4 * scale, 'DISTANCE_TO_EDGE'), .0, .012))
    c = n.mix(n.math('MULTIPLY', cr, .6), c, '#161016')
    h = n.math('SUBTRACT', n.noise(v, 14 * scale, 8, .7), n.math('MAXIMUM', pit, cr))
    return n.out(c, h, .6, .012)


@cached
def checker(a, b, size=.42, grime='#2a1a18', wear=.5):
    n = N('checker'); v = n.pw; x, y, _ = n.sep(v)
    fx = n.math('DIVIDE', x, size); fy = n.math('DIVIDE', y, size)
    p = n.math('PINGPONG', n.math('ADD', n.math('FLOOR', fx), n.math('FLOOR', fy)), 1.)
    cell = n.node('ShaderNodeCombineXYZ'); n.put(cell.inputs[0], n.math('FLOOR', fx)); n.put(cell.inputs[1], n.math('FLOOR', fy))
    w = n.node('ShaderNodeTexWhiteNoise'); n.put(w.inputs[0], cell.outputs[0])
    c = n.mix(p, a, b)
    c = n.mix(n.math('MULTIPLY', w.outputs[0], .3), c, '#3a2030')
    c = n.mix(n.math('MULTIPLY', n.step(n.noise(v, 1.3, 7, .65), .38, .7), wear), c, grime)
    c = n.mix(n.math('MULTIPLY', n.step(n.noise(v, 9, 6, .7), .6, .64), .4), c, '#d8c9a8')
    e = lambda f: n.math('SUBTRACT', 1., n.step(n.math('PINGPONG', f, .5), .0, .035))
    g = n.math('MAXIMUM', e(fx), e(fy))
    c = n.mix(n.math('MULTIPLY', g, .8), c, '#140c12')
    return n.out(c, n.math('SUBTRACT', n.math('MULTIPLY', n.noise(v, 12, 4), .4), g), .6, .008)


@cached
def carpet(a, b, c3, scale=1.):
    n = N('carpet'); v = n.pw
    s = n.scale(v, (3.2 * scale, 3.2 * scale, 0))
    d = n.voro(s, 1.0)
    ring = n.math('PINGPONG', n.math('MULTIPLY', d, 4.), 1.)
    c = n.mix(n.step(ring, .42, .5), a, b)
    c = n.mix(n.math('SUBTRACT', 1., n.step(d, .14, .17)), c, c3)
    fib = n.noise(v, 160, 2, .8)
    c = n.mix(n.math('MULTIPLY', fib, .45), c, '#0c0410')
    c = n.mix(n.math('MULTIPLY', n.step(n.noise(v, .9, 5), .5, .75), .45), c, '#5b4838')
    return n.out(c, fib, .9, .012)


@cached
def wood(a='#8a4a1c', b='#3a1708', ring=9., gloss=0.):
    n = N('wood'); v = n.shift(n.scale(n.pc, (1, .16, 1)))
    f = n.noise(v, 3, 5, .6, 1.4)
    g = n.math('PINGPONG', n.math('MULTIPLY', f, ring), 1.)
    c = n.mix(n.step(g, .1, .9), b, a)
    c = n.mix(n.math('MULTIPLY', n.noise(n.scale(n.pc, (60, 3, 60)), 1, 3), .45), c, b)
    c = n.mix(n.math('MULTIPLY', n.step(n.noise(n.shift(n.pc), 5, 7, .7), .62, .66), .5), c, '#d2a878')
    return n.out(c, g, .25, .004)


@cached
def paper(tint='#efe6d2', edge='#b9a884'):
    n = N('paper'); v = n.shift(n.pc); z = n.sep(n.pc)[2]
    l = n.noise(n.scale(v, (1.2, 1.2, 170)), 1, 3, .7)
    c = n.mix(n.step(l, .35, .65), edge, tint)
    c = n.mix(n.math('MULTIPLY', n.step(n.rnd, .0, 1.), .45), c, '#c9a45a')
    c = n.mix(n.math('MULTIPLY', n.step(l, .6, .72), .5), c, '#5a4030')
    c = n.mix(n.math('MULTIPLY', n.step(n.noise(v, 4, 5), .55, .75), .4), c, '#8a5a20')
    return n.out(c, l, .7, .006)


@cached
def marble(a, b, vein, scale=1., emit=0.):
    n = N('marble'); v = n.shift(n.pc)
    w = n.math('ABSOLUTE', n.math('SUBTRACT', n.noise(v, 1.1 * scale, 7, .6, 1.6), .5))
    c = n.mix(n.step(n.noise(v, .8 * scale, 5), .3, .7), a, b)
    c = n.mix(n.math('SUBTRACT', 1., n.step(w, .0, .03)), c, vein)
    w2 = n.math('ABSOLUTE', n.math('SUBTRACT', n.noise(v, 2.9 * scale, 6, .6, 1.), .5))
    c = n.mix(n.math('MULTIPLY', n.math('SUBTRACT', 1., n.step(w2, .0, .018)), .5), c, vein)
    return n.out(c)


@cached
def velvet(a, b):
    n = N('velvet'); v = n.shift(n.pc)
    c = n.mix(n.math('MULTIPLY', n.step(n.noise(v, 4, 4, .55, .8), .35, .75), .4), a, b)
    c = n.mix(n.math('MULTIPLY', n.noise(v, 220, 2), .35), c, '#080006')
    return n.out(c, n.noise(v, 180, 2), .3, .004)


@cached
def flat(col, var=.35, dark='#1a0c18', scale=6.):
    n = N('flat'); v = n.shift(n.pc)
    c = n.mix(n.math('MULTIPLY', n.step(n.noise(v, scale, 6, .62), .35, .75), var), col, dark)
    return n.out(c, n.noise(v, 50, 3), .15, .004)


@cached
def rust(a='#a8481a', b='#4a1c0c', col='#4c7a55'):
    n = N('rust'); v = n.shift(n.pc)
    f = n.noise(v, 3.5, 8, .68, .3)
    c = n.mix(n.step(n.noise(v, 18, 5), .35, .7), b, a)
    c = n.mix(n.step(f, .53, .56), col, c)
    return n.out(c, f, .7, .01)


@cached
def glow(col, strength=4., body=None):
    n = N('glow')
    return n.out(body or col, emit=col, es=strength)


# glossy materials: real BSDFs in Cycles, contract names in the GLB
def extra(name):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF'].inputs
    col, met, ro = {'gold': ('#ffb52e', 1, .2), 'chrome': ('#dcdce6', 1, .12), 'glass': ('#d8fff0', 0, .03),
                    'plastic': ('#221a2a', 0, .3), 'rubber': ('#141016', 0, .7), 'lamp': ('#ffffff', 0, 1),
                    'screen': ('#0a1a10', 0, .3), 'cloth': ('#8a0f2a', 0, .9)}.get(name, ('#ffffff', 0, .5))
    b['Base Color'].default_value = (*srgb(col), 1)
    b['Metallic'].default_value = met; b['Roughness'].default_value = ro
    if name == 'glass':
        b['Alpha'].default_value = .16
    return m


# ---------------------------------------------------------------- modelling
class Kit:
    """Collects parts as arrays. Baked parts end up in one mesh, everything else is grouped by node name."""
    def __init__(s, seed=1):
        s.parts = []; s.empties = {}; s.rng = random.Random(seed); s.warp = None; s.X = Matrix()
        s.pivots = {}

    def add(s, V, F, mat, node='baked', M=None, smooth=35, uv=None, world=False, warp=True):
        V = np.asarray(V, float)
        M = s.X @ (M or Matrix())
        A = np.array(M)
        W = V @ A[:3, :3].T + A[:3, 3]
        if A[0, 0] and np.linalg.det(A[:3, :3]) < 0: F = [tuple(reversed(f)) for f in F]
        s.parts.append(dict(V=V if not world else W, W=W, F=F, mat=mat, node=node, smooth=smooth, uv=uv,
                            rnd=s.rng.random(), warp=warp))
        return W

    def T(s, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1)):
        if isinstance(sc, (int, float)): sc = (sc,) * 3
        return Matrix.LocRotScale(Vector(loc), Euler(rot), Vector(sc))

    def _bm(s, bm):
        bm.verts.index_update()
        V = [v.co[:] for v in bm.verts]; F = [[v.index for v in f.verts] for f in bm.faces]
        bm.free(); return V, F

    def box(s, size, loc, mat, bevel=.02, seg=1, rot=(0, 0, 0), cuts=0, node='baked', bulge=0., taper=1., world=False, base=True, **k):
        """loc = centre of the bottom face (base=True) or the centre."""
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        sx, sy, sz = size
        for v in bm.verts:
            v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
        if bevel:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, min(size) * .49), segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
        if cuts:
            c = cuts if isinstance(cuts, (tuple, list)) else (cuts,) * 3
            for ax in range(3):
                for i in range(1, c[ax] + 1):
                    p = [0, 0, 0]; p[ax] = size[ax] * (i / (c[ax] + 1) - .5); no = [0, 0, 0]; no[ax] = 1
                    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=p, plane_no=no)
        for v in bm.verts:
            q = v.co; h = q.z / sz + .5
            t = 1 + (taper - 1) * h
            b = 1 + bulge * math.sin(math.pi * h)
            q.x *= t * b; q.y *= t * b
            if base: q.z += sz / 2
        V, F = s._bm(bm)
        return s.add(V, F, mat, node, s.T(loc, rot), world=world, **k)

    def lathe(s, prof, loc, mat, n=16, rot=(0, 0, 0), sc=1, node='baked', lobes=None, **k):
        """prof = [(r, z)...]; lobes=(count, depth) for fluting."""
        V, F = [], []
        for r, z in prof:
            for i in range(n):
                a = 2 * math.pi * i / n
                rr = r * (1 + (lobes[1] * math.cos(a * lobes[0]) if lobes else 0))
                V.append((rr * math.cos(a), rr * math.sin(a), z))
        for j in range(len(prof) - 1):
            for i in range(n):
                a, b = j * n + i, j * n + (i + 1) % n
                F.append((a, b, b + n, a + n))
        if prof[0][0] > 1e-4: F.append(tuple(reversed(range(n))))
        if prof[-1][0] > 1e-4: F.append(tuple(range((len(prof) - 1) * n, len(prof) * n)))
        return s.add(V, F, mat, node, s.T(loc, rot, sc), **k)

    def cyl(s, r, h, loc, mat, n=16, bev=.0, **k):
        p = [(r, 0), (r, h)] if not bev else [(r - bev, 0), (r, bev), (r, h - bev), (r - bev, h)]
        return s.lathe(p, loc, mat, n, **k)

    def ball(s, r, loc, mat, n=12, m=8, sc=(1, 1, 1), **k):
        p = [(max(1e-5, r * math.sin(math.pi * i / m)), -r * math.cos(math.pi * i / m)) for i in range(m + 1)]
        return s.lathe(p, loc, mat, n, sc=sc, **k)

    def tube(s, pts, r, mat, n=8, res=6, node='baked', cap=True, smooth_path=True, uvv=False, **k):
        P = [Vector(p) for p in pts]
        if smooth_path and len(P) > 2:
            Q = []
            for i in range(len(P) - 1):
                a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
                for j in range(res):
                    t = j / res
                    Q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
            P = Q + [P[-1]]
        V, F = [], []
        nrm = None
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            if nrm is None:
                nrm = t.orthogonal().normalized()
            nrm = (nrm - t * nrm.dot(t)).normalized(); bi = t.cross(nrm)
            rr = r(i / (len(P) - 1)) if callable(r) else r
            for j in range(n):
                a = 2 * math.pi * j / n
                V.append(p + (nrm * math.cos(a) + bi * math.sin(a)) * rr)
        for i in range(len(P) - 1):
            for j in range(n):
                a, b = i * n + j, i * n + (j + 1) % n
                F.append((a, b, b + n, a + n))
        if cap:
            F.append(tuple(reversed(range(n)))); F.append(tuple(range((len(P) - 1) * n, len(P) * n)))
        return s.add([v[:] for v in V], F, mat, node, **k)

    def grid(s, o, u, v, nu, nv, mat, fn=None, node='baked', world=True, uv01=False, **k):
        """Parallelogram o + a*u + b*v, normal = u x v. fn(a, b, point) can displace."""
        o, u, v = Vector(o), Vector(u), Vector(v); V, F, U = [], [], []
        for j in range(nv + 1):
            for i in range(nu + 1):
                p = o + u * (i / nu) + v * (j / nv)
                if fn: p = Vector(fn(i / nu, j / nv, p))
                V.append(p[:]); U.append((i / nu, j / nv))
        for j in range(nv):
            for i in range(nu):
                a = j * (nu + 1) + i
                F.append((a, a + 1, a + nu + 2, a + nu + 1))
        return s.add(V, F, mat, node, uv=U if uv01 else None, world=world, **k)

    def text(s, body, loc, size, mat, rot=(math.pi / 2, 0, 0), depth=.01, font=None, node='baked', res=2, bevel=0., align='CENTER', **k):
        c = bpy.data.curves.new('t', 'FONT'); c.body = body; c.size = size; c.extrude = depth; c.resolution_u = res
        c.bevel_depth = bevel; c.bevel_resolution = 0
        c.align_x = align; c.align_y = 'CENTER'
        if font: c.font = bpy.data.fonts.load(font, check_existing=True)
        o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o)
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        V = [v.co[:] for v in me.vertices]; F = [tuple(p.vertices) for p in me.polygons]
        bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
        return s.add(V, F, mat, node, s.T(loc, rot), **k)

    def art(s, slot, c, w, h, rot=(0, 0, 0)):
        """Vertical picture plane facing -Y before rot; UV upright."""
        V = [(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)]
        s.add(V, [(0, 1, 2, 3)], extra('screen'), 'art_' + slot, s.T(c, rot), uv=[(0, 0), (1, 0), (1, 1), (0, 1)])

    def spot(s, name, loc): s.empties['spot_' + name] = loc

    # ---- realise
    def build(s):
        nodes = {}
        s.groups = ['baked']   # 'baked:doorL' = same atlas, own node after the bake
        for p in s.parts:
            nd, _, g = p['node'].partition(':'); p['g'] = 0
            if g:
                if g not in s.groups: s.groups.append(g)
                p['g'] = s.groups.index(g)
            nodes.setdefault(nd, []).append(p)
        objs = {}
        for name, ps in nodes.items():
            me = bpy.data.meshes.new(name); V, F, mi, sm, pc, pw, rn, uv, gr = [], [], [], [], [], [], [], [], []
            mats = []; o0 = 0
            for p in ps:
                if p['mat'] not in mats: mats.append(p['mat'])
                W = p['W']
                if s.warp and p['warp']: W = np.array([s.warp(*w) for w in W])
                V.append(W); pc.append(p['V']); pw.append(p['W']); rn += [p['rnd']] * len(W)
                F += [tuple(i + o0 for i in f) for f in p['F']]
                mi += [mats.index(p['mat'])] * len(p['F']); sm += [p['smooth']] * len(p['F']); gr += [p['g']] * len(p['F'])
                uv += p['uv'] if p['uv'] else [(0, 0)] * len(W)
                o0 += len(W)
            V = np.concatenate(V)
            piv = np.array(s.pivots.get(name, (0, 0, 0)), float)
            me.from_pydata(V - piv, [], F)
            for m in mats: me.materials.append(m)
            me.polygons.foreach_set('material_index', mi)
            for nme, arr in (('pc', pc), ('pw', pw)):
                me.attributes.new(nme, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.concatenate(arr).astype('f').ravel())
            me.attributes.new('rnd', 'FLOAT', 'POINT').data.foreach_set('value', np.array(rn, 'f'))
            if name == 'baked': me.attributes.new('grp', 'INT', 'FACE').data.foreach_set('value', np.array(gr, 'i'))
            if any(p['uv'] for p in ps):
                l = me.uv_layers.new(name='UVMap'); idx = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', idx)
                l.data.foreach_set('uv', np.array(uv, 'f')[idx].ravel())
            me.validate()
            me.shade_smooth()
            me.set_sharp_from_angle(angle=math.radians(40))
            flat_ = [x == 0 for x in sm]
            if any(flat_) and len(flat_) == len(me.polygons):
                me.polygons.foreach_set('use_smooth', [not f for f in flat_])
            o = bpy.data.objects.new(name, me); o.location = piv
            bpy.context.collection.objects.link(o); objs[name] = o
        for n, l in s.empties.items():
            e = bpy.data.objects.new(n, None); e.location = l; bpy.context.collection.objects.link(e); objs[n] = e
        s.objs = objs
        for n, o in objs.items():
            if o.type == 'MESH': o.data.calc_loop_triangles()
        tris = {n: len(o.data.loop_triangles) for n, o in objs.items() if o.type == 'MESH'}
        print('TRIS', sum(tris.values()), tris)
        return objs


# ---------------------------------------------------------------- scene, lights, checks
def reset(world='#1b0f3a', ws=.25):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    sc = bpy.context.scene; r = sc.render
    r.engine = 'CYCLES'; r.threads_mode = 'FIXED'; r.threads = 2
    c = sc.cycles; c.device = 'CPU'; c.max_bounces = 6; c.diffuse_bounces = 4; c.glossy_bounces = 3
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value = (*srgb(world), 1); b.inputs[1].default_value = ws
    return sc


def area(loc, look, size, col, power, spread=180):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'
    l.size, l.size_y = size if isinstance(size, tuple) else (size, size)
    l.color = srgb(col); l.energy = power; l.spread = math.radians(spread)
    o = bpy.data.objects.new('a', l); o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False
    bpy.context.collection.objects.link(o); return o


def point(loc, col, power, r=.05):
    l = bpy.data.lights.new('p', 'POINT'); l.color = srgb(col); l.energy = power; l.shadow_soft_size = r
    o = bpy.data.objects.new('p', l); o.location = loc; o.visible_camera = False
    bpy.context.collection.objects.link(o); return o


def spotl(loc, look, col, power, ang=60, r=.05, blend=.6):
    l = bpy.data.lights.new('s', 'SPOT'); l.color = srgb(col); l.energy = power; l.shadow_soft_size = r
    l.spot_size = math.radians(ang); l.spot_blend = blend
    o = bpy.data.objects.new('s', l); o.location = loc; o.visible_camera = False
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o); return o


def light_lamps(objs, table):
    """lamp_* nodes get an emission preview colour; the real light comes from area/point lights."""
    for n, (col, st) in table.items():
        o = objs[n]; m = bpy.data.materials.new('lampv'); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF'].inputs
        b['Emission Color'].default_value = (*srgb(col), 1); b['Emission Strength'].default_value = st
        b['Base Color'].default_value = (*srgb(col), 1)
        o['lamp_color'] = list(srgb(col)); o.material_slots[0].material = m


def dummy(loc=(0, 0, 0)):
    """Actor stand-in for framing checks only: a skin head and a dark suit."""
    k = Kit(); m = bpy.data.materials.new('dskin'); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*srgb('#e0a080'), 1)
    m2 = bpy.data.materials.new('dsuit'); m2.use_nodes = True
    m2.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*srgb('#3a2a5a'), 1)
    k.ball(.24, (0, 0, 1.42), m, 24, 16, sc=(1, .95, 1.15), node='dummyh'); k.ball(.05, (0, -.23, 1.4), m, node='dummyh')
    k.lathe([(.12, 0), (.24, .5), (.27, .9), (.1, 1.15), (.08, 1.25)], (0, 0, 0), m2, 24, node='dummyb')
    o = k.build()
    for x in o.values(): x.location = loc
    return list(o.values())


def snap(name, cam, look, shapes=(('p', 430, 932), ('l', 932, 430)), fov=45, spp=48, scale=1.):
    sc = bpy.context.scene
    c = bpy.data.objects.get('cam')
    if not c:
        c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(c)
    c.location = cam; c.rotation_euler = (Vector(look) - Vector(cam)).to_track_quat('-Z', 'Y').to_euler()
    c.data.sensor_fit = 'VERTICAL'; c.data.angle = math.radians(fov); c.data.clip_start = .02; c.data.clip_end = 1000
    sc.camera = c; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    for tag, w, h in shapes:
        sc.render.resolution_x = int(w * scale); sc.render.resolution_y = int(h * scale)
        sc.render.filepath = f'{OUT}/{name}-{tag}.png'
        bpy.ops.render.render(write_still=True)
        print('SNAP', sc.render.filepath)


# ---------------------------------------------------------------- atlas + bake
def atlas(o, cams, size, room_pts, margin_px=2, hidden=.3):
    """Smart-project, then weight every island by how large it looks from the cameras, then pack."""
    me = o.data
    for l in list(me.uv_layers): me.uv_layers.remove(l)
    me.uv_layers.new(name='UVMap')
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0, scale_to_bounds=False, correct_aspect=False)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    n = len(me.polygons); nl = len(me.loops)
    uv = np.empty(nl * 2, 'f'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    vi = np.empty(nl, int); me.loops.foreach_get('vertex_index', vi)
    # islands: union faces that share a vertex with the same uv
    par = list(range(n))
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    seen = {}
    fl = [list(p.loop_indices) for p in me.polygons]
    for f, ls in enumerate(fl):
        for l in ls:
            k = (vi[l], round(float(uv[l, 0]) * 1e4), round(float(uv[l, 1]) * 1e4)); g = seen.setdefault(k, f)
            a, b = find(f), find(g)
            if a != b: par[a] = b
    isl = {}
    for f in range(n): isl.setdefault(find(f), []).append(f)
    bv = BVHTree.FromPolygons([v.co[:] for v in me.vertices], [p.vertices[:] for p in me.polygons])
    def sees(p, no, c):
        d = c - p; L = d.length
        if d.dot(no) <= 0: return False
        h = bv.ray_cast(p + no * 1e-3 + d * 1e-4, d / L, L)
        return h[0] is None
    cams = [Vector(c) for c in cams]; rooms = [Vector(c) for c in room_pts]
    wt = np.zeros(n); dead = np.zeros(n, bool)
    for f, p in enumerate(me.polygons):
        c = p.center; no = p.normal; vs = [me.vertices[i].co for i in p.vertices]
        pts = [c] + [c.lerp(v, .85) for v in vs]
        best = 0
        for cm in cams:
            if any(sees(q, no, cm) for q in pts):
                d = (cm - c); best = max(best, min(1.6, 3. / max(d.length, .5)) ** .8 * (.55 + .45 * d.normalized().dot(no)))
        if best == 0:
            if any(sees(q, no, r) for r in rooms for q in pts): best = hidden
            else: dead[f] = True; best = .02
        wt[f] = best
    # sample points can miss a face that still shows at the edge: keep two rings of neighbours around visible faces
    ek = {}
    for f, p in enumerate(me.polygons):
        for e in p.edge_keys: ek.setdefault(e, []).append(f)
    for _ in range(2):
        add = [f for fs in ek.values() if any(not dead[g] for g in fs) for f in fs if dead[f]]
        for f in add: dead[f] = False; wt[f] = hidden * .6
    ar = np.array([p.area for p in me.polygons])
    sel = np.zeros(n, bool); live_n = 0
    for fs in isl.values():
        w = wt[fs]; live = ~dead[fs]
        s = .02 if not live.any() else max(.1, float((w * ar[fs])[live].sum() / max(ar[fs][live].sum(), 1e-9)))
        ls = np.concatenate([fl[f] for f in fs]); c = uv[ls].mean(0)
        if not live.any(): uv[ls] = 0; continue
        sel[fs] = True; live_n += 1
        uv[ls] = (uv[ls] - c) * s + c
    me.uv_layers[0].data.foreach_set('uv', uv.ravel())
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    me.polygons.foreach_set('select', sel); bpy.ops.object.mode_set(mode='EDIT', toggle=False); bpy.ops.mesh.select_mode(type='FACE'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, rotate_method='AXIS_ALIGNED', scale=True, margin_method='FRACTION', margin=margin_px / size, shape_method='CONCAVE' if len(isl) < 800 else 'AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    print('ATLAS islands', live_n, 'of', len(isl), 'dead faces', int(dead.sum()), 'of', n)
    return dead


def _bake(o, kind, size, spp, pf=None):
    im = bpy.data.images.new('bk', size, size, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Non-Color'
    im.generated_color = (0, 0, 0, 0)
    for s in o.material_slots:
        t = s.material.node_tree; nd = t.nodes.get('BK') or t.nodes.new('ShaderNodeTexImage'); nd.name = 'BK'
        nd.image = im; t.nodes.active = nd
    sc = bpy.context.scene; sc.cycles.samples = spp; sc.cycles.use_denoising = False
    k = dict(type=kind, margin=0, use_clear=True)
    if pf: k['pass_filter'] = pf
    bpy.ops.object.bake(**k)
    a = np.empty(size * size * 4, 'f'); im.pixels.foreach_get(a); bpy.data.images.remove(im)
    return a.reshape(size, size, 4)


def dilate(rgb, mask, it):
    rgb = rgb.copy(); m = mask.copy()
    for _ in range(it):
        acc = np.zeros_like(rgb); cnt = np.zeros(m.shape, 'f')
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            mm = np.roll(m, (dy, dx), (0, 1)); acc += np.roll(rgb, (dy, dx), (0, 1)) * mm[..., None]; cnt += mm
        f = (~m) & (cnt > 0); rgb[f] = acc[f] / cnt[f][:, None]; m = m | f
    rgb[~m] = rgb[mask].mean(0)
    return rgb


def denoise(rgb):
    """OIDN without a GPU: show the lightmap to an orthographic camera, one texel per pixel, and let Cycles denoise it."""
    h, w = rgb.shape[:2]
    im = bpy.data.images.new('dnc', w, h, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(np.dstack([rgb, np.ones((h, w), 'f')]).astype('f').ravel()); im.update()
    s2 = bpy.data.scenes.new('dn'); r = s2.render; r.engine = 'CYCLES'; r.resolution_x = w; r.resolution_y = h
    r.threads_mode = 'FIXED'; r.threads = 2; s2.view_settings.view_transform = 'Raw'
    c = s2.cycles; c.samples = 1; c.use_adaptive_sampling = False; c.pixel_filter_type = 'BOX'; r.filter_size = .01; c.filter_width = .01
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB'; c.sample_clamp_direct = 0
    m = bpy.data.materials.new('dn'); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    i = t.nodes.new('ShaderNodeTexImage'); i.image = im; i.interpolation = 'Closest'
    e = t.nodes.new('ShaderNodeEmission'); o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(i.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
    me = bpy.data.meshes.new('dn'); me.from_pydata([(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [], [(0, 1, 2, 3)])
    me.uv_layers.new().data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); me.materials.append(m)
    ob = bpy.data.objects.new('dn', me); s2.collection.objects.link(ob)
    cd = bpy.data.cameras.new('dc'); cd.type = 'ORTHO'; cd.ortho_scale = 1; cam = bpy.data.objects.new('dc', cd); cam.location = (0, 0, 1)
    s2.collection.objects.link(cam); s2.camera = cam
    p = f'{OUT}/_dn{os.getpid()}.exr'; r.filepath = p; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '32'
    bpy.ops.render.render(write_still=True, scene='dn')
    q = bpy.data.images.load(p); q.colorspace_settings.name = 'Non-Color'
    a = np.empty(w * h * 4, 'f'); q.pixels.foreach_get(a); bpy.data.images.remove(q); os.remove(p)
    bpy.data.scenes.remove(s2); a = a.reshape(h, w, 4)[..., :3]
    print('DENOISE mean in %.4f out %.4f, mean abs diff %.4f' % (rgb.mean(), a.mean(), np.abs(a - rgb).mean()))
    return a


def shoulder(x, k=.72):
    """Linear up to k, then roll off towards 1 so lamps and hot spots keep their hue."""
    m = x.max(-1, keepdims=True); y = np.where(m > k, k + (1 - k) * (1 - np.exp(-(m - k) / (1 - k))), m)
    r = x * (y / np.maximum(m, 1e-6)); over = np.clip((m - 1.2) / 6, 0, .6)
    return r + (y - r) * over


def bake(o, name, size, spp, exposure=1., quality=82):
    for x in bpy.data.objects:
        if x.type == 'MESH' and x != o:
            m = x.material_slots[0].material.name if x.material_slots else ''
            if m.startswith(('glass', 'lampv')) or x.name.startswith('art_'): x.hide_render = True
    for x in bpy.data.objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
    col = _bake(o, 'DIFFUSE', size, 8, {'COLOR'})
    lit = _bake(o, 'DIFFUSE', size, spp, {'DIRECT', 'INDIRECT'})
    em = _bake(o, 'EMIT', size, 2)
    mask = col[..., 3] > .5
    L = dilate(lit[..., :3], mask, 8); C = dilate(col[..., :3], mask, 8); E = dilate(em[..., :3], mask, 8)
    L = denoise(np.minimum(L, 60))
    rgb = shoulder((L * C + E) * exposure)
    s = np.where(rgb <= .0031308, rgb * 12.92, 1.055 * np.power(np.maximum(rgb, 1e-8), 1 / 2.4) - .055)
    from PIL import Image
    im = Image.fromarray((np.clip(s[::-1], 0, 1) * 255 + .5).astype('u1'))
    im.save(f'{OUT}/{name}.png')
    q = quality
    while True:
        im.save(f'{OUT}/{name}.webp', quality=q, method=6)
        if os.path.getsize(f'{OUT}/{name}.webp') < 700e3 or q < 40: break
        q -= 4
    print('BAKED', name, size, 'q', q, os.path.getsize(f'{OUT}/{name}.webp'), 'fill %.2f' % mask.mean())


def split(objs, k):
    """Pull the grouped faces out of 'baked' into their own nodes, with their pivots."""
    src = objs['baked']
    for gi in range(len(k.groups) - 1, -1, -1):
        g = k.groups[gi]; me = src.data if gi == 0 else src.data.copy(); bm = bmesh.new(); bm.from_mesh(me); l = bm.faces.layers.int['grp']
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[l] != gi], context='FACES')
        if gi:
            pv = Vector(k.pivots.get(g, (0, 0, 0)))
            for v in bm.verts: v.co -= pv
        bm.to_mesh(me); bm.free()
        if gi: o = bpy.data.objects.new(g, me); o.location = pv; o['baked'] = 1; o['wrap'] = 1; bpy.context.collection.objects.link(o); objs[g] = o


def mirror(objs, names, plane_y):
    """Instances flipped behind a looking glass; they share mesh and texture, so they cost no download."""
    for n in names:
        if n not in objs: continue
        o = objs[n]; c = bpy.data.objects.new('mirror_' + n, o.data); c.scale = (1, -1, 1); c.location = (o.location.x, 2 * plane_y - o.location.y, o.location.z)
        if o.get('baked'): c['baked'] = 1
        if 'lamp_color' in o: c['lamp_color'] = o['lamp_color']
        bpy.context.collection.objects.link(c); objs['mirror_' + n] = c


def cull_mirror(objs, eyes, plane_y, z0, z1, xm):
    """Keep only the mirrored faces that can be seen through the glass."""
    o = objs['mirror_baked']; o.data = o.data.copy(); bm = bmesh.new(); bm.from_mesh(o.data); kill = []
    for f in bm.faces:
        ok = False
        for v in [f.calc_center_median()] + [v.co for v in f.verts]:
            q = Vector((v.x, 2 * plane_y - v.y, v.z))
            for e in eyes:
                t = (plane_y - e[1]) / (q.y - e[1]) if q.y > plane_y else 0
                p = Vector(e).lerp(q, t); ok |= t > 0 and z0 < p.z < z1 and abs(p.x) < xm
        if not ok: kill.append(f)
    bmesh.ops.delete(bm, geom=kill, context='FACES'); bm.to_mesh(o.data); bm.free(); print('MIRROR faces', len(o.data.polygons))


def export(objs, name, dead=None, k=None, post=None):
    if dead is not None and dead.any():
        o = objs['baked']; bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.nonzero(dead)[0]], context='FACES'); bm.to_mesh(o.data); bm.free()
    if k: split(objs, k)
    if post: post(objs)
    if k:
        for n in k.pivots:
            if n in objs: objs[n]['wrap'] = 1
    bpy.ops.object.select_all(action='DESELECT')
    bk = bpy.data.materials.get('baked') or bpy.data.materials.new('baked'); lampm = extra('lamp')
    for n, o in objs.items():
        o.hide_render = False; o.select_set(True)
        if o.type != 'MESH': continue
        me = o.data
        for a in ('pc', 'pw', 'rnd', 'grp'):
            if a in me.attributes: me.attributes.remove(me.attributes[a])
        if n in ('baked', 'mirror_baked') or o.get('baked'):
            me.materials.clear(); me.materials.append(bk)
            me.polygons.foreach_set('material_index', np.zeros(len(me.polygons), 'i'))
        elif n.startswith(('lamp_', 'mirror_lamp')):
            me.materials.clear(); me.materials.append(lampm)
    raw = f'{OUT}/{name}.raw.glb'
    bpy.ops.export_scene.gltf(filepath=raw, export_format='GLB', use_selection=True, export_yup=True, export_animations=False,
                              export_extras=True, export_cameras=False, export_lights=False, export_image_format='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    subprocess.run(['node', f'{HERE}/set_pack.mjs', raw, f'{OUT}/{name}.glb', TOOLS], check=True)


def publish(name, tex=True):
    import shutil
    os.makedirs(f'{APP}/assets', exist_ok=True)
    shutil.copy(f'{OUT}/{name}.glb', f'{APP}/assets/{name}.glb')
    if tex: shutil.copy(f'{OUT}/{name}.webp', f'{APP}/assets/{name}.webp')
