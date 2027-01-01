import type { ReactNode } from "react";

export function GoToIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-icon-sm shrink-0 fill-current opacity-dim">
      <path d="M2 2h3v1H3v6h6V7h1v3H2V2zm4 0h4v4H9V4.5L6.5 7 6 6.5 8.5 4H6V2z" />
    </svg>
  );
}

export function MailIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-icon-sm shrink-0 fill-none stroke-current opacity-dim" strokeWidth="1.1">
      <rect x="1.5" y="2.5" width="9" height="7" rx="0.75" />
      <path d="M1.75 3.25 6 6.25l4.25-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Shared by "url" and "email": both are an anchor with a truncated label
// and a small trailing action glyph — the "go to"/"mail me" icon. One
// component with an icon slot instead of two near-identical hand-rolled
// `<a>` tags, per the owner's ask to reuse the URL type's mechanism rather
// than parallel it for Email.
export function LinkCellValue({ href, label, icon, external }: { href: string | undefined; label: string; icon: ReactNode; external?: boolean }) {
  // An address the policy refuses (safe-href) is shown as plain text: no link, colour or glyph.
  if (href === undefined) {
    return (
      <span className="inline-flex items-center min-w-0 w-full">
        <span dir="ltr" className="truncate">{label}</span>
      </span>
    );
  }
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="inline-flex items-center gap-tight text-primary hover:underline min-w-0 w-full"
    >
      {/* Force LTR: this span is a block container (flex item), so text-overflow
          follows its own direction. Under an RTL document, an inherited rtl
          direction would clip the leading part of the email/URL instead of
          ellipsizing the end (e.g. "john.doe@exam…"). */}
      <span dir="ltr" className="truncate">{label}</span>
      {icon}
    </a>
  );
}
