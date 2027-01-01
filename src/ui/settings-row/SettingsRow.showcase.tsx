import type { ShowcaseEntry } from "../../showcase/types";
import { SettingsRow } from ".";
import { SettingsSection } from "../settings-section";
import { Switch } from "../switch";
import { Input } from "../input";
import { Button } from "../button";
import { SegmentedControl } from "../segmented-control";
import { Slider } from "../slider";
import { RangeSlider } from "../range-slider";
import { SeekBar } from "../seek-bar";

const LONG = "SettingsRowStressTokenWithoutAnyBreakOpportunity".repeat(5).slice(0, 220);

const entry: ShowcaseEntry = {
  title: "SettingsRow",
  group: "inputs",
  parent: "Settings",
  description:
    "Label and description on the left, a right-aligned control that stacks below on narrow widths.",
  demos: [
    {
      name: "Control widths",
      description: "Each width matches its control's content instead of stretching them all alike.",
      render: () => (
        <SettingsSection title="Sizing" description="One row per controlWidth value.">
          <SettingsRow label="Auto" description="Sized to the control's own content." htmlFor="width-auto" controlWidth="auto">
            <Switch id="width-auto" />
          </SettingsRow>
          <SettingsRow label="Extra small" description="Short numeric fields." controlWidth="xs">
            <Input type="number" defaultValue={80} aria-label="Extra small control" />
          </SettingsRow>
          <SettingsRow label="Small" description="Short enums and codes." controlWidth="sm">
            <Input defaultValue="en-US" aria-label="Small control" />
          </SettingsRow>
          <SettingsRow label="Medium" description="The default width for most controls." controlWidth="md">
            <Input defaultValue="Editor workspace" aria-label="Medium control" />
          </SettingsRow>
          <SettingsRow label="Large" description="Longer free text." controlWidth="lg">
            <Input defaultValue="https://example.com/webhook" aria-label="Large control" />
          </SettingsRow>
          <SettingsRow label="Full" description="Stretches to fill the row." controlWidth="full">
            <Input defaultValue="Stretches across the remaining row width" aria-label="Full width control" />
          </SettingsRow>
        </SettingsSection>
      ),
    },
    {
      name: "Stacked (narrow container)",
      description: "A narrow enclosing container forces the label above the control.",
      render: () => (
        <div className="flex flex-col gap-6">
          <div className="mx-auto w-full max-w-xs">
            <SettingsSection title="Narrow (stackAt sm)">
              <SettingsRow label="Display name" description="Shown on your public profile." controlWidth="md">
                <Input defaultValue="Ada Lovelace" aria-label="Display name" />
              </SettingsRow>
            </SettingsSection>
          </div>
          <div className="mx-auto w-full max-w-sm">
            <SettingsSection title="Narrow (stackAt md)">
              <SettingsRow
                label="Support email"
                description="Where account notices are sent."
                controlWidth="md"
                stackAt="md"
              >
                <Input defaultValue="support@example.com" aria-label="Support email" />
              </SettingsRow>
            </SettingsSection>
          </div>
        </div>
      ),
    },
    {
      name: "Label as click target",
      description: "With htmlFor, the whole left column — label and description — toggles the Switch.",
      render: () => (
        <SettingsSection title="Notifications">
          <SettingsRow
            label="Weekly digest"
            description="A summary of activity across every project you belong to, sent every Monday morning. Click anywhere in this text to toggle it."
            htmlFor="weekly-digest"
            controlWidth="auto"
          >
            <Switch id="weekly-digest" defaultChecked />
          </SettingsRow>
        </SettingsSection>
      ),
    },
    {
      name: "Wide control",
      description: "A control too wide to sit beside a readable label wraps below it instead of squeezing the text.",
      render: () => (
        <div className="mx-auto w-[540px] max-w-full">
          <SettingsSection title="Webhook" controlWidth="auto">
            <SettingsRow label="Endpoint" description="Where events are delivered, with the signing secret and a test button.">
              <div className="flex w-[400px] max-w-full gap-2">
                <Input defaultValue="https://example.com/hook" aria-label="Endpoint" />
                <Input defaultValue="whsec_3f9a" aria-label="Secret" />
                <Button size="sm" variant="secondary">Test</Button>
              </div>
            </SettingsRow>
            <SettingsRow label="Retries" description="Narrow controls stay beside the label, as before.">
              <Switch aria-label="Retries" defaultChecked />
            </SettingsRow>
          </SettingsSection>
        </div>
      ),
    },
    {
      name: "Align",
      description: "align=\"center\" centres the control on the name and description pair; start is the default.",
      render: () => (
        <div className="mx-auto w-[540px] max-w-full">
          <SettingsSection title="Alignment" controlWidth="auto">
            <SettingsRow label="Start (default)" description="The control sits at the top of the label block, however tall it grows.">
              <Switch aria-label="Start aligned" />
            </SettingsRow>
            <SettingsRow align="center" label="Center" description="The control sits on the centre line of the label block, however tall it grows.">
              <Switch aria-label="Centre aligned" defaultChecked />
            </SettingsRow>
          </SettingsSection>
        </div>
      ),
    },
    {
      name: "Phone layout (controlSize)",
      description: "At 390px a short control stays on the name's line; a wide one takes its own line.",
      render: () => (
        <div className="mx-auto w-[390px] max-w-full">
          <SettingsSection title="Display" controlWidth="auto">
            <SettingsRow controlSize="short" htmlFor="phone-dark" label="Dark mode" description="Follow the system setting unless you switch it here, on every device you sign in on.">
              <Switch id="phone-dark" defaultChecked />
            </SettingsRow>
            <SettingsRow controlSize="wide" label="Text size" description="Applies to the whole interface.">
              <SegmentedControl
                fullWidth
                aria-label="Text size"
                value="100%"
                options={[
                  { value: "Auto", label: "Auto" },
                  { value: "100%", label: "100%" },
                  { value: "125%", label: "125%" },
                  { value: "150%", label: "150%" },
                  { value: "200%", label: "200%" },
                ]}
              />
            </SettingsRow>
          </SettingsSection>
        </div>
      ),
    },
    {
      name: "Phone layout (section default)",
      description: "SettingsSection passes controlSize down; a row's own prop overrides it.",
      render: () => (
        <div className="mx-auto w-[390px] max-w-full">
          <SettingsSection title="Playback" controlSize="short" controlWidth="auto">
            <SettingsRow label="Autoplay" description="Start the next track automatically.">
              <Switch aria-label="Autoplay" />
            </SettingsRow>
            <SettingsRow controlSize="wide" label="Server" description="Hostname of your library server.">
              <Input defaultValue="music.example.com" aria-label="Server" />
            </SettingsRow>
          </SettingsSection>
        </div>
      ),
    },
    {
      name: "Phone layout (sliders)",
      description: "With controlSize=\"auto\", every slider takes its own full-width line under the name.",
      render: () => (
        <div className="mx-auto w-[390px] max-w-full">
          <SettingsSection title="Appearance">
            <SettingsRow controlSize="auto" label="Blur"><Slider aria-label="Blur" min={0} max={100} defaultValue={40} /></SettingsRow>
            <SettingsRow controlSize="auto" label="Price range"><RangeSlider aria-label="Price range" min={0} max={100} value={[20, 70]} onValueChange={() => {}} /></SettingsRow>
            <SettingsRow controlSize="auto" label="Preview position"><SeekBar aria-label="Preview position" value={45} max={180} /></SettingsRow>
          </SettingsSection>
        </div>
      ),
    },
    {
      name: "descriptionBeside",
      description: "Phone layout, short control: the description stays under the name with the control beside both lines.",
      render: () => (
        <div className="mx-auto w-[390px] max-w-full">
          <SettingsSection title="Display" controlWidth="auto">
            <SettingsRow controlSize="short" descriptionBeside htmlFor="phone-beside" label="Dark mode" description="Follow the system setting unless you switch it here, on every device you sign in on.">
              <Switch id="phone-beside" defaultChecked />
            </SettingsRow>
          </SettingsSection>
        </div>
      ),
    },
    {
      name: "phoneControlWidth",
      description: "A control width that applies only below 36rem; from there up, controlWidth applies.",
      render: () => (
        <div className="mx-auto w-[390px] max-w-full">
          <SettingsSection title="Library" controlWidth="auto">
            <SettingsRow controlSize="wide" phoneControlWidth="md" label="Server" description="Hostname of your library server.">
              <Input defaultValue="music.example.com" aria-label="Server host" />
            </SettingsRow>
            <SettingsRow controlSize="wide" label="Text size" description="Cells share the row's full width (SegmentedControl fullWidth).">
              <SegmentedControl
                fullWidth
                aria-label="Text size full width"
                value="125%"
                options={[
                  { value: "100%", label: "100%" },
                  { value: "125%", label: "125%" },
                  { value: "150%", label: "150%" },
                ]}
              />
            </SettingsRow>
          </SettingsSection>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "220-character unbroken label and description, a wide control, and the phone layout in w-80.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-4">
          <SettingsSection title="Stress" controlWidth="auto">
            <SettingsRow label={LONG} description={LONG}>
              <Input defaultValue={LONG} aria-label="Long value" className="w-64" />
            </SettingsRow>
          </SettingsSection>
          <SettingsSection title="Phone" controlWidth="auto" controlSize="short">
            <SettingsRow label={LONG} description={LONG}>
              <Switch aria-label="Long switch" />
            </SettingsRow>
            <SettingsRow controlSize="wide" label="Longest realistic label for a setting name" description="Wide control on its own line.">
              <Input defaultValue={LONG} aria-label="Wide value" />
            </SettingsRow>
            <SettingsRow controlSize="auto" label={LONG}><Slider aria-label="Long slider" min={0} max={100} defaultValue={40} /></SettingsRow>
            <SettingsRow align="center" label="Send crash reports" htmlFor="stress-off"><Switch id="stress-off" disabled /></SettingsRow>
          </SettingsSection>
          <SettingsSection title="Empty" controlWidth="auto">
            <SettingsRow label="No control">{null}</SettingsRow>
          </SettingsSection>
        </div>
      ),
    },
  ],
};
export default entry;
