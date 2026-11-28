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
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";

const toastVariants = cva(
  "group pointer-events-auto relative flex w-full justify-between gap-stack rounded-ui border p-panel shadow-card data-[swipe=end]:animate-out data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=cancel]:translate-x-0",
  {
    variants: {
      variant: {
        default: "",
        success: "",
        danger: "",
      },
      // `soft` (default) is the clean look: elevated surface, 1px border,
      // status conveyed by a small leading icon (see ToastIcon) — no accent
      // bar, no coloured title. `solid` is the opt-in full-bleed status fill
      // and reproduces the pre-redesign classes exactly (issue #40).
      tone: {
        solid: "items-center",
        soft: "items-start bg-surface-elevated text-fg border-border",
      },
    },
    compoundVariants: [
      { tone: "solid", variant: "default", className: "border-border bg-surface-elevated text-fg" },
      { tone: "solid", variant: "success", className: "border-success bg-success text-success-fg" },
      { tone: "solid", variant: "danger", className: "border-danger bg-danger text-danger-fg" },
    ],
    defaultVariants: {
      variant: "default",
      tone: "soft",
    },
  },
);

const toastTitleVariants = cva("text-sm wrap-anywhere", {
  variants: {
    tone: { solid: "font-semibold", soft: "font-medium text-fg" },
  },
  defaultVariants: { tone: "soft" },
});

const toastDescriptionVariants = cva("text-sm wrap-anywhere", {
  variants: {
    tone: {
      solid: "opacity-90",
      soft: "text-muted",
    },
  },
  defaultVariants: { tone: "soft" },
});

/** Status icon for the soft tone; the default variant has none. Decorative
 * (the status is also carried by the title/description text). */
function ToastIcon({ variant }: { variant: "default" | "success" | "danger" }) {
  if (variant === "default") return null;
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn("mt-0.5 size-4 shrink-0", variant === "success" ? "text-success" : "text-danger")}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="8" cy="8" r="6.25" />
      {variant === "success" ? <path d="M5.25 8.25l1.9 1.9 3.6-3.9" /> : <path d="M8 4.75v3.9M8 11.1v.1" />}
    </svg>
  );
}

/** Per-slot class overrides for one toast (#40). Each is merged last, after
 * the variant classes, via `cn()`. */
export interface ToastClassNames {
  /** The toast panel — same target as `ToastData.className`. */
  root?: string;
  title?: string;
  description?: string;
  /** The close button. */
  close?: string;
}

export interface ToastData {
  id: string;
  title: string;
  description?: string;
  /** Status colour. */
  variant?: "default" | "success" | "danger";
  /** `soft` (default): clean elevated surface with 1px border; status shown
   * by a small leading icon. `solid`: opt-in full-bleed status fill. */
  tone?: "solid" | "soft";
  /** Extra classes on the toast panel. */
  className?: string;
  /** Per-slot class overrides. */
  classNames?: ToastClassNames;
  /** Auto-dismiss delay in ms for this toast; overrides `Toaster`'s `duration`. */
  duration?: number;
  /**
   * Screen-reader urgency. `polite` renders a `role="status"` (Radix
   * `background` type); `assertive` is `foreground` (interrupts). Default is
   * Radix's own: assertive.
   */
  politeness?: "polite" | "assertive";
  /** Accessible name of this toast's close button; overrides `Toaster`'s `closeLabel`. */
  closeLabel?: string;
}

export type ToasterPlacement =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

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
   * Extra distance from the top/bottom edge, any CSS length (e.g. "4rem" to
   * clear a fixed bottom bar). Sets `--toast-offset-top` / `--toast-offset-bottom`
   * on the viewport. Apps may instead set those variables from CSS (no
   * re-render). Do NOT include the safe-area inset: it is always added.
   */
  offset?: { top?: string; bottom?: string };
  children?: ReactNode;
}

export type ToasterProps = ToastProps;

