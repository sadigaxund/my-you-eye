// `check-placement.mjs --auto`: nobody lists the cases. Every showcase page is opened at 100, 125, 150
// and 200 %, and every single-line label that shares an `items-center` row with something else is
// measured: the middle of its capitals against the middle of the icon or control beside it, or of the
// row. Found by layout, measured from pixels (two pictures, with and without the label's text).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { inkReader } from "./measure.mjs";

const SCALES = [1, 1.25, 1.5, 2];
const LIMIT = 0.5;
/** `"page | demo: label" -> px`, measured with this machine's fallback for the default stacks (DejaVu Sans). */
const KNOWN_FILE = fileURLToPath(new URL("./auto.known.json", import.meta.url));

/** Runs in the page: finds the rows, writes capitals into their labels, returns what to measure. */
function collect() {
  const ICON = 'svg, img, input[type="checkbox"], input[type="radio"], [role="checkbox"], [role="radio"], [role="switch"]';
  const visible = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0 && r.width >= 2 && r.height >= 2;
  };
  const inFlow = (el) => !["absolute", "fixed"].includes(getComputedStyle(el).position) && visible(el);
  const turned = (el) => {
    for (; el; el = el.parentElement) {
      const t = getComputedStyle(el).transform;
      if (t !== "none" && !/^matrix\(1, 0, 0, 1,/.test(t)) return true;
    }
    return false;
  };
  const textNodes = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const out = [];
    for (let n; (n = walker.nextNode()); ) {
      const holder = n.parentElement;
      if (n.data.trim() && holder.getBoundingClientRect().width >= 2 && visible(holder)) out.push(n);
    }
    return out;
  };
  const oneLine = (node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const tops = [...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top));
    return tops.length > 0 && Math.max(...tops) - Math.min(...tops) < 3;
  };
  /** A filled or outlined box (Badge, Kbd, a button) is a control, not a label of the row. */
  const boxed = (el) => {
    const s = getComputedStyle(el);
    return s.backgroundColor !== "rgba(0, 0, 0, 0)" || (parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderBottomWidth) > 0);
  };
  const isIcon = (el) => el.matches(ICON) || (!el.textContent.trim() && (el.matches("button") || !!el.querySelector(ICON)));

  const cases = [];
  const taken = new Set();
  const previews = [...document.querySelectorAll("[data-demo-preview]")];
  previews.forEach((preview, demo) => {
    for (const row of preview.querySelectorAll("*")) {
      const s = getComputedStyle(row);
      if (!/^(inline-)?flex$/.test(s.display) || !s.flexDirection.startsWith("row") || s.alignItems !== "center") continue;
      if (row.closest("svg, pre, table thead") || !visible(row) || turned(row)) continue;
      const elements = [...row.children].filter(inFlow);
      const loose = [...row.childNodes].filter((n) => n.nodeType === 3 && n.data.trim());
      if (elements.length + loose.length < 2) continue;
      const icons = elements.filter(isIcon);
      const labels = [
        ...loose.map((node) => ({ node, box: null })),
        ...elements
          .filter((el) => !isIcon(el) && !el.querySelector(ICON) && !el.matches("button, input, select, textarea") && !boxed(el))
          .map((el) => ({ nodes: textNodes(el), box: el }))
          .filter((l) => l.nodes.length === 1)
          .map((l) => ({ node: l.nodes[0], box: l.box })),
      ];
      for (const { node, box } of labels) {
        const holder = node.parentElement;
        if (taken.has(node) || !oneLine(node)) continue;
        // A label stacked with other things (title over subtitle) is not centred by itself.
        if (box && box !== holder && getComputedStyle(box).display.includes("flex") && getComputedStyle(box).flexDirection === "column" && box.children.length > 1) continue;
        taken.add(node);
        const range = document.createRange();
        range.selectNodeContents(node);
        const at = range.getBoundingClientRect();
        const distance = (el) => Math.abs(el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2 - at.left - at.width / 2);
        const icon = icons.sort((a, b) => distance(a) - distance(b))[0];
        // Only what the layout itself centres: a wrapped row, or a part set apart on purpose, is not a case.
        const middle = (el) => el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2;
        if (Math.abs(middle(box ?? (holder === row ? range : holder)) - middle(icon ?? row)) > 3) continue;
        const id = cases.length;
        holder.setAttribute("data-ink", "");
        holder.setAttribute(`data-label-${id}`, "");
        (icon ?? row).setAttribute(`data-ref-${id}`, "");
        const name = preview.dataset.demoPreview;
        cases.push({ id, demo, name: `${name}: ${node.data.trim().replace(/\s+/g, " ").slice(0, 28)}`, against: icon ? "icon" : "row", node });
      }
    }
  });
  // Written last, so that no row is measured against text that has already changed.
  for (const c of cases) c.node.data = "HHH";
  return cases.map(({ id, demo, name, against }) => ({ id, demo, name, against }));
}

