import type { ShowcaseEntry } from "../../../showcase/types";
import { MediaCard } from "../media-card";
import { MediaGrid } from ".";

const cover = (a: string, b: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="40" height="40" fill="url(#g)"/></svg>`,
  )}`;
const COVER_A = cover("#e0527a", "#3b2a8c");
const COVER_B = cover("#2fb5a0", "#1d4e89");
const LONG = "x".repeat(220);

const entry: ShowcaseEntry = {
  title: "MediaGrid",
  group: "display",
  parent: "MediaGrid",
  description: "Responsive auto-fill grid for cover tiles, with an empty state.",
  demos: [
    {
      name: "Default",
      render: () => (
        <MediaGrid>
          <MediaCard title="Hurry Up, We're Dreaming" subtitle="M83" cover={COVER_A} onSelect={() => {}} />
          <MediaCard title="xx" subtitle="The xx" cover={COVER_B} onSelect={() => {}} />
          <MediaCard title="Drukqs" subtitle="Aphex Twin" cover={COVER_A} onSelect={() => {}} />
        </MediaGrid>
      ),
    },
    {
      name: "Min card width",
      render: () => (
        <MediaGrid minCardWidth="12rem">
          <MediaCard title="Hurry Up, We're Dreaming" subtitle="M83" cover={COVER_A} onSelect={() => {}} />
          <MediaCard title="xx" subtitle="The xx" cover={COVER_B} onSelect={() => {}} />
          <MediaCard title="Drukqs" subtitle="Aphex Twin" cover={COVER_A} onSelect={() => {}} />
        </MediaGrid>
      ),
    },
    {
      name: "Empty",
      render: () => <MediaGrid empty={<p className="py-6 text-center text-sm text-muted">No albums in your library yet.</p>} />,
    },
    {
      name: "Stress",
      render: () => (
        <div className="w-80">
          <MediaGrid minCardWidth="30rem">
            <MediaCard title={LONG} subtitle={LONG} cover={COVER_A} onSelect={() => {}} />
          </MediaGrid>
        </div>
      ),
    },
  ],
};
export default entry;
