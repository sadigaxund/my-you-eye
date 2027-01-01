// One page at one device scale: two screenshots (with and without text and thumbs), then every case.

/** Swap each text case's text for capitals and remember what to hide in the second picture. */
function prepare() {
  const style = document.createElement("style");
  style.textContent = `*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}
    html.hide [data-ink],html.hide [data-ink]::placeholder{-webkit-text-fill-color:transparent!important;text-shadow:none!important}
    html.hide input[type=range]::-webkit-slider-thumb{opacity:0!important;box-shadow:none!important}
    input::-webkit-inner-spin-button,input::-webkit-search-cancel-button{display:none}`;
  document.head.append(style);
  for (const c of document.querySelectorAll("[data-case]")) {
    const { kind, part, box, text = "HHHHH" } = c.dataset;
    if (kind !== "text" && kind !== "inset" && kind !== "baseline") continue;
    const host = c.querySelector(part ?? box ?? ":scope > *");
    if (!host) continue;
    if (host.matches("input")) {
      if (host.placeholder) host.placeholder = text;
      if (!host.placeholder || host.value) {
        // Set past React's own value tracking: the fixture is never re-rendered afterwards.
        if (host.hasAttribute("data-placeholder")) host.placeholder = text;
        else host.value = text;
      }
      host.dataset.ink = "";
      continue;
    }
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode()); ) {
      const holder = n.parentElement;
      if (!n.data.trim() || holder.getBoundingClientRect().width < 2 || getComputedStyle(holder).visibility === "hidden") continue;
      n.data = text;
      holder.dataset.ink = "";
      break;
    }
  }
}

/** Runs in the page: reads the two pictures and returns `ink(rect)`. Shared with auto.mjs, which
 *  injects it the same way (a page gets the function's source, so it uses nothing outside itself). */
export async function inkReader({ shown, hidden, scale }) {
  const load = async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    return ctx;
  };
  const [a, b] = [await load(shown), await load(hidden)];
  /** Ink box (CSS px, sub-pixel edges from coverage) of what differs inside `r`. */
  const ink = (r, min = 12) => {
    const x = Math.floor(r.left * scale), y = Math.floor((r.top + scrollY) * scale);
    const w = Math.ceil(r.right * scale) - x, h = Math.ceil((r.bottom + scrollY) * scale) - y;
    const p = a.getImageData(x, y, w, h).data, q = b.getImageData(x, y, w, h).data;
    const rows = new Array(h).fill(0), cols = new Array(w).fill(0);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = (j * w + i) * 4;
        const d = Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]);
        rows[j] += d > min ? d : 0;
        cols[i] += d > min ? d : 0;
      }
    const span = (sums, origin) => {
      const full = [...sums].sort((m, n) => n - m)[Math.min(2, sums.length - 1)];
      const on = sums.map((s, i) => [s, i]).filter(([s]) => s > full * 0.15);
      if (!full || !on.length) return null;
      const [first, last] = [on[0], on.at(-1)];
      return [(origin + first[1] + 1 - Math.min(1, first[0] / full)) / scale, (origin + last[1] + Math.min(1, last[0] / full)) / scale];
    };
    const v = span(rows, y), u = span(cols, x);
    return v && u && { top: v[0] - scrollY, bottom: v[1] - scrollY, left: u[0], right: u[1] };
  };

  return ink;
}

