// The TOML tokenizer. Like the YAML one, every character of the source comes back in some token, in
// order (scripts/check-tokenizers.mjs). All patterns are sticky and the cursor only moves forward, so
// unterminated input costs the same as finished input.
import type { CodeToken, CodeTokenKind } from "./CodeBlock.tokens";

const SPACES = /[ \t\r]+/y;
const COMMENT = /#[^\r\n]*/y;
const BARE_KEY = /[A-Za-z0-9_-]+/y;
/** Date, date-time or time. `T` may be a space, so this is tried before the bare word. */
const DATE = /(?:\d{4}-\d\d-\d\d(?:[Tt ]\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:[Zz]|[-+]\d\d:\d\d)?)?|\d\d:\d\d(?::\d\d(?:\.\d+)?)?)(?=[\s,\]}#]|$)/y;
const BARE_VALUE = /[^\s,[\]{}#="']+/y;
const NUMBER = /^(?:[-+]?(?:inf|nan)|0x[\da-fA-F_]+|0o[0-7_]+|0b[01_]+|[-+]?\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][-+]?\d[\d_]*)?)$/;

function match(re: RegExp, code: string, at: number): string | null {
  re.lastIndex = at;
  return re.exec(code)?.[0] ?? null;
}

/** Index just past the string opening at `start`. A single-line string stops at the line's end when
 * unterminated; a `"""` / `'''` one runs to the end of the input. */
function stringEnd(code: string, start: number) {
  const quote = code[start];
  const long = code[start + 1] === quote && code[start + 2] === quote;
  let i = start + (long ? 3 : 1);
  while (i < code.length) {
    const ch = code[i];
    if (quote === '"' && ch === "\\") i += 2;
    else if (!long && ch === "\n") return i;
    else if (ch !== quote) i++;
    else if (!long) return i + 1;
    else if (code[i + 1] === quote && code[i + 2] === quote) {
      // Up to two quotes may sit right before the closing three.
      let end = i + 3;
      while (end < i + 5 && code[end] === quote) end++;
      return end;
    } else i++;
  }
  return code.length;
}

export function tokenizeToml(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  /** Open `[` and `{` of values; arrays may span lines. */
  const open: string[] = [];
  let i = 0;
  let key = true; // the next word is a key
  let header = false; // inside a `[table]` line
  const push = (end: number, kind: CodeTokenKind) => {
    if (end > i) tokens.push({ text: code.slice(i, end), kind });
    i = Math.max(i, end);
  };

  while (i < code.length) {
    const ch = code[i];
    const spaces = match(SPACES, code, i);
    if (spaces) push(i + spaces.length, "whitespace");
    else if (ch === "\n") {
      push(i + 1, "whitespace");
      header = false;
      if (open.length === 0) key = true;
    } else if (ch === "#") push(i + match(COMMENT, code, i)!.length, "comment");
    else if (header) {
      const bare = match(BARE_KEY, code, i);
      if (bare) push(i + bare.length, "type");
      else if (ch === '"' || ch === "'") push(stringEnd(code, i), "type");
      else push(i + 1, "punctuation");
    } else if (key && ch === "[" && open.length === 0) {
      header = true;
      push(i + (code[i + 1] === "[" ? 2 : 1), "punctuation");
    } else if (ch === '"' || ch === "'") push(stringEnd(code, i), key ? "key" : "string");
    else if (ch === "=") {
      key = false;
      push(i + 1, "punctuation");
    } else if (ch === "[" || ch === "{") {
      open.push(ch);
      key = ch === "{";
      push(i + 1, "punctuation");
    } else if (ch === "]" || ch === "}") {
      open.pop();
      key = false;
      push(i + 1, "punctuation");
    } else if (ch === ",") {
      key = open[open.length - 1] === "{";
      push(i + 1, "punctuation");
    } else if (key) {
      const bare = match(BARE_KEY, code, i);
      push(i + (bare?.length ?? 1), bare ? "key" : "punctuation");
    } else {
      const date = match(DATE, code, i);
      const word = date ?? match(BARE_VALUE, code, i) ?? ch;
      push(i + word.length, date || NUMBER.test(word) ? "number" : word === "true" || word === "false" ? "keyword" : "identifier");
    }
  }
  return tokens;
}
