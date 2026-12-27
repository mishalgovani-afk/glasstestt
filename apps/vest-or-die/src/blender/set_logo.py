"""Melting VEST OR DIE: letters become a 2D distance field, drips are blended in, then it is inflated and meshed.
Needs scikit-image (marching cubes) on PYTHONPATH."""
from set_lib import *
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt, map_coordinates, gaussian_filter

FONT = f'{HERE}/set_fonts/titan-one.ttf'
P = 120  # raster pixels per unit
WORLD = ('#30146a', .5)


def field():
    W, H = int(5 * P), int(6.4 * P)
    im = Image.new('L', (W, H), 0); X0 = Y0 = 0
    baselines = []
    def line(chars, top, height, width, dy, rot):
        f = ImageFont.truetype(FONT, 600); n = len(chars); boxes = [f.getbbox(c) for c in chars]
        ws = [b[2] - b[0] for b in boxes]; gap = 44; tot = sum(ws) + gap * (n - 1); s = width * P / tot; x = W / 2 - width * P / 2
        for c, b, w, d, r in zip(chars, boxes, ws, dy, rot):
            t = Image.new('L', (w + 80, b[3] - b[1] + 80), 0); ImageDraw.Draw(t).text((40 - b[0], 40 - b[1]), c, font=f, fill=255)
            t = t.resize((int(t.width * s), int(t.height * height * P / (b[3] - b[1]))), Image.LANCZOS).rotate(r, resample=Image.BICUBIC, expand=True)
            im.paste(255, (int(x - 40 * s), int((top + d) * P - 40 * height * P / (b[3] - b[1]))), t); x += (w + gap) * s
    line('VEST', .45, 1.62, 4.0, (.06, 0, .05, -.03), (3, -2, 3, -4))
    line('OR', 2.17, .84, 2.1, (.03, 0), (5, -5))
    line('DIE', 3.12, 1.75, 3.7, (0, .05, -.02), (2, -2, 3))
    a = np.asarray(im, float) / 255 > .5
    sd = (distance_transform_edt(~a) - distance_transform_edt(a)) / P
    sd = gaussian_filter(sd, 1.6) - .045   # fatter than the font
    yy, xx = np.mgrid[0:H, 0:W] / P
    # drips: (x, start y, length, radius)
    dr = [(.78, 1.8, .62, .075), (1.62, 1.95, .34, .06), (1.95, 1.9, .95, .085), (2.75, 1.95, .28, .05), (3.05, 1.9, .5, .065), (3.98, 1.9, .95, .09), (4.15, 1.75, .45, .05),
          (2.0, 2.9, .22, .045), (3.12, 2.9, .3, .05), (.98, 4.7, .55, .075), (1.3, 4.7, 1.0, .1), (1.62, 4.7, .4, .055), (2.5, 4.75, .72, .085), (2.72, 4.7, .35, .05), (3.3, 4.7, .5, .065), (3.72, 4.7, 1.15, .1), (4.05, 4.7, .5, .06)]
    for x, y, l, r in dr:
        x = x + .015 * np.sin(yy * 6 + x * 9); t = np.clip((yy - y) / l, 0, 1)
        rad = r * (1.25 - .6 * np.sqrt(np.clip(np.sin(np.pi * np.clip(t, 0, 1) ** 1.2), 0, 1))) * np.where(t > .5, 1, 1.0)
        d = np.hypot(xx - x, yy - (y + l * t)) - rad
        h = np.clip(.5 + .5 * (d - sd) / .16, 0, 1); sd = d * (1 - h) + sd * h - .16 * h * (1 - h)
    return sd


def main(sc, mode, size, spp):
    from skimage.measure import marching_cubes
    sd = field(); st = .02; W, H = sd.shape[1] / P, sd.shape[0] / P
    xs, ys, zs = np.arange(0, W, st), np.arange(0, H, st), np.arange(-.52, .52 + st, st)
    Y, X = np.meshgrid(ys, xs, indexing='ij')
    # the whole word sags towards the bottom right
    xw = X + .05 * np.sin(Y * 2.1 + .6); yw = Y + .06 * np.sin(X * 2.4 + .3) - .05 * np.sin(X * 1.1)
    d = map_coordinates(sd, [yw * P, xw * P], order=1, mode='nearest')
    depth = np.clip(-d, 0, 1); h = .25 + .17 * (1 - np.exp(-depth / .16)); r = .15
    qx = (d + r)[..., None]; qz = np.abs(zs)[None, None, :] - (h[..., None] - r)
    f = np.minimum(np.maximum(qx, qz), 0) + np.hypot(np.maximum(qx, 0), np.maximum(qz, 0)) - r
    V, F, _, _ = marching_cubes(gaussian_filter(f, .8), 0, spacing=(st, st, st))
    V = np.stack([V[:, 1] - W / 2, V[:, 2] - .52, H * .5 - V[:, 0]], 1)
    me = bpy.data.meshes.new('logo'); me.from_pydata(V, [], F[:, ::-1]); o = bpy.data.objects.new('logo', me); bpy.context.collection.objects.link(o)
    me.materials.append(extra('gold')); bpy.context.view_layer.objects.active = o; o.select_set(True)
    if sum(p.normal.dot(p.center - Vector((p.center.x, 0, p.center.z))) for p in me.polygons) < 0: me.flip_normals()
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = 19500 / len(me.polygons)
    bpy.ops.object.modifier_apply(modifier='d')
    co = np.array([v.co[:] for v in me.vertices]); c = (co.max(0) + co.min(0)) / 2; s = 4 / (co.max(0) - co.min(0))[0]
    me.vertices.foreach_set('co', ((co - c) * s).astype('f').ravel()); me.shade_smooth()
    print('LOGO tris', len(me.polygons), 'size', (co.max(0) - co.min(0)) * s)
    if mode == 'check':
        area((-4, -5, 5), (0, 0, 0), 3, '#fff4e0', 500); area((5, -3, -1), (0, 0, 0), (2, 5), '#ff2a90', 500); area((-5, -2, -3), (0, 0, 0), (2, 5), '#b8ff20', 350); area((0, 3, 5), (0, 0, 0), 4, '#7a24ff', 900)
        area((2, -6, 4), (0, 0, 0), (4, .5), '#ff8a1a', 200)
        snap('logo', (0, -9, .2), (0, 0, 0), (('p', 600, 800),), 40, 40)
    else:
        export({'logo': o}, 'logo'); publish('logo', False)
