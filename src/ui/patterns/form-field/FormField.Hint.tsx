import type { ReactNode } from "react";
import { cn } from "../../../lib/cn";

interface FormFieldHintProps {
  id: string;
  tone: "muted" | "warning";
  icon?: ReactNode;
  children: ReactNode;
}

const WarningIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 2.5 14.5 13.5h-13zM8 6.5v3M8 11.5v.01" />
  </svg>
);

/** The line under a FormField's control. A string stays a `<p>`; anything else may hold block elements, so it is
 * a `<div>`. With an icon (or the warning tone, whose colour must not be the only sign) the icon stands beside
 * the first line and the text wraps in its own column. */
export function FormFieldHint({ id, tone, icon, children }: FormFieldHintProps) {
  const warning = tone === "warning";
  const mark = icon ?? (warning ? <WarningIcon /> : null);
  const Tag = typeof children === "string" || typeof children === "number" ? "p" : "div";
  const color = warning ? "text-warning-text" : "text-muted";
  if (mark == null || mark === false) return <Tag id={id} className={cn("text-xs", color, Tag === "div" && "min-w-0 wrap-anywhere")}>{children}</Tag>;
  return (
    <Tag id={id} className={cn("flex items-start gap-1 text-xs", color)}>
      <span aria-hidden="true" className="flex h-4 shrink-0 items-center [&>svg]:size-3.5">{mark}</span>
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </Tag>
  );
}
