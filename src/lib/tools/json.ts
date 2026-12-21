/**
 * Lays out JSON again without changing its values. JSON.parse only checks it:
 * writing the parsed result back would round long numbers and drop repeated keys.
 * Throws a SyntaxError if the JSON isn't valid.
 */
export function formatJson(source: string, indent: number): string {
  JSON.parse(source);
  const tokens = source.match(/"(?:\\.|[^"\\])*"|[{}[\],:]|[^\s{}[\],:"]+/g) ?? [];
  const line = (depth: number) => (indent > 0 ? `\n${" ".repeat(indent * depth)}` : "");
  let depth = 0;
  let out = "";
  tokens.forEach((token, i) => {
    if (token === "{" || token === "[") {
      const empty = tokens[i + 1] === "}" || tokens[i + 1] === "]";
      depth++;
      out += token + (empty ? "" : line(depth));
    } else if (token === "}" || token === "]") {
      const empty = tokens[i - 1] === "{" || tokens[i - 1] === "[";
      depth--;
      out += (empty ? "" : line(depth)) + token;
    } else if (token === ",") out += token + line(depth);
    else if (token === ":") out += indent > 0 ? ": " : ":";
    else out += token;
  });
  return out;
}
