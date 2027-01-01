import type { ShowcaseDemo } from "../../showcase/types";
import { CodeBlock } from ".";

const toml = `[project]
name = "example"       # a comment
version = "1.4.0"
dependencies = [
  "httpx>=0.27",
]
released = 2026-07-17T09:30:00Z

[project.entry-points."example.sources"]
example = "example:Source"`;

const ini = `; player settings
[library]
path = /music
scan = on
workers = 4`;

const env = `# local overrides
export DATABASE_URL="postgres://$DB_USER@localhost/app"
LOG_LEVEL=debug   # or info`;

const shell = `sudo chown -R 1000:1000 music
PUID=1000 docker compose up -d --build && docker compose logs -f | grep -i error`;

export const configDemos: ShowcaseDemo[] = [
  {
    name: "Syntax highlighting (TOML / INI / env / Bash)",
    description: "Config files and shell commands, with the command and its options told apart.",
    render: () => (
      <div className="flex flex-col gap-4">
        <CodeBlock code={toml} language="toml" header="pyproject.toml" highlight />
        <CodeBlock code={ini} language="ini" header="player.ini" highlight />
        <CodeBlock code={env} language="env" header=".env" highlight />
        <CodeBlock code={shell} language="bash" header="terminal" highlight />
      </div>
    ),
  },
];
