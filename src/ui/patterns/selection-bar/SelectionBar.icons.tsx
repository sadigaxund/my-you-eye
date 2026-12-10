import type { ReactNode } from "react";

// Sample glyphs for the showcase demos only (not exported from the folder index).
const svg = (d: string): ReactNode => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const AddIcon = svg("M8 3v10M3 8h10");
export const DownloadIcon = svg("M8 2v8M4.5 7 8 10.5 11.5 7M3 13h10");
export const ShareIcon = svg("M8 10V2M5 4.5 8 2l3 2.5M3 8v5h10V8");
export const TrashIcon = svg("M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5");
export const HeartIcon = svg("M8 13.5S2 9.8 2 5.8A3 3 0 0 1 8 4.6a3 3 0 0 1 6 1.2c0 4-6 7.7-6 7.7z");
export const QueueIcon = svg("M2.5 4h8M2.5 8h8M2.5 12h4M12 9.5v4M10 11.5h4");
export const SelectAllIcon = svg("M2.5 8.5 5 11l4-5M7 11l1 1 5.5-6.5");
export const CrossIcon = svg("M3.5 3.5l9 9M12.5 3.5l-9 9");
export const EllipsisIcon = svg("M3 8h.01M8 8h.01M13 8h.01");
