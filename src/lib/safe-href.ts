/**
 * Schemes a markdown link is allowed to navigate to. Everything else — most
 * importantly `javascript:`, but also `data:` and `vbscript:` — collapses to
 * no href at all, leaving inert text.
 *
 * This matters because the link target comes from the document being
 * rendered, which is untrusted input in every case this component exists to
 * serve (a CellType value, a changelog, an API response). React only WARNS
 * about a `javascript:` href; it still sets the attribute, so nothing else
 * in the stack was stopping it.
 *
 * Relative and anchor links are allowed: they can't change scheme, and
 * forbidding them would break ordinary intra-document links.
 *
 * The scheme is read as the browser reads it: tabs and newlines anywhere and
 * leading control characters are dropped first, so "java\tscript:" is caught.
 */
function safeHref(raw: string): string | undefined {
  const url = raw.trim();
  // What the URL parser strips before it reads the scheme.
  const read = url.replace(/[\t\n\r]/g, "").replace(/^[\u0000-\u0020]+/, "");
  if (/^(?:[a-z][a-z0-9+.-]*):/i.test(read)) {
    return /^(?:https?|mailto|tel):/i.test(read) ? url : undefined;
  }
  // Schemeless: relative path, anchor, or protocol-relative "//host".
  return url;
}

export { safeHref };
