import tseslint from "typescript-eslint";
import myYouEye from "./eslint/index.js";

const RESTRICTED_ELEMENTS = /^(button|input|select|textarea|table)$/;

// A Tailwind class that names a physical side (#276). `left-1/2` (centring) and `translate-x` pass.
// `\u002F` is "/", which an esquery regex literal cannot hold.
const PHYSICAL_SIDE = String.raw`(^|\s|:|!)-?(text-(left|right)(?![\w-])|(ml|mr|pl|pr|scroll-ml|scroll-mr|scroll-pl|scroll-pr)-[\w\[]|(left|right)-(?!1\u002F2)(\d|\[|px|full|auto|panel)|border-[lr](?![a-z])|rounded-(l|r|tl|tr|bl|br)(?![a-z])|float-(left|right)|clear-(left|right))`;
const PHYSICAL_MESSAGE =
  "Physical side: use start/end (text-start, start-0, ms-, pe-, border-s, rounded-se) so that dir=\"rtl\" works. Where the side is geometry, disable this line with a reason.";

export default tseslint.config(
  // skills/vendor/ holds gitignored third-party agent-skill bodies vendored at
  // pinned commits (`npm run skills:update`) — derived data like dist/, never
  // repo source, so house lint rules (styled-native-elements etc.) do not apply.
  // .claude/ is the (gitignored) agent-tooling directory; it can hold whole git
  // worktrees (`.claude/worktrees/<agent>/`) while a sibling task runs, which
  // would otherwise be linted as a second copy of the repo.
  { ignores: ["dist/", "node_modules/", "skills/vendor/", ".claude/**"] },
  tseslint.configs.recommended,
  myYouEye, // the rules shipped to apps hold here too (AGENTS.md §10)
  {
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: `JSXOpeningElement[name.name=/${RESTRICTED_ELEMENTS.source}/]`,
          message:
            "Styled native elements must be inside src/ui/. See AGENTS.md §0.1",
        },
        {
          selector:
            'JSXAttribute[name.name="className"] Literal[value=/bg-\\[#/], JSXAttribute[name.name="className"] Literal[value=/text-\\[#/], JSXAttribute[name.name="className"] Literal[value=/border-\\[#/]',
          message:
            "Arbitrary color values are forbidden. Use design tokens mapped via Tailwind theme. See AGENTS.md §0.2",
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "class-variance-authority", message: "Import only inside src/ui/ or src/lib/" },
            { name: "tailwind-merge", message: "Import only inside src/ui/ or src/lib/" },
          ],
          patterns: [
            {
              group: ["@radix-ui/*"],
              message: "@radix-ui imports only inside src/ui/ or src/lib/",
            },
          ],
        },
      ],
      "max-lines": ["warn", { max: 250, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ["src/ui/**", "src/lib/**"],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  {
    files: ["src/ui/**", "src/showcase/**"],
    rules: {
      "no-restricted-syntax": "off",
    },
  },
  // Tier boundary (AGENTS.md §9b): src/ui/ is the static design-system tier and
  // must never depend on the emerging motion/scenes/present animation layer.
  // This block is declared AFTER the "no-restricted-imports": "off" block above
  // for src/ui/** — in a typescript-eslint config array, later blocks win for a
  // given rule key on matching files, so this re-enables no-restricted-imports
  // for src/ui/** scoped to only the remotion/motion/scenes/present boundary
  // (the CVA/tailwind-merge/@radix-ui restriction stays off, since src/ui/ is
  // exactly where those are allowed).
  {
    files: ["src/ui/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "remotion",
              message: "src/ui/ must not import remotion — AGENTS.md §9b tier separation",
            },
          ],
          patterns: [
            {
              group: ["@remotion/*"],
              message: "src/ui/ must not import remotion — AGENTS.md §9b tier separation",
            },
            {
              group: [
                "**/motion",
                "**/motion/**",
                "**/scenes",
                "**/scenes/**",
                "**/present",
                "**/present/**",
                "**/video",
                "**/video/**",
              ],
              message:
                "src/ui/ must not import from src/motion, src/scenes, src/present, or src/video — AGENTS.md §9b tier separation",
            },
          ],
        },
      ],
    },
  },
  // src/motion/ must stay child-agnostic — it may never depend on src/ui/ or
  // the published package name (AGENTS.md §9c rule 3). No files match this yet
  // (src/motion/ doesn't exist), which is fine — the block is inert until it does.
  {
    files: ["src/motion/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "my-you-eye",
              message: "src/motion/ must stay child-agnostic — AGENTS.md §9c rule 3",
            },
          ],
          patterns: [
            {
              group: ["**/ui", "**/ui/**", "**/video", "**/video/**"],
              message: "src/motion/ must stay child-agnostic — AGENTS.md §9c rule 3",
            },
          ],
        },
      ],
    },
  },
  // Reading direction (#276): src/ui uses logical sides. The folders listed as ignored are geometry that
  // must NOT mirror: pointer maths, canvas and charts, named left/right placements, and code (always LTR).
  {
    files: ["src/ui/**"],
    ignores: [
      "src/ui/**/*.showcase*.tsx",
      "src/ui/**/*Demo*.tsx",
      "src/ui/**/*.demo.tsx",
      "src/ui/toast/Toast.placement.ts", // placements are named left / right
      "src/ui/drawer/Drawer.styles.ts", // side="left" / "right"
      "src/ui/{slider,range-slider,range-plot,split-pane,canvas,graph-node,graph-group,connection-line,pie-chart}/**",
      "src/ui/patterns/{comparison,sequence-diagram,chart-frame}/**",
      "src/ui/timeline/Timeline.lanes.tsx", // a time axis
      "src/ui/code-block/CodeBlock.tsx", // code is dir="ltr"
      "src/ui/diff-block/**", // code is dir="ltr"
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: `Literal[value=/${PHYSICAL_SIDE}/]`, message: PHYSICAL_MESSAGE },
        { selector: `TemplateElement[value.raw=/${PHYSICAL_SIDE}/]`, message: PHYSICAL_MESSAGE },
      ],
    },
  },
);
