import type { ShowcaseEntry } from "../../showcase/types";
import { CodeBlock } from ".";
import { tokensDemos } from "./CodeBlock.showcase.tokens";

const python = `def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b`;

const json = `{
  "name": "example",
  "version": "1.0.0",
  "dependencies": {
    "react": "^19.0.0"
  }
}`;

const longLine = `const veryLongVariableNameThatForcesHorizontalScrolling = someFunctionCall(argumentOne, argumentTwo, argumentThree, argumentFour);`;

const typescript = `interface User {
  id: number;
  name: string;
  email: string;
  active: boolean;
}

async function fetchUser(id: number): Promise<User | null> {
  const res = await fetch(\`/api/users/\${id}\`);
  if (!res.ok) return null;
  return res.json();
}

// Usage
const user = await fetchUser(42);
console.log(user?.name ?? "Unknown");`;

const cssSample = `.card {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  border-radius: var(--radius-ui);
  background: var(--color-surface);
}

.card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

@media (prefers-color-scheme: dark) {
  .card { background: var(--color-bg); }
}`;

const htmlSample = `<article class="post">
  <header>
    <h2><a href="/post/42">Hello World</a></h2>
    <time datetime="2026-07-17">July 17, 2026</time>
  </header>
  <p>Welcome to my blog.</p>
  <footer><a href="/tags">#tech</a></footer>
</article>`;

const sqlSample = `SELECT u.id, u.name, COUNT(o.id) AS orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.active = TRUE
  AND u.created_at > '2026-01-01'
GROUP BY u.id, u.name
ORDER BY orders DESC
LIMIT 10;`;

const yamlSample = `# GitHub Actions workflow
name: CI
on:
  push:
    branches: [main]
  pull_request:
    types: [opened, synchronize]

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - name: Install
        run: npm ci
      - name: Test
        run: npm test`;


