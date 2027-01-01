import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { Card, CardContent } from "../../card";
import { Badge } from "../../badge";
import { Sparkline } from "../../sparkline";
import type { ChartColorToken } from "../../patterns/chart-frame";
import { formatSignedParts } from "../../../lib/format";

export interface StatCardDelta {
  /**
   * Either a pre-formatted string (original behavior — pass `direction`
   * alongside it) or a raw number. When numeric, the trend arrow and
   * success/danger coloring are derived from the number's sign and the
   * magnitude is formatted via `src/lib/format.ts`'s `formatSignedParts` —
   * reused, not reimplemented, so this never drifts from CellType's
   * `signed` display.
   */
  value: string | number;
  /** Required when `value` is a string; `flat` = glyph → on a neutral chip (a numeric 0 already reads this way). Ignored (derived from sign) when `value` is a number. */
  direction?: "up" | "down" | "flat";
  label?: string;
  /**
   * Whether a positive `value` should read as good (success) rather than
   * bad (danger) — set false for a metric like latency or error rate, where
   * an increase is bad news. Default true (original behavior, byte-identical
   * when omitted). Only affects color; the trend glyph (↑/↓) always follows
   * the raw sign, since the number still went up or down regardless of
   * whether that's good news. No effect when `value` is a string (there is
   * no sign to read — `direction` already says everything this would).
   */
  positiveIsGood?: boolean;
  /**
   * `wrap` (default) = today's wrapping chip row. `truncate` keeps the delta on ONE line: the
   * chip text and the `label` each truncate with an ellipsis (full text in `title`), so a long
   * delta never widens a grid column on a phone.
   */
  wrap?: "wrap" | "truncate";
  /**
   * `signed` (default) = down reads danger, up reads success. `muted` = a decrease and a flat
   * delta read neutral (a dashboard where "down" is not an alarm); an increase keeps its colour.
   * Applies to both the numeric and the string+direction shapes.
   */
  tone?: "signed" | "muted";
}

export interface StatCardSparklineProps {
  data: number[];
  token?: ChartColorToken;
  area?: boolean;
  /** 0→1 draw-on progress, forwarded to the underlying Sparkline. Omitted or
   * 1 = fully drawn. */
  progress?: number;
}

export interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  /** What the number measures. */
  label: string;
  /**
   * Widened from `string` to `ReactNode` so a caller can drop in a live
   * numeric tween (e.g. `my-you-eye/motion`'s `CountUp`) instead of a static
   * string — a plain string still works exactly as before (TODO.md D4's
   * progress-in convention: StatCard itself stays a pure presentational
   * component, no motion import; the live number is the caller's problem).
   */
  value: ReactNode;
  /** Change badge: a signed number, or text with a `direction`; `positiveIsGood: false` flips a number's colour. */
  delta?: StatCardDelta;
  /** Decorative icon, placed by `align` and `iconPlacement`. */
  icon?: ReactNode;
  /**
   * Neutral third line after the value (and after `delta` when both are given): a plain fact
   * ("Best: <b>31 days</b>", "of 412 in the library"). `text-sm text-muted`; `<b>` inside it
   * reads in the foreground colour. Follows `align`.
   */
  detail?: ReactNode;
  /**
   * Content pinned to the bottom of the card (a meter, a proportion bar). The card becomes a
   * column whose content grows, so footers of cards in one `StatGrid` row share a bottom edge.
   */
  footer?: ReactNode;
  /** Padding density, forwarded to CardContent. Default "md" matches Card/Alert. */
  size?: "sm" | "md" | "lg";
  /** Inline trend chart under the value/delta, composing Sparkline. */
  sparkline?: StatCardSparklineProps;
  /**
   * Inline alignment of the content. `start` (default) = today's layout,
   * icon at the end edge. `center` = icon stacked above a centred column.
   * `end` = column aligned to the end edge, icon at the start edge.
   * Logical (RTL-aware) — start/end follow the writing direction.
   */
  align?: "start" | "center" | "end";
  /**
   * `default` (24 px, the icon's own size) or `sm` (an `svg` child is sized to 16 px, the way
   * Button sizes its icons). A non-svg child (emoji span) is left alone.
   */
  iconSize?: "default" | "sm";
  /** `default` = the font's own digits. `tabular` = tabular-nums on the value, so figures line up down a column of tiles. */
  numerals?: "default" | "tabular";
  /**
   * `wrap` (default) = `detail` wraps. `truncate` = one line with an ellipsis (full text in
   * `title` when `detail` is a plain string); `<b>` inside then reads foreground + semibold.
   */
  detailWrap?: "wrap" | "truncate";
  /**
   * What to show when both `delta` and `detail` are given. `both` (default) = both lines.
   * `delta` / `detail` = only that one. No effect when only one is given.
   */
  prefer?: "both" | "delta" | "detail";
  /**
   * `wrap` (default) = the label wraps anywhere. `truncate` = ONE line with an ellipsis (full text in
   * `title`), so every tile in a grid row keeps the same height.
   */
  labelWrap?: "wrap" | "truncate";
  /** Same for the value. `truncate` also adds `whitespace-nowrap`; a non-string value gets no `title`. */
  valueWrap?: "wrap" | "truncate";
  /**
   * Space above `footer`. `md` (default) = 12px (`pt-stack`). `lg` = 14px, i.e. the 4px stack gap
   * plus a 10px pad, the rhythm of a tile whose footer is another line of the column.
   */
  footerGap?: "md" | "lg";
  /**
   * Where the icon sits for `align` start / end. `beside` (default) = beside the whole text column, so every
   * line ends where the icon starts. `label` = in the label's row only, so the value, delta and detail use
   * the full inner width. No effect with `align="center"` (the icon is stacked above).
   */
  iconPlacement?: "beside" | "label";
}

