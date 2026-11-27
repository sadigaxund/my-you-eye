import type { ShowcaseDemo } from "../../showcase/types";
import { CodeBlock } from ".";

// #54: `size` and the --code-block-font-size token.
const python = `def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b`;

export const sizeDemos: ShowcaseDemo[] = [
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
];