const entry: ShowcaseEntry = {
  title: "CodeBlock",
  group: "display",
  demos: [
    {
      name: "Bare (no header, no language)",
      render: () => (
        <CodeBlock code={python} />
      ),
    },
    {
      name: "Language-only (badge overlay, no header bar)",
      render: () => (
        <CodeBlock code={python} language="python" />
      ),
    },
    {
      name: "With header + language",
      render: () => (
        <CodeBlock code={json} language="json" header="package.json" />
      ),
    },
    {
      name: "Elevated",
      render: () => (
        <CodeBlock code={python} language="python" header="fib.py" variant="elevated" />
      ),
    },
    {
      name: "Line numbers",
      render: () => (
        <CodeBlock code={python} language="python" header="fib.py" showLineNumbers />
      ),
    },
    {
      name: "No wrap (horizontal scroll)",
      render: () => (
        <CodeBlock code={longLine} language="ts" header="scroll.ts" wrap={false} showLineNumbers />
      ),
    },
    {
      name: "Syntax highlighting (TS)",
      render: () => (
        <CodeBlock code={typescript} language="typescript" header="api.ts" showLineNumbers highlight />
      ),
    },
    {
      name: "Line highlights",
      render: () => (
        <CodeBlock code={typescript} language="typescript" header="api.ts" highlightLines={[1, 2, 3, 4, 5]} showLineNumbers highlight />
      ),
    },
    {
      name: "Line highlights (implicit gutter)",
      render: () => (
        <CodeBlock code={python} language="python" header="fib.py" highlightLines={[1, 3, 5]} />
      ),
    },
    {
      name: "Multi-color highlights",
      render: () => (
        <CodeBlock
          code={typescript}
          language="typescript"
          header="api.ts"
          showLineNumbers
          highlight
          highlightGroups={[
            { lines: [1, 2, 3, 5], color: "primary" },
            { lines: [10, 11, 12], color: "warning" },
            { lines: [14], color: "success" },
          ]}
        />
      ),
    },
    {
      name: "Substring highlights",
      render: () => {
        const sample = `function process(order: Order): Result {\n  if (!order.valid) throw new Error("Bad order");\n  const total = order.items.reduce((s, i) => s + i.price, 0);\n  return { id: order.id, total, status: "done" };\n}`;
        return (
          <CodeBlock
            code={sample}
            language="typescript"
            header="process.ts"
            showLineNumbers
            highlight
            // `match` rather than char offsets — see HighlightRangeDef. Each
            // of these names the token it highlights, so the demo is also
            // readable as documentation.
            highlightRanges={[
              { line: 2, match: "!order.valid", color: "danger" },
              { line: 3, match: "order.items.reduce((s, i) => s + i.price, 0)", color: "warning" },
              { line: 4, match: "{ id: order.id, total, status: \"done\" }", color: "success" },
            ]}
          />
        );
      },
    },
    {
      name: "Substring highlights on a long line (wrap forced off)",
      description: "highlightRanges forces wrap={false} internally so every rect stays on its own logical line, even though wrap is left at its default of true here.",
      render: () => (
        <CodeBlock
          code={`const veryLongVariableNameThatWouldNormallyWrapOntoASecondVisualLine = computeSomethingExpensive(argumentOne, argumentTwo, argumentThree);\nconst ok = true;`}
          language="typescript"
          header="long.ts"
          showLineNumbers
          highlightRanges={[
            { line: 1, match: "computeSomethingExpensive", color: "danger" },
            { line: 2, match: "ok", color: "success" },
          ]}
        />
      ),
    },
    {
      name: "Merged highlights",
      render: () => (
        <CodeBlock
          code={`class OrderService {\n  async submit(order: Order) {\n    if (order.items.length === 0) {\n      throw new ValidationError(\n        "Order must have items"\n      );\n    }\n    const total = order.items\n      .map((i) => i.price * i.qty)\n      .reduce((s, v) => s + v, 0);\n    return this.repo.save({ ...order, total });\n  }\n}`}
          language="typescript"
          header="order.ts"
          showLineNumbers
          highlight
          highlightRanges={[
            { line: 3, match: "if (order.items.length === 0) {", color: "primary" },
            { line: 4, match: "throw new ValidationError(", color: "primary" },
            { line: 5, match: '"Order must have items"', color: "primary" },
            { line: 6, match: ");", color: "primary" },
            { line: 7, match: "}", color: "primary" },
          ]}
        />
      ),
    },
    {
      name: "Focus range (dims everything outside it)",
      description: "focusRange dims lines outside [start, end] with the opacity-focus-dim token, which CodeScene uses to spotlight the lines a step is talking about while Camera frames them.",
      render: () => (
        <CodeBlock code={typescript} language="typescript" header="api.ts" showLineNumbers highlight focusRange={[8, 12]} />
      ),
    },
    {
      name: "Bare (embedded in another surface)",
      description: "bare drops the header bar and the block's own background and border, leaving only a hover-revealed copy button, for a CodeBlock inside a surface that already has its own chrome such as CellType's JSON and code cell previews.",
      render: () => (
        <div className="rounded-ui border border-border bg-surface-elevated p-3">
          <CodeBlock code={json} language="json" highlight bare />
        </div>
      ),
    },
    {
      name: "Syntax highlighting (CSS / HTML / SQL / YAML / Python)",
      render: () => (
        <div className="flex flex-col gap-4">
          <CodeBlock code={cssSample} language="css" header="card.css" highlight />
          <CodeBlock code={htmlSample} language="html" header="post.html" highlight />
          <CodeBlock code={sqlSample} language="sql" header="query.sql" highlight />
          <CodeBlock code={yamlSample} language="yaml" header="ci.yml" highlight />
          <CodeBlock code={python} language="python" header="fib.py" highlight />
        </div>
      ),
    },
    {
      name: "Sizes",
      description: "size=\"xs\" (default), \"sm\", and \"inherit\" which follows the surrounding text. The gutter tracks the code at every size.",
      render: () => (
        <div className="flex flex-col gap-4">
          <CodeBlock code={python} language="python" header="xs (default)" showLineNumbers />
          <CodeBlock code={python} language="python" header="sm" size="sm" showLineNumbers />
          <div className="text-lg">
            <p className="mb-2">Body text at text-lg, with a block that inherits it:</p>
            <CodeBlock code={python} language="python" header="inherit" size="inherit" showLineNumbers />
          </div>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "A 220-character unbroken token, a long header and an empty block inside a w-80 container at each size.",
      render: () => (
        <div className="flex flex-wrap gap-6">
          <div className="w-80">
            <CodeBlock
              code={"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA\nshort"}
              header="a-very-long-realistic-file-name-for-the-stress-demo.config.ts"
              language="typescript"
              size="sm"
              showLineNumbers
            />
          </div>
          <div className="w-80 text-lg">
            <CodeBlock code="" header="empty" size="inherit" showLineNumbers />
          </div>
        </div>
      ),
    },
    ...tokensDemos,
  ],
};
export default entry;
