import type { ShowcaseEntry } from "../../showcase/types";
import { RangePlot } from ".";

const ms = (v: number): string => (v >= 1000 ? `${v / 1000} s` : `${v} ms`);

const entry: ShowcaseEntry = {
  title: "RangePlot",
  group: "charts",
  description: "Dumbbell plot: a filled dot and a ring per row joined by a line, on a linear or log axis.",
  demos: [
    {
      name: "Log axis",
      description: "Time to first sound: median dot, p95 ring, 10 ms to 10 s; one row has no value.",
      render: () => (
        <div className="mx-auto w-full max-w-lg">
          <RangePlot
            label="Time to first sound"
            scale="log"
            tickFormat={ms}
            fromLabel="Median"
            toLabel="p95"
            rows={[
              { label: "Offline file", from: 14, to: 38, value: "14 / 38 ms" },
              { label: "Local SSD", from: 45, to: 210, value: "45 / 210 ms" },
              { label: "Network drive", from: 320, to: 2400, value: "320 ms / 2.4 s" },
              { label: "Stream", from: 900, to: 9500 },
            ]}
          />
        </div>
      ),
    },
    {
      name: "Linear axis",
      render: () => (
        <div className="mx-auto w-full max-w-lg">
          <RangePlot
            label="Build time per job"
            tickFormat={(v) => `${v} s`}
            tone="chart-3"
            rows={[
              { label: "lint", from: 20, to: 45, value: "20 / 45 s" },
              { label: "test", from: 80, to: 190, value: "80 / 190 s" },
              { label: "build", from: 120, to: 150, value: "120 / 150 s" },
            ]}
          />
        </div>
      ),
    },
    {
      name: "Primary tone, no guides, halo",
      description: "`tone=\"primary\"`, `guides={false}`, `halo`, a taller row and semibold muted-primary values.",
      render: () => (
        <div className="mx-auto w-full max-w-lg">
          <RangePlot
            label="Latency per region"
            tone="primary"
            guides={false}
            halo
            rowHeight="lg"
            valueWeight="semibold"
            valueTone="primary"
            tickFormat={(v) => `${v} ms`}
            rows={[
              { label: "Frankfurt", from: 40, to: 120, value: "40 / 120 ms" },
              { label: "Virginia", from: 90, to: 260, value: "90 / 260 ms" },
              { label: "Sydney", from: 180, to: 420, value: "180 / 420 ms" },
            ]}
          />
        </div>
      ),
    },
    {
      name: "Muted tone, compact rows",
      render: () => (
        <div className="mx-auto w-full max-w-lg">
          <RangePlot
            label="Build time"
            tone="muted"
            rowHeight="sm"
            valueWeight="normal"
            valueTone="muted"
            tickFormat={(v) => `${v} s`}
            rows={[{ label: "lint", from: 20, to: 45, value: "20 / 45 s" }, { label: "test", from: 80, to: 190, value: "80 / 190 s" }]}
          />
        </div>
      ),
    },
    {
      name: "Given domain, no axis",
      render: () => (
        <div className="mx-auto w-full max-w-lg">
          <RangePlot showAxis={false} domain={[0, 100]} rows={[{ label: "Group A", from: 20, to: 60, value: "20-60" }, { label: "Group B", from: 70, to: 40, value: "70-40" }]} />
        </div>
      ),
    },
    {
      name: "Dot size, rail and halo",
      description: 'dotSize="md" (12px dots), rail, range="soft" and halo="surface": a card-coloured ring separates the dot from the rail.',
      render: () => (
        <div className="mx-auto w-full max-w-lg">
          <RangePlot
            scale="log"
            domain={[10, 10000]}
            ticks={[10, 100, 1000, 10000]}
            tickFormat={ms}
            tone="primary"
            guides={false}
            dotSize="md"
            rail
            range="soft"
            halo="surface"
            edge="flush"
            minGap={1}
            rows={[
              { label: "Device", from: 120, to: 900, value: "120 ms" },
              { label: "Library", from: 300, to: 300, value: "300 ms" },
              { label: "Compact", from: 40, to: 2500, value: "40 ms" },
            ]}
          />
        </div>
      ),
    },
    {
      name: "Fixed columns, inline layout",
      description: 'columns="fixed" with labelWidth / valueWidth, layout="inline" and labelSize / valueSize keep one row per group at every width, in a 332 px card.',
      render: () => (
        <div className="mx-auto w-[332px] max-w-full">
          <RangePlot
            scale="log"
            domain={[10, 10000]}
            ticks={[10, 100, 1000, 10000]}
            tickFormat={ms}
            tone="primary"
            guides={false}
            dotSize="md"
            rail
            range="soft"
            halo="surface"
            edge="flush"
            minGap={1}
            layout="inline"
            columns="fixed"
            columnGap="sm"
            labelWidth={{ base: "3.75rem", sm: "4.375rem" }}
            valueWidth={{ base: "3.25rem", sm: "3.75rem" }}
            labelSize="sm"
            valueSize="xs"
            labelTone="fg"
            valueTone="muted"
            valueWeight="normal"
            rows={[
              { label: "Device", from: 120, to: 900, value: "120 ms" },
              { label: "Hot", from: 60, to: 60, value: "60 ms" },
              { label: "Library", from: 300, to: 2500, value: "300 ms" },
              { label: "Compact", from: 0, to: 0 },
            ]}
          />
        </div>
      ),
    },
    {
      name: "Empty",
      render: () => <RangePlot rows={[]} />,
    },
    {
      name: "Status tone",
      description: '`tone="warning"` (also `success` / `danger`) for a plot that reports a problem.',
      render: () => (
        <div className="mx-auto w-full max-w-lg">
          <RangePlot
            label="Slow endpoints"
            tone="warning"
            tickFormat={(v) => `${v} ms`}
            rows={[
              { label: "search", from: 240, to: 910, value: "240 / 910 ms" },
              { label: "export", from: 430, to: 780, value: "430 / 780 ms" },
            ]}
          />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "Long labels and values, a 220-character token, a zero on a log axis, inside w-80.",
      render: () => (
        <div className="mx-auto flex w-80 max-w-full flex-col gap-6">
          <RangePlot
            scale="log"
            tickFormat={ms}
            halo
            rowHeight="lg"
            rows={[
              { label: "A very long endpoint name: GET /api/v2/library/albums/by-artist", from: 12, to: 4800, value: "12 ms / 4.8 s median-p95" },
              { label: "A".repeat(220), from: 30, to: 90, value: "30 / 90 ms" },
              { label: "Zero on a log axis", from: 0, to: 500 },
            ]}
          />
          <RangePlot
            layout="inline"
            columns="fixed"
            labelWidth="6rem"
            valueWidth="5rem"
            rows={[{ label: "A".repeat(220), from: 30, to: 30, value: "9".repeat(220) }, { label: "Empty value", from: 5, to: 9 }]}
          />
        </div>
      ),
    },
  ],
};
export default entry;
