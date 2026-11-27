import DOMPurify from "dompurify";

// The sanitiser half of the "html" cell type. It lives in its own module so
// that `CellType.html-display.tsx` can load it with a dynamic import(): an
// app that never renders an html cell then never pays for DOMPurify (#77).
// See the policy comment in CellType.html-display.tsx.

/**
 * A deliberately small allowlist rather than DOMPurify's (already sound, but
 * much broader) defaults. A table cell needs formatting and links; it has no
 * use for forms, media or embedded documents, and each of those is a class of
 * bug we simply opt out of having.
 */
const ALLOWED_TAGS = [
  "a", "b", "strong", "i", "em", "u", "s", "code", "pre", "kbd", "mark", "small", "sub", "sup",
  "br", "span", "p", "div", "blockquote",
  "ul", "ol", "li", "dl", "dt", "dd",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption",
  "h1", "h2", "h3", "h4", "h5", "h6", "hr",
];

/** No `style` (CSS can exfiltrate and can cover the page), no event handlers,
 * no `id` (collides with the host document). */
const ALLOWED_ATTR = ["href", "title", "colspan", "rowspan", "align", "lang", "dir"];

let hookInstalled = false;

function installHook() {
  if (hookInstalled) return;
  hookInstalled = true;
  // Applied AFTER attribute sanitisation, so it can't be undone by anything
  // DOMPurify does later. A regex over the serialised output could not do
  // this correctly — it would have to re-parse HTML to find the anchors.
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener noreferrer");
    }
  });
}

/**
 * Sanitises `raw`, or returns `null` when there is no DOM to sanitise
 * against — DOMPurify needs one, and during SSR there isn't one. Callers
 * render the ESCAPED SOURCE in that case: failing closed to visible markup
 * is correct, whereas emitting unsanitised HTML because the sanitiser was
 * unavailable would turn a rendering limitation into a vulnerability.
 */
export function sanitizeHtml(raw: string): string | null {
  if (typeof window === "undefined" || typeof window.document === "undefined") return null;
  installHook();
  return DOMPurify.sanitize(raw, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    // Belt-and-braces against the classic mutation-XSS and namespace-confusion
    // vectors; none of these can appear in a legitimate rich-text cell.
    FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form", "input", "svg", "math", "template"],
    FORBID_ATTR: ["style", "srcset", "formaction", "xlink:href"],
    ALLOW_DATA_ATTR: false,
    ALLOW_UNKNOWN_PROTOCOLS: false,
    // Deliberately NOT `USE_PROFILES: { html: true }`. That option REPLACES
    // ALLOWED_TAGS rather than intersecting with it, so setting both silently
    // discards the allowlist above and falls back to the profile's much wider
    // set — verified here by an `<img onerror>` surviving into the DOM with
    // both options set, and being dropped once this one was removed.
  });
}
