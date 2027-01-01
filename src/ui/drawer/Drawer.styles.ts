import { cva } from "class-variance-authority";

export const drawerOverlay = "fixed inset-0 z-[var(--z-overlay)] bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out";

export const drawerContentVariants = cva(
  // outline-none: the sheet is a container that may take the focus itself (onOpenAutoFocus prevented), not a control (#204).
  "fixed z-[var(--z-overlay)] flex flex-col bg-surface-elevated shadow-lg outline-none",
  {
    variants: {
      side: {
        // Sides: the drawer-in/out keyframes, so Radix waits for the exit (#250). `translate-x-0` moves
        // nothing; it keeps the panel the containing block of its fixed descendants, as it always was.
        left: "left-0 top-0 bottom-0 translate-x-0 [--drawer-off:-100%] data-[state=open]:animate-drawer-in data-[state=closed]:animate-drawer-out",
        right: "right-0 top-0 bottom-0 translate-x-0 [--drawer-off:100%] data-[state=open]:animate-drawer-in data-[state=closed]:animate-drawer-out",
        // Bottom sheet: slides via the sheet-in/out keyframes (so Radix waits
        // for the exit animation); --sheet-dy is the swipe offset, which the
        // exit keyframe starts from. Safe-area bottom padding lives here so
        // body/footer sit above the home indicator.
        bottom:
          "inset-x-0 bottom-0 mx-auto w-full max-w-2xl overflow-hidden [transform:translateY(var(--sheet-dy,0px))] data-[state=open]:animate-sheet-in data-[state=closed]:animate-sheet-out",
      },
      size: {
        sm: "",
        md: "",
        lg: "",
        auto: "",
        full: "",
        screen: "",
      },
      width: {
        default: "",
        full: "",
      },
    },
    compoundVariants: [
      // A strip of the page stays to press on when the screen is narrower than the drawer (#270).
      { side: ["left", "right"], size: ["sm", "md", "lg", "auto", "full"], className: "max-w-[calc(100%-var(--spacing-drawer-strip))]" },
      { side: ["left", "right"], size: "sm", className: "w-72" },
      { side: ["left", "right"], size: ["md", "auto", "full"], className: "w-96" },
      { side: ["left", "right"], size: "lg", className: "w-120" },
      { side: "bottom", size: ["sm", "md", "lg", "auto", "full"], className: "rounded-t-ui-lg border border-b-0 border-border pb-safe-bottom" },
      { side: "bottom", size: ["sm", "md", "lg", "auto"], className: "max-h-[85dvh]" },
      { side: "bottom", size: "full", className: "h-[calc(100dvh-var(--spacing-safe-top))]" },
      { side: ["left", "right"], size: "screen", className: "w-full" },
      { side: "bottom", size: "screen", className: "h-dvh max-w-none" },
      // Every bottom height: drop the 42rem cap and the centring margins.
      { side: "bottom", width: "full", className: "mx-0 max-w-none" },
    ],
    defaultVariants: {
      side: "right",
      size: "md",
      width: "default",
    },
  },
);
