import type { ShowcaseEntry } from "../../showcase/types";
import { StatusButton } from ".";
import { Button } from "../button";

const entry: ShowcaseEntry = {
  title: "StatusButton",
  group: "display",
  description: "A button that shows a state with a light and a word, and opens its details.",
  demos: [
    {
      name: "Details",
      description: "Two to four names and values; stacked puts a longer text under its name.",
      render: () => (
        <div className="flex flex-wrap justify-center gap-3">
          <StatusButton
            status="success"
            statusLabel="OK"
            label="Backed up"
            details={[
              { label: "Last backup", value: "Today, 04:10" },
              { label: "Size", value: "2.4 GB" },
              { label: "Next", value: "Tomorrow, 04:00" },
            ]}
          />
          <StatusButton
            status="warning"
            statusLabel="Warning"
            label="Sync paused"
            details={[
              { label: "Waiting", value: "14 files" },
              { label: "Why", value: "The phone is on mobile data; syncing starts again on Wi-Fi.", stacked: true },
            ]}
          />
          <StatusButton status="info" pulse statusLabel="In progress" label="Uploading" details={[{ label: "Left", value: "3 of 12" }]} />
        </div>
      ),
    },
    {
      name: "Extra content",
      description: "children stand under the list, for an action or a note.",
      render: () => (
        <div className="flex justify-center">
          <StatusButton status="danger" statusLabel="Error" label="Offline" align="start" details={[{ label: "Last seen", value: "12 minutes ago" }]}>
            <div className="flex justify-end py-2">
              <Button size="sm">Reconnect</Button>
            </div>
          </StatusButton>
        </div>
      ),
    },
    {
      name: "State only",
      description: "Without details and children it is a plain button with no chevron.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <StatusButton status="neutral" statusLabel="Idle" label="No queue" />
          <StatusButton status="success" statusLabel="OK" label="Connected" size="md" />
          <StatusButton status="success" statusLabel="OK" label="Connected" disabled />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "A long label and 220-character tokens, in a w-80 container.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col items-start gap-3">
          <StatusButton
            status="warning"
            statusLabel="Warning"
            label="Waiting for the network drive in the study to wake up before the next backup"
            details={[{ label: "x".repeat(220), value: "y".repeat(220) }, { label: "Path", value: "z".repeat(220), stacked: true }]}
          />
          <StatusButton label={"x".repeat(220)} details={[]} />
        </div>
      ),
    },
  ],
};
export default entry;
