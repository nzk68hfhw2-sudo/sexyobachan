// Facts about the legacy files' shared scope, for the conversion to real modules:
// which top-level names each file declares, which other files read or write them, and whether the use runs
// while the file is being loaded (top level) or later (inside a function).
//   node tools/modules/analyze.mjs           summary
//   node tools/modules/analyze.mjs --json    everything, as JSON (used by the conversion tool)
import ts from 'typescript';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));
export function legacyFiles() { return ['main.js', ...readdirSync(SRC).filter((f) => /^\d\d_.*\.js$/.test(f)).sort()]; }

export function analyze() {
  const files = legacyFiles(), parts = []; let text = '';
  for (const f of files) { const src = readFileSync(join(SRC, f), 'utf8') + '\n'; parts.push({ file: f, start: text.length, end: text.length + src.length }); text += src; }
  const partAt = (pos) => parts.find((p) => pos >= p.start && pos < p.end), fileAt = (pos) => partAt(pos).file;
  const rel = (pos) => pos - partAt(pos).start; // offset inside its own file
  const NAME = '/legacy.js';
  const host = ts.createCompilerHost({ allowJs: true }), read = host.getSourceFile.bind(host);
  host.getSourceFile = (n, v) => (n === NAME ? ts.createSourceFile(n, text, v, true, ts.ScriptKind.JS) : read(n, v));
  host.fileExists = (n) => n === NAME || ts.sys.fileExists(n); host.readFile = (n) => (n === NAME ? text : ts.sys.readFile(n));
  const program = ts.createProgram([NAME], { allowJs: true, checkJs: false, noEmit: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, types: [], noResolve: true }, host);
  const sf = program.getSourceFile(NAME), checker = program.getTypeChecker();

  // top-level declarations
  const decls = new Map(); // name → { file, kind }
  let stmt = null; // the top-level statement being read
  const add = (id, kind) => decls.set(id.text, { file: fileAt(id.getStart()), kind, symbol: checker.getSymbolAtLocation(id), stmtStart: rel(stmt.getStart()), stmtEnd: rel(stmt.getEnd()), stmtText: kind === 'import' ? stmt.getText() : undefined });
  const bind = (n, kind) => { if (ts.isIdentifier(n)) add(n, kind); else for (const e of n.elements) if (!ts.isOmittedExpression(e)) bind(e.name, kind); };
  for (const st of sf.statements) {
    stmt = st;
    if (ts.isVariableStatement(st)) { const kind = st.declarationList.flags & ts.NodeFlags.Const ? 'const' : st.declarationList.flags & ts.NodeFlags.Let ? 'let' : 'var'; for (const d of st.declarationList.declarations) bind(d.name, kind); }
    else if (ts.isFunctionDeclaration(st) && st.name) add(st.name, 'function');
    else if (ts.isClassDeclaration(st) && st.name) add(st.name, 'class');
    else if (ts.isImportDeclaration(st) && st.importClause) {
      const c = st.importClause; if (c.name) add(c.name, 'import');
      if (c.namedBindings) { if (ts.isNamespaceImport(c.namedBindings)) add(c.namedBindings.name, 'import'); else for (const e of c.namedBindings.elements) add(e.name, 'import'); }
    }
  }
  const bySymbol = new Map([...decls].map(([name, d]) => [d.symbol, name]));

  // How a name is written, with the positions a rewrite needs (offsets inside the file). `unused`: the value of the expression is thrown away.
  const unusedValue = (e) => { const p = e.parent; return ts.isExpressionStatement(p) || (ts.isForStatement(p) && (p.incrementor === e || p.initializer === e)) || (ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.CommaToken && (p.left === e || unusedValue(p))); };
  const isWrite = (id) => {
    const p = id.parent;
    if (ts.isBinaryExpression(p) && p.left === id && p.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && p.operatorToken.kind <= ts.SyntaxKind.LastAssignment)
      return { how: p.operatorToken.kind === ts.SyntaxKind.EqualsToken ? 'assign' : 'compound', op: p.operatorToken.getText().slice(0, -1), start: rel(p.getStart()), rhsStart: rel(p.right.getStart()), end: rel(p.getEnd()) };
    if ((ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) && (p.operator === ts.SyntaxKind.PlusPlusToken || p.operator === ts.SyntaxKind.MinusMinusToken))
      return { how: ts.isPrefixUnaryExpression(p) ? 'prefix' : 'postfix', op: p.operator === ts.SyntaxKind.PlusPlusToken ? '+' : '-', start: rel(p.getStart()), end: rel(p.getEnd()), unused: unusedValue(p) };
    // destructuring targets: [a, b] = ...  /  ({ a } = ...)
    let n = id; while (n.parent && (ts.isArrayLiteralExpression(n.parent) || ts.isObjectLiteralExpression(n.parent) || ts.isShorthandPropertyAssignment(n.parent) || (ts.isPropertyAssignment(n.parent) && n.parent.initializer === n) || ts.isSpreadElement(n.parent))) n = n.parent;
    return n !== id && ts.isBinaryExpression(n.parent) && n.parent.left === n && n.parent.operatorToken.kind === ts.SyntaxKind.EqualsToken ? { how: 'destructure', start: rel(n.parent.getStart()), end: rel(n.parent.getEnd()) } : false;
  };
  const inFunction = (n) => { for (let p = n.parent; p; p = p.parent) if (ts.isFunctionLike(p)) return true; return false; };

  const uses = []; // { name, from (declaring file), in (using file), write, load (runs while the file loads) }
  const visit = (n) => {
    if (ts.isIdentifier(n)) {
      const p = n.parent;
      const skip = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || (ts.isMethodDeclaration(p) && p.name === n) || ts.isImportSpecifier(p) || (ts.isBindingElement(p) && p.propertyName === n) || ts.isLabeledStatement(p) || ts.isBreakOrContinueStatement(p);
      if (!skip) {
        const sym = ts.isShorthandPropertyAssignment(p) ? checker.getShorthandAssignmentValueSymbol(p) : checker.getSymbolAtLocation(n);
        const name = sym && bySymbol.get(sym);
        if (name) { const d = decls.get(name), here = fileAt(n.getStart()); if (!(d.symbol.declarations ?? []).some((dn) => dn === p || dn === n)) uses.push({ name, from: d.file, in: here, write: isWrite(n), load: !inFunction(n), pos: n.getStart() - parts.find((q) => q.file === here).start }); }
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return { files, decls: Object.fromEntries([...decls].map(([n, d]) => [n, { file: d.file, kind: d.kind, stmtStart: d.stmtStart, stmtEnd: d.stmtEnd, stmtText: d.stmtText }])), uses };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { files, decls, uses } = analyze();
  if (process.argv.includes('--json')) { console.log(JSON.stringify({ files, decls, uses })); process.exit(0); }
  const order = new Map(files.map((f, i) => [f, i])), cross = uses.filter((u) => u.from !== u.in);
  const names = (list) => [...new Set(list.map((u) => u.name))];
  console.log(`files ${files.length}, top-level names ${Object.keys(decls).length}, names used from another file ${names(cross).length}, cross-file uses ${cross.length}`);
  const back = cross.filter((u) => order.get(u.from) > order.get(u.in));
  console.log(`uses of a name declared in a LATER file: ${back.length} (names ${names(back).length}); of those, running while the file loads: ${back.filter((u) => u.load).length}`);
  for (const u of back.filter((x) => x.load)) console.log(`  load-time use of a later name: ${u.in} uses ${u.name} (${decls[u.name].kind}, ${u.from})`);
  const writes = cross.filter((u) => u.write);
  console.log(`names written from another file: ${names(writes).length}`);
  for (const n of names(writes)) console.log(`  ${n} (${decls[n].kind}, ${decls[n].file}) ← ${[...new Set(writes.filter((u) => u.name === n).map((u) => u.in))].join(', ')}`);
  console.log('per file: declares / used elsewhere / uses from other files');
  for (const f of files) { const mine = Object.entries(decls).filter(([, d]) => d.file === f).map(([n]) => n); console.log(`  ${f.padEnd(22)} ${String(mine.length).padStart(4)} / ${String(mine.filter((n) => cross.some((u) => u.name === n)).length).padStart(4)} / ${String(names(cross.filter((u) => u.in === f)).length).padStart(4)}`); }
}