async function analyse({ shown, hidden, scale, cases, origin }) {
  const ink = await window.inkReader({ shown, hidden, scale });
  return cases.map((c) => {
    const holder = document.querySelector(`[data-label-${c.id}]`);
    const ref = document.querySelector(`[data-ref-${c.id}]`);
    if (!holder || !ref) return null;
    // Only the label's own letters: its first text node's box, a few px more above and below.
    const range = document.createRange();
    range.selectNodeContents(holder.firstChild?.nodeType === 3 ? holder.firstChild : holder);
    const walker = document.createTreeWalker(holder, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode()); ) if (n.data === "HHH") { range.selectNodeContents(n); break; }
    const t = range.getBoundingClientRect();
    // Picture coordinates. `ink` adds the scroll position back, as it reads full-page pictures elsewhere.
    const local = (r, grow) => ({ left: r.left - origin.x, right: r.right - origin.x, top: r.top - origin.y - grow - scrollY, bottom: r.bottom - origin.y + grow - scrollY });
    const area = local(t, 3);
    if (area.left < 0 || area.top + scrollY < 0 || area.right > origin.width || area.bottom + scrollY > origin.height) return null;
    const i = ink(area);
    if (!i || i.bottom - i.top > 24) return null;
    const r = local(ref.getBoundingClientRect(), 0);
    return (i.top + i.bottom) / 2 - (r.top + r.bottom) / 2;
  });
}

async function measurePage(page, scale) {
  await page.evaluate(() => document.fonts.ready);
  const cases = await page.evaluate(collect);
  await page.evaluate(() => document.activeElement?.blur());
  const out = [];
  const previews = page.locator("[data-demo-preview]");
  for (const demo of new Set(cases.map((c) => c.demo))) {
    const preview = previews.nth(demo);
    const mine = cases.filter((c) => c.demo === demo);
    await preview.scrollIntoViewIfNeeded();
    const shot = async () => (await preview.screenshot({ animations: "disabled" })).toString("base64");
    const shown = await shot();
    await page.evaluate(() => document.documentElement.classList.add("hide"));
    const hidden = await shot();
    await page.evaluate(() => document.documentElement.classList.remove("hide"));
    const box = await preview.evaluate((el) => {
      const r = el.getBoundingClientRect();
      // Element pictures start on a whole device pixel.
      return { x: r.left, y: r.top, width: r.width, height: r.height };
    });
    const origin = { ...box, x: Math.floor(box.x * scale) / scale, y: Math.floor(box.y * scale) / scale, width: box.width + 1, height: box.height + 1 };
    const values = await page.evaluate(analyse, { shown, hidden, scale, cases: mine, origin });
    mine.forEach((c, i) => values[i] != null && out.push({ name: c.name, against: c.against, off: values[i] }));
  }
  return out;
}

