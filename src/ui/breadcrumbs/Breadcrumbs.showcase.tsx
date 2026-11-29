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
    {
      name: "Stress",
      description: "itemMaxWidth truncates long crumbs (full text on hover); empty list renders nothing; inside w-80.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-6">
          <Breadcrumbs className="justify-center"
            itemMaxWidth="6rem"
            items={[
              { label: "Home", href: "/" },
              { label: "A very long realistic project name for the stress demo", href: "/p" },
              { label: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" },
            ]}
          />
          <Breadcrumbs itemMaxWidth="6rem" items={[]} />
        </div>
      ),
    },
  ],
};
export default entry;
