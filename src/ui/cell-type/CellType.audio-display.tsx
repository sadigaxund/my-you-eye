import { useCallback, useEffect, useRef, useState } from "react";
import { Slider } from "../slider";
import { Button } from "../button";
import { viewOf } from "../../lib/view-of";
import type { CellTypeLabels } from "./CellType.labels";

export function AudioDisplay({ value, labels }: { value: unknown; labels: Required<CellTypeLabels> }) {
  const src = String(value);
  const r = useRef<HTMLAudioElement>(null);
  const [p, setP] = useState(false);
  const [t, setT] = useState(0);
  const [d, setD] = useState(0);
  const toggle = useCallback(() => {
    const a = r.current; if (!a) return;
    if (p) { a.pause(); setP(false); return; }
    if (a.ended || a.currentTime >= a.duration - 0.01) a.currentTime = 0;
    a.play(); setP(true);
  }, [p]);
  const seek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const a = r.current; if (!a) return;
    a.currentTime = Number(e.target.value);
    setT(a.currentTime);
  }, []);
  // `timeupdate` only fires ~4x/second (the HTML spec's floor, not this
  // browser's), so driving the seek thumb from it alone reads as low-fps
  // during playback. Drive it from rAF instead while playing — cancelled
  // on pause/unmount — for a smooth ~60fps thumb; `timeupdate` still fires
  // and would be harmless, but rAF supersedes it, so there's no reason to
  // keep both updating the same state (AGENTS.md TODO A11). This is plain
  // DOM/UI polish outside src/motion/ — not the frame-driven animation
  // tier, so rAF here is unrelated to (and doesn't conflict with)
  // AGENTS.md §9c's "no wall-clock APIs" rule, which scopes to src/motion/.
  useEffect(() => {
    if (!p) return;
    const view = viewOf(r.current);
    let raf: number;
    const tick = () => {
      setT(r.current?.currentTime ?? 0);
      raf = view.requestAnimationFrame(tick);
    };
    raf = view.requestAnimationFrame(tick);
    return () => view.cancelAnimationFrame(raf);
  }, [p]);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
  return (
    <span className="inline-flex items-center gap-inline text-xs min-w-audio-min" onClick={(e) => e.stopPropagation()}>
      <audio ref={r} src={src} onLoadedMetadata={() => setD(r.current?.duration ?? 0)} onEnded={() => setP(false)} />
      <Button type="button" variant="ghost" size="icon-sm" onClick={toggle} aria-label={p ? labels.pause : labels.play}>
        {p ? <svg aria-hidden="true" viewBox="0 0 10 10" className="size-3 fill-current"><rect x="1" y="1" width="3" height="8" rx="0.5" /><rect x="6" y="1" width="3" height="8" rx="0.5" /></svg>
          : <svg aria-hidden="true" viewBox="0 0 10 10" className="size-3 fill-current"><path d="M2 1l7 4-7 4V1z" /></svg>}
      </Button>
      <Slider aria-label={labels.seek} size="sm" min={0} max={d || 1} step={0.1} value={t} onChange={seek} className="flex-1" />
      {/* Times read left to right whatever the page does. */}
      {/* eslint-disable-next-line no-restricted-syntax -- reason: digits of a timeline, set dir="ltr" */}
      <span dir="ltr" className="font-mono tabular-nums text-muted shrink-0 w-audio-time text-right whitespace-nowrap">{d ? `${fmt(t)} / ${fmt(d)}` : "--:-- / --:--"}</span>
    </span>
  );
}
