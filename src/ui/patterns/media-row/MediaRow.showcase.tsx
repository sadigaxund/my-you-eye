import { useState } from "react";
import type { ShowcaseEntry } from "../../../showcase/types";
import { Button } from "../../button";
import { ProgressRing } from "../../progress-ring";
import { MediaRow } from ".";
import { SelectionDemo } from "./MediaRow.SelectionDemo";

const cover = (a: string, b: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="40" height="40" fill="url(#g)"/></svg>`,
  )}`;
const COVER_A = cover("#e0527a", "#3b2a8c");
const COVER_B = cover("#2fb5a0", "#1d4e89");
const COVER_C = cover("#f2a93b", "#b23a48");
const LONG = "x".repeat(220);
const SENTENCE = "An exceptionally long track title that keeps going and going well past any sensible width a list row could offer it";

const PlayIcon = (
  <svg viewBox="0 0 16 16" fill="currentColor" className="size-3" aria-hidden="true">
    <path d="M4 2.5v11l9-5.5z" />
  </svg>
);
const HeartIcon = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-3" aria-hidden="true">
    <path d="M8 13.5S2 9.8 2 5.8A3 3 0 0 1 8 4.6a3 3 0 0 1 6 1.2c0 4-6 7.7-6 7.7z" />
  </svg>
);
const MoreIcon = (
  <svg viewBox="0 0 16 16" fill="currentColor" className="size-3" aria-hidden="true">
    <circle cx="3" cy="8" r="1.4" />
    <circle cx="8" cy="8" r="1.4" />
    <circle cx="13" cy="8" r="1.4" />
  </svg>
);

function TrackList() {
  const [current, setCurrent] = useState(1);
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-1">
      <MediaRow index={1} title="Midnight City" subtitle="M83" cover={COVER_A} meta="4:03" active={current === 1} onSelect={() => setCurrent(1)}
        actions={<Button size="icon-sm" variant="ghost" aria-label="Like">{HeartIcon}</Button>} />
      <MediaRow index={2} title="Intro" subtitle="The xx" cover={COVER_B} meta="2:07" active={current === 2} onSelect={() => setCurrent(2)}
        actions={<><Button size="icon-sm" variant="ghost" aria-label="Like">{HeartIcon}</Button><Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button></>} />
      <MediaRow index={3} title="Windowlicker" subtitle="Aphex Twin" cover={COVER_C} meta="6:07" active={current === 3} onSelect={() => setCurrent(3)}
        actions={<Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button>} />
    </div>
  );
}

// The artwork fills the viewBox, so the mark's top and foot sit on the capitals and the baseline.
const PinIcon = (
  <svg viewBox="0 0 16 17" fill="currentColor" className="text-primary">
    <path d="M0 0h16v3h-3v6l3 3H9v5H7v-5H0l3-3V3H0z" />
  </svg>
);

