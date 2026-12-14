// Build-time LOD: a lighter triangle list for a GLB model, reusing the model's own vertices.
//   node tools/assets/make-lod.mjs            writes public/assets/<name>.lod.txt for every model listed below
// The output is base64 of a Uint16Array: the index buffer of the simplified mesh. The game swaps it in for copies of
// the model that are far away or only cast a shadow (src/15_chairs.js). Vertices, UVs and the texture stay the same,
// so nothing else has to be stored. Re-run after replacing a model; the game falls back to the full mesh if the
// file is missing or does not match the model.
import { MeshoptSimplifier } from 'meshoptimizer';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ASSETS = fileURLToPath(new URL('../../public/assets', import.meta.url));
// keep about `ratio` of the triangles; give up before the shape moves by more than `error` (a fraction of its size)
const MODELS = [{ name: 'seat', ratio: 0.15, error: 0.05 }];

function readGlb(file) {
  const u8 = Buffer.from(readFileSync(file, 'utf8').trim(), 'base64');
  if (u8.readUInt32LE(0) !== 0x46546c67) throw new Error('not a GLB: ' + file);
  const jsonLen = u8.readUInt32LE(12), json = JSON.parse(u8.subarray(20, 20 + jsonLen).toString('utf8'));
  const bin = u8.subarray(20 + jsonLen + 8);
  const view = (accessorIndex, Type, size) => { // copies the accessor out; buffers may be interleaved (byteStride)
    const a = json.accessors[accessorIndex], bv = json.bufferViews[a.bufferView], el = Type.BYTES_PER_ELEMENT;
    const start = bin.byteOffset + (bv.byteOffset ?? 0) + (a.byteOffset ?? 0), stride = bv.byteStride || el * size;
    const dv = new DataView(bin.buffer), out = new Type(a.count * size), get = Type === Float32Array ? 'getFloat32' : 'getUint16';
    for (let i = 0; i < a.count; i++) for (let k = 0; k < size; k++) out[i * size + k] = dv[get](start + i * stride + k * el, true);
    return out;
  };
  if (json.meshes.length !== 1 || json.meshes[0].primitives.length !== 1) throw new Error('expected one mesh with one primitive');
  const prim = json.meshes[0].primitives[0], ia = json.accessors[prim.indices];
  if (ia.componentType !== 5123) throw new Error('expected 16-bit indices');
  return { indices: view(prim.indices, Uint16Array, 1), positions: view(prim.attributes.POSITION, Float32Array, 3) };
}

await MeshoptSimplifier.ready;
for (const m of MODELS) {
  const { indices, positions } = readGlb(join(ASSETS, m.name + '.glb.txt'));
  const target = Math.floor((indices.length / 3) * m.ratio) * 3;
  // The grid-based ("sloppy") simplifier: the edge-collapse one stalls at a third of the triangles on these models
  // (duplicated vertices and loose parts leave it almost nothing it is allowed to collapse).
  const [out, err] = MeshoptSimplifier.simplifySloppy(new Uint32Array(indices), positions, 3, null, target, m.error);
  const idx = Uint16Array.from(out);
  // first line: what it was made from, so the game can tell a stale file from a matching one
  const header = `lod1 ${positions.length / 3} ${indices.length} ${idx.length}`;
  writeFileSync(join(ASSETS, m.name + '.lod.txt'), header + '\n' + Buffer.from(idx.buffer, idx.byteOffset, idx.byteLength).toString('base64') + '\n');
  console.log(`${m.name}: ${indices.length / 3} → ${idx.length / 3} triangles (${((idx.length / indices.length) * 100).toFixed(1)}%), error ${err.toFixed(4)}, file ${(Buffer.byteLength(header) + Math.ceil(idx.byteLength / 3) * 4) / 1024 | 0} KB`);
}
