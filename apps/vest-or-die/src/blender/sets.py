"""Build the sets. python sets.py <name> check|bake [size] [spp]
check = fast Cycles stills from spot_cam; bake = final atlas, texture, GLB (copied to assets/ when size >= 2048)."""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import set_lib as L
import importlib

name, mode = sys.argv[1], sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
spp = int(sys.argv[4]) if len(sys.argv) > 4 else 48
mod = importlib.import_module('set_' + name)
t0 = time.time()
sc = L.reset(*getattr(mod, 'WORLD', ('#2a1460', .22)))
if hasattr(mod, 'main'):
    mod.main(sc, mode, size, spp)
else:
    k, objs = mod.build(sc)
    out = getattr(mod, 'OUTNAME', 'set-' + name)
    if mode == 'check':
        if not os.environ.get('NODUMMY') and 'spot_actor' in k.empties: L.dummy(k.empties['spot_actor'])
        L.snap(out + os.environ.get('NODUMMY', ''), mod.CAM, mod.LOOK, spp=spp, scale=size / 1000)
    else:
        dead = L.atlas(objs['baked'], mod.EYES, size, mod.ROOM, hidden=getattr(mod, 'HIDDEN', .3))
        L.bake(objs['baked'], out, size, spp, getattr(mod, 'EXPOSURE', 1.))
        L.export(objs, out, dead, k, getattr(mod, 'post', None))
        if size >= 2048: L.publish(out)
print('DONE %.0fs' % (time.time() - t0))
