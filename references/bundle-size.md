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
