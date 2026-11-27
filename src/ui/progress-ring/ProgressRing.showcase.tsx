import type { ShowcaseEntry } from "../../showcase/types";
import { ProgressRing } from ".";
import { Button } from "../button";

const entry: ShowcaseEntry = {
  title: "ProgressRing",
  group: "feedback",
  description: "A compact determinate ring for inline status, sized to sit beside icon buttons in a list row.",
  demos: [
    {
      name: "Values",
      description: "0 draws only the track (queued); 100 closes the ring.",
      render: () => (
        <div className="flex items-center justify-center gap-4">
          <ProgressRing value={0} label="Queued" />
          <ProgressRing value={35} label="Rendering 35%" />
          <ProgressRing value={100} label="Ready" />
        </div>
      ),
    },
    {
      name: "Sizes",
      description: "xs 16px, sm 20px, md 24px.",
      render: () => (
        <div className="flex items-center justify-center gap-4">
          <ProgressRing size="xs" value={60} label="Extra small" />
          <ProgressRing size="sm" value={60} label="Small" />
          <ProgressRing size="md" value={60} label="Medium" />
        </div>
      ),
    },
    {
      name: "Variants",
      render: () => (
        <div className="flex items-center justify-center gap-4">
          <ProgressRing size="md" value={65} variant="default" label="Default" />
          <ProgressRing size="md" value={65} variant="muted" label="Muted, background work" />
          <ProgressRing size="md" value={65} variant="success" label="Success" />
          <ProgressRing size="md" value={65} variant="warning" label="Warning" />
          <ProgressRing size="md" value={65} variant="danger" label="Danger" />
        </div>
      ),
    },
    {
      name: "In a list row",
      render: () => (
        <div className="flex flex-col gap-2 max-w-xs mx-auto">
          <div className="flex items-center gap-inline">
            <span className="min-w-0 flex-1 truncate text-sm" title="Vocals only">Vocals only</span>
            <ProgressRing value={42} label="Rendering Vocals only" />
            <Button variant="ghost" size="icon-sm" aria-label="Preview Vocals only">
              <svg viewBox="0 0 12 12" className="size-3 fill-current" aria-hidden="true"><path d="M3 2l7 4-7 4z" /></svg>
            </Button>
          </div>
          <div className="flex items-center gap-inline">
            <span className="min-w-0 flex-1 truncate text-sm" title="Instrumental">Instrumental</span>
            <ProgressRing value={70} variant="muted" label="Rendering Instrumental in the background" />
            <Button variant="ghost" size="icon-sm" aria-label="Preview Instrumental">
              <svg viewBox="0 0 12 12" className="size-3 fill-current" aria-hidden="true"><path d="M3 2l7 4-7 4z" /></svg>
            </Button>
          </div>
          <div className="flex items-center gap-inline">
            <span className="min-w-0 flex-1 truncate text-sm" title="Acapella">Acapella</span>
            <ProgressRing value={0} aria-hidden="true" />
            <Button variant="ghost" size="icon-sm" aria-label="Preview Acapella" disabled>
              <svg viewBox="0 0 12 12" className="size-3 fill-current" aria-hidden="true"><path d="M3 2l7 4-7 4z" /></svg>
            </Button>
          </div>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "Zero, over-100 and negative values clamp; a long label inside a w-80 container.",
      render: () => (
        <div className="mx-auto flex flex-col gap-3 w-80">
          <div className="flex items-center gap-inline">
            <ProgressRing value={0} label="Zero" />
            <ProgressRing value={150} label="Over 100 clamps to full" />
            <ProgressRing value={-40} label="Negative clamps to empty" />
            <ProgressRing value={Number.NaN} label="Not a number" />
          </div>
          <div className="flex items-center gap-inline">
            <span
              className="min-w-0 flex-1 truncate text-sm"
              title="Rendering Aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
            >
              Rendering Aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
            </span>
            <ProgressRing value={55} variant="warning" label="Rendering a very long mix name" />
          </div>
        </div>
      ),
    },
  ],
};
export default entry;