// Static lookup maps: Tailwind must see every class literally. Each entry
// resets the opposing edge so the unprefixed (mobile) and `sm:` sets can
// override one another.
const MOBILE_PLACEMENT: Record<ToasterPlacement, string> = {
  "top-left": "top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] bottom-auto left-panel right-auto translate-x-0",
  "top-center": "top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] bottom-auto left-1/2 right-auto -translate-x-1/2",
  "top-right": "top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] bottom-auto right-panel left-auto translate-x-0",
  "bottom-left": "bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] top-auto left-panel right-auto translate-x-0",
  "bottom-center": "bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] top-auto left-1/2 right-auto -translate-x-1/2",
  "bottom-right": "bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] top-auto right-panel left-auto translate-x-0",
};
const DESKTOP_PLACEMENT: Record<ToasterPlacement, string> = {
  "top-left": "sm:top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] sm:bottom-auto sm:left-panel sm:right-auto sm:translate-x-0",
  "top-center": "sm:top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] sm:bottom-auto sm:left-1/2 sm:right-auto sm:-translate-x-1/2",
  "top-right": "sm:top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] sm:bottom-auto sm:right-panel sm:left-auto sm:translate-x-0",
  "bottom-left": "sm:bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] sm:top-auto sm:left-panel sm:right-auto sm:translate-x-0",
  "bottom-center": "sm:bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] sm:top-auto sm:left-1/2 sm:right-auto sm:-translate-x-1/2",
  "bottom-right": "sm:bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] sm:top-auto sm:right-panel sm:left-auto sm:translate-x-0",
};
const SWIPE_DIRECTION: Record<ToasterPlacement, "left" | "right" | "up" | "down"> = {
  "top-left": "left",
  "top-center": "up",
  "top-right": "right",
  "bottom-left": "left",
  "bottom-center": "down",
  "bottom-right": "right",
};

interface ToastContextValue {
  toast: (data: Omit<ToastData, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within <Toaster />");
  return ctx;
}

type ToastItemProps = ToastData & React.ComponentPropsWithoutRef<typeof Root>;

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
      ...props
    },
    ref,
  ) => (
    <Root
      ref={ref}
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
      <Close aria-label={closeLabel} className={cn(
          "shrink-0",
          tone === "soft" ? "mt-0.5 text-muted hover:text-fg" : "opacity-dim hover:opacity-100",
          classNames?.close,
        )}>
        <svg aria-hidden="true" viewBox="0 0 15 15" className="size-4 fill-current">
          <path d="M2 2l11 11M13 2L2 13" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      </Close>
    </Root>
  ),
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
}: ToasterProps) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const portalTarget = !mounted || container === null ? null : (container ?? document.body);

  const toast = useCallback(
    (data: Omit<ToastData, "id">) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => {
        const next = [...prev, { ...data, id }];
        return limit !== undefined && limit >= 0 ? next.slice(Math.max(0, next.length - limit)) : next;
      });
    },
    [limit],
  );

  // Radix owns the timer (it pauses on hover/focus); we drop the toast once
  // it reports closed, whether by timeout, swipe or the close button.
  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <Provider duration={duration} label={label} swipeDirection={SWIPE_DIRECTION[placement]}>
        {toasts.map((t) => (
          <ToastItem key={t.id} {...t} closeLabel={t.closeLabel ?? closeLabel} onOpenChange={(open) => !open && remove(t.id)} />
        ))}
        {(() => { const viewport = (
            <Viewport
              data-slot="toast-viewport"
              style={
                offset
                  ? ({
                      ...(offset.top !== undefined && { "--toast-offset-top": offset.top }),
                      ...(offset.bottom !== undefined && { "--toast-offset-bottom": offset.bottom }),
                    } as React.CSSProperties)
                  : undefined
              }
              className={cn(
                "fixed z-[var(--z-toast)] flex flex-col gap-stack w-full max-w-sm",
                MOBILE_PLACEMENT[mobilePlacement],
                DESKTOP_PLACEMENT[placement],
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
