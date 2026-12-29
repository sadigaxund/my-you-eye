import type { ShowcaseEntry } from "../../showcase/types";
import { Image } from ".";

const NOTE = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-1/3" aria-hidden="true">
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </svg>
);
const LONG = "x".repeat(220);

const SRC = "https://picsum.photos/seed/uikit/400/300";

const PREVIEW = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 30"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fb5a0"/><stop offset="1" stop-color="#1d4e89"/></linearGradient></defs><rect width="40" height="30" fill="url(#g)"/></svg>',
)}`;

const entry: ShowcaseEntry = {
  title: "Image",
  group: "display",
  parent: "Media",
  demos: [
    {
      name: "Fit modes",
      render: () => (
        <div className="flex flex-wrap justify-center gap-3">
          {(["cover", "contain", "fill", "none"] as const).map((fit) => (
            <div key={fit} className="flex flex-col gap-1.5 items-center">
              <Image src={SRC} fit={fit} className="size-24 border border-border" />
              <span className="text-xs text-muted">{fit}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      name: "Border radius",
      render: () => (
        <div className="flex flex-wrap justify-center items-start gap-4">
          {(["none", "sm", "md", "lg", "full"] as const).map((r) => (
            <div key={r} className="flex flex-col gap-1.5 items-center">
              <Image src={SRC} radius={r} className="size-20" />
              <span className="text-xs text-muted">{r}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      name: "Aspect ratio",
      render: () => (
        <div className="flex flex-wrap justify-center items-start gap-4">
          {(["square", "video", "wide", "tall"] as const).map((a) => (
            <div key={a} className="flex flex-col gap-1.5 items-center">
              <Image src={SRC} aspect={a} className="w-24" />
              <span className="text-xs text-muted">{a}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      name: "Styles",
      render: () => (
        <div className="flex flex-wrap justify-center items-start gap-4">
          <div className="flex flex-col gap-1.5 items-center">
            <Image src={SRC} className="size-20" />
            <span className="text-xs text-muted">Default</span>
          </div>
          <div className="flex flex-col gap-1.5 items-center">
            <Image src={SRC} bordered className="size-20" />
            <span className="text-xs text-muted">Bordered</span>
          </div>
          <div className="flex flex-col gap-1.5 items-center">
            <Image src={SRC} shadowed className="size-20" />
            <span className="text-xs text-muted">Shadowed</span>
          </div>
          <div className="flex flex-col gap-1.5 items-center">
            <Image src={SRC} radius="full" bordered shadowed className="size-20" />
            <span className="text-xs text-muted">Full combo</span>
          </div>
        </div>
      ),
    },
    {
      name: "With caption",
      render: () => (
        <div className="flex flex-wrap justify-center gap-4">
          <Image src="https://picsum.photos/seed/cap1/300/200" radius="md" caption="A scenic mountain view" className="w-48" />
          <Image src="https://picsum.photos/seed/cap2/300/200" radius="lg" bordered shadowed caption="City skyline at dusk" className="w-48" />
        </div>
      ),
    },
    {
      name: "Fallback",
      description: "Empty or broken src shows the fallback in the same box; a new src is retried.",
      render: () => (
        <div className="flex flex-wrap items-start justify-center gap-4">
          <div className="flex flex-col items-center gap-1.5">
            <Image src={SRC} aspect="square" className="size-20" fallback={NOTE} />
            <span className="text-xs text-muted">Loads</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Image src="" aspect="square" className="size-20" fallback={NOTE} />
            <span className="text-xs text-muted">Empty src</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Image src="covers/missing-404.png" aspect="square" className="size-20" fallback={NOTE} />
            <span className="text-xs text-muted">Broken src</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Image src="covers/missing-404.png" aspect="square" radius="full" className="size-20" fallback={NOTE} />
            <span className="text-xs text-muted">Circle</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Image src="covers/missing-404.png" alt="Album cover" aspect="square" className="size-20" fallback={NOTE} />
            <span className="text-xs text-muted">With alt (role=img)</span>
          </div>
        </div>
      ),
    },
    {
      name: "No broken icon",
      description: "The img stays invisible until it loads: a 404 shows nothing (no browser icon), then the fallback if there is one.",
      render: () => (
        <div className="flex flex-wrap items-start justify-center gap-4">
          <div className="flex flex-col items-center gap-1.5">
            <Image src={SRC} aspect="square" className="size-20" />
            <span className="text-xs text-muted">Loads</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Image src="covers/missing-404.png" aspect="square" className="size-20" />
            <span className="text-xs text-muted">404, no fallback</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Image src="covers/missing-404.png" aspect="square" className="size-20" fallback={NOTE} />
            <span className="text-xs text-muted">404, fallback</span>
          </div>
        </div>
      ),
    },
    {
      name: "previewSrc",
      description: "A small version shows once it is known to exist, gives way to the whole picture, and stays when that one fails.",
      render: () => (
        <div className="flex flex-wrap items-start justify-center gap-4">
          <div className="flex flex-col items-center gap-1.5">
            <Image src={SRC} previewSrc={PREVIEW} aspect="square" className="size-32" />
            <span className="text-xs text-muted">Loads</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Image src="covers/missing-404.png" previewSrc={PREVIEW} aspect="square" className="size-32" fallback={NOTE} />
            <span className="text-xs text-muted">404, preview stays</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Image src="covers/missing-404.png" previewSrc="covers/missing-small-404.png" aspect="square" className="size-32" fallback={NOTE} />
            <span className="text-xs text-muted">Both fail, fallback</span>
          </div>
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="flex w-80 flex-col gap-3">
          <Image
            src="covers/missing-404.png"
            aspect="video"
            className="w-full"
            fallback={<span className="max-w-full truncate px-2 text-xs" title={LONG}>{LONG}</span>}
          />
          <Image src="" aspect="square" caption={"A very long caption without any break opportunity " + LONG} className="size-24" fallback={NOTE} />
          <Image src="covers/missing-404.png" aspect="square" className="size-12" fallback={NOTE} />
          <Image src="covers/missing-404.png" aspect="square" className="size-12" />
        </div>
      ),
    },
  ],
};
export default entry;
