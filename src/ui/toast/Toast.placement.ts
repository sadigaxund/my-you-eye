// Toaster placement tables, split out of Toast.tsx to keep it under the line limit.
export type ToasterPlacement =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

// Static lookup maps: Tailwind must see every class literally. Each entry
// resets the opposing edge so the unprefixed (mobile) and `sm:` sets can
// override one another.
export const MOBILE_PLACEMENT: Record<ToasterPlacement, string> = {
  "top-left": "top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] bottom-auto left-panel right-auto translate-x-0",
  "top-center": "top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] bottom-auto left-1/2 right-auto -translate-x-1/2",
  "top-right": "top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] bottom-auto right-panel left-auto translate-x-0",
  "bottom-left": "bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] top-auto left-panel right-auto translate-x-0",
  "bottom-center": "bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] top-auto left-1/2 right-auto -translate-x-1/2",
  "bottom-right": "bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] top-auto right-panel left-auto translate-x-0",
};
export const DESKTOP_PLACEMENT: Record<ToasterPlacement, string> = {
  "top-left": "sm:top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] sm:bottom-auto sm:left-panel sm:right-auto sm:translate-x-0",
  "top-center": "sm:top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] sm:bottom-auto sm:left-1/2 sm:right-auto sm:-translate-x-1/2",
  "top-right": "sm:top-[calc(var(--spacing-panel)+var(--toast-offset-top)+var(--spacing-safe-top))] sm:bottom-auto sm:right-panel sm:left-auto sm:translate-x-0",
  "bottom-left": "sm:bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] sm:top-auto sm:left-panel sm:right-auto sm:translate-x-0",
  "bottom-center": "sm:bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] sm:top-auto sm:left-1/2 sm:right-auto sm:-translate-x-1/2",
  "bottom-right": "sm:bottom-[calc(var(--spacing-panel)+var(--toast-offset-bottom)+var(--spacing-safe-bottom))] sm:top-auto sm:right-panel sm:left-auto sm:translate-x-0",
};
export const SWIPE_DIRECTION: Record<ToasterPlacement, "left" | "right" | "up" | "down"> = {
  "top-left": "left",
  "top-center": "up",
  "top-right": "right",
  "bottom-left": "left",
  "bottom-center": "down",
  "bottom-right": "right",
};
