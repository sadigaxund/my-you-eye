import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Button } from "../button";
import { Card, CardContent } from "../card";
import { Slider } from ".";

function SnapDemo() {
  const [pitch, setPitch] = useState(0);
  const [commits, setCommits] = useState(0);
  const [stepPitch, setStepPitch] = useState(0);
  const [stepCommits, setStepCommits] = useState(0);
  return (
    <div className="max-w-xs mx-auto space-y-4">
      <Slider
        label="Pitch (snap on release)"
        showValue
        min={-12}
        max={12}
        step={1}
        snap="release"
        value={pitch}
        onValueChange={setPitch}
        onValueCommit={() => setCommits((c) => c + 1)}
      />
      <p className="text-sm text-muted font-mono tabular-nums">value {pitch} · commits {commits}</p>
      <Slider
        label="Pitch (default snap)"
        showValue
        min={-12}
        max={12}
        step={1}
        value={stepPitch}
        onValueChange={setStepPitch}
        onValueCommit={() => setStepCommits((c) => c + 1)}
      />
      <p className="text-sm text-muted font-mono tabular-nums">value {stepPitch} · step commits {stepCommits}</p>
      <Slider label="Free value" showValue min={0} max={1} step="any" defaultValue={0.25} snap="release" />
    </div>
  );
}

const db = (v: number) => `${v > 0 ? "+" : ""}${v} dB`;
const speed = (v: number) => `${v.toFixed(2)}x`;
const LONG_TOKEN = "Supercalifragilisticexpialidocious".repeat(6) + "0123456789".repeat(1);
const LONG_SENTENCE = "Master output gain applied after the limiter and before the dither stage, shown here with an intentionally long caption to exercise truncation in the label slot of the row";

function FormatDemo() {
  return (
    <div className="max-w-xs mx-auto space-y-4">
      <Slider label="Bass" showValue min={-12} max={12} step={1} defaultValue={3} formatValue={db} />
      <Slider label="Speed" showValue min={0.5} max={2} step={0.05} defaultValue={0.85} formatValue={speed} />
      <Slider label="Width" showValue min={0} max={200} step={1} defaultValue={120} formatValue={(v) => `${v} %`} />
    </div>
  );
}

function ResetDemo() {
  const [bass, setBass] = useState(3);
  const [speedV, setSpeedV] = useState(1);
  const [resets, setResets] = useState(0);
  return (
    <div className="max-w-xs mx-auto space-y-4">
      <Slider
        label="Bass"
        showValue
        min={-12}
        max={12}
        step={1}
        value={bass}
        onValueChange={setBass}
        formatValue={db}
        resetValue={0}
        onReset={() => setResets((n) => n + 1)}
      />
      <Slider
        label="Speed (at default, button disabled)"
        showValue
        min={0.5}
        max={2}
        step={0.05}
        value={speedV}
        onValueChange={setSpeedV}
        formatValue={speed}
        resetValue={1}
      />
      <Slider label="Pan (no reset, space reserved)" showValue min={-50} max={50} step={1} defaultValue={10} reserveResetSpace />
      <p className="text-sm text-muted font-mono tabular-nums">resets {resets}</p>
    </div>
  );
}

function FormRowsDemo() {
  const [gate, setGate] = useState(0);
  const [mix, setMix] = useState(100);
  const [rate, setRate] = useState(1.25);
  const [tilt, setTilt] = useState(-3);
  return (
    <div className="max-w-md mx-auto grid grid-cols-[6rem_1fr] items-center gap-x-stack gap-y-inline">
      <span className="text-sm text-fg">Noise gate</span>
      <Slider readout="inline" label="Noise gate" showValue min={0} max={10} step={1} value={gate} onValueChange={setGate} formatValue={(v) => (v === 0 ? "off" : `${v} dB`)} resetValue={0} />
      <span className="text-sm text-fg">Dry/wet mix</span>
      <Slider readout="inline" label="Dry/wet mix" showValue min={0} max={200} step={1} value={mix} onValueChange={setMix} formatValue={(v) => `${v} %`} resetValue={100} />
      <span className="text-sm text-fg">Rate</span>
      <Slider readout="inline" label="Rate" showValue min={0.5} max={2} step={0.05} value={rate} onValueChange={setRate} formatValue={speed} resetValue={1} />
      <span className="text-sm text-fg">Tilt</span>
      <Slider readout="inline" label="Tilt" showValue min={-12} max={12} step={1} value={tilt} onValueChange={setTilt} formatValue={db} resetValue={0} />
      <span className="text-sm text-fg">Pan</span>
      <Slider readout="inline" label="Pan" showValue min={-50} max={50} step={1} defaultValue={10} reserveResetSpace />
    </div>
  );
}

