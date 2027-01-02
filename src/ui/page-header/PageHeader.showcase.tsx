import type { ShowcaseEntry } from "../../showcase/types";
import { Button } from "../button";
import { Input } from "../input";
import { PageHeader } from ".";

const Back = () => (
  <Button variant="ghost" size="icon-sm" touch aria-label="Back">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4 rtl:-scale-x-100">
      <path d="m15 18-6-6 6-6" />
    </svg>
  </Button>
);

const Notes = () => (
  <div className="flex flex-col gap-panel p-panel text-sm text-muted">
    <p>Gapless playback between tracks of one album.</p>
    <p>Cover art is cached for a week instead of a day.</p>
    <p>The queue keeps its order after a restart.</p>
    <p>Search finds tracks by the year they were added.</p>
    <p>Playlists can be exported as plain text files.</p>
    <p>Folders with more than a thousand tracks open at once.</p>
  </div>
);

const entry: ShowcaseEntry = {
  title: "PageHeader",
  group: "navigation",
  description: "The bar at the top of a page: sticky, solid in every theme, clear of a phone's notch.",
  demos: [
    {
      name: "Over scrolling content",
      description: "First child of what scrolls. Scroll the box: nothing shows through.",
      render: () => (
        <div className="mx-auto h-56 max-w-2xl overflow-auto rounded-ui border border-border">
          <PageHeader title="Release notes" leading={<Back />} actions={<Button size="sm">Subscribe</Button>} />
          <Notes />
        </div>
      ),
    },
    {
      name: "Description and search",
      description: "children stand between the title and the actions.",
      render: () => (
        <div className="mx-auto h-56 max-w-2xl overflow-auto rounded-ui border border-border">
          <PageHeader
            title="Library"
            description="2,341 tracks, 18 playlists"
            actions={
              <>
                <Button variant="ghost" size="sm">Import</Button>
                <Button size="sm">New playlist</Button>
              </>
            }
          >
            <Input size="sm" type="search" aria-label="Search the library" placeholder="Search" />
          </PageHeader>
          <Notes />
        </div>
      ),
    },
    {
      name: "ground",
      description: "\"theme\" takes the theme's own surface, blurred under glass and frosted. Scrolling is slower there.",
      render: () => (
        <div className="mx-auto grid max-w-3xl gap-panel sm:grid-cols-2">
          <div className="h-40 overflow-auto rounded-ui border border-border">
            <PageHeader title="Solid" titleAs="h2" />
            <Notes />
          </div>
          <div className="h-40 overflow-auto rounded-ui border border-border">
            <PageHeader title="Theme" titleAs="h2" ground="theme" />
            <Notes />
          </div>
        </div>
      ),
    },
    {
      name: "position=\"static\"",
      description: "Scrolls away with the page. safeArea is off: this bar is not at the top of the screen.",
      render: () => (
        <div className="mx-auto h-40 max-w-2xl overflow-auto rounded-ui border border-border">
          <PageHeader title="Account" titleAs="h2" position="static" safeArea={false} />
          <Notes />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "Long titles, an unbroken token and wide actions in 20rem; the last one has no content and renders nothing.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-panel">
          <PageHeader titleAs="h2" position="static" leading={<Back />} title="Settings for the shared family library and its offline copies" description="Changes apply the next time a device connects" actions={<Button size="sm">Save</Button>} />
          <PageHeader titleAs="h2" position="static" title="averyveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryverylongunbrokentoken" actions={<><Button variant="ghost" size="sm">Discard the changes</Button><Button size="sm">Save and close</Button></>} />
          <PageHeader />
        </div>
      ),
    },
  ],
};
export default entry;
