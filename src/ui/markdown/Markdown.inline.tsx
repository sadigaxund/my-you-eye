// Inline formatting. A hand-written scanner rather than one regex: `[^\]]+` and `.+?` restart from
// every `[` or `*`, which is quadratic on hostile input. Every search below only moves forward.
import type { ReactNode } from "react";
import { Image } from "../image";

type Segment =
  | string
  | { type: "code"; at: number; text: string }
  | { type: "strong"; at: number; text: string }
  | { type: "em"; at: number; text: string }
  | { type: "image"; at: number; alt: string; target: string }
  | { type: "link"; at: number; label: string; image?: { alt: string; target: string }; href: string };

const LINE_BREAK = /[\n\r\u2028\u2029]/g;

function scanner(text: string) {
  const seen = new Map<string, { from: number; at: number }>();
  /** First `needle` at or after `from`; `key` names a caller whose `from` never goes backwards. */
  const next = (key: string, needle: string, from: number) => {
    const last = seen.get(key);
    if (last && from >= last.from && (last.at === -1 || last.at >= from)) return last.at;
    let at: number;
    if (needle === "\n") {
      LINE_BREAK.lastIndex = from;
      at = LINE_BREAK.exec(text)?.index ?? -1;
    } else at = text.indexOf(needle, from);
    seen.set(key, { from, at });
    return at;
  };
  /** `![alt](target)` starting at `i`. */
  const image = (i: number) => {
    if (text[i] !== "!" || text[i + 1] !== "[") return null;
    const close = next("alt", "]", i + 2);
    if (close < 0 || text[close + 1] !== "(") return null;
    const end = next("src", ")", close + 2);
    return end > close + 2 ? { alt: text.slice(i + 2, close), target: text.slice(close + 2, end), end: end + 1 } : null;
  };
  /** A run closed by `mark`, non-empty and on one line. */
  const run = (i: number, mark: string) => {
    const open = i + mark.length;
    const close = next(mark, mark, open + 1);
    if (close < 0) return null;
    const br = next("break" + mark, "\n", open);
    return br < 0 || br >= close ? { text: text.slice(open, close), end: close + mark.length } : null;
  };
  return { next, image, run };
}

function scanInline(text: string): Segment[] {
  const { next, image, run } = scanner(text);
  const out: Segment[] = [];
  let plain = 0;
  let i = 0;
  const push = (segment: Exclude<Segment, string>, end: number) => {
    if (segment.at > plain) out.push(text.slice(plain, segment.at));
    out.push(segment);
    plain = i = end;
  };
  while (i < text.length) {
    const ch = text[i];
    if (ch === "`") {
      const close = next("`", "`", i + 1);
      if (close > i + 1) {
        push({ type: "code", at: i, text: text.slice(i + 1, close) }, close + 1);
        continue;
      }
    } else if (ch === "*") {
      const strong = text[i + 1] === "*" ? run(i, "**") : null;
      const found = strong ?? run(i, "*");
      if (found) {
        push({ type: strong ? "strong" : "em", at: i, text: found.text }, found.end);
        continue;
      }
    } else if (ch === "!") {
      const found = image(i);
      if (found) {
        push({ type: "image", at: i, alt: found.alt, target: found.target }, found.end);
        continue;
      }
    } else if (ch === "[") {
      // A linked picture, `[![alt](src)](href)`: its label holds a `]` of its own.
      const inner = text[i + 1] === "!" ? image(i + 1) : null;
      const close = inner && text[inner.end] === "]" ? inner.end : next("label", "]", i + 1);
      if (close > i + 1 && text[close + 1] === "(") {
        const end = next(close === inner?.end ? "linked" : "href", ")", close + 2);
        if (end > close + 2) {
          push({ type: "link", at: i, label: text.slice(i + 1, close), image: close === inner?.end ? inner : undefined, href: text.slice(close + 2, end) }, end + 1);
          continue;
        }
      }
    }
    i++;
  }
  if (plain < text.length) out.push(text.slice(plain));
  return out;
}

/** The visible text of a line, markup stripped. */
export function inlineText(text: string): string {
  return scanInline(text)
    .map((s) => (typeof s === "string" ? s : s.type === "image" ? s.alt : s.type === "link" ? (s.image?.alt ?? s.label) : s.text))
    .join("");
}

/** Browsers drop control characters before reading a scheme (`java\tscript:`), so the test must too. */
function schemeOf(url: string) {
  return /^([a-z][a-z0-9+.-]*):/i.exec(url.replace(/\p{Cc}/gu, "").trim())?.[1].toLowerCase();
}

/**
 * Schemes a markdown link is allowed to navigate to. Everything else — most
 * importantly `javascript:`, but also `data:` and `vbscript:` — collapses to
 * no href at all, leaving inert text. The target comes from the rendered
 * document, which is untrusted input. Relative and anchor links are allowed.
 */
function safeHref(raw: string): string | undefined {
  const url = raw.trim();
  const scheme = schemeOf(url);
  return scheme === undefined || ["http", "https", "mailto", "tel"].includes(scheme) ? url : undefined;
}

/** Splits `src "title"` and allows only http, https and relative sources. */
function imageTarget(target: string) {
  const [, src, double, single] = /^(\S*)(?:\s+(?:"([^"]*)"|'([^']*)'))?$/.exec(target.trim()) ?? [];
  const scheme = src ? schemeOf(src) : undefined;
  return src && (scheme === undefined || scheme === "http" || scheme === "https") ? { src, title: double ?? single } : null;
}

export interface InlineOptions {
  /** Load pictures. Off, only the alt text is shown. */
  images?: boolean;
  /** Text size class of inline code. */
  codeClass?: string;
}

function renderImage(key: number, alt: string, target: string, images: boolean): ReactNode {
  const safe = images ? imageTarget(target) : null;
  if (!safe) return alt;
  return (
    <Image key={key} src={safe.src} alt={alt} title={safe.title} radius="none" className="h-auto max-w-full bg-transparent wrap-anywhere" fallback={alt || undefined} />
  );
}

export function renderSegments(text: string, { images = false, codeClass = "text-xs" }: InlineOptions = {}): ReactNode {
  const parts = scanInline(text).map((s): ReactNode => {
    if (typeof s === "string") return s;
    if (s.type === "code") return <code key={s.at} className={`rounded-ui-sm bg-secondary px-1 py-0.5 ${codeClass} font-mono`}>{s.text}</code>;
    if (s.type === "strong") return <strong key={s.at}>{s.text}</strong>;
    if (s.type === "em") return <em key={s.at}>{s.text}</em>;
    if (s.type === "image") return renderImage(s.at, s.alt, s.target, images);
    return (
      <a
        key={s.at}
        href={safeHref(s.href)}
        // Untrusted markdown can link anywhere, so never hand the target
        // page a `window.opener` reference back to this one.
        rel="noopener noreferrer"
        className="text-primary hover:underline"
      >
        {s.image ? renderImage(s.at, s.image.alt, s.image.target, images) : s.label}
      </a>
    );
  });
  return parts.length === 1 ? parts[0] : parts.length > 1 ? <>{parts}</> : "";
}

/**
 * A single line of inline formatting (bold, italic, code, links), no block
 * structure; CellType's "markdown" preview uses it. A picture shows as its alt
 * text unless `images` is set: such lines often hold untrusted values, and
 * loading a remote picture is a request its author can track.
 */
export function renderInline(text: string, options?: { images?: boolean }): ReactNode {
  return renderSegments(text, options);
}
