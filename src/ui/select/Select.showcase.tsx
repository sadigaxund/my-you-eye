import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Button } from "../button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, SelectGroup, SelectLabel, SelectSeparator } from ".";

function EmptyValueDemo() {
  const [value, setValue] = useState("");
  return (
    <div className="flex flex-col gap-3 max-w-xs mx-auto">
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger aria-label="Loudness">
          <SelectValue placeholder="Choose loudness" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">Off</SelectItem>
          <SelectItem value="normalize">Normalize</SelectItem>
          <SelectItem value="boost">Boost</SelectItem>
        </SelectContent>
      </Select>
      <p className="text-sm text-muted">Current value: {JSON.stringify(value)}</p>
    </div>
  );
}

function FitOptionsDemo() {
  const [order, setOrder] = useState("title");
  return (
    <div className="mx-auto flex items-center justify-center gap-3">
      <Select value={order} onValueChange={setOrder}>
        <SelectTrigger
          aria-label="Sort order"
          className="w-auto"
          fitOptions={["Title", "Recently added", "Artist, then album"]}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent width="content">
          <SelectItem value="title">Title</SelectItem>
          <SelectItem value="recent">Recently added</SelectItem>
          <SelectItem value="artist">Artist, then album</SelectItem>
        </SelectContent>
      </Select>
      <Button variant="secondary">Shuffle</Button>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "Select",
  group: "inputs",
  parent: "Select",
  demos: [
    {
      name: "Groups",
      description: "SelectGroup with a SelectLabel heading, and SelectSeparator between groups; same label and divider as the menus.",
      render: () => (
        <div className="mx-auto w-72">
          <Select defaultValue="flat">
            <SelectTrigger aria-label="Equalizer preset">
              <SelectValue placeholder="Choose a preset" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Yours</SelectLabel>
                <SelectItem value="late">Late night</SelectItem>
                <SelectItem value="podcast">Podcast voice</SelectItem>
              </SelectGroup>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>Built-in</SelectLabel>
                <SelectItem value="flat">Flat</SelectItem>
                <SelectItem value="bass">Bass boost</SelectItem>
                <SelectItem value="vocal">Vocal</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      ),
    },
    {
      name: "Empty value (Off)",
      description: 'An item with value="" is selectable, shows its own label and reports "" back.',
      render: () => <EmptyValueDemo />,
    },
    {
      name: "Aligned with trigger",
      description: "Item text shares the trigger's left edge; the selected check sits in a trailing slot under the chevron.",
      render: () => (
        <div className="mx-auto flex w-72 flex-col gap-3">
          <Select defaultValue="date">
            <SelectTrigger aria-label="Sort by">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Date added</SelectItem>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="artist">Artist</SelectItem>
              <SelectItem value="year" disabled>Year (unavailable)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ),
    },
    {
      name: "List width",
      description: "width=\"trigger\" (default) matches the trigger; \"content\" grows with the longest option; or any CSS length.",
      render: () => (
        <div className="mx-auto flex w-48 flex-col gap-3">
          <Select defaultValue="loc">
            <SelectTrigger aria-label="Group by, trigger width">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="loc">Recording location and studio</SelectItem>
              <SelectItem value="year">Year</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="loc">
            <SelectTrigger aria-label="Group by, content width">
              <SelectValue />
            </SelectTrigger>
            <SelectContent width="content">
              <SelectItem value="loc">Recording location and studio</SelectItem>
              <SelectItem value="year">Year</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="loc">
            <SelectTrigger aria-label="Group by, 16rem">
              <SelectValue />
            </SelectTrigger>
            <SelectContent width="16rem">
              <SelectItem value="loc">Recording location and studio</SelectItem>
              <SelectItem value="year">Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ),
    },
    {
      name: "Icon + label",
      description:
        "Item content is one unwrappable row — compose an icon directly as a child, no wrapper span needed.",
      render: () => (
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="General access" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="restricted">
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 fill-none stroke-current" strokeWidth="1.5">
                  <rect x="3.5" y="7" width="9" height="6.5" rx="1" />
                  <path d="M5.5 7V5a2.5 2.5 0 015 0v2" />
                </svg>
                Restricted to listed people
              </SelectItem>
              <SelectItem value="link">
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 fill-none stroke-current" strokeWidth="1.5">
                  <circle cx="8" cy="8" r="5.5" />
                  <path d="M2.5 8h11M8 2.5c1.8 1.6 2.6 3.4 2.6 5.5S9.8 12.9 8 13.5C6.2 12.9 5.4 10.1 5.4 8S6.2 4.1 8 2.5z" />
                </svg>
                Anyone with the link
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      ),
    },
    {
      name: "Sizes",
      render: () => (
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <Select>
            <SelectTrigger size="sm">
              <SelectValue placeholder="Small" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Option 1</SelectItem>
              <SelectItem value="2">Option 2</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger size="md">
              <SelectValue placeholder="Medium" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Option 1</SelectItem>
              <SelectItem value="2">Option 2</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ),
    },
    {
      name: "States",
      render: () => (
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <Select disabled>
            <SelectTrigger>
              <SelectValue placeholder="Disabled" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Option 1</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger invalid>
              <SelectValue placeholder="Invalid state" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Option 1</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ),
    },
    {
      name: "No indicator",
      render: () => (
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Pick one" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1" showIndicator={false}>Option A</SelectItem>
              <SelectItem value="2" showIndicator={false}>Option B</SelectItem>
              <SelectItem value="3" showIndicator={false}>Option C</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted">Items without checkmark indicator</p>
        </div>
      ),
    },
    {
      name: "Fit to longest option",
      description: "fitOptions keeps the trigger as wide as the widest option, so the button beside it stays put.",
      render: () => <FitOptionsDemo />,
    },
    {
      name: "Stress",
      description: "A 220-character value truncates inside the trigger (chevron stays); long options truncate in the list; no options; inside w-80.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-4">
          <Select defaultValue="long">
            <SelectTrigger aria-label="Long value">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="long">AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA</SelectItem>
              <SelectItem value="sentence">A very long realistic option label for the stress demo that goes on and on and on and on</SelectItem>
              <SelectItem value="short">Short</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="short">
            <SelectTrigger aria-label="Fit options, long list" fitOptions={["Short", "A very long realistic option label for the stress demo that goes on and on and on and on"]}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="long">A very long realistic option label for the stress demo that goes on and on and on and on</SelectItem>
              <SelectItem value="short">Short</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger aria-label="No options">
              <SelectValue placeholder="No options available" />
            </SelectTrigger>
            <SelectContent />
          </Select>
        </div>
      ),
    },
  ],
};
export default entry;
