// raw.glb -> weld, drop normals on unlit meshes, quantize, meshopt. Node names and hierarchy stay.
import { createRequire } from 'module';
import { statSync } from 'fs';
import { pathToFileURL } from 'url';
const [, , inp, out, tools] = process.argv;
const req = createRequire(tools + '/package.json');
const imp = (n) => import(pathToFileURL(req.resolve(n)).href);
const { NodeIO } = await imp('@gltf-transform/core');
const { ALL_EXTENSIONS, EXTMeshoptCompression } = await imp('@gltf-transform/extensions');
const { weld, quantize, reorder, prune } = await imp('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptDecoder } = await imp('meshoptimizer');
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(inp);
let tris = 0;
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const mat = p.getMaterial()?.getName();
  if (mat === 'baked' || mat === 'lamp') { p.setAttribute('NORMAL', null); }
  if (['gold', 'chrome', 'glass', 'plastic', 'rubber', 'lamp', 'cloth'].includes(mat) && !['windows', 'belt'].includes(m.getName())) p.setAttribute('TEXCOORD_0', null);
  tris += (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3;
}
// quantizing moves its offset into the node, which would spoil pivots: animated nodes keep the name, the mesh goes in a child
for (const n of doc.getRoot().listNodes()) if (n.getExtras().wrap && n.getMesh()) {
  const { wrap, ...rest } = n.getExtras(); n.setExtras(rest);
  n.addChild(doc.createNode(n.getName() + '_mesh').setMesh(n.getMesh())); n.setMesh(null);
}
await doc.transform(weld(), prune({ keepLeaves: true, keepAttributes: true, keepExtras: true }),
  reorder({ encoder: MeshoptEncoder, target: 'size' }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 14, quantizeColor: 8 }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
await io.write(out, doc);
console.log('PACKED', out, statSync(out).size, 'tris', tris, doc.getRoot().listNodes().map((n) => n.getName()).join(' '));
