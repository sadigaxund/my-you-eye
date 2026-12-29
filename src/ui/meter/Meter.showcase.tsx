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
      name: "Round segments",
      description: 'segmentShape="round": every segment is a pill inside the pill track; each is exactly value / max of the bar.',
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <Meter
            label="Offline storage"
            max={10}
            height="0.5rem"
            segmentShape="round"
            legend
            legendSize="compact"
            legendTone="muted"
            legendValueTone="muted"
            valueFormat={(v) => `${v.toFixed(1)} GB`}
            items={[{ label: "Kept", value: 2.1, tone: "primary" }, { label: "Automatic", value: 1.4, tone: "muted" }]}
          />
        </div>
      ),
    },
    {
      name: "Square segments in a pill track",
      description: 'segmentShape="square" keeps hard-cornered segments inside the rounded track (shape stays "round").',
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <Meter
            label="Plays by source"
            height="0.875rem"
            segmentShape="square"
            max={100}
            legend
            legendSize="compact"
            legendTone="muted"
            legendValueTone="muted"
            valueFormat={(v) => `${v}%`}
            items={[{ label: "Device", value: 41, tone: "primary" }, { label: "SSD", value: 31, tone: "chart-7" }, { label: "HDD", value: 4, tone: "muted" }, { label: "Stream", value: 9, tone: "chart-3" }]}
          />
        </div>
      ),
    },
    {
      name: "Single pill fill",
      description: "One round segment and a max: a pill progress bar that is round at both ends.",
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <Meter label="Library played" height="0.375rem" max={100} segmentShape="round" items={[{ label: "Played", value: 62, tone: "primary" }]} />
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
      name: "Status tones",
      description: "`warning` and `danger` for a quota that is nearly full or full; `success` for done.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-stack">
          <Meter label="Disk" max={100} legend items={[{ label: "Used", value: 62, tone: "primary" }, { label: "Waiting", value: 21, tone: "warning" }]} />
          <Meter label="Upload quota" max={100} legend items={[{ label: "Over limit", value: 97, tone: "danger" }]} />
          <Meter label="Sync" max={100} legend items={[{ label: "Synced", value: 100, tone: "success" }]} />
        </div>
      ),
    },
    {
      name: "Legend columns",
      description: "`legendColumns={2}`: equal columns, values at each column's end. The width cap is the caller's.",
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <Meter
            label="Storage"
            max={8}
            legend
            legendColumns={2}
            legendSize="compact"
            legendTone="muted"
            valueFormat={(v) => (v < 1 ? `${Math.round(v * 1000)} MB` : `${v.toFixed(2)} GB`)}
            items={[{ label: "Kept", value: 1.93, tone: "primary" }, { label: "Automatic", value: 0.412, tone: "muted" }, { label: "Waiting", value: 0, tone: "warning" }, { label: "Podcasts", value: 1.2, tone: "chart-3" }]}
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
          <Meter
            label="Stress round"
            max={1000}
            segmentShape="round"
            legend
            legendSize="compact"
            legendValueTone="muted"
            items={[{ label: longToken, value: 612 }, { label: "Tiny", value: 1 }]}
          />
          <Meter label="Empty round" max={0} segmentShape="round" items={[]} />
          <Meter label="Stress columns" max={1000} legend legendColumns={2} items={[{ label: longToken, value: 612 }, { label: "Downloaded for offline listening", value: 0 }, { label: "Tiny", value: 1 }]} />
        </div>
      ),
    },
  ],
};
export default entry;
