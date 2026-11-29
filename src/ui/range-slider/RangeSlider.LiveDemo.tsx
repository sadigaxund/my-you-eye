import { useEffect, useRef, useState } from "react";
import { RangeSlider } from ".";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Showcase demo (kept out of the showcase file for its line budget). */
export function LiveMarkerDemo() {
  const [v, setV] = useState<[number, number]>([10, 100]);
  const [head, setHead] = useState(24);
  const box = useRef<HTMLDivElement>(null);
  // Ticks at 4 Hz only while the demo is on screen and the tab is visible.
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let seen = false;
    let id: ReturnType<typeof setInterval> | undefined;
    const sync = () => {
      const run = seen && !document.hidden;
      if (run && id === undefined) id = setInterval(() => setHead((h) => Math.round((h >= 120 ? 0 : h + 0.25) * 10) / 10), 250);
      if (!run && id !== undefined) { clearInterval(id); id = undefined; }
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); clearInterval(id); };
  }, []);
  return (
    <div ref={box} className="mx-auto flex flex-col gap-panel max-w-xl pt-8">
      <RangeSlider
        aria-label="Live playback"
        min={0}
        max={120}
        markerStep={0.1}
        value={v}
        onValueChange={setV}
        marker={head}
        markerDraggable
        markerLabel="Playhead"
        onMarkerCommit={setHead}
        formatValue={(t) => `${clock(t)}.${Math.round((t % 1) * 10)}`}
        thumbLabels={["Loop start", "Loop end"]}
      />
      <p className="text-sm text-muted font-mono tabular-nums">playhead {head.toFixed(1)} s · 4 updates a second, 0.1 s steps</p>
    </div>
  );
}
