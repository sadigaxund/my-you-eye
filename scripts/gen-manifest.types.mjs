// Type-checker half of scripts/gen-manifest.mjs (#283): walks every value each
// published entry exports and reads component props from the resolved types,
// so compound parts (DrawerContent, TabsTrigger, …) and Radix re-exports are
// described without anyone listing them by hand.
//
// The boundary for a prop is WHERE IT IS DECLARED: in this repo's `src/` or in
// a Radix package -> listed; in React / DOM / anything else -> not listed one
// by one, only named through `extends`.
import ts from "typescript";
import { readFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { firstSentence, readCva } from "./gen-manifest.parse.mjs";
import { clean, createPropsReader, FORMAT } from "./gen-manifest.props.mjs";

/** package.json export key -> source module (mirrors tsup.config.ts's `entry`).
 *  Order matters: a symbol published twice is filed under the first. */
const ENTRIES = [
  [".", "src/index.ts"],
  ["./motion", "src/motion/index.ts"],
  ["./motion/remotion", "src/motion/remotion.tsx"],
  ["./scenes", "src/scenes/index.ts"],
  ["./present", "src/present/index.ts"],
  ["./present/player", "src/present/player.tsx"],
  ["./video", "src/video/index.ts"],
];
/** Published, but no part of the component API: ESLint rules for apps, described in references/lint.md. */
const NO_COMPONENTS = ["./eslint"];
const posix = (path) => path.split(sep).join("/");
const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

const cache = new Map();

/** Every value the entries export, described. Built once per process. */
export function readEntries(root) {
  if (!cache.has(root)) cache.set(root, collect(root));
  return cache.get(root);
}

function collect(root) {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf-8"));
  const published = Object.entries(pkg.exports).filter(([, v]) => typeof v === "object" && v.import).map(([k]) => k).filter((k) => !NO_COMPONENTS.includes(k));
  const known = ENTRIES.map(([k]) => k);
  const drift = [...published.filter((k) => !known.includes(k)), ...known.filter((k) => !published.includes(k))];
  if (drift.length) throw new Error(`gen-manifest: ENTRIES and package.json "exports" disagree on: ${drift.join(", ")}`);

  const config = ts.parseJsonConfigFileContent(
    ts.readConfigFile(join(root, "tsconfig.app.json"), ts.sys.readFile).config,
    ts.sys,
    root,
  );
  const ambient = config.fileNames.filter((f) => f.endsWith(".d.ts"));
  const program = ts.createProgram([...ENTRIES.map(([, f]) => join(root, f)), ...ambient], config.options);
  const checker = program.getTypeChecker();

  const srcPaths = new Map();
  const relSrc = (file) => {
    let found = srcPaths.get(file);
    if (found === undefined) {
      const rel = posix(relative(root, file));
      found = rel.startsWith("src/") ? rel.slice(4) : null;
      srcPaths.set(file, found);
    }
    return found;
  };

  /** Follows re-exports to the real declaration; `home` is the last module in
   *  this repo on the way (a Radix re-export ends in node_modules). */
  function resolve(symbol) {
    let current = symbol;
    let home = null;
    const seen = new Set();
    while (current && !seen.has(current)) {
      seen.add(current);
      const declaration = current.declarations?.[0];
      const file = declaration && relSrc(declaration.getSourceFile().fileName);
      if (file) home = { file, declaration };
      if (!(current.flags & ts.SymbolFlags.Alias)) break;
      current = checker.getImmediateAliasedSymbol(current) ?? checker.getAliasedSymbol(current);
    }
    return { target: current, home };
  }

  const bySymbol = new Map();
  for (const [key, file] of ENTRIES) {
    const entry = key === "." ? pkg.name : `${pkg.name}/${key.slice(2)}`;
    const source = program.getSourceFile(join(root, file));
    const moduleSymbol = source && checker.getSymbolAtLocation(source);
    if (!moduleSymbol) throw new Error(`gen-manifest: ${file} has no module symbol`);
    for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
      const { target, home } = resolve(symbol);
      // Type-only exports (interfaces, `export type`) are not values.
      if (!(target.flags & ts.SymbolFlags.Value) || isTypeOnly(symbol)) continue;
      const existing = bySymbol.get(`${symbol.name}\0${home?.file}`);
      if (existing) {
        if (existing.entry !== entry && !existing.alsoIn.includes(entry)) existing.alsoIn.push(entry);
        continue;
      }
      bySymbol.set(`${symbol.name}\0${home?.file}`, { name: symbol.name, entry, alsoIn: [], symbol, target, home });
    }
  }

  function isTypeOnly(symbol) {
    return (symbol.declarations ?? []).some(
      (d) => ts.isExportSpecifier(d) && (d.isTypeOnly || d.parent.parent.isTypeOnly),
    );
  }

  const undocumented = [];
  const { componentApi, docOf } = createPropsReader({ checker, relSrc, resolve, undocumented });
  const values = [...bySymbol.values()].map((found) => describe(found));

  function describe({ name, entry, alsoIn, target, home }) {
    const declaration = home?.declaration;
    const location = declaration ?? target.valueDeclaration;
    const type = checker.getTypeOfSymbolAtLocation(target, target.valueDeclaration ?? location);
    const folder = home ? posix(dirname(home.file)) : "";
    const base = { name, entry, alsoIn, folder, file: home ? `src/${home.file}` : "" };
    const description = docOf(target) ?? docAt(declaration);
    if (description) base.description = description;

    if (isComponent(name, type)) {
      const api = componentApi(name, type, declaration, base.file);
      const parts = [];
      // Compound statics (`TexturedSurface.ParamTable`) are parts too.
      for (const member of type.getProperties()) {
        const memberType = checker.getTypeOfSymbolAtLocation(member, location);
        const own = member.declarations?.some((d) => relSrc(d.getSourceFile().fileName));
        if (!own || !isComponent(member.name, memberType)) continue;
        const dotted = `${name}.${member.name}`;
        parts.push({ ...base, name: dotted, description: docOf(member), kind: "component", ...componentApi(dotted, memberType, member.valueDeclaration, base.file) });
      }
      return { ...base, kind: "component", ...api, statics: parts };
    }

    const cvaCall = cvaOf(target.valueDeclaration);
    if (cvaCall) {
      const variants = {};
      const variantDefaults = {};
      readCva(cvaCall, variants, variantDefaults);
      return { ...base, kind: "variants", signature: "cva(...)", variants, variantDefaults };
    }
    const signatures = type.getCallSignatures();
    if (signatures.length) {
      const signature = clean(signatures.map((s) => checker.signatureToString(s, undefined, FORMAT)).join("; "));
      return { ...base, kind: /^use[A-Z]/.test(name) ? "hook" : "function", signature };
    }
    return { ...base, kind: "constant", signature: clean(checker.typeToString(type, undefined, FORMAT)) };
  }

  function cvaOf(declaration) {
    const init = declaration && ts.isVariableDeclaration(declaration) ? declaration.initializer : null;
    return init && ts.isCallExpression(init) && init.expression.getText() === "cva" ? init : null;
  }

  function isComponent(name, type) {
    if (!/^[A-Z]/.test(name) || !/[a-z]/.test(name) || name.endsWith("Context")) return false;
    const signatures = type.getCallSignatures();
    if (type.getProperty("$$typeof")) return signatures.length > 0;
    return signatures.some((s) =>
      /\b(ReactNode|ReactElement|Element|ReactPortal)\b|^null$/.test(
        checker.typeToString(s.getReturnType(), undefined, ts.TypeFormatFlags.NoTruncation),
      ),
    );
  }

  /** `export const X = …` keeps its comment on the statement, not the symbol. */
  function docAt(declaration) {
    if (!declaration) return undefined;
    const jsdoc = ts.getJSDocCommentsAndTags(declaration).find(ts.isJSDoc);
    return firstSentence(jsdoc && ts.getTextOfJSDocComment(jsdoc.comment));
  }

  return { values: values.sort((a, b) => byName(a.name, b.name) || byName(a.file, b.file)), undocumented };
}
