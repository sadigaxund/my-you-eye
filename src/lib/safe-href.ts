/** The URL's scheme, lower-case, as the browser reads it: tabs and newlines anywhere and leading
 * control characters are dropped first, so "java\tscript:" is caught. Undefined for a relative URL. */
function urlScheme(raw: string): string | undefined {
  const read = raw.replace(/[\t\n\r]/g, "").replace(/^[\u0000-\u0020]+/, "");
  return /^([a-z][a-z0-9+.-]*):/i.exec(read)?.[1].toLowerCase();
}

/**
 * Schemes a link from outside the app (a markdown document, a CellType value, an API response) may
 * navigate to. Everything else, most importantly `javascript:` but also `data:` and `vbscript:`,
 * gives no href at all. React 19 (this library's peer range) replaces a `javascript:` href itself;
 * React 18 only warned and set it. `data:`, `vbscript:` and custom schemes pass React either way.
 * Relative and anchor links are allowed: they can't change scheme.
 */
function safeHref(raw: string): string | undefined {
  const url = raw.trim();
  const scheme = urlScheme(url);
  return scheme === undefined || ["http", "https", "mailto", "tel"].includes(scheme) ? url : undefined;
}

/** For a link the app itself passes: every address (a custom scheme, a `blob:` download) except script ones. */
function appHref(raw: string): string | undefined {
  const scheme = urlScheme(raw);
  return scheme === "javascript" || scheme === "vbscript" ? undefined : raw;
}

export { appHref, safeHref, urlScheme };
