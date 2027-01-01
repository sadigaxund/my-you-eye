import { useEffect, useState } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "../popover";
import { ScrollArea } from "../scroll-area";
import { useTruncated, ExpandIndicator, EXPAND_POPOVER_STYLE } from "./CellType.shared";

// The "html" cell type renders a fragment of HTML that arrived as DATA — an
// email body, a CMS field, a rich-text column. That input is untrusted by
// definition, so it is sanitised through DOMPurify on every render path
// before it ever reaches `dangerouslySetInnerHTML`.
//
// Sanitising only one of the two render paths would be worse than sanitising
// neither: it teaches the reader the content is safe, and then the popover —
// the path with room to actually exploit — is the unsafe one. Both go
// through `sanitizeHtml` (CellType.sanitize.ts), which is the single policy
// for this component.
//
// DOMPurify is loaded lazily (dynamic import) so apps that never render an
// html cell don't ship it. Until it has loaded — and during SSR, where it
// never loads — the cell renders the ESCAPED SOURCE: failing closed to
// visible markup, never to unsanitised HTML.

type Sanitize = (raw: string) => string | null;
let sanitizer: Sanitize | null = null;
let pending: Promise<Sanitize> | null = null;

function loadSanitizer(): Promise<Sanitize> {
  pending ??= import("./CellType.sanitize").then((m) => (sanitizer = m.sanitizeHtml));
  return pending;
}

/** Plain-text rendering of the markup, used for the collapsed preview and as
 * the SSR fallback. Text content only — no tags, so nothing to sanitise. */
function toPlainText(raw: string): string {
  return raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function HtmlDisplay({ value }: { value: unknown }) {
  const source = String(value);
  const [ready, setReady] = useState<Sanitize | null>(sanitizer);
  useEffect(() => {
    if (ready) return;
    let live = true;
    void loadSanitizer().then((fn) => live && setReady(() => fn));
    return () => { live = false; };
  }, [ready]);
  // undefined = sanitiser still loading; null = no DOM (SSR). Both show source.
  const clean = ready ? ready(source) : null;
  const [previewRef, isTruncated] = useTruncated<HTMLSpanElement>([value]);
  // Markup always carries structure the one-line text preview drops, so the
  // affordance isn't gated on clipping alone — same rule MarkdownDisplay and
  // CodeDisplay use.
  const hasMore = isTruncated || /<[a-z][\s\S]*>/i.test(source);

  return (
    <Popover>
      <PopoverTrigger className="text-xs cursor-pointer hover:text-primary transition-colors flex w-full max-w-full min-w-0 items-center gap-1.5">
        {/* Collapsed: text only. A cell is one line high, so rendering block
            markup into it would break the row rather than inform anyone. */}
        <span ref={previewRef} className="block min-w-0 flex-1 overflow-hidden whitespace-nowrap text-start">
          {toPlainText(source)}
        </span>
        {hasMore && <ExpandIndicator />}
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" className="overflow-hidden" style={EXPAND_POPOVER_STYLE}>
        <ScrollArea className="max-h-72">
          {clean === null ? (
            <pre className="whitespace-pre-wrap break-all text-xs font-mono text-muted">{source}</pre>
          ) : (
            <div
              className="prose-cell text-xs [&_a]:text-primary [&_a]:underline [&_table]:w-full [&_td]:border [&_td]:border-border [&_td]:px-1 [&_th]:border [&_th]:border-border [&_th]:px-1"
              dangerouslySetInnerHTML={{ __html: clean }}
            />
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
