import { aixlenceNavSections, aixlencePage, aixlencePagePath } from "@/app/aixlence-docs/aixlenceDocsData";
import { docsPageLead, docsPageMeta, navSections, pagePath } from "@/app/openvals-docs/docsData";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

/** An index of the docs for AI tools (llmstxt.org) */
export function GET() {
  const item = (title: string, path: string, text?: string) => `- [${title}](${absoluteUrl(path)})${text ? `: ${text}` : ""}`;

  const text = [
    "# OpenVals",
    "> OpenVals helps organisations evaluate, compare and trust AI models. AIxLence, part of OpenVals, measures how ready an organisation is for AI.",
    `The full AIxLence docs are also available as [one text file](${absoluteUrl("/aixlence-docs/llms-full.txt")}).`,
    ...aixlenceNavSections.flatMap(({ title, items }) => [
      `## AIxLence Docs: ${title}`,
      items.map((id) => item(aixlencePage(id).title, aixlencePagePath(id), aixlencePage(id).lead)).join("\n"),
    ]),
    "## OpenVals Docs",
    navSections.flatMap((section) => section.items.map(({ id }) => item(docsPageMeta[id].title, pagePath(id), docsPageLead[id]))).join("\n"),
  ].join("\n\n");

  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
