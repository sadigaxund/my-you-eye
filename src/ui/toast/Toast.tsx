import { forwardRef, useCallback, useEffect, useState, createContext, useContext } from "react";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import {
  Provider,
  Root,
  Title,
  Description,
  Close,
  Viewport,
} from "@radix-ui/react-toast";
import { toastVariants, toastTitleVariants, toastDescriptionVariants, ToastIcon } from "./Toast.styles";
import { cn } from "../../lib/cn";
import { PillToastItem } from "./Toast.Pill";
import { useToastTimer } from "./Toast.timer";
import { MOBILE_PLACEMENT, DESKTOP_PLACEMENT, SWIPE_DIRECTION, pillViewportClass } from "./Toast.placement";
import type { ToasterPlacement } from "./Toast.placement";
import type { ToastData } from "./Toast.types";
export type { ToasterPlacement };

export type { ToastClassNames, ToastData } from "./Toast.types";

// Declared as `ToastProps` because scripts/gen-manifest.mjs documents the
// props of the "Toast" showcase page from `<Title>Props`; the public name is
// the `ToasterProps` alias below.
interface ToastProps {
  /** Where the toast stack sits from `sm` up. Default `"bottom-right"`. */
  placement?: ToasterPlacement;
  /** Where the stack sits below the `sm` breakpoint. Defaults to `placement`. */
  mobilePlacement?: ToasterPlacement;
  /** Max toasts shown at once; when exceeded the oldest are removed. Default unlimited. */
  limit?: number;
  /** Default auto-dismiss delay in ms (Radix default 5000). A toast's own `duration` wins. */
  duration?: number;
  /** Element the toast region is portalled into. Default `document.body`; `null` renders it in place. */
  container?: HTMLElement | null;
  /** Accessible label of the toast region (Radix default "Notifications (F8)"). */
  label?: string;
  /** Accessible name of every toast's close button. Default "Close". A toast's own `closeLabel` wins. */
  closeLabel?: string;
  /**
   * `"card"` (default): the full card, anchored by `placement`. `"pill"`: a small rounded status
   * message, as wide as its text (capped by `maxWidth`), centred horizontally on a top or bottom
   * edge (`placement`'s `top-*` / `bottom-*`; the horizontal part is ignored), no close button
   * unless `showClose`, a filled status mark, and a leave motion that closes the gap so
   * neighbours slide up (also for the oldest toast when `limit` is passed). Use `offset.top`
   * to sit under a top bar. (Not `variant`: that is the toast's status colour.)
   */
  shape?: "card" | "pill";
  /** Pill only: widest the pill grows before wrapping, any CSS length. Default `min(92vw, 28rem)`. */
  maxWidth?: string;
  /**
   * Pause the auto-dismiss timer while the pointer is over a toast. Default `true` (Radix).
   * Turning any of the three pause options off switches the Toaster to its own plain timer.
   * Accessibility trade-off (WCAG 2.2.1, timing adjustable): a toast nothing can pause may vanish
   * before it is read. A touch screen's sticky hover is the usual reason to turn this off; keep
   * the pauses on (the default) for anything the reader must act on.
   */
  pauseOnHover?: boolean;
  /** Pause the timer while focus is inside a toast. Default `true`. See `pauseOnHover`. */
  pauseOnFocus?: boolean;
  /** Pause the timer while the window is blurred. Default `true`. See `pauseOnHover`. */
  pauseOnWindowBlur?: boolean;
  /** Render the close button. Default `true` for `"card"`, `false` for `"pill"`. */
  showClose?: boolean;
  /** A tap (press + release under 10px of travel) dismisses a toast; Enter / Space does too when it has focus. Default `false`. */
  dismissOnTap?: boolean;
  /**
   * Extra distance from the top/bottom edge, any CSS length (e.g. "4rem" to
   * clear a fixed bottom bar). Sets `--toast-offset-top` / `--toast-offset-bottom`
   * on the viewport. Apps may instead set those variables from CSS (no
   * re-render). Do NOT include the safe-area inset: it is always added.
   */
  offset?: { top?: string; bottom?: string };
  /** Content the Toaster wraps; toasts can be raised from inside it with `useToast`. */
  children?: ReactNode;
}

