import type { ShowcaseEntry } from "../../showcase/types";
import { DeviceFrame } from ".";

function FakeContent({ label }: { label: string }) {
  return (
    <div className="flex h-40 items-center justify-center bg-secondary/20 text-sm text-muted">
      {label}
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "DeviceFrame",
  group: "display",
  description: "Browser, window or phone chrome around arbitrary children, for putting UI on screen without a real screen recording.",
  demos: [
    {
      name: "Browser",
      render: () => (
        <div className="max-w-md mx-auto">
          <DeviceFrame variant="browser" url="https://example.com/dashboard">
            <FakeContent label="Page content" />
          </DeviceFrame>
        </div>
      ),
    },
    {
      name: "Window",
      render: () => (
        <div className="max-w-md mx-auto">
          <DeviceFrame variant="window" title="Settings — MyApp">
            <FakeContent label="Window content" />
          </DeviceFrame>
        </div>
      ),
    },
    {
      name: "Phone",
      render: () => (
        <div className="max-w-64 mx-auto">
          <DeviceFrame variant="phone">
            <div className="flex h-72 items-center justify-center bg-secondary/20 text-sm text-muted">
              App screen
            </div>
          </DeviceFrame>
        </div>
      ),
    },
    {
      name: "Without chrome",
      description: "chrome={false} leaves out the notch and home bar, for screenshots with their own.",
      render: () => (
        <div className="max-w-64 mx-auto">
          <DeviceFrame variant="phone" chrome={false}>
            <div className="flex h-96 flex-col bg-secondary/20 text-sm text-muted">
              <div className="flex items-center justify-between px-5 py-2 text-xs text-fg">
                <span>9:41</span>
                <span>87%</span>
              </div>
              <div className="flex flex-1 items-center justify-center">Your screenshot</div>
            </div>
          </DeviceFrame>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "Long title and address inside w-80, empty content, a narrow phone.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-stack">
          <DeviceFrame variant="window" title={"x".repeat(220)}>
            <FakeContent label="Window content" />
          </DeviceFrame>
          <DeviceFrame variant="browser" url={"https://example.com/" + "x".repeat(220)}>
            {null}
          </DeviceFrame>
          <DeviceFrame variant="phone" className="mx-auto w-40">
            <div className="h-64" />
          </DeviceFrame>
        </div>
      ),
    },
  ],
};
export default entry;