const entry: ShowcaseEntry = {
  title: "MediaRow",
  group: "display",
  parent: "Media",
  description: "List row with cover, two-line text, meta and trailing actions that never trigger the row select.",
  demos: [
    { name: "Track list", description: "Click selects; action buttons are siblings and do not.", render: () => <TrackList /> },
    {
      name: "Active & playing",
      description: "playing animates the centred bars; playing=\"paused\" freezes them.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1">
          <MediaRow title="Midnight City" subtitle="M83" cover={COVER_A} meta="4:03" active playing onSelect={() => {}} />
          <MediaRow title="Intro" subtitle="The xx" cover={COVER_B} meta="2:07" active playing="paused" onSelect={() => {}} />
          <MediaRow title="Windowlicker" subtitle="Aphex Twin" cover={COVER_C} meta="6:07" onSelect={() => {}} />
          <MediaRow coverShape="circle" title="Circle cover" subtitle="playing" meta="3:40" playing onSelect={() => {}} />
          <MediaRow size="sm" title="Small size" subtitle="size=sm" cover={COVER_C} meta="3:11" playing onSelect={() => {}} />
        </div>
      ),
    },
    {
      name: "Title only",
      description: "Without a subtitle the title sits on the middle of the row and its actions.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1">
          <MediaRow title="Midnight City" cover={COVER_A} meta="4:03" onSelect={() => {}}
            actions={<Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button>} />
          <MediaRow size="sm" title="Windowlicker" cover={COVER_C} onSelect={() => {}}
            actions={<Button size="icon-sm" variant="ghost" aria-label="Like">{HeartIcon}</Button>} />
        </div>
      ),
    },
    {
      name: "Subtitle leading",
      description: "A status mark before the subtitle, centred on it; long subtitles still truncate and keep the mark.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1">
          <MediaRow title="Midnight City" subtitle="M83" cover={COVER_A} meta="4:03" subtitleLeading={<ProgressRing size="xs" value={40} aria-label="Downloading, 40%" />} onSelect={() => {}} />
          <MediaRow title="Intro" subtitle="The xx" cover={COVER_B} meta="2:07" subtitleLeading={<ProgressRing size="xs" value={100} variant="success" aria-label="Downloaded" />} onSelect={() => {}} />
          <MediaRow size="sm" title="Windowlicker" subtitle="Aphex Twin, with a deliberately long list of featured artists" cover={COVER_C} meta="6:07" subtitleLeading={<ProgressRing size="xs" value={0} aria-label="Waiting" />} onSelect={() => {}} />
        </div>
      ),
    },
    {
      name: "Static rows",
      description: "Without onSelect the main area is a plain div.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1">
          <MediaRow index={1} title="Release Radar" subtitle="Playlist" cover={COVER_A} meta="30 tracks" />
          <MediaRow index={2} title="Discover Weekly" subtitle="Playlist" cover={COVER_B} meta="30 tracks" actions={<Button size="icon-sm" variant="ghost" aria-label="Play">{PlayIcon}</Button>} />
        </div>
      ),
    },
    {
      name: "Circle covers",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1">
          <MediaRow coverShape="circle" title="Daft Punk" subtitle="Artist" cover={COVER_B} meta="12 albums" onSelect={() => {}} />
        </div>
      ),
    },
    {
      name: "Title suffix",
      description: "A movement, version or featured artist after the title in the subtitle style; one ellipsis for the pair.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1">
          <MediaRow title="I. Allegro" titleSuffix="Violin Sonata No. 1" subtitle="Itzhak Perlman" cover={COVER_A} meta="8:12" onSelect={() => {}} />
          <MediaRow title="Midnight City" titleSuffix="Remastered" subtitle="M83" cover={COVER_B} meta="4:03" onSelect={() => {}} />
          <MediaRow size="sm" title="Windowlicker" titleSuffix="feat. Squarepusher and a long list of collaborators" subtitle="Aphex Twin" cover={COVER_C} meta="6:07" onSelect={() => {}} />
        </div>
      ),
    },
    {
      name: "Title lead",
      description: "A small mark before the name, on its capitals and baseline; never cut off.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1">
          <MediaRow titleLead={PinIcon} titleLeadLabel="Pinned" title="Midnight City" subtitle="M83" cover={COVER_B} meta="4:03" onSelect={() => {}} />
          <MediaRow titleLead={PinIcon} titleLeadLabel="Pinned" title="Windowlicker" titleSuffix="feat. Squarepusher and a long list of collaborators" subtitle="Aphex Twin" cover={COVER_C} meta="6:07" onSelect={() => {}} />
          <MediaRow title="Intro" subtitle="The xx" cover={COVER_A} meta="2:07" onSelect={() => {}} />
        </div>
      ),
    },
    {
      name: "Disabled",
      description: "Dimmed, aria-disabled, no hover fill; onSelect still fires so the app can explain. Actions stay live.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1">
          <MediaRow title="Midnight City" subtitle="M83 · Offline" cover={COVER_A} meta="4:03" disabled onSelect={() => {}}
            actions={<Button size="icon-sm" variant="ghost" aria-label="Remove">{MoreIcon}</Button>} />
          <MediaRow title="Intro" subtitle="The xx" cover={COVER_B} meta="2:07" onSelect={() => {}} />
          <MediaRow title="Windowlicker" subtitle="Aphex Twin · Active but unavailable" cover={COVER_C} meta="6:07" active disabled onSelect={() => {}} />
          <MediaRow size="sm" title="Static and disabled" subtitle="No onSelect" cover={COVER_C} meta="3:11" disabled />
        </div>
      ),
    },
    {
      name: "Selection mode",
      description: "Cover checkbox on hover starts it; the end slot becomes a tick in the same width. Try Shift, Ctrl and Esc.",
      render: () => <SelectionDemo />,
    },
    {
      name: "Selection states",
      description: "Static states: selectable at rest, picked, not picked, picked + current, disabled, with and without end content.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1">
          <MediaRow index={1} title="Selectable at rest" subtitle="Hover for the cover checkbox" meta="4:03" selectable onSelectedChange={() => {}} onSelect={() => {}} />
          <MediaRow index={2} title="Picked" subtitle="Tint plus filled tick" meta="2:07" selecting selected onSelectedChange={() => {}} />
          <MediaRow index={3} title="Not picked" subtitle="Empty ring" meta="6:07" selecting onSelectedChange={() => {}}
            actions={<Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button>} />
          <MediaRow index={4} title="Picked and current" subtitle="Border from active, tick from picked" meta="3:40" active playing selecting selected onSelectedChange={() => {}} />
          <MediaRow index={5} title="Disabled but pickable" subtitle="Dimmed" meta="4:51" disabled selecting selected onSelectedChange={() => {}} />
          <MediaRow size="sm" title="No end content" subtitle="Tick takes its own box" selecting selected onSelectedChange={() => {}} />
        </div>
      ),
    },
    {
      name: "Selection: border and large tick",
      description: "selectedBorder keeps the primary border on picked rows; tickSize=\"lg\" is 24px with a 2px border; tickShape sets the cover checkbox and the tick alike.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1">
          <MediaRow selectedBorder tickSize="lg" tickShape="round" index={1} title="Picked" subtitle="Border, tint and a large tick" meta="2:07" selecting selected onSelectedChange={() => {}} />
          <MediaRow selectedBorder tickSize="lg" tickShape="round" index={2} title="Not picked" subtitle="Large empty ring" meta="6:07" selecting onSelectedChange={() => {}}
            actions={<Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button>} />
          <MediaRow selectedBorder tickSize="lg" tickShape="round" index={3} title="Picked, no end content" subtitle="The tick takes its own box" selecting selected onSelectedChange={() => {}} />
          <MediaRow tickShape="square" title="Square, picked" subtitle="The corners of a Checkbox" meta="3:12" selecting selected onSelectedChange={() => {}} />
          <MediaRow tickSize="lg" tickShape="square" title="Square, not picked" subtitle="Large" meta="5:20" selecting onSelectedChange={() => {}} />
          <MediaRow selectedBorder tickSize="lg" tickShape="round" index={4} title="Selectable at rest" subtitle="Hover for the round cover checkbox" meta="4:03" selectable onSelectedChange={() => {}} onSelect={() => {}} />
        </div>
      ),
    },
    {
      name: "tickAlign=\"end\" and tickRestTone=\"border\"",
      description: "The tick is the last item at the same edge on every row, whatever end content it replaced; the resting ring uses the border token.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-1">
          <MediaRow selectedBorder tickSize="lg" tickAlign="end" tickRestTone="border" title="Picked" subtitle="Short duration" meta="3:31" selecting selected onSelectedChange={() => {}}
            actions={<Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button>} />
          <MediaRow selectedBorder tickSize="lg" tickAlign="end" tickRestTone="border" title="Not picked" subtitle="Long duration, two actions" meta="1:23:45" selecting onSelectedChange={() => {}}
            actions={<><Button size="icon-sm" variant="ghost" aria-label="Like">{HeartIcon}</Button><Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button></>} />
          <MediaRow selectedBorder tickSize="lg" tickAlign="end" tickRestTone="border" title="Not picked, no end content" subtitle="Same edge" selecting onSelectedChange={() => {}} />
        </div>
      ),
    },
    {
      name: "Muted",
      description: "A past or finished item: cover and text are quieter, meta and actions are not, and the row still opens.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-1">
          <MediaRow title="Summer mix" subtitle="Shared by Dana" cover={COVER_A} meta="2 h left" onSelect={() => {}} />
          <MediaRow muted title="Road trip" subtitle="Shared by Sam" cover={COVER_B} meta="Ended" onSelect={() => {}} />
          <MediaRow disabled title="Old favourites" subtitle="Unavailable" cover={COVER_C} meta="Removed" onSelect={() => {}} />
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-1">
          <MediaRow titleLead={PinIcon} titleLeadLabel="Pinned" title={LONG} subtitle="Pinned" meta="4:03" onSelect={() => {}} />
          <MediaRow muted index={10} title={LONG} subtitle={LONG} meta="Ended" onSelect={() => {}} />
          <MediaRow selectedBorder tickSize="lg" title={LONG} subtitle={LONG} meta="1:23:45" selecting selected onSelectedChange={() => {}} />
          <MediaRow title={LONG} titleSuffix={LONG} subtitle="Unbroken title and suffix" meta="0:42" onSelect={() => {}} />
          <MediaRow title="An exceptionally long movement title" titleSuffix="Violin Sonata No. 1 in G minor, BWV 1001" subtitle={SENTENCE} cover={COVER_A} meta="8:12" disabled onSelect={() => {}} />
          <MediaRow index={10} title={LONG} subtitle={LONG} meta="1:23:45" onSelect={() => {}}
            actions={<><Button size="icon-sm" variant="ghost" aria-label="Play">{PlayIcon}</Button><Button size="icon-sm" variant="ghost" aria-label="Like">{HeartIcon}</Button><Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button></>} />
          <MediaRow title={LONG} subtitle={LONG} subtitleLeading={<ProgressRing size="xs" value={65} aria-label="Downloading, 65%" />} cover="covers/missing-404.png" meta="4:03" onSelect={() => {}} />
          <MediaRow title={LONG} meta="4:03" onSelect={() => {}} />
          <MediaRow title={SENTENCE} subtitle={SENTENCE} cover="covers/missing-404.png" meta="4:03" active playing onSelect={() => {}}
            actions={<Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button>} />
          <MediaRow index={10} title={LONG} subtitle={LONG} meta="1:23:45" selecting selected onSelectedChange={() => {}}
            actions={<><Button size="icon-sm" variant="ghost" aria-label="Play">{PlayIcon}</Button><Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button></>} />
          <MediaRow title={SENTENCE} titleSuffix={LONG} subtitle="Selecting, no end content" selecting onSelectedChange={() => {}} />
          <MediaRow tickSize="lg" tickAlign="end" tickRestTone="border" title={LONG} subtitle={LONG} meta="1:23:45" selecting onSelectedChange={() => {}}
            actions={<><Button size="icon-sm" variant="ghost" aria-label="Play">{PlayIcon}</Button><Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button></>} />
        </div>
      ),
    },
  ],
};
export default entry;
