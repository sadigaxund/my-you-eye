import { forwardRef, useCallback, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, SVGAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { viewOf } from "../../lib/view-of";

// Determinate ring: compact (list rows) in a fixed 24-unit viewBox, or large (`lg`, `center`) in a
// 100-unit one with a thinner stroke, so in both the stroke scales proportionally with the ring.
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
      lg: "size-progress-ring-lg",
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
   * `xs` 16px (default), `sm` 20px, `md` 24px, `lg` 112px. `lg` has its own look: a thinner stroke
   * (7% of the width), round ends and an `fg` 15% track. Free size: `size="lg"` plus a className
   * such as `size-40` keeps those proportions.
   */
  size?: "xs" | "sm" | "md" | "lg" | null;
  /**
   * Text laid over the middle of the ring, e.g. a value and a caption (pass the lines as a
   * fragment; each is cut with an ellipsis at the ring's inner width). Not a control, and never
   * changes the ring's size. Uses the `lg` look and, without `size`, the `lg` size. With it,
   * `className` and `style` go to the box around ring and text (so `size-40` still sizes the
   * ring); `ref` and the other attributes stay on the svg. Hidden from screen readers when `label`
   * is given. Ignored when `children` is set.
   */
  center?: ReactNode;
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
const R_LG = 44;
const STROKE_LG = 7;
const VIEW_LG = 100;
// Thin: the viewBox is the rendered pixel size (measured), so the stroke token is true px and
// `pathLength` still normalises the dash (vector-effect: non-scaling-stroke breaks that).
const VIEW = 24;

const ProgressRing = forwardRef<SVGSVGElement, ProgressRingProps>(
  ({ value, size: sizeProp, variant, thickness, label, center, className, style, children, ...props }, ref) => {
    const v = clamp(value);
    const halo = children !== undefined && children !== null && children !== false;
    const thin = thickness === "thin";
    const centred = !halo && center !== undefined && center !== null && center !== false && center !== "";
    const size = sizeProp ?? (centred ? "lg" : undefined);
    const large = !halo && (size === "lg" || centred);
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
      // 0 = hidden (`display: none`): keep the last size, or the next shown frame has a giant stroke.
      const fit = (w: number, h: number) => {
        if (w > 0 && h > 0) setPx(Math.max(1, Math.min(w, h)));
      };
      // Initial read before paint; the observer's contentRect is layout px (unaffected by ancestor scale).
      const rect = el.getBoundingClientRect();
      fit(rect.width, rect.height);
      const ro = new (viewOf(el).ResizeObserver)((e) => fit(e[0].contentRect.width, e[0].contentRect.height));
      ro.observe(el);
      return () => ro.disconnect();
    }, [thin]);
    const view = thin ? px : large ? VIEW_LG : VIEW;
    const c = view / 2;
    const r = thin ? c : large ? R_LG : R;
    const stroke = thin ? undefined : large ? STROKE_LG : STROKE;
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
        className={
          centred
            ? cn("absolute inset-0 size-full", thin && "overflow-visible")
            : cn(
                progressRingVariants({ size: halo ? null : size, thickness }),
                halo &&
                  "pointer-events-none absolute -start-progress-halo-outset -top-progress-halo-outset [height:calc(100%+var(--spacing-progress-halo-outset)*2)] [width:calc(100%+var(--spacing-progress-halo-outset)*2)]",
                className,
              )
        }
        style={centred ? undefined : style}
        {...props}
        aria-hidden={ariaHidden}
      >
        <circle cx={c} cy={c} r={r} transform={rot} strokeWidth={stroke} className={cn("fill-none", large ? "stroke-fg/15" : "stroke-muted/40", strokeCls)} />
        <circle
          cx={c}
          cy={c}
          r={r}
          transform={rot}
          strokeWidth={stroke}
          // Butt at 0: a zero-length dash then paints nothing (round would leave a dot), and the
          // arc stays mounted so it still animates up from empty.
          strokeLinecap={large && v > 0 ? "round" : undefined}
          pathLength={100}
          strokeDasharray={`${v} 100`}
          className={cn(fillVariants({ variant }), strokeCls)}
        />
      </svg>
    );
    if (centred) {
      const text = typeof center === "string" || typeof center === "number";
      return (
        <span className={cn("relative inline-grid place-items-center", progressRingVariants({ size }), className)} style={style}>
          {svg}
          {/* 72% x 60% of the box stays inside the stroke's inner circle for two or three lines. */}
          <span
            aria-hidden={label !== undefined || undefined}
            className="relative flex max-h-3/5 w-18/25 min-w-0 flex-col items-center overflow-hidden text-center text-sm leading-tight tabular-nums text-fg **:max-w-full **:truncate"
          >
            {text ? <span title={String(center)}>{center}</span> : center}
          </span>
        </span>
      );
    }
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
