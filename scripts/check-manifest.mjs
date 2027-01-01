// The manifest is all an agent in a consuming app may go by (#283), so it must
// name every value the package exports and describe every prop this repo
// declares. Built in memory from the sources: a stale file cannot pass it.
//
// There is deliberately no allow list: write the JSDoc instead.
import { buildComponents, ROOT } from "./gen-manifest.build.mjs";
import { readEntries } from "./gen-manifest.types.mjs";

const { components, exports, undocumented } = buildComponents();

const named = new Set(exports.map((e) => e.name));
for (const c of components) {
  named.add(c.name);
  for (const part of c.parts ?? []) named.add(part.name);
}
// Compare against what the entries export, so a bug in the merge cannot hide a value.
const missing = readEntries(ROOT).values.filter((v) => !named.has(v.name));

if (missing.length) {
  console.error(`❌ check-manifest: ${missing.length} exported value(s) missing from the manifest:`);
  for (const v of missing) console.error(`  ${v.file}  ${v.name}  (${v.entry})`);
}
if (undocumented.length) {
  console.error(`❌ check-manifest: ${undocumented.length} prop(s) without a description (add a JSDoc comment):`);
  for (const u of undocumented) console.error(`  ${u.file}  ${u.component}  ${u.prop}${u.at ? `  <- ${u.at}` : ""}`);
  const places = new Set(undocumented.map((u) => u.at ?? `${u.component}.${u.prop}`));
  console.error(`${undocumented.length} entries, ${places.size} declarations to document.`);
}
if (missing.length || undocumented.length) process.exit(1);
console.log(`✅ check-manifest: every export is listed (${named.size} names) and every prop is described.`);
