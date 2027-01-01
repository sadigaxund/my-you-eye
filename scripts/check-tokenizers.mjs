// The built-in highlighters must never lose, invent or reorder a character (#260, #261): what a
// highlighted block shows is what readers select and retype. Bundles the TypeScript sources with
// esbuild (already installed with tsup) and runs every language over awkward samples, both as a flat
// stream and split per line; also pins the YAML token kinds that were once wrong.
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bundle = await build({
  stdin: { contents: 'export { tokenize, splitTokensByLine } from "./src/ui/code-block/CodeBlock.highlight";', resolveDir: root, loader: "ts" },
  bundle: true, write: false, format: "esm", platform: "node", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});
const { tokenize, splitTokensByLine } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);

const SAMPLES = {
  ts: [
    'const a: number = 0x1F + 1_000;\n// note\n/* block */\nfunction f<T>(x?: T) { return x ?? `t ${x}`; }\n',
    "let s = 'unterminated\n", "let t = `unterminated\n\n", "/* unterminated\ncomment", "a\\", '"\\', ".5e+3...x",
  ],
  jsx: ['<Button variant="primary" onClick={() => go()}>Save</Button>\n', "<a href='x"],
  json: [
    '{ "a": true, "b": null,\n  "c": -1.5e3, "d": [false ,true\t] }\n', '{"open', "truex falsey nullable", "true", '"a\\',
  ],
  bash: ['#!/bin/sh\necho "$HOME ${PATH:-x}" \'single\'   # comment\n', 'echo "unterminated\nnext', "${open", "a \\\n  b\n\n"],
  css: [
    '@media (min-width: 40rem) {\n  .card:hover, a::before, #id { margin: 0 auto; content: "x"; }\n}\n',
    "a { color: red } b:focus {}", "/* unterminated", 'a::after { content: "open', "li:nth-child(2n+1){}",
  ],
  html: [
    '<!doctype html>\n<!-- c -->\n<div class="a" data-x=\'1\'>\n  Text & more\n  <br />\n</div>\n',
    "<!-- unterminated", '<a href="open', "<", "</", "<?xml",
  ],
  python: [
    '@wraps(f)\ndef g(x: int = 0xFF) -> None:\n    """Doc\n    string."""\n    return f"{x}"  # end\n',
    '"""unterminated\n', "'open\n", "f'open", ".5j",
  ],
  sql: ["SELECT * FROM t WHERE a = 'x''y' -- c\n/* b */ LIMIT 10;\n", "SELECT 'open\n", "/* unterminated"],
  yaml: [
    '# head\nservices:\n  app:\n    image: "nginx:1.27"   # pinned\n    ports:\n      - "8000:8000"\n      - ./music:/music   # your music\n    security_opt:\n      - no-new-privileges:true\n',
    '  PUID: "1000"       # the owner\n  B: /x      # c\n',
    "- a: 12abc\n- b: 30s\nd: 2026-01-01\ne: trueish x\nf: yes please\ng: -\nh: ~\n",
    "- - a\n  - 'b': 'it''s'   # q\n\"c d\": url: http://x/#frag\n",
    "script: |\n  echo hi   # not a comment\n\n  done\nfolded: >-\n  text\nnext: 1\n",
    '---\nflow: [a, "b", {c: 1, "d":true}]  # f\nbase: &base\n  x: *base\n  <<: !tag v\n...\n',
    'open: "unterminated   \n  more\n', "open: 'x", "{[", "]}", "key:\n", "-\n- \n   \n\n", ":", "a :  b  ", "\t- x\t# t",
  ],
};
const ALIASES = { tsx: "ts", js: "ts", tsconfig: "json", sh: "bash", scss: "css", xml: "html", py: "python", yml: "yaml", pgsql: "sql" };

const failures = [];
let count = 0;
for (const [language, samples] of Object.entries({ ...SAMPLES, ...Object.fromEntries(Object.entries(ALIASES).map(([a, b]) => [a, SAMPLES[b]])) })) {
  for (const sample of [...samples, "", "\n", "x\n\n\n", "\n\nx"]) {
    for (const source of [sample, sample.replace(/\n/g, "\r\n")]) {
      count++;
      const tokens = tokenize(source, language);
      const flat = tokens.map((t) => t.text).join("");
      const lines = splitTokensByLine(tokens);
      const joined = lines.map((line) => line.map((t) => t.text).join("")).join("\n");
      if (flat !== source) failures.push(`${language} ${JSON.stringify(source)} -> ${JSON.stringify(flat)}`);
      else if (joined !== source || lines.length !== source.split("\n").length) failures.push(`${language} per line ${JSON.stringify(source)} -> ${JSON.stringify(joined)} (${lines.length} lines)`);
    }
  }
}

/** [source, text, kind] — `source` must yield a token with exactly this text and kind. */
const KINDS = [
  ['  - "8000:8000"', " ", "whitespace"],
  ['  - "8000:8000"', '"8000:8000"', "string"],
  ["- ./music:/music   # your music", "# your music", "comment"],
  ["- ./music:/music   # your music", "   ", "whitespace"],
  ["- no-new-privileges:true", "no-new-privileges:true", "string"],
  ["url: http://x", "http://x", "string"],
  ['PUID: "1000"       # the owner', "# the owner", "comment"],
  ['PUID: "1000"       # the owner', "       ", "whitespace"],
  ["B: /x      # c", "      ", "whitespace"],
  ["a: b#c", "b#c", "string"],
  ["- key: value", "key", "key"],
  ["- 'a b': 1", "'a b'", "key"],
  ['"a": 1', '"a"', "key"],
  ["- - a", "a", "string"],
  ["a: 12abc", "12abc", "string"],
  ["a: 30s", "30s", "string"],
  ["a: 2026-01-01", "2026-01-01", "string"],
  ["a: trueish x", "trueish x", "string"],
  ["a: yes please", "yes please", "string"],
  ["a: Yes", "Yes", "keyword"],
  ["a: ~", "~", "keyword"],
  ["- off  # c", "off", "keyword"],
  ["a: -1.5e3", "-1.5e3", "number"],
  ["a: |\n  x: y # z", "x: y # z", "string"],
  ["a: true\r\nb: 1", "true", "keyword"],
];
for (const [source, text, kind] of KINDS) {
  if (!tokenize(source, "yaml").some((t) => t.text === text && t.kind === kind)) {
    failures.push(`yaml ${JSON.stringify(source)}: expected ${kind} ${JSON.stringify(text)}, got ${JSON.stringify(tokenize(source, "yaml"))}`);
  }
}

if (failures.length) {
  console.error(`check-tokenizers: ${failures.length} failure(s)`);
  for (const f of failures) console.error("  " + f);
  process.exit(1);
}
console.log(`check-tokenizers: ${count} samples round-trip flat and per line; ${KINDS.length} YAML token kinds as expected`);
