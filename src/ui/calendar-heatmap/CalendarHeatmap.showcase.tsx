import type { ShowcaseEntry } from "../../showcase/types";
import { CalendarHeatmap } from ".";

// Deterministic sample activity (minutes per day) so screenshots never drift.
const minutes: Record<string, number> = {};
for (let i = 0; i < 380; i++) {
  const d = new Date(Date.UTC(2025, 10, 1 + i));
  const v = Math.round(Math.max(0, 70 * Math.sin(i / 5) * Math.cos(i / 17) + (i % 7 === 0 ? -20 : 15)));
  if (v > 0) minutes[d.toISOString().slice(0, 10)] = v;
}

const fmtMinutes = (v: number): string => `${v} min`;

const entry: ShowcaseEntry = {
  title: "CalendarHeatmap",
  group: "charts",
  description: "Day-by-day activity calendar: weeks as columns, month labels, future days blank, Less/More key.",
  demos: [
    {
      name: "Year of activity",
      description: "end 2026-12-01, 53 Monday-based weeks; hover or arrow through the cells.",
      render: () => <div className="flex justify-center"><CalendarHeatmap values={minutes} end="2026-12-01" valueFormat={fmtMinutes} legend label="Listening minutes per day" /></div>,
    },
    {
      name: 'trailing="wrap"',
      description: "The cells after end repeat the first column's weekdays a cycle back, so the grid is a full rectangle.",
      render: () => <div className="flex justify-center"><CalendarHeatmap values={minutes} end="2026-12-01" trailing="wrap" valueFormat={fmtMinutes} legend label="Listening minutes per day" /></div>,
    },
    {
      name: 'trailing="empty"',
      description: "The cells after end stay in a full 7-row column as zero-coloured, non-focusable cells.",
      render: () => <div className="flex justify-center"><CalendarHeatmap values={minutes} end="2026-12-01" trailing="empty" valueFormat={fmtMinutes} legend label="Listening minutes per day" /></div>,
    },
    {
      name: "Gap, no border, explicit ramp",
      description: "`gap={0.25}`, `cellBorder={false}`, `levels={[0, 0.25, 0.5, 0.75, 1]}`, `trailing=\"empty\"`.",
      render: () => (
        <div className="mx-auto w-full max-w-4xl">
          <CalendarHeatmap fluid minCell={0.45} gap={0.25} cellBorder={false} levels={[0, 0.25, 0.5, 0.75, 1]} trailing="empty" weekdays="all" values={minutes} end="2026-12-01" valueFormat={fmtMinutes} legend />
        </div>
      ),
    },
    {
      name: "Compact labels, months below",
      description: '`labelSize="2xs"`, `monthLabels="below"` and `endLabel`: December ends on the last column.',
      render: () => (
        <div className="mx-auto w-full max-w-4xl">
          <CalendarHeatmap fluid minCell={0.45} gap={0.25} cellBorder={false} labelSize="2xs" monthLabels="below" endLabel levels={[0, 0.25, 0.5, 0.75, 1]} trailing="empty" weekdays="all" values={minutes} end="2026-12-01" valueFormat={fmtMinutes} legend />
        </div>
      ),
    },
    {
      name: "Phone width, minCell",
      description: "`minCell={0.45}` with a 0.25rem gap keeps 26 weeks in a 332px card.",
      render: () => (
        <div className="mx-auto w-83 max-w-full">
          <CalendarHeatmap fluid weeks={26} minCell={0.45} gap={0.25} cellBorder={false} labelSize="2xs" monthLabels="below" endLabel levels={[0, 0.25, 0.5, 0.75, 1]} trailing="empty" weekdays="all" values={minutes} end="2026-12-01" valueFormat={fmtMinutes} legend />
        </div>
      ),
    },
    {
      name: "minRow and startLabel",
      description: "Cells smaller than the names: minRow keeps seven 11px names apart; startLabel names the first column.",
      render: () => (
        <div className="mx-auto w-83 max-w-full">
          <CalendarHeatmap fluid weeks={26} minCell={0.25} minRow={0.6875} gap={0.25} startLabel endLabel cellBorder={false} labelSize="2xs" monthLabels="below" trailing="empty" weekdays="all" values={minutes} end="2026-12-19" valueFormat={fmtMinutes} legend />
        </div>
      ),
    },
    {
      name: "Cell radius",
      description: '`cellRadius="full"` makes round dots; "none" is square.',
      render: () => <div className="flex justify-center"><CalendarHeatmap values={minutes} end="2026-03-01" weeks={20} cellRadius="full" gap={0.25} valueFormat={fmtMinutes} legend /></div>,
    },
    {
      name: "Sunday start, 26 weeks",
      render: () => <div className="flex justify-center"><CalendarHeatmap values={minutes} end="2026-06-15" weeks={26} weekStart="sunday" valueFormat={fmtMinutes} legend /></div>,
    },
    {
      name: "Three levels",
      render: () => <div className="flex justify-center"><CalendarHeatmap values={minutes} end="2026-03-01" weeks={20} levels={3} valueFormat={fmtMinutes} legend lessLabel="None" moreLabel="Lots" /></div>,
    },
    {
      name: "Fluid",
      description: "`fluid`: square cells fill the width; the weeks that fit are shown (most recent).",
      render: () => (
        <div className="mx-auto w-full max-w-4xl">
          <CalendarHeatmap fluid values={minutes} end="2026-12-01" valueFormat={fmtMinutes} legend weekdays="all" levels={6} />
        </div>
      ),
    },
    {
      name: "Fluid, phone width",
      description: "In a 22rem column about 26 weeks fit at the minimum cell; no weekday labels.",
      render: () => (
        <div className="mx-auto w-88 max-w-full">
          <CalendarHeatmap fluid weekdays="none" values={minutes} end="2026-12-01" valueFormat={fmtMinutes} />
        </div>
      ),
    },
    {
      name: "Weekday labels",
      description: "`weekdays={[1, 3, 5]}` names only Monday, Wednesday and Friday; `levels={7}` draws six steps.",
      render: () => <div className="flex justify-center"><CalendarHeatmap values={minutes} end="2026-03-01" weeks={20} weekdays={[1, 3, 5]} levels={7} valueFormat={fmtMinutes} legend /></div>,
    },
    {
      name: "Pairs input",
      description: "`[date, value][]`; repeated dates add up.",
      render: () => (
        <div className="flex justify-center">
        <CalendarHeatmap
          weeks={8}
          end="2026-12-01"
          values={[["2026-11-30", 3], ["2026-11-30", 2], ["2026-11-24", 1], ["2026-11-12", 5], ["2026-10-20", 4]]}
          valueFormat={(v) => `${v} commits`}
          legend
        />
        </div>
      ),
    },
    {
      name: "Empty",
      description: "No values still draws the calendar, every day at zero.",
      render: () => <div className="flex justify-center"><CalendarHeatmap values={{}} end="2026-12-01" weeks={12} legend /></div>,
    },
    {
      name: "Stress",
      description: "One week, a 53-week year inside w-80 (scrolls), a huge value and a long format.",
      render: () => (
        <div className="mx-auto flex w-80 max-w-full flex-col gap-stack">
          <CalendarHeatmap values={{ "2026-12-01": 1 }} end="2026-12-01" weeks={1} />
          <CalendarHeatmap fluid values={{ ...minutes, "2026-11-20": 1e12 }} end="2026-12-01" weeks={120} legend />
          <CalendarHeatmap fluid weeks={1} values={{}} end="2026-12-01" />
          <CalendarHeatmap values={{ ...minutes, "2026-11-20": 1e12 }} end="2026-12-01" valueFormat={(v) => `${v} minutes of listening ${"x".repeat(220)}`} legend />
          <CalendarHeatmap fluid gap={0.5} cellBorder={false} labelSize="2xs" monthLabels="below" endLabel trailing="empty" weeks={53} minCell={0.3} values={minutes} end="2026-12-01" legend />
        </div>
      ),
    },
  ],
};
export default entry;
