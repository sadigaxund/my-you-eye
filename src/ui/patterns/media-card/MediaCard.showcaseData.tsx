// Sample art and icons shared by the MediaCard demos.
const cover = (a: string, b: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="40" height="40" fill="url(#g)"/></svg>`,
  )}`;
export const COVER_A = cover("#e0527a", "#3b2a8c");
export const COVER_B = cover("#2fb5a0", "#1d4e89");
export const COVER_C = cover("#f2a93b", "#b23a48");
export const LONG = "x".repeat(220);

export const PlayIcon = (
  <svg viewBox="0 0 16 16" fill="currentColor" className="size-4" aria-hidden="true">
    <path d="M4 2.5v11l9-5.5z" />
  </svg>
);

// The artwork fills the viewBox, so the mark's top and foot sit on the capitals and the baseline.
export const PinIcon = (
  <svg viewBox="0 0 16 17" fill="currentColor" className="text-primary">
    <path d="M0 0h16v3h-3v6l3 3H9v5H7v-5H0l3-3V3H0z" />
  </svg>
);
