import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { viewOf } from "../../lib/view-of";

const deviceFrameVariants = cva(
  "flex flex-col overflow-hidden bg-surface border border-border",
  {
    variants: {
      variant: {
        browser: "rounded-ui-lg shadow-card",
        window: "rounded-ui-lg shadow-card",
        // Corners follow the frame's short side (`--device-side`, measured; 16rem until then).
        phone: "[--device-radius:calc(var(--device-side,16rem)*var(--device-radius-ratio))] rounded-[var(--device-radius)] shadow-elevated p-2",
      },
    },
    defaultVariants: {
      variant: "browser",
    },
  },
);

export type DeviceFrameVariant = "browser" | "window" | "phone";

export interface DeviceFrameProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof deviceFrameVariants> {
  /** Address shown in the browser variant's URL bar. */
  url?: string;
  /** Title shown in the window variant's centered title bar (and the browser tab, if given alongside `url`). */
  title?: string;
  /**
   * The drawn device parts: the browser or window title bar, the phone's notch and home bar. `false`
   * leaves only the frame around the content, for pictures that already show their own. Default `true`.
   */
  chrome?: boolean;
  /** Content shown inside the frame. */
  children: ReactNode;
}

function TrafficLights() {
  return (
    <span className="flex items-center gap-1.5 shrink-0">
      <span className="size-2.5 rounded-full bg-danger/70" />
      <span className="size-2.5 rounded-full bg-warning/70" />
      <span className="size-2.5 rounded-full bg-success/70" />
    </span>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-icon-sm shrink-0 fill-none stroke-current" strokeWidth="1.2">
      <rect x="2.5" y="5.5" width="7" height="5" rx="1" />
      <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" />
    </svg>
  );
}

function BrowserChrome({ url, title }: { url?: string; title?: string }) {
  return (
    <div className="flex items-center gap-2 h-10 px-3 border-b border-border shrink-0">
      <TrafficLights />
      <div className="flex-1 flex items-center justify-center min-w-0">
        <div className="flex items-center gap-1.5 max-w-full px-3 py-1 rounded-ui-sm bg-secondary/40 text-code-muted">
          <LockIcon />
          <span className="text-xs truncate">{url ?? title ?? ""}</span>
        </div>
      </div>
    </div>
  );
}

function WindowChrome({ title }: { title?: string }) {
  return (
    <div className="flex items-center h-9 px-3 border-b border-border shrink-0">
      <TrafficLights />
      <span title={title} className="min-w-0 flex-1 truncate px-2 text-center text-xs text-muted">{title}</span>
      {/* A spacer only: keeps the title in the middle of the bar. */}
      <span className="invisible shrink-0" aria-hidden><TrafficLights /></span>
    </div>
  );
}

function PhoneNotch() {
  return (
    <div className="flex justify-center py-1.5 shrink-0" aria-hidden>
      <div className="h-1.5 w-16 rounded-full bg-fg/70" />
    </div>
  );
}

function PhoneHomeIndicator() {
  return (
    <div className="flex justify-center py-1.5 shrink-0" aria-hidden>
      <div className="h-1 w-24 rounded-full bg-fg/40" />
    </div>
  );
}

/** The phone's short side in layout px (its width, upright), for the corner radius. Null until measured. */
function usePhoneSide(node: { current: HTMLElement | null }, active: boolean): number | null {
  const [side, setSide] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = node.current;
    if (!active || !el) return undefined;
    // 0 = hidden (`display: none`): keep the last value.
    const measure = () => {
      const next = Math.min(el.offsetWidth, el.offsetHeight);
      if (next > 0) setSide(next);
    };
    measure();
    const { ResizeObserver } = viewOf(el);
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [node, active]);
  return side;
}

const DeviceFrame = forwardRef<HTMLDivElement, DeviceFrameProps>(
  ({ className, variant = "browser", url, title, chrome = true, style, children, ...props }, ref) => {
    const node = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => node.current as HTMLDivElement, []);
    const phone = variant === "phone";
    const side = usePhoneSide(node, phone);
    return (
      <div
        ref={node}
        className={cn(deviceFrameVariants({ variant }), className)}
        style={phone && side !== null ? ({ "--device-side": `${side}px`, ...style } as CSSProperties) : style}
        {...props}
      >
        {chrome && variant === "browser" && <BrowserChrome url={url} title={title} />}
        {chrome && variant === "window" && <WindowChrome title={title} />}
        {chrome && phone && <PhoneNotch />}
        {/* Phone screen: parallel to the outer edge, so its radius is less the padding and the 1px `border`. */}
        <div className={cn("flex-1 min-h-0 overflow-auto bg-bg", phone && "rounded-[calc(var(--device-radius)-var(--spacing)*2-1px)]")}>
          {children}
        </div>
        {chrome && phone && <PhoneHomeIndicator />}
      </div>
    );
  },
);
DeviceFrame.displayName = "DeviceFrame";

export { DeviceFrame, deviceFrameVariants };