function BubbleDemo() {
  return (
    <Card className="mx-auto max-w-xs">
      <CardContent className="space-y-8 pt-8">
        <Slider readout="bubble" size="sm" snap="release" min={-12} max={12} step={1} defaultValue={0} formatValue={db} aria-label="Gain (small, snaps on release)" />
        <Slider readout="bubble" label="Pan" min={-100} max={100} step={1} defaultValue={25} formatValue={(v) => `${v} %`} />
        <Slider readout="bubble" label="Speed" min={0.5} max={2} step={0.05} defaultValue={1} formatValue={speed} />
      </CardContent>
    </Card>
  );
}

function CompactBubbleDemo() {
  return (
    <Card className="mx-auto max-w-xs">
      <CardContent className="space-y-8 pt-8">
        <Slider readout="bubble" bubblePadding="compact" bubbleOffset="0.125rem" label="Pan" min={-100} max={100} step={1} defaultValue={25} formatValue={(v) => `${v} %`} />
        <Slider readout="bubble" bubblePadding="compact" bubbleOffset="0.125rem" size="sm" min={0.5} max={2} step={0.05} defaultValue={1} formatValue={speed} aria-label="Speed" />
      </CardContent>
    </Card>
  );
}

function ResetEndDemo() {
  return (
    <div className="mx-auto max-w-xs space-y-4">
      <Slider resetPlacement="end" resetValue={0} min={-12} max={12} step={1} defaultValue={4} formatValue={db} aria-label="Treble" />
      <Slider resetPlacement="end" resetValue={0} readout="bubble" bubblePadding="compact" min={-12} max={12} step={1} defaultValue={-3} formatValue={db} aria-label="Bass" />
      <Slider resetPlacement="end" resetValue={0} label="Mid" showValue min={-12} max={12} step={1} defaultValue={0} formatValue={db} />
      <Slider resetPlacement="end" reserveResetSpace min={-12} max={12} step={1} defaultValue={2} formatValue={db} aria-label="Presence" />
    </div>
  );
}

function ResetSlotDemo() {
  return (
    <div className="mx-auto w-[30.875rem] max-w-full space-y-1">
      <div className="grid min-h-10 grid-cols-[8.5rem_minmax(0,1fr)_2.5rem] items-center">
        <span className="text-sm">Mid</span>
        <div className="col-span-2 min-w-0">
          <Slider size="sm" snap="release" readout="bubble" bubblePadding="compact" resetPlacement="end" resetSlot="2.5rem" resetSize="md" resetValue={0} min={-12} max={12} step={1} defaultValue={4} formatValue={db} aria-label="Mid" />
        </div>
      </div>
      <div className="grid min-h-10 grid-cols-[8.5rem_minmax(0,1fr)_2.5rem] items-center">
        <span className="text-sm">Presence</span>
        <div className="col-span-2 min-w-0">
          <Slider size="sm" snap="release" readout="bubble" bubblePadding="compact" bubbleFade={false} resetPlacement="end" resetSlot="2.5rem" resetSize="md" reserveResetSpace min={-12} max={12} step={1} defaultValue={2} formatValue={db} aria-label="Presence" />
        </div>
      </div>
    </div>
  );
}

