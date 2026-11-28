import type { ShowcaseEntry } from "../../showcase/types";
import { Badge } from ".";

const entry: ShowcaseEntry = {
  title: "Badge",
  group: "display",
  demos: [
    {
      name: "Variants (solid)",
      render: () => (
        <div className="flex flex-wrap justify-center gap-2">
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="primary">Primary</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="danger">Danger</Badge>
        </div>
      ),
    },
    {
      name: "Variants (soft)",
      render: () => (
        <div className="flex flex-wrap justify-center gap-2">
          <Badge variant="neutral" tone="soft">Neutral</Badge>
          <Badge variant="primary" tone="soft">Primary</Badge>
          <Badge variant="success" tone="soft">Success</Badge>
          <Badge variant="warning" tone="soft">Warning</Badge>
          <Badge variant="danger" tone="soft">Danger</Badge>
        </div>
      ),
    },
    {
      name: "Sizes",
      description: "md is the default chip; sm (22px) fits inside 32px controls such as TagInput size=\"sm\".",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge size="md" variant="primary" tone="soft">Medium</Badge>
          <Badge size="sm" variant="primary" tone="soft">Small</Badge>
          <Badge size="md" variant="success">Medium</Badge>
          <Badge size="sm" variant="success">Small</Badge>
          <Badge size="sm" variant="neutral">
            Supercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocious
          </Badge>
        </div>
      ),
    },
    {
      name: "Long label",
      render: () => (
        <div className="mx-auto flex max-w-sm flex-wrap items-center justify-center gap-2">
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="primary">
            Supercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocious
          </Badge>
          <Badge variant="success">Success</Badge>
        </div>
      ),
    },
  ],
};
export default entry;
