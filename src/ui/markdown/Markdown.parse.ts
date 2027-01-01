// The block parser and heading ids. Every line is looked at a bounded number of times (nesting is
// capped) and no pattern backtracks super-linearly: the document is untrusted input.
import { inlineText } from "./Markdown.inline";

export type Block =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; start: number; items: Block[][] }
  | { type: "quote"; blocks: Block[] }
  | { type: "code"; code: string; language?: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "rule" };

/** Lists and quotes nested deeper than this stay plain text, so hostile input cannot overflow the stack. */
const MAX_DEPTH = 8;
const HEADING = /^(#{1,6})\s+(.+)/;
const MARKER = /^( {0,3})([-*]|(\d{1,9})[.)])(\s+)(.+)/;
const QUOTE = /^ {0,3}>/;
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;

const indentOf = (line: string) => line.length - line.replace(/^ +/, "").length;
const isBlank = (line: string) => line.trim() === "";

/** Whether `line` begins a block of its own, so it cannot be a wrapped (lazy) line of the one before. */
function startsBlock(line: string) {
  return HEADING.test(line) || line.startsWith("```") || line.startsWith("|") || QUOTE.test(line) || RULE.test(line) || MARKER.test(line);
}

/** A list or quote may follow a paragraph line directly; a number other than 1 may not (CommonMark). */
function interruptsParagraph(line: string) {
  if (QUOTE.test(line)) return true;
  const marker = MARKER.exec(line);
  return marker !== null && (marker[3] === undefined || Number(marker[3]) === 1) && !RULE.test(line);
}

function nextContent(lines: string[], from: number) {
  let i = from;
  while (i < lines.length && isBlank(lines[i])) i++;
  return i;
}

function parseList(lines: string[], from: number, first: RegExpExecArray, depth: number): [Block, number] {
  const ordered = first[3] !== undefined;
  const indent = first[1].length;
  const items: Block[][] = [];
  let marker: RegExpExecArray | null = first;
  let i = from;
  while (marker) {
    const [, lead, bullet, , gap, text] = marker;
    // Five or more spaces after the marker are content, not alignment.
    const column = lead.length + bullet.length + (gap.length > 4 ? 1 : gap.length);
    const body = [text];
    let fenced = text.startsWith("```");
    let j = i + 1;
    while (j < lines.length) {
      const line = lines[j];
      if (isBlank(line)) {
        const k = nextContent(lines, j);
        if (k >= lines.length || indentOf(lines[k]) < indent + 2) break;
        while (j < k) {
          body.push("");
          j++;
        }
        continue;
      }
      let part: string;
      if (indentOf(line) >= indent + 2) part = line.slice(Math.min(indentOf(line), column));
      else if (!fenced && body[body.length - 1] !== "" && !startsBlock(line)) part = line.trimStart();
      else break;
      if (part.startsWith("```")) fenced = !fenced;
      body.push(part);
      j++;
    }
    items.push(parseLines(body, depth + 1));
    i = j;
    const k = nextContent(lines, j);
    marker = k < lines.length && !RULE.test(lines[k]) ? MARKER.exec(lines[k]) : null;
    if (marker && (marker[1].length >= indent + 2 || (marker[3] !== undefined) !== ordered)) marker = null;
    if (marker) i = k;
  }
  return [{ type: "list", ordered, start: ordered ? Number(first[3]) : 1, items }, i];
}

function parseLines(lines: string[], depth: number): Block[] {
  const blocks: Block[] = [];
  const nest = depth < MAX_DEPTH;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line === "") {
      i++;
      continue;
    }

    const heading = line.match(HEADING);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1].length, text: heading[2] });
      i++;
      continue;
    }

    if (line.startsWith("```")) {
      const language = line.slice(3).trim() || undefined;
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ type: "code", code: codeLines.join("\n"), language });
      continue;
    }

    if (line.startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        tableLines.push(lines[i]);
        i++;
      }
      if (tableLines.length >= 2 && /^[\s|:-]+$/.test(tableLines[1])) {
        const parseRow = (row: string) => row.split("|").slice(1, -1).map((c) => c.trim());
        blocks.push({ type: "table", headers: parseRow(tableLines[0]), rows: tableLines.slice(2).map(parseRow) });
      }
      continue;
    }

    if (RULE.test(line)) {
      blocks.push({ type: "rule" });
      i++;
      continue;
    }

    if (nest && QUOTE.test(line)) {
      const body: string[] = [];
      while (i < lines.length) {
        const next = lines[i];
        if (QUOTE.test(next)) body.push(next.replace(/^ {0,3}> ?/, ""));
        else if (!isBlank(next) && !startsBlock(next) && !isBlank(body[body.length - 1])) body.push(next);
        else break;
        i++;
      }
      blocks.push({ type: "quote", blocks: parseLines(body, depth + 1) });
      continue;
    }

    const marker = nest ? MARKER.exec(line) : null;
    if (marker) {
      const [list, end] = parseList(lines, i, marker, depth);
      blocks.push(list);
      i = end;
      continue;
    }

    const paraLines: string[] = [line];
    i++;
    while (i < lines.length && lines[i] !== "" && !(nest && interruptsParagraph(lines[i]))) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push({ type: "paragraph", text: paraLines.join(" ") });
  }

  return blocks;
}

export function parseBlocks(content: string): Block[] {
  // Leading tabs count as four columns, so tab-indented nesting works.
  const lines = content.split(/\r?\n/).map((line) => (line.startsWith("\t") ? line.replace(/^\t+/, (t) => "    ".repeat(t.length)) : line));
  return parseLines(lines, 0);
}

export interface MarkdownHeading {
  id: string;
  /** The heading's visible text, inline markup stripped. */
  text: string;
  level: number;
}

function slug(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-") || "section";
}

/** Ids for every heading, in document order (headings inside lists and quotes included). */
export function headingIndex(blocks: Block[], prefix: string) {
  const list: MarkdownHeading[] = [];
  const ids = new Map<Block, string>();
  const taken = new Set<string>();
  const counters = new Map<string, number>();
  const walk = (group: Block[]) => {
    for (const block of group) {
      if (block.type === "quote") walk(block.blocks);
      else if (block.type === "list") block.items.forEach(walk);
      else if (block.type === "heading") {
        const text = inlineText(block.text);
        const base = slug(text);
        let n = counters.get(base) ?? 0;
        let id = base;
        while (taken.has(id)) id = `${base}-${++n}`;
        counters.set(base, n);
        taken.add(id);
        ids.set(block, prefix + id);
        list.push({ id: prefix + id, text, level: block.level });
      }
    }
  };
  walk(blocks);
  return { list, ids };
}

/** The headings of a document with exactly the ids `<Markdown headingIds>` gives them. Pass the same
 *  string as `prefix` when `headingIds` is a string. */
export function markdownHeadings(content: string, { prefix = "" }: { prefix?: string } = {}): MarkdownHeading[] {
  return headingIndex(parseBlocks(content), prefix).list;
}
