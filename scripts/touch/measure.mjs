// The in-page half of check-touch.mjs.
import { KNOWN } from "./known.mjs";

/** `page` is already on the showcase: pages change by hash, so the app loads once per worker. */
export async function measurePage(page, slug) {
  await page.evaluate((hash) => {
    location.hash = hash;
  }, slug);
  // The new page's first heading, then two frames and the demos' own effects.
  await page.waitForTimeout(400);
  await page.waitForSelector("main h2, main h3");
  return page.evaluate(probe, KNOWN.map((k) => k.sel));
}

function probe(selectors) {
  const CONTROL = "button, a[href], input, select, textarea, summary, [role=button], [role=checkbox], [role=radio], [role=switch], [role=slider], [role=tab], [role=combobox], [role=menuitem], [role=option], [role=spinbutton]";
  const rows = [];
  let checked = 0;
  // A demo's preview box; the card's own header (Code, "#") is showcase chrome.
  const found = new Set([...document.querySelectorAll('main [class*="[&>*]:mx-auto"]')].flatMap((box) => [...box.querySelectorAll(CONTROL)]));
  for (const control of found) {
    let el = control;
    if (el.matches(":disabled, [aria-disabled=true], input[type=hidden]") || el.closest("[inert], [aria-hidden=true]")) continue;
    // A visually hidden input is pressed through its label.
    if (el.tagName === "INPUT" && el.offsetWidth <= 1) el = el.closest("label");
    if (!el || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (getComputedStyle(el).pointerEvents === "none") continue;
    el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const hit = (x, y) => {
      const at = document.elementFromPoint(x, y);
      if (!at) return false;
      if (el.contains(at)) return true;
      const label = at.closest("label");
      const other = at.closest(CONTROL);
      return !!label && (label === el || label.control === control) && (!other || other === control);
    };
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    if (!hit(cx, cy)) continue; // covered or clipped: nothing to measure here
    checked++;
    const reach = (dx, dy) => {
      let n = 0;
      while (n < 24 && hit(cx + dx * (n + 1), cy + dy * (n + 1))) n++;
      return n;
    };
    // n whole pixels reach each way from the middle.
    const w = Math.min(44, Math.round(Math.max(box.width, reach(-1, 0) + reach(1, 0) + 1)));
    const h = Math.min(44, Math.round(Math.max(box.height, reach(0, -1) + reach(0, 1) + 1)));
    if (w >= 43 && h >= 43) continue;
    const role = control.getAttribute("role");
    const name = (control.getAttribute("aria-label") || control.textContent || control.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 28);
    const type = control.tagName === "INPUT" ? `[type=${control.type}]` : "";
    rows.push({
      w, h,
      what: `${control.tagName.toLowerCase()}${type}${role ? `[role=${role}]` : ""} "${name}"`,
      matches: selectors.flatMap((sel, i) => (control.matches(sel) ? [i] : [])),
    });
  }
  return { rows, checked };
}
