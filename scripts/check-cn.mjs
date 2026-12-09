// cn() must never drop a class because a custom utility looks like a built-in one (2026.12.3).
//
// tailwind-merge groups classes by prefix: an unknown `text-<word>` is filed as a text COLOUR, so
// cn("text-muted text-wrap-prose") silently dropped `text-muted` and SettingsRow descriptions lost
// their muted colour. Every `@utility` declared in src/styles/globals.css is checked here next to a
// colour, a size, a background and a spacing class: the merge must keep both sides. A new utility
// that collides fails validate until it gets its own class group in src/lib/cn.ts.
// Runs against the BUILT dist (after build:lib), i.e. the cn consumers actually get.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { cn } = await import(path.join(root, "dist/index.js"));
const css = readFileSync(path.join(root, "src/styles/globals.css"), "utf8");
const utilities = [...css.matchAll(/@utility\s+([a-z][\w-]*)\s*\{/g)].map((m) => m[1]);
const partners = ["text-muted", "text-sm", "bg-surface", "p-2", "border-border", "rounded-ui"];

const failures = [];
for (const u of utilities) {
  for (const p of partners) {
    const out = cn(p, u).split(" ");
    if (!out.includes(p) || !out.includes(u)) failures.push(`cn("${p} ${u}") -> "${out.join(" ")}"`);
  }
}
if (failures.length) {
  console.error("check-cn: a custom utility makes tailwind-merge drop another class (add a class group in src/lib/cn.ts):");
  for (const f of failures) console.error("  " + f);
  process.exit(1);
}
console.log(`check-cn: ${utilities.length} custom utilities x ${partners.length} partner classes merge cleanly`);
