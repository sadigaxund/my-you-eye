import type { ShowcaseEntry } from "../../showcase/types";
import { Legend } from ".";

const items = [
  { label: "Direct", token: "chart-1" as const },
  { label: "Organic search", token: "chart-2" as const },
  { label: "Referral", token: "chart-3" as const },
  { label: "Email", token: "chart-4" as const },
];

const entry: ShowcaseEntry = {
  title: "Legend",
  group: "charts",
  description: "Standalone series-identity legend, shared by every chart and by diagrams.",
  demos: [
    {
      name: "Rect swatches (bar / area fills)",
      render: () => <div className="flex justify-center"><Legend items={items} swatch="rect" /></div>,
    },
    {
      name: "Line swatches",
      render: () => <div className="flex justify-center"><Legend items={items} swatch="line" /></div>,
    },
    {
      name: "Dot swatches (scatter / points)",
      render: () => <div className="flex justify-center"><Legend items={items} swatch="dot" /></div>,
    },
    {
      name: "Vertical orientation",
      render: () => <div className="flex justify-center"><Legend items={items} orientation="vertical" /></div>,
    },
    {
      name: "Compact, muted",
      description: 'size="compact" tightens the key; tone and valueTone="muted" make "Kept 2.1 GB" one muted run.',
      render: () => (
        <div className="flex justify-center">
          <Legend size="compact" tone="muted" valueTone="muted" items={[{ label: "Kept", token: "primary", value: "2.1 GB" }, { label: "Automatic", token: "muted", value: "1.4 GB" }, { label: "Free", value: "6.5 GB" }]} />
        </div>
      ),
    },
    {
      name: "Status tones",
      render: () => (
        <div className="flex justify-center">
          <Legend items={[{ label: "Healthy", token: "success" }, { label: "Nearly full", token: "warning" }, { label: "Full", token: "danger" }]} />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "itemMaxWidth truncates long entries (full text on hover); empty list renders nothing; inside w-80.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-6">
          <Legend className="justify-center"
            itemMaxWidth="8rem"
            items={[
              { label: "A very long realistic series name for the stress demo", token: "chart-1" },
              { label: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", token: "chart-2" },
              { label: "Direct", token: "chart-3" },
            ]}
          />
          <Legend itemMaxWidth="8rem" items={[]} />
          <Legend size="compact" tone="muted" valueTone="muted" items={[{ label: "A".repeat(220), token: "chart-1", value: "2.1 GB" }, { label: "Direct", token: "chart-2", value: "6%" }]} />
        </div>
      ),
    },
  ],
};
export default entry;
