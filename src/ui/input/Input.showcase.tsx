import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Input } from ".";
import { Kbd } from "../kbd";
import { Button } from "../button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu";

function ConditionalTrailingDemo() {
  const [url, setUrl] = useState("");
  return (
    <div className="mx-auto w-80 max-w-full">
      {/* The trailing slot is passed with a null value while empty: the input is never remounted, so typing the first letter keeps focus and caret. */}
      <Input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Paste a link, then Find"
        aria-label="Link"
        trailing={url ? <Button size="compact">Find</Button> : null}
      />
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "Input",
  parent: "Input",
  group: "inputs",
  description: "A single-line text field with default and filled variants, two sizes, an invalid state for validation errors, and leading/trailing slots.",
  demos: [
    {
      name: "Variants",
      render: () => (
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <Input placeholder="Default variant" />
          <Input variant="filled" placeholder="Filled variant" />
        </div>
      ),
    },
    {
      name: "Sizes",
      render: () => (
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <Input size="sm" placeholder="Small" />
          <Input size="md" placeholder="Medium" />
        </div>
      ),
    },
    {
      name: "Leading & trailing",
      description:
        "Slots ride inside the field's edges — a shortcut hint on a search field is the classic use.",
      render: () => (
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <Input
            leading={
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 text-muted fill-none stroke-current" strokeWidth="1.5">
                <circle cx="7" cy="7" r="4.5" />
                <path d="M10.5 10.5L14 14" />
              </svg>
            }
            trailing={<Kbd>⌘K</Kbd>}
            placeholder="Search files"
            aria-label="Search files"
          />
          <Input
            variant="filled"
            leading={
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 text-muted fill-none stroke-current" strokeWidth="1.5">
                <circle cx="7" cy="7" r="4.5" />
                <path d="M10.5 10.5L14 14" />
              </svg>
            }
            placeholder="Filled with leading icon"
            aria-label="Filled search"
          />
          <Input size="sm" trailing={<span className="text-xs text-muted">px</span>} placeholder="Border width" aria-label="Border width in pixels" />
        </div>
      ),
    },
    {
      name: "Trailing menu trigger",
      description: "The padding follows the measured add-on, so a wide trigger never overlaps the typed name.",
      render: () => (
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <Input
            size="sm"
            defaultValue="Night Drive (extended mix) - final master v3"
            aria-label="Output file name"
            trailing={
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="compact" aria-label="Export format: FLAC">
                    <span>.flac</span>
                    <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 shrink-0 fill-none stroke-current" strokeWidth="1.5"><path d="M3 4.5l3 3 3-3" /></svg>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Auto</DropdownMenuItem>
                  <DropdownMenuItem>MP3</DropdownMenuItem>
                  <DropdownMenuItem>FLAC</DropdownMenuItem>
                  <DropdownMenuItem>WAV</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          />
        </div>
      ),
    },
    {
      name: "Conditional trailing",
      description: "Pass the slot key even while empty (null) and the field keeps focus when the slot appears.",
      render: () => <ConditionalTrailingDemo />,
    },
    {
      name: "Overflow",
      description: "A value that does not fit fades out; glide also reads it once, on change and on pointer enter.",
      render: () => (
        <div className="mx-auto flex w-52 max-w-full flex-col gap-3">
          <Input aria-label="File, clipped" defaultValue="Nocturne in E flat major, take 14.flac" />
          <Input overflow="fade" aria-label="File, faded" defaultValue="Nocturne in E flat major, take 14.flac" />
          <Input overflow="glide" label="Folder" defaultValue="Recordings/2026/Studio sessions" />
          <Input
            overflow="glide"
            type="url"
            dir="ltr"
            aria-label="Address"
            defaultValue="https://example.com/library/albums/nocturnes/tracks"
            trailing={<Button size="compact">Copy</Button>}
          />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "Long values truncate before the add-on; an empty field and a w-80 container.",
      render: () => (
        <div className="mx-auto flex flex-col gap-3 w-80">
          <Input
            overflow="glide"
            aria-label="Output folder, faded"
            defaultValue="Recordings_2026_StudioSessions_NocturneInEFlatMajor_Take14_FinalFinalMasteredRemasteredAlternate"
            leading={<span>~/</span>}
            trailing={<Kbd>⌘K</Kbd>}
          />
          <Input overflow="fade" aria-label="Output folder, empty" placeholder="Nothing chosen yet, and the placeholder is longer than the field" />
          <Input
            size="sm"
            defaultValue="Aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
            aria-label="Output file name, long value"
            trailing={
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="compact" aria-label="Export format: FLAC">
                    <span>.flac</span>
                    <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 shrink-0 fill-none stroke-current" strokeWidth="1.5"><path d="M3 4.5l3 3 3-3" /></svg>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Auto</DropdownMenuItem>
                  <DropdownMenuItem>MP3</DropdownMenuItem>
                  <DropdownMenuItem>FLAC</DropdownMenuItem>
                  <DropdownMenuItem>WAV</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          />
          <Input
            size="sm"
            placeholder="Empty output file name"
            aria-label="Output file name, empty"
            trailing={
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="compact" aria-label="Export format: MP3">
                    <span>.mp3</span>
                    <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 shrink-0 fill-none stroke-current" strokeWidth="1.5"><path d="M3 4.5l3 3 3-3" /></svg>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Auto</DropdownMenuItem>
                  <DropdownMenuItem>MP3</DropdownMenuItem>
                  <DropdownMenuItem>FLAC</DropdownMenuItem>
                  <DropdownMenuItem>WAV</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          />
          <Input
            leading={<span className="text-xs text-muted">https://</span>}
            trailing={<Kbd>⌘K</Kbd>}
            defaultValue="example.com/a/very/long/path/that/keeps/going/and/going/forever"
            aria-label="Address with long leading prefix"
          />
          {/* Inset label (#96): 220-char unbroken label truncates, 220-char value scrolls. */}
          <Input label="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" defaultValue="Short value" />
          <Input label="Value" defaultValue="yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy" />
          <Input label="Empty" placeholder="" />
        </div>
      ),
    },
    {
      name: "States",
      render: () => (
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <Input disabled value="Disabled" />
          <Input invalid placeholder="Invalid state" />
        </div>
      ),
    },
    {
      name: "Inset label",
      description: "label puts a small muted line inside the box, above the value; it is the field's accessible name.",
      render: () => (
        <div className="mx-auto flex max-w-xs flex-col gap-3">
          <Input label="Title" defaultValue="Selected Ambient Works" />
          <Input label="Artist" placeholder="Artist name" />
          <Input size="sm" label="Album" defaultValue="Drukqs" />
          <Input variant="filled" label="Year" defaultValue="2001" />
          <Input
            label="Search"
            placeholder="Find a track"
            leading={<svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-none stroke-current text-muted" strokeWidth="1.5"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>}
            trailing={<Kbd>⌘K</Kbd>}
          />
        </div>
      ),
    },
    {
      name: "Inset label states",
      render: () => (
        <div className="mx-auto flex max-w-xs flex-col gap-3">
          <Input label="Title" invalid defaultValue="" placeholder="Required" />
          <Input label="Title" disabled defaultValue="Read-only for this release" />
        </div>
      ),
    },
  ],
};
export default entry;
