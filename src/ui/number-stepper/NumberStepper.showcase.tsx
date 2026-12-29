import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { NumberStepper } from ".";
import { SettingsRow } from "../settings-row";

const duration = (n: number) => (n < 60 ? `${n} min` : n % 60 ? `${Math.floor(n / 60)} h ${n % 60}` : `${n / 60} h`);

function InRowsDemo() {
  const [rounds, setRounds] = useState(4);
  return (
    <div className="mx-auto w-full max-w-md">
      <SettingsRow label="Session length" description="Hold a button to move faster." controlSize="auto">
        <NumberStepper label="session length" defaultValue={25} min={5} max={120} step={5} format={duration} />
      </SettingsRow>
      <SettingsRow label="Rounds" controlSize="auto">
        <NumberStepper label="rounds" value={rounds} onValueChange={setRounds} min={1} max={12} />
      </SettingsRow>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "NumberStepper",
  group: "inputs",
  description: "A small number between a minus and a plus, with arrow keys and hold to repeat.",
  demos: [
    { name: "In settings rows", description: "The label is the accessible name only; the row shows the visible one.", render: () => <InRowsDemo /> },
    {
      name: "Sizes",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-6">
          <NumberStepper size="sm" label="copies, small" defaultValue={2} min={1} />
          <NumberStepper size="md" label="copies, medium" defaultValue={2} min={1} />
        </div>
      ),
    },
    {
      name: "Format & decimal steps",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-6">
          <NumberStepper label="speed" defaultValue={1} min={0.5} max={2} step={0.1} largeStep={0.5} format={(n) => `${n.toFixed(1)}×`} />
          <NumberStepper label="guests" defaultValue={3} min={1} max={20} format={(n) => (n === 1 ? "1 guest" : `${n} guests`)} />
        </div>
      ),
    },
    {
      name: "Limits & disabled",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-6">
          <NumberStepper label="at the lowest" defaultValue={1} min={1} max={5} />
          <NumberStepper label="at the highest" defaultValue={5} min={1} max={5} />
          <NumberStepper label="disabled" defaultValue={3} disabled />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "A long text truncates in its slot; a long row name wraps beside the control.",
      render: () => (
        <div className="mx-auto w-80">
          <SettingsRow label="How many times the whole programme is repeated before the closing exercise starts" controlSize="auto">
            <NumberStepper label="repetitions" defaultValue={1000000} step={1000000} format={(n) => `${n.toLocaleString("en-US")} repetitions`} />
          </SettingsRow>
          <SettingsRow label="Pneumonoultramicroscopicsilicovolcanoconiosisbreaks" controlSize="auto">
            <NumberStepper label="breaks" defaultValue={0} min={0} max={0} />
          </SettingsRow>
        </div>
      ),
    },
  ],
};
export default entry;
