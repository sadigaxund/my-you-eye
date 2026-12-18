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


