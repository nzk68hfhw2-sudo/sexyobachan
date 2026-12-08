// One-shot conversion of the legacy files (one shared scope) into real ES modules, without changing what runs or in
// which order. For every file it adds:
//   - `import './<previous file>'` as the first import: the chain keeps the original load order even though the
//     files import each other in circles (a module's first import is always loaded before the module itself);
//   - `export` on each top-level declaration another file uses, and `import { ... }` for each name it uses;
//   - for a variable that another file assigns (an imported name is read-only): `export function setX(v)` next to the
//     declaration, and `X = v` / `X += v` in the other files becomes `setX(v)` / `setX(X + (v))`.
//   node tools/modules/convert.mjs --dry   show what would change      node tools/modules/convert.mjs   rewrite src/
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { analyze } from './analyze.mjs';

const SRC = fileURLToPath(new URL('../../src', import.meta.url)), DRY = process.argv.includes('--dry');
const { files, decls, uses } = analyze();
const cross = uses.filter((u) => u.from !== u.in);
const written = [...new Set(cross.filter((u) => u.write).map((u) => u.name))];
const setter = (n) => 'set' + n[0].toUpperCase() + n.slice(1);
for (const n of written) { if (decls[setter(n)]) throw new Error(`setter name ${setter(n)} is already taken`); if (decls[n].kind !== 'let') throw new Error(`${n} is written from another file but is not a let`); }
const bad = cross.filter((u) => u.write && !['assign', 'compound'].includes(u.write.how));
if (bad.length) throw new Error('cross-file writes this tool cannot rewrite: ' + bad.map((u) => `${u.in}: ${u.name} (${u.write.how})`).join(', '));

let totalExports = 0, totalImports = 0, totalWrites = 0;
for (const [i, f] of files.entries()) {
  const text = readFileSync(join(SRC, f), 'utf8'), edits = []; // { pos, del, ins }
  // exports
  const mine = Object.entries(decls).filter(([, d]) => d.file === f && d.kind !== 'import').map(([n]) => n);
  const exported = mine.filter((n) => cross.some((u) => u.name === n));
  for (const pos of new Set(exported.map((n) => decls[n].stmtStart))) edits.push({ pos, del: 0, ins: 'export ' });
  for (const n of written.filter((w) => decls[w].file === f)) edits.push({ pos: decls[n].stmtEnd, del: 0, ins: `\nexport function ${setter(n)}(v) { return (${n} = v); } // ${n} is assigned from other files` });
  // writes to names of other files
  const here = cross.filter((u) => u.in === f), needs = new Map(); // file → names to import
  const need = (file, name) => { if (!needs.has(file)) needs.set(file, new Set()); needs.get(file).add(name); };
  const libs = new Set();
  for (const u of here) {
    const d = decls[u.name];
    if (d.kind === 'import') { libs.add(d.stmtText); continue; }
    if (!u.write) { need(d.file, u.name); continue; }
    const w = u.write; totalWrites++; need(d.file, setter(u.name));
    if (w.how === 'assign') edits.push({ pos: w.start, del: w.rhsStart - w.start, ins: `${setter(u.name)}(` });
    else { edits.push({ pos: w.start, del: w.rhsStart - w.start, ins: `${setter(u.name)}(${u.name} ${w.op} (` }); need(d.file, u.name); }
    edits.push({ pos: w.end, del: 0, ins: w.how === 'assign' ? ')' : '))' });
  }
  // imports, after the file's leading comment lines
  const lines = [];
  if (i > 0) lines.push(`import './${files[i - 1]}'; // load order: the previous file first`);
  for (const l of libs) lines.push(l);
  for (const file of files) if (needs.has(file)) lines.push(`import { ${[...needs.get(file)].sort().join(', ')} } from './${file}';`);
  let at = 0; for (const m of text.matchAll(/^(\/\/.*|\s*)\n/gm)) { if (m.index !== at) break; at = m.index + m[0].length; }
  if (lines.length) edits.unshift({ pos: at, del: 0, ins: lines.join('\n') + '\n' }); // first, so it lands before an `export` added at the same spot
  totalExports += exported.length; totalImports += [...needs.values()].reduce((s, v) => s + v.size, 0);

  // apply from the end; edits at the same position keep their order
  let out = text;
  edits.map((e, k) => ({ ...e, k })).sort((a, b) => b.pos - a.pos || b.k - a.k).forEach((e) => { out = out.slice(0, e.pos) + e.ins + out.slice(e.pos + e.del); });
  console.log(`${f.padEnd(22)} exports ${String(exported.length).padStart(3)}  imports ${String([...needs.values()].reduce((s, v) => s + v.size, 0)).padStart(3)} from ${String(needs.size).padStart(2)} files`);
  if (!DRY) writeFileSync(join(SRC, f), out);
}
console.log(`total: exports ${totalExports}, imported names ${totalImports}, rewritten assignments ${totalWrites}, setters ${written.length}${DRY ? ' (dry run: nothing written)' : ''}`);
