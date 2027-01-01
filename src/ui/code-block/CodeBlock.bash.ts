// The shell tokenizer. It tells the command word and its options apart from the arguments; it is not
// a parser. Every character of the source comes back (scripts/check-tokenizers.mjs), and the cursor
// only moves forward.
import type { CodeToken, CodeTokenKind } from "./CodeBlock.tokens";

const SPACES = /[ \t\r]+/y;
const VARIABLE = /\$(?:[A-Za-z_]\w*|[0-9@#?$!*-])/y;
const ASSIGNMENT = /[A-Za-z_]\w*(?=\+?=)/y;
const HEREDOC = /<<(?!<)-?[ \t]*(?:(["'])([^"'\n]+)\1|\\?([A-Za-z_][\w.-]*))/y;
/** One word: up to a space, an operator, a quote or an expansion. A backslash takes the next character. */
const WORD = /(?:[^\s|&;()<>"'`$\\]+|\\.)+/y;
const OPERATOR = /&&|\|\||;;|\|&|<<<|>>|>&|<&|&>|[|&;<>()`{}]/y;
const KEYWORDS = new Set(["if", "then", "elif", "else", "fi", "for", "while", "until", "do", "done", "case", "esac", "in", "function", "select", "time", "!"]);
/** Keywords and commands after which another command follows. */
const BEFORE_COMMAND = new Set(["if", "then", "elif", "else", "while", "until", "do", "time", "!", "sudo", "env", "exec", "nohup", "command"]);
/** `sudo` options that take the next word as their value. */
const SUDO_VALUE = /^-[ugpCDhrtU]$/;

function match(re: RegExp, code: string, at: number): string | null {
  re.lastIndex = at;
  return re.exec(code)?.[0] ?? null;
}

export function tokenizeBash(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const heredocs: string[] = [];
  let i = 0;
  let command = true; // the next word is a command
  let sudo = false;
  let skipWord = false; // the value of a sudo option
  const push = (end: number, kind: CodeTokenKind) => {
    if (end > i) tokens.push({ text: code.slice(i, end), kind });
    i = Math.max(i, end);
  };
  /** A word or string has been read: what comes next is an argument. */
  const argument = () => {
    if (skipWord) skipWord = false;
    else command = false;
  };
  const lineEnd = () => {
    const at = code.indexOf("\n", i);
    return at < 0 ? code.length : at;
  };
  /** The bodies of the heredocs opened on the line just ended. */
  const bodies = () => {
    while (heredocs.length && i < code.length) {
      const end = lineEnd();
      const done = code.slice(i, end).trim() === heredocs[0];
      push(end, done ? "keyword" : "string");
      if (done) heredocs.shift();
      if (code[i] === "\n") push(i + 1, "whitespace");
    }
  };

  while (i < code.length) {
    const ch = code[i];
    const wordStart = i === 0 || /[\s|&;()<>`]/.test(code[i - 1]);
    const spaces = match(SPACES, code, i);
    if (spaces) push(i + spaces.length, "whitespace");
    else if (ch === "\n") {
      push(i + 1, "whitespace");
      command = true;
      sudo = skipWord = false;
      bodies();
    } else if (ch === "\\" && (code[i + 1] === "\n" || code[i + 1] === "\r")) {
      // A continued line: the command goes on, so `command` stays as it is.
      push(i + 1, "punctuation");
      push(i + (match(SPACES, code, i)?.length ?? 0), "whitespace");
      if (code[i] === "\n") push(i + 1, "whitespace");
    } else if (ch === "#" && wordStart) push(lineEnd(), "comment");
    else if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < code.length && code[j] !== ch) j += ch === '"' && code[j] === "\\" ? 2 : 1;
      push(Math.min(j + 1, code.length), "string");
      argument();
    } else if (ch === "$" && code[i + 1] === "(") {
      push(i + 2, "punctuation");
      command = true;
      skipWord = false;
    } else if (ch === "$" && code[i + 1] === "{") {
      let j = i + 2;
      for (let depth = 1; j < code.length && depth > 0 && code[j] !== "\n"; j++) {
        if (code[j] === "{") depth++;
        if (code[j] === "}") depth--;
      }
      push(j, "keyword");
      argument();
    } else if (ch === "$") {
      const name = match(VARIABLE, code, i);
      push(i + (name?.length ?? 1), name ? "keyword" : "punctuation");
      // A lone `$` before a space is a prompt: the command is still to come.
      if (name) argument();
    } else {
      HEREDOC.lastIndex = i;
      const heredoc = ch === "<" ? HEREDOC.exec(code) : null;
      if (heredoc) {
        heredocs.push(heredoc[2] ?? heredoc[3]);
        push(i + 2, "punctuation");
        push(i + heredoc[0].length - 2, "string");
        continue;
      }
      // `{` and `}` are operators only on their own; inside a word they are part of it (`a{1,2}`).
      const operator = (ch === "{" || ch === "}") && !(wordStart && /^[\s;]?$/.test(code[i + 1] ?? "")) ? null : match(OPERATOR, code, i);
      if (operator) {
        push(i + operator.length, "punctuation");
        if (!/[<>]/.test(operator)) {
          command = operator !== ")" && operator !== "}";
          sudo = skipWord = false;
        }
        continue;
      }
      const assignment = command && wordStart ? match(ASSIGNMENT, code, i) : null;
      if (assignment) {
        push(i + assignment.length, "key");
        push(i + (code[i] === "+" ? 2 : 1), "punctuation");
        // The value belongs to the assignment; the command still follows.
        const value = match(WORD, code, i);
        if (value) push(i + value.length, "identifier");
        else if (code[i] === '"' || code[i] === "'" || code[i] === "$") skipWord = true;
        continue;
      }
      const word = match(WORD, code, i) ?? ch;
      const redirected = code[i + word.length] === ">" || code[i + word.length] === "<" || /[<>]/.test(code[i - 1] ?? "") || /[<>][ \t]+$/.test(code.slice(Math.max(0, i - 4), i));
      if (!wordStart) push(i + word.length, "identifier");
      else if (word.startsWith("-") && word.length > 1 && !skipWord) {
        const equals = word.indexOf("=");
        push(i + (equals < 0 ? word.length : equals), "type");
        if (equals >= 0) push(i + word.length - equals, "identifier");
        if (sudo && SUDO_VALUE.test(word)) skipWord = true;
      } else if (redirected || skipWord) {
        push(i + word.length, "identifier");
        skipWord = false;
      } else if (command && KEYWORDS.has(word)) {
        push(i + word.length, "keyword");
        command = BEFORE_COMMAND.has(word);
      } else if (command && word !== "[" && word !== "[[") {
        push(i + word.length, "tag");
        command = BEFORE_COMMAND.has(word);
        sudo = word === "sudo";
      } else {
        push(i + word.length, word === "in" ? "keyword" : "identifier");
        command = false;
      }
    }
  }
  return tokens;
}
