import { readFile } from "node:fs/promises";
import { defineConfig } from "tsup";
import type { Plugin } from "esbuild";
import ts from "typescript";
import { mergeDistImports } from "./scripts/merge-imports.mjs";

// Tree-shakeability (#77). Two things keep a consumer's bundler from dropping
// unused components out of dist, and both are fixed here at build time so the
// sources stay idiomatic:
//  1. A module-level `const X = forwardRef(...)` / `cva(...)` is assumed to have
//     side effects unless the call is marked /* @__PURE__ */ — so every
//     component declaration (and every radix / dompurify import behind it) was
//     retained once anything was imported. These factories are all pure.
//  2. `X.displayName = "X"` is a property write the bundler cannot prove
//     unobservable, so it pins X (and its whole subtree) even when X is unused.
//     It is folded into the declaration as a pure Object.assign instead — same
//     runtime result, but the whole declaration is droppable when unused.
const PURE_FACTORY =
  /(?<![\w.$])((?:React\.)?(?:forwardRef|memo|createContext)|cva)(?=\s*[<(])/g;
// Object.assign mutates its first argument, so it is only marked pure where its
// result IS the declaration: a top-level `const X = Object.assign(` (column 0).
// A statement-position Object.assign(target, ...) elsewhere must never be marked
// pure, or a consumer's minifier would delete the mutation.
const PURE_ASSIGN_DECL = /^((?:export )?const \w+ = )Object\.assign\(/gm;

function foldDisplayNames(src: string, file: string): string {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const decls = new Map<string, ts.VariableDeclaration>();
  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const d of st.declarationList.declarations) {
      if (ts.isIdentifier(d.name) && d.initializer && st.declarationList.flags & ts.NodeFlags.Const) decls.set(d.name.text, d);
    }
  }
  const fns = new Map<string, ts.FunctionDeclaration[]>();
  for (const st of sf.statements) {
    if (ts.isFunctionDeclaration(st) && st.name && st.body) fns.set(st.name.text, [...(fns.get(st.name.text) ?? []), st]);
  }
  const edits: { start: number; end: number; text: string }[] = [];
  for (const st of sf.statements) {
    if (!ts.isExpressionStatement(st) || !ts.isBinaryExpression(st.expression)) continue;
    const { left, operatorToken, right } = st.expression;
    if (operatorToken.kind !== ts.SyntaxKind.EqualsToken) continue;
    if (!ts.isPropertyAccessExpression(left) || left.name.text !== "displayName") continue;
    if (!ts.isIdentifier(left.expression) || !ts.isStringLiteral(right)) continue;
    const fn = fns.get(left.expression.text);
    if (fn?.length === 1 && fn[0].getEnd() <= st.getStart()) {
      // `function X() {}` + `X.displayName = ...` → `const X = pure Object.assign(function X() {}, ...)`.
      // Only the hoisting changes, and components are only ever called at render time.
      const f = fn[0];
      const exported = f.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      if (f.modifiers?.some((m) => m.kind !== ts.SyntaxKind.ExportKeyword)) continue;
      const start = f.modifiers?.length ? f.modifiers[f.modifiers.length - 1].getEnd() : f.getStart(sf);
      const text = src.slice(start, f.getEnd()).trim();
      edits.push({ start: f.getStart(sf), end: f.getEnd(), text: `${exported ? "export " : ""}const ${f.name!.text} = /* @__PURE__ */ Object.assign(${text}, { displayName: ${right.getText(sf)} });` });
      edits.push({ start: st.getFullStart(), end: st.getEnd(), text: "" });
      continue;
    }
    const d = decls.get(left.expression.text);
    const init = d?.initializer;
    if (!d || !init || d.getEnd() > st.getStart()) continue;
    edits.push({ start: init.getStart(sf), end: init.getEnd(), text: `/* @__PURE__ */ Object.assign(${init.getText(sf)}, { displayName: ${right.getText(sf)} })` });
    edits.push({ start: st.getFullStart(), end: st.getEnd(), text: "" });
  }
  edits.sort((x, y) => y.start - x.start);
  let out = src;
  for (const e of edits) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}

const markPure: Plugin = {
  name: "mark-pure-factories",
  setup(build) {
    build.onLoad({ filter: /[\\/]src[\\/].*\.tsx?$/ }, async (args) => {
      const src = await readFile(args.path, "utf8");
      const out = foldDisplayNames(src, args.path)
        .replace(PURE_ASSIGN_DECL, "$1/* @__PURE__ */ Object.assign(")
        .replace(PURE_FACTORY, (m, id: string, off: number, whole: string) =>
        whole.slice(Math.max(0, off - 16), off).endsWith("@__PURE__ */ ") ? id : `/* @__PURE__ */ ${id}`,
      );
      return { contents: out, loader: args.path.endsWith("x") ? "tsx" : "ts" };
    });
  },
};

export default defineConfig({
  entry: {
    index: "src/index.ts",
    motion: "src/motion/index.ts",
    "motion-remotion": "src/motion/remotion.tsx",
    scenes: "src/scenes/index.ts",
    present: "src/present/index.ts",
    "present-player": "src/present/player.tsx",
    video: "src/video/index.ts",
  },
  format: ["esm"],
  dts: { tsconfig: "tsconfig.app.json" },
  tsconfig: "tsconfig.app.json",
  // Every remotion package stays external and is declared an *optional* peer
  // (package.json): a consumer who only wants the static UI, or only the
  // live presenter, never has a video renderer pulled into their bundle.
  // "@remotion/transitions/*" covers its per-presentation subpath exports
  // (fade/slide/wipe/... aren't re-exported from the package root — esbuild
  // supports a single "*" wildcard per external pattern).
  external: [
    "react",
    "react-dom",
    "remotion",
    "@remotion/player",
    "@remotion/transitions",
    "@remotion/transitions/*",
  ],
  esbuildPlugins: [markPure],
  // One import statement per external specifier per file (see scripts/merge-imports.mjs).
  onSuccess: async () => mergeDistImports("dist"),
  clean: true,
});
