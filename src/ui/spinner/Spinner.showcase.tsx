import type { ShowcaseEntry } from "../../showcase/types";
import { Spinner } from ".";

const entry: ShowcaseEntry = {
  title: "Spinner",
  group: "feedback",
  demos: [
    {
      name: "Sizes",
      render: () => (
        <div className="flex items-center justify-center gap-4">
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </div>
      ),
    },
    {
      name: "Translated",
      description: "label is what screen readers hear while it turns.",
      render: () => (
        <div className="flex justify-center">
          <Spinner label="Wird geladen" />
        </div>
      ),
    },
  ],
};
export default entry;
