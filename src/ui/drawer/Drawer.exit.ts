/**
 * The exit of a swiped bottom sheet (#238). It starts on release, from the dragged offset and at
 * the finger's speed, and runs on the compositor; `close` is called only once the sheet is off
 * screen, so the app's rendering can never stall it.
 */

/** Speed is measured over the last moments of the drag, not from `pointerdown`. */
const RECENT_MS = 80;
/** A sample this close to the window's start was still moving; an older one was being held. */
const HELD_MS = 20;
const MIN_EXIT_MS = 120;
const MAX_EXIT_MS = 280;
/** Time for the app to commit its close before an open sheet counts as refused. */
const REFUSAL_GRACE_MS = 100;

export interface Sample { y: number; t: number }

/** Appends a pointer sample, keeping one from before the window as its starting position. */
export function addSample(samples: Sample[], y: number, t: number): void {
  samples.push({ y, t });
  while (samples.length > 2 && samples[1].t <= t - RECENT_MS) samples.shift();
}

/** Downward speed in px/ms at the last sample. A hold before it counts as standing still. */
export function recentSpeed(samples: Sample[]): number {
  const last = samples[samples.length - 1];
  const from = last.t - RECENT_MS;
  let base = samples[0];
  for (const p of samples) if (p.t <= from) base = p.t > from - HELD_MS ? p : { y: p.y, t: from };
  return (last.y - base.y) / Math.max(last.t - base.t, 1);
}

export interface SheetExit {
  el: HTMLElement;
  /** Stop the exit and bring the sheet back to rest (reopened, or the app refused to close). */
  reset: () => void;
}

export function startSheetExit(
  el: HTMLElement,
  overlay: HTMLElement | null,
  dy: number,
  speed: number,
  close: () => void,
  onReset: () => void,
): SheetExit {
  const height = el.offsetHeight;
  const left = Math.max(height - dy, 1);
  const duration = Math.min(MAX_EXIT_MS, Math.max(MIN_EXIT_MS, (1.5 * left) / Math.max(speed, 0.01)));
  // Initial slope of the curve = the finger's speed, so the sheet neither jumps nor stops.
  const slope = Math.min(3.8, Math.max(1, (speed * duration) / left));
  const how: KeyframeAnimationOptions = { duration, easing: `cubic-bezier(0.25, ${0.25 * slope}, 0.6, 1)`, fill: "forwards" };
  const runs = [el.animate([{ transform: `translateY(${dy}px)` }, { transform: `translateY(${height}px)` }], how)];
  if (overlay) runs.push(overlay.animate([{ opacity: 1 }, { opacity: 0 }], how));
  // Else the animation waits for its first painted frame, 50-80ms later on a busy page.
  for (const run of runs) run.startTime = document.timeline.currentTime;

  const pointerEvents = el.style.pointerEvents;
  el.style.pointerEvents = "none"; // no second gesture on a leaving sheet

  let timer: ReturnType<typeof setTimeout> | undefined;
  let done = false;
  const isOpen = () => el.isConnected && el.getAttribute("data-state") === "open";
  const reset = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    for (const run of runs) run.cancel();
    // Dropping `animation: none` replays sheet-in, so a refused sheet slides back into place.
    el.style.animation = "";
    if (overlay) overlay.style.animation = "";
    el.style.pointerEvents = pointerEvents;
    el.style.transition = "";
    el.style.removeProperty("--sheet-dy");
    onReset();
  };

  runs[0].finished.then(
    () => {
      // Closed meanwhile (Escape, the app): Radix's own exit is already unmounting it.
      if (done || !isOpen()) return;
      // Without an exit animation Radix unmounts at once.
      el.style.animation = "none";
      if (overlay) overlay.style.animation = "none";
      close();
      timer = setTimeout(() => isOpen() && reset(), REFUSAL_GRACE_MS);
    },
    () => undefined, // cancelled
  );

  return { el, reset };
}
