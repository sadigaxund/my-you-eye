// The tokenizer for ini, conf, cfg, properties and env files: line based, `[section]`, `key = value`,
// `key: value`, `export KEY=value`. Every character of the source comes back (check-tokenizers.mjs).
import type { CodeToken, CodeTokenKind } from "./CodeBlock.tokens";

const SPACES = /[ \t\r]+/y;
const EXPORT = /export(?=[ \t]+[^ \t=:])/y;
const VARIABLE = /\$(?:\{[^{}\n]*\}|[A-Za-z_]\w*)/y;
const KEYWORD = /^(?:true|false|yes|no|on|off|null|none)$/i;
const NUMBER = /^[-+]?(?:0x[\da-f]+|\d+(?:\.\d+)?(?:e[-+]?\d+)?)$/i;

function match(re: RegExp, code: string, at: number): string | null {
  re.lastIndex = at;
  return re.exec(code)?.[0] ?? null;
}

/** Where the key ends and which separator follows: `=`, a `:` that reads as one, or only spaces. */
function keyEnd(line: string, start: number) {
  let space = -1;
  for (let i = start; i < line.length; i++) {
    const ch = line[i];
    if (ch === "=" || (ch === ":" && (space < 0 || i + 1 >= line.length || " \t".includes(line[i + 1])))) return i;
    if (space < 0 && (ch === " " || ch === "\t")) space = i;
  }
  return space < 0 ? line.length : space;
}

/** Index just past the quote closing at or after `from`, or -1. */
function closing(code: string, from: number, quote: string) {
  for (let i = from; i < code.length; i++) {
    if (quote === '"' && code[i] === "\\") i++;
    else if (code[i] === quote) return i + 1;
  }
  return -1;
}

function tokenize(code: string, env: boolean): CodeToken[] {
  const tokens: CodeToken[] = [];
  let i = 0;
  let continued = false; // the previous value ended in a backslash
  let unclosed = ""; // quote characters known to have no partner further on
  const push = (end: number, kind: CodeTokenKind) => {
    if (end > i) tokens.push({ text: code.slice(i, end), kind });
    i = Math.max(i, end);
  };
  const skip = () => push(i + (match(SPACES, code, i)?.length ?? 0), "whitespace");
  /** A string, with `$VAR` told apart unless it is single quoted. */
  const text = (end: number, expand: boolean) => {
    let from = i;
    while (expand && from < end) {
      const found = code.slice(from, end).indexOf("$");
      if (found < 0) break;
      const at = from + found;
      const name = match(VARIABLE, code, at);
      if (name && at + name.length <= end) {
        push(at, "string");
        push(at + name.length, "keyword");
        from = i;
      } else from = at + 1;
    }
    push(end, "string");
  };
  let cached = -1; // the current line's end, so a line of many small tokens is searched once
  const lineEnd = () => {
    if (cached < i) {
      const at = code.indexOf("\n", i);
      cached = at < 0 ? code.length : at;
    }
    return cached;
  };

  const value = (end: number) => {
    const quote = code[i];
    if (quote === '"' || quote === "'") {
      // Only env files carry a quoted value over lines.
      let close = -1;
      if (!env) close = closing(code.slice(0, end), i + 1, quote);
      else if (!unclosed.includes(quote)) {
        close = closing(code, i + 1, quote);
        if (close < 0) unclosed += quote;
      }
      if (close < 0) close = end;
      text(close, quote === '"');
      end = lineEnd();
    }
    // The rest of the line: an unquoted value and perhaps an inline comment.
    let comment = i;
    while (comment < end && !((code[comment] === "#" || (!env && code[comment] === ";")) && (comment === 0 || " \t".includes(code[comment - 1])))) comment++;
    let stop = comment;
    while (stop > i && " \t\r".includes(code[stop - 1])) stop--;
    skip();
    if (stop > i) {
      const word = code.slice(i, stop);
      if (KEYWORD.test(word)) push(stop, "keyword");
      else if (NUMBER.test(word)) push(stop, "number");
      else text(stop, true);
    }
    let slashes = 0;
    while (code[stop - 1 - slashes] === "\\") slashes++;
    continued = !env && comment === end && slashes % 2 === 1;
    skip();
    push(end, "comment");
  };

  while (i < code.length) {
    skip();
    const end = lineEnd();
    const ch = code[i];
    if (continued && i < end) value(end);
    else if (i >= end) continued = false;
    else if (ch === "#" || ch === ";" || ch === "!") push(end, "comment");
    else if (ch === "[") {
      push(i + 1, "punctuation");
      const found = code.slice(i, end).indexOf("]");
      const close = i + found;
      if (found >= 0) {
        push(close, "type");
        push(close + 1, "punctuation");
        value(end);
      } else push(end, "type");
    } else if (ch === "{" || ch === "}") push(i + 1, "punctuation");
    else {
      const word = match(EXPORT, code, i);
      if (word) {
        push(i + word.length, "keyword");
        skip();
      }
      let stop = i + keyEnd(code.slice(i, end).replace(/\r$/, ""), 0);
      const separator = stop;
      while (stop > i && " \t".includes(code[stop - 1])) stop--;
      push(stop, "key");
      push(separator, "whitespace");
      skip();
      if (code[i] === "=" || code[i] === ":") push(i + 1, "punctuation");
      skip();
      if (i < end) value(end);
    }
    // `value` may have run over several lines; only a newline right here is consumed.
    if (code[i] === "\n") push(i + 1, "whitespace");
    else if (i < code.length && i === end) i++;
  }
  return tokens;
}

export function tokenizeIni(code: string): CodeToken[] {
  return tokenize(code, false);
}

export function tokenizeEnv(code: string): CodeToken[] {
  return tokenize(code, true);
}
