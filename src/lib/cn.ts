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
  // Our own `text-*` utilities (globals.css) are not colours. Without these groups tailwind-merge
  // filed them under text-color and dropped the real colour: cn("text-muted text-wrap-prose")
  // lost `text-muted` (SettingsRow descriptions turned foreground-coloured in 2026.12.2).
  const groups = config.classGroups as unknown as Record<string, unknown[]>;
  groups["text-wrap"].push("text-wrap-prose");
  groups["text-trim"] = ["text-trim", "text-trim-cap", "text-trim-line"];
  // Without this an app's `backdrop-blur-*` does not replace `backdrop-blur-ui` (both stay and CSS
  // order picks the winner), which matters now that Card takes its blur from the class (#223).
  groups["backdrop-blur"].push("backdrop-blur-ui");
  return config;
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
