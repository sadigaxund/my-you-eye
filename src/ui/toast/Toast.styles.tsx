import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const toastVariants = cva(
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

export const toastTitleVariants = cva("text-sm wrap-anywhere text-balance", {
  variants: {
    tone: { solid: "font-semibold", soft: "font-medium text-fg" },
  },
  defaultVariants: { tone: "soft" },
});

export const toastDescriptionVariants = cva("text-sm wrap-anywhere text-wrap-prose", {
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
export function ToastIcon({ variant }: { variant: "default" | "success" | "danger" }) {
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

