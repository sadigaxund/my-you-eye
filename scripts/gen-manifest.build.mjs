// Builds the manifest's component data: one record per showcase file, plus
// every exported value of every published entry (#283), attached to its
// record as `parts` or listed in `exports`. Used by gen-manifest.mjs (writes
// the files) and check-manifest.mjs (verifies, writes nothing).
import { existsSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { parseComponentApi, parseShowcaseEntry } from "./gen-manifest.parse.mjs";
import { readEntries } from "./gen-manifest.types.mjs";

export const ROOT = new URL("..", import.meta.url).pathname;
const UI_DIR = join(ROOT, "src/ui");
const MOTION_DIR = join(ROOT, "src/motion");
const SCENES_DIR = join(ROOT, "src/scenes");
const PRESENT_DIR = join(ROOT, "src/present");

const TIER_ENTRY = {
  ui: "my-you-eye",
  motion: "my-you-eye/motion",
  scenes: "my-you-eye/scenes",
  present: "my-you-eye/present",
};

function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (entry.name.endsWith(".showcase.tsx")) out.push(p);
  }
  return out;
}

// One manifest record per showcase file. `title`/`group`/`demos` come from the
// showcase's own `entry` object; `props`/`variants` come from the component
// source it documents — never from scanning the demo JSX, which could only ever
// report the values a demo happened to use.
function parseShowcase(file, tier) {
  const entry = parseShowcaseEntry(file);
  if (!entry) return null;
  const api = parseComponentApi(file);
  const folder = relative(join(ROOT, "src"), file).replace(/\/[^/]+$/, "");
  const record = {
    name: entry.title,
    group: entry.group,
    tier,
    entry: TIER_ENTRY[tier],
    folder,
    variants: api.variants,
    props: api.props,
    demos: entry.demos,
  };
  if (entry.description) record.description = entry.description;
  if (entry.parent) record.parent = entry.parent;
  if (Object.keys(api.variantDefaults).length > 0) record.variantDefaults = api.variantDefaults;
  if (api.extends.length > 0) record.extends = api.extends;
  return record;
}

function showcaseRecords() {
  return [
    ...walk(UI_DIR).map((f) => parseShowcase(f, "ui")),
    ...walk(MOTION_DIR).map((f) => parseShowcase(f, "motion")),
    ...walk(SCENES_DIR).map((f) => parseShowcase(f, "scenes")),
    ...walk(PRESENT_DIR).map((f) => parseShowcase(f, "present")),
  ]
    .filter(Boolean)
    .sort((a, b) => a.tier.localeCompare(b.tier) || a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
}

/** The record documenting the component folder a value lives in (or a parent of it). */
function recordFor(records, folder) {
  for (let path = folder; path.includes("/"); path = path.slice(0, path.lastIndexOf("/"))) {
    const record = records.get(path);
    if (record) return record;
  }
  return undefined;
}

const nonEmpty = (object) => Object.keys(object).length > 0;

function apiFields(value) {
  const out = { props: value.props };
  if (nonEmpty(value.variants)) out.variants = value.variants;
  if (nonEmpty(value.variantDefaults)) out.variantDefaults = value.variantDefaults;
  if (value.extends.length) out.extends = [...new Set(value.extends)];
  return out;
}

const head = (value) => ({
  name: value.name,
  entry: value.entry,
  ...(value.alsoIn.length ? { alsoIn: value.alsoIn } : {}),
});
const described = (value) => (value.description ? { description: value.description } : {});

/** Fills a record's own API from the types, keeping every existing field as is. */
function mergeMain(record, value) {
  for (const [name, prop] of Object.entries(value.props)) {
    if (!(name in record.props) && !(name in record.variants)) record.props[name] = prop;
  }
  for (const [axis, values] of Object.entries(value.variants)) {
    // An axis the showcased file's own cva (or Props) already covers stays as it was.
    if (axis in record.variants || axis in record.props) continue;
    record.variants[axis] = values;
    if (axis in value.variantDefaults) (record.variantDefaults ??= {})[axis] = value.variantDefaults[axis];
  }
  if (!record.extends && value.extends.length) record.extends = [...new Set(value.extends)];
}

export function buildComponents() {
  const components = showcaseRecords();
  const byFolder = new Map(components.map((c) => [c.folder, c]));
  // Taken before the merge: these come from a `<Name>Props` written here, while
  // merged ones may be Radix's, which need no description of ours.
  const declared = components.map((record) => [record, Object.entries(record.props)]);
  const { values, undocumented } = readEntries(ROOT);
  const exports = [];

  for (const value of values) {
    const record = recordFor(byFolder, value.folder);
    if (value.kind !== "component") {
      const item = { ...head(value), kind: value.kind, folder: value.folder, signature: value.signature, ...described(value) };
      if (value.kind === "variants") {
        item.variants = value.variants;
        if (nonEmpty(value.variantDefaults)) item.variantDefaults = value.variantDefaults;
      }
      exports.push(item);
      continue;
    }
    const statics = value.statics.map((s) => ({ ...head(s), ...described(s), ...apiFields(s) }));
    if (!record) {
      exports.push({ ...head(value), kind: "component", folder: value.folder, ...described(value), ...apiFields(value) }, ...statics.map((s) => ({ ...s, kind: "component", folder: value.folder })));
      continue;
    }
    if (record.name === value.name) mergeMain(record, value);
    else (record.parts ??= []).push({ ...head(value), ...described(value), ...apiFields(value) });
    if (statics.length) (record.parts ??= []).push(...statics);
  }
  // `parts` last, so existing fields keep their order.
  for (const record of components) {
    const { parts } = record;
    if (!parts) continue;
    delete record.parts;
    record.parts = parts;
  }
  return { components, exports, undocumented: withRecordProps(declared, undocumented) };
}

/** Records parsed from source also carry props the type walk never visits
 *  (hook records, props without a doc in the declaring interface). */
function withRecordProps(declared, fromTypes) {
  const key = (u) => `${u.component}.${u.prop}`;
  const found = new Map(fromTypes.map((u) => [key(u), u]));
  for (const [record, props] of declared) {
    for (const [prop, p] of props) {
      const item = { file: `src/${record.folder}`, component: record.name, prop };
      // The record's own entry is what ships: documented there is documented.
      if (p.doc) found.delete(key(item));
      else if (!found.has(key(item))) found.set(key(item), item);
    }
  }
  return [...found.values()].sort((a, b) => a.file.localeCompare(b.file) || a.component.localeCompare(b.component) || a.prop.localeCompare(b.prop));
}
