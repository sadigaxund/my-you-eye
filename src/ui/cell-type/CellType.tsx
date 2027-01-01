import { cn } from "../../lib/cn";
import { safeHref } from "../../lib/safe-href";
import { Badge } from "../badge";
import { StatusDot } from "../status-dot";
import type { StatusDotProps } from "../status-dot";
import type { BadgeProps } from "../badge";
import { DateHumanDisplay, DateSystemDisplay, DateTimeTzDisplay } from "./CellType.date-displays";
import {
  NumberDisplay, PercentageDisplay, BytesDisplay, DurationDisplay,
  CurrencyDisplay, SignedDisplay,
} from "./CellType.numeric-displays";
import { JsonDisplay, TreeDisplay } from "./CellType.complex-displays";
import { ArrayDisplay } from "./CellType.array-display";
import { MarkdownDisplay } from "./CellType.markdown-display";
import { HtmlDisplay } from "./CellType.html-display";
import {
  SparklineDisplay, TagsDisplay, CodeDisplay, ColorDisplay,
  HashDisplay, UserDisplay, ProgressCellDisplay, SecretDisplay,
} from "./CellType.misc-displays";
import { LinkCellValue, GoToIcon, MailIcon } from "./CellType.link-display";
import { ImageDisplay } from "./CellType.image-display";
import { AudioDisplay } from "./CellType.audio-display";
import { TruncatedCellValue } from "./CellType.text-display";
import { CELL_LABELS } from "./CellType.labels";
import type { CellTypeLabels } from "./CellType.labels";

export type CellValueType =
  | "text" | "boolean" | "email" | "url" | "json" | "null" | "badge" | "status"
  | "number" | "percentage" | "date-human" | "date-system" | "datetime-tz"
  | "bytes" | "duration" | "currency" | "signed" | "array"
  | "image" | "audio" | "tree"
  | "sparkline" | "tags" | "code" | "color" | "hash" | "user" | "progress" | "secret"
  | "markdown" | "html";

export type UrlReplacement = { pattern: string | RegExp; label: string };

export interface CellTypeProps {
  /** How `value` is read and drawn; default "text". */
  type?: CellValueType;
  /** Raw value; `null` or `undefined` shows a dash whatever the type. */
  value?: unknown;
  /** Colour of a "badge" cell; default "neutral". */
  badgeVariant?: BadgeProps["variant"];
  /** Fill style of a "badge" cell; default "solid". */
  badgeStyle?: BadgeProps["tone"];
  /** Dot colour of a "status" cell; default "neutral". */
  statusVariant?: StatusDotProps["variant"];
  /** Pulse the dot of a "status" cell. */
  statusPulse?: boolean;
  /** Patterns that change how "url" and "tree" values are displayed, not where links go. */
  replacements?: UrlReplacement[];
  /** `Intl` options for "date-system" cells; default year, short month, day. */
  dateFormat?: Intl.DateTimeFormatOptions;
  /** Denser form of "number", "currency" and "bytes" values, and a smaller "image" thumbnail. */
  compact?: boolean;
  /** Fraction digits (0-20). Controls minimumFractionDigits and maximumFractionDigits. */
  fractionDigits?: number;
  /** ISO 4217 currency code for "currency" type (default "USD"). */
  currency?: string;
  /** Force a byte unit (e.g. "GB"). Overrides auto-scaling for "bytes" type. */
  displayUnit?: string;
  /** Highlight language for "code" type (e.g. "ts", "sql"). Omit for a
   * plain, unhighlighted snippet. */
  codeLanguage?: string;
  /** Optional photo URL for "user" type — falls back to initials (Avatar's
   * own fallback behavior) when omitted. */
  avatarSrc?: string;
  /** Words to show and read in place of the English ones. */
  labels?: CellTypeLabels;
}

function BooleanDisplay({ value }: { value: unknown }) {
  const t = Boolean(value);
  return (
    <span className={cn("inline-flex items-center", t ? "text-success" : "text-muted")}>
      <svg viewBox="0 0 12 12" className="size-icon fill-current">
        {t ? <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" fill="none" />
          : <path d="M2 2l8 8M10 2L2 10" stroke="currentColor" strokeWidth="1.5" fill="none" />}
      </svg>
    </span>
  );
}

