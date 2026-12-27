// node char_tools.mjs simplify <dir> | pack <in.glb> <out.glb>   (NODE_TOOLS = folder with node_modules)
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const req = createRequire((process.env.NODE_TOOLS || process.cwd()) + '/x.js');
const load = async n => import(pathToFileURL(req.resolve(n)).href);
const [, , cmd, a, b] = process.argv;
const { MeshoptSimplifier: S, MeshoptEncoder: E } = await load('meshoptimizer');
if (cmd === 'simplify') {
  await S.ready; const j = JSON.parse(fs.readFileSync(a + '/j'));
  const rd = (n, T) => { const q = fs.readFileSync(a + '/' + n); return new T(q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength)); };
  const [out] = S.simplifyWithAttributes(rd('i', Uint32Array), rd('v', Float32Array), 3, rd('a', Float32Array), j.k, j.w, null, j.n, 1e2, ['Prune']);
  fs.writeFileSync(a + '/o', Buffer.from(out.buffer, out.byteOffset, out.byteLength));
} else {
  await E.ready;
  const { NodeIO } = await load('@gltf-transform/core'); const { ALL_EXTENSIONS } = await load('@gltf-transform/extensions'); const { meshopt } = await load('@gltf-transform/functions');
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': E });
  const d = await io.read(a);
  await d.transform(meshopt({ encoder: E, level: 'medium', quantizePosition: 14, quantizeNormal: 8, quantizeColor: 12, quantizeTexcoord: 12 }));
  await io.write(b, d); let t = 0; for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) t += p.getIndices().getCount() / 3;
  console.log(b.split('/').pop(), t, 'tris', (fs.statSync(b).size / 1024).toFixed(0), 'KB');
}
