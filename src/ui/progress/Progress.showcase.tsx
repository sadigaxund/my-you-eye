import type { ShowcaseEntry } from "../../showcase/types";
import { Progress } from ".";
import { Card, CardContent } from "../card";

const entry: ShowcaseEntry = {
  title: "Progress",
  group: "feedback",
  demos: [
    {
      name: "Variants",
      render: () => (
        <div className="flex flex-col gap-4 max-w-xs mx-auto">
          <Progress value={65} variant="default" label="Processing" />
          <Progress value={100} variant="success" label="Complete" />
          <Progress value={45} variant="warning" label="Warning" />
          <Progress value={22} variant="danger" label="Failed" />
        </div>
      ),
    },
    {
      name: "No label",
      render: () => (
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <Progress value={30} />
          <Progress value={75} variant="success" />
        </div>
      ),
    },
    {
      name: "Sizes",
      description: "md is the default; xs is a 2px square-ended line and hides its label.",
      render: () => (
        <div className="flex flex-col gap-4 max-w-xs mx-auto">
          <Progress size="md" value={60} label="Medium" />
          <Progress size="sm" value={60} label="Small" />
          <Progress size="xs" value={60} label="Extra small" />
          <Progress size="xs" value={60} label="Extra small, label shown" showLabel />
        </div>
      ),
    },
    {
      name: "Segments",
      description: "Equal-share cells in one track, each filled to its own percentage.",
      render: () => (
        <div className="flex flex-col gap-4 max-w-xs mx-auto">
          <Progress size="md" label="Cache then process" segments={[{ value: 100, variant: "success" }, { value: 40 }]} />
          <Progress size="sm" label="Three phases" segments={[{ value: 100, variant: "success" }, { value: 70, variant: "warning" }, { value: 0 }]} />
          <Progress size="xs" label="Export progress" segments={[{ value: 100, variant: "success" }, { value: 40 }]} />
        </div>
      ),
    },
    {
      name: "Flush on a card edge",
      render: () => (
        <div className="flex justify-center">
          <Card className="max-w-sm w-full overflow-hidden">
            <Progress size="xs" label="Export progress" segments={[{ value: 100, variant: "success" }, { value: 40 }]} />
            <CardContent className="pt-panel">Exporting 12 tracks to FLAC.</CardContent>
          </Card>
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="mx-auto flex flex-col gap-4 w-80">
          <Progress value={64} label="A very long progress label that goes on and on for a realistic worst case" />
          <Progress value={64} label="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" />
          <Progress value={0} label="Empty" />
          <Progress size="xs" label="No segments" segments={[]} />
        </div>
      ),
    },
  ],
};
export default entry;
