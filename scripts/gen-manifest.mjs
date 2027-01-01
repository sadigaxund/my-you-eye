// Generates components.json (machine) + COMPONENTS.md (human) from the
// *.showcase.tsx files across every tier (src/ui, src/motion, src/scenes,
// src/present), plus the `Video` schema itself, parsed by
// scripts/gen-manifest.schema.mjs (TODO.md Phase H item 9: "an agent in a
// consuming project can author a video from the manifest alone"). The
// showcase files and the schema source are the single sources of truth —
// this script never hand-maintains a component list or a field list. Parts and
// other exported values come from the types (gen-manifest.build.mjs). Run on
// pre-commit and prebuild.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildVideoSchema } from "./gen-manifest.schema.mjs";
import { buildComponents, ROOT } from "./gen-manifest.build.mjs";

const SCHEMA_DIR = join(ROOT, "src/scenes/schema");
const { components, exports } = buildComponents();

const videoSchema = buildVideoSchema(SCHEMA_DIR);

for (const check of [
  ["Video", videoSchema.video],
  ["VideoMeta", videoSchema.meta],
  ["SceneBase", videoSchema.sceneBase],
  ["StepBase", videoSchema.stepBase],
]) {
  if (check[1].length === 0) {
    console.error(`❌ gen-manifest: found no fields for ${check[0]} — schema parser is out of sync with src/scenes/schema/*.ts.`);
    process.exit(1);
  }
}
for (const s of videoSchema.scenes) {
  if (s.fields.length === 0) {
    console.error(`❌ gen-manifest: found no fields for scene interface ${s.interface} (kind "${s.kind}") — schema parser is out of sync with src/scenes/schema/*.ts.`);
    process.exit(1);
  }
}

// --- components.json ---------------------------------------------------

const manifest = {
  package: JSON.parse(readFileSync(join(ROOT, "package.json"), "utf-8")).name,
  generated: "auto — do not edit by hand; run `npm run manifest`",
  count: components.length,
  components,
  videoSchema,
  exports,
};

writeFileSync(join(ROOT, "components.json"), JSON.stringify(manifest, null, 2) + "\n");

// --- COMPONENTS.md -------------------------------------------------------

const byGroup = {};
for (const c of components) (byGroup[c.group] ??= []).push(c);

function fieldsTable(fields) {
  if (!fields || fields.length === 0) return "_none_\n";
  let out = "| Field | Type | Description |\n|---|---|---|\n";
  for (const f of fields) {
    const name = f.optional ? `${f.name}?` : f.name;
    const type = "`" + f.type.replace(/\|/g, "\\|") + "`";
    out += `| \`${name}\` | ${type} | ${(f.description ?? "—").replace(/\|/g, "\\|")} |\n`;
  }
  return out;
}

let md = `# Components\n\n`;
md += `> Auto-generated from \`*.showcase.tsx\` and \`src/scenes/schema/*.ts\` by \`scripts/gen-manifest.mjs\`. Do not edit by hand.\n\n`;
md += `Import from whichever subpath matches what you need:\n\n`;
md += "```tsx\nimport { Button, Card } from \"" + manifest.package + "\";\nimport { Reveal, Stagger } from \"" + manifest.package + "/motion\";\nimport { CodeScene, DiagramScene, SceneRenderer } from \"" + manifest.package + "/scenes\";\nimport { Presenter, SpeakerView, useSteps } from \"" + manifest.package + "/present\";\nimport { PlayerEmbed } from \"" + manifest.package + "/present/player\";\nimport { VideoRoot } from \"" + manifest.package + "/video\";\nimport \"" + manifest.package + "/styles.css\";\n```\n\n";
md += `**${components.length} components** across ${Object.keys(byGroup).length} groups and 4 tiers (\`ui\` / \`motion\` / \`scenes\` / \`present\`).\n\n`;

