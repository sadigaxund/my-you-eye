// Touch areas (AGENTS.md §3a), hit-tested. Run by hand, beside `npm run validate`:
//
//   node scripts/check-touch.mjs [url] [--only=checkbox] [--all]
//
// Opens every showcase page (from `url`, a running dev server, or one it starts itself) with a coarse
// pointer and presses around the middle of every control in a demo with `elementFromPoint`: a press that
// lands on the control, on something inside it or on a <label> of it counts. It lists controls whose area
// is under 44px in either direction. Controls that only appear after opening a popup are not seen.
//
// KNOWN (touch/known.mjs) records the ones that stay smaller, with a reason. The check fails for a control
// under 44px that no entry covers, or one smaller than its entry records. `--all` prints the known ones too.
//
// Needs Playwright with its Chromium (not a dependency): make it resolvable, or set PLAYWRIGHT_PATH to its
// `index.mjs`. Exit 0 pass, 1 fail, 2 no Playwright.
import { pathToFileURL, fileURLToPath } from "node:url";
import { KNOWN } from "./touch/known.mjs";
import { measurePage } from "./touch/measure.mjs";

const args = process.argv.slice(2);
const only = new RegExp(args.find((a) => a.startsWith("--only="))?.slice(7) ?? "", "i");
const all = args.includes("--all");
const url = args.find((a) => !a.startsWith("--"));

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
    "check-touch: Playwright not found, nothing was measured.\n" +
      "  PLAYWRIGHT_PATH=/path/to/node_modules/playwright/index.mjs node scripts/check-touch.mjs",
  );
  process.exit(2);
}

let server;
let base = url?.replace(/\/$/, "");
if (!base) {
  const { createServer } = await import("vite");
  server = await createServer({ server: { hmr: false, watch: null }, root: fileURLToPath(new URL("..", import.meta.url)), base: "/", logLevel: "error" });
  await server.listen(0);
  base = server.resolvedUrls.local[0].replace(/\/$/, "");
}

const browser = await chromium.launch();
const context = () => browser.newContext({ viewport: { width: 1280, height: 900 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
let failed = 0;
let listed = 0;
try {
  const first = await (await context()).newPage();
  await first.goto(base);
  // The registry itself, served by Vite: every page, in sidebar order.
  const slugs = (await first.evaluate(async () => (await import("/src/showcase/registry.ts")).pages.map((p) => p.slug))).filter((s) => only.test(s));
  await first.context().close();
  if (!slugs.length) failed = 1;

  const results = new Array(slugs.length);
  let next = 0;
  await Promise.all(
    [0, 1, 2].map(async () => {
      let page;
      while (next < slugs.length) {
        const i = next++;
        try {
          if (!page) {
            page = await (await context()).newPage();
            await page.goto(base);
            await page.waitForSelector("main h2, main h3");
            await page.evaluate(() => document.fonts.ready);
          }
          results[i] = await measurePage(page, slugs[i]);
        } catch (error) {
          results[i] = { error: error.message.split("\n")[0], rows: [], checked: 0 };
          await page?.context().close();
          page = undefined;
        }
      }
    }),
  );

  for (const [i, slug] of slugs.entries()) {
    const { rows, error } = results[i];
    if (error) {
      console.log(`${slug}: ! ${error}`);
      failed++;
      continue;
    }
    const lines = new Map();
    for (const row of rows) {
      const entry = KNOWN.findIndex((k) => (!k.page || k.page === slug) && row.matches.includes(KNOWN.indexOf(k)));
      const known = KNOWN[entry];
      const ok = known && row.w >= known.min[0] && row.h >= known.min[1];
      if (ok && !all) continue;
      const key = `  ${ok ? "~" : "!"} ${row.w}x${row.h}  ${row.what}${ok ? `  (${known.reason})` : ""}`;
      lines.set(key, (lines.get(key) ?? 0) + 1);
      if (!ok) failed++;
    }
    if (!lines.size) continue;
    listed++;
    console.log(slug);
    for (const [line, count] of lines) console.log(count > 1 ? `${line}  x${count}` : line);
  }
  console.log(`\n${slugs.length} pages, ${results.reduce((n, r) => n + r.checked, 0)} controls measured`);
} finally {
  await browser.close();
  await server?.close();
}
console.log(failed ? `❌ Touch check failed: ${failed} under 44px and not known, on ${listed} pages` : "✅ No new or worse touch areas");
process.exit(failed ? 1 : 0);
