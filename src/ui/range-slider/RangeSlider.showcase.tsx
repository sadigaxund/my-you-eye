import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { RangeSlider } from ".";
import { LiveMarkerDemo } from "./RangeSlider.LiveDemo";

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

function ProgressDemo() {
  const [v, setV] = useState<[number, number]>([20, 190]);
  return (
    <div className="mx-auto flex flex-col gap-panel max-w-xl">
      <RangeSlider
        aria-label="Render progress"
        min={0}
        max={220}
        value={v}
        onValueChange={setV}
        progress={65}
        buffered={150}
        formatValue={clock}
        thumbLabels={["Cut start", "Cut end"]}
      />
      <p className="text-sm text-muted font-mono tabular-nums">
        played 1:05 · rendered 2:30 · cut {clock(v[0])} – {clock(v[1])}
      </p>
    </div>
  );
}

function CategoryDemo() {
  const [v, setV] = useState<[number, number]>([0, 600]);
  return (
    <div className="mx-auto flex flex-col gap-panel max-w-xl">
      <RangeSlider
        aria-label="Listening history"
        min={0}
        max={600}
        value={v}
        onValueChange={setV}
        formatValue={clock}
        overlays={[
          { from: 0, to: 90, tone: "chart-1" },
          { from: 90, to: 200, tone: "chart-2" },
          { from: 200, to: 310, tone: "chart-3" },
          { from: 310, to: 420, tone: "chart-4" },
          { from: 420, to: 510, tone: "chart-5" },
          { from: 510, to: 600, tone: "chart-6" },
        ]}
      />
      <p className="text-sm text-muted">chart-1 to chart-8 give categories (versions, chapters, speakers) their own colour.</p>
      <RangeSlider
        aria-label="Speakers"
        size="sm"
        min={0}
        max={600}
        value={[0, 600]}
        onValueChange={() => undefined}
        overlays={[
          { from: 0, to: 150, tone: "chart-7" },
          { from: 150, to: 300, tone: "chart-8" },
          { from: 300, to: 450, tone: "warning" },
        ]}
      />
    </div>
  );
}

function CommitDemo() {
  const [v, setV] = useState<[number, number]>([25, 75]);
  const [last, setLast] = useState("nothing yet");
  return (
    <div className="mx-auto flex flex-col gap-panel max-w-md">
      <RangeSlider
        aria-label="Filter range"
        min={0}
        max={100}
        value={v}
        onValueChange={setV}
        onValueCommit={(next, thumb) => setLast(`${next[0]} – ${next[1]} (${thumb === 0 ? "start" : "end"} thumb)`)}
      />
      <p className="text-sm text-muted font-mono tabular-nums">live {v[0]} – {v[1]}</p>
      <p className="text-sm text-muted font-mono tabular-nums">committed: {last}</p>
    </div>
  );
}

function SeekDemo() {
  const [v, setV] = useState<[number, number]>([20, 190]);
  const [head, setHead] = useState(65);
  const [last, setLast] = useState("nothing yet");
  const [commits, setCommits] = useState(0);
  return (
    <div className="mx-auto flex flex-col gap-panel max-w-xl pt-8">
      <RangeSlider
        aria-label="Preview seek bar"
        min={0}
        max={220}
        step={1}
        markerStep={0.1}
        value={v}
        onValueChange={setV}
        progress={head}
        buffered={150}
        marker={head}
        markerDraggable
        markerLabel="Playhead"
        onMarkerCommit={(t) => { setHead(t); setLast(clock(t)); setCommits((c) => c + 1); }}
        hoverValue={(t) => (t > 150 ? "not rendered" : null)}
        formatValue={clock}
        thumbLabels={["Cut start", "Cut end"]}
      />
      <p className="text-sm text-muted font-mono tabular-nums">commits {commits} · last seek: {last} (hover, press the track and drag from there, grab the playhead anywhere, or focus it and use the arrow keys)</p>
    </div>
  );
}

function StressDemo() {
  const [a, setA] = useState<[number, number]>([10, 90]);
  const [b, setB] = useState<[number, number]>([0, 0]);
  const longName = "Segment boundary for the extended director's cut of the final act including bonus commentary";
  const unbroken = "x".repeat(220);
  const [c, setC] = useState<[number, number]>([0, 100]);
  const [d, setD] = useState<[number, number]>([0, 0]);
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
        <p className="text-sm text-muted">Progress mode at the extremes: nothing played, everything buffered, thumbs at both ends.</p>
        <RangeSlider aria-label="Full buffer" min={0} max={100} value={c} onValueChange={setC} progress={0} buffered={100} />
        <RangeSlider aria-label="Empty progress" min={0} max={100} value={d} onValueChange={setD} progress={null} buffered={null} />
        <p className="text-sm text-muted">The track ends line up with the times under it.</p>
        <div>
          <RangeSlider aria-label="Clip range" min={0} max={214} value={[0, 214]} onValueChange={() => undefined} overlays={[{ from: 0, to: 30, tone: "warning" }, { from: 180, to: 214, tone: "warning" }]} />
          <div className="flex justify-between text-xs text-muted tabular-nums"><span>0:00</span><span>3:34</span></div>
        </div>
        <p className="text-sm text-muted">Hover label clamps at both ends, even with a very long value.</p>
        <div className="pt-8">
          <RangeSlider
            aria-label="Long hover label"
            min={0}
            max={100}
            value={[10, 90]}
            onValueChange={() => undefined}
            hoverValue={() => unbroken}
            markerDraggable
            marker={50}
            markerLabel={longName}
          />
        </div>
      </div>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "RangeSlider",
  parent: "Slider",
  group: "inputs",
  description: "A two-thumb range slider with a minimum gap, shaded spans, progress layers and a seekable marker.",
  demos: [
    { name: "Basic", render: () => <BasicDemo /> },
    { name: "Min gap", render: () => <MinGapDemo /> },
    { name: "Overlays & marker", description: "A trim editor with silent regions and a playhead.", render: () => <TrimDemo /> },
    {
      name: "Progress layers",
      description: "Solid = played, tint = rendered, grey = pending. The spans outside the thumbs are dimmed.",
      render: () => <ProgressDemo />,
    },
    { name: "Categorical overlays", description: "Overlay tones chart-1 to chart-8 reuse the chart palette.", render: () => <CategoryDemo /> },
    { name: "Commit event", description: "onValueCommit fires on release, or 300 ms after the last key.", render: () => <CommitDemo /> },
    {
      name: "Seek bar",
      description: "A hover label with a note past the rendered part; the playhead drags and takes arrow keys.",
      render: () => <SeekDemo />,
    },
    {
      name: "Live marker",
      description: "A playhead fed 4 times a second glides on the compositor; the track and thumbs stay put.",
      render: () => <LiveMarkerDemo />,
    },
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