function StressDemo() {
  return (
    <div className="w-80 space-y-4">
      <Slider label={LONG_SENTENCE} showValue min={-12} max={12} step={1} defaultValue={3} formatValue={db} resetValue={0} />
      <Slider label={LONG_TOKEN} showValue min={0} max={1} step="any" defaultValue={0.5} snap="release" resetValue={0.5} />
      <Slider
        label="Tone"
        showValue
        min={0}
        max={10}
        step={1}
        defaultValue={4}
        formatValue={(v) => `${LONG_TOKEN}-${v}`}
        reserveResetSpace
      />
      <Slider aria-label="No label, no readout" min={0} max={0} defaultValue={0} />
      <div className="pt-8">
        <Slider readout="bubble" size="sm" min={0} max={10} step={1} defaultValue={9} formatValue={(v) => `${LONG_TOKEN}-${v}`} aria-label="Bubble stress" />
      </div>
      <div className="pt-8">
        <Slider resetPlacement="end" resetValue={0} readout="bubble" size="sm" min={0} max={10} step={1} defaultValue={9} formatValue={(v) => `${LONG_TOKEN}-${v}`} aria-label="Reset end stress" />
      </div>
      <Slider resetPlacement="end" resetSlot="2.5rem" resetSize="md" resetValue={0} size="sm" min={0} max={10} step={1} defaultValue={9} formatValue={(v) => `${LONG_TOKEN}-${v}`} aria-label="Reset slot stress" />
      <Slider readout="inline" label="Inline stress" showValue min={0} max={10} step={1} defaultValue={4} formatValue={(v) => `${LONG_TOKEN}-${v}`} resetValue={0} />
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "Slider",
  parent: "Slider",
  group: "inputs",
  demos: [
    {
      name: "Basic slider",
      render: () => (
        <div className="max-w-xs mx-auto space-y-4">
          <Slider defaultValue={50} />
          <Slider defaultValue={30} label="Volume" showValue />
          <Slider defaultValue={75} label="Brightness" showValue min={0} max={200} />
        </div>
      ),
    },
    {
      name: "Sizes",
      description: "size=\"sm\" is the compact, unlabelled track used when a Slider is composed inline (e.g. CellType's AudioDisplay seek bar).",
      render: () => (
        <div className="max-w-xs mx-auto space-y-4">
          <Slider defaultValue={40} size="sm" />
          <Slider defaultValue={65} size="md" />
        </div>
      ),
    },
    {
      name: "Snap on release",
      description: "snap=\"release\": the knob follows the pointer freely and settles on the nearest step; onValueCommit fires once per release or key step.",
      render: () => <SnapDemo />,
    },
    {
      name: "Value bubble",
      description: "readout=\"bubble\": a label over the thumb on hover, keyboard focus and while dragging; follows the unsnapped knob and settles on the step.",
      render: () => <BubbleDemo />,
    },
    {
      name: "bubblePadding and bubbleOffset",
      description: "bubblePadding=\"compact\" gives the bubble Tooltip-tight px-2 py-0.5; bubbleOffset moves it closer to the thumb. Hover a thumb.",
      render: () => <CompactBubbleDemo />,
    },
    {
      name: "resetPlacement=\"end\"",
      description: "The reset button sits after the track instead of in the header row, so a header-less slider stays resettable.",
      render: () => <ResetEndDemo />,
    },
    {
      name: "resetSlot, resetSize and bubbleFade",
      description: "A fixed slot after the track centres a 24px reset (resetSize=\"md\"); rows without a reset reserve the same slot, so tracks end together. bubbleFade={false} shows the bubble at once.",
      render: () => <ResetSlotDemo />,
    },
    {
      name: "Formatted value",
      description: "formatValue drives both the shown value and aria-valuetext.",
      render: () => <FormatDemo />,
    },
    {
      name: "Reset",
      description: "resetValue adds a ghost reset button, disabled at the default; reserveResetSpace keeps rows aligned.",
      render: () => <ResetDemo />,
    },
    {
      name: "Form rows",
      description: "readout=\"inline\": track, fixed-width value and reset in one row, so a label | control grid lines up.",
      render: () => <FormRowsDemo />,
    },
    {
      name: "Track colour",
      description: "--color-slider-track recolours slider tracks only; unset, it is the secondary colour.",
      render: () => (
        <div className="mx-auto max-w-xs space-y-4 [--color-slider-track:var(--color-muted)]">
          <Slider label="Volume" defaultValue={60} />
          <Slider label="Balance" size="sm" defaultValue={30} />
        </div>
      ),
    },
    {
      name: "Under a label with a button",
      description: "On touch the slider answers from the knob down, so the button above keeps its presses. --slider-touch-above: 0px does it for a label of your own.",
      render: () => (
        <div className="mx-auto flex max-w-sm flex-col gap-1 [--slider-touch-above:0px]">
          <div className="flex items-center gap-1 text-sm">
            Crossfade
            <Button variant="ghost" size="icon-xs" aria-label="About crossfade">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="8" cy="8" r="6" /><path d="M8 7.5v3.5M8 5v.01" /></svg>
            </Button>
          </div>
          <Slider aria-label="Crossfade" min={0} max={12} step={1} defaultValue={4} />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "Long label, 220-character token, zero-width range, inside a w-80 container.",
      render: () => <StressDemo />,
    },
  ],
};
export default entry;
