import { useState } from "react";
import type { ReactNode } from "react";
import { Portal, Root, Trigger } from "@radix-ui/react-tooltip";
import { cn } from "../../lib/cn";
import { usePopupWindowState } from "../../lib/popup-window";
import { chartColorToken, chartToneBg, formatTickNumber } from "../patterns/chart-frame";
import { EmptyState } from "../empty-state";
import { TooltipContent, TooltipProvider } from "../tooltip";
import type { BarChartProps } from "./BarChart";
import { currentIndex } from "./BarChart.current";

const clean = (n: number | undefined): number => (n !== undefined && Number.isFinite(n) && n > 0 ? n : 0);
// A zero / missing value: a 6px stub, so the category is still there.
const STUB = "h-1.5 rounded-ui-sm bg-fg/15";

/**
 * BarChart's `bare` form: HTML/flex columns with a label under each, no axis, grid or legend. The
 * largest value fills the height; a positive value is at least 6px. Text slots: category labels
 * `truncate` (the full name is in the tooltip and in the screen-reader text), the tooltip wraps
 * anywhere. The tooltip is portalled, so a small or clipping card never cuts it.
 */
export function BarChartBare({
  categories, series, mode, title, subtitle, height, valueFormat = formatTickNumber, progress = 1, focus, current, categoryLabels, emptyTitle = "No data", emptyDescription = "This chart has no series to display.", className,
}: BarChartProps): ReactNode {
  const [open, setOpen] = useState<number | null>(null);
  const popup = usePopupWindowState(); // the tooltip opens in the window the chart is shown in (#241)
  const p = Math.max(0, Math.min(1, progress));
  const empty = categories.length === 0 || series.length === 0 || series.every((s) => s.data.length === 0);
  const stacked = mode === "stacked" && series.length > 1;
  const columns = categories.map((label, i) => {
    const values = series.map((s) => clean(s.data[i]));
    const name = categoryLabels?.[i] ?? label;
    const said = series.length > 1 ? series.map((s, si) => `${s.label} ${valueFormat(values[si])}`).join(", ") : valueFormat(values[0] ?? 0);
    return { label, name, values, total: values.reduce((a, b) => a + b, 0), said: `${name}: ${said}` };
  });
  const max = columns.reduce((m, c) => Math.max(m, ...(stacked ? [c.total] : c.values)), 0);
  const size = (v: number) => ({ height: `${(v / max) * 100 * p}%` });
  const tone = (si: number) => chartToneBg(series[si].token ?? chartColorToken(si));
  const now = currentIndex(current, categories, categoryLabels);

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-tight", height === undefined && "h-full flex-1", className)}>
      {(title || subtitle) && (
        <div className="flex flex-col gap-tight">
          {title && <h3 className="text-sm font-semibold wrap-anywhere text-fg">{title}</h3>}
          {subtitle && <p className="text-xs wrap-anywhere text-muted">{subtitle}</p>}
        </div>
      )}
      <div className={cn("flex flex-col", height === undefined && "min-h-28 flex-1")} style={height === undefined ? undefined : { height }}>
        {empty ? (
          <div className="flex flex-1 items-center justify-center">
            <EmptyState className="py-0" title={emptyTitle} description={emptyDescription} />
          </div>
        ) : (
          <TooltipProvider>
            <ul aria-label={title} className="m-0 grid min-h-0 flex-1 list-none grid-rows-[minmax(0,1fr)] gap-2 p-0" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
              {columns.map((col, ci) => (
                <Root key={ci} open={open === ci} onOpenChange={(o) => setOpen((was) => (o ? ci : was === ci ? null : was))}>
                  <Trigger asChild>
                    {/* preventDefault keeps Radix from closing on press / finger lift, so a tap shows the value. */}
                    <li
                      aria-current={ci === now ? "true" : undefined}
                      className="relative flex min-h-0 min-w-0 flex-col gap-1.5"
                      onPointerEnter={(e) => { popup.note(e.currentTarget); setOpen(ci); }}
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={(e) => { e.preventDefault(); setOpen(ci); }}
                      onPointerCancel={() => setOpen(null)}
                      onPointerLeave={(e) => {
                        if (e.pointerType === "mouse") setOpen(null);
                        else e.preventDefault();
                      }}
                    >
                      <span className="sr-only">{col.said}</span>
                      <span aria-hidden className={cn("relative min-h-0 flex-1", focus != null && col.label !== focus && "opacity-muted")}>
                        <span className="absolute inset-0 flex items-end gap-0.5">
                          {!stacked ? (
                            col.values.map((v, si) => (
                              <span key={si} data-bar className={cn("min-w-0 flex-1", v > 0 ? cn("rounded-ui-sm", p > 0 && "min-h-1.5", tone(si)) : STUB)} style={v > 0 ? size(v) : undefined} />
                            ))
                          ) : col.total > 0 ? (
                            <span data-bar className={cn("flex w-full flex-col-reverse overflow-hidden rounded-ui-sm", p > 0 && "min-h-1.5")} style={size(col.total)}>
                              {col.values.map((v, si) => v > 0 && <span key={si} className={cn("min-h-0 basis-0", tone(si))} style={{ flexGrow: v / col.total }} />)}
                            </span>
                          ) : (
                            <span data-bar className={cn("w-full", STUB)} />
                          )}
                        </span>
                      </span>
                      <span aria-hidden className={cn("truncate text-center text-xs", ci === now ? "font-semibold text-fg" : "text-muted")}>{col.label}</span>
                    </li>
                  </Trigger>
                  {/* Portalled, in the look of ChartFrame's tooltip. */}
                  <Portal container={popup.body}>
                    <TooltipContent className="bg-surface-elevated px-2 py-1.5 shadow-(shadow:--elevation-elevated)">
                    <span className="flex flex-col gap-0.5">
                      {col.values.map((v, si) => (
                        <span key={si}>
                          <span className="font-medium tabular-nums">{valueFormat(v)}</span>
                          {series.length > 1 && <span className="text-muted"> {series[si].label}</span>}
                        </span>
                      ))}
                      <span className="text-muted">{col.name}</span>
                    </span>
                    </TooltipContent>
                  </Portal>
                </Root>
              ))}
            </ul>
          </TooltipProvider>
        )}
      </div>
    </div>
  );
}
