// The lint rules my-you-eye ships to the apps that use it: `import myYouEye from "my-you-eye/eslint"`.
// Plain JavaScript, no build step and no imports, so it runs in any app with ESLint 9 or later.
// When to add a rule, and how: AGENTS.md §10. What each rule means for an app: references/lint.md.
import noBlurOnPinnedBar from "./rules/no-blur-on-pinned-bar.js";

export const rules = {
  "no-blur-on-pinned-bar": noBlurOnPinnedBar,
};

export const plugin = { meta: { name: "my-you-eye" }, rules };

/** Every rule on, as an error. Add it to the array in eslint.config.js. */
const config = {
  name: "my-you-eye",
  plugins: { "my-you-eye": plugin },
  rules: Object.fromEntries(Object.keys(rules).map((name) => [`my-you-eye/${name}`, "error"])),
};

export default config;
