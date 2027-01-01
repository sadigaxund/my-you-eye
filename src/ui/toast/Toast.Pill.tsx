import { forwardRef, useCallback, useEffect, useRef } from "react";
import type { ComponentPropsWithoutRef, ComponentRef, KeyboardEvent, PointerEvent } from "react";
import { Root, Title, Description, Close } from "@radix-ui/react-toast";
import { cn } from "../../lib/cn";
import { useToastTimer } from "./Toast.timer";
import type { ToastData } from "./Toast.types";

/** Pointer travel under which a press-and-release counts as a tap. */
const TAP_SLOP = 10; // px

/** Filled status mark: a 20px circle with the `*-fg` glyph, centred on the text. */
function PillMark({ variant }: { variant: "success" | "danger" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full",
        variant === "success" ? "bg-success text-success-fg" : "bg-danger text-danger-fg",
      )}
    >
      <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {variant === "success" ? <path d="M3.5 8.5l3 3 6-6.5" /> : <path d="M8 3.5v5M8 12v.1" />}
      </svg>
    </span>
  );
}

export interface PillToastItemProps
  extends ToastData,
    Omit<ComponentPropsWithoutRef<typeof Root>, "title" | "id" | "duration" | "open"> {
  leaving?: boolean;
  /** Effective auto-dismiss delay in ms (already resolved from the toast and the Toaster). */
  duration: number;
  pauseOnHover: boolean;
  pauseOnFocus: boolean;
  pauseOnWindowBlur: boolean;
  showClose: boolean;
  dismissOnTap: boolean;
  /** Called when the leave transition of the slot has finished (or its fallback fired). */
  onGone: () => void;
  /** Request dismissal (starts the leave motion). */
  onDismiss: () => void;
}

/**
 * One pill toast. The Radix `li` is the "slot": its grid row closes while the pill leaves so
 * the pills below slide up; the pill inside fades and shifts. The Radix timer is always
 * `Infinity` here: Toaster runs its own (see Toast.timer.ts).
 */
export const PillToastItem = forwardRef<ComponentRef<typeof Root>, PillToastItemProps>(
  (
    { title, description, variant = "default", className, classNames, politeness, closeLabel = "Close",
      leaving, duration, pauseOnHover, pauseOnFocus, pauseOnWindowBlur, showClose, dismissOnTap, onGone, onDismiss, onOpenChange, tone, ...props },
    ref,
  ) => {
    const timerRef = useToastTimer({
      duration,
      enabled: !leaving,
      pauseOnHover,
      pauseOnFocus,
      pauseOnWindowBlur,
      onExpire: onDismiss,
    });
    const setRef = useCallback(
      (node: HTMLLIElement | null) => {
        timerRef(node);
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [timerRef, ref],
    );
    const down = useRef<{ x: number; y: number } | null>(null);
    const gone = useRef(onGone);
    gone.current = onGone;
    // Fallback so a missed transitionend (hidden tab, display:none) never strands a leaving pill.
    // Reduced motion sends none at all: the pill goes at once.
    useEffect(() => {
      if (!leaving) return;
      const t = setTimeout(() => gone.current(), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 800);
      return () => clearTimeout(t);
    }, [leaving]);
    const onUp = useCallback(
      (e: PointerEvent<HTMLDivElement>) => {
        const d = down.current;
        down.current = null;
        if (!dismissOnTap || !d || (e.target as HTMLElement).closest("button, a")) return;
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < TAP_SLOP) onDismiss();
      },
      [dismissOnTap, onDismiss],
    );
    const onKey = (e: KeyboardEvent<HTMLLIElement>) => {
      if (dismissOnTap && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        onDismiss();
      }
    };
    return (
      <Root
        ref={setRef}
        open
        duration={Infinity}
        type={politeness === "polite" ? "background" : politeness === "assertive" ? "foreground" : undefined}
        onOpenChange={onOpenChange}
        data-tone={tone}
        data-leaving={leaving ? "" : undefined}
        onKeyDown={onKey}
        onTransitionEnd={(e) => { if (leaving && e.target === e.currentTarget) onGone(); }}
        className={cn(
          "group pointer-events-none grid w-full grid-rows-[1fr] outline-none transition-[grid-template-rows] duration-[var(--duration-slow)] ease-[var(--ease-in)] data-[leaving]:grid-rows-[0fr]",
          "data-[swipe=move]:translate-y-[var(--radix-toast-swipe-move-y)] data-[swipe=cancel]:translate-y-0",
        )}
        {...props}
      >
        <div className="flex min-h-0 justify-center pb-inline group-data-[leaving]:overflow-hidden">
          <div
            onPointerDown={(e) => { down.current = { x: e.clientX, y: e.clientY }; }}
            onPointerUp={onUp}
            onPointerCancel={() => { down.current = null; }}
            className={cn(
              // Text slot: wraps (wrap-anywhere + min-w-0), never clamped; the pill stays full-radius.
              "pointer-events-auto flex w-fit max-w-[min(92vw,var(--width-toast-pill-max))] items-center gap-2.5 rounded-full border border-border bg-surface-opaque px-4 py-2 text-sm text-fg shadow-elevated",
              dismissOnTap && "cursor-pointer select-none",
              leaving ? "pointer-events-none animate-pill-out" : "animate-pill-in",
              className,
              classNames?.root,
            )}
          >
            {variant !== "default" && <PillMark variant={variant} />}
            <div className="flex min-w-0 flex-col text-start">
              {title && <Title className={cn("font-medium wrap-anywhere", classNames?.title)}>{title}</Title>}
              {description && <Description className={cn("text-muted wrap-anywhere", classNames?.description)}>{description}</Description>}
            </div>
            {showClose && (
              <Close aria-label={closeLabel} className={cn("shrink-0 rounded-ui-sm text-muted hover:text-fg focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring touch-target", classNames?.close)}>
                <svg aria-hidden="true" viewBox="0 0 15 15" className="size-4 fill-current">
                  <path d="M2 2l11 11M13 2L2 13" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
              </Close>
            )}
          </div>
        </div>
      </Root>
    );
  },
);
PillToastItem.displayName = "PillToastItem";
