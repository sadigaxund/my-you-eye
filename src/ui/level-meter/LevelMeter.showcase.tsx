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
      name: "Faint rest, soft live",
      description: "restTone=\"faint\" at restLevel 0.08, height 1.25rem, intensity=\"soft\" (70%). Play to see the tone appear.",
      render: () => <LiveToneDemo restTone="faint" restLevel={0.08} height="1.25rem" intensity="soft" />,
    },
    {
      name: "Rest and heights",
      description: "restLevel and height at rest: the default look, a faint 8% rest, and custom heights.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-stack">
          <LevelMeter bars={32} />
          <LevelMeter bars={32} restTone="faint" restLevel={0.08} intensity="soft" height="1.25rem" />
          <LevelMeter bars={32} restTone="faint" restLevel={0.08} tone="neutral" height="2rem" />
        </div>
      ),
    },
    {
      name: "Linear bins",
      description: "mapping=\"linear\": one FFT bin per bar, lowest frequency on the left.",
      render: () => <LiveToneDemo mapping="linear" bars={48} />,
    },
    {
      name: "Linear response, 4px bars",
      description: 'curve={1}, mapping="linear" from bin 2, restMode="floor", barRadius="ui-sm", gap 0.125rem: bar i = bin[i + 2] / 2.2 %.',
      render: () => <LiveToneDemo bars={26} height="1.25rem" restTone="faint" restLevel={0.08} intensity="soft" mapping="linear" startBin={2} curve={1} gain={255 / 220} restMode="floor" barRadius="ui-sm" gap={0.125} />,
    },
    {
      name: "Analyser arrives late",
      description: "source is an inline getter and live is already true: the meter picks the analyser up on the frames after Play creates it.",
      render: () => <LiveToneDemo late bars={32} />,
    },
    {
      name: "Bar radius and gap",
      description: "Real bar boxes at rest: none, ui-sm, ui and a wider gap.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-stack">
          <LevelMeter bars={26} barRadius="none" height="1.25rem" restLevel={0.5} />
          <LevelMeter bars={26} barRadius="ui-sm" height="1.25rem" restLevel={0.5} />
          <LevelMeter bars={26} barRadius="ui" height="1.25rem" restLevel={0.5} gap={0.375} />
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
          <LevelMeter bars={64} mapping="linear" restTone="faint" restLevel={0.08} height="0.5rem" />
          <LevelMeter bars={256} barRadius="ui-sm" gap={0.5} live source={() => null} />
          <LevelMeter bars={40} barRadius="ui" restLevel={0} />
        </div>
      ),
    },
  ],
};
export default entry;
