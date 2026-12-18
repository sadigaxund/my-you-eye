import { useEffect, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Toaster, useToast } from ".";
import type { ToasterProps } from ".";

// The demo cards each create a stacking context, so a Toaster mounted in an
// earlier card would paint its toasts underneath every later card. All demos
// therefore share the ONE Toaster mounted by the LAST demo ("Trigger toasts"); the Placement
// and "Limit and duration" demos steer it through this tiny store and fire
// toasts through the bridge below.
export type Placement = NonNullable<ToasterProps["placement"]>;
export interface HostOptions {
  placement: Placement;
  mobilePlacement: Placement;
  limit?: number;
  offset?: ToasterProps["offset"];
  shape?: ToasterProps["shape"];
  pauseOnHover?: boolean;
  pauseOnFocus?: boolean;
  pauseOnWindowBlur?: boolean;
  dismissOnTap?: boolean;
}
export let hostOptions: HostOptions = { placement: "bottom-right", mobilePlacement: "bottom-right" };
export let hostToast: ReturnType<typeof useToast>["toast"] | null = null;
const hostListeners = new Set<() => void>();
export function setHostOptions(next: HostOptions) {
  hostOptions = next;
  hostListeners.forEach((l) => l());
}
function useHostOptions(): HostOptions {
  return useSyncExternalStore(
    (l) => {
      hostListeners.add(l);
      return () => void hostListeners.delete(l);
    },
    () => hostOptions,
  );
}

export function ToastBridge() {
  const { toast } = useToast();
  useEffect(() => {
    hostToast = toast;
    return () => {
      hostToast = null;
    };
  }, [toast]);
  return null;
}

export function SharedToaster({ children }: { children: ReactNode }) {
  const { placement, mobilePlacement, limit, offset, ...rest } = useHostOptions();
  return (
    <Toaster placement={placement} mobilePlacement={mobilePlacement} limit={limit} offset={offset} duration={4000} {...rest}>
      <ToastBridge />
      {children}
    </Toaster>
  );
}


export const fireToast: ReturnType<typeof useToast>["toast"] = (d) => hostToast?.(d);
