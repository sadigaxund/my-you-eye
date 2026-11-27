import type { ShowcaseEntry } from "../../showcase/types";
import { Breadcrumbs } from ".";

const entry: ShowcaseEntry = {
  title: "Breadcrumbs",
  group: "navigation",
  demos: [
    {
      name: "Default",
      render: () => (
<div className="flex justify-center">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Products", href: "/products" },
            { label: "Widgets" },
          ]}
        />
      </div>
),
    },
    {
      name: "Custom separator",
      render: () => (
<div className="flex justify-center">
        <Breadcrumbs
          separator="›"
          items={[
            { label: "Dashboard", href: "/" },
            { label: "Settings" },
          ]}
        />
      </div>
),
    },
  ],
};
export default entry;
