"""Build the cast.  python characters.py gorge|brenda|kevin|dolores|hr9000 ... (needs bpy for its BVH, NODE_TOOLS for packing)
Writes raw GLBs to $CHAR_TMP and packed ones to assets/char-<name>.glb."""
import importlib, os, subprocess, sys, time
import bpy  # noqa: F401  (provides mathutils)
from char_lib import write_glb, tris, HERE
TMP = os.environ.get('CHAR_TMP', '/tmp/cast'); os.makedirs(TMP, exist_ok=True)
for n in sys.argv[1:] or ['gorge', 'brenda', 'kevin', 'dolores', 'hr9000']:
    t = time.time(); root = importlib.import_module('char_' + n).build(); raw = f'{TMP}/char-{n}.glb'; write_glb(root, raw)
    print(n, tris(root), 'tris', round(time.time() - t), 's', flush=True)
    subprocess.run(['node', HERE + '/char_tools.mjs', 'pack', raw, os.path.normpath(f'{HERE}/../../assets/char-{n}.glb')], check=True)
