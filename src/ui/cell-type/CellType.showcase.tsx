import type { ShowcaseEntry } from "../../showcase/types";
import type { ReactNode } from "react";
import { CellType } from ".";
import { cn } from "../../lib/cn";

const HTML_RICH =
  '<p>Invoice for <b>Acme Corp</b> &mdash; see the <a href="https://example.com">portal</a>.</p>';

// Deliberately hostile, so the demo PROVES the sanitiser rather than
// asserting it: a javascript: href, an onerror image, an inline script and a
// style tag. Expand the cell — the paragraph and the safe link survive, the
// hostile link loses its href entirely, and nothing else renders or runs.
const HTML_HOSTILE =
  '<p>Rich <b>text</b> from a CMS.</p>' +
  '<p><a href="https://example.com">safe link</a> &middot; ' +
  '<a href="javascript:alert(document.cookie)">hostile link</a></p>' +
  '<img src=x onerror="alert(1)">' +
  '<script>alert(2)</' + 'script>' +
  '<style>body{display:none}</' + 'style>' +
  '<table><tr><th>key</th><td>value</td></tr></table>';

function TableGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="table"
      className={cn(
        "grid w-full grid-cols-[180px_minmax(0,1fr)] text-sm",
        "[&>[role=row]:not(:first-of-type)>[role=columnheader]]:border-t [&>[role=row]:not(:first-of-type)>[role=columnheader]]:border-border",
        "[&>[role=row]:not(:first-of-type)>[role=cell]]:border-t [&>[role=row]:not(:first-of-type)>[role=cell]]:border-border",
        className,
      )}
    >
      {children}
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "CellType",
  group: "data",
  demos: [
    {
      name: "Data Types",
      render: () => (
        <TableGrid>
          <div role="row" className="contents">
            <div role="columnheader" className="p-3 min-w-0 font-medium text-muted whitespace-nowrap">Column</div>
            <div role="columnheader" className="p-3 min-w-0 font-medium text-muted">Value</div>
          </div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Text</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="text" value="Hello world" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Boolean true</div><div role="cell" className="p-3 min-w-0"><CellType type="boolean" value={true} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Boolean false</div><div role="cell" className="p-3 min-w-0"><CellType type="boolean" value={false} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Email</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="email" value="user@example.com" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">URL</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="url" value="https://example.com/path/abc123" replacements={[{ pattern: "https://example.com/path/abc123", label: "example.com/path" }]} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">URL as label</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="url" value="https://api.example.com/v2/docs?ref=abc" replacements={[{ pattern: "https://api.example.com/v2/docs?ref=abc", label: "API Docs →" }]} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">JSON</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="json" value={{ name: "Project X", count: 42, active: true, score: 98.5, url: "https://example.com", tags: ["frontend", "api", "docs", "admin", "editor", "viewer"], description: "Main application configuration with all feature flags and environment settings", metadata: { author: "team-core", createdAt: "2026-01-15", version: "2.4.1", environment: "production", region: "us-east-1", updatedAt: "2026-06-30" }, config: { timeout: 5000, retries: 3, flags: { cache: true, debug: false, logging: "verbose", maxConnections: 100, enableTls: true, allowedOrigins: ["*"], rateLimit: { requests: 1000, window: 60 } } } }} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Tree</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="tree" value={{ name: "Project X", active: true, score: 98.5, url: "https://example.com", description: "Main application configuration with all feature flags", tags: ["frontend", "api", "docs"], config: { timeout: 5000, retries: 3, flags: { cache: true, debug: false } }, metadata: { author: "team-core", createdAt: "2026-01-15", version: "2.4.1" } }} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">List</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="array" value={["frontend", "api", "docs", "admin", "editor", "viewer"]} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Null</div><div role="cell" className="p-3 min-w-0"><CellType type="null" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Badge</div><div role="cell" className="p-3 min-w-0"><CellType type="badge" value="Active" badgeVariant="success" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Status</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="status" value="Running" statusVariant="info" statusPulse /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Image</div><div role="cell" className="p-3 min-w-0"><CellType type="image" value="https://picsum.photos/seed/cv/80/80" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Audio</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="audio" value="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" /></div></div>
        </TableGrid>
      ),
    },
    {
      name: "New data types",
      description: "sparkline, tags, code, color, hash/uuid, user, progress, secret, markdown and html cells, each reusing the component that already does the job (Sparkline, Badge, CodeBlock's highlighter, Avatar, Progress, Markdown); hash/uuid is middle-truncated monospace and secret stays masked until you click it. Markdown link targets are scheme-checked and html goes through DOMPurify on both render paths, so the hostile-input row's javascript: link, onerror image, script tag and style tag are all stripped before anything reaches the DOM.",
      render: () => (
        <TableGrid>
          <div role="row" className="contents">
            <div role="columnheader" className="p-3 min-w-0 font-medium text-muted whitespace-nowrap">Type</div>
            <div role="columnheader" className="p-3 min-w-0 font-medium text-muted">Value</div>
          </div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Sparkline</div><div role="cell" className="p-3 min-w-0"><CellType type="sparkline" value={[4, 7, 5, 9, 12, 10, 15, 13, 18, 22, 19, 25]} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Tags</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="tags" value={["frontend", "api", "docs"]} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Code</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="code" value={"SELECT * FROM users\nWHERE active = true"} codeLanguage="sql" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Color</div><div role="cell" className="p-3 min-w-0"><CellType type="color" value="#6366f1" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Hash / UUID</div><div role="cell" className="p-3 min-w-0"><CellType type="hash" value="a1b2c3d4e5f678901234567890abcdef12345678" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">User</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="user" value="Jordan Ellis" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">User (with photo)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="user" value="Sam Rivera" avatarSrc="https://picsum.photos/seed/user/64/64" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Progress</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="progress" value={68} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Secret</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="secret" value="sk_live_51H8x9fJ2mN3qR7vT" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Markdown</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="markdown" value={"Ships with **bold**, *italic*, `inline code`, and [links](https://example.com)."} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Markdown (multi-block)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="markdown" value={"# Release notes\n\n- Fixed the **login** bug\n- Added `dark mode`\n\nSee the [changelog](https://example.com) for details, and note that a [hostile link](javascript:alert(1)) is rendered inert."} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">HTML</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="html" value={HTML_RICH} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">HTML (hostile input)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="html" value={HTML_HOSTILE} /></div></div>
        </TableGrid>
      ),
    },
    {
      name: "Numeric types",
      render: () => (
        <TableGrid>
          <div role="row" className="contents">
            <div role="columnheader" className="p-3 min-w-0 font-medium text-muted whitespace-nowrap">Type</div>
            <div role="columnheader" className="p-3 min-w-0 font-medium text-muted">Value</div>
          </div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Number</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="number" value={1234567.89} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Percentage</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="percentage" value={0.123} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Bytes (human)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="bytes" value={2048} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Bytes (human, large)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="bytes" value={1073741824} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Bytes (forced MB)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="bytes" value={5368709120} displayUnit="MB" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Duration</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="duration" value={3661} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Duration (seconds)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="duration" value={45} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Date (Human)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="date-human" value="2026-06-01" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Date (Human - now)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="date-human" value={new Date().toISOString()} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Date (System)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="date-system" value="2026-07-17" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Date (System - custom)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="date-system" value="2026-07-17" dateFormat={{ weekday: "long", year: "numeric", month: "long", day: "numeric" }} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">DateTime TZ</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="datetime-tz" value="2026-07-17T12:00:00Z" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Currency</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="currency" value={1234.56} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Currency (compact)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="currency" value={1234567.89} compact /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Currency (EUR)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="currency" value={99.95} currency="EUR" /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Number (4 decimals)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="number" value={1234.5678} fractionDigits={4} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Percentage (3 decimals)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="percentage" value={0.12345} fractionDigits={3} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Signed</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="signed" value={42.5} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Signed negative</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="signed" value={-17.3} /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Number (compact)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="number" value={1234567} compact /></div></div>
          <div role="row" className="contents"><div role="cell" className="p-3 min-w-0 whitespace-nowrap">Bytes (compact)</div><div role="cell" className="p-3 min-w-0 [&>*]:w-full"><CellType type="bytes" value={1073741824} compact /></div></div>
        </TableGrid>
      ),
    },
    {
      name: "Column alignment",
      description: "Several rows of the same numeric or date type stacked in a fixed-width column, where tabular-nums plus a structural number/unit (or date/time/zone) split line the constant-width parts up in pure CSS without measuring anything.",
      render: () => (
        <div className="flex flex-wrap justify-center gap-8">
          <div className="flex flex-col gap-1 w-24">
            <div className="text-xs font-medium text-muted mb-1">Percentage</div>
            <CellType type="percentage" value={0.4} />
            <CellType type="percentage" value={0.123} />
            <CellType type="percentage" value={0.98} />
            <CellType type="percentage" value={0.05} />
          </div>
          <div className="flex flex-col gap-1 w-28">
            <div className="text-xs font-medium text-muted mb-1">Bytes</div>
            <CellType type="bytes" value={2048} />
            <CellType type="bytes" value={1073741824} />
            <CellType type="bytes" value={512} />
            <CellType type="bytes" value={9876543} />
          </div>
          <div className="flex flex-col gap-1 w-32">
            <div className="text-xs font-medium text-muted mb-1">Currency</div>
            <CellType type="currency" value={1234.56} />
            <CellType type="currency" value={9.5} />
            <CellType type="currency" value={102345.1} />
          </div>
          <div className="flex flex-col gap-1 w-28">
            <div className="text-xs font-medium text-muted mb-1">Duration</div>
            <CellType type="duration" value={3661} />
            <CellType type="duration" value={45} />
            <CellType type="duration" value={7325} />
          </div>
          <div className="flex flex-col gap-1 w-48">
            <div className="text-xs font-medium text-muted mb-1">DateTime TZ</div>
            <CellType type="datetime-tz" value="2026-07-17T12:00:00Z" />
            <CellType type="datetime-tz" value="2026-11-03T09:05:00Z" />
            <CellType type="datetime-tz" value="2026-01-05T23:45:00Z" />
          </div>
        </div>
      ),
    },
    {
      name: "Translated words",
      description: "labels words the chips, buttons and preview that CellType adds itself.",
      render: () => (
        <div className="mx-auto flex max-w-xs flex-col gap-2">
          <CellType type="array" value={["eins", "zwei"]} labels={{ items: (n) => `${n} Einträge`, list: (n) => `Liste (${n})` }} />
          <CellType type="secret" value="sk-live-4242" labels={{ reveal: "Anzeigen", hide: "Verbergen" }} />
        </div>
      ),
    },
    {
      name: "Refused link",
      description: "A url outside http, https, mailto, tel and relative paths is plain text.",
      render: () => (
        <div className="mx-auto flex max-w-xs flex-col gap-2">
          <CellType type="url" value="https://example.com/docs" />
          <CellType type="url" value="javascript:alert(1)" />
        </div>
      ),
    },
  ],
};
export default entry;
