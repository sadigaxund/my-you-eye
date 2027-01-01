import type { ShowcaseDemo } from "../../../showcase/types";
import { Badge } from "../../badge";
import { Button } from "../../button";
import { MediaCard } from ".";
import { COVER_A, COVER_B, COVER_C, LONG, PinIcon, PlayIcon } from "./MediaCard.showcaseData";

export const stressDemo: ShowcaseDemo = {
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
      <MediaCard title={LONG} subtitle="No badge, room kept" cover={COVER_C} reserveBadge onSelect={() => {}} />
      <MediaCard titleLead={PinIcon} titleLeadLabel="Pinned" title={LONG} subtitle="Pinned, start" cover={COVER_A} onSelect={() => {}} />
      <MediaCard align="center" titleLead={PinIcon} titleLeadLabel="Pinned" title={LONG} titleSuffix={LONG} subtitle="Pinned, centred" cover={COVER_B} onSelect={() => {}} />
    </div>
  ),
};
