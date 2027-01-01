import { useMemo } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { CodeBlock } from "../code-block";
import type { CodeBlockLabels } from "../code-block";
import { renderSegments } from "./Markdown.inline";
import { headingIndex, parseBlocks, type Block } from "./Markdown.parse";

export interface MarkdownProps extends HTMLAttributes<HTMLDivElement> {
  /** Markdown source text to render. */
  content: string;
  /** Text size. `"sm"` (default) is the compact panel size; `"md"` is for reading a page (`text-base`
   *  body, headings stepping above it); `"inherit"` follows the container's font size. */
  size?: "sm" | "md" | "inherit";
  /** Load pictures (`![alt](src)`; http, https and relative sources only). Default `true`. Set `false`
   *  for untrusted text: a remote picture is a request its author can track. */
  images?: boolean;
  /** Give every heading an `id` from its text (`#install`), repeats numbered. A string is a prefix,
   *  which keeps two documents on one page apart. Default off, so a document cannot claim ids of the
   *  page. `markdownHeadings(content)` lists the same ids. */
  headingIds?: boolean | string;
  /** Words of the copy button on code fences, in place of the English ones. */
  codeLabels?: CodeBlockLabels;
}

const SIZES = {
  sm: { body: "text-sm", code: "text-xs", table: "text-sm", th: "text-xs", heading: ["text-xl", "text-lg", "text-base", "text-sm", "text-xs", "text-xs"] },
  md: { body: "text-base", code: "text-sm", table: "text-base", th: "text-sm", heading: ["text-3xl", "text-2xl", "text-xl", "text-lg", "text-base", "text-base"] },
  inherit: {
    body: "",
    code: "text-[0.875em]",
    table: "",
    th: "text-[0.875em]",
    heading: ["text-[1.5em] leading-snug", "text-[1.25em] leading-snug", "text-[1.125em] leading-snug", "", "", ""],
  },
};

interface RenderContext {
  size: (typeof SIZES)[keyof typeof SIZES];
  images: boolean;
  ids?: Map<Block, string>;
  codeLabels?: CodeBlockLabels;
}

const classes = (...parts: string[]) => parts.filter(Boolean).join(" ");

function renderBlock(block: Block, key: number, context: RenderContext) {
  const { size, images, ids } = context;
  const inline = (text: string) => renderSegments(text, { images, codeClass: size.code });
  switch (block.type) {
    case "heading": {
      const Tag = `h${block.level}` as "h1";
      const id = ids?.get(block);
      return (
        <Tag key={key} id={id} className={cn(size.heading[block.level - 1], "font-semibold text-fg", id && "scroll-mt-[var(--heading-scroll-margin)]")}>
          {inline(block.text)}
        </Tag>
      );
    }
    case "paragraph":
      return <p key={key} className={classes(size.body, "leading-relaxed text-fg")}>{inline(block.text)}</p>;
    case "list": {
      const items = block.items.map(([first, ...rest], j) => (
        <li key={j} className={classes(size.body, "text-fg")}>
          {first?.type === "paragraph" ? inline(first.text) : first && renderBlock(first, 0, context)}
          {rest.map((child, k) => renderBlock(child, k + 1, context))}
        </li>
      ));
      if (!block.ordered) return <ul key={key} className="list-disc ps-5 space-y-0.5">{items}</ul>;
      // Room for the widest number: markers hang into the padding.
      const wide = block.start + block.items.length > 100;
      return (
        <ol key={key} start={block.start === 1 ? undefined : block.start} className={cn("list-decimal space-y-0.5", wide ? "ps-12" : "ps-7")}>
          {items}
        </ol>
      );
    }
    case "quote":
      return (
        <blockquote key={key} className="border-s-4 border-border ps-3 space-y-3">
          {block.blocks.map((child, j) => renderBlock(child, j, context))}
        </blockquote>
      );
    case "rule":
      return <hr key={key} className="border-border" />;
    case "code":
      return <CodeBlock key={key} code={block.code} language={block.language} labels={context.codeLabels} />;
    case "table":
      return (
        <div key={key} className="overflow-x-auto">
          <table className={classes("w-full", size.table, "border-collapse")}>
            {block.headers.length > 0 && (
              <thead>
                <tr>
                  {block.headers.map((h, j) => (
                    <th key={j} className={classes("border border-border px-3 py-2 text-start font-semibold text-fg", size.th, "uppercase tracking-wider")}>{inline(h)}</th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {block.rows.map((row, j) => (
                <tr key={j}>
                  {row.map((c, k) => (
                    <td key={k} className="border border-border px-3 py-1.5 text-fg">{inline(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

/** Renders a markdown document: headings, paragraphs, nested lists, quotes, pictures, code fences,
 *  tables and rules. No raw HTML is ever passed through. */
export function Markdown({ content, className, size = "sm", images = true, headingIds = false, codeLabels, ...props }: MarkdownProps) {
  const blocks = useMemo(() => parseBlocks(content), [content]);
  const prefix = typeof headingIds === "string" ? headingIds : "";
  const withIds = headingIds !== false;
  const ids = useMemo(() => (withIds ? headingIndex(blocks, prefix).ids : undefined), [blocks, withIds, prefix]);
  const context: RenderContext = { size: SIZES[size], images, ids, codeLabels };

  return (
    // break-word, not anywhere: a long token wraps in text, while a table keeps its columns and scrolls.
    <div className={cn("space-y-3 wrap-break-word", className)} {...props}>
      {blocks.map((block, i) => renderBlock(block, i, context))}
    </div>
  );
}
