import { useState } from "react";
import type { ShowcaseEntry } from "../../../showcase/types";
import { Badge } from "../../badge";
import { Button } from "../../button";
import { Meter } from "../../meter";
import { ChoiceCard, ChoiceCardGroup } from ".";

const LONG = "x".repeat(220);
const SENTENCE =
  "Every project you create, with unlimited collaborators, a shared asset library, priority export queues and a dedicated support channel for your whole studio team.";

const PlayIcon = (
  <svg viewBox="0 0 16 16" fill="currentColor" className="size-4" aria-hidden="true">
    <path d="M4 2.5v11l9-5.5z" />
  </svg>
);
const PauseIcon = (
  <svg viewBox="0 0 16 16" fill="currentColor" className="size-4" aria-hidden="true">
    <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />
  </svg>
);

function TileDemo() {
  const [sound, setSound] = useState("radio");
  return (
    <ChoiceCardGroup value={sound} onValueChange={setSound} aria-label="Sound" className="mx-auto grid w-[332px] max-w-full grid-cols-4 gap-2">
      <ChoiceCard layout="tile" value="radio" title="Radio" leading={<svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M2 6h12v8H2zM4 6l8-4M5 10h.01M9 9h3M9 11h3" /></svg>} />
      <ChoiceCard layout="tile" value="rain" title="Rain" leading={<svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M4 9a3 3 0 010-6 4 4 0 017.5 1.5A2.5 2.5 0 0111.5 9H4zM5 12l-1 2M8.5 12l-1 2M12 12l-1 2" /></svg>} />
      <ChoiceCard layout="tile" value="cafe" title="Café" leading={<svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h8v4a3 3 0 01-3 3H6a3 3 0 01-3-3V6zM11 7h1a2 2 0 010 4h-1M5 2v2M8 2v2" /></svg>} />
      <ChoiceCard layout="tile" value="none" title="Silence" disabled leading={<svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M2 6h3l3-3v10l-3-3H2zM11 6l4 4M15 6l-4 4" /></svg>} />
    </ChoiceCardGroup>
  );
}

function BasicDemo() {
  const [plan, setPlan] = useState("pro");
  return (
    <ChoiceCardGroup value={plan} onValueChange={setPlan} aria-label="Plan" className="mx-auto grid max-w-3xl grid-cols-3 gap-stack">
      <ChoiceCard value="free" title="Starter" description="For trying things out on a single project." footer={<span className="text-lg font-semibold">$0</span>} />
      <ChoiceCard value="pro" title="Pro" badge={<Badge variant="primary">Popular</Badge>} description="Unlimited projects, shared libraries, priority export queues and email support for small teams who ship weekly." footer={<span className="text-lg font-semibold">$12 / mo</span>} />
      <ChoiceCard value="team" title="Team" description="Roles, audit log and SSO." footer={<span className="text-lg font-semibold">$40 / mo</span>} />
    </ChoiceCardGroup>
  );
}

function LeadingDemo() {
  const [scene, setScene] = useState("rain");
  const [playing, setPlaying] = useState("");
  const toggle = (id: string) => setPlaying((p) => (p === id ? "" : id));
  return (
    <ChoiceCardGroup value={scene} onValueChange={setScene} aria-label="Sound scene" className="mx-auto grid max-w-3xl grid-cols-3 gap-stack">
      <ChoiceCard
        value="rain"
        leading={<Button variant="secondary" shape="round" size="icon" aria-label={playing === "rain" ? "Pause Rain" : "Play Rain"} onClick={() => toggle("rain")}>{playing === "rain" ? PauseIcon : PlayIcon}</Button>}
        title="Rain on glass"
        badge={<Badge variant="success">New</Badge>}
        description="Soft rain against a window."
        footer={<Meter size="sm" label="Rain level" items={[{ label: "Level", value: 60 }]} max={100} />}
      />
      <ChoiceCard
        value="forest"
        leading={<Button variant="secondary" shape="round" size="icon" aria-label={playing === "forest" ? "Pause Forest" : "Play Forest"} onClick={() => toggle("forest")}>{playing === "forest" ? PauseIcon : PlayIcon}</Button>}
        title="Forest morning"
        description="Birdsong and a distant stream, layered over a light breeze through the canopy."
        footer={<Meter size="sm" label="Forest level" items={[{ label: "Level", value: 35 }]} max={100} />}
      />
      <ChoiceCard
        value="cafe"
        leading={<Button variant="secondary" shape="round" size="icon" aria-label={playing === "cafe" ? "Pause Cafe" : "Play Cafe"} onClick={() => toggle("cafe")}>{playing === "cafe" ? PauseIcon : PlayIcon}</Button>}
        title="Corner cafe"
        description="Low chatter and cups."
        footer={<Meter size="sm" label="Cafe level" items={[{ label: "Level", value: 80 }]} max={100} />}
      />
    </ChoiceCardGroup>
  );
}

function ToggleDemo() {
  const [playing, setPlaying] = useState("");
  const toggle = (id: string) => (on: boolean) => setPlaying(on ? id : "");
  return (
    <div className="mx-auto grid max-w-3xl grid-cols-3 gap-stack">
      <ChoiceCard selected={playing === "rain"} onSelectedChange={toggle("rain")} title="Rain on glass" description="Click again to pause." leading={playing === "rain" ? PauseIcon : PlayIcon} />
      <ChoiceCard selected={playing === "forest"} onSelectedChange={toggle("forest")} title="Forest morning" description="Birdsong and a distant stream." leading={playing === "forest" ? PauseIcon : PlayIcon} />
      <ChoiceCard selected={playing === "cafe"} onSelectedChange={toggle("cafe")} title="Corner cafe" description="Low chatter and cups." leading={playing === "cafe" ? PauseIcon : PlayIcon} />
    </div>
  );
}

const Cover = <div className="size-full min-h-16 bg-linear-to-br from-primary to-secondary" />;

function MediaDemo() {
  const [pick, setPick] = useState("");
  return (
    <div className="mx-auto grid max-w-3xl grid-cols-3 gap-stack">
      <ChoiceCard selected={pick === "a"} onSelectedChange={(on) => setPick(on ? "a" : "")} radius="lg" padding="sm" hover="surface" titleWeight="semibold" mediaAspect="video" media={Cover} title="Night drive" description="Synthwave, 48 minutes." />
      <ChoiceCard selected={pick === "b"} onSelectedChange={(on) => setPick(on ? "b" : "")} radius="lg" padding="sm" hover="surface" titleWeight="semibold" mediaAspect="video" media={Cover} title="Morning run" description="Upbeat, 32 minutes." />
      <ChoiceCard selected={pick === "c"} onSelectedChange={(on) => setPick(on ? "c" : "")} radius="lg" padding="sm" hover="surface" titleWeight="semibold" mediaAspect="video" media={Cover} title="Slow Sunday" description="Acoustic, 55 minutes." />
    </div>
  );
}

const Thumb = <div className="h-24 bg-linear-to-br from-primary to-secondary" />;

function StepDemo() {
  const [on, setOn] = useState("");
  return (
    <div className="mx-auto grid w-fit grid-cols-[repeat(3,7rem)] gap-3">
      <ChoiceCard selected={on === "rain"} onSelectedChange={(v) => setOn(v ? "rain" : "")} aria-label="Play Rain" radius="lg" hover="surface" titleWeight="semibold" padding="3.5" mediaGap="md" media={Thumb} title="Rain" />
      <ChoiceCard selected={on === "surf"} onSelectedChange={(v) => setOn(v ? "surf" : "")} aria-label="Play Surf" radius="lg" hover="surface" titleWeight="semibold" padding={3.5} mediaGap="md" media={Thumb} title="Surf" />
      <ChoiceCard selected={on === "wind"} onSelectedChange={(v) => setOn(v ? "wind" : "")} aria-label="Play Wind" radius="lg" hover="surface" titleWeight="semibold" padding={3.5} mediaGap="md" media={Thumb} title="Wind" />
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "ChoiceCard",
  group: "patterns",
  description: "Whole-card single choice on a radio group, with a leading mark, badge and bottom-pinned footer.",
  demos: [
    { name: "Basic", description: "Arrow keys move and select; footers share one line.", render: () => <BasicDemo /> },
    { name: "With leading action", description: "The play button sits above the overlay and never selects the card.", render: () => <LeadingDemo /> },
    { name: "Toggle", description: "Standalone: selected + onSelectedChange; clicking the selected card un-selects it (aria-pressed).", render: () => <ToggleDemo /> },
    { name: "Media, radius, padding and hover", description: "media (an img would object-cover) bleeds to the edge; radius=\"lg\", padding=\"sm\", hover=\"surface\", titleWeight=\"semibold\".", render: () => <MediaDemo /> },
    { name: "Padding step, mediaGap and aria-label", description: "padding=\"3.5\" is 14px (the media bleed follows); mediaGap=\"md\" adds 4px under the media; aria-label (\"Play Rain\") names the card instead of its title.", render: () => <StepDemo /> },
    {
      name: "Badge after the title",
      description: "badgePlacement=\"title\" puts the badge 8px after the title instead of at the row's end.",
      render: () => (
        <ChoiceCardGroup defaultValue="rain" aria-label="Scene" className="mx-auto grid max-w-xl grid-cols-2 gap-stack">
          <ChoiceCard value="rain" title="Rain" badge={<Badge variant="success">New</Badge>} badgePlacement="title" description="Soft rain against a window." />
          <ChoiceCard value="wind" title="Wind in the pines, recorded at night" badge={<Badge variant="neutral">Beta</Badge>} badgePlacement="title" description="A long title truncates, the badge stays." />
        </ChoiceCardGroup>
      ),
    },
    {
      name: "As links",
      description: "href makes each card a real link: open in a new tab, no radio state.",
      render: () => (
        <div className="mx-auto grid max-w-3xl grid-cols-3 gap-stack">
          <ChoiceCard href="#choicecard" title="On my phone" description="Install the app from your store." />
          <ChoiceCard href="https://example.com/desktop" target="_blank" title="On my computer" description="Opens the download page in a new tab." />
          <ChoiceCard href="#choicecard" disabled title="On my server" description="Coming with the next release." />
        </div>
      ),
    },
    {
      name: "Disabled",
      render: () => (
        <ChoiceCardGroup defaultValue="a" disabled aria-label="Locked layout" className="mx-auto grid max-w-3xl grid-cols-3 gap-stack">
          <ChoiceCard value="a" title="Compact" description="Dense rows." footer={<span className="font-semibold">Default</span>} />
          <ChoiceCard value="b" title="Comfortable" description="Roomier rows." footer={<span className="font-semibold">Pro</span>} />
          <ChoiceCard value="c" title="Spacious" description="Largest rows." footer={<span className="font-semibold">Pro</span>} />
        </ChoiceCardGroup>
      ),
    },
    {
      name: "layout=\"tile\"",
      description: "An icon over a short name, for three to five choices in a row. Arrow keys move and pick.",
      render: () => <TileDemo />,
    },
    {
      name: "Stress",
      description: "220-character token, long copy, a group with no cards, all inside w-80.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-stack">
          <ChoiceCardGroup defaultValue="long" aria-label="Stress" className="grid gap-stack">
            <ChoiceCard value="long" title={LONG} badge={<Badge variant="primary">Beta</Badge>} description={LONG} footer={<span className="font-semibold">$12</span>} />
            <ChoiceCard value="sentence" title="The longest realistic plan name we could imagine shipping" description={SENTENCE} footer={<span className="font-semibold">$40</span>} />
          </ChoiceCardGroup>
          <ChoiceCard selected={false} onSelectedChange={() => {}} aria-label="Play" padding="3.5" mediaGap="md" media={Thumb} title={LONG} description={LONG} />
          <ChoiceCardGroup defaultValue="a" aria-label="Stress tiles" className="grid grid-cols-4 gap-2">
            <ChoiceCard layout="tile" value="a" leading={PlayIcon} title={LONG} />
            <ChoiceCard layout="tile" value="b" leading={PauseIcon} title="Instrumentals and ambience" />
            <ChoiceCard layout="tile" value="c" leading={PlayIcon} title="Lo-fi" badge={<Badge>New</Badge>} />
            <ChoiceCard layout="tile" value="d" leading={PauseIcon} title="Noise" description={SENTENCE} />
          </ChoiceCardGroup>
          <ChoiceCard href="#choicecard" title={LONG} description={LONG} />
          <ChoiceCardGroup aria-label="Empty" empty={<p className="text-sm text-muted">No choices available.</p>} />
        </div>
      ),
    },
  ],
};
export default entry;
