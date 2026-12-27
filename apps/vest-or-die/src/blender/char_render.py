"""Cycles contact sheet of raw GLBs: python char_render.py out.png name [poses] """
import bpy, sys, os, math, numpy as np
from mathutils import Vector
out, name = sys.argv[1], sys.argv[2]; poses = sys.argv[3].split(',') if len(sys.argv) > 3 else ['rest', 'q']; full = 'full' in poses
TMP = os.environ.get('CHAR_TMP', '/tmp/cast'); W, H = (int(x) for x in os.environ.get('SZ', '420x520').split('x'))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{TMP}/char-{name}.glb'); sc = bpy.context.scene
P = {'skin': (.42, 0, .25), 'cloth': (.8, 0, 0), 'hair': (.35, 0, 0), 'eye': (.03, 0, 0), 'teeth': (.15, 0, .1), 'gold': (.18, 1, 0), 'chrome': (.08, 1, 0), 'glass': (.03, 0, 0), 'plastic': (.2, 0, 0), 'rubber': (.6, 0, 0), 'lamp': (.3, 0, 0), 'screen': (.1, 0, 0)}
for m in bpy.data.materials:
    k = m.name.split('.')[0]
    if k not in P: continue
    r, me, s = P[k]; m.use_nodes = True; t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); base = {'gold': (1, .6, .15), 'chrome': (.85, .88, .92)}.get(k, (1, 1, 1))
    for l in list(b.inputs['Base Color'].links): t.links.remove(l)
    vc = t.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Color'; mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (*base, 1)
    t.links.new(vc.outputs[0], mx.inputs[6]); t.links.new(mx.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = me
    if s: b.inputs['Subsurface Weight'].default_value = s; b.inputs['Subsurface Radius'].default_value = (.03, .012, .008)
    if k in ('eye', 'teeth', 'plastic'): b.inputs['Coat Weight'].default_value = .6
    if k == 'glass': b.inputs['Alpha'].default_value = .12
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
hd = bpy.data.objects['head'].matrix_world.translation; top = max((o.matrix_world @ Vector(c)).z for o in bpy.data.objects if o.type == 'MESH' for c in o.bound_box); hh = top - hd.z + .12
def light(p, c, e, s):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.color = c; l.size = s; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = p; o.rotation_euler = (hd - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
light((-1.6, -2.6, 2.9), (1, .93, .85), 110, 1.4); light((2.2, 1.2, 2.2), (.55, 1, .05), 150, .8); light((-2.2, 1., 1.8), (1, .05, .6), 170, .8); light((1.6, -2.2, .6), (.5, .3, 1), 25, 1.5)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.09, .04, .14, 1)
r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = 20; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; r.threads_mode = 'FIXED'; r.threads = 2; r.resolution_x, r.resolution_y = W, H; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
def shape(k, v):
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.shape_keys and k in o.data.shape_keys.key_blocks: o.data.shape_keys.key_blocks[k].value = v
def lids(a):
    for n in ('lidL', 'lidR'):
        if n in bpy.data.objects: o = bpy.data.objects[n]; o.rotation_mode = 'XYZ'; o.rotation_euler = (a, 0, 0)
ims = []
for i, p in enumerate(poses):
    ks = [] if p in ('rest', 'q', 'full', 'side', 'waist', 'back') else p.split('+')
    ya = {'q': .65, 'side': 1.45, 'back': 2.6}.get(p, 0.) + (.35 if 'jawOpen' in ks else 0); f = p in ('full', 'waist', 'back'); lens = 60
    for k in ks: shape(k, 1.) if k != 'shut' else lids(1.2)
    cz = top * .5 if p in ('full', 'back') else (top + .55) / 2 if p == 'waist' else hd.z + (top - hd.z) * .5 - .03; size = top * 1.12 if p in ('full', 'back') else (top - .5) * 1.1 if p == 'waist' else hh * 1.08
    dist = size * lens / 36 * (1 if H >= W else H / W) ; c = Vector((hd.x, hd.y * .5, cz)); cam.data.lens = lens; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36
    cam.location = c + Vector((math.sin(ya) * dist, -math.cos(ya) * dist, dist * .02)); cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
    r.filepath = f'{TMP}/_{name}_{i}.png'; bpy.ops.render.render(write_still=True); ims.append(r.filepath)
    for k in ks: shape(k, 0.) if k != 'shut' else lids(0)
from PIL import Image
I = [Image.open(x).convert('RGB') for x in ims]; s = Image.new('RGB', (W * len(I), H))
for i, im in enumerate(I): s.paste(im, (W * i, 0))
s.save(out)