/** Runs in the page, on the two pictures. */
async function analyse({ shown, hidden, scale }) {
  const ink = await window.inkReader({ shown, hidden, scale });

  const device = Number.isInteger(scale) ? 0 : 1 / scale;
  const tol = 0.7 + device;
  const mid = (lo, hi) => (lo + hi) / 2;
  const worst = (list) => list.reduce((m, v) => (Math.abs(v) > Math.abs(m) ? v : m), 0);
  const groups = {};
  const out = [];
  for (const c of document.querySelectorAll("[data-case]")) {
    const { case: name, kind, part, box, group } = c.dataset;
    const row = { name, ok: false, value: "gone" };
    out.push(row);
    const boxEl = kind === "ends" ? c : c.querySelector(box ?? ":scope > *");
    const partEl = part ? c.querySelector(part) : boxEl;
    if (!boxEl || !partEl) continue;
    const r = boxEl.getBoundingClientRect(), p = partEl.getBoundingClientRect();
    let off, limit = tol;
    if (kind === "text" || kind === "inset" || kind === "baseline") {
      const i = ink(r);
      if (!i) continue;
      // Inset fields hold two lines: compare where the value sits, not the box middle.
      off = kind === "text" ? mid(i.top, i.bottom) - mid(r.top, r.bottom) : kind === "baseline" ? i.bottom - r.top : mid(i.top, i.bottom) - r.top;
      if (kind !== "text") {
        (groups[group] ??= []).push({ row, off });
        continue;
      }
    } else if (kind === "gaps") {
      const on = boxEl.getAttribute("data-state") === "checked";
      const gaps = [on ? r.right - p.right : p.left - r.left, p.top - r.top, r.bottom - p.bottom];
      off = Math.max(...gaps) - Math.min(...gaps);
      limit = 0.7;
    } else if (kind === "centre") {
      limit = 0.7;
      off = worst([mid(p.left, p.right) - mid(r.left, r.right), mid(p.top, p.bottom) - mid(r.top, r.bottom)]);
    } else if (kind === "thumb") {
      const i = ink(new DOMRect(r.left - 4, r.top - 12, r.width + 8, r.height + 24), 160); // past the knob's soft shadow, to its fill
      if (!i) continue;
      off = mid(i.top, i.bottom) - mid(r.top, r.bottom);
    } else if (kind === "knob") {
      // The thumb's outer edge against the track box's edge (the column edge), and its middle on the track's.
      const column = c.getBoundingClientRect();
      const offs = [...c.querySelectorAll(part)].flatMap((t) => {
        const k = t.getBoundingClientRect();
        const atEnd = mid(k.left, k.right) > mid(column.left, column.right);
        return [atEnd ? k.right - column.right : k.left - column.left, mid(k.top, k.bottom) - mid(r.top, r.bottom)];
      });
      off = worst(offs);
      limit = 1 + device;
    } else {
      off = worst([p.left - r.left, p.right - r.right]);
      limit = 1 + device;
    }
    row.value = (Math.round(off * 100) / 100).toFixed(2);
    row.ok = Math.abs(off) <= limit + 0.005;
  }
  // Parts of one group agree: each is shown as its distance from the group's first.
  for (const list of Object.values(groups))
    for (const { row, off } of list) {
      const d = off - list[0].off;
      row.value = d.toFixed(2);
      row.ok = Math.abs(d) <= tol + 0.005;
    }
  return out;
}

export async function measure(browser, url, scale, faces) {
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: scale, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript((list) => {
      for (const [family, data] of list) {
        const face = new FontFace(family, `url(data:font/woff2;base64,${data})`, { weight: "100 900" });
        document.fonts.add(face);
        face.load();
      }
    }, faces);
    await page.addInitScript(`window.inkReader = ${inkReader}`);
    await page.goto(url);
    await page.waitForSelector("[data-case]", { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(prepare);
    await page.evaluate(() => document.activeElement?.blur());
    await page.evaluate(() => new Promise((done) => setTimeout(done, 300)));
    const shot = async () => (await page.screenshot({ fullPage: true })).toString("base64");
    const shown = await shot();
    await page.evaluate(() => document.documentElement.classList.add("hide"));
    const hidden = await shot();
    await page.evaluate(() => document.documentElement.classList.remove("hide"));
    if (errors.length) throw new Error(`fixture page error: ${errors[0]}`);
    return await page.evaluate(analyse, { shown, hidden, scale });
  } finally {
    await context.close();
  }
}
