import { useEffect, useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { SeekBar } from ".";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function PlayerDemo() {
  const [pos, setPos] = useState(42);
  
  const [commits, setCommits] = useState(0);
  const [last, setLast] = useState("nothing yet");
  useEffect(() => {
    
    const id = setInterval(() => setPos((p) => (p >= 214 ? 0 : p + 0.25)), 250);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-panel pt-8">
      <SeekBar
        aria-label="Seek"
        min={0}
        max={214}
        step={0.25}
        value={pos}
        buffered={160}
        formatValue={clock}
        onValueCommit={(t) => { setPos(t); setCommits((c) => c + 1); setLast(clock(t)); }}
      />
      <p className="text-sm text-muted font-mono tabular-nums">
        {clock(pos)} / 3:34 · commits {commits} · last seek {last}
      </p>
      <p className="text-sm text-muted">Hover for the time, click or drag to seek, or focus the playhead and use the keys.</p>
    </div>
  );
}

function MediaKeysDemo() {
  const [pos, setPos] = useState(60);
  const [commits, setCommits] = useState(0);
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-panel pt-8">
      <SeekBar
        aria-label="Seek track"
        min={0}
        max={240}
        step={1}
        keyStep={5}
        pageStep={30}
        value={pos}
        buffered={180}
        formatValue={clock}
        onValueChange={setPos}
        onValueCommit={(t) => { setPos(t); setCommits((c) => c + 1); }}
      />
      <p className="text-sm text-muted font-mono tabular-nums">{clock(pos)} / 4:00 · commits {commits}</p>
      <p className="text-sm text-muted">Scrubbing lands on whole seconds. With the playhead focused, arrows move 5 s, Page Up and Page Down 30 s, Home and End jump to the ends.</p>
    </div>
  );
}

function SizesDemo() {
  const [a, setA] = useState(70);
  const [b, setB] = useState(30);
  return (
    <div className="mx-auto flex max-w-md flex-col gap-panel pt-8">
      <SeekBar aria-label="Medium seek bar" value={a} buffered={85} formatValue={(s) => `${s}%`} onValueCommit={setA} />
      <SeekBar aria-label="Small seek bar" size="sm" value={b} buffered={60} formatValue={(s) => `${s}%`} onValueCommit={setB} />
    </div>
  );
}

function StressDemo() {
  const [v, setV] = useState(30);
  const unbroken = "x".repeat(220);
  return (
    <div className="flex flex-col items-center gap-panel pt-8">
      <div className="w-80 flex flex-col gap-2 pt-4">
        <p className="text-sm text-muted">Long hover label is clipped to the bar.</p>
        <SeekBar aria-label="Long label" value={v} onValueCommit={setV} formatValue={(n) => `${n} of ${unbroken}`} />
        <SeekBar aria-label={unbroken} size="sm" value={v} onValueCommit={setV} formatValue={() => "Chapter 7: the extended director's cut of the final act with bonus commentary"} />
      </div>
      <div className="w-80 flex flex-col gap-2">
        <p className="text-sm text-muted">Zero state: no duration (max = 0) is an inert empty bar.</p>
        <SeekBar aria-label="Unknown duration" min={0} max={0} value={0} />
        <p className="text-sm text-muted">Extremes: nothing played with everything buffered, and fully played.</p>
        <SeekBar aria-label="Full buffer" value={0} buffered={100} />
        <SeekBar aria-label="Finished" value={100} buffered={100} />
        <p className="text-sm text-muted">The track ends line up with the times under it.</p>
        <div>
          <SeekBar aria-label="Aligned with its times" min={0} max={214} value={0} buffered={120} />
          <div className="flex justify-between text-xs text-muted tabular-nums"><span>0:00</span><span>3:34</span></div>
        </div>
      </div>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "SeekBar",
  parent: "Slider",
  group: "inputs",
  description: "A single-position seek bar with played and buffered fills, a hover time label and commit-on-release.",
  demos: [
    { name: "Player", description: "A ticking position; a seek calls onValueCommit once.", render: () => <PlayerDemo /> },
    { name: "Media keys", description: "step 1 s for scrubbing, keyStep 5 s for arrows, pageStep 30 s for Page keys.", render: () => <MediaKeysDemo /> },
    { name: "Sizes", render: () => <SizesDemo /> },
    {
      name: "Playhead width",
      description: "--slider-playhead-width on the bar or any ancestor; the ends follow, so the playhead stays inside.",
      render: () => (
        <div className="mx-auto flex max-w-xl flex-col gap-panel">
          <SeekBar aria-label="Seek, at the start" value={0} max={214} formatValue={clock} className="[--slider-playhead-width:0.25rem]" />
          <SeekBar aria-label="Seek, in the middle" value={96} max={214} formatValue={clock} className="[--slider-playhead-width:0.25rem]" />
          <SeekBar aria-label="Seek, at the end" value={214} max={214} formatValue={clock} className="[--slider-playhead-width:0.25rem]" />
        </div>
      ),
    },
    {
      name: "Disabled",
      render: () => (
        <div className="mx-auto max-w-md">
          <SeekBar aria-label="Locked seek bar" value={40} buffered={70} disabled />
        </div>
      ),
    },
    { name: "Stress", render: () => <StressDemo /> },
  ],
};
export default entry;