// Video schema section — this is the part that lets an agent in a consuming
// project author a whole video from this file alone, per TODO.md Phase H
// item 9.
md += `## Video schema\n\n`;
md += `\`my-you-eye/scenes\` is the entire authoring surface for a video: one \`Video\` object, described field-by-field below. Nothing in this schema is a \`className\`, \`style\`, color, frame count, or pixel coordinate — appearance and pacing are the library's job, not the caller's (TODO.md D5). \`<VideoRoot video={video} />\` (\`my-you-eye/video\`) renders it to MP4; \`<Presenter video={video} />\` / \`<PlayerEmbed video={video} />\` (\`my-you-eye/present\`, \`my-you-eye/present/player\`) render the same object live, with identical pacing.\n\n`;
md += `### \`Video\`\n\n${fieldsTable(videoSchema.video)}\n`;
md += `### \`VideoMeta\` (\`Video.meta\`)\n\n${fieldsTable(videoSchema.meta)}\n`;
md += `### Fields every scene accepts (\`SceneBase\`)\n\n${fieldsTable(videoSchema.sceneBase)}\n`;
md += `### Fields every step accepts (\`StepBase\`)\n\n${fieldsTable(videoSchema.stepBase)}\n`;
md += `### Scene kinds\n\n`;
md += `Each \`Video.scenes[]\` entry is one of these eleven, discriminated by \`kind\`. Every scene's own fields are listed below IN ADDITION to \`SceneBase\` above; every step type's own fields are listed IN ADDITION to \`StepBase\` above.\n\n`;
for (const s of videoSchema.scenes) {
  md += `#### \`kind: "${s.kind}"\` — \`${s.interface}\`\n\n`;
  md += fieldsTable(s.fields) + "\n";
  if (s.stepInterface) {
    md += `Step (\`${s.stepInterface}\`):\n\n${fieldsTable(s.stepFields)}\n`;
  }
  if (s.stepVariants) {
    for (const v of s.stepVariants) {
      md += `Step variant (\`${v.interface}\`):\n\n${fieldsTable(v.fields)}\n`;
    }
  }
  if (s.typeAlias) {
    // Re-indent uniformly: extractTypeAliasRaw's own `.trim()` only affects
    // the string's outer ends, so the source's original per-line indent
    // (rendered inconsistently after that trim) is normalized here instead.
    const lines = (s.typeAlias.raw ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
    md += `\`${s.typeAlias.name}\`:\n\n\`\`\`ts\ntype ${s.typeAlias.name} =\n  ${lines.join("\n  ")};\n\`\`\`\n\n`;
  }
}

// --- Per-group component sections ---------------------------------------
// A scan table per group, then one props block per component. The props come
// from each component's own exported `<Name>Props` declaration, so this is the
// real signature, not a sample of what the demos happened to pass.

const esc = (s) => String(s).replace(/\|/g, "\\|");

function variantSummary(c) {
  const axes = Object.entries(c.variants ?? {});
  if (axes.length === 0) return "—";
  return axes
    .map(([axis, values]) => {
      const dflt = c.variantDefaults?.[axis];
      const rendered = values.map((v) => (v === dflt ? `**${v}**` : v)).join(" / ");
      return `${axis}: ${rendered}`;
    })
    .join("<br>");
}

function propsTable(c) {
  const entries = Object.entries(c.props ?? {});
  let out = "";
  if (c.extends?.length) {
    out += `Also accepts everything from ${c.extends.map((e) => "`" + esc(e) + "`").join(", ")}.\n\n`;
  }
  if (entries.length === 0) return out;
  out += `| Prop | Type | Description |\n|---|---|---|\n`;
  for (const [name, p] of entries) {
    out += `| \`${name}${p.optional ? "?" : ""}\` | \`${esc(p.type)}\` | ${p.doc ? esc(p.doc) : "—"} |\n`;
  }
  return out + "\n";
}

function partBlock(part) {
  let out = `##### \`${part.name}\`\n\n`;
  if (part.description) out += `${part.description}\n\n`;
  if (part.variants) out += `Variants (**default**): ${variantSummary(part).replace(/<br>/g, "; ")}\n\n`;
  return out + propsTable(part);
}

function propsBlock(c) {
  const body = propsTable(c) + (c.parts ?? []).map(partBlock).join("");
  return body ? `#### \`${c.name}\`\n\n${body}` : "";
}

for (const group of Object.keys(byGroup).sort()) {
  md += `## ${group}\n\n`;
  md += `| Component | Tier | Variants (**default**) | Demos |\n|---|---|---|---|\n`;
  for (const c of byGroup[group]) {
    md += `| \`${c.name}\` | \`${c.entry}\` | ${variantSummary(c)} | ${esc(c.demos.join(", "))} |\n`;
  }
  md += `\n`;

  const blocks = byGroup[group].map(propsBlock).filter(Boolean);
  if (blocks.length > 0) {
    md += `### ${group} — props\n\n`;
    md += blocks.join("");
  }
}

// --- Everything else the entries export ------------------------------------

md += `## Other exports\n\nHooks, helpers, constants, variant objects, and components without a showcase page.\n\n`;
md += `| Export | Entry | Kind | Signature | Description |\n|---|---|---|---|---|\n`;
for (const e of exports) {
  const signature = e.kind === "variants" ? variantSummary(e) : e.signature ? `\`${esc(e.signature)}\`` : "see below";
  md += `| \`${e.name}\` | \`${e.entry}\` | ${e.kind} | ${signature} | ${e.description ? esc(e.description) : "—"} |\n`;
}
md += `\n`;
md += exports.filter((e) => e.kind === "component").map(partBlock).join("");

writeFileSync(join(ROOT, "COMPONENTS.md"), md);

console.log(`✅ Wrote components.json + COMPONENTS.md (${components.length} components, ${exports.length} other exports, ${videoSchema.scenes.length} scene kinds documented)`);