/** Every page's labels: `{ key, against, off: { [scale]: px } }`, the worst of equal keys. */
export async function measureShowcase(browser, base, { only, theme, dark, font, faces = [], log = () => {} }) {
  const contexts = await Promise.all(
    SCALES.map(async (scale) => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: scale, reducedMotion: "reduce" });
      await context.addInitScript(`window.inkReader = ${inkReader}`);
      await context.addInitScript((list) => {
        for (const [family, data] of list) {
          const face = new FontFace(family, `url(data:font/woff2;base64,${data})`, { weight: "100 900" });
          document.fonts.add(face);
          face.load();
        }
      }, faces);
      return { scale, context };
    }),
  );
  const first = await contexts[0].context.newPage();
  await first.goto(`${base}/`, { timeout: 60000 });
  const pages = await first.evaluate(async () => {
    const registry = await import("/src/showcase/registry.ts");
    return registry.orderedPages.filter((p) => p.group !== "motion" && p.group !== "scenes").map((p) => p.slug);
  });
  await first.close();
  const wanted = pages.filter((slug) => new RegExp(only ?? "", "i").test(slug));
  const found = new Map();
  // One page load per job: a dev server takes seconds to load the showcase, a hash change does not.
  const jobs = contexts.flatMap((c) => [0, 1, 2].map((part) => ({ ...c, slugs: wanted.filter((_, i) => i % 3 === part) }))).filter((j) => j.slugs.length);
  let next = 0;
  await Promise.all(
    [0, 1, 2].map(async () => {
      while (next < jobs.length) {
        const { scale, context, slugs } = jobs[next++];
        const page = await context.newPage();
        page.setDefaultTimeout(20000);
        await page.goto(`${base}/#${slugs[0]}`, { timeout: 60000 });
        await page.waitForSelector("[data-demo-preview]", { timeout: 60000 });
        await page.evaluate(({ theme, dark, font }) => {
          if (font) document.documentElement.dataset.font = font;
          if (theme) document.documentElement.dataset.theme = theme;
          if (dark) document.documentElement.classList.add("dark");
          const style = document.createElement("style");
          style.textContent = `*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}
            html.hide [data-ink],html.hide [data-ink] *{-webkit-text-fill-color:transparent!important;text-shadow:none!important}`;
          document.head.append(style);
        }, { theme, dark, font });
        for (const slug of slugs) {
          try {
            if (slug !== slugs[0]) {
              // The old page's cards are marked, so that the wait is for the new page's own.
              await page.evaluate((to) => {
                for (const el of document.querySelectorAll("[data-demo-preview]")) el.dataset.old = "";
                location.hash = to;
              }, slug);
              await page.waitForSelector("[data-demo-preview]:not([data-old])");
            }
            await page.evaluate(() => new Promise((done) => setTimeout(done, 300)));
            const seen = new Map();
            for (const { name, against, off } of await measurePage(page, scale)) {
              const n = seen.get(name) ?? 0;
              seen.set(name, n + 1);
              const key = `${slug} | ${name}`;
              const row = found.get(`${key}#${n}`) ?? { key, against, off: {} };
              row.off[scale] = off;
              found.set(`${key}#${n}`, row);
            }
          } catch (error) {
            log(`${slug} at ${scale}x: ${error.message.split("\n")[0]}`);
          }
        }
        await page.close();
        log(`${slugs.length} pages at ${scale}x done`);
      }
    }),
  );
  await Promise.all(contexts.map(({ context }) => context.close()));
  return { rows: [...found.values()], scales: SCALES };
}

/** Measures, prints what is off and says whether everything new is within the limit. */
export async function checkShowcase(browser, base, options) {
  const { rows } = await measureShowcase(browser, base, { ...options, log: (line) => console.log(line) });
  // One value per label text: the worst of its repeats, averaged over the scales.
  const values = new Map();
  for (const { key, against, off } of rows) {
    const list = Object.values(off);
    const mean = Math.round((list.reduce((sum, v) => sum + v, 0) / list.length) * 100) / 100;
    if (Math.abs(mean) >= Math.abs(values.get(key)?.mean ?? 0)) values.set(key, { mean, against, off });
  }
  // The recorded numbers hold for one font: not for another face, data-font or theme.
  const comparable = !options.faces?.length && !options.font && !options.theme;
  const known = comparable && existsSync(KNOWN_FILE) ? JSON.parse(readFileSync(KNOWN_FILE, "utf8")) : {};
  const over = [...values].filter(([, v]) => Math.abs(v.mean) > LIMIT).sort(([a], [b]) => a.localeCompare(b));
  let failed = !values.size;
  console.log(`\n${values.size} labels; over ${LIMIT}px on average (! = fails, ~ = known, auto.known.json):`);
  for (const [key, { mean, against, off }] of over) {
    const recorded = known[key];
    const ok = recorded !== undefined && Math.sign(mean) === Math.sign(recorded) && Math.abs(mean) <= Math.abs(recorded) + 0.05;
    if (!ok) failed = true;
    console.log(`${ok ? "~" : "!"} ${mean.toFixed(2).padStart(5)}  [${SCALES.map((s) => off[s]?.toFixed(2) ?? "-").join(" ")}] ${against.padEnd(4)} ${key}`);
  }
  const stale = Object.keys(known).filter((key) => values.has(key) && Math.abs(values.get(key).mean) <= LIMIT && new RegExp(options.only ?? "", "i").test(key));
  if (stale.length) console.log(`\nstale known entries (back in tolerance, remove them):\n  ${stale.join("\n  ")}`);
  if (options.record && comparable) {
    const next = options.only ? { ...known } : {};
    for (const key of Object.keys(next)) if (values.has(key)) delete next[key];
    for (const [key, { mean }] of over) next[key] = mean;
    writeFileSync(KNOWN_FILE, `${JSON.stringify(Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b))), null, 1)}\n`);
    console.log(`\nrecorded ${Object.keys(next).length} entries`);
    return true;
  }
  console.log(failed ? "\n❌ Placement check failed" : "\n✅ Nothing new is off");
  return !failed;
}
