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
  ],
};
export default entry;
