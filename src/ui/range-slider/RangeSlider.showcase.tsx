import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { RangeSlider } from ".";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function BasicDemo() {
  const [md, setMd] = useState<[number, number]>([20, 70]);
  const [sm, setSm] = useState<[number, number]>([35, 55]);
  return (
    <div className="mx-auto flex flex-col gap-panel max-w-md">
      <RangeSlider aria-label="Volume range" min={0} max={100} value={md} onValueChange={setMd} />
      <p className="text-sm text-muted font-mono tabular-nums">{md[0]} – {md[1]}</p>
      <RangeSlider aria-label="Compact range" size="sm" min={0} max={100} value={sm} onValueChange={setSm} />
      <p className="text-sm text-muted font-mono tabular-nums">{sm[0]} – {sm[1]}</p>
    </div>
  );
}

function MinGapDemo() {
  const [v, setV] = useState<[number, number]>([30, 50]);
  return (
    <div className="mx-auto flex flex-col gap-panel max-w-md">
      <RangeSlider aria-label="Clip length" min={0} max={100} minGap={15} value={v} onValueChange={setV} />
      <p className="text-sm text-muted">Thumbs always stay at least 15 apart ({v[0]} – {v[1]}).</p>
    </div>
  );
}

function TrimDemo() {
  const [v, setV] = useState<[number, number]>([12, 168]);
  const [head, setHead] = useState(64);
  return (
    <div className="mx-auto flex flex-col gap-panel max-w-xl">
      <RangeSlider
        aria-label="Trim track"
        min={0}
        max={210}
        minGap={5}
        value={v}
        onValueChange={setV}
        marker={head}
        onSeek={setHead}
        formatValue={clock}
        thumbLabels={["Trim start", "Trim end"]}
        overlays={[
          { from: 0, to: 12, tone: "warning" },
          { from: 88, to: 104, tone: "warning" },
          { from: 196, to: 210, tone: "danger" },
        ]}
      />
      <p className="text-sm text-muted font-mono tabular-nums">
        {clock(v[0])} – {clock(v[1])} · playhead {clock(head)} (click the track to seek)
      </p>
    </div>
  );
}

function StressDemo() {
  const [a, setA] = useState<[number, number]>([10, 90]);
  const [b, setB] = useState<[number, number]>([0, 0]);
  const longName = "Segment boundary for the extended director's cut of the final act including bonus commentary";
  const unbroken = "x".repeat(220);
  return (
    <div className="flex flex-col items-center gap-panel">
      <div className="w-80 flex flex-col gap-2">
        <RangeSlider
          aria-label={longName}
          min={0}
          max={100}
          minGap={80}
          value={a}
          onValueChange={setA}
          thumbLabels={[longName, unbroken]}
          formatValue={(n) => `${n} of ${unbroken}`}
        />
        <p className="text-sm text-muted truncate" title={longName}>{longName}</p>
        <p className="text-sm text-muted truncate" title={unbroken}>{unbroken}</p>
      </div>
      <div className="w-80 flex flex-col gap-2">
        <p className="text-sm text-muted">Zero state: empty range (min = max), thumbs stacked.</p>
        <RangeSlider aria-label="Empty range" min={5} max={5} value={b} onValueChange={setB} marker={5} />
        <p className="text-sm text-muted">Thumbs stacked at the same value stay grabbable (last-moved on top).</p>
        <RangeSlider aria-label="Stacked thumbs" min={0} max={100} value={[50, 50]} onValueChange={() => undefined} />
      </div>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "RangeSlider",
  group: "inputs",
  description: "A two-thumb range slider with a minimum gap, shaded spans and a position marker.",
  demos: [
    { name: "Basic", render: () => <BasicDemo /> },
    { name: "Min gap", render: () => <MinGapDemo /> },
    { name: "Overlays & marker", description: "A trim editor with silent regions and a playhead.", render: () => <TrimDemo /> },
    {
      name: "Disabled",
      render: () => (
        <div className="mx-auto max-w-md">
          <RangeSlider aria-label="Locked range" min={0} max={100} value={[25, 75]} onValueChange={() => undefined} disabled />
        </div>
      ),
    },
    { name: "Stress", render: () => <StressDemo /> },
  ],
};
export default entry;