const ALIGN = {
  start: { row: "items-start justify-between", col: "items-start text-start", inline: "justify-start" },
  center: { row: "flex-col-reverse items-center gap-tight", col: "items-center text-center", inline: "justify-center" },
  end: { row: "flex-row-reverse items-start justify-between", col: "items-end text-end", inline: "justify-end" },
} as const;

// CardContent is normally the second half of a Header+Content pair and
// zeroes its own top padding accordingly (the header already carries
// bottom spacing). StatCard has no header above its content, so it restores
// a symmetric top padding matching whichever `size` token drives the other
// three sides.
const PT_BY_SIZE = { sm: "pt-panel-sm", md: "pt-panel", lg: "pt-panel-lg" } as const;

interface ResolvedDelta { text: string; variant: "success" | "danger" | "neutral"; glyph: string }

// For the original string+direction shape this returns byte-identical
// output to the pre-extension component (same variant/glyph/text) — see
// AGENTS.md §3.2, "don't change the default variant's appearance".
const FOOTER_PT = { md: "pt-stack", lg: "pt-3.5" } as const;

function resolveDelta(delta: StatCardDelta): ResolvedDelta {
  if (typeof delta.value === "number") {
    const positiveIsGood = delta.positiveIsGood ?? true;
    const r = formatSignedParts(delta.value);
    const text = r ? r.parts.map((p) => p.value).join("") : String(delta.value);
    const glyph = r?.sign === "negative" ? "↓" : r?.sign === "zero" ? "→" : "↑";
    const good = r?.sign === "positive" ? positiveIsGood : r?.sign === "negative" ? !positiveIsGood : null;
    const variant = good == null ? "neutral" : good ? "success" : "danger";
    return { text, variant, glyph };
  }
  if (delta.direction === "flat") return { text: delta.value, variant: "neutral", glyph: "→" };
  return {
    text: delta.value,
    variant: delta.direction === "up" ? "success" : "danger",
    glyph: delta.direction === "up" ? "↑" : "↓",
  };
}

function resolveTone(r: ResolvedDelta, tone: StatCardDelta["tone"]): ResolvedDelta["variant"] {
  return tone === "muted" && r.variant === "danger" ? "neutral" : r.variant;
}

