import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { SettingsSection } from ".";
import { SettingsRow } from "../settings-row";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../select";
import { Switch } from "../switch";
import { Input } from "../input";
import { Textarea } from "../textarea";
import { Button } from "../button";
import { SegmentedControl } from "../segmented-control";

const LONG = "x".repeat(220);

function AppearanceDemo() {
  const [reduceMotion, setReduceMotion] = useState(false);
  return (
    <SettingsSection title="Appearance" description="How the editor looks.">
      <SettingsRow label="Theme" description="Applies to the editor and the preview pane." htmlFor="theme">
        <Select defaultValue="system">
          <SelectTrigger id="theme">
            <SelectValue placeholder="Theme" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="light">Light</SelectItem>
            <SelectItem value="dark">Dark</SelectItem>
            <SelectItem value="system">Match system</SelectItem>
          </SelectContent>
        </Select>
      </SettingsRow>
      <SettingsRow
        label="Reduce motion"
        description="Turns off transitions and the cursor-trail effect."
        htmlFor="reduce-motion"
        controlWidth="auto"
      >
        <Switch id="reduce-motion" checked={reduceMotion} onCheckedChange={setReduceMotion} />
      </SettingsRow>
      <SettingsRow label="Font size" controlWidth="xs">
        <Input type="number" defaultValue={14} trailing={<span className="text-xs text-muted">px</span>} aria-label="Font size in pixels" />
      </SettingsRow>
      <SettingsRow label="Line width" controlWidth="xs">
        <Input type="number" defaultValue={80} aria-label="Line width in characters" />
      </SettingsRow>
      <SettingsRow label="Custom CSS" description="Applied after the theme's own stylesheet." htmlFor="custom-css" controlWidth="full" stackAt="md">
        <Textarea id="custom-css" placeholder=".cm-editor { font-variant-ligatures: none; }" />
      </SettingsRow>
    </SettingsSection>
  );
}