function applyReplacements(str: string, replacements?: UrlReplacement[]) {
  if (!replacements) return str;
  let r = str;
  for (const x of replacements) r = r.replaceAll(x.pattern, x.label);
  return r;
}

export function CellType({
  type = "text", value, badgeVariant, badgeStyle, statusVariant, statusPulse, replacements, dateFormat, compact,
  fractionDigits, currency, displayUnit, codeLanguage, avatarSrc, labels,
}: CellTypeProps) {
  const words = labels ? { ...CELL_LABELS, ...labels } : CELL_LABELS;
  if (value === null || value === undefined || type === "null") return <span className="text-muted">—</span>;
  switch (type) {
    case "boolean": return <BooleanDisplay value={value} />;
    case "email": return <LinkCellValue href={`mailto:${String(value)}`} label={String(value)} icon={<MailIcon />} />;
    case "url": return <LinkCellValue href={safeHref(String(value))} label={applyReplacements(String(value), replacements)} icon={<GoToIcon />} external />;
    case "json": return <JsonDisplay value={value} labels={words} />;
    // max-w-none: a DataTable cell is `table-fixed` + `overflow-hidden`, so the
    // cell (not the badge) is the containment boundary. Badge's own max-w-full
    // would clamp the label to the cell's content box and wrap a one-word
    // label ("Viewer") mid-word in a narrow `width: "xs"` column; sized to its
    // label it overflows a few px into the cell padding instead, as it did
    // before Badge gained its guard.
    case "badge": return <Badge variant={badgeVariant ?? "neutral"} tone={badgeStyle ?? "solid"} className="max-w-none">{String(value)}</Badge>;
    case "status": return <span className="inline-flex items-center gap-1.5 min-w-0 w-full"><StatusDot variant={statusVariant ?? "neutral"} size="sm" pulse={statusPulse} /><TruncatedCellValue value={String(value)} /></span>;
    case "number": return <NumberDisplay value={value} compact={compact} fractionDigits={fractionDigits} />;
    case "percentage": return <PercentageDisplay value={value} fractionDigits={fractionDigits} />;
    case "date-human": return <DateHumanDisplay value={value} words={words.relativeTime} />;
    case "date-system": return <DateSystemDisplay value={value} dateFormat={dateFormat} />;
    case "datetime-tz": return <DateTimeTzDisplay value={value} words={words.relativeTime} />;
    case "bytes": return <BytesDisplay value={value} compact={compact} displayUnit={displayUnit} />;
    case "duration": return <DurationDisplay value={value} />;
    case "currency": return <CurrencyDisplay value={value} compact={compact} fractionDigits={fractionDigits} currency={currency} />;
    case "signed": return <SignedDisplay value={value} />;
    case "image": return <ImageDisplay value={value} compact={compact} labels={words} />;
    case "audio": return <AudioDisplay value={value} labels={words} />;
    case "array": return <ArrayDisplay value={value} labels={words} />;
    case "tree": return <TreeDisplay value={value} replacements={replacements} labels={words} />;
    case "sparkline": return <SparklineDisplay value={value} />;
    case "tags": return <TagsDisplay value={value} />;
    case "code": return <CodeDisplay value={value} language={codeLanguage} copyLabels={words.codeBlock} />;
    case "color": return <ColorDisplay value={value} />;
    case "hash": return <HashDisplay value={value} />;
    case "user": return <UserDisplay value={value} avatarSrc={avatarSrc} />;
    case "progress": return <ProgressCellDisplay value={value} />;
    case "secret": return <SecretDisplay value={value} labels={words} />;
    case "markdown": return <MarkdownDisplay value={value} copyLabels={words.codeBlock} />;
    case "html": return <HtmlDisplay value={value} />;
    default: return <TruncatedCellValue value={String(value)} />;
  }
}