const StatCard = forwardRef<HTMLDivElement, StatCardProps>(
  (
    { label, value, delta, detail, footer, icon, size = "md", sparkline, align = "start", iconSize = "default", numerals = "default", detailWrap = "wrap", prefer = "both", labelWrap = "wrap", valueWrap = "wrap", footerGap = "md", iconPlacement = "beside", className, ...props },
    ref,
  ) => {
    const resolved = delta ? resolveDelta(delta) : null;
    const hasDetail = detail != null && detail !== false && detail !== "";
    // min-w-0 on the root: a grid track is minmax(auto, 1fr), so without it a long value widens the column.
    const showDelta = !!resolved && !(prefer === "detail" && hasDetail);
    const showDetail = hasDetail && !(prefer === "delta" && !!resolved);
    const trunc = delta?.wrap === "truncate";
    const iconInLabel = !!icon && iconPlacement === "label" && align !== "center";
    const iconEl = icon && <div className={cn("text-muted", (iconInLabel || labelWrap === "truncate" || valueWrap === "truncate") && "shrink-0", iconSize === "sm" && "[&_svg]:size-4")}>{icon}</div>;
    const labelEl = <p className={cn("text-sm text-muted", iconInLabel && "min-w-0", labelWrap === "truncate" ? "max-w-full truncate" : "wrap-anywhere")} title={labelWrap === "truncate" ? label : undefined}>{label}</p>;
    const deltaText = resolved ? `${resolved.glyph} ${resolved.text}` : "";
    return (
      <Card ref={ref} className={cn("min-w-0", footer != null && "flex flex-col", className)} {...props}>
        <CardContent size={size} className={cn(PT_BY_SIZE[size], footer != null && "flex flex-1 flex-col")}>
          <div className={cn("flex", ALIGN[align].row)}>
            <div className={cn("flex min-w-0 flex-col gap-tight", iconInLabel && "flex-1", ALIGN[align].col)}>
              {iconInLabel ? <div className={cn("flex w-full min-w-0 gap-tight", ALIGN[align].row)}>{labelEl}{iconEl}</div> : labelEl}
              <p
                className={cn("text-2xl font-bold", valueWrap === "truncate" ? "max-w-full truncate whitespace-nowrap" : "wrap-anywhere", numerals === "tabular" && "tabular-nums")}
                title={valueWrap === "truncate" && typeof value === "string" ? value : undefined}
              >
                {value}
              </p>
              {showDelta && resolved && (
                <p className={cn("flex items-center gap-tight text-sm", trunc && "min-w-0 max-w-full", ALIGN[align].inline)}>
                  <Badge variant={resolveTone(resolved, delta?.tone)} tone="soft" className={cn(trunc && "shrink-0 max-w-3/4")}>
                    {/* trunc: ONE line; the chip text truncates (title = full text). Otherwise today's wrapping. */}
                    {trunc ? <span className="block min-w-0 truncate" title={deltaText}>{deltaText}</span> : <>{resolved.glyph} {resolved.text}</>}
                  </Badge>
                  {delta?.label && (
                    <span className={cn("text-muted", trunc && "min-w-0 truncate")} title={trunc ? delta.label : undefined}>{delta.label}</span>
                  )}
                </p>
              )}
              {showDetail && (
                <p
                  className={cn(
                    "min-w-0 text-sm text-muted [&_b]:text-fg",
                    detailWrap === "truncate" ? "max-w-full truncate [&_b]:font-semibold" : "wrap-anywhere text-wrap-prose",
                  )}
                  title={detailWrap === "truncate" && typeof detail === "string" ? detail : undefined}
                >
                  {detail}
                </p>
              )}
              {sparkline && (
                <Sparkline
                  data={sparkline.data}
                  token={sparkline.token}
                  area={sparkline.area}
                  progress={sparkline.progress}
                  className="mt-tight"
                />
              )}
            </div>
            {!iconInLabel && iconEl}
          </div>
          {footer != null && <div className={cn("mt-auto min-w-0", FOOTER_PT[footerGap])}>{footer}</div>}
        </CardContent>
      </Card>
    );
  },
);
StatCard.displayName = "StatCard";

export { StatCard };
