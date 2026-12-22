import type { ShowcaseEntry } from "../../showcase/types";
import { useState } from "react";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel, DropdownSubmenu, DropdownSubmenuTrigger, DropdownSubmenuContent } from ".";
import { Button } from "../button";
import { StatusDot } from "../status-dot";
import { ScrollCloseDemo } from "./DropdownMenu.scroll.demo";

function PinKeysDemo() {
  const [artist, setArtist] = useState(true);
  const [album, setAlbum] = useState(false);
  const [year, setYear] = useState(true);
  return (
    <div className="flex justify-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">Pin metadata</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Pinned keys</DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked={artist} onCheckedChange={setArtist} closeOnSelect={false}>Artist</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={album} onCheckedChange={setAlbum} closeOnSelect={false}>Album</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={year} onCheckedChange={setYear} closeOnSelect={false}>Year</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={false} disabled>Composer (unavailable)</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function SleepTimerDemo() {
  const [sleep, setSleep] = useState("off");
  return (
    <div className="flex justify-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">Sleep timer</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value={sleep} onValueChange={setSleep}>
            <DropdownMenuRadioItem value="off">Off</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="15">15 min</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="30">30 min</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="60">60 min</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="end">End of track</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function SortDemo() {
  const [sort, setSort] = useState("title");
  return (
    <div className="flex justify-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">Sort by</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
            <DropdownMenuRadioItem value="title" trailing={<span aria-hidden="true" className="text-muted">{"\u2191"}</span>}>Title</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="artist">Artist</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="added">Date added</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem trailing={<span className="text-xs text-muted">Ctrl+R</span>}>Reset sort</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function StressDemo() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex justify-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">Open stress menu</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-80">
          <DropdownMenuCheckboxItem checked={on} onCheckedChange={setOn} trailing="Ctrl+K">
            AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
          </DropdownMenuCheckboxItem>
          <DropdownMenuRadioGroup value="a">
            <DropdownMenuRadioItem value="a">Show the full release history for every album by this artist, including live recordings and unreleased demos</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuItem>Short item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

const tile = (glyph: string) => (
  <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-ui-sm bg-secondary text-secondary-fg">{glyph}</span>
);

function DevicesDemo() {
  return (
    <div className="flex justify-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">Play on</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-72">
          <DropdownMenuItem media={tile("D")} description="Playing now" trailing={<StatusDot variant="success" />}>Desk speakers</DropdownMenuItem>
          <DropdownMenuItem media={tile("P")} description="Available">Living room</DropdownMenuItem>
          <DropdownMenuItem media={tile("H")} description="Not reachable" disabled>Headphones</DropdownMenuItem>
          <DropdownMenuItem description="Same row, no media">This computer</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function RichStressDemo() {
  return (
    <div className="flex justify-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">Open rich stress menu</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-80">
          <DropdownMenuItem media={tile("L")} description="Show the full release history for every album by this artist, including live recordings and unreleased demos" trailing={<StatusDot variant="success" />}>
            Living room speakers in the downstairs extension next to the garden office and the garage
          </DropdownMenuItem>
          <DropdownMenuItem media={tile("U")} description="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx">
            AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
          </DropdownMenuItem>
          <DropdownMenuItem media={tile("S")} description="Short">Short item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "DropdownMenu",
  group: "overlay",
  parent: "DropdownMenu",
  description: "A click-triggered action menu with labels, separators, destructive items, disabled items and nested submenus.",
  demos: [
    {
      name: "Default",
      description: "A disabled item stays visible at half opacity and never receives focus or a click.",
      render: () => (
        <div className="flex justify-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">Open menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem disabled>Transfer ownership</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive>Delete account</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        </div>
      ),
    },
    {
      name: "With submenu",
      description:
        "Arrow-right or hover opens the nested level; the trigger's disabled prop grays out the whole submenu at once.",
      render: () => (
        <div className="flex justify-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">Format document</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownSubmenu>
              <DropdownSubmenuTrigger>Format</DropdownSubmenuTrigger>
              <DropdownSubmenuContent>
                <DropdownMenuItem>Prettify selection</DropdownMenuItem>
                <DropdownMenuItem>Prettify file</DropdownMenuItem>
              </DropdownSubmenuContent>
            </DropdownSubmenu>
            <DropdownSubmenu>
              <DropdownSubmenuTrigger disabled>Insert snippet</DropdownSubmenuTrigger>
              <DropdownSubmenuContent>
                <DropdownMenuItem>Table</DropdownMenuItem>
                <DropdownMenuItem>Code fence</DropdownMenuItem>
              </DropdownSubmenuContent>
            </DropdownSubmenu>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive>Delete file</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        </div>
      ),
    },
    {
      name: "Submenu with icons",
      description: "An item and a submenu trigger with the same icon space it from the label identically.",
      render: () => (
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary">Track actions</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0 fill-none stroke-current" strokeWidth="1.5"><path d="M8 3v10M3 8h10" /></svg>
                Add to queue
              </DropdownMenuItem>
              <DropdownSubmenu>
                <DropdownSubmenuTrigger>
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0 fill-none stroke-current" strokeWidth="1.5"><path d="M8 3v10M3 8h10" /></svg>
                  Add to playlist
                </DropdownSubmenuTrigger>
                <DropdownSubmenuContent>
                  <DropdownMenuItem>Road trip</DropdownMenuItem>
                  <DropdownMenuItem>Late night jazz</DropdownMenuItem>
                </DropdownSubmenuContent>
              </DropdownSubmenu>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
    {
      name: "Icon sizing",
      description: "A bare svg is 16px and never shrinks; an icon with its own size class keeps it; sizeIcons={false} opts out.",
      render: () => (
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary">Track actions</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>
                <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 3v10M3 8h10" /></svg>
                Add to queue
              </DropdownMenuItem>
              <DropdownMenuItem>
                <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 8h10" /></svg>
                Remove from queue
              </DropdownMenuItem>
              <DropdownMenuItem>
                <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5"><circle cx="8" cy="8" r="5" /></svg>
                Own size-5 icon
              </DropdownMenuItem>
              <DropdownMenuItem sizeIcons={false}>
                <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6"><path d="M3 8h10" /></svg>
                sizeIcons off
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
    {
      name: "Checkbox items",
      description: "Toggle several keys independently; the indicator column keeps its width when unchecked.",
      render: () => <PinKeysDemo />,
    },
    {
      name: "Radio items",
      description: "One choice from a group, announced as menuitemradio with aria-checked.",
      render: () => <SleepTimerDemo />,
    },
    {
      name: "Trailing slot",
      description: "A trailing node stays pinned to the end of the row, here a direction arrow on the active sort.",
      render: () => <SortDemo />,
    },
    {
      name: "Media and description",
      description: "A leading 32px tile and a second line, with a trailing status; 48px rows that focus and disable like any item.",
      render: () => <DevicesDemo />,
    },
    {
      name: "Close on scroll",
      description: "closeOnScroll closes a non-modal menu when the panel holding its trigger scrolls.",
      render: () => <ScrollCloseDemo />,
    },
    {
      name: "Stress",
      description: "A 220-character token and a long sentence truncate inside a 20rem menu, plain and with media and description.",
      render: () => (
        <div className="flex flex-col items-center gap-3">
          <StressDemo />
          <RichStressDemo />
        </div>
      ),
    },
  ],
};
export default entry;
