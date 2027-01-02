// The lint rules shipped to apps (`my-you-eye/eslint`, AGENTS.md §10). Each rule needs cases in CASES: code it must
// refuse and, as important, code it must let pass, because a false alarm breaks the build of every app that has it.
// Also fails when a rule is missing from the preset or from references/lint.md.
import { readdirSync, readFileSync } from "node:fs";
import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import config, { rules } from "../eslint/index.js";

const jsx = (attributes) => `const x = <header ${attributes} />;`;
const CASES = {
  "no-blur-on-pinned-bar": {
    refuse: [
      jsx('className="sticky top-0 backdrop-blur"'),
      jsx('className="fixed inset-x-0 top-0 bg-bg/80 backdrop-blur-md"'),
      jsx('className="md:sticky top-0 supports-[backdrop-filter:blur(0)]:backdrop-blur-[6px]"'),
      jsx('className="!sticky backdrop-blur-ui!"'),
      jsx('className="sticky [backdrop-filter:blur(8px)]"'),
      jsx("className={`sticky top-0 ${wide} backdrop-blur-lg`}"),
      jsx('className={cn("sticky top-0", "backdrop-blur", className)}'),
      jsx('className={cn("sticky top-0", scrolled && "backdrop-blur")}'),
      jsx('className={clsx("sticky", { "backdrop-blur-sm": scrolled })}'),
      jsx('className={cn("sticky", a ? "backdrop-blur" : "bg-bg")}'),
      jsx('className="sticky" style={{ backdropFilter: "blur(8px)" }}'),
      jsx('className="backdrop-blur" style={{ position: "fixed" }}'),
      jsx('style={{ position: "sticky", backdropFilter: "blur(8px)" }}'),
      jsx('className="sticky inset-0 backdrop-blur"'),
      'const bar = "sticky top-0 backdrop-blur";',
      'const bar = cn("sticky", "backdrop-blur");',
      'const bar = cva("sticky top-0 backdrop-blur", { variants: { size: { sm: "h-8", md: "h-10" } } });',
      'const bar = cva("sticky top-0", { variants: { look: { glass: "backdrop-blur", solid: "bg-bg" } } });',
      'const el = <TitleBar className="sticky top-0 backdrop-blur" />;',
    ],
    pass: [
      jsx('className="sticky top-0 bg-bg"'),
      jsx('className="bar-solid sticky top-0 z-10"'),
      jsx('className="bar-solid sticky backdrop-blur"'),
      jsx('className="rounded-ui backdrop-blur"'),
      jsx('className="sticky backdrop-blur-none"'),
      jsx('className="sticky backdrop-blur-0"'),
      jsx('className="fixed inset-0 bg-overlay backdrop-blur-sm"'),
      jsx('className="sticky backdrop-brightness-50"'),
      jsx('className="table-fixed backdrop-blur"'),
      jsx('className={pinned ? "sticky top-0" : "backdrop-blur"}'),
      jsx('className={cn(pinned ? "sticky" : "backdrop-blur", "p-2")}'),
      jsx('className={other("sticky", "backdrop-blur")}'),
      jsx('className="sticky" style={{ backdropFilter: "none" }}'),
      jsx("className={className} style={style} {...rest}"),
      'const bar = cva("p-2", { variants: { look: { pinned: "sticky", glass: "backdrop-blur" } } });',
      'const text = "a sticky note";',
      'const el = <div className="sticky top-0"><div className="backdrop-blur" /></div>;',
    ],
  },
};

const problems = [];
const files = readdirSync(new URL("../eslint/rules", import.meta.url)).map((f) => f.replace(/\.js$/, ""));
const guide = readFileSync(new URL("../references/lint.md", import.meta.url), "utf8");
for (const name of files) {
  if (!rules[name]) problems.push(`${name}: not listed in eslint/index.js`);
  if (!config.rules[`my-you-eye/${name}`]) problems.push(`${name}: not turned on in the preset`);
  if (!guide.includes(`\n## ${name}\n`)) problems.push(`${name}: no section in references/lint.md`);
  if (!CASES[name]?.refuse.length || !CASES[name]?.pass.length) problems.push(`${name}: needs cases to refuse and to let pass`);
}

// RuleTester runs at once when describe/it are plain calls.
RuleTester.describe = (_, run) => run();
RuleTester.it = (code, run) => {
  try {
    run();
  } catch (error) {
    problems.push(`${code}\n      ${error.message.split("\n")[0]}`);
  }
};
const tester = new RuleTester({ languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } } });
let count = 0;
for (const name of files.filter((f) => rules[f] && CASES[f])) {
  const { refuse, pass } = CASES[name];
  tester.run(name, rules[name], { valid: pass, invalid: refuse.map((code) => ({ code, errors: 1 })) });
  count += refuse.length + pass.length;
}

if (problems.length) {
  console.error(`❌ Lint rules for apps:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(`✅ Lint rules for apps: ${files.length} rule(s), ${count} cases`);
