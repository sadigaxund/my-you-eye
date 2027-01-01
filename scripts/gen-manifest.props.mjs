// Which props one component takes, read from its resolved types (#283). See
// gen-manifest.types.mjs for the boundary between listed and inherited props.
import ts from "typescript";
import { compactType, firstSentence, readCva } from "./gen-manifest.parse.mjs";

const MAX_LEN = 200;
export const FORMAT = ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

const cap = (text) => (text.length > MAX_LEN ? `${text.slice(0, MAX_LEN - 1)}…` : text);
export const clean = (text) => cap(text.replace(/import\("[^"]*"\)\./g, "").replace(/\s+/g, " "));
const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export function createPropsReader({ checker, relSrc, resolve, undocumented }) {
  function docOf(symbol) {
    return firstSentence(ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim() || undefined);
  }

  /** "repo" | "radix" | null (not listed). */
  function originOf(symbol) {
    let origin = null;
    for (const d of symbol.declarations ?? []) {
      const file = d.getSourceFile().fileName;
      if (relSrc(file)) return "repo";
      if (file.includes("/node_modules/@radix-ui/")) origin = "radix";
    }
    return origin;
  }

  /** The `cva` config entry a `VariantProps<>` property maps back to. */
  function cvaAxis(symbol) {
    for (const d of symbol.declarations ?? []) {
      const axes = d.parent?.parent;
      if (!ts.isPropertyAssignment(d) || !axes || !ts.isPropertyAssignment(axes) || axes.name.getText() !== "variants") continue;
      const call = axes.parent.parent;
      if (ts.isCallExpression(call) && call.expression.getText() === "cva") return { call, axis: symbol.name };
    }
    return null;
  }

  function typeText(symbol, type, location) {
    const declared = checker.getNonNullableType(type);
    const node = symbol.declarations?.find((d) => (ts.isPropertySignature(d) || ts.isPropertyDeclaration(d)) && d.type)?.type;
    // A bare alias name (`Side`, `Align`) tells a consumer nothing: spell out
    // small literal unions. Sorted, because checker order is creation order.
    if (declared.isUnion() && declared.types.length <= 12 && declared.types.every((t) => t.isStringLiteral() || t.isNumberLiteral())) {
      if (!node || ts.isTypeReferenceNode(node)) return declared.types.map((t) => JSON.stringify(t.value)).sort(byName).join(" | ");
    }
    // `SomeProps['x']` (common in Radix) names another type, not a value.
    if (node && !ts.isIndexedAccessTypeNode(node)) return compactType(node, node.getSourceFile());
    return clean(checker.typeToString(declared, location, FORMAT));
  }

  /** `src/…:line` of the repo declaration: where the missing JSDoc belongs. */
  function declaredAt(symbol) {
    for (const d of symbol.declarations ?? []) {
      const source = d.getSourceFile();
      const file = relSrc(source.fileName);
      if (file) return `src/${file}:${source.getLineAndCharacterOfPosition(d.getStart(source)).line + 1}`;
    }
    return undefined;
  }

  function componentApi(name, type, declaration, file) {
    const props = new Map();
    const variants = {};
    const variantDefaults = {};
    const propsTypes = type.getCallSignatures().map((s) => {
      const parameter = s.getParameters()[0];
      return parameter && checker.getTypeOfSymbolAtLocation(parameter, declaration ?? parameter.valueDeclaration);
    }).filter(Boolean);
    // Union props (discriminated unions) contribute every arm's members.
    const arms = propsTypes.slice(0, 1).flatMap((t) => (t.isUnion() ? t.types : [t]));
    const seen = new Map();
    for (const arm of arms) {
      for (const symbol of checker.getPropertiesOfType(arm)) {
        (seen.get(symbol.name) ?? seen.set(symbol.name, []).get(symbol.name)).push(symbol);
      }
    }
    for (const [propName, symbols] of seen) {
      const symbol = symbols.find((s) => originOf(s) === "repo") ?? symbols.find((s) => originOf(s));
      if (!symbol || propName === "key" || propName === "ref" || propName.startsWith("__")) continue;
      const axis = cvaAxis(symbol);
      if (axis) {
        const all = {};
        const defaults = {};
        readCva(axis.call, all, defaults);
        if (all[axis.axis]) {
          variants[axis.axis] = all[axis.axis];
          if (axis.axis in defaults) variantDefaults[axis.axis] = defaults[axis.axis];
          continue;
        }
      }
      const propType = checker.getTypeOfSymbolAtLocation(symbol, declaration ?? symbol.valueDeclaration);
      // `never` arms of a discriminated union are prohibitions, not props.
      if (checker.getNonNullableType(propType).flags & ts.TypeFlags.Never) continue;
      const optional = symbols.length < arms.length || symbols.some((s) => s.flags & ts.SymbolFlags.Optional);
      const prop = { type: typeText(symbol, propType, declaration), optional: Boolean(optional) };
      const doc = symbols.map(docOf).find(Boolean);
      if (doc) prop.doc = doc;
      props.set(propName, { ...prop, repo: originOf(symbol) === "repo", at: declaredAt(symbol) });
    }
    const out = {};
    for (const [propName, { repo, at, ...prop }] of props) {
      out[propName] = prop;
      if (repo && !prop.doc) undocumented.push({ file, at, component: name, prop: propName });
    }
    return { props: out, variants, variantDefaults, extends: extendsOf(declaration) };
  }

  /** Names what the inherited (unlisted) props come from, as written in source. */
  function extendsOf(declaration, depth = 0) {
    if (!declaration || depth > 4) return [];
    const source = declaration.getSourceFile();
    const text = (node) => compactType(node, source);
    const fromType = (node) => {
      if (ts.isIntersectionTypeNode(node) || ts.isUnionTypeNode(node)) return node.types.flatMap(fromType);
      if (ts.isParenthesizedTypeNode(node)) return fromType(node.type);
      if (ts.isTypeLiteralNode(node)) return [];
      if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName)) {
        const symbol = checker.getSymbolAtLocation(node.typeName);
        const local = symbol && resolve(symbol).target.declarations?.find(
          (d) => (ts.isInterfaceDeclaration(d) || ts.isTypeAliasDeclaration(d)) && relSrc(d.getSourceFile().fileName),
        );
        if (local) return extendsOf(local, depth + 1);
      }
      return [text(node)];
    };
    if (ts.isInterfaceDeclaration(declaration)) {
      return (declaration.heritageClauses ?? []).flatMap((c) => c.types.flatMap((t) => {
        const symbol = checker.getSymbolAtLocation(t.expression);
        const local = symbol && resolve(symbol).target.declarations?.find(
          (d) => ts.isInterfaceDeclaration(d) && relSrc(d.getSourceFile().fileName),
        );
        return local ? extendsOf(local, depth + 1) : [text(t)];
      }));
    }
    if (ts.isTypeAliasDeclaration(declaration)) return fromType(declaration.type);
    if (ts.isFunctionDeclaration(declaration)) {
      const node = declaration.parameters[0]?.type;
      return node ? fromType(node) : [];
    }
    if (ts.isVariableDeclaration(declaration)) {
      let init = declaration.initializer;
      if (!init) return [];
      if (ts.isPropertyAccessExpression(init)) return [`ComponentProps<typeof ${text(init)}>`];
      if (ts.isCallExpression(init)) {
        if (init.typeArguments?.[1]) return fromType(init.typeArguments[1]);
        init = init.arguments[0];
      }
      if (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) {
        const node = init.parameters[0]?.type;
        return node ? fromType(node) : [];
      }
      return [];
    }
    if (ts.isExportSpecifier(declaration)) {
      // A straight re-export (`Trigger as DialogTrigger`): name the source,
      // except a Radix `Root`, which renders no element of its own.
      let from = declaration.parent.parent.moduleSpecifier;
      let imported = declaration.propertyName ?? declaration.name;
      if (!from) {
        const specifier = checker.getExportSpecifierLocalTargetSymbol(declaration)?.declarations?.find(ts.isImportSpecifier);
        if (!specifier) return [];
        from = specifier.parent.parent.parent.moduleSpecifier;
        imported = specifier.propertyName ?? specifier.name;
      }
      return imported.text === "Root" ? [] : [`${from.text} ${imported.text}`];
    }
    return [];
  }

  return { componentApi, docOf };
}
