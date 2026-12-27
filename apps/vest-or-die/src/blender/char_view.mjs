// Loads the packed GLBs with the vendored three.js in Chromium, checks the contract, optionally takes a picture.
// node char_view.mjs [out.png]     (NODE_TOOLS or a global install must provide playwright)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const root = path.resolve(import.meta.dirname, '../..'), out = process.argv[2]; let pw;
for (const d of [process.env.NODE_TOOLS, ...(process.env.NODE_PATH || '').split(':'), '/opt/node22/lib/node_modules', '/usr/lib/node_modules', '/usr/local/lib/node_modules']) { try { pw ??= createRequire(d + '/x.js')('playwright'); } catch {} }
const html = `<!doctype html><body style="margin:0;background:#000"><script type=importmap>{"imports":{"three":"/vendor/three/three.module.js"}}</script><script type=module>
import * as T from 'three'; import {GLTFLoader} from '/vendor/three/addons/loaders/GLTFLoader.js'; import {MeshoptDecoder} from '/vendor/three/addons/libs/meshopt_decoder.module.js';
const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), res={}, N=['gorge','brenda','kevin','dolores','hr9000'], M=['jawOpen','smile','frown','browUp','browDown','squint'];
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(1500,900); r.toneMapping=T.ACESFilmicToneMapping; document.body.append(r.domElement); r.setScissorTest(true);
for(const [i,n] of N.entries()){ const g=(await L.loadAsync('/assets/char-'+n+'.glb')).scene; const e=[], get=k=>g.getObjectByName(k);
 for(const k of n==='hr9000'?['body','head','screen']:['body','head','eyeL','eyeR','lidL','lidR','handL','handR']) if(!get(k)) e.push('missing '+k);
 let tri=0,calls=0; const mats=new Set(), bad=[]; g.traverse(o=>{ if(o.isMesh){calls++; tri+=o.geometry.index.count/3; mats.add(o.material.name); if(!o.geometry.attributes.color) bad.push(o.name)} });
 let face; get('head').traverse(o=>{ if(o.morphTargetDictionary) face=o }); if(n!=='hr9000'){ for(const m of M) if(!face||!(m in face.morphTargetDictionary)) e.push('no morph '+m); if(face&&!face.geometry.morphAttributes.normal) e.push('no morph normals');
  for(const k of ['eyeL','eyeR','lidL','lidR']){ const o=get(k); if(o.scale.x!==1||o.parent.name!=='head') e.push('pivot '+k) } if(get('eyeL').position.x<0) e.push('eyeL side') } else { let uv; get('screen').traverse(o=>{ if(o.isMesh) uv=o.geometry.attributes.uv }); if(!uv) e.push('no uv') }
 const b=new T.Box3().setFromObject(g); res[n]={errors:e,noColor:bad,tris:tri,meshes:calls,mats:[...mats].join(' '),height:+b.max.y.toFixed(2),minY:+b.min.y.toFixed(3),face:face&&face.name};
 const s=new T.Scene(); s.background=new T.Color(0x2a1240); s.add(g, new T.HemisphereLight(0xffe8f0,0x5020a0,1.6)); for(const [c,x,y,z,p] of [[0xfff0e0,-2,3,4,2.4],[0x9cff10,3,2.4,-1.5,5],[0xff1090,-3,2,-1.5,5]]){const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);s.add(l)}
 const h=get('head').position, c=new T.PerspectiveCamera(28,300/450,.05,50);
 for(const j of [0,1]){ if(j&&face){ face.morphTargetInfluences[face.morphTargetDictionary.jawOpen]=.7; get('lidL').rotation.x=1.2; get('eyeR').rotation.y=.4 } const w=b.max.y-(j?h.y-.12:b.max.y*.38), d=w*1.12/2/Math.tan(.244); c.position.set(j?-d*.5:0,b.max.y-w/2,j?d*.86:d); c.lookAt(0,b.max.y-w/2,0); r.setViewport(i*300,j?0:450,300,450); r.setScissor(i*300,j?0:450,300,450); r.render(s,c) } }
window.done=res;</script>`;
const types = { '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, s) => { if (q.url === '/') { s.setHeader('content-type', 'text/html'); return s.end(html); } const f = path.join(root, path.normalize(q.url)); fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); }).listen(0);
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1500, height: 900 } });
p.on('console', m => m.type() === 'error' && console.log('console:', m.text())); p.on('pageerror', e => console.log('page error:', e.message));
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction('window.done', null, { timeout: 90000 }); const r = await p.evaluate('window.done'); console.log(JSON.stringify(r, null, 1)); if (out) await p.screenshot({ path: out });
await b.close(); srv.close(); process.exit(Object.values(r).some(x => x.errors.length || x.noColor.length) ? 1 : 0);
