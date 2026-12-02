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
      name: "Sunday start, 26 weeks",
      render: () => <div className="flex justify-center"><CalendarHeatmap values={minutes} end="2026-06-15" weeks={26} weekStart="sunday" valueFormat={fmtMinutes} legend /></div>,
    },
    {
      name: "Three levels",
      render: () => <div className="flex justify-center"><CalendarHeatmap values={minutes} end="2026-03-01" weeks={20} levels={3} valueFormat={fmtMinutes} legend lessLabel="None" moreLabel="Lots" /></div>,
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
          <CalendarHeatmap values={{ ...minutes, "2026-11-20": 1e12 }} end="2026-12-01" valueFormat={(v) => `${v} minutes of listening ${"x".repeat(220)}`} legend />
        </div>
      ),
    },
  ],
};
export default entry;
