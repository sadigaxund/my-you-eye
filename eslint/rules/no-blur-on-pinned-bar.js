// A bar that stays in place while the page scrolls under it must blur that page again on every frame (#286).
// Reports one element whose classes (or style) both pin it (`sticky`, `fixed`) and blur what is behind it.
// Not reported: a full-screen ground (`fixed inset-0`), `bar-solid` (it turns the blur off), and two classes
// that can never apply together (the two sides of one `a ? b : c`, two variants of one cva).

const MERGERS = new Set(["cn", "clsx", "classnames", "classNames", "cx", "twMerge", "twJoin"]);

/** The class without its variants (`md:hover:`) and its `!`. */
function bare(token) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    if (token[i] === "[" || token[i] === "(") depth++;
    else if (token[i] === "]" || token[i] === ")") depth--;
    else if (token[i] === ":" && depth === 0) start = i + 1;
  }
  return token.slice(start).replace(/^!|!$/g, "");
}

/** What one string of classes does. */
function read(text) {
  const names = text.split(/\s+/).filter(Boolean).map(bare);
  return {
    pinned: names.find((n) => n === "sticky" || n === "fixed"),
    blur: names.find(
      (n) =>
        /^backdrop-blur(?!-(none|0|\[0(px)?\])$)(-|$)/.test(n) ||
        n === "backdrop-filter" ||
        /^\[(-webkit-)?backdrop-filter:(?!none)/.test(n),
    ),
    solid: names.includes("bar-solid"),
    fullScreen: names.includes("inset-0"),
  };
}

/** Every string in a class expression, with the branches it stands in: [{ node, text, path }]. */
function strings(node, path = [], out = []) {
  if (!node) return out;
  switch (node.type) {
    case "Literal":
      if (typeof node.value === "string") out.push({ node, text: node.value, path });
      break;
    case "TemplateLiteral":
      // One class may be split by an expression (`backdrop-blur-${size}`): each piece is read by itself.
      for (const q of node.quasis) out.push({ node: q, text: q.value.cooked ?? "", path });
      for (const e of node.expressions) strings(e, path, out);
      break;
    case "JSXExpressionContainer":
    case "TSAsExpression":
    case "TSSatisfiesExpression":
    case "TSNonNullExpression":
      strings(node.expression, path, out);
      break;
    case "ConditionalExpression":
      strings(node.consequent, [...path, [node, 0]], out);
      strings(node.alternate, [...path, [node, 1]], out);
      break;
    case "LogicalExpression":
      if (node.operator !== "&&") strings(node.left, [...path, [node, 0]], out);
      strings(node.right, node.operator === "&&" ? path : [...path, [node, 1]], out);
      break;
    case "BinaryExpression":
      if (node.operator === "+") for (const side of [node.left, node.right]) strings(side, path, out);
      break;
    case "ArrayExpression":
      for (const e of node.elements) strings(e, path, out);
      break;
    case "ObjectExpression": // clsx({ "backdrop-blur": scrolled })
      for (const p of node.properties) if (p.type === "Property" && !p.computed) strings(p.key, path, out);
      break;
    case "CallExpression":
      if (MERGERS.has(node.callee.name)) for (const a of node.arguments) strings(a, path, out);
      break;
  }
  return out;
}

/** False for the two sides of one condition. */
const together = (a, b) => !a.path.some(([n, side]) => b.path.some(([m, other]) => n === m && side !== other));

/** The class strings of a cva() call: its base, and every variant and compound variant. */
function cvaParts(node) {
  const values = [];
  const walk = (n, key) => {
    if (n?.type === "ObjectExpression") for (const p of n.properties) if (p.type === "Property") walk(p.value, p.key.name ?? p.key.value);
    if (n?.type === "ArrayExpression") for (const e of n.elements) walk(e, key);
    if (n?.type === "Literal" || n?.type === "TemplateLiteral" || n?.type === "CallExpression") values.push(n);
  };
  const options = node.arguments[1];
  if (options?.type === "ObjectExpression")
    for (const p of options.properties)
      if (p.type === "Property" && (p.key.name === "variants" || p.key.name === "compoundVariants")) walk(p.value);
  return { base: node.arguments[0], values };
}

/** What an inline style does: `{ position: "sticky", backdropFilter: "blur(8px)" }`. */
function readStyle(attribute) {
  const object = attribute?.value?.expression;
  const found = {};
  if (object?.type !== "ObjectExpression") return found;
  for (const p of object.properties) {
    if (p.type !== "Property" || p.value.type !== "Literal") continue;
    const name = p.key.name ?? p.key.value;
    if (name === "position" && (p.value.value === "sticky" || p.value.value === "fixed")) found.pinned = { node: p, name: p.value.value };
    if (/^(webkitB|WebkitB|b)ackdropFilter$/.test(name) && p.value.value !== "none") found.blur = { node: p, name };
  }
  return found;
}

/** @type {import("eslint").Rule.RuleModule} */
export default {
  meta: {
    type: "problem",
    docs: {
      description: "Refuse backdrop blur on a sticky or fixed bar: the browser blurs the page under it again on every scrolled frame.",
      url: "https://github.com/sadigaxund/my-you-eye/blob/master/references/lint.md#no-blur-on-pinned-bar",
    },
    schema: [],
    messages: {
      blur: "`{{blur}}` on a `{{pinned}}` element makes scrolling slow: the page under it is blurred again on every frame. Use PageHeader from my-you-eye, or remove the blur and add `bar-solid` (references/performance.md). If nothing scrolls under it, disable this line with a reason.",
    },
  },
  create(context) {
    /** Reports the first blur among `parts` that can meet a pin; `style` is the same element's inline style. */
    function check(parts, style = {}) {
      const seen = parts.map((p) => ({ ...p, ...read(p.text) }));
      if (seen.some((p) => p.solid)) return;
      const pins = seen.filter((p) => p.pinned);
      if (seen.some((p) => p.fullScreen) && !pins.some((p) => p.pinned === "sticky")) return;
      for (const p of seen.filter((s) => s.blur)) {
        const pinned = pins.find((q) => together(p, q))?.pinned ?? style.pinned?.name;
        if (pinned) return context.report({ node: p.node, messageId: "blur", data: { blur: p.blur, pinned } });
      }
      const pinned = pins[0]?.pinned ?? style.pinned?.name;
      if (style.blur && pinned) context.report({ node: style.blur.node, messageId: "blur", data: { blur: style.blur.name, pinned } });
    }

    return {
      JSXOpeningElement(node) {
        const attribute = (...names) => node.attributes.find((a) => a.type === "JSXAttribute" && names.includes(a.name.name));
        check(strings(attribute("className", "class")?.value), readStyle(attribute("style")));
      },
      CallExpression(node) {
        if (node.callee.name !== "cva") {
          // cn("sticky …", "backdrop-blur …") outside a className; inside one the element itself is checked.
          if (!MERGERS.has(node.callee.name)) return;
          for (let p = node.parent; p; p = p.parent)
            if (p.type === "JSXAttribute" || (p.type === "CallExpression" && (MERGERS.has(p.callee.name) || p.callee.name === "cva"))) return;
          check(strings(node));
          return;
        }
        const { base, values } = cvaParts(node);
        const ground = strings(base);
        if (values.length === 0 || ground.some((g) => read(g.text).pinned && read(g.text).blur)) return check(ground);
        for (const value of values) check([...ground, ...strings(value)]);
      },
      VariableDeclarator(node) {
        if (node.init?.type === "Literal" || node.init?.type === "TemplateLiteral") check(strings(node.init));
      },
    };
  },
};
