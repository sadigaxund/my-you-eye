// Parses an HTML `accept` string the way the platform does: comma-separated
// tokens, trimmed. `.ext` tokens match the file name (case-insensitive),
// `type/*` and `type/subtype` match `file.type` (case-insensitive). A file
// with an empty `type` is matched by extension tokens only. No regex is built
// from user input, so there is nothing to escape.

export type AcceptToken =
  | { kind: "ext"; ext: string }
  | { kind: "mime"; major: string; minor: string };

export function parseAccept(accept: string | undefined): AcceptToken[] {
  if (!accept) return [];
  const tokens: AcceptToken[] = [];
  for (const raw of accept.split(",")) {
    const t = raw.trim().toLowerCase();
    if (!t) continue;
    if (t.startsWith(".")) {
      if (t.length > 1) tokens.push({ kind: "ext", ext: t });
    } else if (t.includes("/")) {
      const [major, minor] = t.split("/");
      if (major && minor) tokens.push({ kind: "mime", major, minor });
    }
  }
  return tokens;
}

/** True when the file satisfies at least one token; an empty/absent `accept` accepts everything. */
export function matchesAccept(file: Pick<File, "name" | "type">, accept: string | undefined): boolean {
  const tokens = parseAccept(accept);
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((tok) => {
    if (tok.kind === "ext") return name.endsWith(tok.ext);
    if (!type) return false;
    const slash = type.indexOf("/");
    const major = slash === -1 ? type : type.slice(0, slash);
    const minor = slash === -1 ? "" : type.slice(slash + 1);
    if (tok.major !== "*" && tok.major !== major) return false;
    return tok.minor === "*" || tok.minor === minor;
  });
}
