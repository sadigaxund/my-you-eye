import { Combobox } from ".";

/** A picker inside a scrolling panel: it shrinks to the room below, and the panel's scroll closes it. */
export function ScrollingPanelDemo() {
  return (
    <div className="mx-auto h-48 w-64 overflow-auto rounded-ui border border-border p-3">
      <Combobox
        minRows={3}
        closeOnScroll
        placeholder="Output device"
        options={[
          { value: "speakers", label: "Built-in speakers" },
          { value: "headphones", label: "Headphones" },
          { value: "hdmi", label: "HDMI display" },
          { value: "usb", label: "USB audio interface" },
          { value: "airplay", label: "Living room AirPlay" },
          { value: "bluetooth", label: "Kitchen Bluetooth speaker" },
        ]}
      />
      <div className="h-96 pt-3 text-sm text-muted">Scroll this panel while the list is open.</div>
    </div>
  );
}
