import { useState } from "react";
import type { ShowcaseEntry } from "../../../showcase/types";
import { KeyValueEditor } from ".";
import type { KeyValueRow } from ".";

const LONG_TOKEN = "x".repeat(220);
const isSecretHeader = (name: string) => /^(authorization|x-api-key|cookie)$/i.test(name.trim());
const isSecretVar = (name: string) => /(secret|token|password|key)/i.test(name);

const HEADER_PRESETS = [
  { label: "Access proxy", names: ["CF-Access-Client-Id", "CF-Access-Client-Secret"] },
  { label: "JSON API", names: ["Accept", "Content-Type"] },
  { label: "Bearer auth", names: ["Authorization"] },
];

function HeadersDemo() {
  const [rows, setRows] = useState<KeyValueRow[]>([
    { name: "Accept", value: "application/json" },
    { name: "Authorization", value: "", saved: true },
  ]);
  return (
    <div className="mx-auto w-full max-w-xl">
      <KeyValueEditor
        rows={rows}
        onChange={setRows}
        presets={HEADER_PRESETS}
        isSecret={isSecretHeader}
        addLabel="Add header"
        nameLabel="Header name"
        valueLabel="Header value"
        removeLabel="Remove header"
      />
    </div>
  );
}

function EnvDemo() {
  const [rows, setRows] = useState<KeyValueRow[]>([
    { name: "NODE_ENV", value: "production" },
    { name: "DATABASE_URL", value: "postgres://db.internal:5432/app" },
    { name: "SESSION_SECRET", value: "", saved: true },
  ]);
  return (
    <div className="mx-auto w-full max-w-xl">
      <KeyValueEditor
        rows={rows}
        onChange={setRows}
        isSecret={isSecretVar}
        addLabel="Add variable"
        nameLabel="Variable name"
        valueLabel="Variable value"
        removeLabel="Remove variable"
        duplicates="flag"
      />
    </div>
  );
}

function WidthsDemo() {
  const [rows, setRows] = useState<KeyValueRow[]>([{ name: "env", value: "staging" }, { name: "team", value: "audio" }]);
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <KeyValueEditor rows={rows} onChange={setRows} addLabel="Add label" nameLabel="Label" valueLabel="Value" removeLabel="Remove label" />
      <div className="w-64 max-w-full">
        <KeyValueEditor rows={rows} onChange={setRows} addLabel="Add label" nameLabel="Label" valueLabel="Value" removeLabel="Remove label" />
      </div>
    </div>
  );
}

function StatesDemo() {
  const [empty, setEmpty] = useState<KeyValueRow[]>([]);
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <KeyValueEditor rows={empty} onChange={setEmpty} addLabel="Add parameter" emptyState="No query parameters yet." />
      <KeyValueEditor
        rows={[{ name: "page", value: "2" }, { name: "token", value: "", saved: true }]}
        onChange={() => {}}
        isSecret={isSecretVar}
        disabled
      />
    </div>
  );
}

function StressDemo() {
  const [rows, setRows] = useState<KeyValueRow[]>([
    { name: LONG_TOKEN, value: LONG_TOKEN },
    { name: "X-Api-Key", value: "", saved: true },
    { name: "Accept", value: "application/json" },
  ]);
  const [none, setNone] = useState<KeyValueRow[]>([]);
  return (
    <div className="mx-auto flex w-80 flex-col gap-6">
      <KeyValueEditor
        rows={rows}
        onChange={setRows}
        isSecret={isSecretHeader}
        presets={[{ label: "A preset label that is much longer than the width of the container it sits in " + "y".repeat(40), names: ["Accept"] }]}
        addLabel="Add a header with a rather long label"
      />
      <KeyValueEditor rows={none} onChange={setNone} />
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "KeyValueEditor",
  group: "patterns",
  description: "Controlled name and value rows with preset chips and stored secret values.",
  demos: [
    { name: "Headers with presets", description: "Preset chips add or remove their names; Authorization is a stored secret that stays saved while empty.", render: () => <HeadersDemo /> },
    { name: "Environment variables", description: "Masked values for secret-looking names; duplicates=\"flag\" marks repeated names.", render: () => <EnvDemo /> },
    { name: "Container width", description: "Side by side from 28rem of the editor's own width, stacked below.", render: () => <WidthsDemo /> },
    { name: "Empty and disabled", render: () => <StatesDemo /> },
    { name: "Stress", render: () => <StressDemo /> },
  ],
};
export default entry;
