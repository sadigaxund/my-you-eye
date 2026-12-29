import type { ShowcaseEntry } from "../../showcase/types";
import { ProgressRing } from ".";
import { Button } from "../button";
import { Avatar } from "../avatar";

const entry: ShowcaseEntry = {
  title: "ProgressRing",
  group: "feedback",
  description: "A determinate ring: compact beside icon buttons, or large with text in its middle.",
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
      name: "Large with text",
      description: 'size="lg" (112px) with `center`; a free size is a className such as size-40.',
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-6">
          <ProgressRing
            value={62}
            size="lg"
            label="1 h 15 of 2 h, 3 rounds"
            center={<><b className="text-lg leading-tight">1 h 15</b><span className="text-xs text-muted">3 rounds</span></>}
          />
          <ProgressRing value={0} size="lg" label="Nothing yet today" center={<><b className="text-lg leading-tight">0 min</b><span className="text-xs text-muted">0 rounds</span></>} />
          <ProgressRing value={100} size="lg" variant="success" label="Daily goal reached" center={<b className="text-lg">Done</b>} />
          <ProgressRing value={78} className="size-40" label="Quota, 78% used" center={<><b className="text-2xl">78%</b><span className="text-xs text-muted">of 50 GB</span></>} />
          <ProgressRing value={45} size="lg" thickness="thin" label="45%" center="45%" />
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
      name: "Halo around a control",
      description: "Wraps its child with a ring outside it; the child's size and position do not change.",
      render: () => (
        <div className="flex items-center justify-center gap-6">
          <ProgressRing value={65} thickness="thin" label="Sleep timer, 65% left">
            <Button variant="ghost" size="icon" shape="round" aria-label="Sleep timer">
              <svg viewBox="0 0 16 16" className="size-4 fill-current" aria-hidden="true"><path d="M13.5 9.6A5.5 5.5 0 1 1 6.4 2.5a4.5 4.5 0 0 0 7.1 7.1z" /></svg>
            </Button>
          </ProgressRing>
          <ProgressRing value={40} thickness="thin" label="Download, 40% done">
            <Button variant="ghost" size="icon" shape="round" aria-label="Download">
              <svg viewBox="0 0 16 16" className="size-4 fill-current" aria-hidden="true"><path d="M7 2h2v6h3l-4 4-4-4h3z M3 13h10v1.5H3z" /></svg>
            </Button>
          </ProgressRing>
          <ProgressRing value={80} thickness="thin" label="Recording, 80% of the limit">
            <Button variant="ghost" size="icon" shape="round" aria-label="Record">
              <svg viewBox="0 0 12 12" className="size-3 fill-current" aria-hidden="true"><circle cx="6" cy="6" r="4" /></svg>
            </Button>
          </ProgressRing>
        </div>
      ),
    },
    {
      name: "Thin vs regular",
      render: () => (
        <div className="flex items-center justify-center gap-6">
          <ProgressRing value={60} size="md" thickness="thin" label="Thin" />
          <ProgressRing value={60} size="md" thickness="regular" label="Regular" />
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
      description: "Zero, over-100 and negative values clamp; long labels and centre text inside a w-80 container.",
      render: () => (
        <div className="mx-auto flex flex-col gap-3 w-80">
          <div className="flex items-center justify-center gap-inline">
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
          <div className="flex items-center justify-center gap-4">
            <ProgressRing
              value={33}
              label="Long centre text"
              center={<><b className="text-lg">Aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa</b><span className="text-xs text-muted">rounds completed this calendar week</span></>}
            />
            <ProgressRing value={0} size="lg" label="Empty ring" />
          </div>
          <div className="flex items-center justify-center gap-4">
            <ProgressRing value={150} thickness="thin">
              <Button variant="ghost" size="icon-sm" aria-label="Sleep timer, over 100 clamps to full">
                <svg viewBox="0 0 12 12" className="size-3 fill-current" aria-hidden="true"><circle cx="6" cy="6" r="4" /></svg>
              </Button>
            </ProgressRing>
            <ProgressRing value={0} thickness="thin" aria-label="Empty halo">
              <Avatar alt="Mira Okafor" fallback="MO" size="sm" />
            </ProgressRing>
          </div>
        </div>
      ),
    },
  ],
};
export default entry;
