import type { ShowcaseEntry } from "../../showcase/types";
import { FileDrop, fileDropVariants } from ".";

const entry: ShowcaseEntry = {
  title: "FileDrop",
  group: "inputs",
  description: "A drag-and-drop file target with click-to-browse, type/size validation and inline feedback.",
  demos: [
    {
      name: "Default",
      render: () => <div className="flex justify-center"><FileDrop className="max-w-sm" onDrop={(files) => console.log(files)} /></div>,
    },
    {
      name: "Sizes",
      render: () => (
        <div className="flex flex-col items-center gap-4">
          <FileDrop size="sm" className="w-full max-w-sm" onDrop={(files) => console.log(files)} />
          <FileDrop size="md" className="w-full max-w-sm" onDrop={(files) => console.log(files)} />
          <FileDrop size="lg" className="w-full max-w-sm" onDrop={(files) => console.log(files)} />
        </div>
      ),
    },
    {
      name: "States",
      description:
        "dragging / error / success are driven by the component's own drag + validation lifecycle; the exported fileDropVariants pins each one for review.",
      render: () => (
        <div className="flex flex-col items-center gap-4">
          <FileDrop className="w-full max-w-sm" />
          <FileDrop className={`w-full max-w-sm ${fileDropVariants({ state: "dragging" })}`} />
          <FileDrop className={`w-full max-w-sm ${fileDropVariants({ state: "error" })}`} />
          <FileDrop className={`w-full max-w-sm ${fileDropVariants({ state: "success" })}`} />
        </div>
      ),
    },
    {
      name: "Disabled",
      render: () => (
        <div className="flex justify-center">
          <FileDrop disabled className="max-w-sm" onDrop={(files) => console.log(files)} />
        </div>
      ),
    },
    {
      name: "Single image only",
      render: () => (
        <div className="flex justify-center">
        <FileDrop className="max-w-sm" multiple={false} accept="image/*" maxSize={5 * 1024 * 1024} onDrop={(files) => console.log(files)} />
        </div>
      ),
    },
    {
      name: "Custom strings",
      description: "label, hint, dragLabel and icon replace every visible string.",
      render: () => (
        <div className="flex justify-center">
          <FileDrop
            className="w-full max-w-sm"
            multiple={false}
            accept="image/*"
            label="Drop a cover image"
            hint="PNG or JPG, up to 5MB"
            dragLabel="Release to set the cover"
            successLabel="Cover updated"
            icon={<svg viewBox="0 0 24 24" className="size-8 fill-none stroke-current stroke-[1.5]" aria-hidden="true"><path d="M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4" /></svg>}
            onDrop={(files) => console.log(files)}
          />
        </div>
      ),
    },
    {
      name: "Translated errors",
      description: "typeErrorLabel, sizeErrorLabel and countErrorLabel word the three refusals.",
      render: () => (
        <div className="flex justify-center">
          <FileDrop
            className="w-full max-w-sm"
            multiple={false}
            accept="image/*"
            maxSize={1024 * 1024}
            label="Titelbild hier ablegen"
            hint="PNG oder JPG, bis 1 MB"
            typeErrorLabel={(file) => `Dateityp nicht erlaubt: ${file.name}`}
            sizeErrorLabel={(file, maxSize) => `Datei zu groß (max. ${maxSize / 1024 / 1024} MB): ${file.name}`}
            countErrorLabel="Nur eine Datei erlaubt"
          />
        </div>
      ),
    },
    {
      name: "Audio by extension",
      description: "accept=\"audio/*,.flac,.opus\" also takes .flac files the OS reports without a MIME type; rejects are reported via onReject.",
      render: () => (
        <div className="flex justify-center">
          <FileDrop className="w-full max-w-sm" accept="audio/*,.flac,.opus" onDrop={(files) => console.log(files)} onReject={(rejected) => console.log(rejected)} />
        </div>
      ),
    },
    {
      name: "Busy",
      description: "Disabled with a spinner, aria-busy, and ignores drops.",
      render: () => (
        <div className="flex justify-center">
          <FileDrop busy busyLabel="Importing 3 files..." className="w-full max-w-sm" onDrop={(files) => console.log(files)} />
        </div>
      ),
    },
    {
      name: "Controlled state",
      description: "state overrides the visual state; Infinity successDuration keeps success on screen.",
      render: () => (
        <div className="flex justify-center">
          <FileDrop state="success" successDuration={Infinity} className="w-full max-w-sm" />
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="flex flex-col items-center gap-4">
          <FileDrop
            size="sm"
            className="w-80"
            label="Drop the original, uncompressed, full-resolution master recording of the album here or click to browse your whole library"
            hint="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
          />
          <FileDrop size="sm" busy className="w-80" busyLabel="Importing" />
          <FileDrop size="sm" disabled className="w-80" />
        </div>
      ),
    },
  ],
};
export default entry;
