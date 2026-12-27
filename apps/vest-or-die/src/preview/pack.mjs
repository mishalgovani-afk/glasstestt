// Packs the game into four files for a private preview link: node src/preview/pack.mjs <outdir> (needs esbuild on NODE_PATH)
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const { build } = createRequire(process.env.NODE_PATH + '/x.js')('esbuild');
const app = new URL('../../', import.meta.url).pathname, out = process.argv[2]; mkdirSync(out, { recursive: true });
await build({ entryPoints: [app + 'js/main.js'], bundle: true, format: 'esm', outfile: join(out, 'app.js'), alias: { three: app + 'vendor/three/three.module.js' }, charset: 'utf8', logLevel: 'error' });

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = [...walk(app + 'assets'), ...walk(app + 'art')].map((p) => relative(app, p));
const first = (f) => /assets\/(logo|tower)\.|manifest\.json|sky-title/.test(f);
const pack = (list, name) => { // [uint32 header length][json {path:[offset,size]}][bytes]
  const idx = {}; let o = 0; const parts = list.map((f) => { const b = readFileSync(app + f); idx[f] = [o, b.length]; o += b.length; return b; });
  const h = Buffer.from(JSON.stringify(idx)), n = Buffer.alloc(4); n.writeUInt32LE(h.length); writeFileSync(join(out, name), Buffer.concat([n, h, ...parts])); return list;
};
const a = pack(files.filter(first), 'title.bin'), b = pack(files.filter((f) => !first(f)), 'game.bin');

let css = readFileSync(app + 'styles.css', 'utf8').replace(/url\(["']?([^"')]+\.woff2)["']?\)/g, (_, u) => `url(data:font/woff2;base64,${readFileSync(join(app, u)).toString('base64')})`);
const shim = `
const SETS = [${JSON.stringify(a)}, ${JSON.stringify(b)}], TYPES = { glb: 'model/gltf-binary', webp: 'image/webp', png: 'image/png', mp3: 'audio/mpeg', json: 'application/json' };
const real = window.fetch.bind(window), packs = [], blobs = new Map(), mk = URL.createObjectURL.bind(URL);
URL.createObjectURL = (o) => { const u = mk(o); if (o instanceof Blob) blobs.set(u, o); return u; };
const load = (i) => packs[i] ||= real(['./title.bin', './game.bin'][i]).then(async (r) => { if (!r.ok) throw new Error('pack ' + r.status); const d = await r.arrayBuffer(), n = new DataView(d).getUint32(0, true), x = JSON.parse(new TextDecoder().decode(new Uint8Array(d, 4, n))); return { d, x, base: 4 + n }; });
const find = (url) => { const u = decodeURI(String(url).split('?')[0]); for (let i = 0; i < 2; i++) { const k = SETS[i].find((f) => u.endsWith('/' + f)); if (k) return [i, k]; } };
const bytes = async ([i, k]) => { const p = await load(i), [o, n] = p.x[k]; return new Blob([new Uint8Array(p.d, p.base + o, n)], { type: TYPES[k.split('.').pop()] }); };
window.fetch = async (req, opt) => { const url = req?.url || req; if (blobs.has(String(url))) return new Response(blobs.get(String(url))); const hit = find(url); return hit ? new Response(await bytes(hit)) : real(req, opt); };
const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(v) { const hit = find(v); if (hit) bytes(hit).then((b) => src.set.call(this, mk(b))); else src.set.call(this, v); } });
load(0).then(() => setTimeout(() => load(1), 1500));`;
writeFileSync(join(out, 'index.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Vest or Die</title>
<meta name="claude:search" content="Vest or Die is a satirical 3D cartoon game about climbing the corporate ladder. The player watches a three-minute opening film, then works a night in the mailroom: sorting post with swipes, packing a bag, buying and selling odd things, making choices, and trading shares, calls and puts on a phone while the market moves live. Acid sunset colours, melting gold logo, puppet-like office characters. Also: office satire, stock trading game, choices-matter story.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#1a0b2e">
<style>${css}</style></head>
<body><canvas id="gl" aria-hidden="true"></canvas><div id="ui"></div>
<script>{${shim}}</script><script type="module" src="./app.js"></script></body></html>`);
for (const f of readdirSync(out)) console.log(f, (statSync(join(out, f)).size / 1e6).toFixed(2), 'MB');
