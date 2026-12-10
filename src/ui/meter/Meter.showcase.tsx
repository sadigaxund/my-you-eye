import type { ShowcaseEntry } from "../../showcase/types";
import { Meter } from ".";

const longToken = "A".repeat(220);

const entry: ShowcaseEntry = {
  title: "Meter",
  group: "feedback",
  description: "Proportional stacked bar: how a whole splits into parts, with an optional legend and a remainder track.",
  demos: [
    {
      name: "With remainder",
      description: "`max` leaves the unused share as the track, keyed as Free.",
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <Meter label="Offline storage" max={100} legend items={[{ label: "Kept", value: 19 }, { label: "Automatic", value: 3 }]} />
        </div>
      ),
    },
    {
      name: "Whole = sum of parts",
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <Meter
            label="Plays by source"
            legend
            items={[{ label: "Device", value: 412 }, { label: "SSD", value: 268 }, { label: "HDD", value: 97 }, { label: "Stream", value: 33 }]}
          />
        </div>
      ),
    },
    {
      name: "Sizes",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-stack">
          <Meter size="xs" label="Extra small" max={50} items={[{ label: "Music", value: 18 }, { label: "Podcasts", value: 9 }]} />
          <Meter size="sm" label="Small" max={50} items={[{ label: "Music", value: 18 }, { label: "Podcasts", value: 9 }]} />
          <Meter size="md" label="Medium" max={50} items={[{ label: "Music", value: 18 }, { label: "Podcasts", value: 9 }]} />
        </div>
      ),
    },
    {
      name: "Custom heights",
      description: "`height` takes any CSS length, here 0.375rem and 0.875rem.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-stack">
          <Meter height="0.375rem" label="Thin" max={50} items={[{ label: "Music", value: 18 }, { label: "Podcasts", value: 9 }]} />
          <Meter height="0.875rem" label="Thick" max={50} items={[{ label: "Music", value: 18 }, { label: "Podcasts", value: 9 }]} />
        </div>
      ),
    },
    {
      name: "Square segments",
      description: "`shape=\"square\"` drops the pill ends at every size.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-stack">
          <Meter shape="square" size="sm" label="Small" max={50} items={[{ label: "Music", value: 18 }, { label: "Podcasts", value: 9 }]} />
          <Meter shape="square" height="0.875rem" label="Thick" max={50} items={[{ label: "Music", value: 18 }, { label: "Podcasts", value: 9 }]} />
        </div>
      ),
    },
    {
      name: "Primary and muted tones",
      description: "A highlighted series in `primary`, the rest in `muted`.",
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <Meter
            label="Storage"
            max={128}
            legend
            height="0.5rem"
            items={[{ label: "Music", value: 42, tone: "primary" }, { label: "Podcasts", value: 18, tone: "muted" }, { label: "Cache", value: 9, tone: "chart-2" }]}
          />
        </div>
      ),
    },
    {
      name: "Tones and value format",
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <Meter
            label="Budget"
            max={2000}
            remainderLabel="Left"
            valueFormat={(v) => `$${v}`}
            legend
            items={[{ label: "Rent", value: 900, tone: "chart-5" }, { label: "Food", value: 420, tone: "chart-2" }, { label: "Fun", value: 130, tone: "chart-7" }]}
          />
        </div>
      ),
    },
    {
      name: "Empty",
      description: "No items or a zero max renders an empty track announced as No data.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-stack">
          <Meter label="No items" items={[]} legend />
          <Meter label="Zero max" max={0} items={[{ label: "Kept", value: 0 }]} />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "Long labels, a 220-character token, a tiny part and the empty state inside w-80.",
      render: () => (
        <div className="mx-auto flex w-80 max-w-full flex-col gap-stack">
          <Meter
            label="Stress"
            max={1000}
            legend
            items={[
              { label: "Downloaded for offline listening on this device", value: 612 },
              { label: longToken, value: 300 },
              { label: "Tiny", value: 1 },
            ]}
          />
          <Meter label="Empty" items={[]} legend />
        </div>
      ),
    },
  ],
};
export default entry;
