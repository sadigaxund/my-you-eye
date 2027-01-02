# Performance

## A bar over scrolling content: no backdrop blur

A sticky or fixed bar with a `backdrop-filter` (`backdrop-blur-md`, or a theme's own blur) has to blur
whatever is under it again on every scrolled frame. `PageHeader` is the ready bar for the top of a page: sticky,
solid, clear of a phone's notch. `<PageHeader ground="theme">` turns the theme's see-through look on, knowingly.

Give a bar of your own a solid, or nearly solid, ground:
the class `bar-solid` paints `--color-bg` and turns the blur off, also under the themes that have one
(`glass`, `frosted`, `neon`).

```tsx
<header className="bar-solid sticky top-0 z-10">…</header>
<TitleBar title="Library" className="bar-solid sticky top-0" />
```

The lint rule `no-blur-on-pinned-bar` refuses such a bar in an app that has the preset (`references/lint.md`).

`bar-solid` is for bars over content that scrolls. A menu, dialog or card that stands still does not need it.

Measured in Firefox, 2560 x 1300, a 144 Hz screen, 60 wheel steps (frames a second, and the slowest 5 %
of frames), with films playing on the page under the bar:

| | down | up | down again |
|---|---|---|---|
| with the blur | 95, 33 ms | 98, 18 ms | 103, 19 ms |
| bar without blur, solid | 128, 12 ms | 138, 8 ms | 137, 8 ms |

Hiding the films helped too, but less (86, 122, 122 frames a second), and with the solid bar they cost
little. A `drop-shadow` filter made little difference (98, 107, 109). Chromium showed little.

## Related

- Inside `Canvas`, backdrop blur is switched off for the whole transforming layer.
- A theme's page texture belongs on a fixed pseudo-element, never `background-attachment: fixed`.
