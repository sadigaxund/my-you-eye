import type { ShowcaseEntry } from "../../../showcase/types";
import { Progress } from "../../progress";
import { StatGrid } from ".";
import type { StatGridItem } from ".";

const kpis: StatGridItem[] = [
  { label: "Revenue", value: "$48.2k", delta: { value: 12.4, label: "vs last month" } },
  { label: "Active users", value: "8,204", delta: { value: 6.1, label: "vs last month" } },
  { label: "Churn", value: "2.1%", delta: { value: -0.4, label: "vs last month" } },
  { label: "Latency (ms)", value: "182", delta: { value: -14.2, label: "vs last week" } },
];

const withSparklines: StatGridItem[] = [
  { label: "Requests/min", value: "1,204", delta: { value: 3.2 }, sparkline: { data: [30, 34, 32, 38, 40, 44, 48], area: true } },
  { label: "Error rate", value: "0.4%", delta: { value: 0.1 }, sparkline: { data: [2, 1.5, 1.8, 1.2, 0.8, 0.6, 0.4] } },
  { label: "P95 latency", value: "220ms", delta: { value: -8.6 }, sparkline: { data: [280, 270, 260, 250, 235, 225, 220] } },
];

const withFooter: StatGridItem[] = [
  { label: "On disk", value: "38.6 GB", detail: <>of <b>50 GB</b> budget</>, footer: <Progress size="xs" value={77} label="Disk share" /> },
  { label: "Tracks", value: "812", detail: <>Best month: <b>96</b></> },
  { label: "Streak", value: "14 days", delta: { value: 2, label: "vs last week" } },
  { label: "Plays", value: "1,204", detail: <><b>136</b> of 174 plays</> },
];

const inverted: StatGridItem[] = [
  { label: "Latency (ms)", value: "182", delta: { value: 14.2, label: "vs last week", positiveIsGood: false } },
  { label: "Error rate", value: "0.4%", delta: { value: -0.3, label: "vs last week", positiveIsGood: false } },
];

const cache: StatGridItem[] = [
  { label: "Used", value: "12.4 GB" },
  { label: "Budget", value: "50 GB" },
  { label: "Tracks", value: "812" },
];

const stress: StatGridItem[] = [
  { label: "Average end-to-end request latency across all regions", value: "1,204,882,330 requests" },
  { label: "X".repeat(220), value: "9".repeat(220) },
  { label: "Used", value: "812.4 GB" },
];

const ClockIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const dashboard: StatGridItem[] = [
  { label: "Listening", value: "14 h 22 m", icon: ClockIcon, delta: { value: "3 h 47 m", direction: "down", label: "vs last month" }, detail: <>Best day <b>3 h 10 m</b></> },
  { label: "Plays", value: "1,204", icon: ClockIcon, delta: { value: 12.4, label: "vs last month" } },
  { label: "Sessions", value: "42", icon: ClockIcon, delta: { value: "0", direction: "flat", label: "vs last month" } },
  { label: "Saved by Compact copies", value: "38.6 GB", icon: ClockIcon, detail: <>Best: <b>13 days</b></>, footer: <Progress size="xs" value={62} label="Share" /> },
];

