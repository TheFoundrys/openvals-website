import { aixlencePages, type Block } from "./aixlenceDocsPages";

export type AIxlenceDocsPageId = keyof typeof aixlencePages;

export type AIxlenceDocsPage = { label: string; title: string; lead: string; blocks: Block[] };

/** `tab` is a shorter name for the tab bar, so all of them fit */
export const aixlenceNavSections: Array<{ title: string; tab?: string; items: AIxlenceDocsPageId[] }> = [
  { title: "Getting Started", items: ["overview", "about", "quickstart", "organization-profile", "feature-status"] },
  { title: "Core Concepts", items: ["six-pillars", "maturity-levels", "scores-and-gaps"] },
  { title: "Assessment", items: ["assessment", "evidence", "pillar-summary"] },
  { title: "Financial Intelligence", items: ["financial-inputs", "investment-simulator", "reading-returns"] },
  { title: "Transformation Roadmap", tab: "Roadmap", items: ["roadmap", "service-mapping", "executive-dashboard"] },
  { title: "OpenVals Integration", tab: "OpenVals", items: ["openvals-integration", "openvals-evidence"] },
  { title: "Resources", items: ["use-cases", "standards", "glossary", "faq"] },
];

/** Every page, in sidebar order */
export const aixlencePageIds = aixlenceNavSections.flatMap((section) => section.items);

export function aixlencePage(id: AIxlenceDocsPageId): AIxlenceDocsPage {
  return aixlencePages[id];
}

export function aixlenceSection(id: AIxlenceDocsPageId) {
  return aixlenceNavSections.find((section) => section.items.includes(id))?.title ?? "";
}

export function isAIxlenceDocsPageId(value: string): value is AIxlenceDocsPageId {
  return (aixlencePageIds as string[]).includes(value);
}

export function aixlencePagePath(id: AIxlenceDocsPageId) {
  return id === "overview" ? "/aixlence-docs" : `/aixlence-docs/${id}`;
}

export function anchor(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Text without **bold** and [link](/path) marks */
export function plainText(text: string) {
  return text.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

function blockText(block: Block): string {
  switch (block.type) {
    case "h2":
    case "p":
      return block.text;
    case "list":
    case "steps":
      return block.items.join(" ");
    case "table":
      return [block.headers, ...block.rows].flat().join(" ");
    case "note":
      return `${block.title}. ${block.text}`;
    case "pillars":
      return block.items.map((item) => `${item.name} ${item.text} ${item.sign}`).join(" ");
    case "levels":
      return block.items.map((item) => `${item.name} ${item.text} ${item.evidence}`).join(" ");
    case "timeline":
      return block.items.map((item) => `${item.name} ${item.when} ${item.text}`).join(" ");
    case "faq":
      return block.items.map((item) => `${item.q} ${item.a}`).join(" ");
    case "image":
      return "";
  }
}

export type DocsSearchResult = { id: AIxlenceDocsPageId; href: string; label: string; context: string };

const SEARCH_INDEX = aixlencePageIds.map((id) => {
  const page = aixlencePage(id);
  // One entry per heading, so a result can open the right part of the page
  const parts: Array<{ heading: string; text: string }> = [{ heading: "", text: page.lead }];
  for (const block of page.blocks) {
    if (block.type === "h2") parts.push({ heading: block.text, text: "" });
    else if (block.type === "faq") parts.push(...block.items.map(({ q, a }) => ({ heading: q, text: a })));
    else parts[parts.length - 1].text += ` ${plainText(blockText(block))}`;
  }
  return {
    id,
    label: page.label,
    title: `${page.label} ${page.title}`.toLowerCase(),
    parts: parts.map((part) => ({ ...part, lower: `${part.heading} ${part.text}`.toLowerCase() })),
  };
});

/** Pages containing every word typed, best match first: page name, then heading, then text */
export function searchAIxlenceDocs(query: string): DocsSearchResult[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const all = (text: string) => words.every((word) => text.includes(word));

  return SEARCH_INDEX.flatMap((page) => {
    const path = aixlencePagePath(page.id);
    const section = aixlenceSection(page.id);
    if (all(page.title)) return [{ rank: 0, id: page.id, href: path, label: page.label, context: section }];
    const part = page.parts.find((x) => all(x.heading.toLowerCase())) ?? page.parts.find((x) => all(x.lower));
    if (part) {
      return [
        {
          rank: all(part.heading.toLowerCase()) ? 1 : 2,
          id: page.id,
          href: part.heading ? `${path}#${anchor(part.heading)}` : path,
          label: page.label,
          context: part.heading || section,
        },
      ];
    }
    const whole = `${page.title} ${page.parts.map((x) => x.lower).join(" ")}`;
    return all(whole) ? [{ rank: 3, id: page.id, href: path, label: page.label, context: section }] : [];
  })
    .sort((a, b) => a.rank - b.rank)
    .map(({ id, href, label, context }) => ({ id, href, label, context }));
}

/** A page as Markdown, for AI tools */
export function aixlencePageMarkdown(id: AIxlenceDocsPageId, absoluteUrl: (path: string) => string): string {
  const page = aixlencePage(id);
  const links = (text: string) => text.replace(/\]\((\/[^)]*)\)/g, (_, path: string) => `](${absoluteUrl(path)})`);
  const row = (cells: string[]) => `| ${cells.map(links).join(" | ")} |`;
  const body = page.blocks.map((block) => {
    switch (block.type) {
      case "h2":
        return `## ${block.text}`;
      case "p":
        return links(block.text);
      case "list":
        return block.items.map((item) => `- ${links(item)}`).join("\n");
      case "steps":
        return block.items.map((item, i) => `${i + 1}. ${links(item)}`).join("\n");
      case "table":
        return [row(block.headers), row(block.headers.map(() => "---")), ...block.rows.map(row)].join("\n");
      case "note":
        return `> **${block.title}:** ${links(block.text)}`;
      case "pillars":
        return block.items.map((item) => `- **${item.name}:** ${item.text} A sign it needs work: ${item.sign}`).join("\n");
      case "levels":
        return block.items.map((item, i) => `${i + 1}. **${item.name}:** ${item.text} Evidence you would expect: ${item.evidence}`).join("\n");
      case "timeline":
        return block.items.map((item) => `- **${item.name} (${item.when}):** ${item.text}`).join("\n");
      case "faq":
        return block.items.map((item) => `## ${item.q}\n\n${item.a}`).join("\n\n");
      case "image":
        return `![${block.alt}](${absoluteUrl(block.src)})`;
    }
  });
  return [`# ${page.title}`, `Source: ${absoluteUrl(aixlencePagePath(id))}`, page.lead, ...body].join("\n\n");
}
