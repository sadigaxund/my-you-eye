import type { ShowcaseEntry } from "../../../showcase/types";
import { Badge } from "../../badge";
import { Button } from "../../button";
import { MediaCard } from ".";
import { SelectionDemo } from "./MediaCard.SelectionDemo";
import { COVER_A, COVER_B, COVER_C, LONG, PinIcon, PlayIcon } from "./MediaCard.showcaseData";
const entry: ShowcaseEntry = {
  title: "MediaCard",
  group: "display",
  parent: "Media",
  description: "Cover-first tile with a single click target and an optional action over the cover.",
  demos: [
    {
      name: "Albums grid",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-4 gap-x-2 [&>*]:w-36">
          <MediaCard title="Hurry Up, We're Dreaming" subtitle="M83 · 2011" cover={COVER_A} onSelect={() => {}} />
          <MediaCard title="xx" subtitle="The xx · 2009" cover={COVER_B} active onSelect={() => {}} />
          <MediaCard title="Drukqs" subtitle="Aphex Twin · 2001" cover={COVER_C} onSelect={() => {}} />
          <MediaCard title="Static tile" subtitle="No onSelect" cover={COVER_B} />
        </div>
      ),
    },
    {
      name: "Artists",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-2 gap-x-2 [&>*]:w-36">
          <MediaCard shape="circle" title="Daft Punk" subtitle="12 albums" cover={COVER_B} onSelect={() => {}} />
          <MediaCard shape="circle" title="Burial" subtitle="3 albums" cover={COVER_A} onSelect={() => {}} />
        </div>
      ),
    },
    {
      name: "Centred",
      description: "align=\"center\" centres title and subtitle under the cover; long text still truncates.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-4 gap-x-2 gap-y-4 [&>*]:w-32">
          <MediaCard align="center" title="Harbour Lights" subtitle="Album" cover={COVER_A} onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">12</Badge>} />
          <MediaCard align="center" title="Late Night Mix" subtitle="Playlist" cover={COVER_C} onSelect={() => {}} coverBadge={<Badge variant="success" tone="solid">New</Badge>} />
          <MediaCard align="center" shape="circle" title="Daft Punk" subtitle="12 albums" cover={COVER_B} onSelect={() => {}} />
          <MediaCard align="center" title="Static tile with a very long title" subtitle="An equally long subtitle line" cover={COVER_B} />
        </div>
      ),
    },
    {
      name: "With play overlay",
      description: "The overlay action shows on hover and keyboard focus, always on touch; it never selects the card.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-2 gap-x-2 [&>*]:w-36">
          <MediaCard title="Midnight City" subtitle="M83" cover={COVER_A} onSelect={() => {}}
            overlayAction={<Button size="icon" variant="primary" aria-label="Play Midnight City">{PlayIcon}</Button>} />
          <MediaCard title="Intro" subtitle="The xx" cover={COVER_B} onSelect={() => {}}
            overlayAction={<Button size="icon" variant="primary" aria-label="Play Intro">{PlayIcon}</Button>} />
        </div>
      ),
    },
    {
      name: "Cover badge: tab",
      description: "Default. Centred on the bottom edge, half over the cover, cut out by a ring; same rule on both shapes.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-4 gap-x-2 gap-y-4 [&>*]:w-32">
          <MediaCard title="Kind of Blue" subtitle="Album" cover={COVER_A} onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">12</Badge>} />
          <MediaCard title="Late Night Mix" subtitle="Playlist" cover={COVER_C} onSelect={() => {}} coverBadge={<Badge variant="success" tone="solid">New</Badge>} />
          <MediaCard title="Live in Tokyo" subtitle="Video" cover={COVER_B} onSelect={() => {}} coverBadge={<Badge variant="neutral" tone="solid">4:03</Badge>} />
          <MediaCard title="Daily Mix 1" subtitle="Playlist" cover={COVER_A} onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">999+</Badge>} />
          <MediaCard shape="circle" title="Kind of Blue" subtitle="Album" cover={COVER_A} onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">12</Badge>} />
          <MediaCard shape="circle" title="Late Night Mix" subtitle="Playlist" cover={COVER_C} onSelect={() => {}} coverBadge={<Badge variant="success" tone="solid">New</Badge>} />
          <MediaCard shape="circle" title="Live in Tokyo" subtitle="Video" cover={COVER_B} onSelect={() => {}} coverBadge={<Badge variant="neutral" tone="solid">4:03</Badge>} />
          <MediaCard shape="circle" title="Daily Mix 1" subtitle="Playlist" cover={COVER_A} onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">999+</Badge>} />
        </div>
      ),
    },
    {
      name: "Cover badge: edge",
      description: "Straddles the bottom-end edge (square: the corner; circle: the 45-degree point), cut out by a ring.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-4 gap-x-2 gap-y-4 [&>*]:w-32">
          <MediaCard title="Kind of Blue" subtitle="Album" cover={COVER_A} coverBadgePlacement="edge" onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">12</Badge>} />
          <MediaCard title="Late Night Mix" subtitle="Playlist" cover={COVER_C} coverBadgePlacement="edge" onSelect={() => {}} coverBadge={<Badge variant="success" tone="solid">New</Badge>} />
          <MediaCard title="Live in Tokyo" subtitle="Video" cover={COVER_B} coverBadgePlacement="edge" onSelect={() => {}} coverBadge={<Badge variant="neutral" tone="solid">4:03</Badge>} />
          <MediaCard title="Daily Mix 1" subtitle="Playlist" cover={COVER_A} coverBadgePlacement="edge" onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">999+</Badge>} />
          <MediaCard shape="circle" title="Kind of Blue" subtitle="Album" cover={COVER_A} coverBadgePlacement="edge" onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">12</Badge>} />
          <MediaCard shape="circle" title="Late Night Mix" subtitle="Playlist" cover={COVER_C} coverBadgePlacement="edge" onSelect={() => {}} coverBadge={<Badge variant="success" tone="solid">New</Badge>} />
          <MediaCard shape="circle" title="Live in Tokyo" subtitle="Video" cover={COVER_B} coverBadgePlacement="edge" onSelect={() => {}} coverBadge={<Badge variant="neutral" tone="solid">4:03</Badge>} />
          <MediaCard shape="circle" title="Daily Mix 1" subtitle="Playlist" cover={COVER_A} coverBadgePlacement="edge" onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">999+</Badge>} />
        </div>
      ),
    },
    {
      name: "Cover badge: scrim",
      description: "No chip: a gradient rises inside the artwork and the text sits on it, bottom-centre.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-4 gap-x-2 gap-y-4 [&>*]:w-32">
          <MediaCard title="Kind of Blue" subtitle="Album" cover={COVER_A} coverBadgePlacement="scrim" onSelect={() => {}} coverBadge="12 tracks" />
          <MediaCard title="Late Night Mix" subtitle="Playlist" cover={COVER_C} coverBadgePlacement="scrim" onSelect={() => {}} coverBadge="New" />
          <MediaCard title="Live in Tokyo" subtitle="Video" cover={COVER_B} coverBadgePlacement="scrim" onSelect={() => {}} coverBadge="4:03" />
          <MediaCard title="Daily Mix 1" subtitle="Playlist" cover={COVER_A} coverBadgePlacement="scrim" onSelect={() => {}} coverBadge="999+ songs" />
          <MediaCard shape="circle" title="Kind of Blue" subtitle="Album" cover={COVER_A} coverBadgePlacement="scrim" onSelect={() => {}} coverBadge="12 tracks" />
          <MediaCard shape="circle" title="Late Night Mix" subtitle="Playlist" cover={COVER_C} coverBadgePlacement="scrim" onSelect={() => {}} coverBadge="New" />
          <MediaCard shape="circle" title="Live in Tokyo" subtitle="Video" cover={COVER_B} coverBadgePlacement="scrim" onSelect={() => {}} coverBadge="4:03" />
          <MediaCard shape="circle" title="Daily Mix 1" subtitle="Playlist" cover={COVER_A} coverBadgePlacement="scrim" onSelect={() => {}} coverBadge="999+ songs" />
        </div>
      ),
    },
    {
      name: "Cover badge: inset",
      description: "The previous chip inside the bottom-end corner; natural on squares.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-4 gap-x-2 gap-y-4 [&>*]:w-32">
          <MediaCard title="Kind of Blue" subtitle="Album" cover={COVER_A} coverBadgePlacement="inset" onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">12</Badge>} />
          <MediaCard title="Late Night Mix" subtitle="Playlist" cover={COVER_C} coverBadgePlacement="inset" onSelect={() => {}} coverBadge={<Badge variant="success" tone="solid">New</Badge>} />
          <MediaCard title="Live in Tokyo" subtitle="Video" cover={COVER_B} coverBadgePlacement="inset" onSelect={() => {}} coverBadge={<Badge variant="neutral" tone="solid">4:03</Badge>} />
          <MediaCard title="Daily Mix 1" subtitle="Playlist" cover={COVER_A} coverBadgePlacement="inset" onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">999+</Badge>} />
          <MediaCard shape="circle" title="Kind of Blue" subtitle="Album" cover={COVER_A} coverBadgePlacement="inset" onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">12</Badge>} />
          <MediaCard shape="circle" title="Late Night Mix" subtitle="Playlist" cover={COVER_C} coverBadgePlacement="inset" onSelect={() => {}} coverBadge={<Badge variant="success" tone="solid">New</Badge>} />
          <MediaCard shape="circle" title="Live in Tokyo" subtitle="Video" cover={COVER_B} coverBadgePlacement="inset" onSelect={() => {}} coverBadge={<Badge variant="neutral" tone="solid">4:03</Badge>} />
          <MediaCard shape="circle" title="Daily Mix 1" subtitle="Playlist" cover={COVER_A} coverBadgePlacement="inset" onSelect={() => {}} coverBadge={<Badge variant="primary" tone="solid">999+</Badge>} />
        </div>
      ),
    },
    {
      name: "Duration on a video card",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-2 gap-x-2 [&>*]:w-40">
          <MediaCard title="Live at the Konzerthaus" subtitle="Concert film" cover={COVER_B} onSelect={() => {}}
            coverBadge={<Badge variant="neutral" tone="solid">1:23:45</Badge>} />
          <MediaCard title="Making of the album" subtitle="Documentary" cover={COVER_C} onSelect={() => {}}
            coverBadge={<Badge variant="neutral" tone="solid">12:04</Badge>} />
        </div>
      ),
    },
    {
      name: "Badge with overlay action",
      description: "With an overlay action every placement flips to the top edge so nothing meets the action.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-4 gap-x-2 gap-y-4 [&>*]:w-32">
          <MediaCard title="Midnight City" subtitle="tab" cover={COVER_A} onSelect={() => {}}
            coverBadge={<Badge variant="primary" tone="solid">12</Badge>}
            overlayAction={<Button size="icon" variant="primary" aria-label="Play Midnight City">{PlayIcon}</Button>} />
          <MediaCard title="Intro" subtitle="edge" cover={COVER_B} coverBadgePlacement="edge" onSelect={() => {}}
            coverBadge={<Badge variant="primary" tone="solid">12</Badge>}
            overlayAction={<Button size="icon" variant="primary" aria-label="Play Intro">{PlayIcon}</Button>} />
          <MediaCard title="Teardrop" subtitle="scrim" cover={COVER_C} coverBadgePlacement="scrim" onSelect={() => {}}
            coverBadge="4:03"
            overlayAction={<Button size="icon" variant="primary" aria-label="Play Teardrop">{PlayIcon}</Button>} />
          <MediaCard shape="circle" title="Daft Punk" subtitle="inset" cover={COVER_B} coverBadgePlacement="inset" onSelect={() => {}}
            coverBadge={<Badge variant="primary" tone="solid">12</Badge>}
            overlayAction={<Button size="icon" variant="primary" aria-label="Play Daft Punk">{PlayIcon}</Button>} />
        </div>
      ),
    },
    {
      name: "Title suffix",
      description: "A version or edition after the title in the subtitle style; one ellipsis for the pair.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-3 gap-x-2 [&>*]:w-36">
          <MediaCard title="Hurry Up, We're Dreaming" titleSuffix="Deluxe" subtitle="M83 · 2011" cover={COVER_A} onSelect={() => {}} />
          <MediaCard title="xx" titleSuffix="Remastered" subtitle="The xx · 2009" cover={COVER_B} onSelect={() => {}} />
          <MediaCard title="Static" titleSuffix="Edition" subtitle="No onSelect" cover={COVER_C} align="center" />
        </div>
      ),
    },
    {
      name: "Title lead",
      description: "A small mark before the name; with align=\"center\" the name stays centred.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-3 gap-x-2 [&>*]:w-36">
          <MediaCard align="center" titleLead={PinIcon} titleLeadLabel="Pinned" title="Drukqs" subtitle="Aphex Twin" cover={COVER_C} onSelect={() => {}} />
          <MediaCard align="center" titleLead={PinIcon} titleLeadLabel="Pinned" title="Hurry Up, We're Dreaming" subtitle="M83" cover={COVER_A} onSelect={() => {}} />
          <MediaCard titleLead={PinIcon} titleLeadLabel="Pinned" title="xx" titleSuffix="Remastered" subtitle="The xx" cover={COVER_B} onSelect={() => {}} />
        </div>
      ),
    },
    {
      name: "Disabled",
      description: "Cover and text dimmed, aria-disabled, no hover fill; onSelect still fires. The overlay action and badge stay at full strength.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-3 gap-x-2 [&>*]:w-36">
          <MediaCard title="Hurry Up, We're Dreaming" subtitle="Offline" cover={COVER_A} disabled onSelect={() => {}} />
          <MediaCard title="xx" subtitle="Available" cover={COVER_B} onSelect={() => {}} />
          <MediaCard title="Drukqs" subtitle="Unavailable, with action" cover={COVER_C} disabled onSelect={() => {}}
            overlayAction={<Button size="icon" variant="primary" aria-label="Play Drukqs">{PlayIcon}</Button>} />
        </div>
      ),
    },
    {
      name: "Selection mode",
      description: "Cover checkbox on hover starts it; a tick on the cover while selecting. Same gestures as MediaRow.",
      render: () => <SelectionDemo />,
    },
    {
      name: "Selection states",
      description: "Static: selectable at rest, picked, not picked, picked + current, circle.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-3 gap-x-2 [&>*]:w-36">
          <MediaCard title="Selectable" subtitle="Hover for the checkbox" cover={COVER_A} selectable onSelectedChange={() => {}} onSelect={() => {}} />
          <MediaCard title="Picked" subtitle="Tint plus filled tick" cover={COVER_B} selecting selected onSelectedChange={() => {}} />
          <MediaCard title="Not picked" subtitle="Empty ring" cover={COVER_C} selecting onSelectedChange={() => {}}
            overlayAction={<Button size="icon-sm" aria-label="Play">{PlayIcon}</Button>} />
          <MediaCard title="Picked and current" subtitle="Border from active" cover={COVER_A} active selecting selected onSelectedChange={() => {}} />
          <MediaCard shape="circle" title="Circle" subtitle="Picked" cover={COVER_B} selecting selected onSelectedChange={() => {}} />
          <MediaCard title={LONG} subtitle={LONG} cover="covers/missing-404.png" selecting selected onSelectedChange={() => {}} />
        </div>
      ),
    },
    {
      name: "Selection: border and large tick",
      description: "selectedBorder, tickSize=\"lg\" and tickShape=\"round\" on cards; the same options as MediaRow.",
      render: () => (
        <div className="mx-auto grid w-fit grid-cols-3 gap-x-2 [&>*]:w-36">
          <MediaCard selectedBorder tickSize="lg" tickShape="round" title="Picked" subtitle="Border and tick" cover={COVER_B} selecting selected onSelectedChange={() => {}} />
          <MediaCard selectedBorder tickSize="lg" tickShape="round" title="Not picked" subtitle="Large empty ring" cover={COVER_C} selecting onSelectedChange={() => {}} />
          <MediaCard selectedBorder tickSize="lg" tickShape="round" title="Selectable" subtitle="Hover for a round box" cover={COVER_A} selectable onSelectedChange={() => {}} onSelect={() => {}} />
        </div>
      ),
    },
    {
      name: "tickRestTone=\"border\"",
      description: "An unpicked tick takes the border token for its ring instead of the foreground.",
      render: () => <div className="mx-auto grid w-fit grid-cols-2 gap-x-2 [&>*]:w-36"><MediaCard selectedBorder tickSize="lg" tickRestTone="border" title="Picked" subtitle="Border and tick" cover={COVER_B} selecting selected onSelectedChange={() => {}} /><MediaCard selectedBorder tickSize="lg" tickRestTone="border" title="Not picked" subtitle="Border-token ring" cover={COVER_C} selecting onSelectedChange={() => {}} /></div>,
    },
    {
      name: "Stress",
      description: "220-character badges truncate within the cover in every placement.",
      render: () => (
        <div className="mx-auto grid w-80 grid-cols-2 gap-x-2 gap-y-4">
          <MediaCard title={LONG} subtitle={LONG} cover="covers/missing-404.png" onSelect={() => {}}
            coverBadge={<Badge variant="primary" tone="solid">{LONG}</Badge>} />
          <MediaCard shape="circle" title="An exceptionally long album title that keeps going" subtitle="An equally long artist name" cover={COVER_B} coverBadgePlacement="edge" onSelect={() => {}}
            coverBadge={<Badge variant="success" tone="solid">{LONG}</Badge>} />
          <MediaCard title="Scrim label" subtitle="Square" cover={COVER_A} coverBadgePlacement="scrim" onSelect={() => {}} coverBadge={LONG} />
          <MediaCard shape="circle" title="Inset chip" subtitle="Circle" cover={COVER_C} coverBadgePlacement="inset" onSelect={() => {}}
            coverBadge={<Badge variant="neutral" tone="solid">{LONG}</Badge>} />
          <MediaCard title="Edge chip" subtitle="Square" cover={COVER_C} coverBadgePlacement="edge" onSelect={() => {}}
            coverBadge={<Badge variant="danger" tone="solid">{LONG}</Badge>} />
          <MediaCard shape="circle" title="Scrim label" subtitle="Circle" cover={COVER_A} coverBadgePlacement="scrim" onSelect={() => {}} coverBadge={LONG} />
          <MediaCard align="center" title={LONG} subtitle={LONG} cover="covers/missing-404.png" onSelect={() => {}}
            coverBadge={<Badge variant="primary" tone="solid">New</Badge>} />
          <MediaCard title={LONG} titleSuffix={LONG} subtitle="Unbroken title and suffix" cover={COVER_B} disabled onSelect={() => {}} />
          <MediaCard title="A long album title" titleSuffix="Deluxe Edition with bonus tracks" subtitle={LONG} cover={COVER_C} onSelect={() => {}} />
          <MediaCard title={LONG} subtitle={LONG} cover="covers/missing-404.png" onSelect={() => {}}
            overlayAction={<Button size="icon" variant="primary" aria-label="Play">{PlayIcon}</Button>} />
          <MediaCard titleLead={PinIcon} titleLeadLabel="Pinned" title={LONG} subtitle="Pinned, start" cover={COVER_A} onSelect={() => {}} />
          <MediaCard align="center" titleLead={PinIcon} titleLeadLabel="Pinned" title={LONG} titleSuffix={LONG} subtitle="Pinned, centred" cover={COVER_B} onSelect={() => {}} />
        </div>
      ),
    },
  ],
};
export default entry;
