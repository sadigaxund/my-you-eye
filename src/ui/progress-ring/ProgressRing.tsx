import { forwardRef, useCallback, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, SVGAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

// Compact determinate ring for inline status (list rows). The geometry lives in
// a fixed 24-unit viewBox, so the stroke scales proportionally with `size`.
// The start-at-12-o'clock rotation is applied to the circles INSIDE the svg, never as a CSS
// transform on the svg: a transformed element is composited and positioned at fractional
// device pixels, while the (snapped) child it surrounds is not, which drifts the halo up to
// half a pixel off-centre whenever the row lands on a fractional offset.
const progressRingVariants = cva("shrink-0", {
  variants: {
    // Hairline: a token-width stroke that does not scale with the ring (also see R_THIN).
    thickness: { regular: "", thin: "overflow-visible" },
    size: {
      xs: "size-progress-ring-xs",
      sm: "size-progress-ring-sm",
      md: "size-progress-ring-md",
    },
  },
  defaultVariants: { size: "xs", thickness: "regular" },
});

// Fill arc colour. The track is always muted at partial alpha: visible on both
// the light and dark surfaces of every theme, and distinct from every fill by
// more than hue (it is a full circle; the fill is a partial arc).
const fillVariants = cva(
  "fill-none transition-[stroke-dasharray] duration-[var(--duration-slow)] ease-[var(--ease-standard)] motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "stroke-primary",
        muted: "stroke-muted",
        success: "stroke-success",
        warning: "stroke-warning",
        danger: "stroke-danger",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface ProgressRingProps
  extends Omit<SVGAttributes<SVGSVGElement>, "children">,
    VariantProps<typeof progressRingVariants>,
    VariantProps<typeof fillVariants> {
  /** Fill percentage 0-100 (clamped). 0 draws only the track — the "queued" state. */
  value: number;
  /** Accessible name. Passing `aria-hidden` instead drops the progressbar role. */
  label?: string;
  /** `thin` is a hairline stroke (token width, does not scale with the ring). Default "regular". */
  thickness?: "regular" | "thin";
  /**
   * A control to draw the ring around (a halo): a sleep timer around an icon button, upload
   * progress around an avatar. The ring is absolutely placed with a small outset and takes no
   * layout space, so the child's size and position are unchanged. `size` is ignored (the ring
   * follows the child). The ring is `aria-hidden` unless `label` is passed, since the control
   * carries the name. The forwarded `ref` still points at the svg.
   */
  children?: ReactNode;
}

const clamp = (n: number): number => (Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0);

const R = 10;
const STROKE = 4;
// Thin: the viewBox is the rendered pixel size (measured), so the stroke token is true px and
// `pathLength` still normalises the dash (vector-effect: non-scaling-stroke breaks that).
const VIEW = 24;

const ProgressRing = forwardRef<SVGSVGElement, ProgressRingProps>(
  ({ value, size, variant, thickness, label, className, children, ...props }, ref) => {
    const v = clamp(value);
    const halo = children !== undefined && children !== null && children !== false;
    const thin = thickness === "thin";
    const ariaHidden = props["aria-hidden"] ?? (halo && label === undefined ? true : undefined);
    const hidden = ariaHidden === true || ariaHidden === "true";
    const strokeCls = thin ? "[stroke-width:var(--progress-ring-thin-stroke)]" : undefined;
    const [px, setPx] = useState(VIEW);
    const svgRef = useRef<SVGSVGElement | null>(null);
    const setRef = useCallback(
      (node: SVGSVGElement | null) => {
        svgRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );
    useLayoutEffect(() => {
      const el = svgRef.current;
      if (!thin || !el) return;
      const fit = (w: number, h: number) => setPx(Math.max(1, Math.min(w, h)));
      // Initial read before paint; the observer's contentRect is layout px (unaffected by ancestor scale).
      const rect = el.getBoundingClientRect();
      fit(rect.width, rect.height);
      const ro = new ResizeObserver((e) => fit(e[0].contentRect.width, e[0].contentRect.height));
      ro.observe(el);
      return () => ro.disconnect();
    }, [thin]);
    const view = thin ? px : VIEW;
    const c = view / 2;
    const r = thin ? c : R;
    const rot = `rotate(-90 ${c} ${c})`;
    const svg = (
      <svg
        ref={setRef}
        viewBox={`0 0 ${view} ${view}`}
        role={hidden ? undefined : "progressbar"}
        aria-valuemin={hidden ? undefined : 0}
        aria-valuemax={hidden ? undefined : 100}
        aria-valuenow={hidden ? undefined : v}
        aria-label={hidden ? undefined : label}
        className={cn(
          progressRingVariants({ size: halo ? null : size, thickness }),
          halo &&
            "pointer-events-none absolute -start-progress-halo-outset -top-progress-halo-outset [height:calc(100%+var(--spacing-progress-halo-outset)*2)] [width:calc(100%+var(--spacing-progress-halo-outset)*2)]",
          className,
        )}
        {...props}
        aria-hidden={ariaHidden}
      >
        <circle cx={c} cy={c} r={r} transform={rot} strokeWidth={thin ? undefined : STROKE} className={cn("fill-none stroke-muted/40", strokeCls)} />
        <circle
          cx={c}
          cy={c}
          r={r}
          transform={rot}
          strokeWidth={thin ? undefined : STROKE}
          pathLength={100}
          strokeDasharray={`${v} 100`}
          className={cn(fillVariants({ variant }), strokeCls)}
        />
      </svg>
    );
    if (!halo) return svg;
    return (
      <span className="relative inline-flex shrink-0">
        {children}
        {svg}
      </span>
    );
  },
);
ProgressRing.displayName = "ProgressRing";

export { ProgressRing, progressRingVariants };
