// The YAML tokenizer. Its one hard rule, enforced by scripts/check-tokenizers.mjs: every character
// of the source comes back in some token, in order. A highlighted block is what readers select and
// retype, so a dropped space or comment is a broken file.
import type { CodeToken, CodeTokenKind } from "./CodeBlock.tokens";

/** Only a WHOLE scalar is a keyword or a number: `yes please` and `30s` are strings. */
const KEYWORD = /^(?:true|false|yes|no|null|on|off|~)$/i;
const NUMBER = /^(?:[-+]?(?:\d[\d_]*(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?|0x[\da-f_]+|0o[0-7_]+|[-+]?\.(?:inf|nan))$/i;
/** `|`, `>` with optional chomping/indent indicators, followed by nothing but a comment. */
const BLOCK_INDICATOR = /[|>][-+\d]*(?=\s*$|\s+#)/y;
const SPACES = /\s+/y;
const PROPERTY = /[&*!][^\s,[\]{}]*/y;
const DOCUMENT_MARK = /(?:---|\.\.\.)(?=\s|$)/y;
const ENTRY_MARK = /[-?](?=\s|$)/y;
const FLOW = "[]{},";

interface State {
  /** Open `[`/`{` count; may span lines. */
  flow: number;
  /** Indent of the node owning an open block scalar, or null outside one. */
  block: number | null;
}

function isBlank(ch: string | undefined) {
  return ch === undefined || ch === " " || ch === "\t";
}

function match(re: RegExp, line: string, at: number): string | null {
  re.lastIndex = at;
  return re.exec(line)?.[0] ?? null;
}

/** Index just past the closing quote, or the line's end when unterminated. */
function quoteEnd(line: string, start: number) {
  const quote = line[start];
  let i = start + 1;
  while (i < line.length) {
    if (quote === '"' && line[i] === "\\") i += 2;
    else if (line[i] !== quote) i++;
    else if (quote === "'" && line[i + 1] === "'") i += 2;
    else return i + 1;
  }
  return line.length;
}

/** A plain (unquoted) scalar ends before `: `, before ` #`, and inside a flow collection at `,[]{}`. */
function plainEnd(line: string, start: number, flow: number) {
  let i = start;
  for (; i < line.length; i++) {
    const ch = line[i];
    if (ch === ":" && (isBlank(line[i + 1]) || (flow > 0 && FLOW.includes(line[i + 1])))) break;
    if (ch === "#" && isBlank(line[i - 1])) break;
    if (flow > 0 && FLOW.includes(ch)) break;
  }
  while (i > start && isBlank(line[i - 1])) i--;
  return i;
}

function tokenizeLine(line: string, state: State, tokens: CodeToken[]) {
  let i = 0;
  const push = (end: number, kind: CodeTokenKind) => {
    if (end > i) tokens.push({ text: line.slice(i, end), kind });
    i = Math.max(i, end);
  };
  const skip = () => push(i + (match(SPACES, line, i)?.length ?? 0), "whitespace");

  skip();
  const indent = i;
  if (state.block !== null) {
    // Blank lines never close a block scalar; a dedent does.
    if (i >= line.length) return;
    if (indent > state.block) return push(line.length, "string");
    state.block = null;
  }

  let owner = indent; // column a block scalar's body has to be indented past
  if (state.flow === 0) {
    const mark = indent === 0 ? match(DOCUMENT_MARK, line, i) : null;
    if (mark) {
      push(i + mark.length, "punctuation");
      owner = -1;
      skip();
    }
    while (match(ENTRY_MARK, line, i)) {
      owner = i;
      push(i + 1, "punctuation");
      skip();
    }
  }

  while (i < line.length) {
    const ch = line[i];
    const startsWord = i === 0 || isBlank(line[i - 1]);
    const property = match(PROPERTY, line, i);
    const indicator = state.flow === 0 ? match(BLOCK_INDICATOR, line, i) : null;
    if (match(SPACES, line, i)) skip();
    else if (ch === "#" && startsWord) push(line.length, "comment");
    else if (property) push(i + property.length, "type");
    else if (indicator) {
      push(i + indicator.length, "operator");
      state.block = owner;
    } else if (ch === "[" || ch === "{") {
      state.flow++;
      push(i + 1, "punctuation");
    } else if (state.flow > 0 && FLOW.includes(ch)) {
      if (ch === "]" || ch === "}") state.flow--;
      push(i + 1, "punctuation");
    } else if (ch === ":" && (isBlank(line[i + 1]) || state.flow > 0)) push(i + 1, "punctuation");
    else {
      const quoted = ch === '"' || ch === "'";
      const end = quoted ? quoteEnd(line, i) : Math.max(plainEnd(line, i, state.flow), i + 1);
      let next = end;
      while (next < line.length && isBlank(line[next])) next++;
      // Only a colon followed by a space (or the line's end) makes a key; JSON-style `{"a":1}` is
      // the exception YAML itself allows after a quoted key inside a flow collection.
      const isKey = line[next] === ":" && (isBlank(line[next + 1]) || (state.flow > 0 && (quoted || FLOW.includes(line[next + 1]))));
      if (isKey) owner = i;
      const word = line.slice(i, end);
      push(end, isKey ? "key" : quoted ? "string" : KEYWORD.test(word) ? "keyword" : NUMBER.test(word) ? "number" : "string");
    }
  }
}

export function tokenizeYaml(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const state: State = { flow: 0, block: null };
  code.split("\n").forEach((raw, index) => {
    if (index > 0) tokens.push({ text: "\n", kind: "whitespace" });
    // CRLF: keep the `\r` but classify the line without it.
    const cr = raw.endsWith("\r");
    tokenizeLine(cr ? raw.slice(0, -1) : raw, state, tokens);
    if (cr) tokens.push({ text: "\r", kind: "whitespace" });
  });
  return tokens;
}
