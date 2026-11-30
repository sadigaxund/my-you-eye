import { clsx, type ClassValue } from "clsx";
import { createTailwindMerge, getDefaultConfig } from "tailwind-merge";

/**
 * Tailwind generates `p-panel`, `gap-inline`, `mx-stack`... from the `--spacing-*` tokens in
 * `src/styles`, but tailwind-merge only knows the built-in numeric scale, so
 * `cn("p-panel", "p-0")` kept both classes and CSS order picked the winner. Any lowercase
 * word is accepted as a spacing value (a name, not a number or `[arbitrary]`), which keeps
 * this in step with new tokens without a list to maintain.
 */
const isSpacingToken = (v: string) => /^[a-z][a-z-]*$/.test(v);

// Same as extendTailwindMerge({ extend: { theme: { spacing } } }) without pulling in mergeConfigs
// (the bundle-size budget for Button+Input is tight).
const twMerge = createTailwindMerge(() => {
  const config = getDefaultConfig();
  (config.theme.spacing as unknown as unknown[]).push(isSpacingToken);
  return config;
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
