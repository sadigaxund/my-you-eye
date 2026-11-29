import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Slider } from ".";

function SnapDemo() {
  const [pitch, setPitch] = useState(0);
  const [commits, setCommits] = useState(0);
  const [stepPitch, setStepPitch] = useState(0);
  const [stepCommits, setStepCommits] = useState(0);
  return (
    <div className="max-w-xs mx-auto space-y-4">
      <Slider
        label="Pitch (snap on release)"
        showValue
        min={-12}
        max={12}
        step={1}
        snap="release"
        value={pitch}
        onValueChange={setPitch}
        onValueCommit={() => setCommits((c) => c + 1)}
      />
      <p className="text-sm text-muted font-mono tabular-nums">value {pitch} · commits {commits}</p>
      <Slider
        label="Pitch (default snap)"
        showValue
        min={-12}
        max={12}
        step={1}
        value={stepPitch}
        onValueChange={setStepPitch}
        onValueCommit={() => setStepCommits((c) => c + 1)}
      />
      <p className="text-sm text-muted font-mono tabular-nums">value {stepPitch} · step commits {stepCommits}</p>
      <Slider label="Free value" showValue min={0} max={1} step="any" defaultValue={0.25} snap="release" />
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "Slider",
  group: "inputs",
  demos: [
    {
      name: "Basic slider",
      render: () => (
        <div className="max-w-xs mx-auto space-y-4">
          <Slider defaultValue={50} />
          <Slider defaultValue={30} label="Volume" showValue />
          <Slider defaultValue={75} label="Brightness" showValue min={0} max={200} />
        </div>
      ),
    },
    {
      name: "Sizes",
      description: "size=\"sm\" is the compact, unlabelled track used when a Slider is composed inline (e.g. CellType's AudioDisplay seek bar).",
      render: () => (
        <div className="max-w-xs mx-auto space-y-4">
          <Slider defaultValue={40} size="sm" />
          <Slider defaultValue={65} size="md" />
        </div>
      ),
    },
    {
      name: "Snap on release",
      description: "snap=\"release\": the knob follows the pointer freely and settles on the nearest step; onValueCommit fires once per release or key step.",
      render: () => <SnapDemo />,
    },
  ],
};
export default entry;
