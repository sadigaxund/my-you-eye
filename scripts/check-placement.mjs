// Where things sit (AGENTS.md §3a.12), measured from pixels. Run by hand, beside `npm run validate`:
//
//   node scripts/check-placement.mjs [url] [--fonts=sans,serif,plus-jakarta] [--face=Inter=inter.woff2]
//                                        [--only=Input] [--theme=glass] [--dark]
//   node scripts/check-placement.mjs --auto [url] [--only=tree] [--record]
//
// `--auto` (#275) lists nothing by hand: it finds every single-line label beside an icon or control on
// the showcase pages (scripts/placement/auto.mjs) and fails when the middle of its capitals is more than
// 0.5px off, on average over 100, 125, 150 and 200%. Labels that stay off are in auto.known.json with
// their value and fail only when new or worse; `--record` rewrites that file. It takes several minutes.
//
// Opens scripts/placement/index.html (from `url`, a running dev server, or one it starts itself) at
// device scale 1, 1.25, 1.5, 2 and 3 and at a 16 and a 24px root font. Text is read from two
// screenshots, with and without it; knobs and track ends from element boxes and screenshots.
// Tolerance 0.7px (tracks: 1px), plus one device pixel at a fractional scale.
//
// KNOWN below lists cells that are off and stay so (#225): the browser moves letters by whole device
// pixels, so one --field-text-lift cannot be right at every field and root size. Such a cell passes
// only while it is no worse than recorded (+0.02) and is printed with `~`; once it is back in
// tolerance it is reported as stale, so the line can be removed. The recorded values are for the
// faces Inter and JetBrains Mono (the default stacks) and font `sans`: without `--face=Inter=...`
// the list is not applied.
//
// Needs Playwright with its Chromium, which is deliberately not a dependency of this package:
// make it resolvable, or set PLAYWRIGHT_PATH to its `index.mjs`. Exit 0 pass, 1 fail, 2 no Playwright.
import { readFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { measure } from "./placement/measure.mjs";
import { checkShowcase } from "./placement/auto.mjs";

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

// Row name -> { "scale/root": recorded px off }. Exact names; the global tolerance stays as it is.
const AT_2X_24 = { "2x/24": -0.71 }; // text in 40px fields
const KNOWN = {
  "Input md": AT_2X_24,
  "Input filled": AT_2X_24,
  "Input placeholder": AT_2X_24,
  "Input search": AT_2X_24,
  "Input h-12 bare": AT_2X_24,
  "Input with slots": AT_2X_24,
  "InputGroup md": AT_2X_24,
  "TagInput md": AT_2X_24,
  "Autocomplete md": AT_2X_24,
  "Combobox search bare": AT_2X_24,
  // A leading/trailing text slot against the field's own text.
  "Slot baseline: slot": { "1x/24": 1.0, "2x/24": 1.0, "3x/24": 1.0 },
};
const hasInter = faces.some(([family]) => family === "Inter");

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

if (args.includes("--auto")) {
  const browser = await chromium.launch();
  let passed = false;
  try {
    passed = await checkShowcase(browser, base, { only: flag("only"), theme: flag("theme"), dark: args.includes("--dark"), font: flag("fonts"), faces, record: args.includes("--record") });
  } finally {
    await browser.close();
    await server?.close();
  }
  process.exit(passed ? 0 : 1);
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
    const known = font === "sans" && hasInter ? KNOWN : {};
    const stale = [];
    console.log(`\nfont: ${font} (px off; ! = out of tolerance, ~ = known, see KNOWN)`);
    console.log(["control".padEnd(24), ...head.map((h) => h.padStart(9))].join(""));
    for (const [n, name] of names.entries()) {
      if (!only.test(name)) continue;
      const cells = results.map((rows, i) => {
        const r = rows[n];
        const recorded = known[name]?.[head[i]];
        let mark = r.ok ? " " : "!";
        if (recorded !== undefined) {
          const off = Number(r.value);
          if (r.ok) stale.push(`${name} at ${head[i]}: now ${r.value}, recorded ${recorded.toFixed(2)}`);
          else if (Math.sign(off) === Math.sign(recorded) && Math.abs(off) <= Math.abs(recorded) + 0.02 + 1e-9) mark = "~";
        }
        if (mark === "!") failed = true;
        return `${r.value}${mark}`.padStart(9);
      });
      console.log([name.padEnd(24), ...cells].join(""));
    }
    if (stale.length) console.log(`\nstale KNOWN entries (back in tolerance, remove them):\n  ${stale.join("\n  ")}`);
    if (!names.length) failed = true;
  }
} finally {
  await browser.close();
  await server?.close();
}
console.log(failed ? "\n❌ Placement check failed" : "\n✅ Everything sits within tolerance");
process.exit(failed ? 1 : 0);
