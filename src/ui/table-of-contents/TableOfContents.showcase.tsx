import { useRef } from "react";
import type { MouseEvent } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Markdown, markdownHeadings } from "../markdown";
import { TableOfContents } from ".";

const guide = `## Requirements

A machine with two gigabytes of memory and a recent browser. Nothing else has to be set up first.

## Install

Download the archive, unpack it and run the installer. It asks where to put the data and offers a sensible default.

The installer can be run again at any time; it keeps your settings and only replaces the program files.

### From a package

Most distributions carry it. Use their package manager and skip the download.

### From source

Clone the repository, install the dependencies and build. A first build takes a few minutes.

## Configure

Every setting has a default, so an empty file is a working configuration. Change one value at a time and restart.

The log names each setting it read, which is the quickest way to find a typo.

## Upgrade

Stop the service, run the installer for the new version and start it again.

The first start after an upgrade converts old data. Leave it running until the log says it is done.

Keep the previous installer until you have checked that everything still works.

## Uninstall

Remove the program folder. Your data stays where you put it.

Delete the data folder as well if you do not plan to come back.`;

const headings = markdownHeadings(guide, { prefix: "guide-" });

/** The showcase routes on the URL hash, so the demo scrolls its own box instead of following the link. */
function Guide() {
  const box = useRef<HTMLDivElement>(null);
  const jump = (event: MouseEvent) => {
    const link = (event.target as Element).closest("a");
    const section = link && document.getElementById(link.hash.slice(1));
    if (!section || !box.current) return;
    event.preventDefault();
    box.current.scrollTop += section.getBoundingClientRect().top - box.current.getBoundingClientRect().top - 16;
  };
  return (
    <div className="flex gap-6">
      <TableOfContents headings={headings} root={box} offset={40} className="w-44 shrink-0" onClick={jump} />
      <div ref={box} className="h-64 min-w-0 flex-1 overflow-auto pe-3">
        <Markdown content={guide} headingIds="guide-" />
      </div>
    </div>
  );
}

const stress = [
  { id: "stress-a", text: "x".repeat(220), level: 1 },
  { id: "stress-b", text: "A heading as long as a sentence, because generated documentation sometimes has exactly those and nobody edits them", level: 2 },
  { id: "stress-c", text: "Third level", level: 3 },
  { id: "stress-d", text: "Sixth level, indented no further than the fourth", level: 6 },
];

const entry: ShowcaseEntry = {
  title: "TableOfContents",
  group: "navigation",
  description: "Contents list with a scroll spy, over NavList. useScrollSpy is the hook behind it.",
  demos: [
    {
      name: "Scroll spy",
      description: "Scroll the text: the section being read is marked, the last one at the end.",
      render: () => <Guide />,
    },
    {
      name: "Stress",
      description: "A 220-character title, deep levels and an empty list, in 20rem.",
      render: () => (
        <div className="w-80">
          <TableOfContents headings={stress} aria-label="Long titles" />
          <TableOfContents headings={[]} />
        </div>
      ),
    },
  ],
};
export default entry;