const entry: ShowcaseEntry = {
  title: "StatGrid",
  group: "patterns",
  description: "A KPI row as one component: a data-driven StatGrid over StatCard, instead of a call-site grid of individually placed StatCards.",
  demos: [
    {
      name: "4-column KPI row",
      render: () => (
        <div className="w-full max-w-3xl mx-auto">
          <StatGrid items={kpis} columns={4} />
        </div>
      ),
    },
    {
      name: "Detail and footer",
      description: "One card with a footer: every card stretches to the row height and values stay on one line.",
      render: () => (
        <div className="w-full max-w-3xl mx-auto">
          <StatGrid items={withFooter} columns={4} />
        </div>
      ),
    },
    {
      name: "3-column with sparklines",
      render: () => (
        <div className="w-full max-w-3xl mx-auto">
          <StatGrid items={withSparklines} columns={3} />
        </div>
      ),
    },
    {
      name: "Size",
      description: "size forwards to every StatCard.",
      render: () => (
        <div className="w-full max-w-3xl mx-auto">
          <StatGrid items={kpis.slice(0, 2)} columns={2} size="sm" />
        </div>
      ),
    },
    {
      name: "positiveIsGood",
      description: "delta.positiveIsGood (default true) flips which sign reads as good, for a metric like latency or error rate where an increase is bad news. The trend glyph still follows the raw sign, so both still show ↑; only the success/danger coloring flips.",
      render: () => (
        <div className="w-full max-w-3xl mx-auto">
          <StatGrid items={inverted} columns={2} />
        </div>
      ),
    },
    {
      name: "Compact",
      description: "Borderless inline figures for narrow rows; values never wrap.",
      render: () => (
        <div className="w-56 mx-auto">
          <StatGrid density="compact" columns={3} items={cache} />
        </div>
      ),
    },
    {
      name: "Container responsive",
      description: "responsive=\"container\" picks columns from the grid's own width, not the viewport.",
      render: () => (
        <div className="w-[400px] mx-auto">
          <StatGrid responsive="container" columns={3} items={withSparklines.slice(0, 3).map((i) => ({ label: i.label, value: i.value }))} />
        </div>
      ),
    },
    {
      name: "Alignment",
      description: "align places tile content at the start (default), centre or end edge; logical, so RTL follows.",
      render: () => (
        <div className="flex flex-col gap-4">
          <StatGrid align="start" columns={3} items={withSparklines} />
          <StatGrid align="center" columns={3} items={withSparklines} />
          <StatGrid align="end" columns={3} items={withSparklines} />
          <StatGrid align="center" density="compact" columns={3} items={cache} />
        </div>
      ),
    },
    {
      name: "Dashboard tiles",
      description: 'tiles="dashboard" applies the whole dense-board set to every tile: 16 px icon beside the label, tabular numerals, one-line text, muted down and flat, delta over detail.',
      render: () => (
        <div className="w-full max-w-3xl mx-auto">
          <StatGrid tiles="dashboard" responsive="container" columns={{ base: 2, md: 4 }} gap="2.5" items={dashboard} />
        </div>
      ),
    },
    {
      name: "Dashboard override",
      description: "An explicit grid prop or a per-item field wins over the preset: here numerals stay default and one tile keeps its detail.",
      render: () => (
        <div className="w-full max-w-3xl mx-auto">
          <StatGrid
            tiles="dashboard"
            numerals="default"
            responsive="container"
            columns={{ base: 2, md: 4 }}
            gap="2.5"
            items={[
              { ...dashboard[0], prefer: "both" },
              dashboard[1],
              dashboard[2],
              dashboard[3],
            ]}
          />
        </div>
      ),
    },
    {
      name: "Columns map and gap",
      description: "columns takes a per-breakpoint map (a container breakpoint here: 1 column, 3 from @md); gap takes a spacing step.",
      render: () => (
        <div className="w-full max-w-xl mx-auto">
          <StatGrid responsive="container" columns={{ base: 1, md: 3 }} gap="2.5" items={kpis.slice(0, 3)} />
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="w-80 mx-auto flex flex-col gap-4">
          <StatGrid tiles="dashboard" columns={{ base: 2 }} gap="2.5" items={[
            { label: "Saved by Compact copies", value: "1,204,882,330 requests", icon: ClockIcon, delta: { value: "X".repeat(220), direction: "flat", label: "Y".repeat(220) } },
            { label: "X".repeat(220), value: "9".repeat(220), footer: <Progress size="xs" value={40} label="Share" /> },
          ]} />
          <StatGrid tiles="dashboard" items={[]} />
          <StatGrid density="compact" columns={3} items={stress} />
          <StatGrid density="compact" columns={3} items={[]} />
          <StatGrid responsive="container" columns={2} size="sm" items={stress.slice(0, 1)} />
        </div>
      ),
    },
  ],
};
export default entry;
