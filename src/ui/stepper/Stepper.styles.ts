import { cva } from "class-variance-authority";

// The numbered step circle, shared by `StepperList` and `Steps`.
export const stepperMarkerVariants = cva(
  "size-6 shrink-0 rounded-full border text-xs font-medium inline-flex items-center justify-center",
  {
    variants: {
      state: {
        upcoming: "border-border bg-surface text-muted",
        current: "border-primary bg-primary text-primary-fg",
        completed: "border-primary bg-primary text-primary-fg",
        error: "border-danger bg-danger text-danger-fg",
      },
    },
    defaultVariants: {
      state: "upcoming",
    },
  },
);
