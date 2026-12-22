// Where things sit (AGENTS.md §3a.12), measured from pixels. Run by hand, beside `npm run validate`:
//
//   node scripts/check-placement.mjs [url] [--fonts=sans,serif,plus-jakarta] [--face=Inter=inter.woff2]
//                                        [--only=Input] [--theme=glass] [--dark]
//
// Opens scripts/placement/index.html (from `url`, a running dev server, or one it starts itself) at
// device scale 1, 1.25, 1.5, 2 and 3 and at a 16 and a 24px root font. Text is read from two
// screenshots, with and without it; knobs and track ends from element boxes and screenshots.
// Tolerance 0.7px (tracks: 1px), plus one device pixel at a fractional scale.
//
// Needs Playwright with its Chromium, which is deliberately not a dependency of this package:
// make it resolvable, or set PLAYWRIGHT_PATH to its `index.mjs`. Exit 0 pass, 1 fail, 2 no Playwright.
import { readFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { measure } from "./placement/measure.mjs";

const args = process.argv.slice(2);
const flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const url = args.find((a) => !a.startsWith("--"));
const fonts = (flag("fonts") ?? "sans").split(",");
// The default stacks start with Inter and JetBrains Mono, which the package does not ship:
// `--face="Inter=inter.woff2"` (repeatable) measures with them.
const faces = args.filter((a) => a.startsWith("--face=")).map((a) => {
  const [, family, file] = a.split("=");
  return [family, readFileSync(file).toString("base64")];
});

async function loadPlaywright() {
  for (const from of ["playwright", process.env.PLAYWRIGHT_PATH && pathToFileURL(process.env.PLAYWRIGHT_PATH).href]) {
    if (!from) continue;
    try {
      const mod = await import(from);
      return mod.chromium ?? mod.default.chromium;
    } catch {
      // try the next place
    }
  }
  return null;
}

const chromium = await loadPlaywright();
if (!chromium) {
  console.error(
    "check-placement: Playwright not found, nothing was measured.\n" +
      "  PLAYWRIGHT_PATH=/path/to/node_modules/playwright/index.mjs node scripts/check-placement.mjs",
  );
  process.exit(2);
}

let server;
let base = url?.replace(/\/$/, "");
if (!base) {
  const { createServer } = await import("vite");
  // No watcher: an edit elsewhere in the tree must not reload a page that is being measured.
  server = await createServer({ server: { hmr: false, watch: null }, root: fileURLToPath(new URL("..", import.meta.url)), base: "/", logLevel: "error" });
  await server.listen(0);
  base = server.resolvedUrls.local[0].replace(/\/$/, "");
}

const SCALES = [1, 1.25, 1.5, 2, 3];
const ROOTS = [16, 24];
const browser = await chromium.launch();
let failed = false;
try {
  for (const font of fonts) {
    const runs = ROOTS.flatMap((root) => SCALES.map((scale) => ({ root, scale })));
    const results = new Array(runs.length);
    let next = 0;
    await Promise.all(
      [0, 1, 2].map(async () => {
        while (next < runs.length) {
          const i = next++;
          const params = new URLSearchParams({ root: runs[i].root, ...(font !== "sans" && { font }), ...(flag("theme") && { theme: flag("theme") }), ...(args.includes("--dark") && { dark: "" }) });
          results[i] = await measure(browser, `${base}/scripts/placement/index.html?${params}`, runs[i].scale, faces);
        }
      }),
    );
    const names = results[0].map((r) => r.name);
    const only = new RegExp(flag("only") ?? "", "i");
    const head = runs.map((r) => `${r.scale}x/${r.root}`);
    console.log(`\nfont: ${font} (px off; ! = out of tolerance)`);
    console.log(["control".padEnd(24), ...head.map((h) => h.padStart(9))].join(""));
    for (const [n, name] of names.entries()) {
      if (!only.test(name)) continue;
      const cells = results.map((rows) => {
        const r = rows[n];
        if (!r.ok) failed = true;
        return `${r.value}${r.ok ? " " : "!"}`.padStart(9);
      });
      console.log([name.padEnd(24), ...cells].join(""));
    }
    if (!names.length) failed = true;
  }
} finally {
  await browser.close();
  await server?.close();
}
console.log(failed ? "\n❌ Placement check failed" : "\n✅ Everything sits within tolerance");
process.exit(failed ? 1 : 0);
