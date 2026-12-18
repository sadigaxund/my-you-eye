import { forwardRef, useState } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "../../../lib/cn";

/** Strip characters that could break out of a CSS `url("...")`. */
function sanitizeUrl(url: string): string {
  return url.replace(/["\\\n\r\f]/g, "");
}

const FILTER = "blur(var(--ambient-blur)) brightness(var(--ambient-dim)) saturate(var(--ambient-saturate))";

interface Layer {
  id: number;
  url: string;
}

export interface AmbientBackdropProps extends Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  /** Image url. With none, only the wrapper and its children render (no layers). */
  src?: string | null;
  /**
   * Any CSS colour (`var(--color-primary)` included), tinted like a picture (same blur, dim,
   * saturate and overlay) while `src` is empty. A change applies at once, with no cross-fade;
   * going between a picture and the colour starts no animation either.
   */
  color?: string;
  /** Blur radius. A number is px. Default `--ambient-blur` (30px). */
  blur?: number | string;
  /** Brightness multiplier, 0-1. Default `--ambient-dim` (0.45). */
  dim?: number;
  /** Saturation multiplier. Default `--ambient-saturate` (1.25). */
  saturate?: number;
  /** Opacity (0-1) of the `--color-bg` overlay that keeps text legible. Default `--ambient-overlay` (0.25). */
  overlay?: number;
}

/**
 * Decorator: a blurred, dimmed copy of an image (or a plain `color`) behind any children, cross-fading when
 * `src` changes (at most two layers exist; the old one is dropped on `animationend`).
 *
 * Do NOT use it inside `Canvas` or any ancestor with `transform` / `will-change`
 * (AGENTS.md section 0.12): `filter: blur()` inside a transforming subtree is re-rasterised
 * every frame. It lives on an oversized (`-inset-7`) layer so the blur edge falls outside the clip box.
 * Layers are `aria-hidden` and `pointer-events-none`; reduced motion makes the swap instant (globals.css).
 */
const AmbientBackdrop = forwardRef<HTMLDivElement, AmbientBackdropProps>(
  ({ src, color, blur, dim, saturate, overlay, className, style, children, ...props }, ref) => {
    const clean = src ? sanitizeUrl(src) : "";
    const [state, setState] = useState<{ clean: string; seq: number; layers: Layer[] }>(() => ({
      clean,
      seq: 0,
      layers: clean ? [{ id: 0, url: clean }] : [],
    }));
    let layers = state.layers;
    if (state.clean !== clean) {
      const seq = state.seq + 1;
      layers = clean ? [...state.layers.slice(-1), { id: seq, url: clean }] : [];
      setState({ clean, seq, layers });
    }

    const vars: Record<string, string | number> = {};
    if (blur !== undefined) vars["--ambient-blur"] = typeof blur === "number" ? `${blur}px` : blur;
    if (dim !== undefined) vars["--ambient-dim"] = dim;
    if (saturate !== undefined) vars["--ambient-saturate"] = saturate;
    if (overlay !== undefined) vars["--ambient-overlay"] = overlay;

    return (
      <div ref={ref} className={cn("relative isolate", className)} style={{ ...(vars as CSSProperties), ...style }} {...props}>
        {(layers.length > 0 || (!clean && !!color)) && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
            {layers.length === 0 && (
              // One stable element: a new colour is a style change, so nothing animates.
              <div className="absolute -inset-7" style={{ background: color, filter: FILTER }} />
            )}
            {layers.map((layer, i) => (
              <div
                key={layer.id}
                className={cn("absolute -inset-7 bg-cover bg-center", i > 0 && "animate-ambient-in")}
                style={{
                  backgroundImage: `url("${layer.url}")`,
                  filter: FILTER,
                }}
                onAnimationEnd={(e) => {
                  if (e.target === e.currentTarget) setState((s) => ({ ...s, layers: s.layers.slice(-1) }));
                }}
              />
            ))}
            <div
              className="absolute inset-0"
              style={{ background: "color-mix(in oklab, var(--color-bg) calc(var(--ambient-overlay) * 100%), transparent)" }}
            />
          </div>
        )}
        {children}
      </div>
    );
  },
);
AmbientBackdrop.displayName = "AmbientBackdrop";

export { AmbientBackdrop };