export type ToasterProps = ToastProps;


 
interface ToastContextValue {
  toast: (data: Omit<ToastData, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within <Toaster />");
  return ctx;
}

interface PauseOptions {
  pauseOnHover: boolean;
  pauseOnFocus: boolean;
  pauseOnWindowBlur: boolean;
}
type ToastItemProps = ToastData &
  React.ComponentPropsWithoutRef<typeof Root> & {
    /** Set when Radix's own (always-pausing) timer is replaced; see Toast.timer.ts. */
    ownTimer?: PauseOptions;
    showClose?: boolean;
    dismissOnTap?: boolean;
  };
type ToastEntry = ToastData & { leaving?: boolean };

const ToastItem = forwardRef<React.ComponentRef<typeof Root>, ToastItemProps>(
  (
    {
      title,
      description,
      variant = "default",
      tone = "soft",
      className,
      classNames,
      politeness,
      closeLabel = "Close",
      ownTimer,
      showClose = true,
      dismissOnTap = false,
      duration,
      onOpenChange,
      ...props
    },
    ref,
  ) => {
    const timerRef = useToastTimer({
      duration: duration ?? 5000,
      enabled: !!ownTimer,
      pauseOnHover: ownTimer?.pauseOnHover ?? true,
      pauseOnFocus: ownTimer?.pauseOnFocus ?? true,
      pauseOnWindowBlur: ownTimer?.pauseOnWindowBlur ?? true,
      onExpire: () => onOpenChange?.(false),
    });
    const setRef = useCallback(
      (node: HTMLLIElement | null) => {
        timerRef(node);
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [timerRef, ref],
    );
    return (
    <Root
      ref={setRef}
      duration={ownTimer ? Infinity : duration}
      onOpenChange={onOpenChange}
      onClick={dismissOnTap ? (e) => { if (!(e.target as HTMLElement).closest("button, a")) onOpenChange?.(false); } : undefined}
      type={politeness === "polite" ? "background" : politeness === "assertive" ? "foreground" : undefined}
      className={cn(
        "backdrop-blur-ui data-[swipe=move]:translate-y-[var(--radix-toast-swipe-move-y)] data-[swipe=cancel]:translate-y-0",
        toastVariants({ variant, tone }),
        className,
        classNames?.root,
      )}
      {...props}
    >
      {tone === "soft" && <ToastIcon variant={variant} />}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title && (
          <Title className={cn(toastTitleVariants({ tone }), classNames?.title)}>
            {title}
          </Title>
        )}
        {description && (
          <Description className={cn(toastDescriptionVariants({ tone }), classNames?.description)}>
            {description}
          </Description>
        )}
      </div>
      {showClose && (
        <Close aria-label={closeLabel} className={cn(
            "shrink-0 rounded-ui-sm focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring touch-target",
            tone === "soft" ? "mt-0.5 text-muted hover:text-fg" : "opacity-dim hover:opacity-100",
            classNames?.close,
          )}>
          <svg aria-hidden="true" viewBox="0 0 15 15" className="size-4 fill-current">
            <path d="M2 2l11 11M13 2L2 13" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </Close>
      )}
    </Root>
    );
  },
);
ToastItem.displayName = "ToastItem";

export function Toaster({
  children,
  placement = "bottom-right",
  mobilePlacement = placement,
  limit,
  duration,
  label,
  closeLabel,
  offset,
  container,
  shape = "card",
  maxWidth,
  pauseOnHover = true,
  pauseOnFocus = true,
  pauseOnWindowBlur = true,
  showClose,
  dismissOnTap = false,
}: ToasterProps) {
  const pill = shape === "pill";
  const ownTimer = !(pauseOnHover && pauseOnFocus && pauseOnWindowBlur);
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const portalTarget = !mounted || container === null ? null : (container ?? document.body);

  const toast = useCallback(
    (data: Omit<ToastData, "id">) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => {
        const next: ToastEntry[] = [...prev, { ...data, id }];
        if (pill && limit !== undefined && limit >= 0) {
          // Pills never vanish at once: the oldest live ones start their leave motion.
          let over = next.filter((t) => !t.leaving).length - limit;
          return next.map((t) => (!t.leaving && over-- > 0 ? { ...t, leaving: true } : t));
        }
        return limit !== undefined && limit >= 0 ? next.slice(Math.max(0, next.length - limit)) : next;
      });
    },
    [limit, pill],
  );

  // Radix owns the timer (it pauses on hover/focus); we drop the toast once
  // it reports closed, whether by timeout, swipe or the close button.
  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  // Pill: dismissal starts the leave motion; the entry is dropped once it has finished.
  const leave = useCallback((id: string) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <Provider duration={duration} label={label} swipeDirection={pill ? (placement.startsWith("bottom") ? "down" : "up") : SWIPE_DIRECTION[placement]} swipeThreshold={pill ? 16 : undefined}>
        {toasts.map(({ leaving, ...t }) => {
          const dur = t.duration ?? duration ?? 5000;
          const closeLbl = t.closeLabel ?? closeLabel;
          if (pill) {
            return (
              <PillToastItem
                key={t.id}
                {...t}
                leaving={leaving}
                duration={dur}
                pauseOnHover={pauseOnHover}
                pauseOnFocus={pauseOnFocus}
                pauseOnWindowBlur={pauseOnWindowBlur}
                showClose={showClose ?? false}
                dismissOnTap={dismissOnTap}
                closeLabel={closeLbl}
                onGone={() => remove(t.id)}
                onDismiss={() => leave(t.id)}
                onOpenChange={(open) => !open && leave(t.id)}
              />
            );
          }
          return (
            <ToastItem
              key={t.id}
              {...t}
              duration={ownTimer ? dur : t.duration}
              ownTimer={ownTimer ? { pauseOnHover, pauseOnFocus, pauseOnWindowBlur } : undefined}
              showClose={showClose ?? true}
              dismissOnTap={dismissOnTap}
              closeLabel={closeLbl}
              onOpenChange={(open) => !open && remove(t.id)}
            />
          );
        })}
        {(() => { const viewport = (
            <Viewport
              data-slot="toast-viewport"
              style={
                offset || maxWidth
                  ? ({
                      ...(offset?.top !== undefined && { "--toast-offset-top": offset.top }),
                      ...(offset?.bottom !== undefined && { "--toast-offset-bottom": offset.bottom }),
                      ...(pill && maxWidth && { "--width-toast-pill-max": maxWidth }),
                    } as React.CSSProperties)
                  : undefined
              }
              className={cn(
                "fixed z-[var(--z-toast)] flex flex-col",
                pill
                  ? pillViewportClass(placement)
                  : cn("gap-stack w-[calc(100%-2*var(--spacing-panel))] max-w-sm", MOBILE_PLACEMENT[mobilePlacement], DESKTOP_PLACEMENT[placement]),
              )}
            />
          );
          // Portalled like Dialog content so an isolated/transformed ancestor can't
          // trap it under the page; in place before mount (SSR) or if container=null.
          return portalTarget ? createPortal(viewport, portalTarget) : viewport;
        })()}
      </Provider>
    </ToastContext.Provider>
  );
}

export { toastVariants };
