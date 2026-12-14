// Build-time: turns the two full-detail people models (hundreds of thousands of triangles, huge textures) into the
// light ones the city's residents use: ~900 triangles, colours stored per vertex, cut into head / torso / arms / legs so the
// game can swing the limbs (src/12_npc.js).   node tools/assets/make-people.mjs <man.glb> <woman.glb>
// Output: public/assets/npc-a.txt, npc-b.txt (JSON; each part's vertex data as base64).
import { MeshoptSimplifier } from 'meshoptimizer';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ASSETS = fileURLToPath(new URL('../../public/assets', import.meta.url));
const H = 1.75, TRIS = 900, ARM_X = Number(process.env.ARM_X || 0.17);
export const PIVOT = { head: [0, 1.57, 0], torso: [0, 0, 0], legL: [-0.09, 0.84, 0], legR: [0.09, 0.84, 0], armL: [-0.2, 1.42, 0], armR: [0.2, 1.42, 0] };
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');

function readGlb(file) {
  const u8 = readFileSync(file), jsonLen = u8.readUInt32LE(12), json = JSON.parse(u8.subarray(20, 20 + jsonLen).toString('utf8')), bin = u8.subarray(20 + jsonLen + 8);
  const acc = (i, size) => {
    const a = json.accessors[i], bv = json.bufferViews[a.bufferView], T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType], el = T.BYTES_PER_ELEMENT;
    const start = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0), stride = bv.byteStride || el * size, out = new T(a.count * size);
    const get = { 5126: 'readFloatLE', 5125: 'readUInt32LE', 5123: 'readUInt16LE' }[a.componentType];
    for (let k = 0; k < a.count; k++) for (let c = 0; c < size; c++) out[k * size + c] = bin[get](start + k * stride + c * el);
    return out;
  };
  const p = json.meshes[0].primitives[0], mat = json.materials[p.material], img = json.images[json.textures[mat.pbrMetallicRoughness.baseColorTexture.index].source], bv = json.bufferViews[img.bufferView];
  return { pos: acc(p.attributes.POSITION, 3), nor: acc(p.attributes.NORMAL, 3), uv: acc(p.attributes.TEXCOORD_0, 2), idx: Uint32Array.from(acc(p.indices, 1)), jpg: bin.subarray(bv.byteOffset ?? 0, (bv.byteOffset ?? 0) + bv.byteLength) };
}

await MeshoptSimplifier.ready;
const tmp = mkdtempSync(join(tmpdir(), 'people-'));
[process.argv[2], process.argv[3]].forEach((file, k) => {
  const m = readGlb(file), name = 'npc-' + 'ab'[k];
  const [idx] = MeshoptSimplifier.simplifySloppy(m.idx, m.pos, 3, null, TRIS * 3, 0.08);
  // size and place: feet on the ground, 1.75 m tall, centred
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < m.pos.length; i += 3) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], m.pos[i + c]); hi[c] = Math.max(hi[c], m.pos[i + c]); }
  const s = H / (hi[1] - lo[1]), P = (v, c) => (m.pos[v * 3 + c] - (c === 1 ? lo[1] : (lo[c] + hi[c]) / 2)) * s;
  const parts = {}; for (const n in PIVOT) parts[n] = { map: new Map(), p: [], n: [], uv: [], i: [] };
  for (let t = 0; t < idx.length; t += 3) {
    const v = [idx[t], idx[t + 1], idx[t + 2]], cx = (P(v[0], 0) + P(v[1], 0) + P(v[2], 0)) / 3, cy = (P(v[0], 1) + P(v[1], 1) + P(v[2], 1)) / 3;
    const which = cy > 0.87 * H ? 'head' : cy < 0.47 * H ? (cx < 0 ? 'legL' : 'legR') : (Math.abs(cx) > ARM_X && cy < 0.83 * H) ? (cx < 0 ? 'armL' : 'armR') : 'torso';
    const q = parts[which], pv = PIVOT[which];
    for (const vi of v) {
      if (!q.map.has(vi)) { q.map.set(vi, q.p.length / 3); q.p.push(P(vi, 0) - pv[0], P(vi, 1) - pv[1], P(vi, 2) - pv[2]); q.n.push(m.nor[vi * 3], m.nor[vi * 3 + 1], m.nor[vi * 3 + 2]); q.uv.push(m.uv[vi * 2], m.uv[vi * 2 + 1]); }
      q.i.push(q.map.get(vi));
    }
  }
  // Colour: with this few triangles the texture cannot be mapped any more (one triangle spans several patches of the
  // texture sheet), so each vertex takes the texture's colour at its own spot instead.
  const raw = join(tmp, name + '.jpg'), uvs = join(tmp, name + '.uv.json'), cols = join(tmp, name + '.col.json'); writeFileSync(raw, m.jpg);
  writeFileSync(uvs, JSON.stringify(Object.fromEntries(Object.entries(parts).map(([n, q]) => [n, q.uv]))));
  execFileSync('python3', ['-c', `
import json
from PIL import Image, ImageFilter
im = Image.open(${JSON.stringify(raw)}).convert('RGB').resize((512, 512), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2)); px = im.load()
uv = json.load(open(${JSON.stringify(uvs)})); out = {}
for n, a in uv.items():
    c = []
    for k in range(0, len(a), 2):
        r, g, b = px[min(511, max(0, int(a[k] % 1.0 * 512))), min(511, max(0, int(a[k + 1] % 1.0 * 512)))]
        c += [r, g, b]
    out[n] = c
json.dump(out, open(${JSON.stringify(cols)}, 'w'))
`]);
  const col = JSON.parse(readFileSync(cols, 'utf8'));
  const out = { pivot: PIVOT, parts: {} };
  for (const n in parts) { const q = parts[n]; out.parts[n] = { p: b64(new Float32Array(q.p)), n: b64(new Float32Array(q.n)), c: b64(new Uint8Array(col[n])), i: b64(new Uint16Array(q.i)) }; }
  const text = JSON.stringify(out); writeFileSync(join(ASSETS, name + '.txt'), text);
  console.log(name, `${m.idx.length / 3} → ${idx.length / 3} triangles`, Object.entries(parts).map(([n, q]) => `${n}:${q.i.length / 3}`).join(' '), `${(text.length / 1024).toFixed(0)} KB`);
});
