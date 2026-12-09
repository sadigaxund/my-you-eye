# Bundle size (issue #77)

An app importing `{ Button, Input }` from `my-you-eye` must not pay for the rest of the library.
`scripts/check-bundle-size.mjs` (the last build-dependent gate in `npm run validate`) bundles exactly
that import from the built `dist/` with esbuild, react/react-dom external, and fails when the minified
entry chunk exceeds the budget (55 kB) or contains DOMPurify (`TRUSTED_TYPES_POLICY`).

## Why it was 460 kB

Everything was retained, for two reasons that both defeat bundler tree-shaking even with
`"sideEffects": ["*.css"]` (that flag only covers whole-module dropping; `dist/index.js` is included
because `Button` lives behind it, and then its own statements are judged one by one):

1. `const X = forwardRef(...)`, `cva(...)`, `createContext(...)` at module level are calls to
   unknown functions, so they count as side effects unless marked `/* @__PURE__ */`.
2. `X.displayName = "X"` (274 of them) is a property write, so even a pure `X` was pinned.
   Each pinned component also pinned its Radix package, and one html cell pinned DOMPurify.

## What fixes it (build time, `tsup.config.ts`, sources untouched)

- esbuild plugin `mark-pure-factories` annotates `forwardRef` / `memo` / `createContext` / `cva` /
  `Object.assign` calls `/* @__PURE__ */`.
- The same plugin folds `X.displayName = "X"` into the declaration:
  `const X = /* @__PURE__ */ Object.assign(forwardRef(...), { displayName: "X" })` (function declarations
  become the equivalent `const` form). Runtime result is identical (exports, `displayName`, `$$typeof`
  verified equal to the previous build); an unused component is now droppable as a whole.
- DOMPurify is loaded with a dynamic `import()` from `CellType.html-display.tsx` (module
  `CellType.sanitize.ts`). Until it loads, and during SSR, the html cell shows the escaped source;
  after load the output is the same sanitised HTML as before.

## Measurements

Throwaway consumer app, `npm pack` of the package extracted into `node_modules`, Vite 8 production
build, minify on, react/react-dom external. Sum of all emitted JS.

| Import | Before | After |
|---|---|---|
| `{ Button, Input }` | 462.5 kB (137.3 kB gzip) | 36.6 kB (11.6 kB gzip) |
| `import * as all` | 484.5 kB (144.3 kB gzip) | 487.0 kB (144.2 kB gzip), of which DOMPurify is now a separate lazy chunk |

`{ Button, Input }` after: no DOMPurify, charts, graph or diff code. What remains is mostly
tailwind-merge (`cn()`), cva and clsx.

The validate gate uses esbuild (less aggressive than Rolldown): `Button`+`Input` = 50.1 kB minified,
budget 58 kB. Raise the budget only with a reason recorded here.

Budget history: 55 kB -> 58 kB for the Input inset label (#96). The branch is inside `Input` (same bundle as
`Button`+`Input`), adds ~1.9 kB (53.9 -> 55.8 kB) and uses plain class lookups: no cva, no Radix Label.
58 kB -> 60 kB (2026-12-02, owner approved in two steps): Button gained ghost hover-only blur (#131), a one-sided edge-icon
reserve (#132), a quiet danger ghost (#140) and a dashed variant (#141); cn() spacing-token awareness (#126) had
already taken the bundle to the 58 kB line.
Measured after merging #127-#146: 57,981 -> 59,385 bytes. About 0.7 kB is Button itself; the rest is tsup's
shared-chunk split shifting once the new components (Meter, CalendarHeatmap, RangePlot, ButtonGroup, FieldTrigger)
exist: more per-chunk `import {..} from "react"` headers, no code from those components. A module-level
`cn(menuItemClass(), ..)` in Combobox.Item.tsx did leak (~0.3 kB) and is now `/* @__PURE__ */`-annotated: any
module-level call in src/ui must be pure-annotated or moved into a function.

## 2026-12-09: 59,820 -> 37.3 kB (no budget change)

The bundle had crept to 59.8 kB of the 60 kB budget with only ~1 kB of Button/Input growth. Two build-level causes:

1. **One `import` statement (and one alias) per source module (~18 kB).** tsup/esbuild's code splitting emits
   `import { forwardRef as forwardRef42 } from "react"` once per original module, in `dist/index.js` and every
   chunk (337 statements reached a Button+Input bundle, because react is external and the consumer's bundler
   keeps each statement and every alias, including those of components it dropped). `scripts/merge-imports.mjs`,
   run from tsup's `onSuccess`, now rewrites every emitted `.js`: each bare specifier is imported once per file,
   each imported name under a single local binding (the first alias; the other aliases are renamed to it with a
   TypeScript AST walk). This is safe because static imports are hoisted, aliases of one export are one binding,
   and unminified esbuild output never lets a nested scope reuse a top-level name. Relative, default and namespace
   imports are untouched. Verified: all 191 exports of `dist/index.js` render identical `renderToStaticMarkup`
   output before/after, and every entry (`motion`, `scenes`, `present`, ...) still imports in Node.
2. **Module-level code of components the consumer never imports (~9 kB).** A statement is only droppable if the
   bundler can prove it side-effect free, and `/* @__PURE__ */ f(args)` only counts when the *arguments* are
   pure too. Leaks, and why each was retained:
   - TexturedSurface `svg-utils.ts`: `layerPaper/Metallic/Frosted` (calls to `pAssets` etc.),
     `PAGE_MEDIUM_FROSTED_LAYERS` (`.map().join()`), `PAGE_MEDIUM_URI` (a property read could hit a getter) and
     `FROSTED_DITHER` (`dataUri(ditherSvg())`, unannotated inner call). Now `/* @__PURE__ */ (() => ...)()` IIFEs
     / annotated calls: still evaluated exactly once at module load when something uses them, dropped otherwise.
   - Slider `sliderTrackVariants`: `cva` was annotated, but its template-literal argument interpolates module
     constants, which counts as a possible side effect. Wrapped in a pure IIFE (this also pulled in
     `THUMB_WEBKIT` / `THUMB_MOZ`).
   - LevelMeter `REST_STYLE = { clipPath: lift(REST) }` and connection-line `ARROWHEAD_SHAPES = Object.keys(..)`:
     annotated `/* @__PURE__ */`.
   Importing TexturedSurface / Slider / LevelMeter alone still bundles their code (checked).

Reading the *unminified* esbuild bundle to hunt leaks is misleading: without `--minify` esbuild keeps unused
pure declarations. Inspect the minified output (`import{` headers and everything after `from"react-dom"`).
Leaked constants that are plain literals/arithmetic (`D = Math.SQRT1_2`, `EMPTY_GHOST_*`, `ANCHOR_NORMALS`) were
already dropped; only calls and template literals matter.
