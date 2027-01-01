import type { ShowcaseEntry } from "../../showcase/types";
import { Markdown } from ".";

const sample = `# Heading 1

## Heading 2

### Heading 3

A paragraph with **bold**, *italic*, \`inline code\`, and a [link](https://example.com). You can also have **bold with *nested* italic** inside.

- List item one
- List item two that is a bit longer to demonstrate text wrapping in list items
- List item three

\`\`\`javascript
// Code block
function hello() {
  console.log("Hello, world!");
}
\`\`\`

#### Heading 4

Another paragraph after the code block. This one is deliberately a bit longer so it wraps across multiple lines and creates a more realistic reading experience.

- Apples
- Oranges
- Carrots
- Broccoli

\`\`\`
npm run dev
\`\`\`

##### Heading 5

| Package | Version | Status |
|---------|---------|--------|
| @radix-ui/react-dialog | 1.1.x | Stable |
| @radix-ui/react-select | 2.1.x | Stable |
| @radix-ui/react-tooltip | 1.2.x | Beta |

A final paragraph with a trailing [link back](#).`;

const guide = `## Install

1. Download the file.
2. Open its **Properties**:
   - tick *Unblock*,
   - press \`OK\`.
3. Allow it to run.

- First point that is long
and goes on here.
- Second

![Player](favicon.svg "The player")

> A note about the download.
>
> It can hold several paragraphs and a [link](#install).

---

That is all.`;

const page = `# Backups

Backups run every night at two and are kept for thirty days.

## Restore

1. Pick a day.
2. Press **Restore**.`;

const stress = `## Supercalifragilisticexpialidocious_release_notes_for_the_very_long_named_component_2026

1. ${"x".repeat(220)}
2. A step whose sentence is long enough to wrap several times inside a narrow column, because readers paste whole paragraphs into a single numbered step and expect the marker to stay beside its first line.
   - Nested once
     - Nested twice
       - Nested three times

> https://example.com/${"path/".repeat(30)}

![A picture that is not there](missing.png)`;

const entry: ShowcaseEntry = {
  title: "Markdown",
  group: "display",
  demos: [
    {
      name: "Rendered markdown",
      render: () => (
        <div className="max-w-lg mx-auto">
          <Markdown content={sample} />
        </div>
      ),
    },
    {
      name: "Lists, quotes and pictures",
      description: "Numbered and nested lists, wrapped items, pictures, block quotes and rules.",
      render: () => (
        <div className="max-w-lg mx-auto">
          <Markdown content={guide} />
        </div>
      ),
    },
    {
      name: "Reading size",
      description: "size=\"md\" is for reading a page; size=\"inherit\" follows the container.",
      render: () => (
        <div className="flex flex-wrap gap-6">
          <Markdown content={page} size="md" className="w-72" />
          <div className="text-xs w-72">
            <Markdown content={page} size="inherit" />
          </div>
        </div>
      ),
    },
    {
      name: "Without pictures",
      description: "images={false} shows alt text only, for text you do not trust.",
      render: () => <Markdown content={guide} images={false} className="max-w-lg mx-auto" />,
    },
    {
      name: "Stress",
      description: "A 220-character token, deep nesting, a broken picture and empty content, in 20rem.",
      render: () => (
        <div className="w-80">
          <Markdown content={stress} className="wrap-anywhere" />
          <Markdown content="" />
        </div>
      ),
    },
  ],
};
export default entry;
