import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// The light version of a model (public/assets/<name>.lod.txt, made by tools/assets/make-lod.mjs) is only a shorter
// triangle list over the model's own vertices. If the model is replaced and the list is not regenerated, the game
// ignores it and silently goes back to drawing the full model everywhere: this test makes that visible.
const ASSETS = fileURLToPath(new URL('../../public/assets', import.meta.url));

function glbCounts(name: string): { verts: number; indices: number } {
  const u8 = Buffer.from(readFileSync(join(ASSETS, name + '.glb.txt'), 'utf8').trim(), 'base64');
  const json = JSON.parse(u8.subarray(20, 20 + u8.readUInt32LE(12)).toString('utf8')) as { meshes: { primitives: { indices: number; attributes: { POSITION: number } }[] }[]; accessors: { count: number }[] };
  const prim = json.meshes[0].primitives[0];
  return { verts: json.accessors[prim.attributes.POSITION].count, indices: json.accessors[prim.indices].count };
}

describe('model LOD files', () => {
  it('seat.lod.txt belongs to the current seat model and is a valid, much shorter triangle list', () => {
    const text = readFileSync(join(ASSETS, 'seat.lod.txt'), 'utf8'), nl = text.indexOf('\n');
    const [tag, verts, indices, lodIndices] = text.slice(0, nl).split(' ');
    const glb = glbCounts('seat');
    expect(tag).toBe('lod1');
    expect({ verts: +verts, indices: +indices }).toEqual(glb);
    const bytes = Buffer.from(text.slice(nl + 1).trim(), 'base64');
    const idx = new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);
    expect(idx.length).toBe(+lodIndices);
    expect(idx.length % 3).toBe(0);
    expect(idx.length).toBeGreaterThan(300); // still a recognisable shape
    expect(idx.length).toBeLessThan(glb.indices * 0.25); // and really lighter
    expect(Math.max(...idx)).toBeLessThan(glb.verts);
  });
});
