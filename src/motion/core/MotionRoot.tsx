import { forwardRef } from "react";
import type { ComponentType, ReactNode } from "react";
import { DomDriver } from "./DomDriver";
import type { DomDriverHandle } from "./DomDriver";

export interface MotionRootLiveProps {
  /** "live" runs a browser clock (DomDriver); "video" takes the Remotion driver passed as `driver`. */
  mode: "live";
  /** Motion content driven by this root. */
  children: ReactNode;
  /** Live mode frames per second; default 30. */
  fps?: number;
  /** Live mode clock length in frames; playback and seeking stop at it. */
  durationInFrames?: number;
  /** Live mode: start playing on mount; default true. */
  autoPlay?: boolean;
  /** Live mode: wrap around at the end (or start, when reversed) instead of stopping; default false. */
  loop?: boolean;
  /** Live mode playback speed multiplier; default 1. */
  rate?: number;
  /** Live mode: start playing backwards; default false. */
  reverse?: boolean;
  /** Live mode: called with the frame number on every frame update. */
  onFrame?: (frame: number) => void;
}

export interface MotionRootVideoProps {
  mode: "video";
  children: ReactNode;
  /**
   * The video driver component. Pass `RemotionDriver`, imported from
   * `"my-you-eye/motion/remotion"` — that is the ONLY module allowed to
   * import `remotion` (TODO.md D1/2b). MotionRoot itself stays
   * remotion-free so it can ship in the default `my-you-eye/motion` entry
   * alongside every primitive, without pulling a video renderer into a
   * plain-UI consumer's bundle.
   */
  driver: ComponentType<{ children: ReactNode }>;
}

export type MotionRootProps = MotionRootLiveProps | MotionRootVideoProps;

/**
 * The single public entry point (TODO.md B1/D2). Mounts the right driver for
 * the mode: `DomDriver` directly for `"live"`, or whichever component you
 * pass as `driver` for `"video"` (in practice always `RemotionDriver`).
 * Every primitive downstream reads time exclusively through `useTimeline()`
 * — it never knows or cares which branch ran.
 *
 * The ref (only meaningful in `mode="live"`) exposes `DomDriverHandle` —
 * `play()` / `pause()` / `seek()` / `toggleReverse()` / `setRate()` — for
 * building scrub/replay UI around a live preview.
 */
export const MotionRoot = forwardRef<DomDriverHandle, MotionRootProps>(function MotionRoot(props, ref) {
  if (props.mode === "video") {
    const Driver = props.driver;
    return <Driver>{props.children}</Driver>;
  }
  const { children, fps, durationInFrames, autoPlay, loop, rate, reverse, onFrame } = props;
  return (
    <DomDriver
      ref={ref}
      fps={fps}
      durationInFrames={durationInFrames}
      autoPlay={autoPlay}
      loop={loop}
      rate={rate}
      reverse={reverse}
      onFrame={onFrame}
    >
      {children}
    </DomDriver>
  );
});
