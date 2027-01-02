# Lint rules for apps

The package ships ESLint rules for mistakes that TypeScript and the library's components cannot stop,
because they are made in the app's own code. They only read code; nothing changes in how the app runs.

## Turn them on

Needs ESLint 9 or later with an `eslint.config.js` (flat config). No extra package.

```js
// eslint.config.js
import myYouEye from "my-you-eye/eslint";

export default [
  // …the app's own config, with its parser for TSX
  myYouEye,
];
```

Every rule is on as an error, and a later version of the package can bring more rules, so a build can
find something new after an update. To turn one rule down, add this after `myYouEye`:

```js
{ rules: { "my-you-eye/no-blur-on-pinned-bar": "warn" } }
```

Where a rule is wrong for one line, keep the rule and say why:

```tsx
{/* eslint-disable-next-line my-you-eye/no-blur-on-pinned-bar -- reason: nothing scrolls under this panel */}
```

## no-blur-on-pinned-bar

**Refuses** a backdrop blur on a `sticky` or `fixed` element: `backdrop-blur-*`, `backdrop-filter`, or
`backdropFilter` in an inline style.

**Why:** the browser blurs the page under the bar again on every scrolled frame. In Firefox one page went
from about 100 to about 135 frames a second without it (`references/performance.md`).

```tsx
<header className="sticky top-0 bg-bg/80 backdrop-blur-md">…</header> // refused
<PageHeader title="Library" actions={…} />                            // do this
<header className="bar-solid sticky top-0 z-10">…</header>            // or this, for a bar of your own
```

**Lets pass:** `bar-solid`, a full-screen ground (`fixed inset-0`), and classes that never apply together
(the two sides of one condition).

**Does not see:** blur from a CSS file, a class kept in a variable or imported from another file, and a
library component that brings its theme's blur with it (`<Card className="sticky top-0">` under `glass`).
Put `bar-solid` on those yourself.
