import type { ShowcaseEntry } from "../../../showcase/types";
import { Badge } from "../../badge";
import { Button } from "../../button";
import { MediaGrid } from "../media-grid";
import { MediaCard } from ".";

const cover = (a: string, b: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="40" height="40" fill="url(#g)"/></svg>`,
  )}`;
const COVER_A = cover("#e0527a", "#3b2a8c");
const COVER_B = cover("#2fb5a0", "#1d4e89");
const COVER_C = cover("#f2a93b", "#b23a48");
const LONG = "x".repeat(220);

const PlayIcon = (
  <svg viewBox="0 0 16 16" fill="currentColor" className="size-4" aria-hidden="true">
    <path d="M4 2.5v11l9-5.5z" />
  </svg>
);

const entry: ShowcaseEntry = {
  title: "MediaCard",
  group: "display",
  parent: "Media",
  description: "Cover-first tile with a single click target and an optional action over the cover.",
  demos: [
    {
      name: "Albums grid",
      render: () => (
        <MediaGrid>
          <MediaCard title="Hurry Up, We're Dreaming" subtitle="M83 · 2011" cover={COVER_A} onSelect={() => {}} />
          <MediaCard title="xx" subtitle="The xx · 2009" cover={COVER_B} active onSelect={() => {}} />
          <MediaCard title="Drukqs" subtitle="Aphex Twin · 2001" cover={COVER_C} onSelect={() => {}} />
          <MediaCard title="Static tile" subtitle="No onSelect" cover={COVER_B} />
        </MediaGrid>
      ),
    },
    {
      name: "Artists",
      render: () => (
        <MediaGrid>
          <MediaCard shape="circle" title="Daft Punk" subtitle="12 albums" cover={COVER_B} onSelect={() => {}} />
          <MediaCard shape="circle" title="Burial" subtitle="3 albums" cover={COVER_A} onSelect={() => {}} />
        </MediaGrid>
      ),
    },
    {
      name: "With play overlay",
      description: "The overlay action shows on hover and keyboard focus, always on touch; it never selects the card.",
      render: () => (
        <MediaGrid>
          <MediaCard title="Midnight City" subtitle="M83" cover={COVER_A} onSelect={() => {}}
            overlayAction={<Button size="icon" variant="primary" aria-label="Play Midnight City">{PlayIcon}</Button>} />
          <MediaCard title="Intro" subtitle="The xx" cover={COVER_B} onSelect={() => {}}
            overlayAction={<Button size="icon" variant="primary" aria-label="Play Intro">{PlayIcon}</Button>} />
        </MediaGrid>
      ),
    },
    {
      name: "Cover badge",
      description: "Always visible, bottom-end of the cover; on a circle it sits on the circle edge.",
      render: () => (
        <MediaGrid>
          <MediaCard title="Hurry Up, We're Dreaming" subtitle="Album" cover={COVER_A} onSelect={() => {}}
            coverBadge={<Badge variant="primary" tone="solid">12</Badge>} />
          <MediaCard title="Drukqs" subtitle="Album" cover={COVER_C} onSelect={() => {}}
            coverBadge={<Badge variant="success" tone="solid">New</Badge>} />
          <MediaCard shape="circle" title="Daft Punk" subtitle="Artist" cover={COVER_B} onSelect={() => {}}
            coverBadge={<Badge variant="primary" tone="solid">8</Badge>} />
          <MediaCard shape="circle" title="Burial" subtitle="Artist" cover={COVER_A} onSelect={() => {}}
            coverBadge={<Badge variant="success" tone="solid">New</Badge>} />
        </MediaGrid>
      ),
    },
    {
      name: "Duration on a video card",
      render: () => (
        <MediaGrid>
          <MediaCard title="Live at the Konzerthaus" subtitle="Concert film" cover={COVER_B} onSelect={() => {}}
            coverBadge={<Badge variant="neutral" tone="solid">1:23:45</Badge>} />
          <MediaCard title="Making of the album" subtitle="Documentary" cover={COVER_C} onSelect={() => {}}
            coverBadge={<Badge variant="neutral" tone="solid">12:04</Badge>} />
        </MediaGrid>
      ),
    },
    {
      name: "Badge with overlay action",
      description: "With an overlay action the badge moves to the top-end corner so they never collide.",
      render: () => (
        <MediaGrid>
          <MediaCard title="Midnight City" subtitle="M83" cover={COVER_A} onSelect={() => {}}
            coverBadge={<Badge variant="primary" tone="solid">12</Badge>}
            overlayAction={<Button size="icon" variant="primary" aria-label="Play Midnight City">{PlayIcon}</Button>} />
          <MediaCard shape="circle" title="Daft Punk" subtitle="Artist" cover={COVER_B} onSelect={() => {}}
            coverBadge={<Badge variant="primary" tone="solid">12</Badge>}
            overlayAction={<Button size="icon" variant="primary" aria-label="Play Daft Punk">{PlayIcon}</Button>} />
        </MediaGrid>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="mx-auto w-80">
          <MediaGrid>
            <MediaCard title={LONG} subtitle={LONG} cover="covers/missing-404.png" onSelect={() => {}}
              overlayAction={<Button size="icon" variant="primary" aria-label="Play">{PlayIcon}</Button>} />
            <MediaCard title="An exceptionally long album title that keeps going and going" subtitle="An equally long artist name for good measure" onSelect={() => {}}
              coverBadge={<Badge variant="primary" tone="solid">{LONG}</Badge>} />
            <MediaCard shape="circle" title="Round" subtitle="Badge on a circle" cover={COVER_B} onSelect={() => {}}
              coverBadge={<Badge variant="success" tone="solid">999+</Badge>} />
          </MediaGrid>
        </div>
      ),
    },
  ],
};
export default entry;
