// Size budget for the published package (#77).
//
// Bundles a consumer that imports only `Button` and `Input` from the BUILT
// dist (run it after `npm run build:lib`) and fails when
//   - the minified entry chunk exceeds BUDGET_BYTES, or
//   - DOMPurify (marker string below) is in it, i.e. a component's heavy
//     dependency leaked into the static import graph again.
// react, react-dom and react/jsx-runtime are external (they are peers).
// Dynamic import() targets are split into their own chunks and not counted,
// which is the point: they are not loaded by an app that never needs them.
// Method + history: references/bundle-size.md
import { build } from "esbuild";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUDGET_BYTES = 60_000; // 59 -> 60 kB (owner approved 2026-12-02): Button additions #131/#132/#140/#141 plus shared-chunk overhead from the new components; see references/bundle-size.md
const FORBIDDEN = ["TRUSTED_TYPES_POLICY"];

if (!existsSync(path.join(root, "dist/index.js"))) {
  console.error("check-bundle-size: dist/index.js missing — run `npm run build:lib` first");
  process.exit(1);
}

const result = await build({
  stdin: { contents: 'import { Button, Input } from "./dist/index.js"; console.log(Button, Input);', resolveDir: root, sourcefile: "consumer.js" },
  bundle: true,
  splitting: true,
  format: "esm",
  outdir: path.join(root, "node_modules/.tmp/bundle-size"),
  write: false,
  minify: true,
  treeShaking: true,
  external: ["react", "react-dom", "react/jsx-runtime"],
  logLevel: "error",
});

const entry = result.outputFiles.find((f) => f.path.endsWith("stdin.js")) ?? result.outputFiles[0];
const size = entry.contents.byteLength;
const leaked = FORBIDDEN.filter((s) => entry.text.includes(s));
console.log(`check-bundle-size: Button+Input = ${(size / 1000).toFixed(1)} kB minified (budget ${(BUDGET_BYTES / 1000).toFixed(1)} kB)`);

let failed = false;
if (size > BUDGET_BYTES) {
  console.error(`  over budget by ${((size - BUDGET_BYTES) / 1000).toFixed(1)} kB — something is no longer tree-shakeable (see references/bundle-size.md)`);
  failed = true;
}
if (leaked.length) {
  console.error(`  forbidden code in a Button+Input bundle: ${leaked.join(", ")}`);
  failed = true;
}
process.exit(failed ? 1 : 0);
