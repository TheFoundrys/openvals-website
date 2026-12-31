import hljs from "highlight.js";
import MarkdownIt from "markdown-it";
import attributes from "markdown-it-attrs";
import { findSheet, SHEETS_PATH } from "./cheatSheets";

/*
 * Turns a cheat sheet into HTML. Its text comes from outside, so only a few plain
 * tags are kept: no scripts, images, embedded pages, styles or other attributes.
 */

export type SheetCard = { id: string; title: string; layout: string; html: string };
export type SheetSection = { id: string; title: string; layout: string; html: string; cards: SheetCard[] };
export type Sheet = { intro: string; sections: SheetSection[] };

type Token = ReturnType<InstanceType<typeof MarkdownIt>["parse"]>[number];

const attribute = (token: Token, name: string) => String(token.attrGet(name) ?? "");

/** Layout words the sheets use, such as {.cols-2 .row-span-3}. Each becomes a "cs-" class. */
const LAYOUT = /^(cols-[1-6]|col-span-[2-6]|row-span-[2-6]|show-header|shortcuts|left-text|bold-first|marker-none|wrap)$/;

const TAGS: Record<string, [string, string]> = {
  br: ["<br>", ""],
  code: ["<code>", "</code>"],
  kbd: ["<kbd>", "</kbd>"],
  pur: ['<span class="cs-a">', "</span>"],
  red: ['<span class="cs-b">', "</span>"],
  small: ["<small>", "</small>"],
  sub: ["<sub>", "</sub>"],
  sup: ["<sup>", "</sup>"],
  yel: ['<span class="cs-b">', "</span>"],
};

const LANGUAGES: Record<string, string> = { katex: "latex", mcfunction: "plaintext", ml: "ocaml", mongosh: "javascript", nim: "python" };

const SHELLS = new Set(["bash", "sh", "shell", "zsh", "console"]);

const md = new MarkdownIt({ html: true }).use(attributes, { allowedAttributes: ["class", "data-tooltip"] });
const { escapeHtml } = md.utils;

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

const layoutOf = (token: Token) =>
  attribute(token, "class")
    .split(/\s+/)
    .filter((name) => LAYOUT.test(name))
    .map((name) => `cs-${name}`)
    .join(" ");

/** Replaces the attributes written in the sheet with the few that are used here */
function clean(tokens: Token[]) {
  for (const token of tokens) {
    const layout = layoutOf(token);
    const tooltip = attribute(token, "data-tooltip");
    token.attrs = (token.attrs ?? []).filter(([name]) => name !== "class" && name !== "data-tooltip");
    if (layout) token.attrSet("class", layout);
    if (tooltip) token.attrSet("title", tooltip);
    if (token.children) clean(token.children);
  }
}

md.renderer.rules.html_block = () => "";
md.renderer.rules.image = (tokens, index) => escapeHtml(tokens[index].content);

md.renderer.rules.html_inline = (tokens, index) => {
  const { content } = tokens[index];
  if (content.startsWith("<!--")) return "";
  const [, close, name] = content.match(/^<(\/?)([a-z]+)\s*\/?>$/i) ?? [];
  const tag = TAGS[name?.toLowerCase()];
  if (tag) return close ? tag[1] : tag[0];
  const tooltip = content.match(/^<a data-tooltip="([^"]*)">$/)?.[1];
  if (tooltip) return `<span title="${escapeHtml(md.utils.unescapeAll(tooltip))}">`;
  if (content === "</a>") return "</span>";
  return escapeHtml(content);
};

md.renderer.rules.link_open = (tokens, index, options, _env, self) => {
  const token = tokens[index];
  const address = attribute(token, "href");
  if (address.startsWith("/")) {
    const [, id, anchor = ""] = address.match(/^\/([^#.]*)[^#]*(#.*)?$/) ?? [];
    token.attrSet("href", id !== undefined && findSheet(id) ? `${SHEETS_PATH}/${id}${anchor.toLowerCase()}` : `https://cheatsheets.zip${address}`);
  }
  if (/^https?:/.test(attribute(token, "href"))) {
    token.attrSet("target", "_blank");
    token.attrSet("rel", "noopener noreferrer");
  }
  return self.renderToken(tokens, index, options);
};

md.renderer.rules.table_open = (tokens, index, options, _env, self) => `<div class="cs-table">${self.renderToken(tokens, index, options)}`;
md.renderer.rules.table_close = () => "</table></div>";

md.renderer.rules.fence = (tokens, index) => {
  const { info, content } = tokens[index];
  const written = info.trim().match(/^[\w+#-]+/)?.[0].toLowerCase() ?? "";
  const language = LANGUAGES[written] ?? written;
  const html = hljs.getLanguage(language) ? hljs.highlight(content, { language, ignoreIllegals: true }).value : escapeHtml(content);
  const wrap = attribute(tokens[index], "class").includes("cs-wrap") ? " cs-wrap" : "";
  const shell = SHELLS.has(written) ? ' data-shell="true"' : "";
  return `<div class="cs-code${wrap}"${shell}><button type="button" data-copy>Copy</button><pre><code>${html}</code></pre></div>`;
};

function readIntro(header: string) {
  const text = header.match(/^intro:[ \t]*\|?[ \t]*((?:.*)(?:\n[ \t]+.*)*)/m)?.[1] ?? "";
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>|[`*]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function renderSheet(file: string): Sheet {
  const [, header = "", body = file] =
    file
      .replace(/\r\n/g, "\n")
      .trimStart()
      .match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  // A few layout notes are split over two lines, which the parser doesn't read
  const tidy = body.replace(/\{\.[\w-]+(?:\s+\.[\w-]+)+\s*\}/g, (note) => note.replace(/\s+/g, " "));
  const tokens = md.parse(tidy, {});
  clean(tokens);

  const used = new Map<string, number>();
  const uniqueId = (title: string) => {
    const id = slug(title) || "part";
    const count = used.get(id) ?? 0;
    used.set(id, count + 1);
    return count ? `${id}-${count + 1}` : id;
  };
  const plainText = (token: Token) =>
    (token.children ?? [])
      .filter(({ type }) => type === "text" || type === "code_inline")
      .map(({ content }) => content)
      .join("")
      .trim();

  const sections: Array<Omit<SheetSection, "html" | "cards"> & { tokens: Token[]; cards: Array<Omit<SheetCard, "html"> & { tokens: Token[] }> }> = [];
  const newSection = (title: string, layout = "") => sections.push({ id: uniqueId(title || "start"), title, layout, tokens: [], cards: [] });

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.type === "heading_open" && token.level === 0 && ["h1", "h2", "h3"].includes(token.tag)) {
      const title = plainText(tokens[index + 1]);
      const layout = attribute(token, "class");
      if (token.tag === "h3") {
        if (sections.length === 0) newSection("");
        sections.at(-1)!.cards.push({ id: uniqueId(title), title, layout, tokens: [] });
      } else {
        newSection(title, layout);
      }
      index += 2;
      continue;
    }
    if (sections.length === 0) newSection("");
    const section = sections.at(-1)!;
    (section.cards.at(-1) ?? section).tokens.push(token);
  }

  const html = (part: Token[]) => md.renderer.render(part, md.options, {}).trim();
  return {
    intro: readIntro(header),
    sections: sections
      .map(({ tokens: own, cards, ...section }) => ({
        ...section,
        html: html(own),
        cards: cards.map(({ tokens: content, ...card }) => ({ ...card, html: html(content) })).filter((card) => card.html),
      }))
      .filter((section) => section.html || section.cards.length > 0),
  };
}
