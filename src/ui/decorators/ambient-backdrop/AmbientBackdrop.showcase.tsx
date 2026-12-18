import { useState } from "react";
import type { ShowcaseEntry } from "../../../showcase/types";
import { Button } from "../../button";
import { TexturedSurface } from "../textured-surface";
import { AmbientBackdrop } from ".";

const cover = (a: string, b: string, c: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><rect width="120" height="80" fill="${a}"/><circle cx="35" cy="30" r="30" fill="${b}"/><circle cx="90" cy="55" r="32" fill="${c}"/></svg>`,
  )}`;
const COVER_A = cover("#f7e9c4", "#e0527a", "#3b2a8c");
const COVER_B = cover("#1d4e89", "#2fb5a0", "#f2a93b");
const LONG = "x".repeat(220);

function CrossFade() {
  const [i, setI] = useState(0);
  const covers = [COVER_A, COVER_B];
  return (
    <div className="flex flex-col gap-3">
      <Button variant="secondary" onClick={() => setI((i + 1) % 2)}>Switch cover</Button>
      <AmbientBackdrop src={covers[i]} className="flex h-40 items-center justify-center rounded-ui-lg">
        <p className="text-lg font-semibold text-fg">Cover {i + 1}</p>
      </AmbientBackdrop>
    </div>
  );
}

const HUES = ["var(--color-primary)", "oklch(0.62 0.19 25)", "oklch(0.7 0.15 150)", "oklch(0.6 0.2 280)"];

function ColourTint() {
  const [i, setI] = useState(0);
  const [pic, setPic] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setI((i + 1) % HUES.length)}>Next colour</Button>
        <Button variant="secondary" onClick={() => setPic(!pic)}>{pic ? "Use colour" : "Use picture"}</Button>
      </div>
      <AmbientBackdrop src={pic ? COVER_B : null} color={HUES[i]} className="flex h-40 items-center justify-center rounded-ui-lg">
        <p className="text-lg font-semibold text-fg">{pic ? "Picture" : `Colour ${i + 1}`}</p>
      </AmbientBackdrop>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "AmbientBackdrop",
  group: "decorators",
  description: "Blurred, dimmed copy of an image behind any content, cross-fading on change. Not for use inside Canvas.",
  demos: [
    {
      name: "Now playing card",
      description: "Text on top keeps contrast through the overlay token.",
      render: () => (
        <AmbientBackdrop src={COVER_A} className="mx-auto max-w-sm rounded-ui-lg p-6">
          <p className="text-xs uppercase tracking-wide text-muted">Now playing</p>
          <p className="text-lg font-semibold text-fg">Midnight City</p>
          <p className="text-sm text-muted">M83 · Hurry Up, We're Dreaming</p>
        </AmbientBackdrop>
      ),
    },
    { name: "Cross-fade", description: "Changing src fades the new layer in; at most two layers exist.", render: () => <CrossFade /> },
    { name: "Colour", description: "color tints the panel when src is empty (any CSS colour, var() included); a colour change applies at once, with no fade.", render: () => <ColourTint /> },
    {
      name: "Overrides",
      description: "blur, dim, saturate and overlay override the --ambient-* tokens per instance.",
      render: () => (
        <div className="grid gap-3 sm:grid-cols-2">
          <AmbientBackdrop src={COVER_B} blur={12} dim={0.8} className="rounded-ui-lg p-4">
            <p className="text-sm font-medium text-fg">blur 12, dim 0.8</p>
          </AmbientBackdrop>
          <AmbientBackdrop src={COVER_B} saturate={2} overlay={0.6} className="rounded-ui-lg p-4">
            <p className="text-sm font-medium text-fg">saturate 2, overlay 0.6</p>
          </AmbientBackdrop>
        </div>
      ),
    },
    {
      name: "With TexturedSurface",
      description: "Decorators compose by nesting.",
      render: () => (
        <AmbientBackdrop src={COVER_B} className="rounded-ui-lg p-4">
          <TexturedSurface texture="theme" layer="surface" strength="subtle" className="rounded-ui p-4">
            <p className="text-sm text-fg">A textured panel over an ambient backdrop</p>
          </TexturedSurface>
        </AmbientBackdrop>
      ),
    },
    {
      name: "Empty src",
      description: "No layers: just the wrapper and its children.",
      render: () => (
        <AmbientBackdrop src={null} className="rounded-ui-lg border border-border p-4">
          <p className="text-sm text-fg">No cover available</p>
        </AmbientBackdrop>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-3">
          <AmbientBackdrop src={COVER_A} className="rounded-ui-lg p-4">
            <p className="truncate text-sm font-medium text-fg" title={LONG}>{LONG}</p>
            <p className="wrap-anywhere text-sm text-muted">{"A very long description sentence that wraps inside the narrow card without ever escaping it. " + LONG}</p>
          </AmbientBackdrop>
          <AmbientBackdrop src={'x") ; background: red; ("\n'} className="rounded-ui-lg p-4">
            <p className="text-sm text-fg">Hostile url is sanitised</p>
          </AmbientBackdrop>
          <AmbientBackdrop src="" className="rounded-ui-lg border border-border p-4">
            <p className="text-sm text-fg">Empty</p>
          </AmbientBackdrop>
          <AmbientBackdrop src="" color="var(--color-primary)" className="rounded-ui-lg p-4">
            <p className="truncate text-sm text-fg" title={LONG}>{LONG}</p>
          </AmbientBackdrop>
        </div>
      ),
    },
  ],
};
export default entry;
