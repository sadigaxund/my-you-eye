import type { ShowcaseEntry } from "../../../showcase/types";
import { Progress } from "../../progress";
import { StatGrid } from "../stat-grid";
import { StatCard } from ".";

const ClockIcon = (
  <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const LONG = "x".repeat(220);

const entry: ShowcaseEntry = {
  title: "StatCard",
  group: "patterns",
  demos: [
    {
      name: "Default",
      render: () => (
        <div className="flex flex-col gap-4 w-full max-w-xs mx-auto">
          <StatCard label="Revenue" value="$12,345" delta={{ value: "12%", direction: "up" }} />
          <StatCard label="Users" value="1,234" delta={{ value: "8%", direction: "up", label: "vs last month" }} />
          <StatCard label="Bounce rate" value="24%" delta={{ value: "3%", direction: "down" }} />
        </div>
      ),
    },
    {
      name: "Size",
      description: "size (sm/md/lg, default md) controls padding density and forwards to CardContent on Card's own size scale.",
      render: () => (
        <div className="flex flex-col gap-4 w-full max-w-xs mx-auto">
          <StatCard size="sm" label="Revenue (sm)" value="$12,345" delta={{ value: "12%", direction: "up" }} />
          <StatCard size="md" label="Revenue (md)" value="$12,345" delta={{ value: "12%", direction: "up" }} />
          <StatCard size="lg" label="Revenue (lg)" value="$12,345" delta={{ value: "12%", direction: "up" }} />
        </div>
      ),
    },
    {
      name: "Numeric delta",
      description: "A numeric delta.value derives the arrow and the success/danger/neutral color from its sign, formatted by src/lib/format.ts's formatSignedParts, the same logic CellType's `signed` display uses, so there is no direction prop.",
      render: () => (
        <div className="flex flex-col gap-4 w-full max-w-xs mx-auto">
          <StatCard label="Latency (ms)" value="182" delta={{ value: -14.2, label: "vs last week" }} />
          <StatCard label="Error rate" value="0.4%" delta={{ value: 0.3, label: "vs last week" }} />
          <StatCard label="Churn" value="2.1%" delta={{ value: 0, label: "unchanged" }} />
        </div>
      ),
    },
    {
      name: "Detail line",
      description: "A neutral third line, same rhythm as delta; <b> reads in the foreground colour; follows align.",
      render: () => (
        <div className="flex flex-col gap-4 w-full max-w-xs mx-auto">
          <StatCard label="Streak" value="14 days" detail={<>Best: <b>31 days</b></>} />
          <StatCard label="Library" value="136" delta={{ value: 4.2, label: "this week" }} detail={<>of <b>412</b> in the library</>} />
          <StatCard align="center" label="Listening" value="8 min" detail={<>Average <b>8 min</b></>} />
          <StatCard align="end" label="Plays" value="136" detail={<><b>136</b> of 174 plays</>} />
        </div>
      ),
    },
    {
      name: "Footer",
      description: "The footer is pinned to the card's bottom edge; footers of cards in a StatGrid row share it.",
      render: () => (
        <div className="grid w-full max-w-xl mx-auto grid-cols-2 gap-4">
          <StatCard label="On disk" value="38.6 GB" detail="FLAC, MP3 and AAC" footer={<Progress size="xs" value={64} label="Disk share" />} />
          <StatCard label="Cache hit rate" value="78%" delta={{ value: 2.1, label: "vs last week" }} footer={<Progress size="xs" value={78} variant="success" label="Cache hit rate" />} />
        </div>
      ),
    },
    {
      name: "Icon size sm",
      description: 'iconSize="sm" sizes an svg icon to 16 px; the default keeps the icon at its own 24 px.',
      render: () => (
        <div className="flex w-full max-w-xs mx-auto flex-col gap-4">
          <StatCard label="Listening time" value="14 h" icon={ClockIcon} iconSize="sm" />
          <StatCard label="Listening time" value="14 h" icon={ClockIcon} />
        </div>
      ),
    },
    {
      name: "Detail truncate",
      description: 'detailWrap="truncate" keeps the detail on one line with an ellipsis; <b> reads foreground and semibold.',
      render: () => (
        <div className="flex w-full max-w-xs mx-auto flex-col gap-4">
          <StatCard label="Library" value="136" detailWrap="truncate" detail={<>Added <b>12 albums</b> and 48 singles since the last full library scan</>} />
          <StatCard label="Library" value="136" detail={<>Added <b>12 albums</b> and 48 singles since the last full library scan</>} />
        </div>
      ),
    },
    {
      name: "Delta truncate and muted",
      description: 'delta.wrap="truncate" holds the delta to one line; delta.tone="muted" makes a decrease or flat delta neutral.',
      render: () => (
        <div className="flex w-full max-w-[12rem] mx-auto flex-col gap-4">
          <StatCard label="Listening" value="14 h" delta={{ value: "3 h 47 m", direction: "down", label: "vs last month", wrap: "truncate", tone: "muted" }} />
          <StatCard label="Sessions" value="42" delta={{ value: 0, label: "vs last month", wrap: "truncate", tone: "muted" }} />
          <StatCard label="Plays" value="1,204" delta={{ value: 12.4, label: "vs last month", wrap: "truncate", tone: "muted" }} />
        </div>
      ),
    },
    {
      name: "Flat delta",
      description: 'delta.direction="flat" draws an arrow on a neutral chip for a pre-formatted string value.',
      render: () => (
        <div className="flex w-full max-w-xs mx-auto flex-col gap-4">
          <StatCard label="Sessions" value="42" delta={{ value: "0", direction: "flat", label: "vs last month" }} />
          <StatCard label="Plays" value="1,204" delta={{ value: "12.4%", direction: "up", label: "vs last month" }} />
        </div>
      ),
    },
    {
      name: "Label and value truncate",
      description: 'labelWrap="truncate" and valueWrap="truncate" hold each to one line, so tiles in a row stay the same height.',
      render: () => (
        <div className="grid w-full max-w-sm mx-auto grid-cols-2 gap-4">
          <StatCard labelWrap="truncate" valueWrap="truncate" label="Saved by Compact copies" value="1,204,882,330 requests" />
          <StatCard labelWrap="truncate" valueWrap="truncate" label="Streak" value="14 days" />
        </div>
      ),
    },
    {
      name: "Footer gap",
      description: 'footerGap="lg" opens the footer to 14 px (the 4 px stack gap plus 10 px); "md" keeps today\'s 12 px.',
      render: () => (
        <div className="grid w-full max-w-sm mx-auto grid-cols-2 gap-4">
          <StatCard footerGap="lg" label="On disk" value="38.6 GB" footer={<Progress size="xs" value={64} label="Disk share" />} />
          <StatCard label="On disk" value="38.6 GB" footer={<Progress size="xs" value={64} label="Disk share" />} />
        </div>
      ),
    },
    {
      name: "Prefer",
      description: 'prefer="delta" or "detail" shows only that line when both are given; "both" (default) shows both.',
      render: () => (
        <div className="flex w-full max-w-xs mx-auto flex-col gap-4">
          <StatCard label="Library" value="136" prefer="delta" delta={{ value: 4.2, label: "this week" }} detail="of 412 in the library" />
          <StatCard label="Library" value="136" prefer="detail" delta={{ value: 4.2, label: "this week" }} detail="of 412 in the library" />
        </div>
      ),
    },
    {
      name: "Phone grid",
      description: "Four tiles in a 390 px container using the grid-safe options; nothing widens a column.",
      render: () => (
        <div className="w-[390px] max-w-full mx-auto">
          <StatGrid
            responsive="container"
            columns={2}
            size="sm"
            iconSize="sm"
            numerals="tabular"
            detailWrap="truncate"
            prefer="detail"
            items={[
              { label: "Listening", value: "14 h 22 m", icon: ClockIcon, delta: { value: "3 h 47 m", direction: "down", label: "vs last month", wrap: "truncate", tone: "muted" }, detail: <>Best day <b>3 h 10 m</b></> },
              { label: "Tracks", value: "1,204,882", icon: ClockIcon, delta: { value: 12.4, label: "vs last month", wrap: "truncate", tone: "muted" }, detail: <>of <b>4,120</b> in the library</> },
              { label: "Streak", value: "14 days", icon: ClockIcon, delta: { value: 0, label: "vs last week", wrap: "truncate", tone: "muted" } },
              { label: "On disk", value: "38.6 GB", icon: ClockIcon, delta: { value: -2.1, label: "vs last month", wrap: "truncate", tone: "muted" } },
            ]}
          />
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="flex w-80 flex-col gap-4 mx-auto">
          <StatCard label={LONG} value="14 days" detail={LONG} footer={<Progress size="xs" value={40} label="Share" />} />
          <StatCard align="center" label="Streak" value="14 days" detail={<>Best: <b>{LONG}</b></>} />
          <StatCard label="Empty detail" value="0" detail="" />
          <StatCard label={LONG} value={LONG} icon={ClockIcon} iconSize="sm" numerals="tabular" detailWrap="truncate" detail={LONG} delta={{ value: LONG, direction: "down", label: LONG, wrap: "truncate", tone: "muted" }} />
          <StatCard label="Prefer" value="0" prefer="detail" delta={{ value: LONG, direction: "up" }} detail={<>Best: <b>{LONG}</b></>} detailWrap="truncate" />
          <StatCard labelWrap="truncate" valueWrap="truncate" footerGap="lg" label={LONG} value={LONG} delta={{ value: LONG, direction: "flat", wrap: "truncate" }} footer={<Progress size="xs" value={40} label="Share" />} />
          <div className="grid grid-cols-2 gap-4">
            <StatCard label="Plays" value={LONG} numerals="tabular" />
            <StatCard label="Streak" value="14 days" />
          </div>
        </div>
      ),
    },
    {
      name: "Icon + sparkline",
      description: "The icon slot plus an inline Sparkline, which composes the standalone Sparkline component over the same trend data.",
      render: () => (
        <div className="flex flex-col gap-4 w-full max-w-xs mx-auto">
          <StatCard
            label="Active users"
            value="8,204"
            delta={{ value: 6.4, label: "vs last month" }}
            icon={<span className="text-xl">👤</span>}
            sparkline={{ data: [40, 44, 42, 48, 52, 50, 58, 63, 60, 68], area: true }}
          />
        </div>
      ),
    },
  ],
};
export default entry;