const entry: ShowcaseEntry = {
  title: "SettingsSection",
  group: "inputs",
  parent: "Settings",
  description:
    "Titled group of settings rows whose controls share one column width so they line up.",
  demos: [
    {
      name: "Appearance",
      render: () => <AppearanceDemo />,
    },
    {
      name: "Shared control width",
      description: "controlWidth set on the section applies to every row that does not override it.",
      render: () => (
        <SettingsSection title="Editor" description="Text editing defaults." controlWidth="lg">
          <SettingsRow label="Default language" htmlFor="default-language">
            <Select defaultValue="plaintext">
              <SelectTrigger id="default-language">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="plaintext">Plain text</SelectItem>
                <SelectItem value="markdown">Markdown</SelectItem>
                <SelectItem value="javascript">JavaScript</SelectItem>
              </SelectContent>
            </Select>
          </SettingsRow>
          <SettingsRow label="Tab size" htmlFor="tab-size">
            <Select defaultValue="2">
              <SelectTrigger id="tab-size">
                <SelectValue placeholder="Tab size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2 spaces</SelectItem>
                <SelectItem value="4">4 spaces</SelectItem>
              </SelectContent>
            </Select>
          </SettingsRow>
          <SettingsRow label="Word wrap column">
            <Input defaultValue="100" aria-label="Word wrap column" />
          </SettingsRow>
        </SettingsSection>
      ),
    },
    {
      name: "Actions",
      description: "A section-wide action sits on the title row; under a narrow container it wraps below the description.",
      render: () => (
        <div className="flex flex-col gap-6">
          <SettingsSection
            title="Storage"
            description="This device only."
            actions={<Button size="sm" variant="danger">Remove all</Button>}
          >
            <SettingsRow label="Downloaded tracks" description="Stored for offline playback." controlWidth="auto">
              <span className="text-sm text-muted">412 MB</span>
            </SettingsRow>
          </SettingsSection>
          <SettingsSection title="Shortcuts" actions={<Button size="sm" variant="secondary">Reset to defaults</Button>}>
            <SettingsRow label="Play / pause" controlWidth="auto">
              <span className="text-sm text-muted">Space</span>
            </SettingsRow>
          </SettingsSection>
          <div className="w-64">
            <SettingsSection
              title="Storage"
              description="This device only."
              actions={<Button size="sm" variant="danger">Remove all</Button>}
            >
              <SettingsRow label="Tracks" controlWidth="auto">
                <span className="text-sm text-muted">412 MB</span>
              </SettingsRow>
            </SettingsSection>
          </div>
        </div>
      ),
    },
    {
      name: "actionsInline",
      description: "The action stays on the title line even in a narrow container; the title wraps instead.",
      render: () => (
        <div className="mx-auto w-64">
          <SettingsSection
            title="Storage on this device"
            description="Downloaded tracks and cached artwork."
            actionsInline
            actions={<Button size="sm" variant="danger">Remove all</Button>}
          >
            <SettingsRow label="Tracks" controlWidth="auto">
              <span className="text-sm text-muted">412 MB</span>
            </SettingsRow>
          </SettingsSection>
        </div>
      ),
    },
    {
      name: "controlSize auto",
      description: "In a 316px column the section classifies each control: a switch or number sits beside the name, a chooser or text field takes its own line.",
      render: () => (
        <div className="mx-auto w-[316px] max-w-full">
          <SettingsSection title="Auto" controlWidth="auto" controlSize="auto" align="center">
            <SettingsRow htmlFor="auto-ripples" label="Ripples" description="Show a ripple when you tap.">
              <Switch id="auto-ripples" defaultChecked />
            </SettingsRow>
            <SettingsRow label="Colour" description="Accent colour of the interface.">
              <SegmentedControl aria-label="Colour" value="Blue" options={[{ value: "Blue", label: "Blue" }, { value: "Green", label: "Green" }, { value: "Rose", label: "Rose" }]} />
            </SettingsRow>
            <SettingsRow label="Download sound" description="Played when a download finishes.">
              <SegmentedControl data-short aria-label="Download sound" value="On" options={[{ value: "On", label: "On" }, { value: "Off", label: "Off" }]} />
            </SettingsRow>
            <SettingsRow label="Tag separator" description="Splits a list of tags.">
              <Input data-short defaultValue=";" aria-label="Tag separator" className="w-20" />
            </SettingsRow>
            <SettingsRow label="Offline budget" description="Megabytes kept for offline play.">
              <Input type="number" defaultValue="512" aria-label="Offline budget" className="w-28" />
            </SettingsRow>
            <SettingsRow label="Device name" description="Shown to your other devices.">
              <Input defaultValue="Living room speaker" aria-label="Device name" />
            </SettingsRow>
            <SettingsRow label="Library opens on" description="The first page after signing in.">
              <Select defaultValue="albums">
                <SelectTrigger data-wide aria-label="Library opens on"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="albums">Albums</SelectItem><SelectItem value="artists">Artists</SelectItem></SelectContent>
              </Select>
            </SettingsRow>
            <SettingsRow label="Wide control that does not fit" description="A short control wider than the room beside the name wraps under it, at the end.">
              <Button data-short variant="secondary" className="w-52">Choose a folder</Button>
            </SettingsRow>
          </SettingsSection>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "220-character title and description with actions, inside a w-80 container.",
      render: () => (
        <div className="w-80">
          <SettingsSection
            title={LONG}
            description={LONG}
            actions={<Button size="sm" variant="danger">Remove all</Button>}
          >
            <SettingsRow label="Nothing stored" controlWidth="auto">
              <span className="text-sm text-muted">0 MB</span>
            </SettingsRow>
          </SettingsSection>
          <SettingsSection title={LONG} controlWidth="auto" controlSize="auto" className="mt-4">
            <SettingsRow label={LONG} description={LONG}>
              <Switch aria-label="Long switch" />
            </SettingsRow>
            <SettingsRow label="Longest realistic label for a setting name" description={LONG}>
              <Input defaultValue={LONG} aria-label="Long value" />
            </SettingsRow>
            <SettingsRow label="Nothing here">{null}</SettingsRow>
          </SettingsSection>
        </div>
      ),
    },
  ],
};
export default entry;
