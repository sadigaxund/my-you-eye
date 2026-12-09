// Post-build step for tsup (see tsup.config.ts, references/bundle-size.md).
// esbuild's code splitting emits one `import { forwardRef as forwardRef42 } from "react"`
// per source module, each with a fresh alias. With react external a consumer's
// bundler keeps every statement and every alias (~18 kB in a Button+Input bundle).
// This rewrites each emitted file so every bare specifier is imported ONCE, each
// imported name under ONE local binding:
//  - static imports are hoisted, so moving them into the first occurrence is safe;
//  - all aliases of one export are the same binding, so renaming them to the first
//    alias is safe: dist files are unminified and esbuild never lets a nested scope
//    reuse a top-level name, so the canonical name cannot be shadowed anywhere;
//  - relative imports, default/namespace imports and exports are left untouched.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

export function mergeImports(src, file = "x.js") {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const bySpec = new Map(); // spec -> { decls, names: Map<imported, {canon, locals:Set}> }
  for (const st of sf.statements) {
    if (!ts.isImportDeclaration(st) || !ts.isStringLiteral(st.moduleSpecifier)) continue;
    const spec = st.moduleSpecifier.text;
    const c = st.importClause;
    if (spec.startsWith(".") || !c || c.isTypeOnly || c.name || !c.namedBindings || !ts.isNamedImports(c.namedBindings)) continue;
    if (st.attributes) continue;
    const entry = bySpec.get(spec) ?? { decls: [], names: new Map() };
    entry.decls.push(st);
    for (const el of c.namedBindings.elements) {
      if (el.isTypeOnly) throw new Error(`merge-imports: type-only specifier in ${file}`);
      const imported = (el.propertyName ?? el.name).text;
      const n = entry.names.get(imported) ?? { canon: el.name.text, locals: new Set() };
      n.locals.add(el.name.text);
      entry.names.set(imported, n);
    }
    bySpec.set(spec, entry);
  }
  const rename = new Map(); // alias -> canonical
  const edits = [];
  for (const [spec, entry] of bySpec) {
    for (const n of entry.names.values()) for (const l of n.locals) if (l !== n.canon) rename.set(l, n.canon);
    const specs = [...entry.names].map(([imp, n]) => (imp === n.canon ? imp : `${imp} as ${n.canon}`));
    entry.decls.forEach((d, i) => {
      edits.push({
        start: d.getStart(sf),
        end: d.getEnd() + (src[d.getEnd()] === "\n" ? 1 : 0),
        text: i === 0 ? `import { ${specs.join(", ")} } from "${spec}";\n` : "",
      });
    });
  }
  if (rename.size) {
    const skip = new Set();
    const walk = (node) => {
      if (ts.isImportDeclaration(node)) return;
      if (ts.isIdentifier(node) && rename.has(node.text)) {
        const p = node.parent;
        const isName =
          (ts.isPropertyAccessExpression(p) && p.name === node) ||
          (ts.isPropertyAssignment(p) && p.name === node) ||
          ((ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p)) && p.name === node) ||
          (ts.isBindingElement(p) && p.propertyName === node);
        if (ts.isShorthandPropertyAssignment(p)) edits.push({ start: node.getStart(sf), end: node.getEnd(), text: `${node.text}: ${rename.get(node.text)}` });
        else if (ts.isExportSpecifier(p)) throw new Error(`merge-imports: ${node.text} is re-exported in ${file}`);
        else if (!isName) edits.push({ start: node.getStart(sf), end: node.getEnd(), text: rename.get(node.text) });
      }
      ts.forEachChild(node, walk);
    };
    walk(sf);
  }
  edits.sort((a, b) => b.start - a.start);
  let out = src;
  for (const e of edits) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}

export function mergeDistImports(dir) {
  for (const f of readdirSync(dir)) {
    if (!f.endsWith(".js")) continue;
    const p = path.join(dir, f);
    const before = readFileSync(p, "utf8");
    const after = mergeImports(before, f);
    if (after !== before) writeFileSync(p, after);
  }
}
