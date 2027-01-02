import type { ESLint, Linter, Rule } from "eslint";

/** The rules by name, without the `my-you-eye/` prefix. */
export declare const rules: Record<string, Rule.RuleModule>;
/** The ESLint plugin, for turning rules on one by one. */
export declare const plugin: ESLint.Plugin;
/** Every rule on, as an error. Add it to the array in eslint.config.js. */
declare const config: Linter.Config;
export default config;
