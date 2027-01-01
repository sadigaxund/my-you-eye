import type { ShowcaseEntry } from "../../showcase/types";
import { CodeBlock } from "../code-block";
import { Image } from "../image";
import { Step, Steps } from ".";

const SHOT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='280'%3E%3Crect width='640' height='280' fill='gray' fill-opacity='.25'/%3E%3Crect x='32' y='32' width='240' height='24' fill='gray' fill-opacity='.45'/%3E%3Crect x='32' y='80' width='576' height='168' fill='gray' fill-opacity='.2'/%3E%3C/svg%3E";
const LONG = "x".repeat(220);

const entry: ShowcaseEntry = {
  title: "Steps",
  group: "display",
  description: "A numbered list of things to do, each with room for text, code and pictures.",
  demos: [
    {
      name: "Installation",
      description: "Title and content share one edge; a line joins the numbers.",
      render: () => (
        <div className="mx-auto max-w-xl">
          <Steps aria-label="Installation">
            <Step title="Install the package">
              <CodeBlock code="npm install my-you-eye" language="shell" />
            </Step>
            <Step title="Import the styles once">
              <p className="text-sm text-muted">Add the stylesheet to your app's entry file, before your own styles.</p>
              <CodeBlock code={'import "my-you-eye/styles.css";'} language="ts" />
            </Step>
            <Step title="Check the result">
              <Image src={SHOT} alt="The settings page after installation" aspect="auto" className="w-full" />
            </Step>
          </Steps>
        </div>
      ),
    },
    {
      name: "Start number and headings",
      description: "start continues an earlier list; titleAs puts titles in the page outline.",
      render: () => (
        <div className="mx-auto max-w-xl">
          <Steps start={4} aria-label="Publishing">
            <Step titleAs="h4" title="Tag the release" />
            <Step titleAs="h4" title="Publish to the registry">
              <p className="text-sm text-muted">The publish job takes a few minutes.</p>
            </Step>
          </Steps>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "220-character token, a long title, a step with no children and an empty list.",
      render: () => (
        <div className="mx-auto w-80">
          <Steps aria-label="Stress">
            <Step title={LONG}>
              <p className="text-sm text-muted">{LONG}</p>
              <CodeBlock code={"curl https://example.com/" + LONG} language="shell" />
            </Step>
            <Step title="Open the settings of the workspace you want to move, then choose the export format that matches the new server" />
            <Step title="Done" />
          </Steps>
          <Steps aria-label="Empty" />
        </div>
      ),
    },
  ],
};
export default entry;
