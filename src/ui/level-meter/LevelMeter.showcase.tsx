import type { ShowcaseEntry } from "../../showcase/types";
import { LevelMeter } from ".";
import { LiveToneDemo } from "./LevelMeter.LiveDemo";

const entry: ShowcaseEntry = {
  title: "LevelMeter",
  group: "feedback",
  description: "Live audio bars read from an AnalyserNode, drawn without React renders; flat at rest.",
  demos: [
    {
      name: "Live",
      description: "A silent test tone feeds an AnalyserNode; the meter reads it each frame.",
      render: () => <LiveToneDemo />,
    },
    {
      name: "Sizes and tones",
      description: "Static bars at rest. Heights come from the size token, colour from tone.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-stack">
          <LevelMeter size="sm" tone="primary" bars={32} />
          <LevelMeter size="md" tone="primary" bars={32} />
          <LevelMeter size="sm" tone="neutral" bars={32} />
          <LevelMeter size="md" tone="neutral" bars={32} />
        </div>
      ),
    },
    {
      name: "At rest",
      description: "Not live, no source, or reduced motion: flat bars, no animation frames.",
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <LevelMeter aria-label="Idle level" live={false} />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "One bar, 128 bars, a null source, inside a narrow container.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-stack">
          <LevelMeter bars={1} />
          <LevelMeter bars={128} />
          <LevelMeter source={null} live bars={24} size="sm" tone="neutral" />
          <LevelMeter bars={256} className="max-w-24" />
        </div>
      ),
    },
  ],
};
export default entry;
