import { useEffect, useRef, useState } from "react";

/**
 * Whether the typing input is at rest (not focused), so TagInput may give it no room (#226).
 * Entering rest waits until a running pointer press has ended: collapsing on the blur itself would
 * shrink the field between mousedown and mouseup, and a click on something below it would be lost.
 */
export function useRestingInput() {
  const [resting, setResting] = useState(true);
  const down = useRef(false);
  const cancel = useRef<() => void>(() => {});

  useEffect(() => {
    const press = () => { down.current = true; };
    const release = () => { down.current = false; };
    document.addEventListener("pointerdown", press, true);
    document.addEventListener("pointerup", release, true);
    document.addEventListener("pointercancel", release, true);
    return () => {
      document.removeEventListener("pointerdown", press, true);
      document.removeEventListener("pointerup", release, true);
      document.removeEventListener("pointercancel", release, true);
      cancel.current();
    };
  }, []);

  const wake = () => {
    cancel.current();
    setResting(false);
  };

  const rest = () => {
    cancel.current();
    let timer: ReturnType<typeof setTimeout> | undefined;
    // A task later, so a `click` dispatched with this press (touch: after pointerup) still lands.
    const later = () => { timer = setTimeout(() => setResting(true), 0); };
    if (down.current) {
      document.addEventListener("pointerup", later, { once: true });
      document.addEventListener("pointercancel", later, { once: true });
    } else later();
    cancel.current = () => {
      clearTimeout(timer);
      document.removeEventListener("pointerup", later);
      document.removeEventListener("pointercancel", later);
    };
  };

  return { resting, wake, rest };
}
