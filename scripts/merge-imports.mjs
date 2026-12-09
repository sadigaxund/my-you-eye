// Post-build step for tsup (see tsup.config.ts, references/bundle-size.md).
// esbuild's code splitting emits one `import { ... } from "react"` statement per
// source module, with renamed aliases (forwardRef42 ...). With react external the
// consumer's bundler keeps every statement, which was ~18 kB of repeated headers
// in a Button+Input bundle. Static imports are hoisted, so merging all named
// imports of one bare specifier into the first occurrence is semantics-preserving
// (aliases stay distinct bindings, `a as x, a as y` is valid ESM). Relative
// imports and default/namespace imports are left untouched (evaluation order).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const NAMED = /^import \{([^}]*)\} from "([^".][^"]*)";\n/gm;

export function mergeImports(src) {
  const bySpec = new Map();
  for (const m of src.matchAll(NAMED)) {
    const entry = bySpec.get(m[2]) ?? { names: new Set(), count: 0 };
    for (const n of m[1].split(",").map((s) => s.trim()).filter(Boolean)) entry.names.add(n);
    entry.count++;
    bySpec.set(m[2], entry);
  }
  const emitted = new Set();
  return src.replace(NAMED, (whole, _names, spec) => {
    const entry = bySpec.get(spec);
    if (entry.count < 2) return whole;
    if (emitted.has(spec)) return "";
    emitted.add(spec);
    return `import { ${[...entry.names].sort().join(", ")} } from "${spec}";\n`;
  });
}

export function mergeDistImports(dir) {
  for (const f of readdirSync(dir)) {
    if (!f.endsWith(".js")) continue;
    const p = path.join(dir, f);
    const before = readFileSync(p, "utf8");
    const after = mergeImports(before);
    if (after !== before) writeFileSync(p, after);
  }
}
