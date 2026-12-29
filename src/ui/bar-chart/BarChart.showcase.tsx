import type { ShowcaseEntry } from "../../showcase/types";
import { BarChart } from ".";
import { Card, CardContent } from "../card";

const categories = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const series = [{ label: "Signups", data: [40, 62, 55, 80, 70, 30, 45] }];
const grouped = [
  { label: "Desktop", data: [30, 45, 40, 55, 50, 20, 25] },
  { label: "Mobile", data: [20, 25, 30, 35, 32, 15, 22] },
  { label: "Tablet", data: [8, 10, 9, 12, 11, 5, 6] },
];
const longLabels = [
  { label: "Enterprise plan renewals", data: [120, 98] },
];

const week = ["M", "T", "W", "T", "F", "S", "S"];
const weekNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const hours = (v: number) => `${v} h`;

const entry: ShowcaseEntry = {
  title: "BarChart",
  group: "charts",
  description: "Vertical/horizontal, grouped/stacked, or bare bars for a small card.",
  demos: [
    {
      name: "Single series (vertical)",
      render: () => <BarChart categories={categories} series={series} title="Weekly signups" />,
    },
    {
      name: "Grouped, multi-series",
      render: () => <div className="flex justify-center"><BarChart categories={categories} series={grouped} title="Sessions by device" /></div>,
    },
    {
      name: "Stacked",
      render: () => <div className="flex justify-center"><BarChart categories={categories} series={grouped} mode="stacked" title="Sessions by device (stacked)" /></div>,
    },
    {
      name: "Horizontal",
      render: () => (
        <BarChart
          categories={["North America", "Europe", "Asia Pacific", "Latin America"]}
          series={[{ label: "Revenue", data: [820, 640, 510, 210] }]}
          orientation="horizontal"
          title="Revenue by region"
        />
      ),
    },
    {
      name: "Horizontal, grouped",
      render: () => (
<div className="flex justify-center">
        <BarChart
          categories={["North America", "Europe", "Asia Pacific"]}
          series={[
            { label: "This quarter", data: [820, 640, 510] },
            { label: "Last quarter", data: [740, 610, 470] },
          ]}
          orientation="horizontal"
          title="Revenue by region"
        />
      </div>
),
    },
    {
      name: "Long category label",
      render: () => (
        <BarChart
          categories={["Enterprise plan renewals", "Self-serve upgrades"]}
          series={longLabels}
          orientation="horizontal"
          title="Deal type"
        />
      ),
    },
    {
      name: "Bare",
      description: "`bare` fills its card: no axis, a stub for zero; `current` marks today.",
      render: () => (
        <Card className="mx-auto flex h-48 w-75 flex-col">
          <CardContent className="flex min-h-0 flex-1 flex-col p-4">
            <BarChart bare categories={week} categoryLabels={weekNames} current={3} title="Time per day" valueFormat={hours}
              series={[{ label: "Focus", token: "primary", data: [2.5, 4, 0, 5.5, 0.1, 1, 3] }]} />
          </CardContent>
        </Card>
      ),
    },
    {
      name: "Bare, several series",
      description: "Grouped side by side, or stacked with mode=\"stacked\"; here with a fixed height.",
      render: () => (
        <div className="mx-auto grid w-full max-w-xl gap-6 sm:grid-cols-2">
          <BarChart bare height={140} categories={week} categoryLabels={weekNames} series={grouped} />
          <BarChart bare height={140} mode="stacked" categories={week} categoryLabels={weekNames} series={grouped} />
        </div>
      ),
    },
    {
      name: "Current category",
      description: "`current` also marks the axis label of the full chart.",
      render: () => <BarChart categories={categories} series={series} current="Thu" title="Weekly signups" />,
    },
    {
      name: "Stress",
      description: "Long names and labels, huge and tiny values, all zero and empty inside w-80.",
      render: () => (
        <div className="mx-auto flex w-80 max-w-full flex-col gap-6">
          <BarChart bare height={120} title="Downloads per source over the last complete calendar week" valueFormat={(v) => v.toLocaleString("en")}
            categories={["Enterprise plan renewals", "A".repeat(220), "Tiny"]} series={[{ label: "Plays", data: [123456789, 98000000, 1] }]} />
          <BarChart bare height={120} categories={week} categoryLabels={weekNames} series={[{ label: "Focus", data: [0, 0, 0, 0, 0, 0, 0] }]} />
          <BarChart bare height={180} categories={[]} series={[]} />
        </div>
      ),
    },
    {
      name: "Empty",
      render: () => <BarChart categories={[]} series={[]} title="Weekly signups" />,
    },
    {
      name: "Draw-on progress (50%)",
      render: () => <div className="flex justify-center"><BarChart categories={categories} series={grouped} progress={0.5} title="Sessions by device" /></div>,
    },
    {
      name: "Focus a category",
      description: "focus dims every bar outside the named category to opacity-muted, for ChartScene's per-step focus callout.",
      render: () => <BarChart categories={categories} series={series} focus="Thu" title="Weekly signups" />,
    },
  ],
};
export default entry;
